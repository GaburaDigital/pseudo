// site.js — proposta do logo do PSEUDO e do site (entrada, instalação, documentação,
// tecnologias e registro de mudanças). Usa os desenhos básicos de nucleo.js.
"use strict";

let URL_MOLDURA = "gaburadigital.github.io/pseudo/";

// ---------- ícones novos (grade 24, traço 2) ----------
Object.assign(NOVOS, {
  celular: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  controle: '<path d="M7 8h10a5 5 0 0 1 4.6 7l-1 2.3a2.2 2.2 0 0 1-3.6.6L15 16H9l-2 1.9a2.2 2.2 0 0 1-3.6-.6l-1-2.3A5 5 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/><path d="M15.5 11.5h.01M17.5 13.5h.01"/>',
  instalar: '<path d="M12 3v11"/><path d="M7.5 9.5L12 14l4.5-4.5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  seta: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  historico: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
  aluno: '<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c0 1.5 2.5 3 5 3s5-1.5 5-3v-4"/>',
  professor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l2-4M17 20l-2-4"/><path d="M7 9h6M7 12h4"/>',
  tecnico: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  livro: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/>',
});

const escolha = (id, padrao) => estado.escolhas[id] || padrao;

// ======================================================================
// SÍMBOLO DO PSEUDO: a caixa vazia "imaginária" (referência do autor, 01/12/2026)
// ======================================================================
// Cubo isométrico só com as arestas visíveis, tracejadas: uma caixa que ainda não existe de
// verdade, como uma pseudo-linguagem (a tradução de código do Blockly com a sintaxe do Luau).
const C30 = Math.cos(Math.PI / 6);
function verticesCubo(R) {
  const T = [0, -R], RT = [R * C30, -R / 2], RB = [R * C30, R / 2], B = [0, R], LB = [-R * C30, R / 2], LT = [-R * C30, -R / 2], M = [0, 0];
  return { externas: [[T, RT], [RT, RB], [RB, B], [B, LB], [LB, LT], [LT, T]], internas: [[M, LT], [M, RT], [M, B]] };
}
const CORES_LOGO = {
  A: { escuro: [C.aqua, C.aqua], claro: ["#0f7f7a", "#0f7f7a"] },
  B: { escuro: [C.lima, C.lima], claro: ["#2f8a2a", "#2f8a2a"] },
  C: { escuro: [C.aqua, C.lima], claro: ["#0f7f7a", "#2f8a2a"] },
};
const NOMES_LOGO = { A: "PSEUDO", B: "Pseudo", C: "pseudo" };
const nomeLogo = () => NOMES_LOGO[escolha("logo_nome", "A")];

// Uma aresta tracejada que começa e termina com traço cheio no canto (como na referência)
function arestaTraco(A, B, n, cor, sw, anima) {
  // traço visível (com as pontas redondas) = dv; espaço visível = metade do traço, como na referência
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const dv = L / (n + 0.5 * (n - 1)), gv = dv * 0.5;
  const d = Math.max(0.1, dv - sw), gap = gv + sw;
  const c = anima ? ` class="marcha" style="--p:${f1(d + gap)}px"` : "";
  return `<path${c} d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${cor}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-dasharray="${f1(d)} ${f1(gap)}" stroke-dashoffset="${f1(-sw / 2)}" fill="none"/>`;
}
// Cantos marcados (como as alças de uma seleção) e o meio tracejado
function arestaCantos(A, B, cor, sw, anima) {
  const v = [B[0] - A[0], B[1] - A[1]], q = 0.24;
  const P = (k) => [A[0] + v[0] * k, A[1] + v[1] * k];
  const [a1, b1] = [P(q), P(1 - q)];
  return `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(a1[0])} ${f1(a1[1])}M${f1(b1[0])} ${f1(b1[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${cor}" stroke-width="${f1(sw)}" stroke-linecap="round" fill="none"/>` +
    arestaTraco(P(q + 0.12), P(1 - q - 0.12), 2, cor, sw, anima);
}
// Aresta em pontos
function arestaPontos(A, B, n, cor, r, anima) {
  let g = "";
  for (let i = 1; i < n; i++) { const k = i / n; g += `<circle${anima ? ' class="pulsa-pt" style="animation-delay:' + (i * 0.12).toFixed(2) + 's"' : ""} cx="${f1(A[0] + (B[0] - A[0]) * k)}" cy="${f1(A[1] + (B[1] - A[1]) * k)}" r="${f1(r)}" fill="${cor}"/>`; }
  return g;
}
/** Símbolo do PSEUDO centrado em (cx, cy), com altura ~tam. o: { op, cor, claro, anima } */
function simbolo(cx, cy, tam, o = {}) {
  const op = o.op || escolha("logo_simbolo", "A"), corOp = o.cor || escolha("logo_cor", "A");
  const [cExt, cInt] = CORES_LOGO[corOp][o.claro ? "claro" : "escuro"];
  const R = tam * 0.46, { externas, internas } = verticesCubo(R);
  const sw = Math.max(1.4, tam * (tam < 26 ? 0.085 : tam < 56 ? 0.05 : 0.036));
  const n = tam < 26 ? 2 : tam < 56 ? 3 : 4;
  let g = "";
  const cada = (lista, cor) => lista.forEach(([A, B]) => {
    if (op === "B") g += arestaCantos(A, B, cor, sw, o.anima);
    else if (op === "C") g += arestaPontos(A, B, n + 2, cor, sw * 0.75, o.anima);
    else g += arestaTraco(A, B, n, cor, sw, o.anima);
  });
  cada(externas, cExt); cada(internas, cInt);
  if (op === "C") { // os 7 cantos ganham um ponto um pouco maior
    const cantos = [...externas.map((e) => e[0]), [0, 0]];
    cantos.forEach((p, i) => (g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(sw * 1.05)}" fill="${i === 6 ? cInt : cExt}"/>`));
  }
  return `<g transform="translate(${f1(cx)} ${f1(cy)})">${g}</g>`;
}
const simboloSVG = (tam, o = {}) => `<svg viewBox="${-tam / 2} ${-tam / 2} ${tam} ${tam}" width="${tam}" height="${tam}" aria-hidden="true">${simbolo(0, 0, tam, o)}</svg>`;

/** Logo completo: símbolo + nome (+ selo do produto). h = altura do símbolo. */
const PRODUTOS = { editor: [C.lima, "editor"], apps: [C.aqua, "apps"], games: [C.lavanda, "games"], docs: ["#ffd27f", "docs"] };
function logo(x, cy, h, o = {}) {
  const s = h * 0.62, nome = o.nome || nomeLogo();
  let g = simbolo(x + h / 2, cy, h, o) + t(x + h + h * 0.16, cy + s * 0.36, nome, { s, f: "Baloo", w: 800, c: o.claro ? C.tinta : C.luar, extra: 'letter-spacing="0.5"' });
  if (o.produto) {
    const [cor, prod] = PRODUTOS[o.produto];
    const xs = x + h + h * 0.16 + medir(nome, s) * 1.12 + 8, ps = s * 0.5, w = medir(prod, ps) + 20;
    g += `<rect x="${f1(xs)}" y="${f1(cy - ps * 0.85)}" width="${f1(w)}" height="${f1(ps * 1.7)}" rx="${f1(ps * 0.85)}" fill="${cor}"/>` + t(xs + 10, cy + ps * 0.36, prod, { s: ps, f: "Baloo", w: 800, c: C.pet });
  }
  return g;
}
function larguraLogo(h, produto) { const s = h * 0.62; let w = h + h * 0.16 + medir(nomeLogo(), s) * 1.12; if (produto) w += 8 + medir(produto, s * 0.5) + 20; return w; }

// Painel de uma opção: grande no escuro, logo completo, no claro e tamanhos reais
function painelSimbolo(o) {
  const grande = `<svg viewBox="0 0 640 300" class="desenho" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="300" rx="14" fill="${C.pet}"/>${fundoEstrelas(640, 300, 22, 11)}
    ${simbolo(150, 150, 220, { ...o, anima: true })}
    ${logo(300, 110, 70, o)}
    ${logo(300, 196, 46, { ...o, produto: "games" })}
    <rect x="300" y="236" width="300" height="52" rx="12" fill="${C.luar}"/>${logo(312, 262, 36, { ...o, claro: true })}</svg>`;
  const tamanhos = [16, 32, 48, 64].map((s) => `<figure class="tam"><span class="chip">${simboloSVG(s, o)}</span><span class="chip claro">${simboloSVG(s, { ...o, claro: true })}</span><figcaption>${s} px</figcaption></figure>`).join("");
  return `<div class="quadro">${grande}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button></div><div class="tamanhos">${tamanhos}</div>`;
}
function painelNome(nome) {
  const svg = `<svg viewBox="0 0 520 220" class="desenho" xmlns="http://www.w3.org/2000/svg"><rect width="520" height="220" rx="14" fill="${C.pet}"/>
    ${logo(36, 70, 76, { nome })}${logo(36, 168, 46, { nome, produto: "editor" })}</svg>`;
  return `<div class="quadro solto">${svg}</div>`;
}

// ======================================================================
// PEÇAS DO SITE
// ======================================================================
const PORTAS = [
  { id: "editor", nome: "Editor PSEUDO", linha: "Escreva código ou monte blocos.", ic: "codigo", cor: C.lima },
  { id: "apps", nome: "PSEUDO apps", linha: "Crie apps para o celular.", ic: "celular", cor: C.aqua },
  { id: "games", nome: "PSEUDO games", linha: "6 jogos, dos blocos ao código.", ic: "controle", cor: C.lavanda },
  { id: "docs", nome: "Documentação", linha: "Aprenda, ensine e integre.", ic: "livro", cor: "#ffd27f" },
];
const CODIGO_3 = {
  pt: ["repita 3 vezes", '  escreva("Olá!")', "fim"],
  en: ["repeat 3 times", '  print("Hello!")', "end"],
  es: ["repetir 3 veces", '  escribir("¡Hola!")', "fin"],
};
const CHAVES = new Set(["repita", "vezes", "fim", "repeat", "times", "end", "repetir", "veces", "fin", "se", "entao", "local", "para", "faca", "quando"]);
// Uma linha de código colorida (palavras-chave Lima, textos Aqua, números Coral)
function linhaCodigo(x, y, txt, s = 16) {
  const partes = txt.match(/("[^"]*"|\s+|[A-Za-zÀ-ú_]+|\d+|.)/g) || [];
  let g = "", cx = x;
  for (const p of partes) {
    const cor = p.startsWith('"') ? C.aqua : /^\d+$/.test(p) ? C.coral : CHAVES.has(p) ? C.lima : C.luar;
    if (p.trim()) g += t(cx, y, p, { s, f: "mono", w: CHAVES.has(p) ? 700 : 500, c: cor, extra: 'xml:space="preserve"' });
    cx += p.length * s * 0.6;
  }
  return g;
}
function caixaCodigo(x, y, w, linhas, o = {}) {
  const { s = 16, abas = null, ativa = 0, titulo = null } = o;
  const h = (abas || titulo ? 44 : 14) + linhas.length * s * 1.6 + 16;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#081219" stroke="#22404f"/>`;
  if (abas) g += segmento(x + 12, y + 10, abas.map((r) => ({ r })), ativa, { h: 28, s: 12 })[0];
  if (titulo) g += t(x + 16, y + 28, titulo, { s: 13, c: C.lavanda, f: "Baloo" });
  linhas.forEach((l, i) => (g += linhaCodigo(x + 18, y + (abas || titulo ? 44 : 14) + 8 + (i + 0.8) * s * 1.6, l, s)));
  return [g, h];
}
// Blocos estilo Scratch: "repita 3 vezes" (Controle) com "escreva Olá!" (Aparência) dentro
function blocosExemplo(x, y, k = 1) {
  const L = (v) => f1(v * k);
  const lar = 210, ent = 26;
  const ctrl = "#ffab19", apar = "#9966ff";
  const encaixe = (xx, yy) => `l${L(8)} 0 l${L(4)} ${L(4)} h${L(10)} l${L(4)} ${L(-4)}`;
  let g = `<path d="M${x} ${y} h${L(12)} ${encaixe()} H${f1(x + lar * k)} v${L(36)} H${f1(x + ent * k + 36 * k)} l${L(-4)} ${L(4)} h${L(-10)} l${L(-4)} ${L(-4)} h${L(-8)} H${f1(x + ent * k)} v${L(44)} H${f1(x + lar * k * 0.7)} v${L(22)} H${x}z" fill="${ctrl}" stroke="#cf8b17" stroke-width="1.5" stroke-linejoin="round"/>`;
  g += t(x + 12 * k, y + 24 * k, "repita", { s: 14 * k, c: "#fff", f: "Nunito", w: 800 });
  g += `<rect x="${f1(x + 64 * k)}" y="${f1(y + 8 * k)}" width="${L(30)}" height="${L(22)}" rx="${L(11)}" fill="#fff"/>` + t(x + 79 * k, y + 24 * k, "3", { s: 13 * k, c: "#555", a: "middle", w: 700 });
  g += t(x + 102 * k, y + 24 * k, "vezes", { s: 14 * k, c: "#fff", w: 800 });
  const yi = y + 36 * k;
  g += `<rect x="${f1(x + ent * k)}" y="${f1(yi + 2 * k)}" width="${L(170)}" height="${L(38)}" rx="${L(5)}" fill="${apar}" stroke="#774dcb" stroke-width="1.5"/>`;
  g += t(x + ent * k + 12 * k, yi + 26 * k, "escreva", { s: 14 * k, c: "#fff", w: 800 });
  g += `<rect x="${f1(x + ent * k + 78 * k)}" y="${f1(yi + 9 * k)}" width="${L(70)}" height="${L(24)}" rx="${L(12)}" fill="#fff"/>` + t(x + ent * k + 113 * k, yi + 26 * k, "Olá!", { s: 13 * k, c: "#555", a: "middle", w: 700 });
  return g;
}
// Seletor de idioma
const idiomas = (xd, y, ativo = 0, h = 32) => segmentoDir(xd, y, [{ r: "PT" }, { r: "EN" }, { r: "ES" }], ativo, { h, s: 12 });

// Topo do site (PC)
function topoSite(W, ativo = -1, o = {}) {
  let g = `<rect width="${W}" height="68" fill="${C.pet2}"/><path d="M0 68H${W}" stroke="#1e3a4c"/>`;
  g += logo(26, 34, 40, { produto: o.produto });
  let x = 26 + larguraLogo(40, o.produto) + 40;
  if (!o.semLinks) PORTAS.forEach((p, i) => {
    const r = { editor: "Editor", apps: "Apps", games: "Games", docs: "Documentação" }[p.id];
    const w = medir(r, 15) + 26;
    if (i === ativo) g += `<rect x="${x}" y="17" width="${w}" height="34" rx="17" fill="rgba(79,214,208,.16)"/>`;
    g += t(x + 13, 39, r, { s: 15, f: "Baloo", c: i === ativo ? C.aqua : C.luar });
    x += w + 6;
  });
  const [bi, wi] = botao(0, 0, "Instalar", { tipo: "sec", ic: "instalar", h: 38, s: 14 });
  g += idiomas(W - wi - 40, 18, 0) + `<g transform="translate(${W - wi - 24} 15)">${bi}</g>`;
  return g;
}
function topoCel(o = {}) {
  return `<rect width="360" height="60" fill="${C.pet2}"/>` + logo(16, 30, 34, { produto: o.produto }) + idiomas(296, 15, 0, 30) + botaoIcone(328, 30, "menu", { tipo: "ter", r: 18 });
}
function rodapeSite(W, y) {
  return `<path d="M0 ${y}H${W}" stroke="#1e3a4c"/>` + `<image href="${MARCA.fav}" x="26" y="${y + 16}" width="32" height="24"/>` +
    t(66, y + 33, "Gabura Digital · código MIT · marca e personagens reservados · v0.4.0", { s: 13, c: C.lavanda, w: 600 }) +
    t(W - 26, y + 33, "Tecnologias e agradecimentos   ·   Registro de mudanças", { s: 13, c: C.aqua, a: "end", w: 700 });
}

// Cartão de porta (entrada A e C)
function cartaoPorta(x, y, w, h, p, o = {}) {
  const compacto = o.compacto;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${C.pet2}" stroke="${p.cor}" stroke-opacity=".55" stroke-width="2"/>`;
  if (compacto) {
    g += `<circle cx="${x + 34}" cy="${y + h / 2}" r="22" fill="${p.cor}" fill-opacity=".16"/>` + icone(p.ic, x + 22, y + h / 2 - 12, 24, p.cor, 2.2);
    g += t(x + 68, y + h / 2 - 3, p.nome, { s: 18, f: "Baloo", w: 800 }) + t(x + 68, y + h / 2 + 18, p.linha, { s: 13, c: C.lavanda, w: 600 });
    g += icone("seta", x + w - 34, y + h / 2 - 10, 20, p.cor);
    return g;
  }
  g += `<polygon points="${poligono(x + 52, y + 56, 30, 6, 0)}" fill="${p.cor}" fill-opacity=".16" stroke="${p.cor}" stroke-width="2"/>` + icone(p.ic, x + 38, y + 42, 28, p.cor, 2.2);
  g += t(x + 24, y + 124, p.nome, { s: 22, f: "Baloo", w: 800 });
  g += t(x + 24, y + 150, p.linha, { s: 15, c: C.lavanda, w: 600 });
  g += `<g transform="translate(${x + 24} ${y + h - 58})">${botao(0, 0, "Abrir", { tipo: p.id === "editor" ? "acao" : "sec", ic: "seta", h: 38, s: 14 })[0]}</g>`;
  return g;
}
// Portal (entrada B): arco violeta, como as portas da estação dos jogos
function portal(x, y, w, h, p) {
  const r = w / 2;
  let g = `<path d="M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h}z" fill="${C.roxo}" stroke="${C.violeta}" stroke-width="4"/>`;
  g += `<path d="M${x + 14} ${y + h} V${y + r} A${r - 14} ${r - 14} 0 0 1 ${x + w - 14} ${y + r} V${y + h}z" fill="#170f33"/>`;
  for (let i = 0; i < 9; i++) g += `<polygon points="${estrelaPts(x + 26 + ((i * 37) % (w - 50)), y + r - 10 + ((i * 53) % (h - r - 20)), 3, 1.4, 4, i * 20)}" fill="${C.lavanda}" opacity=".5"/>`;
  g += `<circle cx="${x + r}" cy="${y + r + 26}" r="34" fill="${p.cor}" fill-opacity=".18" stroke="${p.cor}" stroke-width="2.5"/>` + icone(p.ic, x + r - 17, y + r + 9, 34, p.cor, 2.2);
  g += t(x + r, y + h + 34, p.nome, { s: 20, f: "Baloo", w: 800, a: "middle" }) + t(x + r, y + h + 56, p.linha, { s: 13, c: C.lavanda, w: 600, a: "middle" });
  return g;
}

// ---------- Entrada ----------
function entradaPC(op) {
  const W = 1280;
  let g = fundoEstrelas(W, 760, 46, 3) + topoSite(W);
  if (op === "A") {
    g += simbolo(640, 178, 150, { anima: true }) + t(640, 316, nomeLogo(), { s: 64, f: "Baloo", w: 800, a: "middle" });
    g += t(640, 352, "Programe na sua língua.", { s: 20, c: C.lavanda, w: 700, a: "middle" });
    PORTAS.forEach((p, i) => (g += cartaoPorta(70 + i * 290, 392, 270, 240, p)));
  } else if (op === "B") {
    g += simbolo(640, 140, 110, { anima: true }) + t(640, 240, nomeLogo(), { s: 52, f: "Baloo", w: 800, a: "middle" });
    g += t(640, 272, "Programe na sua língua.", { s: 18, c: C.lavanda, w: 700, a: "middle" });
    g += `<rect x="0" y="560" width="${W}" height="140" fill="${C.pet2}"/><path d="M0 560H${W}" stroke="${C.violeta}" stroke-opacity=".5"/>`;
    PORTAS.forEach((p, i) => (g += portal(110 + i * 280, 300, 220, 260, p)));
  } else {
    g += simbolo(150, 210, 150, { anima: true }) + t(250, 232, nomeLogo(), { s: 70, f: "Baloo", w: 800 });
    g += t(80, 330, "Programe na sua língua.", { s: 28, f: "Baloo", w: 800 });
    g += t(80, 362, "O mesmo programa em português, inglês ou espanhol,", { s: 17, c: C.lavanda, w: 600 }) + t(80, 386, "em código ou em blocos. E vira Luau de verdade.", { s: 17, c: C.lavanda, w: 600 });
    g += `<g transform="translate(80 412)">${botao(0, 0, "Abrir o editor", { ic: "codigo", h: 48, s: 17 })[0]}</g>`;
    ["pt", "en", "es"].forEach((l, i) => { const [cg] = caixaCodigo(640, 92 + i * 144, 330, CODIGO_3[l], { titulo: { pt: "Português", en: "English", es: "Español" }[l], s: 16 }); g += cg; });
    g += blocosExemplo(1010, 200, 1.05) + t(1010, 330, "em blocos", { s: 14, c: C.lavanda, w: 700 });
    PORTAS.forEach((p, i) => (g += cartaoPorta(70 + i * 290, 560, 270, 84, p, { compacto: true })));
  }
  return g + rodapeSite(W, 704);
}
function entradaCel(op) {
  let g = fundoEstrelas(360, 740, 24, 5) + topoCel();
  if (op === "C") {
    g += simbolo(64, 120, 70) + t(112, 134, nomeLogo(), { s: 40, f: "Baloo", w: 800 }) + t(24, 194, "Programe na sua língua.", { s: 20, f: "Baloo", w: 800 });
    g += caixaCodigo(24, 212, 312, CODIGO_3.pt, { abas: ["PT", "EN", "ES"], s: 15 })[0];
    PORTAS.forEach((p, i) => (g += cartaoPorta(24, 382 + i * 84, 312, 72, p, { compacto: true })));
  } else if (op === "B") {
    g += simbolo(180, 108, 70) + t(180, 178, nomeLogo(), { s: 36, f: "Baloo", w: 800, a: "middle" });
    PORTAS.forEach((p, i) => { const x = 24 + (i % 2) * 166, y = 216 + Math.floor(i / 2) * 250; const r = 73; g += `<path d="M${x} ${y + 180} V${y + r} A${r} ${r} 0 0 1 ${x + 146} ${y + r} V${y + 180}z" fill="${C.roxo}" stroke="${C.violeta}" stroke-width="3"/>` + `<circle cx="${x + 73}" cy="${y + 104}" r="28" fill="${p.cor}" fill-opacity=".18" stroke="${p.cor}" stroke-width="2"/>` + icone(p.ic, x + 59, y + 90, 28, p.cor, 2.2) + t(x + 73, y + 208, p.nome, { s: 16, f: "Baloo", w: 800, a: "middle" }); });
  } else {
    g += simbolo(180, 118, 90) + t(180, 204, nomeLogo(), { s: 40, f: "Baloo", w: 800, a: "middle" }) + t(180, 232, "Programe na sua língua.", { s: 16, c: C.lavanda, w: 700, a: "middle" });
    PORTAS.forEach((p, i) => (g += cartaoPorta(24, 262 + i * 98, 312, 84, p, { compacto: true })));
  }
  return g;
}

// ---------- Instalar ----------
function painelInstalar(x, y, w, titulo, linhas, rotulo, tam) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${150 + linhas.length * 24}" rx="20" fill="${C.pet2}" stroke="${C.aqua}" stroke-width="2"/>`;
  g += icone("instalar", x + 24, y + 22, 28, C.aqua) + t(x + 62, y + 44, titulo, { s: 22, f: "Baloo", w: 800 });
  linhas.forEach((l, i) => (g += t(x + 24, y + 80 + i * 24, l, { s: 15, c: C.lavanda, w: 600 })));
  const yb = y + 92 + linhas.length * 24;
  g += `<g transform="translate(${x + 24} ${yb})">${botao(0, 0, rotulo, { ic: "instalar", h: 42, s: 15 })[0]}</g>`;
  g += `<g transform="translate(${x + 24 + medir(rotulo, 15) + 100} ${yb})">${botao(0, 0, "Agora não", { tipo: "ter", h: 42, s: 15 })[0]}</g>`;
  g += t(x + w - 24, yb + 27, tam, { s: 13, c: C.lavanda, a: "end", w: 700 });
  return g;
}
function instalarPC(op) {
  const W = 1280;
  let g = entradaPC("A") + `<rect x="0" y="68" width="${W}" height="692" fill="#000" opacity=".55"/>`;
  const linhas = ["Guarda o site inteiro neste aparelho: editor, apps, jogos e documentação.", "Depois funciona sem internet. Os seus projetos e o progresso ficam só aqui."];
  if (op === "A") {
    g += `<path d="M${W - 70} 60 l10 -10 l10 10" fill="${C.pet2}" stroke="${C.aqua}" stroke-width="2"/>`;
    g += painelInstalar(W - 620, 64, 596, "Instalar o PSEUDO", linhas, "Instalar como app", "cerca de 8 MB");
  } else {
    g += painelInstalar(340, 230, 600, "Instalar o PSEUDO", linhas, "Instalar como app", "cerca de 8 MB");
  }
  return g;
}
function salvarJogosPC() {
  let g = `<rect width="1280" height="760" fill="${C.pet}"/>` + fundoEstrelas(1280, 760, 30, 4);
  g += `<rect width="1280" height="64" fill="${C.pet2}"/>` + logo(24, 32, 38, { produto: "games" });
  g += `<rect x="0" y="64" width="1280" height="696" fill="#000" opacity=".45"/>`;
  g += painelInstalar(340, 220, 600, "Salvar para jogar sem internet", ["Guarda só os PSEUDO games neste aparelho.", "O progresso continua aqui, mesmo sem internet."], "Salvar os jogos", "cerca de 2,4 MB");
  return g;
}

// ---------- Documentação ----------
const TRILHAS = [
  { ic: "aluno", nome: "Alunos", linha: "Aprenda a programar do zero, no seu ritmo.", itens: ["Seu primeiro programa", "Variáveis e textos", "Repetições", "Decisões", "Funções"], cor: C.lima },
  { ic: "professor", nome: "Professores", linha: "Planos de aula, jogos e relatório da turma.", itens: ["Como usar em aula", "Os 6 jogos, fase a fase", "Relatório em PDF", "Avaliação"], cor: C.aqua },
  { ic: "tecnico", nome: "Profissionais técnicos", linha: "Embuta o PSEUDO no seu jogo ou app.", itens: ["Instalar a VM", "API: create, load, step", "Criar extensões", "Exportar para Luau"], cor: C.lavanda },
];
function docsHomePC(op) {
  const W = 1280;
  let g = topoSite(W, 3);
  if (op === "A") {
    g += t(70, 140, "Documentação", { s: 44, f: "Baloo", w: 800 }) + t(70, 172, "Escolha por onde começar.", { s: 18, c: C.lavanda, w: 600 });
    g += `<rect x="760" y="110" width="450" height="48" rx="24" fill="#081219" stroke="#2a4a5e"/>` + icone("busca", 780, 122, 24, C.lavanda) + t(816, 141, "Buscar na documentação", { s: 15, c: "#7f97a8", w: 600 });
    TRILHAS.forEach((tr, i) => {
      const x = 70 + i * 386, y = 210;
      g += `<rect x="${x}" y="${y}" width="366" height="330" rx="22" fill="${C.pet2}" stroke="${tr.cor}" stroke-opacity=".6" stroke-width="2"/>`;
      g += `<polygon points="${poligono(x + 52, y + 54, 30, 6, 0)}" fill="${tr.cor}" fill-opacity=".16" stroke="${tr.cor}" stroke-width="2"/>` + icone(tr.ic, x + 38, y + 40, 28, tr.cor, 2.2);
      g += t(x + 96, y + 62, tr.nome, { s: 24, f: "Baloo", w: 800 }) + t(x + 28, y + 118, tr.linha, { s: 15, c: C.lavanda, w: 600 });
      tr.itens.forEach((it, j) => (g += icone("seta", x + 28, y + 142 + j * 32, 16, tr.cor) + t(x + 52, y + 156 + j * 32, it, { s: 15, w: 700 })));
    });
    g += `<rect x="70" y="566" width="740" height="120" rx="18" fill="${C.pet2}"/>` + icone("historico", 92, 586, 24, C.aqua) + t(126, 605, "Novidades", { s: 20, f: "Baloo", w: 800 }) + t(790, 605, "Registro de mudanças →", { s: 14, c: C.aqua, a: "end", w: 700 });
    [["01/12", "PSEUDO games: música própria para cada jogo"], ["01/12", "Correção: trilhas não tocam mais uma por cima da outra"], ["30/11", "Novos jogos: Banda do Papi e Arena dos robôs"]].forEach(([d, x], i) => (g += t(92, 636 + i * 20, d, { s: 13, c: C.lima, w: 800 }) + t(140, 636 + i * 20, x, { s: 14, w: 600 })));
    g += `<rect x="830" y="566" width="380" height="120" rx="18" fill="${C.pet2}"/>` + icone("coracao", 852, 586, 24, C.coral) + t(886, 605, "Feito sobre ombros de gigantes", { s: 18, f: "Baloo", w: 800 });
    ["lua", "luau", "scratch", "turbowarp", "blockly", "codemirror"].forEach((id, i) => (g += `<g transform="translate(${852 + i * 56} 622) scale(.7)">${ICONES_TEC[id]}</g>`));
  } else {
    g += `<rect x="0" y="68" width="${W}" height="220" fill="${C.pet2}"/>`;
    g += t(640, 140, "Como podemos ajudar?", { s: 40, f: "Baloo", w: 800, a: "middle" });
    g += `<rect x="290" y="168" width="700" height="58" rx="29" fill="#081219" stroke="${C.aqua}" stroke-width="2"/>` + icone("busca", 314, 185, 26, C.aqua) + t(354, 204, "Ex.: repetir, sortear número, embutir em Godot", { s: 17, c: "#7f97a8", w: 600 });
    g += segmento(410, 240, [{ r: "Tudo" }, { r: "Alunos", ic: "aluno" }, { r: "Professores", ic: "professor" }, { r: "Técnicos", ic: "tecnico" }], 0, { h: 40, s: 14 })[0];
    const colunas = [["Começar", ["O que é o PSEUDO", "Seu primeiro programa", "Blocos e código", "Trocar o idioma"]], ["Aprender", ["Variáveis", "Repetições", "Decisões", "Funções", "Listas"]], ["Ensinar", ["Planos de aula", "Os 6 jogos", "Relatório em PDF"]], ["Integrar", ["A VM PSEUDO", "Extensões", "Exportar para Luau", "API completa"]]];
    colunas.forEach(([tit, its], i) => {
      const x = 70 + i * 290;
      g += t(x, 340, tit, { s: 22, f: "Baloo", w: 800, c: [C.lima, C.lima, C.aqua, C.lavanda][i] });
      its.forEach((it, j) => (g += t(x, 376 + j * 30, it, { s: 16, w: 600 })));
    });
    g += `<path d="M70 560H1210" stroke="#1e3a4c"/>` + t(70, 600, "Referência:", { s: 16, f: "Baloo", c: C.lavanda }) + t(176, 600, "Palavras   ·   Funções   ·   Blocos   ·   Teclas e eventos", { s: 16, w: 700, c: C.aqua });
    g += t(70, 640, "Sobre:", { s: 16, f: "Baloo", c: C.lavanda }) + t(140, 640, "Tecnologias e agradecimentos   ·   Registro de mudanças   ·   Licença", { s: 16, w: 700, c: C.aqua });
  }
  return g + rodapeSite(W, 704);
}
function docsHomeCel(op) {
  let g = topoCel();
  if (op === "A") {
    g += t(24, 112, "Documentação", { s: 30, f: "Baloo", w: 800 }) + `<rect x="24" y="128" width="312" height="42" rx="21" fill="#081219" stroke="#2a4a5e"/>` + icone("busca", 40, 137, 22, C.lavanda) + t(72, 155, "Buscar", { s: 14, c: "#7f97a8", w: 600 });
    TRILHAS.forEach((tr, i) => { const y = 190 + i * 150; g += `<rect x="24" y="${y}" width="312" height="136" rx="18" fill="${C.pet2}" stroke="${tr.cor}" stroke-opacity=".6" stroke-width="2"/>` + icone(tr.ic, 42, y + 18, 26, tr.cor) + t(80, y + 38, tr.nome, { s: 20, f: "Baloo", w: 800 }) + t(42, y + 70, tr.linha, { s: 13, c: C.lavanda, w: 600 }) + tr.itens.slice(0, 2).map((it, j) => t(42, y + 96 + j * 22, "→  " + it, { s: 13, w: 700 })).join(""); });
  } else {
    g += `<rect x="0" y="60" width="360" height="150" fill="${C.pet2}"/>` + t(180, 110, "Como podemos ajudar?", { s: 24, f: "Baloo", w: 800, a: "middle" }) + `<rect x="24" y="130" width="312" height="48" rx="24" fill="#081219" stroke="${C.aqua}" stroke-width="2"/>` + icone("busca", 40, 142, 24, C.aqua) + t(74, 160, "Buscar", { s: 15, c: "#7f97a8", w: 600 });
    [["Começar", C.lima, ["O que é o PSEUDO", "Seu primeiro programa"]], ["Aprender", C.lima, ["Variáveis", "Repetições", "Decisões"]], ["Ensinar", C.aqua, ["Planos de aula", "Os 6 jogos"]], ["Integrar", C.lavanda, ["A VM PSEUDO", "Extensões"]]].forEach(([tit, cor, its], i) => { const y = 246 + i * 118; g += t(24, y, tit, { s: 19, f: "Baloo", w: 800, c: cor }) + its.map((it, j) => t(24, y + 28 + j * 24, it, { s: 15, w: 600 })).join(""); });
  }
  return g;
}
// Página de lição
function licaoPC(op) {
  const W = 1280;
  let g = topoSite(W, 3);
  const texto = (x, y, ls) => ls.map((l, i) => t(x, y + i * 26, l, { s: 17, w: 500 })).join("");
  if (op === "A") {
    g += `<rect x="0" y="68" width="280" height="692" fill="${C.pet2}"/><rect x="18" y="86" width="244" height="40" rx="20" fill="#081219" stroke="#2a4a5e"/>` + icone("busca", 32, 94, 22, C.lavanda) + t(62, 112, "Buscar", { s: 14, c: "#7f97a8", w: 600 });
    const menu = [["Começar", 0], ["O que é o PSEUDO", 1], ["Seu primeiro programa", 2], ["Alunos", 0], ["Variáveis e textos", 1], ["Repetições", 1], ["Decisões", 1], ["Professores", 0], ["Como usar em aula", 1], ["Os 6 jogos", 1], ["Técnicos", 0], ["Embutir a VM", 1], ["Extensões", 1], ["Referência", 0], ["Sobre", 0], ["Tecnologias e agradecimentos", 1], ["Registro de mudanças", 1]];
    menu.forEach(([m, n], i) => { const y = 160 + i * 31; if (n === 2) g += `<rect x="12" y="${y - 20}" width="256" height="30" rx="15" fill="rgba(143,214,81,.16)"/>`; g += t(n ? 40 : 24, y, m, { s: n ? 14 : 13, f: n ? "Nunito" : "Baloo", w: n ? 600 : 800, c: n === 2 ? C.lima : n ? C.luar : C.lavanda }); });
    g += t(320, 108, "Começar  ›  Seu primeiro programa", { s: 13, c: C.lavanda, w: 700 });
    g += t(320, 158, "Seu primeiro programa", { s: 40, f: "Baloo", w: 800 });
    g += texto(320, 200, ["Um programa é uma lista de ordens para o computador.", "Este repete uma ordem 3 vezes: escrever “Olá!” na tela."]);
    g += caixaCodigo(320, 264, 420, CODIGO_3.pt, { abas: ["PT", "EN", "ES"], s: 17 })[0];
    g += `<g transform="translate(320 432)">${botao(0, 0, "Abrir no editor", { ic: "codigo", h: 42, s: 15 })[0]}</g>`;
    g += blocosExemplo(780, 290, 1) + t(780, 420, "O mesmo programa em blocos", { s: 14, c: C.lavanda, w: 700 });
    g += `<rect x="320" y="500" width="720" height="104" rx="16" fill="rgba(79,214,208,.1)" stroke="${C.aqua}" stroke-opacity=".6"/>` + icone("professor", 340, 518, 24, C.aqua) + t(376, 536, "Para professores", { s: 17, f: "Baloo", w: 800, c: C.aqua });
    g += t(340, 566, "Peça para a turma trocar o 3 por 10 e prever o resultado antes de rodar.", { s: 15, w: 600 }) + t(340, 590, "Depois troque o idioma: o programa continua o mesmo.", { s: 15, w: 600 });
    g += t(320, 650, "Experimente: troque o texto entre aspas e rode de novo.", { s: 16, w: 700, c: C.lima });
    g += `<path d="M1080 90V700" stroke="#1e3a4c"/>` + t(1100, 112, "Nesta página", { s: 14, f: "Baloo", c: C.lavanda }) + ["O que é um programa", "O código", "Em blocos", "Experimente"].map((x, i) => t(1100, 142 + i * 26, x, { s: 14, w: 600, c: i ? C.luar : C.aqua })).join("");
  } else {
    g += `<rect x="0" y="68" width="${W}" height="56" fill="${C.pet2}"/>` + t(70, 103, "Alunos  ·  Lição 1 de 12", { s: 15, f: "Baloo", c: C.lavanda });
    for (let i = 0; i < 12; i++) g += `<rect x="${330 + i * 52}" y="92" width="44" height="8" rx="4" fill="${i === 0 ? C.lima : "#24404f"}"/>`;
    g += t(1210, 103, "Índice", { s: 15, f: "Baloo", c: C.aqua, a: "end" });
    g += t(640, 186, "Seu primeiro programa", { s: 44, f: "Baloo", w: 800, a: "middle" });
    g += t(640, 222, "Um programa é uma lista de ordens. Este escreve “Olá!” 3 vezes.", { s: 18, c: C.lavanda, w: 600, a: "middle" });
    g += `<rect x="150" y="256" width="980" height="300" rx="22" fill="${C.pet2}"/>`;
    g += t(190, 300, "1. Leia o código", { s: 20, f: "Baloo", w: 800, c: C.lima }) + caixaCodigo(190, 316, 420, CODIGO_3.pt, { abas: ["PT", "EN", "ES"], s: 17 })[0];
    g += t(680, 300, "2. Veja em blocos", { s: 20, f: "Baloo", w: 800, c: C.lima }) + blocosExemplo(690, 330, 1.05);
    g += t(190, 512, "3. Rode no editor e troque o 3 por 10.", { s: 20, f: "Baloo", w: 800, c: C.lima }) + `<g transform="translate(680 482)">${botao(0, 0, "Abrir no editor", { ic: "codigo", h: 44, s: 15 })[0]}</g>`;
    g += `<rect x="150" y="580" width="980" height="70" rx="16" fill="rgba(79,214,208,.1)"/>` + icone("dica", 172, 600, 26, C.aqua) + t(210, 621, "Sabia? O mesmo código vira Luau, a linguagem do Roblox, sem mudar a lógica.", { s: 16, w: 600 });
    g += `<g transform="translate(150 668)">${botao(0, 0, "Anterior", { tipo: "ter", ic: "voltar", h: 42, s: 15 })[0]}</g>` + `<g transform="translate(990 668)">${botao(0, 0, "Próxima", { ic: "seta", h: 42, s: 15 })[0]}</g>`;
    return g;
  }
  return g;
}

// ---------- Tecnologias e agradecimentos ----------
const ICONES_TEC = {
  lua: `<polygon points="${poligono(32, 32, 26, 8, 22.5)}" fill="#1d2a6b" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M38 16 A16 16 0 1 0 38 48 A12 12 0 1 1 38 16Z" fill="${C.luar}"/><polygon points="46,14 48,19 53,19 49,22 51,27 46,24 41,27 43,22 39,19 44,19" fill="#ffd23f"/>`,
  luau: `<polygon points="${poligono(32, 32, 27, 6, 0)}" fill="#0c2a3a" stroke="${C.aqua}" stroke-width="2.5"/><path d="M36 18 A14 14 0 1 0 36 46 A10 10 0 1 1 36 18Z" fill="${C.aqua}"/><text x="45" y="44" font-size="16" font-family="Baloo 2" font-weight="800" fill="${C.luar}">:</text>`,
  scratch: `<path d="M8 20 h10 l4 5 h10 l4 -5 h20 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-20 l-4 5 h-10 l-4 -5 h-10 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="#ffab19" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 31 h30" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  turbowarp: `<path d="M14 20 h8 l4 5 h8 l4 -5 h14 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-14 l-4 5 h-8 l-4 -5 h-8 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="${C.coral}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 24 h6 M0 31 h8 M2 38 h6" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/><path d="M36 22 l-7 11 h6 l-4 9 l9 -12 h-6 l4 -8z" fill="#fff"/>`,
  blockly: `<path d="M8 12 h18 v8 a5 5 0 0 0 0 10 v8 h-18z" fill="#4c97ff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 26 h26 v22 h-26 v-8 a5 5 0 0 0 0 -10z" fill="#5cb1d6" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`,
  codemirror: `<rect x="10" y="8" width="44" height="48" rx="6" fill="#1a2433" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M24 24 l-7 8 l7 8 M40 24 l7 8 l-7 8 M35 21 l-6 22" fill="none" stroke="${C.lima}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const TECNOLOGIAS = [
  ["lua", "Lua 5.1", ["Criada em 1993 na PUC-Rio por Roberto Ierusalimschy,", "Luiz Henrique de Figueiredo e Waldemar Celes.", "Uma linguagem brasileira que ganhou o mundo."], "No PSEUDO: a base de toda a sintaxe."],
  ["luau", "Luau", ["Derivada do Lua 5.1, criada e aberta pela Roblox.", "Tipos opcionais e muita gente aprendendo com ela."], "No PSEUDO: a sintaxe seguida e o formato exportado."],
  ["scratch", "Scratch", ["Criado no grupo Lifelong Kindergarten do MIT Media Lab", "e mantido pela Scratch Foundation.", "Abriu a programação para milhões de crianças."], "No PSEUDO: a inspiração dos blocos, cores e categorias."],
  ["turbowarp", "TurboWarp", ["Scratch 3 com compilador, feito por GarboMuffin e pela", "comunidade, sem ligação oficial com a equipe do Scratch."], "No PSEUDO: projetos do Packager rodam dentro dos apps."],
  ["blockly", "Blockly", ["Biblioteca de blocos criada no Google em 2011;", "desde novembro de 2025, cuidada pela", "Raspberry Pi Foundation."], "No PSEUDO: os blocos do editor, dos apps e dos jogos."],
  ["codemirror", "CodeMirror", ["Editor de código para a web criado por", "Marijn Haverbeke e mantido pela comunidade."], "No PSEUDO: o editor de código com cores e dicas."],
];
function tecnologiasPC() {
  const W = 1280;
  let g = topoSite(W, 3) + `<rect x="0" y="68" width="${W}" height="150" fill="${C.pet2}"/>`;
  g += icone("coracao", 70, 98, 34, C.coral) + t(118, 126, "Tecnologias e agradecimentos", { s: 36, f: "Baloo", w: 800 });
  g += t(70, 168, "O PSEUDO só existe porque muita gente compartilhou o próprio trabalho.", { s: 18, c: C.lavanda, w: 600 }) + t(70, 194, "Esta página é o nosso obrigado. Visite os projetos originais e apoie quem os mantém.", { s: 18, c: C.lavanda, w: 600 });
  TECNOLOGIAS.forEach(([id, nome, ls, uso], i) => {
    const x = 70 + (i % 2) * 580, y = 236 + Math.floor(i / 2) * 160;
    g += `<rect x="${x}" y="${y}" width="560" height="148" rx="18" fill="${C.pet2}"/>` + `<g transform="translate(${x + 16} ${y + 18})">${ICONES_TEC[id]}</g>`;
    g += t(x + 96, y + 38, nome, { s: 22, f: "Baloo", w: 800 }) + t(x + 544, y + 38, "site oficial →", { s: 13, c: C.aqua, a: "end", w: 700 });
    ls.forEach((l, j) => (g += t(x + 96, y + 62 + j * 19, l, { s: 13.5, w: 600 })));
    g += t(x + 96, y + 132, uso, { s: 13.5, w: 800, c: C.lima });
  });
  g += t(70, 740, "Também: fontes Baloo 2, Nunito e Lilita One (licença OFL) · ícones originais, desenhados para o PSEUDO, sem usar os logos oficiais.", { s: 13.5, c: C.lavanda, w: 600 });
  return g;
}

// ---------- Registro de mudanças ----------
const MUDANCAS = [
  ["01/12/2026", [["Correção", "PSEUDO games", "As trilhas não tocam mais uma por cima da outra ao trocar de tela."], ["Novo", "PSEUDO games", "Música própria para a estação, cada jogo e os créditos, gerada no próprio aparelho."], ["Melhoria", "PSEUDO games", "Botão “Ver créditos” no Progresso, a qualquer momento."]]],
  ["30/11/2026", [["Novo", "PSEUDO games", "Jogo 5, Banda do Papi (funções), e jogo 6, Arena dos robôs."], ["Melhoria", "PSEUDO games", "No PC, a caixa de blocos fica estreita e abre com o mouse em cima."]]],
  ["28/11/2026", [["Novo", "PSEUDO games", "Relatório em PDF com estrelas, selos e o código de cada jogo."]]],
];
const COR_TAG = { Novo: C.lima, Melhoria: C.aqua, Correção: C.coral };
function mudancasPC(op) {
  const W = 1280;
  let g = topoSite(W, 3);
  g += icone("historico", 70, 100, 32, C.aqua) + t(114, 126, "Registro de mudanças", { s: 36, f: "Baloo", w: 800 });
  g += t(70, 162, "Tudo o que mudou no PSEUDO, do mais novo para o mais antigo. Também em English e Español.", { s: 16, c: C.lavanda, w: 600 });
  g += segmento(70, 184, [{ r: "Tudo" }, { r: "Linguagem" }, { r: "Editor" }, { r: "Apps" }, { r: "Games" }, { r: "Documentação" }], 0, { h: 38, s: 13 })[0];
  let y = 260;
  if (op === "A") {
    g += `<path d="M96 ${y - 10}V700" stroke="#24404f" stroke-width="3"/>`;
    MUDANCAS.forEach(([data, itens]) => {
      g += `<polygon points="${estrelaPts(96, y + 4, 11, 5, 4, 45)}" fill="${C.aqua}"/>` + t(124, y + 11, data, { s: 20, f: "Baloo", w: 800 });
      y += 40;
      itens.forEach(([tag, prod, txt]) => {
        const w = medir(tag, 12) + 22;
        g += `<rect x="124" y="${y - 15}" width="${w}" height="22" rx="11" fill="${COR_TAG[tag]}"/>` + t(135, y + 1, tag, { s: 12, f: "Baloo", w: 800, c: C.pet });
        g += t(124 + w + 10, y + 1, prod, { s: 14, w: 800, c: C.lavanda }) + t(124 + w + 24 + medir(prod, 14) * 1.12, y + 1, txt, { s: 15, w: 600 });
        y += 32;
      });
      y += 18;
    });
  } else {
    MUDANCAS.forEach(([data, itens]) => {
      const h = 64 + itens.length * 30;
      g += `<rect x="70" y="${y - 20}" width="1140" height="${h}" rx="16" fill="${C.pet2}"/>` + t(94, y + 10, data, { s: 20, f: "Baloo", w: 800 });
      itens.forEach(([tag, prod, txt], j) => { const yy = y + 42 + j * 30; g += `<circle cx="100" cy="${yy - 5}" r="6" fill="${COR_TAG[tag]}"/>` + t(116, yy, `${tag} · ${prod}:`, { s: 14, w: 800, c: COR_TAG[tag] }) + t(124 + medir(`${tag} · ${prod}:`, 14) * 1.12, yy, txt, { s: 15, w: 600 }); });
      y += h + 14;
    });
  }
  return g;
}

// ---------- Aplicação nas ferramentas ----------
function aplicacao() {
  const W = 1280, H = 480;
  let g = `<rect width="${W}" height="${H}" fill="#081219"/>`;
  // abas do navegador com o favicon
  g += `<rect x="0" y="0" width="${W}" height="46" fill="#05090d"/>`;
  ["Editor PSEUDO", "PSEUDO apps", "PSEUDO games", "Documentação · PSEUDO"].forEach((n, i) => {
    const x = 16 + i * 250;
    g += `<rect x="${x}" y="8" width="236" height="38" rx="10" fill="${i === 0 ? C.pet2 : "#0e1820"}"/>` + simbolo(x + 22, 27, 18) + t(x + 40, 32, n, { s: 13, w: 700, c: i === 0 ? C.luar : "#8ba3b3" });
  });
  const barras = [["editor", "Editor", ["Arquivo", "Exemplos", "Ajuda"], "Rodar"], ["apps", "Apps", ["Projeto", "Componentes", "Ajuda"], "Testar no celular"], ["games", "Games (topo da estação)", ["Estação", "Meu progresso", "Opções"], null]];
  barras.forEach(([p, rot, itens, acao], i) => {
    const y = 84 + i * 100;
    g += t(24, y - 10, rot, { s: 13, c: C.lavanda, f: "Baloo" });
    g += `<rect x="16" y="${y}" width="${W - 32}" height="64" rx="12" fill="${C.pet2}"/>` + logo(36, y + 32, 38, { produto: p });
    let x = 36 + larguraLogo(38, p) + 36;
    itens.forEach((it) => { g += t(x, y + 38, it, { s: 15, f: "Baloo", c: C.luar }); x += medir(it, 15) + 34; });
    if (acao) {
      const [bg, bw] = botao(0, 0, acao, { ic: "jogar", h: 42, s: 15 });
      g += `<g transform="translate(${W - 36 - bw} ${y + 11})">${bg}</g>` + idiomas(W - 56 - bw, y + 16, 0);
    }
  });
  g += t(24, 392, "Rodapé de todas as ferramentas", { s: 13, c: C.lavanda, f: "Baloo" });
  g += `<rect x="16" y="402" width="${W - 32}" height="56" rx="12" fill="${C.pet2}"/><image href="${MARCA.fav}" x="36" y="418" width="32" height="24"/>` + t(78, 435, "Um projeto Gabura Digital · código MIT · marca e personagens reservados", { s: 14, c: C.lavanda, w: 600 });
  return [W, H, g];
}

// ======================================================================
// ITENS DA PÁGINA
// ======================================================================
const ITENS = [
  {
    secao: "Logo do PSEUDO", id: "logo_simbolo", titulo: "Símbolo: a caixa vazia “imaginária”", tipo: "opcoes", larga: true,
    nota: "Baseado na sua referência: um cubo só de arestas tracejadas, a caixa que ainda não existe de verdade. “Pseudo” de pseudo-linguagem: a tradução de código do Blockly com a sintaxe do Luau. Na animação, os traços andam devagar, como uma seleção.",
    opcoes: [
      { id: "A", nome: "Tracejado (como a referência)", pros: ["Fiel ao seu desenho: 9 arestas tracejadas, pontas redondas", "Cada aresta começa e termina com traço no canto, então a caixa fecha bem", "Em 16 px vira 2 traços por aresta"], html: () => painelSimbolo({ op: "A" }) },
      { id: "B", nome: "Cantos firmes, meio tracejado", pros: ["Cantos cheios, como as alças de uma seleção no editor", "A forma do cubo fica mais firme nos tamanhos pequenos", "O meio tracejado guarda a ideia de “imaginária”"], html: () => painelSimbolo({ op: "B" }) },
      { id: "C", nome: "Pontilhado", pros: ["Pontos no lugar dos traços (o pontilhado do primeiro pedido)", "Cantos com um ponto maior", "Mais leve e mais “rascunho”"], html: () => painelSimbolo({ op: "C" }) },
    ],
  },
  {
    secao: "Logo do PSEUDO", id: "logo_cor", titulo: "Cor do símbolo", tipo: "opcoes",
    nota: "Aparece com o símbolo escolhido acima. No fundo claro, cada cor usa um tom mais escuro.",
    opcoes: [
      { id: "A", nome: "Aqua (como a referência)", pros: ["O verde-azulado da sua referência", "Aqua é a cor do Gaburaverso"], html: () => `<div class="quadro solto">${moldura("livre", [320, 220, `<rect width="320" height="220" rx="12" fill="${C.pet}"/>${simbolo(160, 110, 180, { cor: "A", anima: true })}`])}</div>` },
      { id: "B", nome: "Lima", pros: ["A cor de ação da marca", "Combina com o botão Rodar do editor"], html: () => `<div class="quadro solto">${moldura("livre", [320, 220, `<rect width="320" height="220" rx="12" fill="${C.pet}"/>${simbolo(160, 110, 180, { cor: "B", anima: true })}`])}</div>` },
      { id: "C", nome: "Aqua com o Y em Lima", pros: ["Contorno Aqua e as 3 arestas de dentro em Lima", "Lembra os dois verdes do planeta-cubo Gabura"], html: () => `<div class="quadro solto">${moldura("livre", [320, 220, `<rect width="320" height="220" rx="12" fill="${C.pet}"/>${simbolo(160, 110, 180, { cor: "C", anima: true })}`])}</div>` },
    ],
  },
  {
    secao: "Logo do PSEUDO", id: "logo_nome", titulo: "Como escrever o nome", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "PSEUDO", pros: ["Forte e fácil de ler de longe", "Igual ao que já usamos nos jogos"], html: () => painelNome("PSEUDO") },
      { id: "B", nome: "Pseudo", pros: ["Mais amigável", "Como se escreve num texto"], html: () => painelNome("Pseudo") },
      { id: "C", nome: "pseudo", pros: ["Cara de código (palavra-chave)", "Combina com a caixa “imaginária”"], html: () => painelNome("pseudo") },
    ],
  },
  { secao: "Logo do PSEUDO", id: "logo_aplicacao", titulo: "Logo nas ferramentas (editor, apps, games e documentação)", tipo: "aprovar", nota: "Cada ferramenta ganha um selo de cor: editor em Lima, apps em Aqua, games em Lavanda e docs em amarelo-claro. O símbolo do Gabura fica no rodapé como selo do estúdio. A abertura dos jogos continua com o logo animado do Gabura.", html: () => quadroHTML(moldura("livre", aplicacao())) },
  {
    secao: "Página de entrada", id: "entrada", titulo: "Entrada do site (gaburadigital.github.io/pseudo)", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Quatro cartões", pros: ["Logo grande e uma frase só", "Quatro portas lado a lado, com ícone e uma linha", "No celular, viram uma lista"], svg: () => moldura("pc", entradaPC("A")), extra: () => moldura("cel", entradaCel("A")) },
      { id: "B", nome: "Portais da estação", pros: ["Mesmo jeito das portas dos PSEUDO games", "Clima de aventura desde a entrada", "No celular, grade 2 × 2"], svg: () => moldura("pc", entradaPC("B")), extra: () => moldura("cel", entradaCel("B")) },
      { id: "C", nome: "O mesmo código em 3 línguas", pros: ["Mostra a ideia do PSEUDO de cara: pt, en e es lado a lado", "Mostra também os blocos", "Portas compactas embaixo"], svg: () => moldura("pc", entradaPC("C")), extra: () => moldura("cel", entradaCel("C")) },
    ],
  },
  {
    secao: "Página de entrada", id: "instalar", titulo: "Instalar o PSEUDO inteiro (como app)", tipo: "opcoes", larga: true,
    nota: "Nos jogos continua o “Salvar para jogar sem internet”, só com os jogos (último quadro).",
    opcoes: [
      { id: "A", nome: "Botão Instalar no topo", pros: ["Sempre à vista, em todas as páginas do site", "Abre um painel pequeno, ligado ao botão"], svg: () => moldura("pc", instalarPC("A")) },
      { id: "B", nome: "Painel no centro", pros: ["Mais destaque na primeira vez", "Mesmo botão Instalar no topo para abrir de novo"], svg: () => moldura("pc", instalarPC("B")) },
      { id: "J", nome: "Nos jogos (referência)", pros: ["Guarda só os jogos", "Mesmo desenho de painel"], svg: () => { URL_MOLDURA = "gaburadigital.github.io/pseudo/jogos/"; const s = moldura("pc", salvarJogosPC()); URL_MOLDURA = "gaburadigital.github.io/pseudo/"; return s; } },
    ],
  },
  {
    secao: "Documentação", id: "docs_inicio", titulo: "Início da documentação", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Três trilhas", pros: ["Alunos, professores e técnicos, cada um com o seu caminho", "Novidades e agradecimentos já na primeira tela", "Busca no topo"], svg: () => moldura("pc", docsHomePC("A")), extra: () => moldura("cel", docsHomeCel("A")) },
      { id: "B", nome: "Busca em destaque", pros: ["Para quem já sabe o que procura", "Filtro por público", "Índice completo numa tela"], svg: () => moldura("pc", docsHomePC("B")), extra: () => moldura("cel", docsHomeCel("B")) },
    ],
  },
  {
    secao: "Documentação", id: "docs_licao", titulo: "Página de lição", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Barra lateral e índice", pros: ["Todo o conteúdo sempre à mão", "Código com abas PT, EN, ES e botão Abrir no editor", "Quadro “Para professores” em cada lição"], svg: () => moldura("pc", licaoPC("A")) },
      { id: "B", nome: "Lição passo a passo", pros: ["Sem distração: 1. ler, 2. ver em blocos, 3. rodar", "Barra de progresso da trilha", "Botões Anterior e Próxima"], svg: () => moldura("pc", licaoPC("B")) },
    ],
  },
  { secao: "Documentação", id: "docs_tecnologias", titulo: "Tecnologias e agradecimentos", tipo: "aprovar", nota: "Página própria, com cuidado e respeito: quem criou cada projeto, para que o PSEUDO usa e o link do site oficial. Ícones originais desenhados por nós (sem os logos oficiais). Os textos passam por você antes de publicar.", html: () => quadroHTML(moldura("pc", tecnologiasPC())) },
  {
    secao: "Documentação", id: "docs_mudancas", titulo: "Registro de mudanças", tipo: "opcoes", larga: true,
    nota: "Toda mudança no projeto entra aqui nos 3 idiomas, com data, ferramenta e tipo (Novo, Melhoria, Correção).",
    opcoes: [
      { id: "A", nome: "Linha do tempo", pros: ["Lê como história do projeto", "Etiquetas coloridas por tipo", "Filtro por ferramenta"], svg: () => moldura("pc", mudancasPC("A")) },
      { id: "B", nome: "Cartões por data", pros: ["Mais compacto", "Bom para ler no celular"], svg: () => moldura("pc", mudancasPC("B")) },
    ],
  },
];
// Itens que dependem do logo: redesenhar quando o logo mudar
const DEPENDEM_DO_LOGO = ["logo_simbolo", "logo_cor", "logo_nome"];
const APROVADO_R1 = []; // nada aprovado ainda nesta página
