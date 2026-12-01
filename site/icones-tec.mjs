// icones-tec.mjs — ícones ORIGINAIS das tecnologias (desenhados para o PSEUDO; não são os logos oficiais).
// São os mesmos dos créditos dos PSEUDO games.
const C = { lavanda: "#c9b6ff", luar: "#f6f3fa", aqua: "#4fd6d0", coral: "#ff7a6b", lima: "#8fd651" };
const OL = "#14101f";
const f1 = (n) => Math.round(n * 10) / 10;
function poligono(cx, cy, r, n, rot = -90) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = ((rot + (i * 360) / n) * Math.PI) / 180; p.push(`${f1(cx + r * Math.cos(a))},${f1(cy + r * Math.sin(a))}`); }
  return p.join(" ");
}
export const ICONES_TEC = {
  lua: `<polygon points="${poligono(32, 32, 26, 8, 22.5)}" fill="#1d2a6b" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M38 16 A16 16 0 1 0 38 48 A12 12 0 1 1 38 16Z" fill="${C.luar}"/><polygon points="46,14 48,19 53,19 49,22 51,27 46,24 41,27 43,22 39,19 44,19" fill="#ffd23f"/>`,
  luau: `<polygon points="${poligono(32, 32, 27, 6, 0)}" fill="#0c2a3a" stroke="${C.aqua}" stroke-width="2.5"/><path d="M36 18 A14 14 0 1 0 36 46 A10 10 0 1 1 36 18Z" fill="${C.aqua}"/><text x="45" y="44" font-size="16" font-family="Baloo 2" font-weight="800" fill="${C.luar}">:</text>`,
  scratch: `<path d="M8 20 h10 l4 5 h10 l4 -5 h20 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-20 l-4 5 h-10 l-4 -5 h-10 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="#ffab19" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 31 h30" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  turbowarp: `<path d="M14 20 h8 l4 5 h8 l4 -5 h14 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-14 l-4 5 h-8 l-4 -5 h-8 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="${C.coral}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 24 h6 M0 31 h8 M2 38 h6" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/><path d="M36 22 l-7 11 h6 l-4 9 l9 -12 h-6 l4 -8z" fill="#fff"/>`,
  blockly: `<path d="M8 12 h18 v8 a5 5 0 0 0 0 10 v8 h-18z" fill="#4c97ff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 26 h26 v22 h-26 v-8 a5 5 0 0 0 0 -10z" fill="#5cb1d6" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`,
  codemirror: `<rect x="10" y="8" width="44" height="48" rx="6" fill="#1a2433" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M24 24 l-7 8 l7 8 M40 24 l7 8 l-7 8 M35 21 l-6 22" fill="none" stroke="${C.lima}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
};
export const iconeTec = (id, tam = 64) => `<svg viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true">${ICONES_TEC[id]}</svg>`;
