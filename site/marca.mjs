// marca.mjs — logo do PSEUDO (aprovado em 01/12/2026): a caixa vazia "imaginária", um cubo
// isométrico só de arestas tracejadas, em Aqua. Gera o símbolo como SVG em qualquer tamanho
// (nos tamanhos pequenos os traços ficam mais grossos e em menor número, para continuar legível).

export const AQUA = "#4fd6d0";       // no fundo escuro
export const AQUA_CLARO = "#0f7f7a"; // no fundo claro
export const PETROLEO = "#0c1a24";

const f1 = (n) => Math.round(n * 10) / 10;
const C30 = Math.cos(Math.PI / 6);

function arestas(R) {
  const T = [0, -R], RT = [R * C30, -R / 2], RB = [R * C30, R / 2], B = [0, R], LB = [-R * C30, R / 2], LT = [-R * C30, -R / 2], M = [0, 0];
  return [[T, RT], [RT, RB], [RB, B], [B, LB], [LB, LT], [LT, T], [M, LT], [M, RT], [M, B]];
}
// Aresta tracejada: começa e termina com traço no canto; o espaço é metade do traço.
function traco(A, B, n, cor, sw, anima) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const dv = L / (n + 0.5 * (n - 1)), gv = dv * 0.5;
  const d = Math.max(0.1, dv - sw), gap = gv + sw;
  const c = anima ? ` class="marcha" style="--p:${f1(d + gap)}px"` : "";
  return `<path${c} d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${cor}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-dasharray="${f1(d)} ${f1(gap)}" stroke-dashoffset="${f1(-sw / 2)}" fill="none"/>`;
}

/** Só as formas do símbolo, centradas em (0,0), com altura ~tam. */
export function simboloFormas(tam, o = {}) {
  const cor = o.cor || (o.claro ? AQUA_CLARO : AQUA);
  const sw = Math.max(1.4, tam * (tam < 26 ? 0.085 : tam < 56 ? 0.05 : 0.036));
  const n = tam < 26 ? 2 : tam < 56 ? 3 : 4;
  return arestas(tam * 0.46).map(([A, B]) => traco(A, B, n, cor, sw, o.anima)).join("");
}

/** <svg> completo do símbolo. o: { claro, cor, anima, classe, rotulo } */
export function simboloSVG(tam, o = {}) {
  const h = tam / 2;
  const aria = o.rotulo ? `role="img" aria-label="${o.rotulo}"` : `aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-h} ${-h} ${tam} ${tam}" width="${tam}" height="${tam}" ${aria}${o.classe ? ` class="${o.classe}"` : ""}>${simboloFormas(tam, o)}</svg>`;
}

/** Ícone de app: símbolo sobre o fundo petróleo. maskable = símbolo dentro dos 80% centrais. */
export function iconeAppSVG(lado, o = {}) {
  const tam = lado * (o.maskable ? 0.56 : 0.7);
  const r = o.maskable ? 0 : lado * 0.22;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="${lado}" height="${lado}"><rect width="${lado}" height="${lado}" rx="${f1(r)}" fill="${PETROLEO}"/><g transform="translate(${lado / 2} ${lado / 2})">${simboloFormas(tam)}</g></svg>`;
}

/** Favicon (aba do navegador): poucos traços e bem grossos, para ler em 16 px. */
export const faviconSVG = () => simboloSVG(22).replace('width="22" height="22"', 'width="32" height="32"');

/** Símbolo para barras de ferramentas (2 traços por aresta, traço grosso), no tamanho px. */
export const simboloBarra = (px, cor = "currentColor") => simboloSVG(22, { cor, classe: "simb" }).replace('width="22" height="22"', `width="${px}" height="${px}"`);

/** Marca das ferramentas: símbolo + PSEUDO + selo da ferramenta, como link para o início do site. */
export const CORES_SELO = { editor: "#8fd651", apps: "#4fd6d0", games: "#c9b6ff", docs: "#ffd27f" };
export function marcaFerramenta(produto, href = "../") {
  return `<a class="marca-pseudo" href="${href}" title="Início do PSEUDO">${simboloBarra(30)}<b>PSEUDO</b><span class="selo-pseudo" style="background:${CORES_SELO[produto]}">${produto}</span></a>`;
}
/** CSS da marca nas ferramentas (a fonte Baloo 2 vem embutida). */
export const CSS_MARCA = `.marca-pseudo{display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none;margin-right:auto}
.marca-pseudo .simb{color:#0f7f7a;flex:none}
.marca-pseudo b{font:800 22px/1 'Baloo 2',system-ui,sans-serif;letter-spacing:.02em}
.selo-pseudo{font:800 12px/1 'Baloo 2',system-ui,sans-serif;color:#0c1a24;padding:4px 9px 3px;border-radius:999px}
@media (prefers-color-scheme:dark){:root:not([data-tema]) .marca-pseudo .simb{color:#4fd6d0}}:root[data-tema="escuro"] .marca-pseudo .simb{color:#4fd6d0}`;
