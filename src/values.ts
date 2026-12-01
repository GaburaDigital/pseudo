// Valores do PSEUDO em tempo de execução (iguais aos do Luau).

import type { FunctionExpr } from "./ast.js";
import { RawError } from "./diagnostics.js";

export type Value = undefined | boolean | number | string | PTable | PFunction | NativeFunction;

/** Limites ativos (o interpretador ajusta antes de rodar). */
export const ACTIVE = { maxItems: 100_000, maxString: 1_000_000 };

/** Tabela do Luau: parte de lista (índices 1..n) + parte de dicionário. */
/** Marca que funciona entre cópias diferentes do motor (ex.: dois pacotes na mesma página). */
export const MARCA_TABELA = Symbol.for("pseudo.PTable");
export const MARCA_NATIVA = Symbol.for("pseudo.NativeFunction");
export const ehTabela = (v: unknown): v is PTable => v instanceof PTable || (!!v && typeof v === "object" && (v as any)[MARCA_TABELA] === true);

export class PTable {
  get [MARCA_TABELA]() { return true; }
  arr: Value[] = [];
  hash = new Map<unknown, Value>();
  /** Nome amigável (módulos prontos). */
  label?: string;

  get length(): number { return this.arr.length; }

  get(k: Value): Value {
    if (typeof k === "number") {
      if (Number.isInteger(k) && k >= 1 && k <= this.arr.length) return this.arr[k - 1];
      if (Object.is(k, -0)) k = 0;
    }
    return this.hash.get(k);
  }

  set(k: Value, v: Value): void {
    if (k === undefined) throw new RawError("PS-E003", { expr: "?", key: "nulo", type: "nil" });
    if (typeof k === "number") {
      if (Number.isNaN(k)) throw new RawError("PS-E003", { expr: "?", key: "NaN", type: "nil" });
      if (Object.is(k, -0)) k = 0;
      if (Number.isInteger(k) && k >= 1) {
        const n = this.arr.length;
        if (k <= n) {
          if (v === undefined && k === n) {
            this.arr.pop();
            while (this.arr.length && this.arr[this.arr.length - 1] === undefined) this.arr.pop();
          } else this.arr[k - 1] = v;
          return;
        }
        if (k === n + 1 && v !== undefined) {
          this.checkSize();
          this.arr.push(v);
          this.hash.delete(k);
          // Puxa para a lista os próximos índices que estavam no dicionário.
          let next = k + 1;
          while (this.hash.has(next)) { this.arr.push(this.hash.get(next)); this.hash.delete(next); next++; }
          return;
        }
      }
    }
    if (v === undefined) { this.hash.delete(k); return; }
    if (!this.hash.has(k)) this.checkSize();
    this.hash.set(k, v);
  }

  private checkSize() {
    if (this.arr.length + this.hash.size >= ACTIVE.maxItems) {
      throw new RawError("PS-E014", { limit: ACTIVE.maxItems, what: "itens" });
    }
  }

  /** Pares chave/valor na ordem: lista e depois dicionário. */
  *entries(): Generator<[Value, Value]> {
    for (let i = 0; i < this.arr.length; i++) if (this.arr[i] !== undefined) yield [i + 1, this.arr[i]];
    for (const [k, v] of this.hash) yield [k as Value, v];
  }

  /** Próximo par depois de `key` (para pares/next). */
  next(key: Value): [Value, Value] | undefined {
    let i = 0;
    if (key !== undefined) {
      if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.arr.length) i = key;
      else {
        const keys = [...this.hash.keys()];
        const idx = keys.indexOf(key);
        if (idx < 0) return undefined;
        const k = keys[idx + 1];
        return k === undefined ? undefined : [k as Value, this.hash.get(k)];
      }
    }
    for (; i < this.arr.length; i++) if (this.arr[i] !== undefined) return [i + 1, this.arr[i]];
    const first = this.hash.keys().next();
    return first.done ? undefined : [first.value as Value, this.hash.get(first.value)];
  }

  static fromArray(items: Value[]): PTable {
    const t = new PTable();
    for (const v of items) t.arr.push(v);
    return t;
  }
}

/** Função escrita pelo aluno (fecha sobre o escopo onde foi criada). */
export class PFunction {
  constructor(public node: FunctionExpr, public scope: unknown, public name: string) {}
}

export interface NativeCtx {
  /** Idioma do arquivo em execução. */
  lang: "pt" | "en" | "es";
  /** Nome da função como o aluno escreveu (para mensagens). */
  displayName: string;
  /** Dados livres do interpretador (host, threads...). */
  vm: any;
  /** Trecho do código que fez a chamada (from/to no texto). Usado para acender o bloco ou a linha. */
  node?: { from: number; to: number };
}

export type NativeImpl = (args: Value[], ctx: NativeCtx) => Value | Multi;
export type NativeGenImpl = (args: Value[], ctx: NativeCtx) => Generator<any, Value | Multi, any>;

/** Vários valores de retorno. */
export class Multi { constructor(public values: Value[]) {} }

/** Função pronta (biblioteca padrão ou extensão). */
export class NativeFunction {
  get [MARCA_NATIVA]() { return true; }
  constructor(
    public id: string,
    public impl: NativeImpl | NativeGenImpl,
    public yields: boolean,
    public names: Record<string, string>,
  ) {}
}

export function typeOf(v: Value): string {
  if (v === undefined) return "nil";
  if (typeof v === "boolean") return "boolean";
  if (typeof v === "number") return "number";
  if (typeof v === "string") return "string";
  if (v instanceof PTable) return "table";
  return "function";
}

export function fmtNumber(n: number): string {
  if (Number.isNaN(n)) return "nan";
  if (n === Infinity) return "inf";
  if (n === -Infinity) return "-inf";
  if (Object.is(n, -0)) return "-0";
  if (Number.isInteger(n) && Math.abs(n) < 1e16) return String(n);
  // Luau usa a menor representação que volta ao mesmo número (como o JS),
  // mas com expoente no estilo C: 1e+20.
  let s = String(n);
  if (/e/.test(s)) s = s.replace(/e([+-])(\d)$/, "e$10$2");
  return s;
}

const ids = new WeakMap<object, string>();
let nextId = 1;
function addr(o: object): string {
  let id = ids.get(o);
  if (!id) { id = "0x" + (0x10000000 + nextId++ * 0x28).toString(16).padStart(16, "0"); ids.set(o, id); }
  return id;
}

export function tostr(v: Value): string {
  switch (typeof v) {
    case "undefined": return "nil";
    case "boolean": return v ? "true" : "false";
    case "number": return fmtNumber(v);
    case "string": return v;
  }
  if (v instanceof PTable) return v.label ?? "table: " + addr(v);
  if (v instanceof NativeFunction) return "function: builtin: " + v.id;
  return "function: " + addr(v);
}

export function truthy(v: Value): boolean {
  return v !== undefined && v !== false;
}

/** Tamanho de um texto em bytes UTF-8 (como o # do Luau). */
export function utf8Len(s: string): number {
  let n = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }
  return n;
}
