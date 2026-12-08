// Modo super otimizado (editor, apps e games): para celulares mais fracos.
//
// Liga uma classe no <html> que tira animações, transições, sombras e desfoques;
// a área de blocos fica sem grade e sem brilho de seleção; as telas de desenho
// usam a resolução normal (sem multiplicar pela densidade do celular) e o
// programa atualiza a tela no máximo 30 vezes por segundo. No games, a música
// não é gerada (os efeitos curtos continuam).
//
// A escolha fica guardada no aparelho e vale para as três ferramentas.

const CHAVE = "pseudo-leve";
const CHAVE_SUGESTAO = "pseudo-leve-sugerido";
const ouvintes = new Set<(ligado: boolean) => void>();

/** O modo super otimizado está ligado neste aparelho? */
export function leveAtivo(): boolean {
  try { return localStorage.getItem(CHAVE) === "1"; } catch { return false; }
}

/** Liga ou desliga o modo (e avisa quem precisa reagir, como a música do games). */
export function definirLeve(ligado: boolean) {
  try { localStorage.setItem(CHAVE, ligado ? "1" : "0"); } catch { /* sem armazenamento: vale só agora */ }
  aplicarClasse(ligado);
  ouvintes.forEach((f) => { try { f(ligado); } catch { /* segue */ } });
}
export function aoMudarLeve(f: (ligado: boolean) => void) { ouvintes.add(f); }

/** Densidade de pixels para as telas de desenho: 1 no modo super otimizado. */
export function densidade(maximo: number): number {
  if (leveAtivo()) return 1;
  return Math.min(maximo, (globalThis as any).devicePixelRatio || 1);
}

/** No modo super otimizado, pula quadros para ficar em ~30 por segundo. */
export function pularQuadro(agora: number, ultimo: number): boolean {
  return leveAtivo() && agora - ultimo < 30;
}

const CSS = `
html.modo-leve *, html.modo-leve *::before, html.modo-leve *::after {
  animation: none !important; transition: none !important;
  box-shadow: none !important; text-shadow: none !important;
  filter: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
  scroll-behavior: auto !important;
}
html.modo-leve .blocklyPath, html.modo-leve .blocklyPathLight, html.modo-leve .blocklyPathDark { filter: none !important; }
html.modo-leve .blocklyMainBackground { fill: transparent !important; }
.pz-aviso-leve { position: fixed; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 10000;
  width: min(520px, calc(100% - 24px)); background: #12232f; color: #f6f3fa; border: 2px solid #4fd6d0; border-radius: 14px;
  padding: 12px 14px; font: 15px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.pz-aviso-leve p { margin: 0; flex: 1 1 220px; }
.pz-aviso-leve button { font: 700 14px system-ui, sans-serif; min-height: 40px; padding: 0 14px; border-radius: 10px; cursor: pointer; border: 2px solid #8fd651; }
.pz-aviso-leve .sim { background: #8fd651; color: #0c1a24; }
.pz-aviso-leve .nao { background: transparent; color: #f6f3fa; border-color: rgba(246,243,250,.4); }
`;

function aplicarClasse(ligado: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("modo-leve", ligado);
}

let iniciado = false;
/** Chame uma vez ao abrir a ferramenta: põe o CSS e a classe, e (se pedir) vigia a lentidão. */
export function iniciarLeve(o: { sugerir?: boolean } = {}) {
  if (iniciado || typeof document === "undefined") return;
  iniciado = true;
  const st = document.createElement("style");
  st.id = "pz-modo-leve";
  st.textContent = CSS;
  document.head.append(st);
  aplicarClasse(leveAtivo());
  if (o.sugerir !== false) vigiarLentidao();
}

/**
 * Mede a velocidade da tela por alguns segundos depois de abrir. Se o aparelho
 * parecer lento, sugere (uma vez só por aparelho) ligar o modo super otimizado.
 * Nunca liga sozinho.
 */
function vigiarLentidao() {
  try { if (leveAtivo() || localStorage.getItem(CHAVE_SUGESTAO)) return; } catch { return; }
  if (typeof requestAnimationFrame === "undefined") return;
  // aparelho com pouca memória: já sugere
  const memoria = (navigator as any).deviceMemory;
  let quadros = 0, lentos = 0, inicio = 0, ultimo = 0;
  const medir = (t: number) => {
    if (document.hidden) { inicio = 0; requestAnimationFrame(medir); return; }
    if (!inicio) { inicio = ultimo = t; requestAnimationFrame(medir); return; }
    quadros++;
    if (t - ultimo > 50) lentos++; // quadro que demorou mais que 50 ms (menos de 20 por segundo)
    ultimo = t;
    if (t - inicio < 5000) { requestAnimationFrame(medir); return; }
    const fps = (quadros * 1000) / (t - inicio);
    if (fps < 30 || lentos / quadros > 0.25 || (typeof memoria === "number" && memoria <= 2)) mostrarSugestao();
  };
  // espera a ferramenta terminar de abrir antes de medir
  setTimeout(() => requestAnimationFrame(medir), 2500);
}

function mostrarSugestao() {
  try { localStorage.setItem(CHAVE_SUGESTAO, "1"); } catch { /* segue */ }
  if (document.querySelector(".pz-aviso-leve")) return;
  const caixa = document.createElement("div");
  caixa.className = "pz-aviso-leve";
  caixa.setAttribute("role", "alertdialog");
  caixa.setAttribute("aria-label", "Modo super otimizado");
  const p = document.createElement("p");
  p.textContent = "Este aparelho parece lento. Ativar o modo super otimizado? Tira efeitos visuais e a música para ficar mais leve.";
  const sim = document.createElement("button");
  sim.className = "sim"; sim.type = "button"; sim.textContent = "Ativar";
  const nao = document.createElement("button");
  nao.className = "nao"; nao.type = "button"; nao.textContent = "Agora não";
  sim.onclick = () => { definirLeve(true); caixa.remove(); };
  nao.onclick = () => caixa.remove();
  caixa.append(p, sim, nao);
  document.body.append(caixa);
}
