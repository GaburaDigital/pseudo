// Objetos com propriedades "vivas" (componentes de apps, sprites...).
//
// Para o programa é uma tabela comum: Rotulo1.texto = "Oi", Botao1.ativo,
// Desenho1:linha(0, 0, 100, 100). Por baixo, ler e escrever chamam funções do host.

import { PTable, type Value } from "./values.js";
import { RawError } from "./diagnostics.js";

export interface PropriedadeObjeto {
  /** Devolve o valor atual. */
  get?: () => Value;
  /** Recebe o novo valor (já convertido). Sem set, a propriedade é só de leitura. */
  set?: (v: Value) => void;
}

export class PObjeto extends PTable {
  /** Propriedades e métodos por qualquer nome aceito (pt, en, es). */
  props = new Map<string, PropriedadeObjeto>();
  metodos = new Map<string, Value>();
  constructor(label: string, private nomeParaErro = label) {
    super();
    this.label = label;
  }

  override get(k: Value): Value {
    if (typeof k === "string") {
      const p = this.props.get(k);
      if (p) {
        try { return p.get ? p.get() : undefined; } catch (e) { throw this.erro(k, e); }
      }
      const m = this.metodos.get(k);
      if (m !== undefined) return m;
    }
    return super.get(k);
  }

  /** Erro do host vira erro amigável do programa (PS-E021), sem derrubar o app. */
  private erro(k: string, e: unknown): RawError {
    if (e instanceof RawError) return e;
    return new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: String((e as any)?.message ?? e) });
  }

  override set(k: Value, v: Value): void {
    if (typeof k === "string") {
      const p = this.props.get(k);
      if (p) {
        if (!p.set) throw new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: `a propriedade \`${k}\` é só de leitura.` });
        try { p.set(v); } catch (e) { throw this.erro(k, e); }
        return;
      }
      if (this.metodos.has(k)) throw new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: `\`${k}\` é uma ação (use ${this.nomeParaErro}:${k}(...)), não dá para trocar.` });
    }
    // campos novos (ex.: Botao1.pontos = 0) ficam guardados como numa tabela comum
    super.set(k, v);
  }
}

import { NativeFunction, type NativeCtx } from "./values.js";
import { envolver } from "./registry.js";

/**
 * Cria um método para um PObjeto. `run` recebe os argumentos SEM o próprio objeto
 * (obj:metodo(a, b) -> run([a, b])). Pode devolver Promise ou waitFor(...) para esperar.
 */
export function metodo(nome: string, run: (args: Value[], ctx: NativeCtx) => unknown): NativeFunction {
  return new NativeFunction(nome, envolver((args, ctx) => run(args.slice(1), ctx)), true, { pt: nome, en: nome, es: nome });
}
