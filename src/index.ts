// PSEUDO: linguagem de ensino com sintaxe Luau em português, inglês e espanhol.
// API pública. Os nomes da API são em inglês (padrão de bibliotecas JavaScript);
// a documentação e as mensagens para o aluno são nos três idiomas.

import runtimeLuau from "../runtime/pseudo_runtime.luau";
import type { Chunk } from "./ast.js";
import { PseudoError, type Diagnostic, type Tone } from "./diagnostics.js";
import { detectLang } from "./lexer.js";
import { LANGS, type Lang } from "./lexicon.js";
import { parse as parseCode } from "./parser.js";
import { Printer } from "./printer.js";
import { Registry, type Extension } from "./registry.js";
import { resolve, type ResolveInfo } from "./resolver.js";
import { VM, LIMITS, type VMOptions } from "./interpreter.js";

import { highlight, completionWords } from "./highlight.js";
export { highlight, completionWords };
export type { HighlightToken, TokenClass } from "./highlight.js";

export const VERSION = "0.4.0";

export interface CompileOptions {
  /** Idioma usado quando o código não tem a linha --!idioma. Padrão: "pt". */
  lang?: Lang;
  tone?: Tone;
  extensions?: Extension[];
}

export interface Result<T> {
  ok: boolean;
  value?: T;
  diagnostics: Diagnostic[];
}

interface Analysis { chunk: Chunk; info: ResolveInfo; reg: Registry; lang: Lang }

function analyze(code: string, o: CompileOptions = {}): Result<Analysis> {
  const reg = new Registry(o.extensions ?? []);
  const lang = detectLang(code) ?? o.lang ?? "pt";
  try {
    const r = parseCode(code, { lang, tone: o.tone ?? "zoeira", extraEvents: reg.eventByWord[lang] });
    const info = resolve(r.chunk, reg, r.map, { lang: r.lang, tone: o.tone ?? "zoeira" });
    return { ok: true, value: { chunk: r.chunk, info, reg, lang: r.lang }, diagnostics: [] };
  } catch (e) {
    if (e instanceof PseudoError) return { ok: false, diagnostics: [e.diagnostic] };
    throw e;
  }
}

/** Confere o código sem executar. Devolve a lista de erros (vazia = tudo certo). */
export function check(code: string, o: CompileOptions = {}): Diagnostic[] {
  return analyze(code, o).diagnostics;
}

/** Lê o código e devolve a árvore (AST), usada pelos blocos e por ferramentas. */
export function parse(code: string, o: CompileOptions = {}): Result<Chunk> {
  const r = analyze(code, o);
  return { ok: r.ok, value: r.value?.chunk, diagnostics: r.diagnostics };
}

/** Traduz o código para outro idioma (pt, en, es), mantendo nomes do aluno e comentários. */
export function translate(code: string, to: Lang, o: CompileOptions = {}): Result<string> {
  const r = analyze(code, o);
  if (!r.ok || !r.value) return { ok: false, diagnostics: r.diagnostics };
  const p = new Printer(r.value.reg, r.value.info, { target: "pseudo", lang: to, sourceLang: r.value.lang });
  return { ok: true, value: p.print(r.value.chunk), diagnostics: [] };
}

/** Formata o código no mesmo idioma (recuo padrão de 4 espaços). */
export function format(code: string, o: CompileOptions = {}): Result<string> {
  const lang = detectLang(code) ?? o.lang ?? "pt";
  return translate(code, lang, o);
}

export interface LuauOptions extends CompileOptions {
  /** "portable" (padrão): usa pseudo_runtime.luau. "roblox": usa task.wait direto. */
  target?: "portable" | "roblox";
}

/** Converte o código PSEUDO para Luau. O resultado precisa do pseudo_runtime.luau quando usa eventos ou esperas. */
export function toLuau(code: string, o: LuauOptions = {}): Result<string> {
  const r = analyze(code, o);
  if (!r.ok || !r.value) return { ok: false, diagnostics: r.diagnostics };
  const p = new Printer(r.value.reg, r.value.info, { target: "luau", lang: "en", sourceLang: r.value.lang, roblox: o.target === "roblox" });
  return { ok: true, value: p.print(r.value.chunk), diagnostics: [] };
}

/** Cria uma máquina virtual para rodar código PSEUDO dentro de um jogo ou app. */
export function create(o: VMOptions = {}): VM {
  return new VM(o);
}

/** Lista das funções, módulos e eventos disponíveis (para autocompletar, blocos e documentação). */
export function catalog(o: { extensions?: Extension[] } = {}) {
  const reg = new Registry(o.extensions ?? []);
  return {
    globals: [...reg.globals.values()],
    events: [...reg.events.values()],
  };
}

export const RUNTIME_LUAU: string = runtimeLuau;
export { VM, LIMITS, LANGS, detectLang };
export type { Diagnostic, Extension, Lang, VMOptions };
export { RawError, PseudoError } from "./diagnostics.js";
import { PObjeto, metodo } from "./objeto.js";
export { PObjeto, metodo, type PropriedadeObjeto } from "./objeto.js";
export { KEYWORDS, TYPES, EVENTS, KEYS, CONTEXTUAL, stripAccents } from "./lexicon.js";
import { toJS, toValue, waitFor } from "./registry.js";
import { PTable, NativeFunction, Multi } from "./values.js";
export { STDLIB, toJS, toValue, waitFor, envolver } from "./registry.js";
export type { ExtensionModule, ExtensionFunction, ParamSpec, FnDef, ModuleDef, ConstDef, EventDef } from "./registry.js";
export { PTable, NativeFunction, Multi, tostr, typeOf } from "./values.js";
export type { Value } from "./values.js";

/** Objeto único com toda a API (para uso via <script>: window.Pseudo). */
export const Pseudo = {
  VERSION, check, parse, translate, format, toLuau, create, catalog, detectLang,
  RUNTIME_LUAU, LIMITS, LANGS, toJS, toValue, waitFor, highlight, completionWords,
  PObjeto, metodo, PTable, NativeFunction, Multi,
};
export default Pseudo;
