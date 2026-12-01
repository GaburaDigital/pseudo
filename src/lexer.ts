// Leitor de símbolos (lexer). Transforma o texto em uma lista de tokens.
// Guarda os comentários à parte, para o formatador e os blocos poderem preservá-los.

import { KEYWORD_BY_WORD, KEYWORDS, stripAccents, type Lang } from "./lexicon.js";
import { makeDiagnostic, PseudoError, type MakeOpts, type Range } from "./diagnostics.js";

export type TokenType = "name" | "keyword" | "number" | "string" | "interp" | "op" | "eof" | "error";

/** No modo tolerante (destaque de sintaxe), um erro vira token "error" e a leitura continua. */
class Recover { constructor(public from: number, public to: number) {} }

export interface InterpPart { text?: string; from?: number; to?: number }

export interface Token {
  type: TokenType;
  /** name: o nome; keyword: id canônico (Luau); op: o símbolo; string: o conteúdo. */
  value: string;
  /** Texto original (ex.: "senao", "y&"). */
  raw: string;
  num?: number;
  parts?: InterpPart[];
  from: number;
  to: number;
  /** Houve quebra de linha antes deste token? */
  nl: boolean;
}

export interface Comment {
  text: string;
  block: boolean;
  from: number;
  to: number;
  line: number;
  /** O comentário está sozinho na linha (não depois de código). */
  ownLine: boolean;
}

const OPS3 = ["...", "//=", "..="];
const OPS2 = ["==", "~=", "<=", ">=", "//", "..", "::", "->", "+=", "-=", "*=", "/=", "%=", "^="];
const OPS1 = "+-*/%^#<>=(){}[];:,.?|&";

export class SourceMap {
  lineStarts: number[] = [0];
  constructor(public src: string) {
    for (let i = 0; i < src.length; i++) if (src[i] === "\n") this.lineStarts.push(i + 1);
  }
  pos(offset: number) {
    let lo = 0, hi = this.lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.lineStarts[mid] <= offset) lo = mid; else hi = mid - 1;
    }
    return { line: lo + 1, col: offset - this.lineStarts[lo] + 1 };
  }
  range(from: number, to: number): Range {
    return { start: this.pos(from), end: this.pos(to) };
  }
}

/** Lê a diretiva de idioma da primeira linha, se houver. */
export function detectLang(src: string): Lang | null {
  const m = /^\s*--!\s*(idioma|language|lenguaje|lingua)\s+(pt|en|es)\b/im.exec(src.slice(0, 400));
  return m ? (m[2] as Lang) : null;
}
export function detectStrict(src: string): boolean {
  return /^\s*--!\s*(estrito|strict|estricto)\b/im.test(src.slice(0, 400));
}

const isDigit = (c: string) => c >= "0" && c <= "9";
const isIdStart = (c: string) => (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_";
const isId = (c: string) => isIdStart(c) || isDigit(c);
const isUniLetter = (c: string) => c > "\x7f" && /\p{L}|\p{M}/u.test(c);

export class Lexer {
  tokens: Token[] = [];
  comments: Comment[] = [];
  private i: number;
  private nl = true;
  private lastCodeLine = 0;

  constructor(
    public src: string,
    public map: SourceMap,
    public opts: MakeOpts,
    start = 0,
    public end = src.length,
  ) {
    this.i = start;
  }

  get lang(): Lang { return this.opts.lang; }

  tolerant = false;

  fail(code: string, data: Record<string, any>, from: number, to: number, fixes: any[] = []): never {
    if (this.tolerant) throw new Recover(from, Math.max(to, from + 1));
    throw new PseudoError(makeDiagnostic(code, data, { range: this.map.range(from, to), from, to }, this.opts, fixes));
  }

  run(): Token[] {
    while (true) {
      let t: Token;
      try {
        t = this.next();
      } catch (e) {
        if (!(e instanceof Recover)) throw e;
        const to = Math.min(Math.max(e.to, this.i, e.from + 1), this.end);
        this.i = to;
        t = { type: "error", value: "", raw: this.src.slice(e.from, to), from: e.from, to, nl: false };
      }
      this.tokens.push(t);
      if (t.type === "eof") break;
    }
    return this.tokens;
  }

  private push(type: TokenType, value: string, from: number, extra: Partial<Token> = {}): Token {
    const t: Token = { type, value, raw: this.src.slice(from, this.i), from, to: this.i, nl: this.nl, ...extra };
    this.nl = false;
    this.lastCodeLine = this.map.pos(this.i).line;
    return t;
  }

  private next(): Token {
    const s = this.src;
    // Espaços e comentários
    while (this.i < this.end) {
      const c = s[this.i];
      if (c === "\n") { this.nl = true; this.i++; continue; }
      if (c === " " || c === "\t" || c === "\r" || c === "\f" || c === "\v" || c === "﻿") { this.i++; continue; }
      if (c === "-" && s[this.i + 1] === "-") { this.readComment(); continue; }
      break;
    }
    const from = this.i;
    if (this.i >= this.end) return this.push("eof", "", from);
    const c = s[this.i];

    // Nomes e palavras-chave
    if (isIdStart(c) || isUniLetter(c)) {
      let j = this.i;
      let accented = false;
      while (j < this.end && (isId(s[j]) || isUniLetter(s[j]))) {
        if (s[j] > "\x7f") accented = true;
        j++;
      }
      const word = s.slice(this.i, j);
      if (accented) {
        const fixed = stripAccents(word).replace(/[^A-Za-z0-9_]/g, "_");
        this.fail("PS-E007", { word, fixed }, this.i, j, [{ label: fixed, edits: [{ from: this.i, to: j, text: fixed }] }]);
      }
      this.i = j;
      // Espanhol: y& / y&& = "e", o| / o|| = "ou"
      if (this.lang === "es" && (word === "y" || word === "o")) {
        const sym = word === "y" ? "&" : "|";
        if (s[this.i] === sym) {
          this.i++;
          if (s[this.i] === sym) this.i++;
          return this.push("keyword", word === "y" ? "and" : "or", from);
        }
      }
      const kw = KEYWORD_BY_WORD[this.lang].get(word);
      if (kw) return this.push("keyword", kw, from);
      return this.push("name", word, from);
    }

    // Números
    if (isDigit(c) || (c === "." && isDigit(s[this.i + 1] ?? ""))) return this.readNumber(from);

    // Textos
    if (c === '"' || c === "'") return this.readString(from, c);
    if (c === "`") return this.readInterp(from);
    if (c === "[" && (s[this.i + 1] === "[" || s[this.i + 1] === "=")) {
      const lvl = this.longBracketLevel(this.i);
      if (lvl >= 0) {
        const text = this.readLong(lvl, from);
        return this.push("string", text.replace(/^\r?\n/, ""), from);
      }
    }

    // Operadores
    if (c === "!" && s[this.i + 1] === "=") {
      this.fail("PS-E009", {}, this.i, this.i + 2, [{ label: "~=", edits: [{ from: this.i, to: this.i + 2, text: "~=" }] }]);
    }
    if ((c === "&" && s[this.i + 1] === "&") || (c === "|" && s[this.i + 1] === "|")) {
      const id = c === "&" ? "and" : "or";
      if (this.lang === "es") { this.i += 2; return this.push("keyword", id, from); }
      const fixed = KEYWORDS[id][this.lang];
      this.fail("PS-E010", {
        expected: this.lang === "pt" ? "uma expressão" : "an expression", expectedLuau: "expression",
        got: `\`${c + c}\``, gotLuau: `'${c + c}'`, gotRaw: c + c, other: "es", otherFix: fixed,
      }, this.i, this.i + 2, [{ label: fixed, edits: [{ from: this.i, to: this.i + 2, text: fixed }] }]);
    }
    for (const op of OPS3) if (s.startsWith(op, this.i)) { this.i += 3; return this.push("op", op, from); }
    for (const op of OPS2) if (s.startsWith(op, this.i)) { this.i += 2; return this.push("op", op, from); }
    if (OPS1.includes(c)) { this.i++; return this.push("op", c, from); }

    this.fail("PS-E019", { char: c }, this.i, this.i + 1);
  }

  private readComment() {
    const s = this.src;
    const from = this.i;
    const line = this.map.pos(from).line;
    const ownLine = this.lastCodeLine !== line;
    this.i += 2;
    if (s[this.i] === "[") {
      const lvl = this.longBracketLevel(this.i);
      if (lvl >= 0) {
        const text = this.readLong(lvl, from);
        this.comments.push({ text, block: true, from, to: this.i, line, ownLine });
        return;
      }
    }
    let j = this.i;
    while (j < this.end && s[j] !== "\n") j++;
    const text = s.slice(this.i, j).replace(/\r$/, "");
    this.i = j;
    if (text.startsWith("!")) return; // diretiva (--!idioma, --!estrito): não é comentário
    this.comments.push({ text, block: false, from, to: j, line, ownLine });
  }

  private longBracketLevel(at: number): number {
    const s = this.src;
    if (s[at] !== "[") return -1;
    let j = at + 1, lvl = 0;
    while (s[j] === "=") { lvl++; j++; }
    return s[j] === "[" ? lvl : -1;
  }

  private readLong(lvl: number, from: number): string {
    const s = this.src;
    const openLen = lvl + 2;
    const start = this.i + openLen;
    const close = "]" + "=".repeat(lvl) + "]";
    const endIdx = s.indexOf(close, start);
    if (endIdx < 0 || endIdx >= this.end) this.fail("PS-E011", {}, from, this.end);
    this.i = endIdx + close.length;
    for (let k = start; k < endIdx; k++) if (s[k] === "\n") this.nl = true;
    return s.slice(start, endIdx);
  }

  private readNumber(from: number): Token {
    const s = this.src;
    let j = this.i;
    let text: string;
    if (s[j] === "0" && (s[j + 1] === "x" || s[j + 1] === "X")) {
      j += 2;
      while (j < this.end && /[0-9a-fA-F_]/.test(s[j])) j++;
      text = s.slice(this.i, j);
      this.i = j;
      return this.push("number", text, from, { num: parseInt(text.slice(2).replace(/_/g, ""), 16) });
    }
    if (s[j] === "0" && (s[j + 1] === "b" || s[j + 1] === "B")) {
      j += 2;
      while (j < this.end && /[01_]/.test(s[j])) j++;
      text = s.slice(this.i, j);
      this.i = j;
      return this.push("number", text, from, { num: parseInt(text.slice(2).replace(/_/g, ""), 2) });
    }
    while (j < this.end && (isDigit(s[j]) || s[j] === "_")) j++;
    if (s[j] === "." && s[j + 1] !== ".") { j++; while (j < this.end && (isDigit(s[j]) || s[j] === "_")) j++; }
    if (s[j] === "e" || s[j] === "E") {
      let k = j + 1;
      if (s[k] === "+" || s[k] === "-") k++;
      if (isDigit(s[k] ?? "")) { j = k; while (j < this.end && isDigit(s[j])) j++; }
    }
    text = s.slice(this.i, j);
    this.i = j;
    return this.push("number", text, from, { num: Number(text.replace(/_/g, "")) });
  }

  private readEscape(): string {
    const s = this.src;
    const c = s[this.i++];
    switch (c) {
      case "n": return "\n";
      case "t": return "\t";
      case "r": return "\r";
      case "a": return "\x07";
      case "b": return "\b";
      case "f": return "\f";
      case "v": return "\v";
      case "\\": return "\\";
      case '"': return '"';
      case "'": return "'";
      case "`": return "`";
      case "{": return "{";
      case "}": return "}";
      case "\n": return "\n";
      case "z": while (this.i < this.end && /\s/.test(s[this.i])) this.i++; return "";
      case "x": { const h = s.substr(this.i, 2); this.i += 2; return String.fromCharCode(parseInt(h, 16)); }
      case "u": {
        if (s[this.i] === "{") {
          const close = s.indexOf("}", this.i);
          const cp = parseInt(s.slice(this.i + 1, close), 16);
          this.i = close + 1;
          return String.fromCodePoint(cp);
        }
        return "u";
      }
      default:
        if (isDigit(c)) {
          let digits = c;
          while (digits.length < 3 && isDigit(s[this.i] ?? "")) digits += s[this.i++];
          return String.fromCharCode(Number(digits));
        }
        return c;
    }
  }

  private readString(from: number, q: string): Token {
    const s = this.src;
    this.i++;
    let out = "";
    while (true) {
      if (this.i >= this.end || s[this.i] === "\n") this.fail("PS-E011", {}, from, this.i);
      const c = s[this.i];
      if (c === q) { this.i++; break; }
      if (c === "\\") { this.i++; out += this.readEscape(); continue; }
      out += c;
      this.i++;
    }
    return this.push("string", out, from);
  }

  /** `texto {expr} texto`: guarda pedaços de texto e o intervalo de cada expressão. */
  private readInterp(from: number): Token {
    const s = this.src;
    this.i++;
    const parts: InterpPart[] = [];
    let buf = "";
    while (true) {
      if (this.i >= this.end) this.fail("PS-E011", {}, from, this.i);
      const c = s[this.i];
      if (c === "`") { this.i++; break; }
      if (c === "\\") { this.i++; buf += this.readEscape(); continue; }
      if (c === "{") {
        if (buf) { parts.push({ text: buf }); buf = ""; }
        let depth = 1, j = this.i + 1;
        while (j < this.end && depth > 0) {
          if (s[j] === "{") depth++;
          else if (s[j] === "}") depth--;
          else if (s[j] === '"' || s[j] === "'") { const q = s[j]; j++; while (j < this.end && s[j] !== q) { if (s[j] === "\\") j++; j++; } }
          if (depth > 0) j++;
        }
        if (depth > 0) this.fail("PS-E011", {}, from, this.end);
        parts.push({ from: this.i + 1, to: j });
        this.i = j + 1;
        continue;
      }
      buf += c;
      this.i++;
    }
    if (buf || parts.length === 0) parts.push({ text: buf });
    return this.push("interp", "", from, { parts });
  }
}

export function tokenize(src: string, map: SourceMap, opts: MakeOpts, start = 0, end = src.length) {
  const lx = new Lexer(src, map, opts, start, end);
  const tokens = lx.run();
  return { tokens, comments: lx.comments };
}
