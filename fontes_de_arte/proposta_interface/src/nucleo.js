// nucleo.js — cores, ícones, botões, blocos e molduras usados por todos os desenhos da proposta.
"use strict";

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
