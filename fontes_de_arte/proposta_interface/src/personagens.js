// personagens.js — personagens do Gaburaverso em SVG, estilo A (contorno grosso, visual de adesivo).
// Cada função recebe a reação (normal, feliz, tonto, ideia, comemorando) e devolve o desenho
// num quadro de 200 × 200. Reações = olhos + boca + emote (recortes geométricos com contorno).
"use strict";

const SW = 5; // espessura do contorno
const REACOES = [
  ["normal", "Normal"], ["feliz", "Feliz"], ["tonto", "Tonto (erro)"], ["ideia", "Ideia (dica)"], ["comemorando", "Comemorando"],
];

function espiral(cx, cy, R) {
  let d = "";
  const voltas = 2.2, passos = 44;
  for (let i = 0; i <= passos; i++) {
    const k = i / passos, a = k * voltas * 2 * Math.PI, r = R * k;
    d += (i ? "L" : "M") + f1(cx + r * Math.cos(a)) + " " + f1(cy + r * Math.sin(a));
  }
  return d;
}
function olhos(ex, lx, rx, y, s = 1, o = {}) {
  const par = (fn) => fn(lx, -1) + fn(rx, 1);
  switch (ex) {
    case "feliz":
      return par((x) => `<path d="M${x - 9 * s} ${y + 3 * s} Q${x} ${y - 10 * s} ${x + 9 * s} ${y + 3 * s}" fill="none" stroke="${OL}" stroke-width="${4.6 * s}" stroke-linecap="round"/>`);
    case "tonto":
      return par((x) => `<path d="${espiral(x, y, 9.5 * s)}" fill="none" stroke="${OL}" stroke-width="${3 * s}" stroke-linecap="round"/>`);
    case "ideia":
      return par((x) => `<ellipse cx="${x}" cy="${y}" rx="${8.5 * s}" ry="${10.5 * s}" fill="${OL}"/><circle cx="${x - 3 * s}" cy="${y - 4 * s}" r="${3.6 * s}" fill="#fff"/><circle cx="${x + 3.2 * s}" cy="${y + 3.4 * s}" r="${1.7 * s}" fill="#fff"/>`);
    case "comemorando":
      return par((x) => `<polygon points="${estrelaPts(x, y, 12 * s, 5.4 * s)}" fill="${C.aqua}" stroke="${OL}" stroke-width="${2.6 * s}" stroke-linejoin="round"/>`);
    default:
      if (o.gato) return par((x) => `<ellipse cx="${x}" cy="${y}" rx="${8 * s}" ry="${9.5 * s}" fill="#f2c14e" stroke="${OL}" stroke-width="${3 * s}"/><ellipse cx="${x}" cy="${y}" rx="${2.6 * s}" ry="${7 * s}" fill="${OL}"/><circle cx="${x - 3 * s}" cy="${y - 4 * s}" r="${2 * s}" fill="#fff"/>`);
      return par((x) => `<ellipse cx="${x}" cy="${y}" rx="${6.8 * s}" ry="${8.8 * s}" fill="${OL}"/><circle cx="${x - 2.4 * s}" cy="${y - 3.2 * s}" r="${2.7 * s}" fill="#fff"/>`);
  }
}
function boca(ex, x, y, s = 1, o = {}) {
  const dentes = o.roedor ? `<rect x="${x - 4.5 * s}" y="${y - 2 * s}" width="${4.2 * s}" height="${5 * s}" rx="1" fill="#fff" stroke="${OL}" stroke-width="${1.4 * s}"/><rect x="${x + 0.3 * s}" y="${y - 2 * s}" width="${4.2 * s}" height="${5 * s}" rx="1" fill="#fff" stroke="${OL}" stroke-width="${1.4 * s}"/>` : "";
  switch (ex) {
    case "feliz":
      return `<path d="M${x - 11 * s} ${y - 2 * s} Q${x} ${y + 13 * s} ${x + 11 * s} ${y - 2 * s} Z" fill="${OL}" stroke="${OL}" stroke-width="${2.4 * s}" stroke-linejoin="round"/><path d="M${x - 5.5 * s} ${y + 5 * s} Q${x} ${y + 1 * s} ${x + 5.5 * s} ${y + 5 * s} Q${x} ${y + 9 * s} ${x - 5.5 * s} ${y + 5 * s}Z" fill="${C.coral}"/>` + dentes;
    case "tonto":
      return `<path d="M${x - 12 * s} ${y + 2 * s} q${3 * s} ${-5 * s} ${6 * s} 0 t${6 * s} 0 t${6 * s} 0 t${6 * s} 0" fill="none" stroke="${OL}" stroke-width="${3.2 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "ideia":
      return `<ellipse cx="${x}" cy="${y + 2 * s}" rx="${4.5 * s}" ry="${5.5 * s}" fill="${OL}"/>`;
    case "comemorando":
      return `<path d="M${x - 14 * s} ${y - 4 * s} Q${x} ${y + 20 * s} ${x + 14 * s} ${y - 4 * s} Z" fill="${OL}" stroke="${OL}" stroke-width="${2.4 * s}" stroke-linejoin="round"/><path d="M${x - 7 * s} ${y + 7 * s} Q${x} ${y + 2 * s} ${x + 7 * s} ${y + 7 * s} Q${x} ${y + 12 * s} ${x - 7 * s} ${y + 7 * s}Z" fill="${C.coral}"/>` + dentes;
    default:
      if (o.gato) return `<path d="M${x - 9 * s} ${y} q${4.5 * s} ${6 * s} ${9 * s} 0 q${4.5 * s} ${6 * s} ${9 * s} 0" fill="none" stroke="${OL}" stroke-width="${3 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<path d="M${x - 7 * s} ${y} Q${x} ${y + 6 * s} ${x + 7 * s} ${y}" fill="none" stroke="${OL}" stroke-width="${3.4 * s}" stroke-linecap="round"/>` + (o.roedor ? `<rect x="${x - 4 * s}" y="${y + 2 * s}" width="${8 * s}" height="${4.5 * s}" rx="1" fill="#fff" stroke="${OL}" stroke-width="${1.4 * s}"/>` : "");
  }
}
function bochechas(ex, lx, rx, y, s = 1) {
  if (ex !== "feliz" && ex !== "comemorando" && ex !== "normal") return "";
  const traco = (x) => [0, 1, 2].map((i) => `<path d="M${x - 7 * s + i * 6 * s} ${y + 3 * s} l${3.5 * s} ${-6 * s}" stroke="${C.coral}" stroke-width="${2.6 * s}" stroke-linecap="round" opacity="${ex === "normal" ? 0.55 : 1}"/>`).join("");
  return traco(lx) + traco(rx);
}
// Emote acima da cabeça
function emote(ex, x, y, s = 1) {
  if (ex === "tonto") {
    const st = [0, 120, 240].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<polygon points="${estrelaPts(x + Math.cos(r) * 30 * s, y + Math.sin(r) * 30 * s, 8 * s, 3.6 * s)}" fill="${C.luar}" stroke="${OL}" stroke-width="${2.2 * s}" stroke-linejoin="round"/>`;
    }).join("");
    return `<g transform="translate(${x} ${y}) scale(1 .36) translate(${-x} ${-y})"><ellipse cx="${x}" cy="${y}" rx="${30 * s}" ry="${30 * s}" fill="none" stroke="${C.lavanda}" stroke-width="${2.4 * s}" stroke-dasharray="${5 * s} ${5 * s}"/><g class="gira">${st}</g></g>`;
  }
  if (ex === "ideia") {
    const raios = [-60, -30, 0, 30, 60].map((a) => {
      const r = ((a - 90) * Math.PI) / 180;
      return `<path d="M${f1(x + Math.cos(r) * 24 * s)} ${f1(y + Math.sin(r) * 24 * s)} L${f1(x + Math.cos(r) * 34 * s)} ${f1(y + Math.sin(r) * 34 * s)}" stroke="${C.aqua}" stroke-width="${3.4 * s}" stroke-linecap="round"/>`;
    }).join("");
    return `<g class="pulsa">${raios}<polygon points="${poligono(x, y - 4 * s, 16 * s, 6, -90)}" fill="${C.aqua}" stroke="${OL}" stroke-width="${3 * s}" stroke-linejoin="round"/><path d="M${x - 5 * s} ${y - 6 * s} l${5 * s} ${-6 * s} l${5 * s} ${6 * s}" fill="none" stroke="${OL}" stroke-width="${2 * s}" stroke-linejoin="round"/><rect x="${x - 7 * s}" y="${y + 11 * s}" width="${14 * s}" height="${8 * s}" rx="${2 * s}" fill="${C.luar}" stroke="${OL}" stroke-width="${2.6 * s}"/></g>`;
  }
  if (ex === "comemorando") {
    const pecas = [[-44, 6, C.coral, "t"], [-30, -18, C.aqua, "r"], [-8, -30, C.lavanda, "t"], [16, -26, C.lima, "r"], [36, -12, C.coral, "r"], [46, 10, C.aqua, "t"]];
    return pecas.map(([dx, dy, cor, f], i) => {
      const cx = x + dx * s, cy = y + dy * s;
      const forma = f === "t" ? `<polygon points="${poligono(cx, cy, 7 * s, 3, i * 40)}"` : `<rect x="${cx - 5 * s}" y="${cy - 3 * s}" width="${10 * s}" height="${6 * s}" transform="rotate(${i * 33} ${cx} ${cy})"`;
      return `${forma} fill="${cor}" stroke="${OL}" stroke-width="${2 * s}" stroke-linejoin="round" class="confete c${i}"/>`;
    }).join("");
  }
  if (ex === "feliz") {
    const brilho = (cx, cy, R) => `<polygon points="${estrelaPts(cx, cy, R, R * 0.32, 4, 0)}" fill="none" stroke="${C.aqua}" stroke-width="${2.4 * s}" stroke-linejoin="round"/>`;
    return brilho(x - 30 * s, y + 4 * s, 9 * s) + brilho(x + 34 * s, y - 6 * s, 7 * s);
  }
  return "";
}
const sombra = (cx = 100, cy = 188, rx = 54) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="7" fill="#000" opacity=".28"/>`;
const classeCorpo = (ex) => (ex === "comemorando" ? "corpo pula" : ex === "tonto" ? "corpo treme" : "corpo");

// ---------- Fred (hamster) ----------
function fred(ex = "normal") {
  const pelo = "#a9b1c0", peloEsc = "#8a93a5", rosa = "#f4a7ad";
  return sombra() + `<g class="${classeCorpo(ex)}">
<circle cx="60" cy="64" r="17" fill="${peloEsc}" stroke="${OL}" stroke-width="${SW}"/><circle cx="60" cy="64" r="8" fill="${rosa}"/>
<circle cx="140" cy="64" r="17" fill="${peloEsc}" stroke="${OL}" stroke-width="${SW}"/><circle cx="140" cy="64" r="8" fill="${rosa}"/>
<ellipse cx="100" cy="120" rx="72" ry="64" fill="${pelo}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M56 134 Q58 96 100 96 Q142 96 144 134 Q142 178 100 180 Q58 178 56 134Z" fill="#fbfaf7"/>
<ellipse cx="62" cy="134" rx="18" ry="15" fill="#eef0f4"/><ellipse cx="138" cy="134" rx="18" ry="15" fill="#eef0f4"/>
<path d="M100 58 l-6 14 M100 58 l6 14" stroke="${peloEsc}" stroke-width="4" stroke-linecap="round"/>
${olhos(ex, 80, 120, 112)}${bochechas(ex, 64, 136, 132)}
<path d="M94.5 122 H105.5 L100 128.5Z" fill="#e8848d" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
${boca(ex, 100, 136, 1, { roedor: true })}
<path d="M70 126 L46 120 M70 132 L44 134 M130 126 L154 120 M130 132 L156 134" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>
<ellipse cx="84" cy="168" rx="10" ry="7.5" fill="#f7b9b0" stroke="${OL}" stroke-width="4"/><ellipse cx="116" cy="168" rx="10" ry="7.5" fill="#f7b9b0" stroke="${OL}" stroke-width="4"/>
<ellipse cx="70" cy="182" rx="14" ry="7" fill="#f7b9b0" stroke="${OL}" stroke-width="4"/><ellipse cx="130" cy="182" rx="14" ry="7" fill="#f7b9b0" stroke="${OL}" stroke-width="4"/>
</g>${emote(ex, 100, 32)}`;
}

// ---------- Gojo (gato) ----------
function gojo(ex = "normal") {
  const pelo = "#9aa3b5", listra = "#5f6779", rosa = "#f4a7ad";
  return sombra(96) + `<path d="M150 178 Q186 170 178 132 Q174 112 160 116" fill="none" stroke="${OL}" stroke-width="26" stroke-linecap="round"/><path d="M150 178 Q186 170 178 132 Q174 112 160 116" fill="none" stroke="${pelo}" stroke-width="15" stroke-linecap="round"/>
<path d="M176 146 l-12 2 M178 130 l-12 -2" stroke="${listra}" stroke-width="4" stroke-linecap="round"/>
<g class="${classeCorpo(ex)}">
<path d="M60 184 Q54 130 100 124 Q146 130 140 184 Z" fill="${pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M82 184 Q80 148 100 142 Q120 148 118 184Z" fill="${C.luar}"/>
<ellipse cx="84" cy="182" rx="13" ry="8" fill="${C.luar}" stroke="${OL}" stroke-width="4"/><ellipse cx="116" cy="182" rx="13" ry="8" fill="${C.luar}" stroke="${OL}" stroke-width="4"/>
<polygon points="48,74 56,20 96,52" fill="${pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><polygon points="58,62 62,36 84,52" fill="${rosa}"/>
<polygon points="152,74 144,20 104,52" fill="${pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><polygon points="142,62 138,36 116,52" fill="${rosa}"/>
<ellipse cx="100" cy="90" rx="58" ry="48" fill="${pelo}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M92 44 L95 58 M100 42 V58 M108 44 L105 58" stroke="${listra}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M44 88 h12 M45 98 h10 M156 88 h-12 M155 98 h-10" stroke="${listra}" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="100" cy="108" rx="25" ry="17" fill="${C.luar}"/>
${olhos(ex, 77, 123, 88, 1, { gato: true })}${bochechas(ex, 60, 140, 104)}
<path d="M95 100 H105 L100 105.5Z" fill="#e8848d" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
${boca(ex, 100, 112, 1, { gato: true })}
<path d="M74 106 L48 102 M74 112 L50 116 M126 106 L152 102 M126 112 L150 116" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>
</g>
<g><circle cx="34" cy="172" r="17" fill="${C.coral}" stroke="${OL}" stroke-width="4.5"/><path d="M22 164 Q34 172 44 160 M20 176 Q34 182 48 170 M28 186 Q34 176 30 158" fill="none" stroke="${tom(C.coral, -0.3)}" stroke-width="2.4" stroke-linecap="round"/></g>
${emote(ex, 100, 22)}`;
}

// ---------- Gabura ----------
function nuvem(circs, cor) {
  // contorno só por fora: primeiro os círculos com traço, depois os mesmos sem traço por cima
  return circs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" stroke="${OL}" stroke-width="${SW * 2}"/>`).join("") + circs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`).join("");
}
// Gabura: pele clara, cabelo longo partido no meio, barba cheia, óculos, camiseta verde.
// Três propostas de cabeça (rodada 2): A = rosto "mochi" (oval achatado), B = quadradinho de brinquedo,
// C = facetado (cantos chanfrados, como os astros da marca).
const GAB = { pele: "#f6d3bb", peleSombra: "#e9b99c", cabelo: "#4a3428", cabeloLuz: "#6b4c3b", barba: "#4a3428", camisa: "#3fa34d", calca: "#7a808c", rosa: "#f4a7ad" };
function corpoGabura(ex, k = 0) {
  const { pele, camisa, calca } = GAB;
  const camisaEsc = tom(camisa, -0.35);
  return `<rect x="82" y="164" width="15" height="12" fill="${calca}" stroke="${OL}" stroke-width="4"/><rect x="103" y="164" width="15" height="12" fill="${calca}" stroke="${OL}" stroke-width="4"/>
<path d="M74 184 Q74 174 86 174 H98 V184Z" fill="${pele}" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M126 184 Q126 174 114 174 H102 V184Z" fill="${pele}" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M74 183 H98 M102 183 H126" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/><path d="M82 175 l5 4 M118 175 l-5 4" stroke="#8a5a3c" stroke-width="3.4" stroke-linecap="round"/>
<path d="M${66 - k} 142 Q${68 - k} 127 86 125 H114 Q${132 + k} 127 ${134 + k} 142 Q${141 + k * 1.3} 158 ${126 + k * 0.6} 168 H${74 - k * 0.6} Q${59 - k * 1.3} 158 ${66 - k} 142 Z" fill="${camisa}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
${k ? `<path d="M${84 - k * 0.5} 160 Q100 ${166 + k * 0.2} ${116 + k * 0.5} 160" fill="none" stroke="${camisaEsc}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>` : ""}
<path d="M${70 - k} 140 Q${62 - k * 1.2} 146 ${60 - k * 1.1} 152" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M${130 + k} 140 Q${138 + k * 1.2} 146 ${140 + k * 1.1} 152" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>
<circle cx="${62 - k * 1.1}" cy="155" r="8.5" fill="${pele}" stroke="${OL}" stroke-width="4"/><circle cx="${138 + k * 1.1}" cy="155" r="8.5" fill="${pele}" stroke="${OL}" stroke-width="4"/>
<path d="M92 127 Q100 135 108 127" fill="none" stroke="${camisaEsc}" stroke-width="3" stroke-linecap="round"/>`;
}
// Rosto comum às três propostas: olhos atrás dos óculos, bochechas, nariz e boca "aberta" na barba
function rostoGabura(ex, v, f = 0) {
  const { pele, peleSombra, rosa } = GAB;
  const oculos = v === "B"
    ? `<rect x="68" y="68" width="29" height="25" rx="7" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4"/><rect x="103" y="68" width="29" height="25" rx="7" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4"/>`
    : v === "C"
      ? `<polygon points="${poligono(83, 80, 15, 6, 0)}" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><polygon points="${poligono(117, 80, 15, 6, 0)}" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
      : `<circle cx="83" cy="80" r="14.5" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4"/><circle cx="117" cy="80" r="14.5" fill="#dff4f4" fill-opacity=".25" stroke="${OL}" stroke-width="4"/>`;
  const brilho = `<path d="M74 73 l5 -3 M108 73 l5 -3" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
  const bochechas = ex === "tonto" || ex === "ideia" ? "" : `<ellipse cx="${70 - f * 40}" cy="97" rx="${6 + f * 12}" ry="${3.6 + f * 6}" fill="${rosa}" opacity=".85"/><ellipse cx="${130 + f * 40}" cy="97" rx="${6 + f * 12}" ry="${3.6 + f * 6}" fill="${rosa}" opacity=".85"/>`;
  return olhos(ex, 83, 117, 81, 0.82) + oculos + `<path d="M97.5 80 Q100 77.5 102.5 80" fill="none" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/>` + brilho + bochechas +
    `<path d="M97 94 Q100 97 103 94" fill="none" stroke="${peleSombra}" stroke-width="3" stroke-linecap="round"/>`;
}
// Boca dentro da barba: um "vão" de pele em volta deixa a boca legível sobre o cabelo escuro
function bocaGabura(ex, y) {
  const { pele } = GAB;
  const grande = ex === "comemorando" || ex === "feliz";
  return `<ellipse cx="100" cy="${y + 3}" rx="${grande ? 13 : 10}" ry="${grande ? 9.5 : 7}" fill="${tom(pele, -0.08)}"/>` + boca(ex, 100, y, 0.78);
}
function bigode(y) {
  const { barba, cabeloLuz } = GAB;
  // bigode macio em duas gotas, sem "chifre" para cima
  return `<path d="M100 ${y} Q91 ${y - 5} 84 ${y - 1} Q80 ${y + 3} 84 ${y + 5} Q93 ${y + 6} 100 ${y + 2} Q107 ${y + 6} 116 ${y + 5} Q120 ${y + 3} 116 ${y - 1} Q109 ${y - 5} 100 ${y} Z" fill="${barba}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M88 ${y + 1} Q93 ${y - 1} 97 ${y + 1}" stroke="${cabeloLuz}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}
let GABURA_GORDURA = 0; // 0 = magro (rodada 2); 1 = gordinho; 2 = bem gordinho
function gaburaA(ex = "normal") {
  const { pele, cabelo, cabeloLuz, barba } = GAB;
  const f = [0, 0.1, 0.17][GABURA_GORDURA], k = [0, 8, 14][GABURA_GORDURA];
  // a cabeça alarga só na horizontal; olhos, óculos e boca ficam no tamanho certo por cima
  const larga = (conteudo) => `<g transform="translate(100 0) scale(${1 + f} 1) translate(-100 0)">${conteudo}</g>`;
  const bochecha = f ? `<path d="M62 96 Q60 112 70 122" fill="none" stroke="${OL}" stroke-width="0" />` : "";
  return sombra(100, 188, 54 + k) + `<g transform="translate(8 15) scale(.92)"><g class="${classeCorpo(ex)}">
${larga(`<path d="M100 26 C68 26 50 46 50 76 V136 Q50 150 62 150 Q70 150 72 140 L74 104 H126 L128 140 Q130 150 138 150 Q150 150 150 136 V76 C150 46 132 26 100 26Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`)}
${corpoGabura(ex, k)}
${larga(`<path d="M62 70 C62 46 80 36 100 36 C120 36 138 46 138 70 V94 C138 118 122 130 100 130 C78 130 62 118 62 94 Z" fill="${pele}" stroke="${OL}" stroke-width="${SW}"/>${bochecha}
<path d="M64 94 C64 118 80 135 100 135 C120 135 136 118 136 94 C132 102 124 106 116 104 Q100 100 84 104 C76 106 68 102 64 94 Z" fill="${barba}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M82 123 q4 4 8 4 M110 127 q4 0 8 -4 M96 130 q4 2 8 0" stroke="${cabeloLuz}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}
${bocaGabura(ex, 110)}${bigode(103)}
${rostoGabura(ex, "A", f)}
${larga(`<path d="M100 34 C86 34 70 40 63 56 C59 66 59 80 61 94 C64 90 66 84 67 76 C69 62 80 50 100 44 Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M100 34 C114 34 130 40 137 56 C141 66 141 80 139 94 C136 90 134 84 133 76 C131 62 120 50 100 44 Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M92 40 Q78 46 70 62 M108 40 Q122 46 130 62" stroke="${cabeloLuz}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}
</g></g>${emote(ex, 100, ex === "ideia" ? 24 : 16)}`;
}
function gaburaB(ex = "normal") {
  const { pele, cabelo, cabeloLuz, barba } = GAB;
  return sombra() + `<g transform="translate(8 15) scale(.92)"><g class="${classeCorpo(ex)}">
<path d="M58 40 Q58 24 76 24 H124 Q142 24 142 40 V150 Q142 160 132 160 H124 V108 H76 V160 H68 Q58 160 58 150 Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
${corpoGabura(ex)}
<path d="M62 74 Q62 138 74 140 Q80 140 80 132 V100 H62Z" fill="${cabelo}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M138 74 Q138 138 126 140 Q120 140 120 132 V100 H138Z" fill="${cabelo}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
<rect x="62" y="36" width="76" height="88" rx="28" fill="${pele}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M64 96 Q64 130 100 132 Q136 130 136 96 Q130 104 118 103 Q100 99 82 103 Q70 104 64 96Z" fill="${barba}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
${bocaGabura(ex, 110)}${bigode(103)}
${rostoGabura(ex, "B")}
<path d="M100 32 Q80 32 66 42 Q60 50 60 64 V96 Q66 92 68 80 Q70 58 100 44 Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M100 32 Q120 32 134 42 Q140 50 140 64 V96 Q134 92 132 80 Q130 58 100 44 Z" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M90 38 Q76 44 70 58 M110 38 Q124 44 130 58" stroke="${cabeloLuz}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
</g></g>${emote(ex, 100, ex === "ideia" ? 24 : 16)}`;
}
function gaburaC(ex = "normal") {
  const { pele, cabelo, cabeloLuz, barba } = GAB;
  const bEsc = tom(barba, -0.25);
  return sombra() + `<g transform="translate(8 15) scale(.92)"><g class="${classeCorpo(ex)}">
<polygon points="100,22 128,26 146,44 150,76 150,140 138,152 128,140 124,106 76,106 72,140 62,152 50,140 50,76 54,44 72,26" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
${corpoGabura(ex)}
<polygon points="74,38 126,38 138,52 138,100 122,126 78,126 62,100 62,52" fill="${pele}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<polygon points="62,94 70,102 84,104 100,100 116,104 130,102 138,94 136,114 122,132 100,138 78,132 64,114" fill="${barba}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<polygon points="64,114 78,132 100,138 100,124 80,120" fill="${bEsc}" opacity=".55"/>
${bocaGabura(ex, 112)}
<polygon points="100,104 90,100 82,104 86,108 100,106 114,108 118,104 110,100" fill="${barba}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
${rostoGabura(ex, "C")}
<polygon points="100,32 76,36 64,48 60,64 61,96 68,84 70,62 82,50 100,44" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<polygon points="100,32 124,36 136,48 140,64 139,96 132,84 130,62 118,50 100,44" fill="${cabelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M90 38 L74 48 L68 62 M110 38 L126 48 L132 62" stroke="${cabeloLuz}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</g></g>${emote(ex, 100, ex === "ideia" ? 24 : 16)}`;
}
let GABURA_VARIANTE = "A";
function gabura(ex = "normal") { return { A: gaburaA, B: gaburaB, C: gaburaC }[GABURA_VARIANTE](ex); }

// ---------- MetalgabuTRON (monitor de tubo, expressões em pixel art) ----------
const ROSTOS_PIXEL = {
  normal: ["", "", ".....###.....###.....", ".....###.....###.....", ".....###.....###.....", "", "", "........#####........"],
  feliz: ["", "......#.......#......", ".....#.#.....#.#.....", "....#...#...#...#....", "", "", ".......#.....#.......", "........#####........"],
  tonto: ["", "....#...#...#...#....", ".....#.#.....#.#.....", "......#.......#......", ".....#.#.....#.#.....", "....#...#...#...#....", "", "......#.#.#.#.#......", ".......#.#.#.#......."],
  ideia: ["....#####...#####....", "....#...#...#...#....", "....#.#.#...#.#.#....", "....#...#...#...#....", "....#####...#####....", "", ".........###.........", ".........#.#.........", ".........###........."],
  comemorando: ["......#.......#......", ".....###.....###.....", "....#####...#####....", ".....###.....###.....", ".....#.#.....#.#.....", "", "......#########......", ".......#######.......", "........#####........"],
};
function rostoPixel(ex, x, y, p = 4) {
  const linhas = ROSTOS_PIXEL[ex] || ROSTOS_PIXEL.normal;
  let g = "";
  linhas.forEach((ln, r) => [...ln].forEach((ch, c) => { if (ch === "#") g += `<rect x="${x + c * p}" y="${y + r * p}" width="${p - 0.6}" height="${p - 0.6}" fill="${C.lima}"/>`; }));
  return g;
}
function metalgabutron(ex = "normal") {
  const azul = "#23315e", creme = "#efe6cf";
  return sombra() + `<g class="${classeCorpo(ex)}">
<circle cx="72" cy="176" r="12" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><circle cx="72" cy="176" r="4" fill="#9aa3b5"/>
<circle cx="128" cy="176" r="12" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><circle cx="128" cy="176" r="4" fill="#9aa3b5"/>
<rect x="66" y="148" width="12" height="20" fill="${azul}" stroke="${OL}" stroke-width="4"/><rect x="122" y="148" width="12" height="20" fill="${azul}" stroke="${OL}" stroke-width="4"/>
<path d="M40 104 L22 116 L24 134" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 104 L22 116 L24 134" fill="none" stroke="${azul}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24 134 l-7 8 M24 134 l0 10 M24 134 l7 8" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>
<path d="M160 104 L178 112 L176 128" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M160 104 L178 112 L176 128" fill="none" stroke="${azul}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="rotate(28 176 128)"><rect x="170" y="122" width="12" height="28" rx="5" fill="${C.coral}" stroke="${OL}" stroke-width="3.6"/><rect x="173.5" y="150" width="5" height="16" fill="#c9ced8" stroke="${OL}" stroke-width="2.6"/></g>
<path d="M169 128 l7 -6 M176 128 l0 -8 M183 128 l-7 -6" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M100 50 V26" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="22" r="8.5" fill="${C.lima}" stroke="${OL}" stroke-width="4"/>
<rect x="36" y="48" width="128" height="104" rx="22" fill="${azul}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M38 122 H162 V136 Q162 140 158 140 H42 Q38 140 38 136Z" fill="${creme}"/>
<rect x="49" y="57" width="102" height="58" rx="13" fill="#0b1430" stroke="${OL}" stroke-width="3"/>
<rect x="55" y="61" width="90" height="50" rx="9" fill="#0e3b23"/>
${rostoPixel(ex, 58, 64)}
<path d="M58 68 H142 M58 80 H142 M58 92 H142 M58 104 H142" stroke="#000" stroke-width="1" opacity=".22"/>
<circle cx="52" cy="131" r="4.5" fill="${C.lima}" stroke="${OL}" stroke-width="2.4"/>
${t(94, 135, "GBTRN", { s: 10, c: azul, f: "Baloo", w: 800, a: "middle" })}
<circle cx="134" cy="131" r="5.5" fill="#c9ced8" stroke="${OL}" stroke-width="2.4"/><path d="M134 131 l3 -4" stroke="${OL}" stroke-width="2"/>
<circle cx="150" cy="131" r="5.5" fill="#c9ced8" stroke="${OL}" stroke-width="2.4"/><path d="M150 131 l-4 -2" stroke="${OL}" stroke-width="2"/>
</g>${emote(ex, 100, 14, 0.85)}`;
}

// ---------- Abelha nova (aviadora) ----------
function abelha(ex = "normal") {
  const id = uid("abelha");
  return sombra(100, 190, 44) + `<g class="${classeCorpo(ex)}">
<g class="asa"><ellipse cx="66" cy="62" rx="22" ry="32" transform="rotate(-28 66 62)" fill="#e6fbfa" fill-opacity=".9" stroke="${OL}" stroke-width="4"/><ellipse cx="134" cy="62" rx="22" ry="32" transform="rotate(28 134 62)" fill="#e6fbfa" fill-opacity=".9" stroke="${OL}" stroke-width="4"/>
<path d="M62 46 L70 80 M138 46 L130 80" stroke="${C.aqua}" stroke-width="2.4" stroke-linecap="round"/></g>
<path d="M86 70 Q78 42 64 36 M114 70 Q122 42 136 36" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/><circle cx="62" cy="34" r="7" fill="${OL}"/><circle cx="138" cy="34" r="7" fill="${OL}"/>
<polygon points="100,186 92,172 108,172" fill="${OL}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
<defs><clipPath id="${id}"><circle cx="100" cy="120" r="56"/></clipPath></defs>
<circle cx="100" cy="120" r="56" fill="#ffd23f"/>
<g clip-path="url(#${id})"><rect x="40" y="146" width="120" height="12" fill="#2a2230"/><rect x="40" y="166" width="120" height="12" fill="#2a2230"/></g>
<circle cx="100" cy="120" r="56" fill="none" stroke="${OL}" stroke-width="${SW}"/>
<ellipse cx="46" cy="132" rx="8" ry="11" fill="#2a2230" stroke="${OL}" stroke-width="3"/><ellipse cx="154" cy="132" rx="8" ry="11" fill="#2a2230" stroke="${OL}" stroke-width="3"/>
<path d="M46 86 Q100 70 154 86" fill="none" stroke="#8a5a3c" stroke-width="7" stroke-linecap="round"/>
<circle cx="84" cy="82" r="11" fill="${C.aqua}" fill-opacity=".75" stroke="${OL}" stroke-width="4"/><circle cx="116" cy="82" r="11" fill="${C.aqua}" fill-opacity=".75" stroke="${OL}" stroke-width="4"/><path d="M80 78 l4 -3 M112 78 l4 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
${olhos(ex, 82, 118, 112)}${bochechas(ex, 66, 134, 126)}${boca(ex, 100, 130)}
</g>${emote(ex, 100, 22)}`;
}

// ---------- Morcega ----------
function morcega(ex = "normal") {
  const azul = "#9fd3f5", rosa = "#ff9ec7";
  const asa = `<path d="M62 106 L16 82 L24 108 L8 124 L34 128 L30 150 L66 132 Z" fill="${rosa}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M62 108 L24 108 M62 112 L34 128 M62 118 L30 150" stroke="${tom(rosa, -0.3)}" stroke-width="3" stroke-linecap="round"/>`;
  return sombra(100, 190, 40) + `<g class="${classeCorpo(ex)}">
<g class="asa">${asa}<g transform="translate(200 0) scale(-1 1)">${asa}</g></g>
<polygon points="64,74 56,22 94,56" fill="${azul}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><polygon points="68,64 64,38 84,56" fill="${rosa}"/>
<polygon points="136,74 144,22 106,56" fill="${azul}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><polygon points="132,64 136,38 116,56" fill="${rosa}"/>
<ellipse cx="100" cy="112" rx="46" ry="52" fill="${azul}" stroke="${OL}" stroke-width="${SW}"/>
<ellipse cx="100" cy="138" rx="26" ry="22" fill="#d6eefc"/>
<ellipse cx="88" cy="166" rx="8" ry="6" fill="#2a2230"/><ellipse cx="112" cy="166" rx="8" ry="6" fill="#2a2230"/>
${olhos(ex, 84, 116, 102)}${bochechas(ex, 68, 132, 116)}${boca(ex, 100, 122)}
${ex === "normal" || ex === "feliz" ? `<polygon points="104,${ex === "feliz" ? 122 : 124} 110,${ex === "feliz" ? 122 : 124} 107,${ex === "feliz" ? 129 : 131}" fill="#fff" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` : ""}
</g>${emote(ex, 100, 18)}`;
}

// ---------- Robôs da arena (3 estilos para escolher) ----------
function roboA(cor = C.coral) {
  return sombra(100, 184, 50) + `<circle cx="66" cy="170" r="13" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><circle cx="134" cy="170" r="13" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>
<rect x="88" y="46" width="62" height="14" rx="5" fill="#c9ced8" stroke="${OL}" stroke-width="4"/>
<rect x="46" y="58" width="108" height="98" rx="20" fill="${cor}" stroke="${OL}" stroke-width="${SW}"/>
<rect x="58" y="70" width="84" height="54" rx="10" fill="#0b1430" stroke="${OL}" stroke-width="3"/>
<rect x="74" y="86" width="12" height="16" fill="${C.lima}"/><rect x="114" y="86" width="12" height="16" fill="${C.lima}"/><rect x="86" y="110" width="28" height="4" fill="${C.lima}"/>
<rect x="58" y="132" width="84" height="12" rx="4" fill="${tom(cor, -0.3)}"/>`;
}
function roboB(cor = C.coral) {
  return sombra(100, 186, 62) + `<rect x="38" y="146" width="124" height="34" rx="17" fill="#3a3f4f" stroke="${OL}" stroke-width="${SW}"/>
${[58, 82, 106, 130].map((x) => `<circle cx="${x + 6}" cy="163" r="8" fill="#9aa3b5" stroke="${OL}" stroke-width="3"/>`).join("")}
<rect x="130" y="96" width="52" height="14" rx="6" fill="#c9ced8" stroke="${OL}" stroke-width="4"/>
<path d="M48 148 Q48 74 100 72 Q152 74 152 148 Z" fill="${cor}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<rect x="66" y="96" width="68" height="22" rx="11" fill="#0b1430" stroke="${OL}" stroke-width="3"/><rect x="78" y="104" width="44" height="6" rx="3" fill="${C.aqua}"/>
<path d="M70 132 H130" stroke="${tom(cor, -0.3)}" stroke-width="5" stroke-linecap="round"/>`;
}
function roboC(cor = C.coral) {
  const cl = tom(cor, 0.35), ce = tom(cor, -0.3), cm = tom(cor, -0.12);
  return `<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".25"/>
<polygon points="88,160 100,182 112,160" fill="${C.coral}" stroke="${OL}" stroke-width="3" stroke-linejoin="round" class="pulsa"/>
<rect x="94" y="136" width="12" height="44" rx="4" transform="rotate(90 100 158)" fill="#c9ced8" stroke="${OL}" stroke-width="3.6"/>
<polygon points="100,36 52,96 100,152 148,96" fill="${cor}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<polygon points="100,36 52,96 100,96" fill="${cl}"/><polygon points="100,36 148,96 100,96" fill="${cor}"/><polygon points="52,96 100,152 100,96" fill="${cm}"/><polygon points="148,96 100,152 100,96" fill="${ce}"/>
<polygon points="100,36 52,96 100,152 148,96" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<polygon points="${poligono(100, 96, 20, 6, 0)}" fill="#0b1430" stroke="${OL}" stroke-width="3.6"/><rect x="92" y="90" width="16" height="12" fill="${C.lima}"/>`;
}


// ---------- Papi (cachorro laranja peludo, meio ciborgue) ----------
// Três versões para aprovação: A = meio rosto de metal, B = acessórios biônicos de músico,
// C = corpo de robô com cabeça peluda.
let PAPI_VARIANTE = "A";
const PAPI = { pelo: "#f08a2c", peloLuz: "#ffb25e", peloEsc: "#c9661c", focinho: "#ffe3c2", metal: "#b8c0cc", metalEsc: "#7d8798", lente: "#0b1430", lingua: "#f4a7ad" };
// Contorno felpudo: tufos arredondados em volta de uma elipse
function felpudo(cx, cy, rx, ry, n, amp, rot = 0) {
  const pt = (k, f) => { const a = ((rot + (k * 360) / n) * Math.PI) / 180; return [f1(cx + Math.cos(a) * rx * f), f1(cy + Math.sin(a) * ry * f)]; };
  let d = "";
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pt(i, 1), [cx2, cy2] = pt(i + 0.5, 1 + amp), [bx, by] = pt(i + 1, 1);
    d += (i ? "" : `M${ax} ${ay}`) + `Q${cx2} ${cy2} ${bx} ${by}`;
  }
  return d + "Z";
}
// Olhos arregalados: esclera branca grande e pupila pequena
function olhoPapi(ex, x, y) {
  const branco = `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${OL}" stroke-width="4"/>`;
  switch (ex) {
    case "feliz": return branco + `<circle cx="${x}" cy="${y + 1}" r="7.5" fill="${OL}"/><circle cx="${x - 3}" cy="${y - 2.5}" r="2.8" fill="#fff"/><circle cx="${x + 3}" cy="${y + 3.5}" r="1.4" fill="#fff"/>`;
    case "tonto": return branco + `<path d="${espiral(x, y, 10)}" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`;
    case "ideia": return branco + `<circle cx="${x + 2}" cy="${y - 6}" r="5.5" fill="${OL}"/><circle cx="${x}" cy="${y - 8}" r="1.8" fill="#fff"/>`;
    case "comemorando": return branco + `<polygon points="${estrelaPts(x, y, 10, 4.4)}" fill="${C.aqua}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    default: return branco + `<circle cx="${x}" cy="${y}" r="5" fill="${OL}"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.7" fill="#fff"/>`;
  }
}
// Olho biônico: lente escura com desenho em Aqua (muda com a reação)
function olhoBionico(ex, x, y) {
  let miolo;
  switch (ex) {
    case "feliz": miolo = `<path d="M${x - 7} ${y + 3} Q${x} ${y - 7} ${x + 7} ${y + 3}" fill="none" stroke="${C.aqua}" stroke-width="3.4" stroke-linecap="round"/>`; break;
    case "tonto": miolo = `<path d="${espiral(x, y, 8)}" fill="none" stroke="${C.aqua}" stroke-width="2.4" stroke-linecap="round"/>`; break;
    case "ideia": miolo = `<circle cx="${x}" cy="${y}" r="7.5" fill="${C.aqua}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`; break;
    case "comemorando": miolo = `<polygon points="${estrelaPts(x, y, 9, 4)}" fill="${C.aqua}"/>`; break;
    default: miolo = `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${C.aqua}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="3" fill="${C.aqua}"/>`;
  }
  return `<circle cx="${x}" cy="${y}" r="17" fill="${PAPI.metal}" stroke="${OL}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" fill="${PAPI.lente}" stroke="${OL}" stroke-width="2.4"/>${miolo}<path d="M${x - 7} ${y - 7} l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
}
function bocaPapi(ex, x, y) {
  const w = `<path d="M${x - 11} ${y} q5.5 6 11 0 q5.5 6 11 0" fill="none" stroke="${OL}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (ex === "feliz" || ex === "comemorando") {
    const g = ex === "comemorando" ? 1.25 : 1;
    return `<path d="M${x - 12 * g} ${y - 1} Q${x} ${y + 18 * g} ${x + 12 * g} ${y - 1} Z" fill="${OL}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 6} ${y + 8 * g} Q${x} ${y + 3} ${x + 6} ${y + 8 * g} Q${x + 6} ${y + 17 * g} ${x} ${y + 17 * g} Q${x - 6} ${y + 17 * g} ${x - 6} ${y + 8 * g}Z" fill="${PAPI.lingua}" stroke="${OL}" stroke-width="2"/>`;
  }
  if (ex === "tonto" || ex === "ideia") return boca(ex, x, y + 2);
  return w;
}
// Orelha caída e peluda (lado -1 = esquerda, 1 = direita)
function orelhaPapi(lado, metal = false) {
  const x = 100 + lado * 56;
  if (metal) return `<path d="M${x + lado * 8} 56 L${x + lado * 20} 30" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><circle cx="${x + lado * 21}" cy="28" r="5.5" fill="${C.coral}" stroke="${OL}" stroke-width="3" class="pulsa"/>
<g transform="rotate(${lado * 14} ${x} 60)"><ellipse cx="${x}" cy="88" rx="15" ry="30" fill="${PAPI.metal}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M${x - 14} 80 Q${x} 86 ${x + 14} 80 M${x - 13} 100 Q${x} 106 ${x + 13} 100" fill="none" stroke="${PAPI.metalEsc}" stroke-width="3" stroke-linecap="round"/>
<circle cx="${x}" cy="64" r="5" fill="${PAPI.metalEsc}" stroke="${OL}" stroke-width="2.6"/></g>`;
  return `<g transform="rotate(${lado * 14} ${x} 60)"><path d="${felpudo(x, 88, 15, 30, 9, 0.18, 90)}" fill="${PAPI.peloEsc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/></g>`;
}
function papi(ex = "normal") {
  const v = PAPI_VARIANTE, id = uid("papi");
  const cauda = v === "C"
    ? `<path d="M140 160 Q178 158 176 126 Q175 108 186 100" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M140 160 Q178 158 176 126 Q175 108 186 100" fill="none" stroke="#3a3f4f" stroke-width="4.5" stroke-linecap="round"/><rect x="180" y="84" width="14" height="18" rx="3" transform="rotate(20 187 93)" fill="${C.coral}" stroke="${OL}" stroke-width="3.4"/><path d="M185 82 v-8 M191 84 v-8" stroke="${OL}" stroke-width="3" stroke-linecap="round" transform="rotate(20 187 93)"/>`
    : `<g class="abana"><path d="${felpudo(150, 136, 10, 19, 8, 0.24, 0)}" transform="rotate(35 150 150)" fill="${PAPI.pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/></g>`;
  // corpo: peludo (A e B) ou chassi de robô (C)
  const corpo = v === "C"
    ? `<rect x="80" y="164" width="12" height="16" fill="${PAPI.metalEsc}" stroke="${OL}" stroke-width="3.6"/><rect x="108" y="164" width="12" height="16" fill="${PAPI.metalEsc}" stroke="${OL}" stroke-width="3.6"/>
<rect x="70" y="176" width="28" height="12" rx="6" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><rect x="102" y="176" width="28" height="12" rx="6" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>
<rect x="58" y="122" width="84" height="50" rx="18" fill="${PAPI.metal}" stroke="${OL}" stroke-width="${SW}"/>
<circle cx="84" cy="148" r="13" fill="#3a3f4f" stroke="${OL}" stroke-width="3"/>${[-6, 0, 6].map((d) => `<path d="M${78} ${148 + d} H${90}" stroke="${PAPI.metal}" stroke-width="2" stroke-linecap="round"/>`).join("")}
<circle cx="112" cy="140" r="3.6" fill="${C.aqua}" stroke="${OL}" stroke-width="1.8"/><circle cx="124" cy="140" r="3.6" fill="${C.coral}" stroke="${OL}" stroke-width="1.8"/>
<circle cx="118" cy="156" r="6" fill="#c9ced8" stroke="${OL}" stroke-width="2.6"/><path d="M118 156 l3 -4" stroke="${OL}" stroke-width="2"/>
<path d="M58 132 L40 142 L42 158" fill="none" stroke="${OL}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 132 L40 142 L42 158" fill="none" stroke="${PAPI.metalEsc}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M142 132 L160 142 L158 158" fill="none" stroke="${OL}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M142 132 L160 142 L158 158" fill="none" stroke="${PAPI.metalEsc}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="42" cy="160" r="6" fill="${PAPI.peloLuz}" stroke="${OL}" stroke-width="3.4"/><circle cx="158" cy="160" r="6" fill="${PAPI.peloLuz}" stroke="${OL}" stroke-width="3.4"/>
<path d="${felpudo(100, 124, 40, 10, 12, 0.5, 0)}" fill="${PAPI.pelo}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="${felpudo(100, 150, 44, 32, 14, 0.13, 10)}" fill="${PAPI.pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="${felpudo(100, 150, 22, 20, 9, 0.16, 0)}" fill="${PAPI.focinho}"/>
<ellipse cx="80" cy="180" rx="13" ry="8" fill="${PAPI.peloLuz}" stroke="${OL}" stroke-width="4"/>` +
      (v === "A"
        ? `<rect x="106" y="170" width="28" height="16" rx="7" fill="${PAPI.metal}" stroke="${OL}" stroke-width="4"/><path d="M114 172 v12 M122 172 v12" stroke="${PAPI.metalEsc}" stroke-width="2.4"/>`
        : `<ellipse cx="120" cy="180" rx="13" ry="8" fill="${PAPI.peloLuz}" stroke="${OL}" stroke-width="4"/>`);
  // cabeça felpuda
  let cabeca = `<path d="${felpudo(100, 86, 58, 48, 18, 0.1, 5)}" fill="${PAPI.pelo}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M88 40 q4 -14 12 -16 q-2 10 4 14 q4 -10 12 -10 q-4 8 -2 14" fill="${PAPI.pelo}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
  // A: placa de metal no lado direito do rosto (recortada pela cabeça)
  if (v === "A") cabeca += `<defs><clipPath id="${id}"><path d="${felpudo(100, 86, 58, 48, 18, 0.1, 5)}"/></clipPath></defs>
<g clip-path="url(#${id})"><path d="M106 30 L100 48 L108 62 L101 78 L110 96 L134 104 L170 100 L170 30 Z" fill="${PAPI.metal}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
<path d="M142 50 L160 56 M146 96 L162 92" stroke="${PAPI.metalEsc}" stroke-width="2.6" stroke-linecap="round"/>${[[118, 50], [114, 74], [148, 66], [150, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${PAPI.metalEsc}"/>`).join("")}</g>`;
  const rosto = `<ellipse cx="100" cy="106" rx="25" ry="17" fill="${PAPI.focinho}"/>
${olhoPapi(ex, 76, 80)}${v === "A" ? olhoBionico(ex, 126, 80) : olhoPapi(ex, 124, 80)}
${v === "A" ? bochechas(ex, 58, -999, 100) : bochechas(ex, 58, 142, 100)}
<path d="M91 97 Q100 92 109 97 Q107 104 100 105 Q93 104 91 97Z" fill="${OL}"/><path d="M95 96.5 q3 -1.5 6 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
${bocaPapi(ex, 100, 110)}`;
  // B: fone de músico com equalizador, microfone e braço biônico com baqueta
  let extra = "";
  if (v === "B") extra = `<path d="M42 78 Q44 18 100 18 Q156 18 158 78" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M42 78 Q44 18 100 18 Q156 18 158 78" fill="none" stroke="${PAPI.metal}" stroke-width="5.5" stroke-linecap="round"/>
<rect x="28" y="66" width="26" height="36" rx="10" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><rect x="146" y="66" width="26" height="36" rx="10" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>
${[0, 1, 2].map((i) => `<rect x="${151 + i * 6}" y="${88 - [8, 14, 10][i]}" width="4" height="${[8, 14, 10][i]}" rx="1" fill="${C.aqua}" class="pulsa"/>`).join("")}
<path d="M40 100 Q44 124 74 122" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><circle cx="76" cy="122" r="5" fill="${C.coral}" stroke="${OL}" stroke-width="3"/>
<path d="M62 136 L44 152 L52 168" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M62 136 L44 152 L52 168" fill="none" stroke="${PAPI.metal}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="44" cy="152" r="4" fill="${C.aqua}" stroke="${OL}" stroke-width="2"/>
<g transform="rotate(-38 52 168)"><rect x="49" y="136" width="6" height="40" rx="3" fill="#e9d3a8" stroke="${OL}" stroke-width="3"/><circle cx="52" cy="136" r="5" fill="#e9d3a8" stroke="${OL}" stroke-width="3"/></g>
<circle cx="52" cy="168" r="7" fill="${PAPI.metal}" stroke="${OL}" stroke-width="3.4"/>
<path d="M70 128 Q100 138 130 128" fill="none" stroke="#2a2230" stroke-width="7" stroke-linecap="round"/>${[82, 100, 118].map((x) => `<circle cx="${x}" cy="${x === 100 ? 133 : 131}" r="2.6" fill="${C.aqua}"/>`).join("")}`;
  const orelhas = orelhaPapi(-1) + orelhaPapi(1, v === "A");
  return sombra(100, 190, 50) + cauda + `<g class="${classeCorpo(ex)}">` + corpo + cabeca + rosto + orelhas + extra + `</g>${emote(ex, 100, 14, 0.9)}`;
}

const PERS = { papi, fred, gojo, gabura, gaburaA, gaburaB, gaburaC, metalgabutron, abelha, morcega };
function persSVG(id, ex = "normal", tam = 150) {
  return `<svg viewBox="0 0 200 200" width="${tam}" height="${tam}" class="pers" xmlns="http://www.w3.org/2000/svg">${PERS[id](ex)}</svg>`;
}
// Personagem dentro de uma cena: centro em (x, y), lado = tam
function persEm(id, ex, x, y, tam, espelho = false) {
  const k = tam / 200;
  const flip = espelho ? ` translate(200 0) scale(-1 1)` : "";
  return `<g transform="translate(${f1(x - tam / 2)} ${f1(y - tam / 2)}) scale(${f1(k * 1000) / 1000})${flip}">${PERS[id](ex)}</g>`;
}
function roboEm(fn, cor, x, y, tam) {
  const k = tam / 200;
  return `<g transform="translate(${f1(x - tam / 2)} ${f1(y - tam / 2)}) scale(${f1(k * 1000) / 1000})">${fn(cor)}</g>`;
}
