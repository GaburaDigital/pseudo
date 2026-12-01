// Leitor de comandos (parser). Transforma tokens na árvore do programa.
// Aceita a sintaxe do Luau + os atalhos do Scratch, em português, inglês ou espanhol.

import type * as A from "./ast.js";
import {
  CONTEXTUAL, EVENT_BY_WORD, KEYWORDS, TYPE_BY_WORD, closest, keywordInOtherLang, type Lang,
} from "./lexicon.js";
import { makeDiagnostic, PseudoError, type MakeOpts, type Fix } from "./diagnostics.js";
import { Lexer, SourceMap, detectLang, detectStrict, type Comment, type Token } from "./lexer.js";

const WAIT_WORD: Record<Lang, string> = { pt: "espere", en: "wait", es: "esperar" };

// Prioridades dos operadores binários (iguais às do Luau): [esquerda, direita]
const BINARY: Record<string, [number, number]> = {
  or: [1, 1], and: [2, 2],
  "<": [3, 3], ">": [3, 3], "<=": [3, 3], ">=": [3, 3], "==": [3, 3], "~=": [3, 3],
  "..": [5, 4],
  "+": [6, 6], "-": [6, 6],
  "*": [7, 7], "/": [7, 7], "//": [7, 7], "%": [7, 7],
  "^": [10, 9],
};
const UNARY_PRIORITY = 8;
const COMPOUND = new Set(["+=", "-=", "*=", "/=", "//=", "%=", "^=", "..="]);

const MSG_EXPR: Record<Lang, string> = { pt: "uma expressão (valor)", en: "an expression (value)", es: "una expresión (valor)" };
const MSG_NAME: Record<Lang, string> = { pt: "um nome", en: "a name", es: "un nombre" };
const MSG_EOF: Record<Lang, string> = { pt: "o fim do código", en: "the end of the code", es: "el final del código" };
const MSG_STMT: Record<Lang, string> = { pt: "um comando", en: "a statement", es: "un comando" };
const MSG_TYPE: Record<Lang, string> = { pt: "um tipo", en: "a type", es: "un tipo" };

export interface ParseOptions extends Partial<MakeOpts> {
  /** Nomes de eventos extras registrados por extensões: palavra -> id canônico. */
  extraEvents?: Map<string, string>;
}

export class Parser {
  tokens: Token[];
  comments: Comment[];
  p = 0;
  ci = 0;
  opts: MakeOpts;
  private loopDepth = 0;
  private lastEndLine = 0;

  constructor(
    public src: string,
    public map: SourceMap,
    opts: MakeOpts,
    tokens: Token[],
    comments: Comment[],
    public extraEvents: Map<string, string> = new Map(),
  ) {
    this.opts = opts;
    this.tokens = tokens;
    this.comments = comments;
  }

  get lang(): Lang { return this.opts.lang; }
  get t(): Token { return this.tokens[this.p]; }
  peek(n = 1): Token { return this.tokens[Math.min(this.p + n, this.tokens.length - 1)]; }
  advance(): Token { const t = this.tokens[this.p]; if (t.type !== "eof") this.p++; return t; }
  line(offset: number) { return this.map.pos(offset).line; }

  isKw(id: string, t = this.t) { return t.type === "keyword" && t.value === id; }
  isOp(op: string, t = this.t) { return t.type === "op" && t.value === op; }
  word(id: string) { return KEYWORDS[id][this.lang]; }

  // ---------- erros ----------
  describe(t: Token): { got: string; gotLuau: string } {
    if (t.type === "eof") return { got: MSG_EOF[this.lang], gotLuau: "<eof>" };
    if (t.type === "string" || t.type === "interp") return { got: `\`${t.raw}\``, gotLuau: "string" };
    return { got: `\`${t.raw}\``, gotLuau: `'${t.type === "keyword" ? t.value : t.raw}'` };
  }

  fail(code: string, data: Record<string, any>, from: number, to: number, fixes: Fix[] = []): never {
    throw new PseudoError(makeDiagnostic(code, data, { range: this.map.range(from, to), from, to }, this.opts, fixes));
  }

  failExpected(expected: string, expectedLuau: string, t = this.t, fixWord?: string): never {
    const d: Record<string, any> = { expected, expectedLuau, ...this.describe(t), gotRaw: t.raw };
    const fixes: Fix[] = [];
    if (t.type === "name") {
      const other = keywordInOtherLang(t.raw, this.lang);
      if (other) {
        d.other = other.lang;
        d.otherFix = KEYWORDS[other.id][this.lang];
        fixes.push({ label: d.otherFix, edits: [{ from: t.from, to: t.to, text: d.otherFix }] });
      }
    }
    if (fixWord && !fixes.length) fixes.push({ label: fixWord, edits: [{ from: t.from, to: t.from, text: fixWord + " " }] });
    this.fail("PS-E010", d, t.from, Math.max(t.to, t.from + 1), fixes);
  }

  expectKw(id: string, opener?: { id: string; tok: Token }): Token {
    if (this.isKw(id)) return this.advance();
    if (this.t.type === "eof" && opener && id === "end") {
      const openLine = this.line(opener.tok.from);
      this.fail("PS-E001", {
        open: opener.tok.raw, openLuau: opener.id, openLine, end: this.word("end"),
        got: MSG_EOF[this.lang], gotLuau: "<eof>",
      }, opener.tok.from, opener.tok.to, [{ label: this.word("end"), edits: [{ from: this.src.length, to: this.src.length, text: "\n" + this.word("end") }] }]);
    }
    this.failExpected(`\`${this.word(id)}\``, `'${id}'`, this.t, this.word(id));
  }

  expectOp(op: string): Token {
    if (this.isOp(op)) return this.advance();
    this.failExpected(`\`${op}\``, `'${op}'`);
  }

  expectName(): Token {
    if (this.t.type === "name") return this.advance();
    this.failExpected(MSG_NAME[this.lang], "identifier");
  }

  // ---------- comentários ----------
  takeLeading(before: number): Comment[] {
    const out: Comment[] = [];
    while (this.ci < this.comments.length && this.comments[this.ci].from < before) out.push(this.comments[this.ci++]);
    return out;
  }
  takeTrailing(stmtEnd: number): Comment | undefined {
    const c = this.comments[this.ci];
    if (c && !c.ownLine && this.line(c.from) === this.line(stmtEnd)) { this.ci++; return c; }
    return undefined;
  }

  // ---------- programa ----------
  parseChunk(strict: boolean): A.Chunk {
    const header: Comment[] = [];
    const block = this.parseBlock(() => this.t.type === "eof");
    if (this.t.type !== "eof") this.failExpected(MSG_STMT[this.lang], "statement");
    return { block, lang: this.lang, strict, comments: header };
  }

  blockEnds(): boolean {
    const t = this.t;
    return t.type === "eof" || (t.type === "keyword" && (t.value === "end" || t.value === "else" || t.value === "elseif" || t.value === "until"));
  }

  parseBlock(stop: () => boolean = () => this.blockEnds()): A.Block {
    const body: A.Stmt[] = [];
    let prevEnd = this.lastEndLine;
    while (!stop() && !this.blockEnds()) {
      if (this.isOp(";")) { this.advance(); continue; }
      const startTok = this.t;
      const leading = this.takeLeading(startTok.from);
      const firstLine = leading.length ? leading[0].line : this.line(startTok.from);
      const stmt = this.parseStatement();
      if (leading.length) stmt.leading = leading;
      if (prevEnd > 0 && firstLine - prevEnd > 1) stmt.blank = true;
      while (this.isOp(";")) this.advance();
      const tr = this.takeTrailing(stmt.to);
      if (tr) stmt.trailing = tr;
      body.push(stmt);
      prevEnd = this.line(Math.max(stmt.from, stmt.to - 1));
      this.lastEndLine = prevEnd;
      if (stmt.kind === "Return" && !this.blockEnds() && !stop()) {
        this.failExpected(`\`${this.word("end")}\``, "'end'");
      }
    }
    const endComments = this.takeLeading(this.t.type === "eof" ? Infinity : this.t.from);
    return { body, endComments };
  }

  node<T extends object>(from: number, obj: T): T & { from: number; to: number } {
    const prev = this.tokens[this.p - 1];
    return { ...obj, from, to: prev ? prev.to : from } as any;
  }

  // ---------- comandos ----------
  parseStatement(): A.Stmt {
    const t = this.t;
    if (t.type === "keyword") {
      switch (t.value) {
        case "if": return this.parseIf();
        case "while": return this.parseWhile();
        case "do": {
          this.advance();
          const body = this.parseBlock();
          this.expectKw("end", { id: "do", tok: t });
          return this.node(t.from, { kind: "Do", body } as const);
        }
        case "for": return this.parseFor();
        case "repeat": return this.parseRepeat();
        case "function": return this.parseFunctionDecl();
        case "local": return this.parseLocal();
        case "return": return this.parseReturn();
        case "break":
        case "continue": {
          this.advance();
          if (this.loopDepth === 0) this.fail("PS-E020", { word: t.raw, luauWord: t.value }, t.from, t.to);
          return this.node(t.from, { kind: t.value === "break" ? "Break" : "Continue" } as any);
        }
        case "when": return this.parseWhen();
      }
    }
    if (t.type === "name") {
      // tipo Nome = ...   /  exporte tipo Nome = ...
      if (t.value === CONTEXTUAL.export[this.lang] && this.peek().type === "name" && this.peek().value === CONTEXTUAL.type[this.lang]) {
        this.advance();
        return this.parseTypeAlias(true, t.from);
      }
      if (t.value === CONTEXTUAL.type[this.lang] && this.peek().type === "name" && (this.isOp("=", this.peek(2)) || this.isOp("<", this.peek(2)))) {
        return this.parseTypeAlias(false, t.from);
      }
      // forever ... end (inglês)
      if (this.lang === "en" && t.value === "forever" && (this.peek().nl || this.peek().type === "keyword")) {
        this.advance();
        return this.loopBody(t, (body) => this.node(t.from, { kind: "Forever", body } as const), "forever");
      }
      // espere ate x > 5
      if (t.value === WAIT_WORD[this.lang] && this.isKw("until", this.peek())) {
        this.advance(); this.advance();
        const cond = this.parseExpr();
        return this.node(t.from, { kind: "WaitUntil", cond } as const);
      }
    }
    return this.parseExprStatement();
  }

  private loopBody<T>(opener: Token, make: (b: A.Block) => T, openerId: string): T {
    this.loopDepth++;
    const body = this.parseBlock();
    this.loopDepth--;
    this.expectKw("end", { id: openerId, tok: opener });
    return make(body);
  }

  parseIf(): A.Stmt {
    const start = this.advance();
    const clauses: { cond: A.Expr; body: A.Block }[] = [];
    const cond = this.parseExpr();
    this.expectKw("then");
    clauses.push({ cond, body: this.parseBlock() });
    let elseBlock: A.Block | undefined;
    while (this.isKw("elseif")) {
      this.advance();
      const c = this.parseExpr();
      this.expectKw("then");
      clauses.push({ cond: c, body: this.parseBlock() });
    }
    if (this.isKw("else")) {
      this.advance();
      elseBlock = this.parseBlock();
    }
    this.expectKw("end", { id: "if", tok: start });
    return this.node(start.from, { kind: "If", clauses, else: elseBlock } as const);
  }

  parseWhile(): A.Stmt {
    const start = this.advance();
    const cond = this.parseExpr();
    this.expectKw("do");
    return this.loopBody(start, (body) => this.node(start.from, { kind: "While", cond, body } as const), "while");
  }

  parseFor(): A.Stmt {
    const start = this.advance();
    // para sempre ... fim   (pt/es)
    if (this.lang !== "en" && this.t.type === "name" && this.t.value === CONTEXTUAL.forever[this.lang]) {
      const nx = this.peek();
      if (!(this.isOp("=", nx) || this.isOp(",", nx) || this.isOp(":", nx) || this.isKw("in", nx))) {
        this.advance();
        if (this.isKw("do")) this.advance(); // "para sempre faca" também vale
        return this.loopBody(start, (body) => this.node(start.from, { kind: "Forever", body } as const), "for");
      }
    }
    const first = this.parseParam();
    if (this.isOp("=")) {
      this.advance();
      const s = this.parseExpr();
      this.expectOp(",");
      const e = this.parseExpr();
      let step: A.Expr | undefined;
      if (this.isOp(",")) { this.advance(); step = this.parseExpr(); }
      this.expectKw("do");
      return this.loopBody(start, (body) => this.node(start.from, { kind: "NumericFor", var: first, start: s, end: e, step, body } as const), "for");
    }
    const vars = [first];
    while (this.isOp(",")) { this.advance(); vars.push(this.parseParam()); }
    this.expectKw("in");
    const exprs = this.parseExprList();
    this.expectKw("do");
    return this.loopBody(start, (body) => this.node(start.from, { kind: "GenericFor", vars, exprs, body } as const), "for");
  }

  parseRepeat(): A.Stmt {
    const start = this.advance();
    // repita ate cond ... fim   (Scratch: testa antes). "ate" na linha de baixo é o repeat...until do Luau com corpo vazio.
    if (this.isKw("until") && !this.t.nl) {
      this.advance();
      const cond = this.parseExpr();
      if (this.isKw("do")) this.advance();
      return this.loopBody(start, (body) => this.node(start.from, { kind: "RepeatUntilScratch", cond, body } as const), "repeat");
    }
    // repita 10 vezes ... fim
    const save = this.p, saveCi = this.ci;
    try {
      const count = this.parseExpr();
      if (this.t.type === "name" && this.t.value === CONTEXTUAL.times[this.lang]) {
        this.advance();
        if (this.isKw("do")) this.advance();
        return this.loopBody(start, (body) => this.node(start.from, { kind: "RepeatTimes", count, body } as const), "repeat");
      }
    } catch (e) {
      if (!(e instanceof PseudoError)) throw e;
    }
    this.p = save; this.ci = saveCi;
    // repita ... ate cond   (Luau clássico)
    this.loopDepth++;
    const body = this.parseBlock();
    this.loopDepth--;
    if (!this.isKw("until")) {
      if (this.t.type === "eof") {
        this.fail("PS-E001", {
          open: start.raw, openLuau: "repeat", openLine: this.line(start.from), end: this.word("until"),
          got: MSG_EOF[this.lang], gotLuau: "<eof>",
        }, start.from, start.to);
      }
      this.expectKw("until");
    }
    this.advance();
    const cond = this.parseExpr();
    return this.node(start.from, { kind: "Repeat", body, cond } as const);
  }

  parseWhen(): A.Stmt {
    const start = this.advance();
    let nameTok = this.expectName();
    // quando Botao1.clicado faca: evento de um objeto (componente de app)
    let alvo: A.Expr | undefined;
    if (this.isOp(".")) {
      this.advance();
      alvo = { kind: "Name", name: nameTok.value, from: nameTok.from, to: nameTok.to };
      nameTok = this.expectName();
    }
    const event = EVENT_BY_WORD[this.lang].get(nameTok.value) ?? this.extraEvents.get(nameTok.value);
    if (!event) {
      const known = [...EVENT_BY_WORD[this.lang].keys(), ...this.extraEvents.keys()];
      const suggestion = closest(nameTok.value, known);
      this.fail("PS-E018", { name: nameTok.value, suggestion }, nameTok.from, nameTok.to,
        suggestion ? [{ label: suggestion, edits: [{ from: nameTok.from, to: nameTok.to, text: suggestion }] }] : []);
    }
    let args: A.Expr[] = alvo ? [alvo] : [];
    if (!alvo && this.isOp("(")) {
      this.advance();
      if (!this.isOp(")")) args = this.parseExprList();
      this.expectOp(")");
    }
    this.expectKw("do");
    const saveLoop = this.loopDepth;
    this.loopDepth = 0;
    const body = this.parseBlock();
    this.loopDepth = saveLoop;
    this.expectKw("end", { id: "when", tok: start });
    return this.node(start.from, { kind: "When", event, eventWord: nameTok.value, eventFrom: nameTok.from, args, body, ...(alvo ? { target: true } : {}) } as const);
  }

  parseFuncBody(start: Token, name?: string): A.FunctionExpr {
    this.expectOp("(");
    const params: A.Param[] = [];
    let vararg = false;
    if (!this.isOp(")")) {
      while (true) {
        if (this.isOp("...")) {
          this.advance();
          vararg = true;
          if (this.isOp(":")) { this.advance(); this.parseType(); }
          break;
        }
        params.push(this.parseParam());
        if (!this.isOp(",")) break;
        this.advance();
      }
    }
    this.expectOp(")");
    let ret: A.TypeNode | undefined;
    if (this.isOp(":")) { this.advance(); ret = this.parseType(); }
    const saveLoop = this.loopDepth;
    this.loopDepth = 0;
    const body = this.parseBlock();
    this.loopDepth = saveLoop;
    this.expectKw("end", { id: "function", tok: start });
    return this.node(start.from, { kind: "Function", params, vararg, ret, body, name } as const);
  }

  parseFunctionDecl(): A.Stmt {
    const start = this.advance();
    const n = this.expectName();
    let target: A.Expr = { kind: "Name", name: n.value, from: n.from, to: n.to };
    let method: string | undefined;
    let full = n.value;
    while (this.isOp(".")) {
      this.advance();
      const m = this.expectName();
      target = { kind: "Member", obj: target, name: m.value, nameFrom: m.from, from: target.from, to: m.to };
      full += "." + m.value;
    }
    if (this.isOp(":")) {
      this.advance();
      method = this.expectName().value;
      full += ":" + method;
    }
    const func = this.parseFuncBody(start, full);
    return this.node(start.from, { kind: "FunctionDecl", target, method, func } as const);
  }

  parseLocal(): A.Stmt {
    const start = this.advance();
    if (this.isKw("function")) {
      const fnTok = this.advance();
      const n = this.expectName();
      const func = this.parseFuncBody(fnTok, n.value);
      return this.node(start.from, { kind: "LocalFunction", name: n.value, nameFrom: n.from, func } as const);
    }
    const names = [this.parseParam()];
    while (this.isOp(",")) { this.advance(); names.push(this.parseParam()); }
    let values: A.Expr[] = [];
    if (this.isOp("=")) { this.advance(); values = this.parseExprList(); }
    return this.node(start.from, { kind: "Local", names, values } as const);
  }

  parseParam(): A.Param {
    const n = this.expectName();
    let type: A.TypeNode | undefined;
    if (this.isOp(":")) { this.advance(); type = this.parseType(); }
    return { name: n.value, type, from: n.from, to: this.tokens[this.p - 1].to };
  }

  parseReturn(): A.Stmt {
    const start = this.advance();
    let values: A.Expr[] = [];
    if (!this.blockEnds() && !this.isOp(";")) values = this.parseExprList();
    return this.node(start.from, { kind: "Return", values } as const);
  }

  parseTypeAlias(exported: boolean, from: number): A.Stmt {
    this.advance(); // tipo
    const name = this.expectName().value;
    const generics: string[] = [];
    if (this.isOp("<")) {
      this.advance();
      while (true) {
        generics.push(this.expectName().value);
        if (!this.isOp(",")) break;
        this.advance();
      }
      this.expectOp(">");
    }
    this.expectOp("=");
    const type = this.parseType();
    return this.node(from, { kind: "TypeAlias", exported, name, generics, type } as const);
  }

  parseExprStatement(): A.Stmt {
    const start = this.t;
    if (start.type !== "name" && !this.isOp("(")) {
      if ((start.type === "number" || start.type === "string") && this.isOp("=", this.peek())) this.fail("PS-E016", {}, start.from, start.to);
      this.failExpected(MSG_STMT[this.lang], "statement");
    }
    const e = this.parseSuffixed();
    if (this.isOp("=") || this.isOp(",")) {
      const targets = [e];
      while (this.isOp(",")) { this.advance(); targets.push(this.parseSuffixed()); }
      for (const tg of targets) this.checkAssignable(tg);
      this.expectOp("=");
      const values = this.parseExprList();
      return this.node(start.from, { kind: "Assign", targets, values } as const);
    }
    if (this.t.type === "op" && COMPOUND.has(this.t.value)) {
      const op = this.advance().value;
      this.checkAssignable(e);
      const value = this.parseExpr();
      return this.node(start.from, { kind: "Compound", op, target: e, value } as const);
    }
    if (e.kind === "Call" || e.kind === "Method") return this.node(start.from, { kind: "CallStat", call: e } as const);
    if (this.isOp("==")) this.fail("PS-E016", {}, e.from, this.t.to);
    // Espanhol: "y" ou "o" sozinho como operador
    this.checkSpanishOperator(e);
    this.failExpected(`\`=\``, "'='", this.t);
  }

  checkAssignable(e: A.Expr) {
    if (e.kind !== "Name" && e.kind !== "Index" && e.kind !== "Member") this.fail("PS-E016", {}, e.from, e.to);
  }

  // ---------- expressões ----------
  parseExprList(): A.Expr[] {
    const list = [this.parseExpr()];
    while (this.isOp(",")) { this.advance(); list.push(this.parseExpr()); }
    return list;
  }

  binaryOp(t: Token): string | null {
    if (t.type === "keyword" && (t.value === "and" || t.value === "or")) return t.value;
    if (t.type === "op" && BINARY[t.value] && t.value !== "and") return t.value;
    return null;
  }

  startsExpr(t: Token): boolean {
    if (t.type === "name" || t.type === "number" || t.type === "string" || t.type === "interp") return true;
    if (t.type === "keyword") return ["nil", "true", "false", "not", "function", "if"].includes(t.value);
    return t.type === "op" && ["(", "{", "-", "#", "..."].includes(t.value);
  }

  checkSpanishOperator(_left: A.Expr) {
    const t = this.t;
    if (this.lang !== "es" || t.type !== "name" || (t.value !== "y" && t.value !== "o") || t.nl) return;
    const nx = this.peek();
    if (this.isOp("=", nx) || this.isOp(",", nx) || !this.startsExpr(nx)) return;
    const sym = t.value === "y" ? "&" : "|";
    this.fail("PS-E008", { word: t.value }, t.from, t.to, [{ label: t.value + sym, edits: [{ from: t.to, to: t.to, text: sym }] }]);
  }

  parseExpr(limit = 0): A.Expr {
    let left: A.Expr;
    const t = this.t;
    if (this.isKw("not") || this.isOp("-") || this.isOp("#")) {
      this.advance();
      const arg = this.parseExpr(UNARY_PRIORITY);
      left = { kind: "Unary", op: t.type === "keyword" ? "not" : t.value, arg, from: t.from, to: arg.to };
    } else {
      left = this.parseSimple();
    }
    while (true) {
      const op = this.binaryOp(this.t);
      if (!op) { this.checkSpanishOperator(left); break; }
      const [lp, rp] = BINARY[op];
      if (lp <= limit) break;
      this.advance();
      const right = this.parseExpr(rp);
      left = { kind: "Binary", op, left, right, from: left.from, to: right.to };
    }
    if (limit === 0 && this.isOp("::")) {
      this.advance();
      const type = this.parseType();
      left = { kind: "Cast", expr: left, type, from: left.from, to: type.to };
    }
    return left;
  }

  parseSimple(): A.Expr {
    const t = this.t;
    switch (t.type) {
      case "number": this.advance(); return { kind: "Number", value: t.num!, raw: t.raw, from: t.from, to: t.to };
      case "string": this.advance(); return { kind: "String", value: t.value, raw: t.raw, from: t.from, to: t.to };
      case "interp": this.advance(); return this.parseInterp(t);
      case "keyword":
        if (t.value === "nil") { this.advance(); return { kind: "Nil", from: t.from, to: t.to }; }
        if (t.value === "true" || t.value === "false") { this.advance(); return { kind: "Bool", value: t.value === "true", from: t.from, to: t.to }; }
        if (t.value === "function") { this.advance(); return this.parseFuncBody(t); }
        if (t.value === "if") return this.parseIfExpr();
        break;
      case "op":
        if (t.value === "...") { this.advance(); return { kind: "Vararg", from: t.from, to: t.to }; }
        if (t.value === "{") return this.parseTable();
        break;
    }
    return this.parseSuffixed();
  }

  parseIfExpr(): A.Expr {
    const start = this.advance();
    const cond = this.parseExpr();
    this.expectKw("then");
    const then = this.parseExpr();
    const elseifs: { cond: A.Expr; value: A.Expr }[] = [];
    while (this.isKw("elseif")) {
      this.advance();
      const c = this.parseExpr();
      this.expectKw("then");
      elseifs.push({ cond: c, value: this.parseExpr() });
    }
    this.expectKw("else");
    const els = this.parseExpr();
    return { kind: "IfExpr", cond, then, elseifs, else: els, from: start.from, to: els.to };
  }

  parseInterp(t: Token): A.Expr {
    const parts: (string | A.Expr)[] = [];
    for (const part of t.parts!) {
      if (part.text !== undefined) { parts.push(part.text); continue; }
      const lx = new Lexer(this.src, this.map, this.opts, part.from!, part.to!);
      const toks = lx.run();
      const sub = new Parser(this.src, this.map, this.opts, toks, [], this.extraEvents);
      const e = sub.parseExpr();
      if (sub.t.type !== "eof") sub.failExpected("`}`", "'}'");
      parts.push(e);
    }
    return { kind: "Interp", parts, from: t.from, to: t.to };
  }

  parsePrimary(): A.Expr {
    const t = this.t;
    if (t.type === "name") {
      this.advance();
      return { kind: "Name", name: t.value, from: t.from, to: t.to };
    }
    if (this.isOp("(")) {
      this.advance();
      const expr = this.parseExpr();
      const close = this.expectOp(")");
      return { kind: "Paren", expr, from: t.from, to: close.to };
    }
    this.failExpected(MSG_EXPR[this.lang], "expression");
  }

  parseSuffixed(): A.Expr {
    let e = this.parsePrimary();
    while (true) {
      const t = this.t;
      if (this.isOp(".")) {
        this.advance();
        // Depois do ponto qualquer palavra vale, inclusive palavras-chave (nave.fim).
        const n = this.t;
        if (n.type !== "name" && n.type !== "keyword") this.failExpected(MSG_NAME[this.lang], "identifier");
        this.advance();
        e = { kind: "Member", obj: e, name: n.raw, nameFrom: n.from, from: e.from, to: n.to };
      } else if (this.isOp("[")) {
        this.advance();
        const key = this.parseExpr();
        const close = this.expectOp("]");
        e = { kind: "Index", obj: e, key, from: e.from, to: close.to };
      } else if (this.isOp(":") && (this.peek().type === "name" || this.peek().type === "keyword") && this.isCallStart(this.peek(2))) {
        this.advance();
        const n = this.advance();
        const args = this.parseArgs();
        e = { kind: "Method", obj: e, name: n.raw, nameFrom: n.from, args, from: e.from, to: this.tokens[this.p - 1].to };
      } else if ((this.isOp("(") && !t.nl) || t.type === "string" || (this.isOp("{"))) {
        const args = this.parseArgs();
        e = { kind: "Call", fn: e, args, from: e.from, to: this.tokens[this.p - 1].to };
      } else break;
    }
    return e;
  }

  isCallStart(t: Token) { return this.isOp("(", t) || this.isOp("{", t) || t.type === "string"; }

  parseArgs(): A.Expr[] {
    const t = this.t;
    if (t.type === "string") { this.advance(); return [{ kind: "String", value: t.value, raw: t.raw, from: t.from, to: t.to }]; }
    if (this.isOp("{")) return [this.parseTable()];
    this.expectOp("(");
    if (this.isOp(")")) { this.advance(); return []; }
    const args = this.parseExprList();
    this.expectOp(")");
    return args;
  }

  parseTable(): A.Expr {
    const start = this.expectOp("{");
    const fields: A.TableField[] = [];
    while (!this.isOp("}")) {
      if (this.isOp("[")) {
        this.advance();
        const key = this.parseExpr();
        this.expectOp("]");
        this.expectOp("=");
        fields.push({ kind: "keyed", key, value: this.parseExpr() });
      } else if ((this.t.type === "name" || this.t.type === "keyword") && this.isOp("=", this.peek()) && !this.isOp("==", this.peek())) {
        const n = this.advance();
        this.advance();
        fields.push({ kind: "named", name: n.raw, value: this.parseExpr() });
      } else {
        fields.push({ kind: "item", value: this.parseExpr() });
      }
      if (this.isOp(",") || this.isOp(";")) { this.advance(); continue; }
      break;
    }
    // Comentários dentro da tabela ficam como comentários do próximo comando.
    const close = this.expectOp("}");
    return { kind: "Table", fields, from: start.from, to: close.to };
  }

  // ---------- tipos ----------
  parseType(): A.TypeNode {
    const first = this.parseSimpleType();
    if (this.isOp("|")) {
      const types = [first];
      while (this.isOp("|")) { this.advance(); types.push(this.parseSimpleType()); }
      return { kind: "TUnion", types, from: first.from, to: types[types.length - 1].to };
    }
    return first;
  }

  parseSimpleType(): A.TypeNode {
    const t = this.t;
    let ty: A.TypeNode;
    if (t.type === "name" || (t.type === "keyword" && t.value === "nil")) {
      this.advance();
      const word = t.raw;
      const prim = TYPE_BY_WORD[this.lang].get(word);
      let name = prim ?? word;
      let builtin = !!prim;
      // Tipos com ponto (Modulo.Tipo)
      while (this.isOp(".")) { this.advance(); name += "." + this.expectName().value; builtin = false; }
      let generics: A.TypeNode[] | undefined;
      if (this.isOp("<")) {
        this.advance();
        generics = [this.parseType()];
        while (this.isOp(",")) { this.advance(); generics.push(this.parseType()); }
        this.expectOp(">");
      }
      ty = { kind: "TName", name, builtin, generics, from: t.from, to: this.tokens[this.p - 1].to };
    } else if (t.type === "string") {
      this.advance();
      ty = { kind: "TString", value: t.value, from: t.from, to: t.to };
    } else if (this.isOp("{")) {
      this.advance();
      if (this.isOp("}")) { this.advance(); ty = { kind: "TTable", props: [], from: t.from, to: this.tokens[this.p - 1].to }; }
      else if (this.isOp("[")) {
        this.advance();
        const key = this.parseType();
        this.expectOp("]"); this.expectOp(":");
        const value = this.parseType();
        if (this.isOp(",")) this.advance();
        this.expectOp("}");
        ty = { kind: "TTable", props: [], indexer: { key, value }, from: t.from, to: this.tokens[this.p - 1].to };
      } else if ((this.t.type === "name" || this.t.type === "keyword") && this.isOp(":", this.peek())) {
        const props: { name: string; type: A.TypeNode }[] = [];
        while (!this.isOp("}")) {
          const n = this.advance();
          this.expectOp(":");
          props.push({ name: n.raw, type: this.parseType() });
          if (this.isOp(",") || this.isOp(";")) this.advance(); else break;
        }
        this.expectOp("}");
        ty = { kind: "TTable", props, from: t.from, to: this.tokens[this.p - 1].to };
      } else {
        const item = this.parseType();
        this.expectOp("}");
        ty = { kind: "TArray", item, from: t.from, to: this.tokens[this.p - 1].to };
      }
    } else if (this.isOp("(")) {
      this.advance();
      const params: A.TypeNode[] = [];
      if (!this.isOp(")")) {
        params.push(this.parseType());
        while (this.isOp(",")) { this.advance(); params.push(this.parseType()); }
      }
      this.expectOp(")");
      if (this.isOp("->")) {
        this.advance();
        const ret = this.parseType();
        ty = { kind: "TFunction", params, ret, from: t.from, to: ret.to };
      } else {
        ty = { kind: "TParen", inner: params[0], from: t.from, to: this.tokens[this.p - 1].to };
      }
    } else {
      this.failExpected(MSG_TYPE[this.lang], "type");
    }
    while (this.isOp("?")) {
      const q = this.advance();
      ty = { kind: "TOptional", inner: ty, from: ty.from, to: q.to };
    }
    return ty;
  }
}

export interface ParseResult { chunk: A.Chunk; map: SourceMap; comments: Comment[]; lang: Lang }

/** Lê um código PSEUDO e devolve a árvore. Lança PseudoError com diagnóstico em caso de erro. */
export function parse(src: string, options: ParseOptions = {}): ParseResult {
  const lang = detectLang(src) ?? options.lang ?? "pt";
  const opts: MakeOpts = { lang, tone: options.tone ?? "zoeira" };
  const map = new SourceMap(src);
  const lx = new Lexer(src, map, opts);
  const tokens = lx.run();
  const parser = new Parser(src, map, opts, tokens, lx.comments, options.extraEvents);
  const chunk = parser.parseChunk(detectStrict(src));
  return { chunk, map, comments: lx.comments, lang };
}
