// Biblioteca padrão do PSEUDO e registro de extensões.
// Cada função tem: nomes nos três idiomas, equivalente em Luau e implementação.

import { EVENTS, DATE_FIELDS, DATE_FIELD_BY_WORD, stripAccents, type Lang, LANGS } from "./lexicon.js";
import { RawError } from "./diagnostics.js";
import {
  ACTIVE, Multi, NativeFunction, PFunction, PTable, fmtNumber, tostr, typeOf, utf8Len,
  type NativeCtx, type NativeGenImpl, type NativeImpl, type Value,
} from "./values.js";

export type Names = Record<Lang, string>;
export type ParamType = "number" | "string" | "boolean" | "table" | "function" | "any";

export interface ParamSpec {
  type: ParamType;
  names?: Names;
  optional?: boolean;
  /** Valor padrão mostrado no bloco. */
  default?: Value;
}

/** Como a função vira Luau: nome de função ou modelo com os argumentos já escritos. */
export type LuauForm = string | ((args: string[]) => string);

export interface FnDef {
  kind: "fn";
  id: string;
  names: Names;
  luau: LuauForm;
  /** Forma alternativa para a exportação "Luau Roblox". */
  luauRoblox?: LuauForm;
  params?: ParamSpec[];
  returns?: ParamType | "nil";
  yields?: boolean;
  impl: NativeImpl | NativeGenImpl;
  /** Texto do bloco, com {0}, {1}... no lugar dos valores. */
  block?: Partial<Names>;
  /** Pode ser usada como método de texto: nome:maiusculas(). */
  stringMethod?: boolean;
  category?: string;
}

export interface ConstDef { kind: "const"; id: string; names: Names; luau: string; value: Value }
export interface ModuleDef { kind: "module"; id: string; names: Names; luau: string; members: (FnDef | ConstDef)[] }
export type Def = FnDef | ConstDef | ModuleDef;

export interface EventDef { id: string; names: Names; luau?: string; params?: ParamSpec[] }

// ------------------------------------------------------------------
// Extensões (API pública para quem embute o PSEUDO)
// ------------------------------------------------------------------

export interface ExtensionFunction {
  /** Id canônico em inglês, sem espaços (ex.: "move"). */
  id: string;
  names: Names;
  /** Nome em Luau. Padrão: `<Extensao>.<id>`. */
  luau?: LuauForm;
  params?: ParamSpec[];
  returns?: ParamType | "nil";
  /**
   * Implementação. Recebe os valores PSEUDO. Pode devolver um valor ou uma Promise:
   * nesse caso o roteiro do aluno espera a Promise terminar (ex.: tirar foto).
   */
  run: (args: Value[], ctx: NativeCtx) => unknown;
  block?: Partial<Names>;
}

export interface Extension {
  /** Id da extensão (ex.: "nave"). Também vira o nome do módulo no Luau (Nave). */
  id: string;
  /** Nome da categoria nos blocos. */
  names?: Names;
  /** Cor da categoria (hex). */
  color?: string;
  /** Categoria de blocos onde as funções aparecem (ex.: "screen" = azul de movimento, "sensing" = sensores). */
  categoria?: string;
  functions?: ExtensionFunction[];
  /** Constantes/valores globais. */
  values?: { id: string; names: Names; value: unknown; luau?: string }[];
  /** Eventos que o jogo dispara com vm.emit(id, ...). */
  events?: EventDef[];
  /** Módulos (ex.: tela.retangulo). O id do módulo precisa ser único (ex.: "screen"). */
  modules?: ExtensionModule[];
  /**
   * Nomes de métodos de objetos criados pela extensão (ex.: t:avance(50) numa tartaruga).
   * Servem para traduzir, colorir e exportar; a implementação fica no objeto.
   */
  methods?: { id: string; names: Names }[];
  /**
   * Nomes de propriedades dos objetos da extensão (ex.: Botao1.texto). Só servem para
   * traduzir: o objeto (PObjeto) aceita os nomes dos três idiomas.
   */
  properties?: { id: string; names: Names }[];
}

export interface ExtensionModule {
  id: string;
  names: Names;
  /** Nome no Luau. Padrão: id com a primeira letra maiúscula. */
  luau?: string;
  functions?: ExtensionFunction[];
  values?: { id: string; names: Names; value: unknown; luau?: string }[];
}

/** Marca para uma função de extensão pedir que o roteiro do aluno espere (sem travar). */
export interface WaitMarker { __pseudoWait: number; value?: unknown }
/** Use em run(): `return waitFor(0.5)` faz o roteiro esperar 0,5 s (tempo do jogo). */
export function waitFor(seconds: number, value?: unknown): WaitMarker {
  return { __pseudoWait: seconds, value };
}

// ------------------------------------------------------------------
// Ajudantes para checar argumentos
// ------------------------------------------------------------------

function argErr(ctx: NativeCtx, index: number, expected: string, got: Value, fnLuau = ""): never {
  throw new RawError("PS-E017", { fn: ctx.displayName, fnLuau: fnLuau || ctx.displayName, index, expected, got: typeOf(got) });
}
const num = (a: Value[], i: number, ctx: NativeCtx): number => (typeof a[i] === "number" ? (a[i] as number) : argErr(ctx, i + 1, "number", a[i]));
const optNum = (a: Value[], i: number, ctx: NativeCtx, d: number): number => (a[i] === undefined ? d : num(a, i, ctx));
const str = (a: Value[], i: number, ctx: NativeCtx): string => {
  const v = a[i];
  if (typeof v === "string") return v;
  if (typeof v === "number") return fmtNumber(v);
  return argErr(ctx, i + 1, "string", v);
};
const tbl = (a: Value[], i: number, ctx: NativeCtx): PTable => (a[i] instanceof PTable ? (a[i] as PTable) : argErr(ctx, i + 1, "table", a[i]));
const chars = (s: string) => Array.from(s);
const checkStr = (s: string) => {
  if (s.length > ACTIVE.maxString) throw new RawError("PS-E014", { limit: ACTIVE.maxString, what: "caracteres" });
  return s;
};

/** Índice de texto estilo Luau (1 = primeiro, -1 = último) para posição 0-based. */
function relIndex(i: number, len: number): number {
  if (i < 0) return Math.max(len + i, 0);
  return i === 0 ? 0 : i - 1;
}

function toNumber(v: Value, base?: number): Value {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  if (base !== undefined && base !== 10) {
    if (!/^[0-9a-zA-Z]+$/.test(s)) return undefined;
    const n = parseInt(s, base);
    return Number.isNaN(n) ? undefined : n;
  }
  if (/^[-+]?0[xX][0-9a-fA-F]+$/.test(s)) return parseInt(s, 16);
  if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s)) return Number(s);
  if (/^[-+]?(inf|nan)$/i.test(s)) return undefined;
  return undefined;
}

function luauRound(n: number): number {
  return n < 0 ? -Math.round(-n) : Math.round(n);
}

/** string.format simplificado: %d %i %s %f %.Nf %x %X %q %%. */
function format(fmt: string, args: Value[], ctx: NativeCtx): string {
  let i = 0;
  return fmt.replace(/%([-0 +#]*)(\d*)(?:\.(\d+))?([diouxXeEfgGqs%])/g, (_m, flags: string, width: string, prec: string, conv: string) => {
    if (conv === "%") return "%";
    const v = args[i++];
    let out: string;
    switch (conv) {
      case "d": case "i": case "u": out = String(Math.trunc(num([v], 0, ctx))); break;
      case "o": out = Math.trunc(num([v], 0, ctx)).toString(8); break;
      case "x": out = Math.trunc(num([v], 0, ctx)).toString(16); break;
      case "X": out = Math.trunc(num([v], 0, ctx)).toString(16).toUpperCase(); break;
      case "f": out = num([v], 0, ctx).toFixed(prec ? Number(prec) : 6); break;
      case "e": case "E": out = num([v], 0, ctx).toExponential(prec ? Number(prec) : 6); if (conv === "E") out = out.toUpperCase(); break;
      case "g": case "G": out = fmtNumber(Number(num([v], 0, ctx).toPrecision(prec ? Number(prec) : 6))); break;
      case "q": out = JSON.stringify(tostr(v)); break;
      default: out = tostr(v); if (prec) out = out.slice(0, Number(prec));
    }
    if (flags.includes("+") && typeof v === "number" && v >= 0 && conv !== "s") out = "+" + out;
    const w = Number(width || 0);
    if (out.length < w) out = flags.includes("-") ? out.padEnd(w) : out.padStart(w, flags.includes("0") && conv !== "s" ? "0" : " ");
    return out;
  });
}

// ------------------------------------------------------------------
// Definições
// ------------------------------------------------------------------

const N = (pt: string, en: string, es: string): Names => ({ pt, en, es });
/** Ano, mês, dia, hora, minuto, segundo e dia da semana (1 = domingo, como no Luau). */
function partesDaData(): Record<string, number> {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), weekday: d.getDay() + 1 };
}
/** "ano", "year", "año", "Mês"... → id da parte (ou undefined). */
export function parteDaData(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const w = stripAccents(v.trim().toLowerCase()).replace(/\s+/g, "_");
  for (const l of LANGS) { const id = DATE_FIELD_BY_WORD[l].get(w); if (id) return id; }
  return undefined;
}

const fn = (id: string, names: Names, luau: LuauForm, impl: NativeImpl, extra: Partial<FnDef> = {}): FnDef =>
  ({ kind: "fn", id, names, luau, impl, ...extra });
const genFn = (id: string, names: Names, luau: LuauForm, impl: NativeGenImpl, extra: Partial<FnDef> = {}): FnDef =>
  ({ kind: "fn", id, names, luau, impl, yields: true, ...extra });

/** Iteradores usados por pares/ipares. */
const NEXT = new NativeFunction("next", (a, ctx) => {
  const t = tbl(a, 0, ctx);
  const r = t.next(a[1]);
  return r ? new Multi(r) : undefined;
}, false, N("proximo", "next", "siguiente"));

const INEXT = new NativeFunction("inext", (a) => {
  const t = a[0] as PTable;
  const i = (a[1] as number) + 1;
  const v = t.get(i);
  return v === undefined ? undefined : new Multi([i, v]);
}, false, N("ipares", "ipairs", "ipares"));

export const STDLIB: Def[] = [
  // ---- globais ----
  fn("print", N("escreva", "print", "escribir"), "print", (a, ctx) => {
    ctx.vm.print(a.map(tostr).join("\t"));
    return undefined;
  }, { params: [{ type: "any" }], block: N("escreva {0}", "print {0}", "escribir {0}") }),
  genFn("ask", N("pergunte", "ask", "preguntar"), "Pseudo.ask", function* (a, ctx) {
    const answer = yield { t: "ask", prompt: a[0] === undefined ? "" : tostr(a[0]) };
    return answer ?? "";
  }, { params: [{ type: "string" }], returns: "string", block: N("pergunte {0} e espere", "ask {0} and wait", "preguntar {0} y esperar") }),
  fn("tonumber", N("para_numero", "tonumber", "a_numero"), "tonumber", (a) => toNumber(a[0], a[1] as number | undefined), { params: [{ type: "any" }], returns: "number" }),
  fn("tostring", N("para_texto", "tostring", "a_texto"), "tostring", (a) => tostr(a[0]), { params: [{ type: "any" }], returns: "string" }),
  // tipo_de devolve sempre o nome do Luau ("number", "string"...), igual nos três idiomas,
  // para que um programa traduzido continue funcionando (ex.: tipo_de(x) == "number").
  fn("typeof", N("tipo_de", "typeof", "tipo_de"), "typeof", (a) => typeOf(a[0]), { params: [{ type: "any" }], returns: "string" }),
  fn("error", N("erro", "error", "error"), "error", (a) => { throw new RawError("PS-E015", { message: tostr(a[0]) }); }),
  fn("assert", N("afirme", "assert", "afirmar"), "assert", (a) => {
    if (a[0] === undefined || a[0] === false) throw new RawError("PS-E015", { message: a[1] === undefined ? "assertion failed!" : tostr(a[1]) });
    return new Multi(a);
  }),
  fn("pairs", N("pares", "pairs", "pares"), "pairs", (a, ctx) => new Multi([NEXT, tbl(a, 0, ctx), undefined])),
  fn("ipairs", N("ipares", "ipairs", "ipares"), "ipairs", (a, ctx) => new Multi([INEXT, tbl(a, 0, ctx), 0])),
  fn("next", N("proximo", "next", "siguiente"), "next", (a, ctx) => NEXT.impl(a, ctx) as Value),
  genFn("pcall", N("tente", "pcall", "intentar"), "pcall", function* (a, ctx) {
    try {
      const r: Value[] = yield* ctx.vm.callValue(a[0], a.slice(1), ctx.displayName);
      return new Multi([true, ...r]);
    } catch (e: any) {
      if (e && e.diagnostic) return new Multi([false, e.diagnostic.parts.what]);
      throw e;
    }
  }),
  genFn("wait", N("espere", "wait", "esperar"), "Pseudo.wait", function* (a, ctx) {
    const s = optNum(a, 0, ctx, 0);
    yield s > 0 ? { t: "wait", s } : { t: "frame" };
    return undefined;
  }, { luauRoblox: "task.wait", params: [{ type: "number", optional: true, default: 1 }], block: N("espere {0} seg", "wait {0} seconds", "esperar {0} seg") }),
  fn("stop_all", N("pare_tudo", "stop_all", "parar_todo"), "Pseudo.stopAll", (_a, ctx) => { ctx.vm.stopAll(); return undefined; }, { block: N("pare tudo", "stop all", "parar todo") }),
  fn("stop_script", N("pare_script", "stop_script", "parar_script"), "Pseudo.stopScript", (_a, ctx) => { ctx.vm.stopScript(); return undefined; }, { block: N("pare este script", "stop this script", "parar este programa") }),
  genFn("create_clone", N("crie_clone", "create_clone", "crear_clon"), "Pseudo.clone", function* (a, ctx) {
    return yield* ctx.vm.createClone(a[0]);
  }, { params: [{ type: "any", optional: true }], block: N("crie clone de {0}", "create clone of {0}", "crear clon de {0}") }),
  fn("delete_clone", N("apague_clone", "delete_clone", "borrar_clon"), "Pseudo.deleteClone", (_a, ctx) => { ctx.vm.deleteClone(); return undefined; }, { block: N("apague este clone", "delete this clone", "borrar este clon") }),
  fn("broadcast", N("envie", "broadcast", "enviar"), "Pseudo.broadcast", (a, ctx) => { ctx.vm.broadcast(str(a, 0, ctx)); return undefined; },
    { params: [{ type: "string" }], block: N("envie {0}", "broadcast {0}", "enviar {0}") }),
  genFn("broadcast_and_wait", N("envie_e_espere", "broadcast_and_wait", "enviar_y_esperar"), "Pseudo.broadcastAndWait", function* (a, ctx) {
    const threads = ctx.vm.broadcast(str(a, 0, ctx));
    if (threads.length) yield { t: "join", threads };
    return undefined;
  }, { params: [{ type: "string" }], block: N("envie {0} e espere", "broadcast {0} and wait", "enviar {0} y esperar") }),

  // ---- matematica ----
  {
    kind: "module", id: "math", names: N("matematica", "math", "matematica"), luau: "math", members: [
      fn("math.random", N("aleatorio", "random", "aleatorio"), "math.random", (a, ctx) => {
        if (a.length === 0 || a[0] === undefined) return Math.random();
        let lo = 1, hi = num(a, 0, ctx);
        if (a[1] !== undefined) { lo = hi; hi = num(a, 1, ctx); }
        lo = Math.floor(lo); hi = Math.floor(hi);
        if (hi < lo) [lo, hi] = [hi, lo];
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }, { params: [{ type: "number", default: 1 }, { type: "number", default: 10 }], returns: "number", block: N("número aleatório entre {0} e {1}", "pick random {0} to {1}", "número al azar entre {0} y {1}") }),
      fn("math.round", N("arredonde", "round", "redondear"), "math.round", (a, ctx) => luauRound(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.floor", N("piso", "floor", "piso"), "math.floor", (a, ctx) => Math.floor(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.ceil", N("teto", "ceil", "techo"), "math.ceil", (a, ctx) => Math.ceil(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.abs", N("abs", "abs", "abs"), "math.abs", (a, ctx) => Math.abs(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.sqrt", N("raiz", "sqrt", "raiz"), "math.sqrt", (a, ctx) => Math.sqrt(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.min", N("min", "min", "min"), "math.min", (a, ctx) => Math.min(...a.map((_, i) => num(a, i, ctx))), { returns: "number" }),
      fn("math.max", N("max", "max", "max"), "math.max", (a, ctx) => Math.max(...a.map((_, i) => num(a, i, ctx))), { returns: "number" }),
      fn("math.sin", N("sen", "sin", "sen"), "math.sin", (a, ctx) => Math.sin(num(a, 0, ctx)), { returns: "number" }),
      fn("math.cos", N("cos", "cos", "cos"), "math.cos", (a, ctx) => Math.cos(num(a, 0, ctx)), { returns: "number" }),
      fn("math.tan", N("tan", "tan", "tan"), "math.tan", (a, ctx) => Math.tan(num(a, 0, ctx)), { returns: "number" }),
      fn("math.atan2", N("atan2", "atan2", "atan2"), "math.atan2", (a, ctx) => Math.atan2(num(a, 0, ctx), num(a, 1, ctx)), { returns: "number" }),
      fn("math.rad", N("radianos", "rad", "radianes"), "math.rad", (a, ctx) => num(a, 0, ctx) * Math.PI / 180, { returns: "number" }),
      fn("math.deg", N("graus", "deg", "grados"), "math.deg", (a, ctx) => num(a, 0, ctx) * 180 / Math.PI, { returns: "number" }),
      fn("math.clamp", N("restringir", "clamp", "limitar"), "math.clamp", (a, ctx) => Math.min(Math.max(num(a, 0, ctx), num(a, 1, ctx)), num(a, 2, ctx)), { returns: "number" }),
      fn("math.sign", N("sinal", "sign", "signo"), "math.sign", (a, ctx) => Math.sign(num(a, 0, ctx)), { returns: "number" }),
      fn("math.log", N("log", "log", "log"), "math.log", (a, ctx) => a[1] === undefined ? Math.log(num(a, 0, ctx)) : Math.log(num(a, 0, ctx)) / Math.log(num(a, 1, ctx)), { returns: "number" }),
      { kind: "const", id: "math.pi", names: N("pi", "pi", "pi"), luau: "math.pi", value: Math.PI },
      { kind: "const", id: "math.huge", names: N("infinito", "huge", "infinito"), luau: "math.huge", value: Infinity },
    ],
  },

  // ---- texto ----
  {
    kind: "module", id: "string", names: N("texto", "string", "texto"), luau: "string", members: [
      fn("string.len", N("tamanho", "len", "longitud"), "utf8.len", (a, ctx) => chars(str(a, 0, ctx)).length, { stringMethod: true, returns: "number" }),
      fn("string.upper", N("maiusculas", "upper", "mayusculas"), "Pseudo.textUpper", (a, ctx) => str(a, 0, ctx).toUpperCase(), { stringMethod: true, returns: "string" }),
      fn("string.lower", N("minusculas", "lower", "minusculas"), "Pseudo.textLower", (a, ctx) => str(a, 0, ctx).toLowerCase(), { stringMethod: true, returns: "string" }),
      fn("string.sub", N("parte", "sub", "parte"), "Pseudo.textSub", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const i = relIndex(optNum(a, 1, ctx, 1), c.length);
        const jRaw = optNum(a, 2, ctx, -1);
        const j = jRaw < 0 ? c.length + jRaw + 1 : Math.min(jRaw, c.length);
        return c.slice(i, j).join("");
      }, { stringMethod: true, returns: "string" }),
      fn("string.find", N("procure", "find", "buscar"), "Pseudo.textFind", (a, ctx) => {
        const s = str(a, 0, ctx), p = str(a, 1, ctx);
        const c = chars(s);
        const startChar = relIndex(optNum(a, 2, ctx, 1), c.length);
        const prefix = c.slice(0, startChar).join("");
        const idx = s.indexOf(p, prefix.length);
        if (idx < 0) return undefined;
        const at = chars(s.slice(0, idx)).length + 1;
        return new Multi([at, at + chars(p).length - 1]);
      }, { stringMethod: true, returns: "number" }),
      fn("string.replace", N("troque", "replace", "reemplazar"), "Pseudo.textReplace", (a, ctx) => checkStr(str(a, 0, ctx).split(str(a, 1, ctx)).join(str(a, 2, ctx))), { stringMethod: true, returns: "string" }),
      fn("string.split", N("divida", "split", "dividir"), "string.split", (a, ctx) => {
        const s = str(a, 0, ctx);
        const sep = a[1] === undefined ? "," : str(a, 1, ctx);
        return PTable.fromArray(sep === "" ? chars(s) : s.split(sep));
      }, { stringMethod: true, returns: "table" }),
      fn("string.rep", N("repita", "rep", "repetir"), "string.rep", (a, ctx) => {
        const s = str(a, 0, ctx), n = Math.max(0, Math.floor(num(a, 1, ctx)));
        if (s.length * n > ACTIVE.maxString) throw new RawError("PS-E014", { limit: ACTIVE.maxString, what: "caracteres" });
        return s.repeat(n);
      }, { stringMethod: true, returns: "string" }),
      fn("string.reverse", N("inverta", "reverse", "invertir"), "Pseudo.textReverse", (a, ctx) => chars(str(a, 0, ctx)).reverse().join(""), { stringMethod: true, returns: "string" }),
      fn("string.contains", N("contem", "contains", "contiene"), "Pseudo.textContains", (a, ctx) => str(a, 0, ctx).includes(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.letter", N("letra", "letter", "letra"), "Pseudo.textLetter", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const i = num(a, 1, ctx);
        return c[relIndex(i, c.length)] ?? "";
      }, { stringMethod: true, returns: "string", block: N("letra {1} de {0}", "letter {1} of {0}", "letra {1} de {0}") }),
      fn("string.trim", N("apare", "trim", "recortar"), "Pseudo.textTrim", (a, ctx) => str(a, 0, ctx).trim(), { stringMethod: true, returns: "string" }),
      fn("string.starts_with", N("comeca_com", "starts_with", "empieza_con"), "Pseudo.textStartsWith", (a, ctx) => str(a, 0, ctx).startsWith(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.ends_with", N("termina_com", "ends_with", "termina_con"), "Pseudo.textEndsWith", (a, ctx) => str(a, 0, ctx).endsWith(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.format", N("formate", "format", "formatear"), "string.format", (a, ctx) => checkStr(format(str(a, 0, ctx), a.slice(1), ctx)), { stringMethod: true, returns: "string" }),
      fn("string.byte", N("codigo", "byte", "codigo"), "string.byte", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const ch = c[relIndex(optNum(a, 1, ctx, 1), c.length)];
        return ch === undefined ? undefined : ch.codePointAt(0);
      }, { stringMethod: true, returns: "number" }),
      fn("string.char", N("caractere", "char", "caracter"), "utf8.char", (a, ctx) => String.fromCodePoint(...a.map((_, i) => num(a, i, ctx))), { returns: "string" }),
    ],
  },

  // ---- lista ----
  {
    kind: "module", id: "table", names: N("lista", "table", "lista"), luau: "table", members: [
      fn("table.insert", N("insira", "insert", "insertar"), "table.insert", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        if (a.length >= 3) {
          const pos = num(a, 1, ctx);
          const n = t.length;
          for (let i = n; i >= pos; i--) t.set(i + 1, t.get(i));
          t.set(pos, a[2]);
        } else t.set(t.length + 1, a[1]);
        return undefined;
      }, { params: [{ type: "table" }, { type: "any" }], block: N("insira {1} em {0}", "insert {1} into {0}", "insertar {1} en {0}") }),
      fn("table.remove", N("remova", "remove", "quitar"), "table.remove", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const n = t.length;
        if (n === 0) return undefined;
        const pos = optNum(a, 1, ctx, n);
        const v = t.get(pos);
        for (let i = pos; i < n; i++) t.set(i, t.get(i + 1));
        t.set(n, undefined);
        return v;
      }, { params: [{ type: "table" }, { type: "number", optional: true }] }),
      genFn("table.sort", N("ordene", "sort", "ordenar"), "table.sort", function* (a, ctx) {
        const t = tbl(a, 0, ctx);
        const cmp = a[1];
        const items = t.arr.slice();
        // Ordenação por intercalação (estável), chamando a função do aluno quando houver.
        const less = function* (x: Value, y: Value): Generator<any, boolean, any> {
          if (cmp !== undefined) {
            const r: Value[] = yield* ctx.vm.callValue(cmp, [x, y], ctx.displayName);
            return r[0] !== undefined && r[0] !== false;
          }
          if (typeof x === "number" && typeof y === "number") return x < y;
          if (typeof x === "string" && typeof y === "string") return x < y;
          throw new RawError("PS-E004", { kind: "compare", op: "<", a: typeOf(x), b: typeOf(y) });
        };
        const sort = function* (arr: Value[]): Generator<any, Value[], any> {
          if (arr.length <= 1) return arr;
          const mid = arr.length >> 1;
          const l = yield* sort(arr.slice(0, mid));
          const r = yield* sort(arr.slice(mid));
          const out: Value[] = [];
          let i = 0, j = 0;
          while (i < l.length && j < r.length) {
            if (yield* less(r[j], l[i])) out.push(r[j++]); else out.push(l[i++]);
          }
          return out.concat(l.slice(i), r.slice(j));
        };
        t.arr = yield* sort(items);
        return undefined;
      }),
      fn("table.concat", N("junte", "concat", "unir"), "table.concat", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const sep = a[1] === undefined ? "" : str(a, 1, ctx);
        return checkStr(t.arr.map((v) => (typeof v === "number" ? fmtNumber(v) : typeof v === "string" ? v : argErr(ctx, 1, "string", v))).join(sep));
      }, { returns: "string" }),
      fn("table.contains", N("contem", "contains", "contiene"), (x) => `(table.find(${x[0]}, ${x[1]}) ~= nil)`, (a, ctx) => {
        const t = tbl(a, 0, ctx);
        for (const [, v] of t.entries()) if (v === a[1]) return true;
        return false;
      }, { returns: "boolean", block: N("{0} contém {1}?", "{0} contains {1}?", "¿{0} contiene {1}?") }),
      fn("table.find", N("posicao_de", "find", "posicion_de"), "table.find", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const idx = t.arr.indexOf(a[1], optNum(a, 2, ctx, 1) - 1);
        return idx < 0 ? undefined : idx + 1;
      }, { returns: "number" }),
      fn("table.clear", N("limpe", "clear", "limpiar"), "table.clear", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        t.arr = [];
        t.hash.clear();
        return undefined;
      }),
      fn("table.size", N("tamanho", "size", "longitud"), (x) => `#${x[0]}`, (a, ctx) => tbl(a, 0, ctx).length, { returns: "number" }),
      fn("table.create", N("crie", "create", "crear"), "table.create", (a, ctx) => {
        const n = Math.floor(num(a, 0, ctx));
        if (n > ACTIVE.maxItems) throw new RawError("PS-E014", { limit: ACTIVE.maxItems, what: "itens" });
        return a[1] === undefined ? new PTable() : PTable.fromArray(new Array(n).fill(a[1]));
      }, { returns: "table" }),
      fn("table.unpack", N("desempacote", "unpack", "desempacar"), "table.unpack", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const i = optNum(a, 1, ctx, 1), j = optNum(a, 2, ctx, t.length);
        const out: Value[] = [];
        for (let k = i; k <= j; k++) out.push(t.get(k));
        return new Multi(out);
      }),
      fn("table.pick", N("sorteie", "pick", "elegir"), "Pseudo.pick", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        return t.length ? t.get(1 + Math.floor(Math.random() * t.length)) : undefined;
      }, { returns: "any", block: N("item aleatório de {0}", "random item of {0}", "elemento al azar de {0}") }),
    ],
  },

  // ---- tempo ----
  {
    kind: "module", id: "time", names: N("tempo", "time", "tiempo"), luau: "Pseudo.time", members: [
      fn("time.now", N("agora", "now", "ahora"), "os.clock", (_a, ctx) => ctx.vm.now(), { returns: "number" }),
      fn("time.timer", N("cronometro", "timer", "cronometro"), "Pseudo.timer", (_a, ctx) => ctx.vm.timer(), { returns: "number", block: N("cronômetro", "timer", "cronómetro") }),
      fn("time.reset_timer", N("zere_cronometro", "reset_timer", "reiniciar_cronometro"), "Pseudo.resetTimer", (_a, ctx) => { ctx.vm.resetTimer(); return undefined; }, { block: N("zere o cronômetro", "reset timer", "reiniciar cronómetro") }),
      // Data e hora do aparelho. A tabela usa os nomes do idioma do programa (ano, mes, dia...).
      fn("time.date", N("data_atual", "current_date", "fecha_actual"), "Pseudo.date", (_a, ctx) => {
        const t = new PTable();
        const agora = partesDaData();
        for (const k of Object.keys(DATE_FIELDS)) t.set(DATE_FIELDS[k][ctx.lang], agora[k]);
        return t;
      }, { returns: "table", block: N("data atual", "current date", "fecha actual") }),
      // Uma parte da data: atual("ano"), atual("hora")... (como o "atual (ano)" do Scratch)
      fn("time.current", N("atual", "current", "actual"), "Pseudo.current", (a, ctx) => {
        const k = parteDaData(a[0]);
        if (!k) throw new RawError("PS-E021", { fn: ctx.displayName, message: ({
          pt: `"${String(a[0])}" não é uma parte da data. Use: ${Object.values(DATE_FIELDS).map((x) => x.pt).join(", ")}.`,
          en: `"${String(a[0])}" is not a part of the date. Use: ${Object.values(DATE_FIELDS).map((x) => x.en).join(", ")}.`,
          es: `"${String(a[0])}" no es una parte de la fecha. Usa: ${Object.values(DATE_FIELDS).map((x) => x.es).join(", ")}.`,
        })[ctx.lang] });
        return partesDaData()[k];
      }, { returns: "number", params: [{ type: "string" }] }),
    ],
  },
];

// ------------------------------------------------------------------
// Registro: junta biblioteca padrão + extensões e indexa por idioma.
// ------------------------------------------------------------------

export class Registry {
  globals = new Map<string, Def>();
  members = new Map<string, FnDef | ConstDef>();
  globalByWord: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
  memberByWord = new Map<string, Record<Lang, Map<string, string>>>();
  stringMethodByWord: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
  methodByWord: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
  methods = new Map<string, Names>();
  propByWord: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
  props = new Map<string, Names>();
  events = new Map<string, EventDef>();
  eventByWord: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
  extensions: Extension[] = [];
  /** Cor e nome de categoria de cada função de extensão (para os blocos). */
  extCategory = new Map<string, { ext: Extension }>();

  constructor(extensions: Extension[] = []) {
    for (const d of STDLIB) this.add(d);
    for (const [id, names] of Object.entries(EVENTS)) this.addEvent({ id, names });
    for (const ext of extensions) this.addExtension(ext);
  }

  add(def: Def) {
    this.globals.set(def.id, def);
    for (const lang of LANGS) this.globalByWord[lang].set(def.names[lang], def.id);
    if (def.kind === "module") {
      const idx: Record<Lang, Map<string, string>> = { pt: new Map(), en: new Map(), es: new Map() };
      for (const m of def.members) {
        this.members.set(m.id, m);
        for (const lang of LANGS) {
          idx[lang].set(m.names[lang], m.id);
          if (m.kind === "fn" && m.stringMethod) this.stringMethodByWord[lang].set(m.names[lang], m.id);
        }
      }
      this.memberByWord.set(def.id, idx);
    }
  }

  addEvent(ev: EventDef) {
    this.events.set(ev.id, ev);
    for (const lang of LANGS) this.eventByWord[lang].set(ev.names[lang], ev.id);
  }

  addExtension(ext: Extension) {
    this.extensions.push(ext);
    const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
    const modName = cap(ext.id);
    const wrap = (f: ExtensionFunction): NativeGenImpl => envolver(f.run);
    for (const f of ext.functions ?? []) {
      const id = `${ext.id}.${f.id}`;
      this.add({
        kind: "fn", id, names: f.names, luau: f.luau ?? `${modName}.${f.id}`, params: f.params, returns: f.returns,
        impl: wrap(f), yields: true, block: f.block, category: ext.id,
      });
      this.extCategory.set(id, { ext });
    }
    for (const v of ext.values ?? []) {
      this.add({ kind: "const", id: `${ext.id}.${v.id}`, names: v.names, luau: v.luau ?? `${modName}.${v.id}`, value: toValue(v.value) });
    }
    for (const m of ext.modules ?? []) {
      const luauMod = m.luau ?? cap(m.id);
      const members: (FnDef | ConstDef)[] = [];
      for (const f of m.functions ?? []) {
        members.push({
          kind: "fn", id: `${m.id}.${f.id}`, names: f.names, luau: f.luau ?? `${luauMod}.${f.id}`, params: f.params,
          returns: f.returns, impl: wrap(f), yields: true, block: f.block, category: ext.id,
        });
      }
      for (const v of m.values ?? []) {
        members.push({ kind: "const", id: `${m.id}.${v.id}`, names: v.names, luau: v.luau ?? `${luauMod}.${v.id}`, value: toValue(v.value) });
      }
      this.add({ kind: "module", id: m.id, names: m.names, luau: luauMod, members });
      for (const mem of members) this.extCategory.set(mem.id, { ext });
    }
    for (const ev of ext.events ?? []) this.addEvent(ev);
    for (const pr of ext.properties ?? []) {
      this.props.set(pr.id, pr.names);
      for (const lang of LANGS) this.propByWord[lang].set(pr.names[lang], pr.id);
    }
    for (const m of ext.methods ?? []) {
      this.methods.set(m.id, m.names);
      for (const lang of LANGS) this.methodByWord[lang].set(m.names[lang], m.id);
    }
  }

  /** Valor em tempo de execução de um id canônico (função, módulo ou constante). */
  private cache = new Map<string, Value>();
  value(id: string, lang: Lang): Value {
    const key = lang + ":" + id;
    if (this.cache.has(key)) return this.cache.get(key);
    const def = this.globals.get(id) ?? this.members.get(id);
    let v: Value;
    if (!def) v = undefined;
    else if (def.kind === "fn") v = new NativeFunction(def.id, def.impl, !!def.yields, def.names);
    else if (def.kind === "const") v = def.value;
    else {
      const t = new PTable();
      t.label = `${def.names[lang]} (${def.luau})`;
      for (const m of def.members) t.set(m.names[lang], this.value(m.id, lang));
      v = t;
    }
    this.cache.set(key, v);
    return v;
  }

  def(id: string): Def | undefined {
    return this.globals.get(id) ?? this.members.get(id);
  }
}

/** Converte um valor JS (de uma extensão) para valor PSEUDO. */
/**
 * Transforma uma função JS comum em função do PSEUDO que pode esperar:
 * aceita Promise, waitFor(...), Multi, e transforma erros em PS-E021.
 */
export function envolver(run: (args: Value[], ctx: NativeCtx) => unknown): NativeGenImpl {
  return function* (args, ctx) {
    let r: any;
    try {
      r = run(args, ctx);
    } catch (e: any) {
      // Erro dentro da extensão: vira erro do programa do aluno, sem derrubar o jogo.
      if (e instanceof RawError) throw e;
      throw new RawError("PS-E021", { fn: ctx.displayName, message: String(e?.message ?? e) });
    }
    if (r && typeof r.then === "function") {
      // uma ação que espera e falha (ex.: "nenhuma placa foi escolhida") vira erro amigável
      // na linha que chamou, com o nome da ação
      const res: any = yield { t: "promise", p: r.then((v: unknown) => ({ ok: v }), (e: any) => ({ erro: e })) };
      if (res && "erro" in res) {
        const e = res.erro;
        if (e instanceof RawError) throw e;
        throw new RawError("PS-E021", { fn: ctx.displayName, message: String(e?.message ?? e) });
      }
      r = res?.ok;
    }
    if (r && typeof r === "object" && "__pseudoWait" in r) {
      const s = Number(r.__pseudoWait) || 0;
      yield s > 0 ? { t: "wait", s } : { t: "frame" };
      r = r.value;
    }
    if (r instanceof Multi) return r; // vários retornos (ex.: local x, y = posicao())
    return toValue(r);
  };
}

export function toValue(v: unknown): Value {
  if (v === null || v === undefined) return undefined;
  if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") return v;
  if (v instanceof PTable || v instanceof PFunction || v instanceof NativeFunction) return v;
  // tabela ou função de outra cópia do motor na mesma página
  if (typeof v === "object" && ((v as any)[Symbol.for("pseudo.PTable")] === true || (v as any)[Symbol.for("pseudo.NativeFunction")] === true)) return v as Value;
  if (Array.isArray(v)) return PTable.fromArray(v.map(toValue));
  if (typeof v === "object") {
    const t = new PTable();
    for (const [k, val] of Object.entries(v as object)) t.set(k, toValue(val));
    return t;
  }
  return undefined;
}

/** Converte um valor PSEUDO para JS comum (arrays e objetos). */
export function toJS(v: Value): unknown {
  if (!(v instanceof PTable)) return v;
  if (v.hash.size === 0) return v.arr.map(toJS);
  const o: Record<string, unknown> = {};
  for (const [k, val] of v.entries()) o[String(k)] = toJS(val);
  return o;
}
