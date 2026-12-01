// Destaque de sintaxe usando o próprio leitor do PSEUDO.
// 1) Leitura léxica tolerante: funciona mesmo com o código incompleto ou com erro.
// 2) Quando o programa lê sem erro, a árvore refina: variável declarada, função do aluno,
//    função pronta, módulo, evento, tipo e campo.

import type * as A from "./ast.js";
import { CONTEXTUAL, KEYWORDS, TYPE_BY_WORD, type Lang } from "./lexicon.js";
import { Lexer, SourceMap, detectLang } from "./lexer.js";
import { parse } from "./parser.js";
import { resolve } from "./resolver.js";
import { Registry } from "./registry.js";
import { PseudoError } from "./diagnostics.js";

export type TokenClass =
  | "keyword"      // se, entao, fim, para...
  | "literal"      // verdadeiro, falso, nulo
  | "number"
  | "string"
  | "comment"
  | "directive"    // --!idioma pt
  | "operator"     // + - == ..
  | "punct"        // ( ) { } [ ] , .
  | "variable"     // nome do aluno (uso)
  | "definition"   // nome do aluno sendo criado (local x, parâmetros)
  | "function"     // função do aluno (chamada ou definição)
  | "builtin"      // função pronta: escreva, matematica.raiz
  | "module"       // módulo pronto: matematica, texto, lista
  | "event"        // nome do evento em quando ... faca
  | "type"         // numero, texto, logico, tipos do aluno
  | "property"     // campo: nave.x
  | "error";

export interface HighlightToken { from: number; to: number; cls: TokenClass }

const OPERATORS = new Set(["+", "-", "*", "/", "//", "%", "^", "#", "==", "~=", "<", ">", "<=", ">=", "=", "..", "+=", "-=", "*=", "/=", "//=", "%=", "^=", "..=", "->", "::", "?", "|", "&"]);
const LITERALS = new Set(["true", "false", "nil"]);
const OPERATOR_WORDS = new Set(["and", "or", "not"]);

const regCache = new Map<string, Registry>();
function registryFor(extensions: any[] | undefined): Registry {
  if (extensions && extensions.length) return new Registry(extensions);
  let r = regCache.get("");
  if (!r) { r = new Registry(); regCache.set("", r); }
  return r;
}

export interface HighlightOptions { lang?: Lang; extensions?: any[] }

export function highlight(code: string, o: HighlightOptions = {}): HighlightToken[] {
  const lang: Lang = detectLang(code) ?? o.lang ?? "pt";
  const reg = registryFor(o.extensions);
  const map = new SourceMap(code);
  const opts = { lang, tone: "zoeira" as const };
  const out = new Map<number, HighlightToken>();
  const put = (from: number, to: number, cls: TokenClass) => { if (to > from) out.set(from, { from, to, cls }); };

  // ---------- 1) léxico ----------
  const lexOne = (start: number, end: number) => {
    const lx = new Lexer(code, map, opts, start, end);
    lx.tolerant = true;
    const toks = lx.run();
    for (const c of lx.comments) put(c.from, c.to, "comment");
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      switch (t.type) {
        case "keyword":
          put(t.from, t.to, LITERALS.has(t.value) ? "literal" : OPERATOR_WORDS.has(t.value) ? "keyword" : "keyword");
          break;
        case "number": put(t.from, t.to, "number"); break;
        case "string": put(t.from, t.to, "string"); break;
        case "interp": {
          // Pedaços de texto em cor de texto; expressões dentro de {} com destaque normal.
          let pos = t.from;
          for (const p of t.parts ?? []) {
            if (p.from !== undefined) {
              put(pos, p.from, "string");
              lexOne(p.from, p.to!);
              pos = p.to!;
            }
          }
          put(pos, t.to, "string");
          break;
        }
        case "op": put(t.from, t.to, OPERATORS.has(t.value) ? "operator" : "punct"); break;
        case "error": put(t.from, t.to, "error"); break;
        case "name": {
          const next = toks[i + 1];
          const prev = toks[i - 1];
          const afterDot = prev && prev.type === "op" && (prev.value === "." || prev.value === ":");
          if (t.value === CONTEXTUAL.times[lang] || t.value === CONTEXTUAL.forever[lang]) {
            const isKw = t.value === CONTEXTUAL.forever[lang]
              ? (prev?.type === "keyword" && prev.value === "for") || (lang === "en" && (!prev || t.nl))
              : true;
            if (isKw && !afterDot) { put(t.from, t.to, "keyword"); break; }
          }
          if (!afterDot && reg.globalByWord[lang].has(t.value)) {
            const def = reg.globals.get(reg.globalByWord[lang].get(t.value)!);
            put(t.from, t.to, def?.kind === "module" ? "module" : "builtin");
            break;
          }
          const callNext = next && next.type === "op" && (next.value === "(" || next.value === "{") || next?.type === "string";
          // tipo depois de ":" (local x: numero)
          if (prev?.type === "op" && prev.value === ":" && !callNext && TYPE_BY_WORD[lang].has(t.value)) { put(t.from, t.to, "type"); break; }
          // evento depois de "quando"
          if (prev?.type === "keyword" && prev.value === "when") { put(t.from, t.to, reg.eventByWord[lang].has(t.value) ? "event" : "variable"); break; }
          if (afterDot) {
            // membro de módulo pronto: matematica.raiz
            const owner = toks[i - 2];
            const modId = owner?.type === "name" ? reg.globalByWord[lang].get(owner.value) : undefined;
            if (modId && reg.memberByWord.get(modId)?.[lang].has(t.value)) { put(t.from, t.to, "builtin"); break; }
            if (prev.value === ":" && (reg.stringMethodByWord[lang].has(t.value) || reg.methodByWord[lang].has(t.value))) { put(t.from, t.to, "builtin"); break; }
            put(t.from, t.to, callNext ? "function" : "property");
            break;
          }
          put(t.from, t.to, next && next.type === "op" && next.value === "(" ? "function" : "variable");
          break;
        }
      }
    }
  };
  lexOne(0, code.length);
  // Diretivas (--!idioma) ficam fora dos comentários no léxico: marca à parte.
  const dir = /^[ \t]*--!.*$/gm;
  let m: RegExpExecArray | null;
  while ((m = dir.exec(code))) put(m.index, m.index + m[0].length, "directive");

  // ---------- 2) semântico (se o código lê sem erro) ----------
  try {
    const r = parse(code, { lang, tone: "zoeira", extraEvents: reg.eventByWord[lang] });
    resolve(r.chunk, reg, r.map, opts);
    const name = (from: number, len: number, cls: TokenClass) => put(from, from + len, cls);
    const typeNode = (t: A.TypeNode | undefined): void => {
      if (!t) return;
      switch (t.kind) {
        case "TName": put(t.from, t.from + t.name.length, "type"); t.generics?.forEach(typeNode); break;
        case "TOptional": typeNode(t.inner); break;
        case "TArray": typeNode(t.item); break;
        case "TTable": t.props.forEach((p) => typeNode(p.type)); if (t.indexer) { typeNode(t.indexer.key); typeNode(t.indexer.value); } break;
        case "TFunction": t.params.forEach(typeNode); typeNode(t.ret); break;
        case "TUnion": t.types.forEach(typeNode); break;
        case "TParen": typeNode(t.inner); break;
      }
    };
    const param = (p: A.Param, cls: TokenClass = "definition") => { name(p.from, p.name.length, cls); typeNode(p.type); };
    const isFnValue = (e: A.Expr | undefined) => e?.kind === "Function";

    const visit = (n: any, calleeOf?: any): void => {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach((x) => visit(x)); return; }
      switch (n.kind) {
        case "Name":
          if (n.builtin) {
            const d = reg.def(n.builtin);
            name(n.from, n.name.length, d?.kind === "module" ? "module" : "builtin");
          } else name(n.from, n.name.length, calleeOf ? "function" : "variable");
          return;
        case "Member":
          visit(n.obj);
          if (n.builtin) name(n.nameFrom, n.name.length, "builtin");
          else name(n.nameFrom, n.name.length, calleeOf ? "function" : "property");
          return;
        case "Call":
          visit(n.fn, n);
          visit(n.args);
          return;
        case "Method":
          visit(n.obj);
          name(n.nameFrom, n.name.length, reg.stringMethodByWord[lang].has(n.name) || reg.methodByWord[lang].has(n.name) ? "builtin" : "function");
          visit(n.args);
          return;
        case "Local":
          n.names.forEach((p: A.Param, i: number) => param(p, isFnValue(n.values[i]) ? "function" : "definition"));
          visit(n.values);
          return;
        case "LocalFunction":
          name(n.nameFrom, n.name.length, "function");
          visit(n.func);
          return;
        case "FunctionDecl":
          if (n.target.kind === "Name") name(n.target.from, n.target.name.length, "function");
          else visit(n.target, n);
          visit(n.func);
          return;
        case "Function":
          n.params.forEach((p: A.Param) => param(p));
          typeNode(n.ret);
          visit(n.body);
          return;
        case "NumericFor":
          param(n.var);
          visit([n.start, n.end, n.step, n.body]);
          return;
        case "GenericFor":
          n.vars.forEach((p: A.Param) => param(p));
          visit([n.exprs, n.body]);
          return;
        case "When":
          name(n.eventFrom, n.eventWord.length, "event");
          visit([n.args, n.body]);
          return;
        case "Cast":
          visit(n.expr);
          typeNode(n.type);
          return;
        case "TypeAlias":
          typeNode(n.type);
          return;
      }
      for (const k of Object.keys(n)) {
        if (k === "leading" || k === "trailing" || k === "endComments") continue;
        const v = n[k];
        if (v && typeof v === "object") visit(v);
      }
    };
    visit(r.chunk.block);
  } catch (e) {
    if (!(e instanceof PseudoError)) throw e;
    // Código com erro: fica só o destaque léxico.
  }

  return [...out.values()].sort((a, b) => a.from - b.from);
}

/** Palavras para autocompletar no idioma pedido. */
export function completionWords(lang: Lang, extensions?: any[]) {
  const reg = registryFor(extensions);
  const words: { label: string; type: "keyword" | "function" | "module" | "event" | "type" | "constant"; detail?: string; members?: string[] }[] = [];
  for (const [id, n] of Object.entries(KEYWORDS)) words.push({ label: n[lang], type: LITERALS.has(id) ? "constant" : "keyword", detail: id });
  for (const n of Object.values(CONTEXTUAL)) words.push({ label: n[lang], type: "keyword" });
  for (const d of reg.globals.values()) {
    if (d.kind === "module") words.push({ label: d.names[lang], type: "module", detail: d.luau, members: d.members.map((m) => m.names[lang]) });
    else words.push({ label: d.names[lang], type: d.kind === "fn" ? "function" : "constant", detail: typeof (d as any).luau === "string" ? (d as any).luau : undefined });
  }
  for (const ev of reg.events.values()) words.push({ label: ev.names[lang], type: "event", detail: ev.id });
  return words;
}

