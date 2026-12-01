// Gerado por jogos/scripts/gerar-arte.py a partir da proposta de interface aprovada. Não edite à mão.
// @ts-nocheck
import { MARCA, ICONES_KIT } from "./marca.js";
// nucleo.js — cores, ícones, botões, blocos e molduras usados por todos os desenhos da proposta.


const C = {
  pet: "#0c1a24", pet2: "#11242f", pet3: "#173244", pet4: "#1f4157",
  roxo: "#2b1856", violeta: "#7b4fd6", lavanda: "#c9b6ff", tinta: "#1d1433",
  lima: "#8fd651", verde: "#2f8a2a", coral: "#ff7a6b", luar: "#f6f3fa", aqua: "#4fd6d0",
};
const OL = "#14101f"; // contorno dos personagens (estilo adesivo)

let _uid = 0;
const uid = (p = "u") => `${p}${++_uid}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const f1 = (n) => Math.round(n * 10) / 10;

// Largura aproximada de um texto (Nunito/Baloo em negrito), para encaixar botões.
const medir = (txt, s) => String(txt).length * s * 0.56;

function t(x, y, txt, o = {}) {
  const { s = 14, w = 700, f = "Nunito", c = C.luar, a = "start", op = 1, extra = "" } = o;
  const fam = f === "Baloo" ? "'Baloo 2'" : f === "Lilita" ? "'Lilita One'" : f === "mono" ? "ui-monospace,Menlo,Consolas,monospace" : "Nunito";
  return `<text x="${f1(x)}" y="${f1(y)}" font-family="${fam}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}" opacity="${op}" ${extra}>${esc(txt)}</text>`;
}

function estrelaPts(cx, cy, R, r, n = 5, rot = -90) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? r : R;
    p.push(`${f1(cx + rr * Math.cos(a))},${f1(cy + rr * Math.sin(a))}`);
  }
  return p.join(" ");
}
function poligono(cx, cy, r, n, rot = -90) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180;
    p.push(`${f1(cx + r * Math.cos(a))},${f1(cy + r * Math.sin(a))}`);
  }
  return p.join(" ");
}
function tom(hex, k) {
  // k > 0 clareia, k < 0 escurece
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return "#" + [m(r), m(g), m(b)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

// ---------- Ícones (traço 2 px, grade 24) ----------
// ICONES_KIT vem do pacote original (08-kit/icones). NOVOS segue o mesmo traço.
const NOVOS = {
  blocos: '<path d="M4 5h5l1.5 1.5h3L15 5h5v5H4z"/><path d="M4 14h5l1.5 1.5h3L15 14h5v5H4z"/>',
  codigo: '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M13.5 5l-3 14"/>',
  dica: '<path d="M12 3l5 3v5l-2.5 4h-5L7 11V6z"/><path d="M9.5 18h5"/><path d="M10.5 21h3"/>',
  passo: '<path d="M6 5l9 7-9 7z"/><path d="M19 5v14"/>',
  recomecar: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4h4"/>',
  velocidade: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/>',
  relatorio: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13h6"/><path d="M9 17h4"/>',
  apagar: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  efeitos: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  vozes: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
  legendas: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 12h4"/><path d="M13 12h4"/><path d="M7 15.5h7"/>',
  sem_internet: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  atualizar: '<path d="M20 12a8 8 0 0 1-14.3 4.9"/><path d="M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18 3v4h-4"/><path d="M6 21v-4h4"/>',
  duelo: '<path d="M5 19L19 5"/><path d="M14 5h5v5"/><path d="M19 19L5 5"/><path d="M5 10V5h5"/>',
  porta: '<path d="M6 21V9a6 6 0 0 1 12 0v12"/><path d="M4 21h16"/><path d="M14.5 14h.01"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  tela_cheia: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>',
  reduzir: '<path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  estacao: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/>',
  leitura: '<path d="M5 20L12 4l7 16"/><path d="M8 14h8"/>',
  animacao: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  idioma: '<path d="M4 5h9"/><path d="M8.5 3v2"/><path d="M11 5c-1 4-3.5 7-7 8.5"/><path d="M6.5 8.5c1 2 3 3.5 5 4.5"/><path d="M13 21l4-9 4 9"/><path d="M14.5 18h5"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/>',
  transferir: '<path d="M4 8h14l-3-3"/><path d="M20 16H6l3 3"/>',
  mais: '<path d="M12 5v14"/><path d="M5 12h14"/>',
};
const ICONE = (n) => (typeof ICONES_KIT !== "undefined" && ICONES_KIT[n]) || NOVOS[n] || "";
function icone(n, x, y, s = 24, cor = C.luar, sw = 2) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s / 24 * 1000) / 1000})" fill="none" stroke="${cor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONE(n)}</g>`;
}
function iconeSVG(n, s = 20, cor = "currentColor") {
  return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${icone(n, 0, 0, 24, cor)}</svg>`;
}

// ---------- Botões ----------
// Ação principal em Lima (cheio), secundária com contorno, terciária em pílula suave.
function botao(x, y, rotulo, o = {}) {
  const { tipo = "acao", ic = null, h = 44, s = 16 } = o;
  const pad = 18, iw = ic ? 30 : 0;
  const w = Math.round(medir(rotulo, s) + pad * 2 + iw);
  const est = {
    acao: { f: C.lima, st: C.lima, tc: C.pet },
    sec: { f: "none", st: C.lima, tc: C.lima },
    ter: { f: "rgba(246,243,250,.09)", st: "none", tc: C.luar },
    perigo: { f: C.coral, st: C.coral, tc: C.pet },
    aqua: { f: "none", st: C.aqua, tc: C.aqua },
  }[tipo];
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${est.f}" stroke="${est.st}" stroke-width="2.5"/>`;
  if (ic) g += icone(ic, x + pad - 2, y + (h - 22) / 2, 22, est.tc, 2.4);
  g += t(x + pad + iw, y + h / 2 + s * 0.36, rotulo, { s, f: "Baloo", c: est.tc, w: 700 });
  return [g, w];
}
function botaoIcone(cx, cy, ic, o = {}) {
  const { tipo = "sec", r = 22 } = o;
  const est = {
    acao: [C.lima, C.lima, C.pet], sec: ["none", "rgba(246,243,250,.45)", C.luar],
    ter: ["rgba(246,243,250,.09)", "none", C.luar], lima: ["none", C.lima, C.lima],
  }[tipo];
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${est[0]}" stroke="${est[1]}" stroke-width="2.2"/>` + icone(ic, cx - r * 0.5, cy - r * 0.5, r, est[2], 2.4);
}
function segmento(x, y, itens, ativo, o = {}) {
  const { h = 36, s = 14 } = o;
  let cx = x + 4, g = "";
  const ws = itens.map((i) => Math.round(medir(i.r, s) + (i.ic ? 30 : 0) + 24));
  const W = ws.reduce((a, b) => a + b, 0) + 8;
  g += `<rect x="${x}" y="${y}" width="${W}" height="${h}" rx="${h / 2}" fill="rgba(246,243,250,.08)" stroke="rgba(246,243,250,.18)"/>`;
  itens.forEach((it, i) => {
    const on = i === ativo;
    if (on) g += `<rect x="${cx}" y="${y + 4}" width="${ws[i]}" height="${h - 8}" rx="${(h - 8) / 2}" fill="${C.aqua}"/>`;
    const tc = on ? C.pet : C.luar;
    if (it.ic) g += icone(it.ic, cx + 10, y + h / 2 - 9, 18, tc, 2.4);
    g += t(cx + 12 + (it.ic ? 24 : 0), y + h / 2 + s * 0.36, it.r, { s, f: "Baloo", c: tc });
    cx += ws[i];
  });
  return [g, W];
}
// Segmento alinhado pela direita (x = borda direita)
function segmentoDir(xd, y, itens, ativo, o = {}) { const W = segmento(0, 0, itens, ativo, o)[1]; return segmento(xd - W, y, itens, ativo, o)[0]; }
function estrelas(x, y, n, total = 3, R = 10, cor = C.aqua) {
  let g = "";
  for (let i = 0; i < total; i++) {
    const cx = x + i * R * 2.4;
    g += `<polygon points="${estrelaPts(cx, y, R, R * 0.48)}" fill="${i < n ? cor : "none"}" stroke="${i < n ? OL : C.lavanda}" stroke-width="${i < n ? 2 : 1.8}" stroke-linejoin="round" opacity="${i < n ? 1 : 0.7}"/>`;
  }
  return g;
}
function balao(x, y, w, linhas, o = {}) {
  const { ponta = "esq", s = 14, nome = null } = o;
  const lh = s * 1.35, h = linhas.length * lh + 22 + (nome ? 22 : 0);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${C.luar}" stroke="${OL}" stroke-width="3"/>`;
  const px = ponta === "esq" ? x + 26 : x + w - 26;
  g += `<path d="M${px - 10} ${y + h - 1.5} L${px + (ponta === "esq" ? -16 : 16)} ${y + h + 16} L${px + 10} ${y + h - 1.5}" fill="${C.luar}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`;
  g += `<rect x="${px - 12}" y="${y + h - 5}" width="24" height="5" fill="${C.luar}"/>`;
  let ty = y + 14 + s;
  if (nome) { g += t(x + 14, ty - 2, nome, { s: 12, c: C.violeta, f: "Baloo" }); ty += 22; }
  linhas.forEach((l, i) => (g += t(x + 14, ty + i * lh, l, { s, c: C.tinta, w: 700 })));
  return g;
}

// ---------- Blocos no visual do Scratch 3 ----------
const BC = {
  mov: ["#4c97ff", "#3373cc"], ctl: ["#ffab19", "#cf8b17"], evt: ["#ffbf00", "#cc9900"],
  sen: ["#5cb1d6", "#2e8eb8"], op: ["#59c059", "#389438"], som: ["#cf63cf", "#bd42bd"],
  var: ["#ff8c1a", "#db6e00"], fun: ["#ff6680", "#ff3355"],
};
const N0 = 14; // onde começa o encaixe
function _topo(x, y, w) { return `M${x} ${y + 4} Q${x} ${y} ${x + 4} ${y} H${x + N0} l6 6 h14 l6 -6 H${x + w - 4} Q${x + w} ${y} ${x + w} ${y + 4}`; }
function _base(x, y, w) { return `H${x + N0 + 26} l-6 6 h-14 l-6 -6 H${x + 4} Q${x} ${y} ${x} ${y - 4}`; }
function rotuloBloco(x, y, partes, cor) {
  // partes: textos e {n: valor} (campo oval) ou {b: svg} (condição)
  let g = "", cx = x;
  for (const p of partes) {
    if (typeof p === "string") { g += t(cx, y + 5, p, { s: 14, c: "#fff" }); cx += medir(p, 14) + 6; }
    else if (p.n !== undefined) {
      const w = Math.max(28, medir(String(p.n), 14) + 16);
      g += `<rect x="${cx}" y="${y - 12}" width="${w}" height="24" rx="12" fill="#fff" stroke="${cor}" stroke-width="1"/>` + t(cx + w / 2, y + 5, String(p.n), { s: 14, c: "#575e75", a: "middle" });
      cx += w + 6;
    } else if (p.cond) {
      const w = medir(p.cond, 13) + 30;
      g += `<path d="M${cx + 12} ${y - 13} H${cx + w - 12} L${cx + w} ${y} L${cx + w - 12} ${y + 13} H${cx + 12} L${cx} ${y}Z" fill="${BC.sen[0]}" stroke="${BC.sen[1]}" stroke-width="1.5"/>` + t(cx + 15, y + 5, p.cond, { s: 13, c: "#fff" });
      cx += w + 6;
    }
  }
  return g;
}
function bloco(x, y, w, partes, cat = "mov", o = {}) {
  const [f, s] = BC[cat];
  const h = 40;
  const brilho = o.ativo ? `<path d="${_topo(x, y, w)} V${y + h - 4} Q${x + w} ${y + h} ${x + w - 4} ${y + h} ${_base(x, y + h, w)} Z" fill="none" stroke="${C.aqua}" stroke-width="7" opacity=".9"/>` : "";
  return brilho + `<path d="${_topo(x, y, w)} V${y + h - 4} Q${x + w} ${y + h} ${x + w - 4} ${y + h} ${_base(x, y + h, w)} Z" fill="${f}" stroke="${s}" stroke-width="1.5"/>` + rotuloBloco(x + 12, y + h / 2, partes, s);
}
function chapeu(x, y, w, partes, cat = "evt") {
  const [f, s] = BC[cat];
  return `<path d="M${x} ${y + 22} C${x + 22} ${y} ${x + 62} ${y} ${x + 84} ${y + 16} H${x + w - 4} Q${x + w} ${y + 16} ${x + w} ${y + 20} V${y + 52} Q${x + w} ${y + 56} ${x + w - 4} ${y + 56} ${_base(x, y + 56, w)} Z" fill="${f}" stroke="${s}" stroke-width="1.5"/>` + rotuloBloco(x + 12, y + 37, partes, s);
}
// Bloco em C (repita, se): ih = altura do vão interno
function blocoC(x, y, w, partes, ih, cat = "ctl") {
  const [f, s] = BC[cat];
  const xi = x + 16, yb = y + 40 + ih;
  const d = `${_topo(x, y, w)} V${y + 36} Q${x + w} ${y + 40} ${x + w - 4} ${y + 40} H${xi + N0 + 26} l-6 6 h-14 l-6 -6 H${xi + 4} Q${xi} ${y + 40} ${xi} ${y + 44} V${yb - 4} Q${xi} ${yb} ${xi + 4} ${yb} H${xi + N0} l6 6 h14 l6 -6 H${x + w - 4} Q${x + w} ${yb} ${x + w} ${yb + 4} V${yb + 20} Q${x + w} ${yb + 24} ${x + w - 4} ${yb + 24} ${_base(x, yb + 24, w)} Z`;
  return `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="1.5"/>` + rotuloBloco(x + 12, y + 20, partes, s);
}
// Fundo da área de blocos com a grade de pontinhos
function areaBlocos(x, y, w, h) {
  const id = uid("grade");
  return `<defs><pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse" x="${x}" y="${y}"><circle cx="2" cy="2" r="1.2" fill="rgba(246,243,250,.12)"/></pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0f2330"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
}
// Programa do Labirinto (fase 6) em blocos, a partir de (x, y)
function programaLabirinto(x, y, k = 1, ativo = 2) {
  let g = `<g transform="translate(${x} ${y}) scale(${k})">`;
  g += chapeu(0, 0, 150, ["quando", "início"]);
  g += blocoC(0, 56, 236, ["repita até", { cond: "chegou?" }], 40 + 104);
  g += bloco(16, 96, 92, ["andar"], "mov", { ativo: ativo === 2 });
  g += blocoC(16, 136, 250, ["se", { cond: "caminho à esquerda?" }, "então"], 40);
  g += bloco(32, 176, 160, ["virar à esquerda"], "mov", { ativo: ativo === 4 });
  return g + "</g>";
}
const CODIGO_LABIRINTO = [
  [["k", "quando "], ["e", "inicio "], ["k", "faca"]],
  [["", "    "], ["k", "repita ate "], ["f", "chegou"], ["", "()"]],
  [["", "        "], ["f", "andar"], ["", "()"]],
  [["", "        "], ["k", "se "], ["f", "caminho_a_esquerda"], ["", "() "], ["k", "entao"]],
  [["", "            "], ["f", "virar_esquerda"], ["", "()"]],
  [["", "        "], ["k", "fim"]],
  [["", "    "], ["k", "fim"]],
  [["k", "fim"]],
];
function painelCodigo(x, y, w, h, linhas, o = {}) {
  const { s = 14, ativa = 2 } = o;
  const cores = { k: C.lavanda, f: C.aqua, e: C.coral, n: C.coral, "": C.luar, c: "#7f97a6" };
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0a1820"/>`;
  const lh = s * 1.7;
  linhas.forEach((ln, i) => {
    const yy = y + 18 + i * lh + s;
    if (i === ativa) g += `<rect x="${x}" y="${yy - s - 3}" width="${w}" height="${lh}" fill="rgba(79,214,208,.14)"/><rect x="${x}" y="${yy - s - 3}" width="3" height="${lh}" fill="${C.aqua}"/>`;
    g += t(x + 30, yy, String(i + 1), { s: s - 2, c: "#4b6575", f: "mono", a: "end", w: 400 });
    let cx = x + 42;
    for (const [k, txt] of ln) { g += t(cx, yy, txt, { s, c: cores[k], f: "mono", w: k === "k" ? 700 : 500, extra: 'xml:space="preserve"' }); cx += txt.length * s * 0.6; }
  });
  return g;
}

// ---------- Molduras ----------
// Cada moldura devolve um <svg> completo; o conteúdo é desenhado em coordenadas da tela.
function moldura(tipo, conteudo) {
  const id = uid("tela");
  if (tipo === "cel" || tipo === "deitado") {
    const [W, H] = tipo === "cel" ? [360, 740] : [740, 360];
    return `<svg viewBox="0 0 ${W + 24} ${H + 24}" xmlns="http://www.w3.org/2000/svg" class="desenho"><defs><clipPath id="${id}"><rect x="12" y="12" width="${W}" height="${H}" rx="32"/></clipPath></defs>
<rect x="1" y="1" width="${W + 22}" height="${H + 22}" rx="44" fill="#05090d" stroke="#2c3d4a" stroke-width="2"/>
<g clip-path="url(#${id})"><g transform="translate(12 12)"><rect width="${W}" height="${H}" fill="${C.pet}"/>${conteudo}</g></g></svg>`;
  }
  if (tipo === "pc") {
    const W = 1280, H = 760;
    return `<svg viewBox="0 0 ${W} ${H + 40}" xmlns="http://www.w3.org/2000/svg" class="desenho"><defs><clipPath id="${id}"><rect x="0" y="40" width="${W}" height="${H}"/></clipPath></defs>
<rect x="0" y="0" width="${W}" height="${H + 40}" rx="14" fill="#05090d" stroke="#2c3d4a" stroke-width="2"/>
<circle cx="22" cy="20" r="6" fill="#3a4b58"/><circle cx="42" cy="20" r="6" fill="#3a4b58"/><circle cx="62" cy="20" r="6" fill="#3a4b58"/>
<rect x="420" y="8" width="440" height="24" rx="12" fill="#121e26"/>${t(640, 25, "gaburadigital.github.io/pseudo/jogos", { s: 13, c: "#8ba3b3", a: "middle", w: 600 })}
<g clip-path="url(#${id})"><g transform="translate(0 40)"><rect width="${W}" height="${H}" fill="${C.pet}"/>${conteudo}</g></g></svg>`;
  }
  if (tipo === "a4") {
    return `<svg viewBox="0 0 615 862" xmlns="http://www.w3.org/2000/svg" class="desenho"><rect x="14" y="14" width="595" height="842" fill="#000" opacity=".35"/><g transform="translate(10 10)">${conteudo}</g></svg>`;
  }
  // "livre": conteúdo com viewBox próprio
  const [vw, vh, inner] = conteudo;
  return `<svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" class="desenho">${inner}</svg>`;
}

// Fundo de estrelas poligonais (algumas cheias, outras só contorno), sem brilho borrado
function fundoEstrelas(w, h, n = 40, semente = 7) {
  let s = semente;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let g = "";
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, R = 2 + r() * 5, cheia = r() > 0.5;
    const cor = [C.luar, C.lavanda, C.aqua][Math.floor(r() * 3)];
    g += `<polygon points="${estrelaPts(x, y, R, R * 0.45, r() > 0.6 ? 4 : 5, r() * 90)}" fill="${cheia ? cor : "none"}" stroke="${cor}" stroke-width="1" opacity="${0.25 + r() * 0.45}"/>`;
  }
  return g;
}

// personagens.js — personagens do Gaburaverso em SVG, estilo A (contorno grosso, visual de adesivo).
// Cada função recebe a reação (normal, feliz, tonto, ideia, comemorando) e devolve o desenho
// num quadro de 200 × 200. Reações = olhos + boca + emote (recortes geométricos com contorno).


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
let GABURA_GORDURA = 2; // 0 = magro (rodada 2); 1 = gordinho; 2 = bem gordinho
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
let PAPI_ORELHA = -30; // giro das orelhas (negativo = abertas para fora; a rodada 4 usava 14)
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
  if (metal) return `<path d="M${x + lado * 2} 58 L${x + lado * 12} 32" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><circle cx="${x + lado * 13}" cy="30" r="5.5" fill="${C.coral}" stroke="${OL}" stroke-width="3" class="pulsa"/>
<g transform="rotate(${PAPI_ORELHA * lado} ${x} 60)"><ellipse cx="${x}" cy="88" rx="15" ry="30" fill="${PAPI.metal}" stroke="${OL}" stroke-width="${SW}"/>
<path d="M${x - 14} 80 Q${x} 86 ${x + 14} 80 M${x - 13} 100 Q${x} 106 ${x + 13} 100" fill="none" stroke="${PAPI.metalEsc}" stroke-width="3" stroke-linecap="round"/>
<circle cx="${x}" cy="64" r="5" fill="${PAPI.metalEsc}" stroke="${OL}" stroke-width="2.6"/></g>`;
  return `<g transform="rotate(${PAPI_ORELHA * lado} ${x} 60)"><path d="${felpudo(x, 88, 15, 30, 9, 0.18, 90)}" fill="${PAPI.peloEsc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/></g>`;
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

// arena.js — proposta visual do Jogo 6 (Arena dos robôs): arenas, adversários, Mk II e ajuda de ângulos.

// Robô mini monitor (estilo A aprovado) com rosto em pixel e acessório opcional.
const ROSTOS_ROBO = {
  normal: (c) => `<rect x="74" y="86" width="12" height="16" fill="${c}"/><rect x="114" y="86" width="12" height="16" fill="${c}"/><rect x="86" y="110" width="28" height="4" fill="${c}"/>`,
  tedio: (c) => `<rect x="70" y="94" width="20" height="5" fill="${c}"/><rect x="110" y="94" width="20" height="5" fill="${c}"/><rect x="90" y="110" width="20" height="4" fill="${c}"/>`,
  tonto: (c) => `<path d="M72 86 l14 16 M86 86 l-14 16 M114 86 l14 16 M128 86 l-14 16" stroke="${c}" stroke-width="4"/><rect x="86" y="110" width="28" height="4" fill="${c}"/>`,
  bravo: (c) => `<polygon points="72,84 88,92 88,102 72,102" fill="${c}"/><polygon points="128,84 112,92 112,102 128,102" fill="${c}"/><rect x="84" y="110" width="32" height="4" fill="${c}"/><rect x="84" y="106" width="4" height="4" fill="${c}"/><rect x="112" y="106" width="4" height="4" fill="${c}"/>`,
  feliz: (c) => `<path d="M72 100 l7 -10 l7 10 M114 100 l7 -10 l7 10" fill="none" stroke="${c}" stroke-width="4"/><path d="M84 108 h32 l-4 6 h-24 z" fill="${c}"/>`,
  rapido: (c) => `<rect x="70" y="90" width="18" height="10" fill="${c}"/><rect x="112" y="90" width="18" height="10" fill="${c}"/><path d="M86 108 h28 l-4 6 h-20 z" fill="${c}"/>`,
};
function roboMon(cor, rosto = "normal", acess = "", corRosto = C.lima) {
  const rodas = acess === "tanque" ? `<rect x="36" y="152" width="128" height="30" rx="15" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>${[56, 80, 104, 128].map((x) => `<circle cx="${x + 8}" cy="167" r="7" fill="#9aa3b5" stroke="${OL}" stroke-width="2.6"/>`).join("")}`
    : acess === "piao" ? `<polygon points="70,150 130,150 100,190" fill="#9aa3b5" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M40 176 q-14 -8 -6 -22 M160 176 q14 -8 6 -22" fill="none" stroke="${C.lavanda}" stroke-width="3" stroke-linecap="round"/>`
    : acess === "corredor" ? `<circle cx="60" cy="168" r="17" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><circle cx="60" cy="168" r="6" fill="#9aa3b5"/><circle cx="140" cy="172" r="11" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><path d="M8 80 h22 M4 100 h26 M10 120 h20" stroke="${C.lavanda}" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="66" cy="170" r="13" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/><circle cx="134" cy="170" r="13" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>`;
  let topo = `<rect x="88" y="46" width="62" height="14" rx="5" fill="#c9ced8" stroke="${OL}" stroke-width="4"/>`;
  if (acess === "tanque") topo = `<rect x="82" y="38" width="86" height="20" rx="6" fill="#7d8798" stroke="${OL}" stroke-width="4"/><rect x="150" y="42" width="30" height="12" rx="4" fill="#c9ced8" stroke="${OL}" stroke-width="3"/>`;
  if (acess === "piao") topo = `<path d="M100 58 V36" stroke="${OL}" stroke-width="5"/><ellipse cx="100" cy="32" rx="42" ry="7" fill="${C.lavanda}" stroke="${OL}" stroke-width="3.4" class="gira-h"/>`;
  if (acess === "corredor") topo = `<path d="M40 52 h50 l-6 10 h-38z" fill="${C.luar}" stroke="${OL}" stroke-width="3.4" stroke-linejoin="round"/><path d="M50 62 v-4 M80 62 v-4" stroke="${OL}" stroke-width="3"/><rect x="104" y="46" width="52" height="12" rx="5" fill="#c9ced8" stroke="${OL}" stroke-width="3.4"/>`;
  if (acess === "alvo") topo = `<path d="M150 58 V20" stroke="${OL}" stroke-width="4"/><circle cx="150" cy="20" r="16" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="150" cy="20" r="10" fill="${C.coral}"/><circle cx="150" cy="20" r="4" fill="#fff"/>`;
  const lado = acess === "tanque" ? `<rect x="34" y="74" width="16" height="64" rx="5" fill="#7d8798" stroke="${OL}" stroke-width="3.4"/><rect x="150" y="74" width="16" height="64" rx="5" fill="#7d8798" stroke="${OL}" stroke-width="3.4"/>` : "";
  const faixa = acess === "corredor" ? `<path d="M46 140 H154" stroke="${C.luar}" stroke-width="6"/>` : "";
  return sombra(100, 186, 54) + rodas + topo + `<rect x="46" y="58" width="108" height="98" rx="20" fill="${cor}" stroke="${OL}" stroke-width="${SW}"/>${lado}
<rect x="58" y="70" width="84" height="54" rx="10" fill="#0b1430" stroke="${OL}" stroke-width="3"/>${(ROSTOS_ROBO[rosto] || ROSTOS_ROBO.normal)(corRosto)}
<rect x="58" y="132" width="84" height="12" rx="4" fill="${tom(cor, -0.3)}"/>${faixa}`;
}
const ADVERSARIOS = [
  { id: "alvo", nome: "Alvo", cor: "#c9ced8", rosto: "tedio", jeito: "Fica parado. Só serve de treino." },
  { id: "piao", nome: "Pião", cor: C.violeta, rosto: "tonto", jeito: "Gira e atira para todo lado." },
  { id: "corredor", nome: "Corredor", cor: "#ffd23f", rosto: "rapido", jeito: "Anda colado nas paredes." },
  { id: "tanque", nome: "Tanque", cor: "#5f8f4e", rosto: "bravo", jeito: "Lento, mas aguenta muito." },
];
const robo = (a, estilo) => estilo === "A" ? roboMon(a.cor, a.rosto, a.id) : roboMon(a.cor, a.rosto, "");

// MetalgabuTRON Mk II: o corpo original recolorido + peças novas, rosto vermelho.
function mk2Base(ex = "bravo", azul = "#1d1f2a", creme = "#d9a441") {
  return metalgabutron(ex).replaceAll("#23315e", azul).replaceAll("#efe6cf", creme).replaceAll("#0e3b23", "#3b0e16").replaceAll(C.lima, C.coral).replace(">GBTRN<", ">MK II<");
}
function mk2(op, ex = "bravo") {
  if (op === "A") { // blindado com dois canhões nos ombros
    return mk2Base(ex) + `<rect x="18" y="58" width="36" height="16" rx="6" fill="#3a3f4f" stroke="${OL}" stroke-width="3.6"/><rect x="2" y="61" width="20" height="10" rx="3" fill="#c9ced8" stroke="${OL}" stroke-width="3"/>
<rect x="146" y="58" width="36" height="16" rx="6" fill="#3a3f4f" stroke="${OL}" stroke-width="3.6"/><rect x="178" y="61" width="20" height="10" rx="3" fill="#c9ced8" stroke="${OL}" stroke-width="3"/>
<path d="M36 52 l10 -12 M164 52 l-10 -12" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (op === "B") { // de esteira, mais largo
    const base = mk2Base(ex).replace(/<circle cx="72" cy="176"[^>]*\/><circle cx="72" cy="176"[^>]*\/>/, "").replace(/<circle cx="128" cy="176"[^>]*\/><circle cx="128" cy="176"[^>]*\/>/, "");
    return `<rect x="22" y="160" width="156" height="30" rx="15" fill="#3a3f4f" stroke="${OL}" stroke-width="4"/>${[44, 72, 100, 128, 156].map((x) => `<circle cx="${x}" cy="175" r="8" fill="#9aa3b5" stroke="${OL}" stroke-width="2.6"/>`).join("")}` + base;
  }
  // C: voador, com propulsores e redoma
  const base = mk2Base(ex).replace(/<circle cx="72" cy="176"[^>]*\/><circle cx="72" cy="176"[^>]*\/>/, "").replace(/<circle cx="128" cy="176"[^>]*\/><circle cx="128" cy="176"[^>]*\/>/, "").replace(/<rect x="66" y="148"[^>]*\/><rect x="122" y="148"[^>]*\/>/, "");
  return `<polygon points="64,150 80,150 76,166 68,166" fill="#3a3f4f" stroke="${OL}" stroke-width="3"/><polygon points="120,150 136,150 132,166 124,166" fill="#3a3f4f" stroke="${OL}" stroke-width="3"/>
<polygon points="66,168 78,168 72,190" fill="${C.coral}" class="pulsa"/><polygon points="122,168 134,168 128,190" fill="${C.coral}" class="pulsa"/>` + base +
    `<path d="M40 60 Q100 -6 160 60" fill="${C.aqua}" fill-opacity=".18" stroke="${C.aqua}" stroke-width="3"/>`;
}

// Arenas
function arenaChao(estilo, L, x0, y0) {
  let g = "";
  if (estilo === "A") {
    g += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" rx="8" fill="#10283a" stroke="${C.luar}" stroke-opacity=".5" stroke-width="2.5"/>`;
    for (let i = 1; i < 10; i++) g += `<path d="M${x0 + (L * i) / 10} ${y0} V${y0 + L} M${x0} ${y0 + (L * i) / 10} H${x0 + L}" stroke="rgba(246,243,250,.06)"/>`;
    g += `<circle cx="${x0 + L / 2}" cy="${y0 + L / 2}" r="${L * 0.12}" fill="none" stroke="rgba(246,243,250,.12)" stroke-width="2"/>`;
  } else if (estilo === "B") {
    g += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" rx="4" fill="#0b2030"/>`;
    const r = L / 16;
    for (let row = 0; row < 18; row++) for (let col = 0; col < 12; col++) {
      const cx = x0 + col * r * 1.5 * 1.0 + r * 0.5, cy = y0 + row * r * 0.87 + (col % 2 ? r * 0.43 : 0);
      if (cx > x0 + L - 2 || cy > y0 + L - 2) continue;
      g += `<polygon points="${[0, 1, 2, 3, 4, 5].map((k) => `${f1(cx + Math.cos((k * Math.PI) / 3) * r * 0.48)},${f1(cy + Math.sin((k * Math.PI) / 3) * r * 0.48)}`).join(" ")}" fill="none" stroke="${C.aqua}" stroke-opacity=".12"/>`;
    }
    g += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" rx="4" fill="none" stroke="${C.aqua}" stroke-width="3"/>`;
    for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x0 + L, y0, -1, 1], [x0, y0 + L, 1, -1], [x0 + L, y0 + L, -1, -1]]) g += `<path d="M${cx} ${cy + sy * 26} V${cy} H${cx + sx * 26}" fill="none" stroke="${C.lima}" stroke-width="5"/>`;
  } else {
    g += `<rect x="${x0 - 14}" y="${y0 - 14}" width="${L + 28}" height="${L + 28}" rx="12" fill="#1a2f3f"/>`;
    for (let i = 0; i < 26; i++) {
      const k = i / 26, lado = Math.floor(k * 4), p = (k * 4) % 1;
      const [cx, cy] = lado === 0 ? [x0 + p * L, y0 - 7] : lado === 1 ? [x0 + L + 7, y0 + p * L] : lado === 2 ? [x0 + L - p * L, y0 + L + 7] : [x0 - 7, y0 + L - p * L];
      g += `<rect x="${f1(cx - 5)}" y="${f1(cy - 4)}" width="10" height="8" rx="2" fill="${[C.coral, C.aqua, "#ffd23f", C.lavanda][i % 4]}" stroke="${OL}" stroke-width="1.4"/>`;
    }
    g += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" rx="6" fill="#123044" stroke="${C.luar}" stroke-opacity=".6" stroke-width="2.5"/>`;
    g += `<path d="M${x0 + L / 2} ${y0} V${y0 + L}" stroke="rgba(246,243,250,.1)" stroke-width="2" stroke-dasharray="6 6"/>`;
  }
  return g;
}
const caixa = (x, y, s) => `<g><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="4" fill="#8a5a3c" stroke="${OL}" stroke-width="3"/><path d="M${x - s / 2} ${y - s / 2} L${x + s / 2} ${y + s / 2} M${x + s / 2} ${y - s / 2} L${x - s / 2} ${y + s / 2}" stroke="#5e3b25" stroke-width="3"/></g>`;
const bateria = (x, y, s) => `<g class="pulsa"><rect x="${x - s * 0.3}" y="${y - s / 2}" width="${s * 0.6}" height="${s}" rx="4" fill="${C.lima}" stroke="${OL}" stroke-width="3"/><rect x="${x - s * 0.14}" y="${y - s / 2 - 5}" width="${s * 0.28}" height="6" rx="2" fill="${OL}"/><path d="M${x + 2} ${y - s * 0.3} l-7 ${s * 0.32} h8 l-6 ${s * 0.3}" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/></g>`;
const iconeAngulo = (x, y) => `<g><circle cx="${x}" cy="${y}" r="17" fill="${C.pet}" stroke="${C.aqua}" stroke-width="2.5"/><path d="M${x - 9} ${y + 8} H${x + 10} M${x - 9} ${y + 8} L${x + 6} ${y - 9}" stroke="${C.aqua}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x + 2} ${y + 8} A11 11 0 0 0 ${x - 2} ${y + 1}" fill="none" stroke="${C.aqua}" stroke-width="2"/></g>`;

function arenaCena(w, h, o = {}) {
  const { estilo = "A", itens = "AB", ajuda = "", advs = ["corredor"], estiloRobo = "A", mk = "" } = o;
  let g = `<rect width="${w}" height="${h}" rx="14" fill="#0f2230"/>`;
  const L = Math.min(w, h) - 52, x0 = (w - L) / 2, y0 = 42;
  g += arenaChao(estilo, L, x0, y0);
  if (itens.includes("A")) g += caixa(x0 + L * 0.5, y0 + L * 0.48, L * 0.09) + caixa(x0 + L * 0.2, y0 + L * 0.25, L * 0.07) + caixa(x0 + L * 0.78, y0 + L * 0.76, L * 0.07);
  if (itens.includes("B")) g += bateria(x0 + L * 0.82, y0 + L * 0.2, L * 0.07);
  const ax = x0 + L * 0.26, ay = y0 + L * 0.72, bx = x0 + L * 0.72, by = y0 + L * 0.32;
  const ang = Math.atan2(by - ay, bx - ax), d = L * 0.8, ab = 0.16;
  g += `<polygon points="${ax},${ay} ${f1(ax + Math.cos(ang - ab) * d)},${f1(ay + Math.sin(ang - ab) * d)} ${f1(ax + Math.cos(ang + ab) * d)},${f1(ay + Math.sin(ang + ab) * d)}" fill="${C.aqua}" opacity=".12" stroke="${C.aqua}" stroke-opacity=".45"/>`;
  g += `<path d="M${f1(ax + Math.cos(ang) * L * 0.14)} ${f1(ay + Math.sin(ang) * L * 0.14)} L${f1(ax + Math.cos(ang) * L * 0.3)} ${f1(ay + Math.sin(ang) * L * 0.3)}" stroke="${C.coral}" stroke-width="3" stroke-dasharray="3 5"/><circle cx="${f1(ax + Math.cos(ang) * L * 0.34)}" cy="${f1(ay + Math.sin(ang) * L * 0.34)}" r="5" fill="${C.coral}" stroke="${OL}" stroke-width="2"/>`;
  const tam = L * 0.2;
  // ajuda de ângulos
  if (ajuda === "A") {
    const r = L * 0.2;
    g += `<circle cx="${ax}" cy="${ay}" r="${r}" fill="none" stroke="${C.lavanda}" stroke-width="2" stroke-dasharray="4 4"/>`;
    for (let a = 0; a < 360; a += 45) {
      const rad = (-a * Math.PI) / 180, x1 = ax + Math.cos(rad) * r, y1 = ay + Math.sin(rad) * r;
      g += `<path d="M${f1(ax + Math.cos(rad) * (r - 6))} ${f1(ay + Math.sin(rad) * (r - 6))} L${f1(x1)} ${f1(y1)}" stroke="${C.lavanda}" stroke-width="2.4"/>`;
      if (a % 90 === 0) g += `<rect x="${f1(ax + Math.cos(rad) * (r + 16) - 16)}" y="${f1(ay + Math.sin(rad) * (r + 16) - 10)}" width="32" height="18" rx="9" fill="${C.pet}" stroke="${C.lavanda}" stroke-width="1.6"/>` + t(ax + Math.cos(rad) * (r + 16), ay + Math.sin(rad) * (r + 16) + 4, `${a}°`, { s: 11, w: 800, c: C.lavanda, a: "middle" });
    }
    const a1 = -Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
    g += `<path d="M${ax + r * 0.55} ${ay} A${r * 0.55} ${r * 0.55} 0 0 0 ${f1(ax + Math.cos(ang) * r * 0.55)} ${f1(ay + Math.sin(ang) * r * 0.55)}" fill="none" stroke="${C.aqua}" stroke-width="3"/>` + t(ax + r * 0.72, ay - r * 0.16, `${Math.round(a1)}°`, { s: 12, w: 800, c: C.aqua });
  } else if (ajuda === "B") {
    const cx = x0 + L / 2, cy = y0 + L / 2;
    for (const [a, x, y] of [[0, x0 + L - 22, cy], [90, cx, y0 + 18], [180, x0 + 22, cy], [270, cx, y0 + L - 14]]) g += `<rect x="${x - 22}" y="${y - 12}" width="44" height="22" rx="11" fill="${C.pet}" stroke="${C.lavanda}" stroke-width="2"/>` + t(x, y + 4, `${a}°`, { s: 12, w: 800, c: C.lavanda, a: "middle" });
    g += `<path d="M${cx} ${cy} m-26 0 h52 m-26 -26 v52" stroke="${C.lavanda}" stroke-opacity=".5" stroke-width="2"/>`;
    for (const [a, dx, dy] of [[45, 1, -1], [135, -1, -1], [225, -1, 1], [315, 1, 1]]) g += t(cx + dx * 40, cy + dy * 34 + 4, `${a}°`, { s: 10, w: 700, c: C.lavanda, a: "middle", op: 0.75 });
  }
  g += roboEm((c) => roboMon(c, "normal", ""), C.aqua, ax, ay, tam);
  const adv = ADVERSARIOS.find((a) => a.id === advs[0]);
  if (mk) g += `<g transform="translate(${f1(bx - tam * 0.65)} ${f1(by - tam * 0.65)}) scale(${f1(tam * 1.3 / 200 * 1000) / 1000})">${mk2(mk)}</g>`;
  else if (adv) g += roboEm(() => robo(adv, estiloRobo), adv.cor, bx, by, tam);
  // barras de energia e tempo
  const barra = (x, y, nome, cor, v) => `<rect x="${x}" y="${y}" width="96" height="8" rx="4" fill="rgba(246,243,250,.12)"/><rect x="${x}" y="${y}" width="${96 * v}" height="8" rx="4" fill="${cor}"/>` + t(x, y - 5, nome, { s: 11, c: cor, w: 800 });
  // placar no alto, à esquerda (o canto direito fica para o botão de tela cheia)
  g += `<rect x="6" y="4" width="290" height="30" rx="10" fill="${C.pet}" opacity=".85"/>`;
  g += barra(14, 24, "Você", C.aqua, 0.8) + barra(120, 24, mk ? "Mk II" : adv?.nome ?? "", mk ? C.coral : adv?.cor ?? C.coral, 0.45);
  g += t(250, 28, "0:42", { s: 15, f: "Baloo", w: 800, c: C.luar, a: "middle" });
  // ícone de ângulos (canto) e cartão C
  g += iconeAngulo(w - 26, h - 26);
  if (ajuda === "C") {
    const cw = 196, ch = 150, cx0 = w - cw - 12, cy0 = h - ch - 52;
    g += `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="14" fill="${C.pet}" stroke="${C.aqua}" stroke-width="2.5"/>` + t(cx0 + 12, cy0 + 22, "Direções", { s: 14, f: "Baloo", w: 800, c: C.aqua });
    const ox = cx0 + 58, oy = cy0 + 86, r = 40;
    g += `<circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="${C.lavanda}" stroke-width="2"/>`;
    for (const a of [0, 90, 180, 270]) { const rad = (-a * Math.PI) / 180; g += `<path d="M${ox} ${oy} L${f1(ox + Math.cos(rad) * r)} ${f1(oy + Math.sin(rad) * r)}" stroke="${C.lavanda}" stroke-width="2.4"/>`; }
    g += t(ox + r + 4, oy + 4, "0", { s: 11, w: 800, c: C.luar }) + t(ox, oy - r - 4, "90", { s: 11, w: 800, c: C.luar, a: "middle" }) + t(ox - r - 4, oy + 4, "180", { s: 11, w: 800, c: C.luar, a: "end" }) + t(ox, oy + r + 13, "270", { s: 11, w: 800, c: C.luar, a: "middle" });
    g += t(cx0 + 116, cy0 + 62, "0 → direita", { s: 10, w: 700, c: C.lavanda }) + t(cx0 + 116, cy0 + 78, "90 → cima", { s: 10, w: 700, c: C.lavanda }) + t(cx0 + 116, cy0 + 94, "180 → esquerda", { s: 10, w: 700, c: C.lavanda }) + t(cx0 + 116, cy0 + 110, "270 → baixo", { s: 10, w: 700, c: C.lavanda });
  }
  return g;
}
const cartaoRobo = (svg, nome, jeito) => `<figure style="margin:0;text-align:center;width:150px"><svg viewBox="0 0 200 200" width="120" height="120">${svg}</svg><figcaption><b>${esc(nome)}</b><br><span class="nota" style="margin:0">${esc(jeito)}</span></figcaption></figure>`;

// Robô do jogador (Aqua) como personagem: crachá, estação e vitória
function roboJogador(ex = "normal") {
  const rosto = ex === "tonto" ? "tonto" : ex === "feliz" || ex === "comemorando" ? "feliz" : "normal";
  return roboMon(C.aqua, rosto, "") + emote(ex, 100, 22, 0.8);
}
PERS.robo = roboJogador;

export { C, OL, uid, esc, f1, t, estrelaPts, poligono, tom, icone, iconeSVG, NOVOS, estrelas, botaoIcone, persSVG, persEm, roboEm, roboA, roboMon, mk2, ADVERSARIOS, PERS, REACOES, fundoEstrelas, MARCA };
