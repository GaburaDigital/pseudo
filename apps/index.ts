// PSEUDO apps: runtime (para o HTML exportado) — window.PseudoApps
import { AppRunner, desenharTela, APP_CSS } from "./executar.js";
import { normalizarProjeto } from "./modelo.js";
export { AppRunner, desenharTela, APP_CSS };
export { TIPOS, TIPO, CATEGORIAS } from "./componentes.js";

/** Roda um projeto dentro de um elemento (usado pelo HTML exportado). */
export function rodar(el: HTMLElement, projeto: unknown): AppRunner {
  const r = new AppRunner(el, normalizarProjeto(projeto), { titulo: true });
  r.iniciar();
  return r;
}
