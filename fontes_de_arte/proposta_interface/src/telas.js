// telas.js — as telas propostas, cada opção como um SVG dentro de uma moldura (celular, PC, A4).
"use strict";

// ---------- pedacinhos comuns ----------
function chave(x, y, on) {
  return `<rect x="${x}" y="${y}" width="50" height="28" rx="14" fill="${on ? C.lima : "rgba(246,243,250,.16)"}"/><circle cx="${on ? x + 36 : x + 14}" cy="${y + 14}" r="10" fill="${on ? C.pet : C.luar}"/>`;
}
function deslizante(x, y, w, v) {
  return `<rect x="${x}" y="${y - 3}" width="${w}" height="6" rx="3" fill="rgba(246,243,250,.16)"/><rect x="${x}" y="${y - 3}" width="${w * v}" height="6" rx="3" fill="${C.lima}"/><circle cx="${x + w * v}" cy="${y}" r="11" fill="${C.lima}" stroke="${C.pet}" stroke-width="3"/>`;
}
function selo(cx, cy, r, ganho = true, ic = "estrela", claro = false) {
  if (!ganho && claro) return `<polygon points="${poligono(cx, cy, r, 6, 0)}" fill="#f1eef7" stroke="#cfc6dd" stroke-width="2.5"/><polygon points="${estrelaPts(cx, cy, r * 0.5, r * 0.22)}" fill="none" stroke="#cfc6dd" stroke-width="2" stroke-linejoin="round"/>`;
  return `<polygon points="${poligono(cx, cy, r, 6, 0)}" fill="${ganho ? C.aqua : "rgba(246,243,250,.08)"}" stroke="${ganho ? OL : "rgba(246,243,250,.25)"}" stroke-width="2.5"/>` +
    (ic === "estrela" ? `<polygon points="${estrelaPts(cx, cy, r * 0.5, r * 0.22)}" fill="${ganho ? C.pet : "none"}" stroke="${ganho ? C.pet : "rgba(246,243,250,.3)"}" stroke-width="2" stroke-linejoin="round"/>` : icone(ic, cx - r * 0.45, cy - r * 0.45, r * 0.9, ganho ? C.pet : "rgba(246,243,250,.35)"));
}
// Rostinho do personagem num círculo (o "canto" que reage na tela de fase)
function cracha(id, ex, cx, cy, r) {
  const cid = uid("cr");
  return `<defs><clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.pet3}"/><g clip-path="url(#${cid})">${persEm(id, ex, cx, cy + r * 0.12, r * 2.5)}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.aqua}" stroke-width="3"/>`;
}
function topoFase(W, o = {}) {
  const { titulo = "Fase 6", sub = "Labirinto do Fred", h = 60 } = o;
  return `<rect width="${W}" height="${h}" fill="${C.pet}"/>` + botaoIcone(30, h / 2, "voltar", { r: 19 }) + t(60, h / 2 - 2, titulo, { s: 18, f: "Baloo", w: 800 }) + t(60, h / 2 + 15, sub, { s: 12, c: C.lavanda }) + botaoIcone(W - 30, h / 2, "ajustes", { r: 19 });
}
function contador(x, y, txt = "4 de 5 blocos") {
  return `<rect x="${x}" y="${y}" width="${medir(txt, 12) + 20}" height="24" rx="12" fill="rgba(246,243,250,.08)"/>` + t(x + 10, y + 16, txt, { s: 12, c: C.lavanda });
}
function chipsCategorias(x, y, vertical = false, compacto = false) {
  const cats = [["Movimento", BC.mov[0]], ["Controle", BC.ctl[0]], ["Sensores", BC.sen[0]]];
  let g = "";
  cats.forEach(([n, cor], i) => {
    if (vertical) {
      const cy = y + i * 62;
      g += `<circle cx="${x}" cy="${cy}" r="12" fill="${cor}" stroke="${tom(cor, -0.25)}" stroke-width="2"/>` + t(x, cy + 28, n, { s: 10, a: "middle", c: C.luar, w: 600 });
    } else {
      const cx = x + i * (compacto ? 104 : 116);
      g += `<rect x="${cx}" y="${y}" width="${compacto ? 98 : 108}" height="32" rx="16" fill="${i === 0 ? "rgba(246,243,250,.14)" : "rgba(246,243,250,.05)"}"/><circle cx="${cx + 18}" cy="${y + 16}" r="8" fill="${cor}"/>` + t(cx + 32, y + 21, n, { s: 13 });
    }
  });
  return g;
}

// ---------- Tela de fase ----------
function faseCelA(o = {}) {
  const { ex = "normal", destaque = false, ativo = 2 } = o;
  let g = topoFase(360);
  g += `<g transform="translate(8 60)">${palcoLabirinto(344, 286)}</g>`;
  g += cracha("fred", ex, 44, 312, 24);
  g += botao(8, 356, "Rodar", { ic: "jogar", h: 46 })[0];
  g += botaoIcone(142, 379, "passo") + botaoIcone(194, 379, "recomecar");
  g += botao(250, 358, "Dica", { tipo: "ter", ic: "dica", h: 42, s: 15 })[0];
  g += areaBlocos(0, 412, 360, 200);
  g += contador(12, 422) + segmentoDir(350, 418, [{ r: "Blocos" }, { r: "Código" }], 0, { h: 32, s: 13 });
  g += programaLabirinto(18, 460, 0.62, ativo);
  g += `<rect x="0" y="600" width="360" height="140" fill="#142c3b"/><rect x="160" y="607" width="40" height="5" rx="2.5" fill="rgba(246,243,250,.3)"/>`;
  g += chipsCategorias(10, 620, false, true);
  g += `<g transform="translate(14 666) scale(.72)">${bloco(0, 0, 92, ["andar"])}${bloco(110, 0, 168, ["virar à esquerda"])}${bloco(296, 0, 160, ["virar à direita"])}</g>`;
  if (destaque) g += `<rect x="6" y="612" width="104" height="48" rx="22" fill="none" stroke="${C.aqua}" stroke-width="3" class="pulsa"/>`;
  return g;
}
function faseCelB() {
  let g = topoFase(360);
  g += segmento(70, 66, [{ r: "Fase", ic: "porta" }, { r: "Programa", ic: "blocos" }], 1, { h: 40, s: 15 })[0];
  g += areaBlocos(0, 116, 360, 624);
  g += `<rect x="0" y="116" width="70" height="624" fill="#142c3b"/>` + chipsCategorias(35, 150, true);
  g += contador(82, 128);
  g += programaLabirinto(84, 240, 0.72);
  g += `<g transform="translate(214 128)"><rect x="-3" y="-3" width="140" height="112" rx="14" fill="${C.pet}" stroke="${C.aqua}" stroke-width="2.5"/>${palcoLabirinto(134, 106)}</g>` + icone("tela_cheia", 324, 216, 16, C.aqua);
  g += botao(84, 672, "Dica", { tipo: "ter", ic: "dica", h: 44, s: 15 })[0];
  g += botaoIcone(232, 694, "passo", { r: 24 });
  g += `<circle cx="306" cy="690" r="36" fill="${C.lima}"/>` + icone("jogar", 290, 674, 32, C.pet, 2.6);
  return g;
}
function faseDeitadoA() {
  let g = `<rect width="740" height="48" fill="${C.pet}"/>` + botaoIcone(26, 24, "voltar", { r: 17 }) + t(54, 30, "Fase 6 · Labirinto do Fred", { s: 16, f: "Baloo", w: 800 }) + botaoIcone(714, 24, "ajustes", { r: 17 });
  g += `<g transform="translate(8 50)">${palcoLabirinto(300, 252)}</g>` + cracha("fred", "normal", 38, 276, 20);
  g += botao(8, 310, "Rodar", { ic: "jogar", h: 42, s: 15 })[0] + botaoIcone(146, 331, "passo", { r: 20 }) + botaoIcone(194, 331, "recomecar", { r: 20 }) + botaoIcone(242, 331, "dica", { r: 20, tipo: "ter" });
  g += areaBlocos(316, 48, 424, 312) + `<rect x="316" y="48" width="70" height="312" fill="#142c3b"/>` + chipsCategorias(351, 82, true);
  g += contador(398, 60) + segmentoDir(732, 56, [{ r: "Blocos" }, { r: "Código" }], 0, { h: 32, s: 13 });
  g += programaLabirinto(402, 104, 0.74);
  return g;
}
function faseDeitadoB() {
  let g = `<rect width="740" height="48" fill="${C.pet}"/>` + botaoIcone(26, 24, "voltar", { r: 17 }) + t(54, 30, "Fase 6 · Labirinto do Fred", { s: 16, f: "Baloo", w: 800 }) + botaoIcone(714, 24, "ajustes", { r: 17 });
  g += areaBlocos(0, 48, 432, 312) + `<rect x="0" y="48" width="70" height="312" fill="#142c3b"/>` + chipsCategorias(35, 82, true);
  g += contador(82, 60) + segmentoDir(424, 56, [{ r: "Blocos" }, { r: "Código" }], 0, { h: 32, s: 13 });
  g += programaLabirinto(86, 104, 0.74);
  g += `<g transform="translate(440 52)">${palcoLabirinto(292, 250)}</g>` + cracha("fred", "normal", 468, 276, 20);
  g += botao(440, 310, "Rodar", { ic: "jogar", h: 42, s: 15 })[0] + botaoIcone(578, 331, "passo", { r: 20 }) + botaoIcone(626, 331, "recomecar", { r: 20 }) + botaoIcone(674, 331, "dica", { r: 20, tipo: "ter" });
  return g;
}
function topoPC(o = {}) {
  const { titulo = "Labirinto do Fred", fase = 6 } = o;
  let g = `<rect width="1280" height="72" fill="${C.pet}"/><path d="M0 72 H1280" stroke="rgba(246,243,250,.08)"/>`;
  g += botao(20, 14, "Voltar", { tipo: "sec", ic: "voltar" })[0];
  g += t(152, 34, titulo, { s: 24, f: "Baloo", w: 800 });
  for (let i = 1; i <= 8; i++) g += `<circle cx="${160 + (i - 1) * 22}" cy="52" r="7" fill="${i < fase ? C.aqua : i === fase ? "none" : "rgba(246,243,250,.14)"}" stroke="${i === fase ? C.aqua : "none"}" stroke-width="2.5"/>`;
  g += t(346, 57, `Fase ${fase} de 8`, { s: 13, c: C.lavanda });
  g += botao(1100, 16, "Dica", { tipo: "ter", ic: "dica", h: 40, s: 15 })[0] + botaoIcone(1240, 36, "ajustes", { r: 20 });
  return g;
}
function controlesPC(x, y) {
  let g = botao(x, y, "Rodar", { ic: "jogar", h: 48, s: 17 })[0];
  g += botao(x + 140, y + 2, "Passo a passo", { tipo: "sec", ic: "passo", h: 44, s: 15 })[0];
  g += botaoIcone(x + 342, y + 24, "recomecar", { r: 22 });
  g += icone("velocidade", x + 384, y + 12, 24, C.lavanda) + deslizante(x + 418, y + 24, 110, 0.5);
  return g;
}
function fasePCA() {
  let g = topoPC();
  g += `<g transform="translate(24 88)">${palcoLabirinto(560, 520)}</g>` + cracha("fred", "normal", 72, 556, 32);
  g += controlesPC(24, 628);
  g += areaBlocos(604, 72, 676, 688);
  g += `<rect x="604" y="72" width="88" height="688" fill="#142c3b"/>` + chipsCategorias(648, 112, true);
  g += `<rect x="692" y="72" width="200" height="688" fill="#11283a"/>`;
  g += `<g transform="translate(708 100) scale(.82)">${bloco(0, 0, 92, ["andar"])}${bloco(0, 60, 168, ["virar à esquerda"])}${bloco(0, 120, 160, ["virar à direita"])}${blocoC(0, 190, 200, ["repita até", { cond: "chegou?" }], 24)}${blocoC(0, 300, 210, ["se", { cond: "caminho?" }, "então"], 24)}</g>`;
  g += contador(910, 88) + segmentoDir(1264, 84, [{ r: "Blocos", ic: "blocos" }, { r: "Código", ic: "codigo" }], 0, { h: 36, s: 14 });
  g += programaLabirinto(916, 150, 1);
  return g;
}
function fasePCB() {
  let g = topoPC();
  g += `<rect x="24" y="88" width="440" height="64" rx="16" fill="${C.pet3}"/>` + icone("estrela", 40, 108, 24, C.aqua) + t(76, 126, "Leve o Fred até a semente.", { s: 17, w: 700 });
  g += `<g transform="translate(24 166)">${palcoLabirinto(440, 440)}</g>` + cracha("fred", "ideia", 70, 562, 30);
  g += controlesPC(24, 628);
  g += `<rect x="488" y="72" width="792" height="688" fill="#0a1820"/>`;
  g += `<rect x="488" y="72" width="792" height="56" fill="#0f2230"/>`;
  let cx = 504;
  for (const p of ["andar()", "virar_esquerda()", "virar_direita()", "repita ate", "se ... entao"]) { const w = medir(p, 13) + 22; g += `<rect x="${cx}" y="86" width="${w}" height="28" rx="14" fill="rgba(79,214,208,.12)" stroke="${C.aqua}" stroke-opacity=".5"/>` + t(cx + 11, 105, p, { s: 13, c: C.aqua, f: "mono" }); cx += w + 8; }
  g += segmentoDir(1264, 82, [{ r: "Blocos", ic: "blocos" }, { r: "Código", ic: "codigo" }], 1, { h: 36, s: 14 });
  g += painelCodigo(488, 128, 792, 632, CODIGO_LABIRINTO, { s: 17 });
  g += contador(1120, 720, "8 linhas");
  return g;
}

// ---------- Abertura ----------
function abertura(variante, pc = true) {
  const W = pc ? 1280 : 360, H = pc ? 760 : 740;
  let g = `<rect width="${W}" height="${H}" fill="${C.pet}"/><image href="${MARCA.astros}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity=".55"/>`;
  const L = pc ? 220 : 170, lx = W / 2 - L / 2, ly = pc ? 150 : 170;
  if (variante === "A") {
    g += `<image href="${MARCA.intro}" x="${lx}" y="${ly}" width="${L}" height="${L}"/>`;
    g += t(W / 2, ly + L + (pc ? 70 : 60), "PSEUDO games", { s: pc ? 64 : 42, f: "Baloo", w: 800, a: "middle" });
    const [b, bw] = botao(0, 0, "Começar", { ic: "jogar", h: 60, s: 22 });
    g += `<g transform="translate(${W / 2 - bw / 2} ${ly + L + (pc ? 120 : 100)})">${b}</g>`;
    g += t(W / 2, H - 24, "v0.1 · pronto para jogar sem internet", { s: 13, c: C.lavanda, a: "middle", w: 600 });
  } else {
    g += `<image href="${MARCA.intro}" x="${pc ? 80 : W / 2 - 60}" y="${pc ? 60 : 60}" width="${pc ? 150 : 120}" height="${pc ? 150 : 120}"/>`;
    g += t(pc ? 250 : W / 2, pc ? 150 : 230, "PSEUDO games", { s: pc ? 52 : 40, f: "Baloo", w: 800, a: pc ? "start" : "middle" });
    const mx = pc ? 360 : 110, my = pc ? 520 : 520, mt = pc ? 300 : 200;
    g += `<path d="M${mx - mt * 0.9} ${my + mt * 0.42} h${mt * 0.4}" stroke="${C.aqua}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>`;
    g += persEm("metalgabutron", "feliz", mx, my, mt);
    g += pc ? balao(520, 330, 380, ["Bip-bop! Bem-vindo à estação.", "Escolha uma porta e vamos programar!"], { s: 18 }) : balao(120, 300, 228, ["Bip-bop! Bem-vindo", "à estação!"], { s: 16 });
    const [b, bw] = botao(0, 0, "Começar", { ic: "jogar", h: 60, s: 22 });
    g += `<g transform="translate(${pc ? 560 : W / 2 - bw / 2} ${pc ? 480 : 640})">${b}</g>`;
    g += botao(W - (pc ? 120 : 100), 16, "Pular", { tipo: "ter", h: 38, s: 14 })[0];
  }
  return g;
}

// ---------- Estação (mapa dos jogos) ----------
const JOGOS = [
  { id: "fred", nome: "Labirinto", est: 21, ok: true }, { id: "metalgabutron", nome: "Nave", est: 14, ok: true },
  { id: "gojo", nome: "Novelo", est: 5, ok: true }, { id: "abelha", nome: "Abelha", est: 0, ok: true },
  { id: "gabura", nome: "Banda", est: 0, ok: false }, { id: "robo", nome: "Arena", est: 0, ok: false },
];
function topoEstacao(W) {
  let g = `<image href="${MARCA.fav}" x="16" y="14" width="56" height="42"/>` + t(82, 46, "PSEUDO games", { s: 26, f: "Baloo", w: 800 });
  if (W > 600) g += botao(W - 230, 14, "Progresso", { tipo: "sec", ic: "trofeu", h: 42, s: 15 })[0] + botaoIcone(W - 34, 35, "ajustes", { r: 20 });
  else g += botaoIcone(W - 84, 35, "trofeu", { r: 20, tipo: "lima" }) + botaoIcone(W - 34, 35, "ajustes", { r: 20 });
  return g;
}
function porta(x, y, w, h, j, o = {}) {
  const { mostraPers = true } = o;
  const ch = w * 0.22;
  const contorno = `M${x} ${y + h} V${y + ch} L${x + ch} ${y} H${x + w - ch} L${x + w} ${y + ch} V${y + h}`;
  let g = `<path d="${contorno} Z" fill="#0b1c26"/>`;
  g += `<path d="M${x + 10} ${y + h} V${y + ch + 6} L${x + ch + 6} ${y + 10} H${x + w / 2 - 2} V${y + h}Z" fill="${j.ok ? "#163447" : "#121f28"}"/><path d="M${x + w - 10} ${y + h} V${y + ch + 6} L${x + w - ch - 6} ${y + 10} H${x + w / 2 + 2} V${y + h}Z" fill="${j.ok ? "#163447" : "#121f28"}"/>`;
  g += `<path d="${contorno}" fill="none" stroke="${j.ok ? C.violeta : "rgba(201,182,255,.25)"}" stroke-width="5" stroke-linejoin="round"/>`;
  if (j.ok) g += `<path d="${contorno}" fill="none" stroke="${C.lavanda}" stroke-width="1.5" stroke-linejoin="round" opacity=".7" transform="translate(0 0)"/>`;
  if (mostraPers) {
    if (j.id === "robo") g += roboEm(roboA, C.coral, x + w / 2, y + h * 0.5, w * 0.62);
    else g += persEm(j.id, "normal", x + w / 2, y + h * 0.52, w * 0.72);
  }
  if (!j.ok) g += `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 4}" fill="${C.pet}" opacity=".55"/>` + `<circle cx="${x + w / 2}" cy="${y + h * 0.5}" r="${w * 0.16}" fill="${C.pet3}" stroke="rgba(246,243,250,.3)" stroke-width="2"/>` + icone("cadeado", x + w / 2 - w * 0.09, y + h * 0.5 - w * 0.09, w * 0.18, C.lavanda);
  g += t(x + w / 2, y + h + 26, j.nome, { s: Math.max(14, w * 0.12), f: "Baloo", w: 700, a: "middle", c: j.ok ? C.luar : "rgba(246,243,250,.5)" });
  if (j.ok) g += `<polygon points="${estrelaPts(x + w / 2 - 22, y + h + 44, 7, 3.2)}" fill="${C.aqua}"/>` + t(x + w / 2 - 10, y + h + 49, `${j.est}/24`, { s: 13, c: C.aqua });
  return g;
}
function estacaoB1(pc = true) {
  const W = pc ? 1280 : 360, H = pc ? 760 : 740;
  let g = `<rect width="${W}" height="${H}" fill="${C.pet}"/>`;
  // parede com janelas
  g += `<rect x="0" y="70" width="${W}" height="${H * 0.62}" fill="#112a39"/>`;
  for (let i = 0; i < (pc ? 6 : 2); i++) { const wx = 30 + i * (pc ? 210 : 170); g += `<rect x="${wx}" y="92" width="${pc ? 150 : 130}" height="34" rx="17" fill="#081219" stroke="rgba(246,243,250,.15)" stroke-width="2"/>` + `<g transform="translate(${wx} 92)">${fundoEstrelas(pc ? 150 : 130, 34, 5, i + 3)}</g>`; }
  // chão em perspectiva
  const yc = 70 + H * 0.62;
  g += `<rect x="0" y="${yc}" width="${W}" height="${H - yc}" fill="#0a1820"/>`;
  for (let i = -6; i <= 6; i++) g += `<path d="M${W / 2 + i * 60} ${yc} L${W / 2 + i * 260} ${H}" stroke="rgba(79,214,208,.08)" stroke-width="2"/>`;
  g += topoEstacao(W);
  if (pc) {
    JOGOS.forEach((j, i) => (g += porta(44 + i * 202, 176, 160, 250, j)));
    g += persEm("metalgabutron", "feliz", 150, 640, 150) + balao(240, 560, 330, ["Bip-bop! Escolha uma porta."], { s: 17 });
  } else {
    g += porta(28, 170, 140, 230, JOGOS[0]) + porta(196, 170, 140, 230, JOGOS[1]);
    g += `<path d="M352 270 l-8 -10 v20z" fill="${C.lima}"/>`;
    for (let i = 0; i < 6; i++) g += `<circle cx="${135 + i * 18}" cy="480" r="5" fill="${i === 0 ? C.aqua : "rgba(246,243,250,.25)"}"/>`;
    g += persEm("metalgabutron", "feliz", 90, 610, 130) + balao(150, 540, 196, ["Bip-bop! Arraste", "para ver mais portas."], { s: 15 });
  }
  return g;
}
function estacaoB2(pc = true) {
  const W = pc ? 1280 : 360, H = pc ? 760 : 740;
  let g = `<rect width="${W}" height="${H}" fill="${C.pet}"/><image href="${MARCA.astros}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity=".4"/>`;
  g += topoEstacao(W);
  const cx = W / 2, cy = pc ? 420 : 400, R = pc ? 270 : 128, rm = pc ? 74 : 48;
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * (pc ? 0.92 : 1.75)}" fill="none" stroke="rgba(201,182,255,.25)" stroke-width="10"/>`;
  const pos = JOGOS.map((j, i) => { const a = ((-90 + i * 60) * Math.PI) / 180; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * (pc ? 0.92 : 1.75)]; });
  pos.forEach(([x, y]) => (g += `<path d="M${cx} ${cy} L${f1(x)} ${f1(y)}" stroke="#23315e" stroke-width="${pc ? 14 : 9}"/>`));
  g += `<polygon points="${poligono(cx, cy, pc ? 92 : 60, 6, 0)}" fill="#23315e" stroke="${OL}" stroke-width="4"/><polygon points="${poligono(cx, cy, pc ? 70 : 44, 6, 0)}" fill="#0b1430"/>`;
  g += `<image href="${MARCA.fav}" x="${cx - (pc ? 50 : 32)}" y="${cy - (pc ? 38 : 24)}" width="${pc ? 100 : 64}" height="${pc ? 76 : 48}"/>`;
  JOGOS.forEach((j, i) => {
    const [x, y] = pos[i], cid = uid("mod");
    g += `<polygon points="${poligono(x, y, rm, 6, 0)}" fill="${j.ok ? "#163447" : "#121f28"}" stroke="${j.ok ? C.violeta : "rgba(201,182,255,.25)"}" stroke-width="5"/>`;
    g += `<defs><clipPath id="${cid}"><polygon points="${poligono(x, y, rm - 6, 6, 0)}"/></clipPath></defs><g clip-path="url(#${cid})">${j.id === "robo" ? roboEm(roboA, C.coral, x, y + rm * 0.1, rm * 1.7) : persEm(j.id, "normal", x, y + rm * 0.25, rm * 2)}</g>`;
    if (!j.ok) g += `<polygon points="${poligono(x, y, rm - 6, 6, 0)}" fill="${C.pet}" opacity=".6"/>` + icone("cadeado", x - rm * 0.22, y - rm * 0.22, rm * 0.44, C.lavanda);
    const ly = y + rm + (pc ? 26 : 18);
    g += `<rect x="${x - (pc ? 66 : 46)}" y="${ly - (pc ? 19 : 15)}" width="${pc ? 132 : 92}" height="${pc ? 28 : 22}" rx="${pc ? 14 : 11}" fill="${C.pet}" opacity=".85"/>` + t(x, ly, j.ok ? `${j.nome} · ${j.est}/24` : j.nome, { s: pc ? 15 : 11.5, f: "Baloo", a: "middle", c: j.ok ? C.luar : "rgba(246,243,250,.5)" });
  });
  return g;
}

// ---------- Vitória ----------
function vitoriaA() {
  let g = faseCelA({ ex: "comemorando" }) + `<rect width="360" height="740" fill="${C.pet}" opacity=".78"/>`;
  g += `<rect x="24" y="200" width="312" height="356" rx="26" fill="${C.pet3}" stroke="${C.aqua}" stroke-width="2.5"/>`;
  g += persEm("fred", "comemorando", 180, 168, 150);
  g += t(180, 288, "FASE 6!", { s: 40, f: "Lilita", a: "middle", w: 400 });
  g += estrelas(140, 330, 2, 3, 20);
  g += t(180, 378, "5 blocos · pediu 1 dica", { s: 14, c: C.lavanda, a: "middle" });
  const [b1, w1] = botao(0, 0, "Próxima fase", { ic: "jogar", h: 50, s: 18 });
  g += `<g transform="translate(${180 - w1 / 2} 400)">${b1}</g>`;
  const [b2, w2] = botao(0, 0, "Jogar de novo", { tipo: "sec", ic: "recomecar", h: 44, s: 15 });
  g += `<g transform="translate(${180 - w2 / 2} 462)">${b2}</g>`;
  const [b3, w3] = botao(0, 0, "Ver em código", { tipo: "ter", ic: "codigo", h: 36, s: 13 });
  g += `<g transform="translate(${180 - w3 / 2} 514)">${b3}</g>`;
  return g;
}
function vitoriaB() {
  let g = topoFase(360) + `<g transform="translate(8 60)">${palcoLabirinto(344, 380, { ex: "comemorando", rastro: 10 })}</g>`;
  g += `<rect x="0" y="456" width="360" height="300" rx="28" fill="${C.pet3}" stroke="${C.aqua}" stroke-width="2"/><rect x="160" y="466" width="40" height="5" rx="2.5" fill="rgba(246,243,250,.3)"/>`;
  g += t(28, 520, "FASE 6!", { s: 36, f: "Lilita", w: 400 }) + estrelas(216, 506, 2, 3, 16);
  g += t(28, 552, "5 blocos · pediu 1 dica", { s: 14, c: C.lavanda });
  g += botao(24, 580, "Próxima fase", { ic: "jogar", h: 52, s: 18 })[0];
  g += botaoIcone(240, 606, "recomecar", { r: 24 }) + botaoIcone(300, 606, "codigo", { r: 24 });
  g += t(240, 652, "de novo", { s: 11, c: C.lavanda, a: "middle" }) + t(300, 652, "código", { s: 11, c: C.lavanda, a: "middle" });
  return g;
}

// ---------- Dica ----------
function dicaA() {
  let g = faseCelA({ ex: "ideia", destaque: true }) + `<rect x="0" y="60" width="360" height="352" fill="${C.pet}" opacity=".45"/>`;
  g += cracha("fred", "ideia", 52, 300, 36);
  g += balao(20, 104, 320, ["Antes de virar, veja se tem", "caminho à esquerda. O bloco", "\"se\" está em Controle!"], { nome: "DICA 1 DE 3", s: 15 });
  g += botao(40, 236, "Entendi", { h: 40, s: 15 })[0] + botao(160, 236, "Outra dica", { tipo: "ter", h: 40, s: 15 })[0];
  return g;
}
function dicaB() {
  let g = faseCelA({ ex: "ideia" });
  g += `<rect x="12" y="420" width="336" height="150" rx="20" fill="${C.pet3}" stroke="${C.aqua}" stroke-width="2.5"/>`;
  g += icone("dica", 28, 436, 24, C.aqua) + t(60, 454, "Dica 1 de 3", { s: 16, f: "Baloo", w: 800, c: C.aqua });
  for (let i = 0; i < 3; i++) g += `<circle cx="${300 + i * 14}" cy="449" r="5" fill="${i === 0 ? C.aqua : "rgba(246,243,250,.25)"}"/>`;
  g += t(28, 484, "Coloque um \"se\" dentro do repita,", { s: 15 }) + t(28, 506, "logo depois de andar.", { s: 15 });
  g += botao(28, 522, "Entendi", { h: 38, s: 14 })[0] + botao(144, 522, "Outra dica", { tipo: "ter", h: 38, s: 14 })[0];
  g += `<path d="M48 582 h180 v32 h-180z" fill="none" stroke="${C.aqua}" stroke-width="2.5" stroke-dasharray="8 6" rx="8" class="pulsa"/>` + t(60, 603, "se ... então", { s: 13, c: C.aqua });
  return g;
}

// ---------- Opções ----------
function linhaOpcao(y, ic, nome, dir) { return icone(ic, 24, y - 12, 24, C.aqua) + t(60, y + 5, nome, { s: 16, w: 700 }) + dir; }
function opcoesA() {
  let g = `<rect width="360" height="740" fill="${C.pet}"/>` + botaoIcone(30, 32, "voltar", { r: 19 }) + t(62, 40, "Opções", { s: 24, f: "Baloo", w: 800 });
  const grupo = (y, nome) => t(24, y, nome.toUpperCase(), { s: 12, c: C.lavanda, w: 800, extra: 'letter-spacing="1.5"' });
  let y = 96;
  g += grupo(y, "Som"); y += 34;
  g += linhaOpcao(y, "musica", "Música", deslizante(180, y, 100, 0.2) + chave(292, y - 14, true)); y += 48;
  g += linhaOpcao(y, "efeitos", "Efeitos", deslizante(180, y, 100, 0.45) + chave(292, y - 14, true)); y += 48;
  g += linhaOpcao(y, "vozes", "Vozes", deslizante(180, y, 100, 0.8) + chave(292, y - 14, true)); y += 52;
  g += grupo(y, "Legendas"); y += 34;
  g += linhaOpcao(y, "legendas", "Legendas", chave(292, y - 14, true)); y += 44;
  g += t(60, y + 5, "Tamanho", { s: 15, c: C.lavanda }) + segmento(200, y - 16, [{ r: "P" }, { r: "M" }, { r: "G" }], 1, { h: 32, s: 14 })[0]; y += 56;
  g += grupo(y, "Programar"); y += 34;
  g += linhaOpcao(y, "velocidade", "Velocidade", deslizante(200, y, 120, 0.5)); y += 48;
  g += linhaOpcao(y, "zoom", "Blocos maiores", chave(292, y - 14, false)); y += 52;
  g += grupo(y, "Leitura e conforto"); y += 34;
  g += linhaOpcao(y, "leitura", "Fonte de leitura fácil", chave(292, y - 14, false)); y += 48;
  g += linhaOpcao(y, "animacao", "Reduzir animações", chave(292, y - 14, false)); y += 52;
  g += grupo(y, "Idioma"); y += 22;
  g += segmento(24, y, [{ r: "Português" }, { r: "English" }, { r: "Español" }], 0, { h: 36, s: 14 })[0];
  g += t(24, y + 58, "Inglês e espanhol chegam depois.", { s: 12, c: C.lavanda, op: 0.8 });
  return g;
}
function opcoesB() {
  let g = `<rect width="360" height="740" fill="${C.pet}"/>` + botaoIcone(30, 32, "voltar", { r: 19 }) + t(62, 40, "Opções", { s: 24, f: "Baloo", w: 800 });
  const abas = [["som", "Som"], ["legendas", "Legendas"], ["blocos", "Programar"], ["leitura", "Leitura"]];
  abas.forEach(([ic, n], i) => {
    const x = 12 + i * 84, on = i === 0;
    g += `<rect x="${x}" y="70" width="78" height="70" rx="18" fill="${on ? C.aqua : "rgba(246,243,250,.07)"}"/>` + icone(ic, x + 27, 82, 24, on ? C.pet : C.luar) + t(x + 39, 126, n, { s: 12, a: "middle", c: on ? C.pet : C.luar, f: "Baloo" });
  });
  let y = 190;
  for (const [ic, n, v] of [["musica", "Música", 0.2], ["efeitos", "Efeitos", 0.45], ["vozes", "Vozes", 0.8]]) {
    g += `<rect x="12" y="${y - 30}" width="336" height="128" rx="20" fill="${C.pet3}"/>`;
    g += icone(ic, 28, y - 14, 26, C.aqua) + t(64, y + 6, n, { s: 18, f: "Baloo", w: 800 }) + chave(282, y - 10, true);
    g += deslizante(36, y + 52, 200, v) + t(250, y + 57, `${Math.round(v * 100)}%`, { s: 14, c: C.lavanda });
    g += botao(282, y + 36, "Ouvir", { tipo: "ter", h: 32, s: 12 })[0].replace(/x="282"/, 'x="278"');
    y += 146;
  }
  return g;
}

// ---------- Progresso ----------
const PROG = [[3, 3, 3, 2, 3, 3, 2, 2], [3, 2, 3, 3, 2, 1, 0, 0], [3, 2, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], null, null];
function cartaoJogo(x, y, w, h, j, prog) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${C.pet3}"/>`;
  g += j.id === "robo" ? roboEm(roboA, C.coral, x + 70, y + 84, 110) : persEm(j.id, "normal", x + 70, y + 84, 120);
  g += t(x + 140, y + 46, j.nome, { s: 22, f: "Baloo", w: 800 });
  if (!prog) { g += icone("cadeado", x + 140, y + 66, 22, C.lavanda) + t(x + 170, y + 83, "Termine o jogo anterior", { s: 14, c: C.lavanda }); return g + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${C.pet}" opacity=".35"/>`; }
  const tot = prog.reduce((a, b) => a + b, 0), feitas = prog.filter((v) => v > 0).length;
  g += t(x + 140, y + 74, `${feitas} de 8 fases · ${tot}/24`, { s: 14, c: C.lavanda }) + `<polygon points="${estrelaPts(x + 140 + medir(`${feitas} de 8 fases · ${tot}/24`, 14) + 6, y + 69, 7, 3.2)}" fill="${C.aqua}"/>`;
  prog.forEach((v, i) => {
    const bx = x + 140 + i * 28, by = y + 96;
    g += `<rect x="${bx}" y="${by}" width="24" height="34" rx="7" fill="${v ? "rgba(79,214,208,.16)" : "rgba(246,243,250,.06)"}" stroke="${v ? C.aqua : "none"}" stroke-width="1.5"/>` + t(bx + 12, by + 15, String(i + 1), { s: 11, a: "middle", c: v ? C.luar : "rgba(246,243,250,.4)" });
    for (let k = 0; k < 3; k++) g += `<circle cx="${bx + 6 + k * 6}" cy="${by + 26}" r="2.2" fill="${k < v ? C.aqua : "rgba(246,243,250,.2)"}"/>`;
  });
  g += selo(x + w - 40, y + 40, 24, feitas === 8);
  return g;
}
function progressoA() {
  let g = `<rect width="1280" height="760" fill="${C.pet}"/>` + botao(20, 16, "Voltar", { tipo: "sec", ic: "voltar" })[0] + t(156, 48, "Meu progresso", { s: 30, f: "Baloo", w: 800 });
  g += botao(682, 16, "Baixar relatório (PDF)", { ic: "relatorio", h: 46, s: 16 })[0];
  g += botaoIcone(1176, 39, "transferir", { r: 22 }) + botaoIcone(1232, 39, "apagar", { r: 22, tipo: "ter" });
  const tiles = [["estrela", "40 de 144", "estrelas"], ["check", "19 de 48", "fases"], ["velocidade", "1 h 12 min", "jogando"], ["trofeu", "1 de 6", "selos"]];
  tiles.forEach(([ic, v, n], i) => { const x = 20 + i * 312; g += `<rect x="${x}" y="84" width="296" height="84" rx="20" fill="rgba(246,243,250,.05)"/>` + icone(ic, x + 22, 112, 30, C.aqua) + t(x + 70, 124, v, { s: 26, f: "Baloo", w: 800 }) + t(x + 70, 150, n, { s: 14, c: C.lavanda }); });
  JOGOS.forEach((j, i) => (g += cartaoJogo(20 + (i % 3) * 416, 190 + Math.floor(i / 3) * 280, 400, 260, j, PROG[i])));
  return g;
}
function progressoB() {
  let g = `<rect width="1280" height="760" fill="${C.pet}"/>` + botao(20, 16, "Voltar", { tipo: "sec", ic: "voltar" })[0] + t(156, 48, "Meu progresso", { s: 30, f: "Baloo", w: 800 });
  g += t(156, 74, "40 estrelas · 19 de 48 fases · 1 h 12 min", { s: 15, c: C.lavanda });
  let y = 100;
  JOGOS.forEach((j, i) => {
    const p = PROG[i], aberto = i === 1, hh = aberto ? 250 : 78;
    g += `<rect x="20" y="${y}" width="820" height="${hh}" rx="18" fill="${C.pet3}"/>`;
    g += cracha(j.id === "robo" ? "metalgabutron" : j.id, "normal", 60, y + 39, 26);
    g += t(100, y + 46, j.nome, { s: 20, f: "Baloo", w: 800 });
    const feitas = p ? p.filter((v) => v > 0).length : 0;
    g += `<rect x="250" y="${y + 34}" width="300" height="10" rx="5" fill="rgba(246,243,250,.1)"/><rect x="250" y="${y + 34}" width="${300 * feitas / 8}" height="10" rx="5" fill="${C.aqua}"/>`;
    g += p ? t(570, y + 45, `${feitas}/8 fases · ${p.reduce((a, b) => a + b, 0)}/24`, { s: 14, c: C.lavanda }) : icone("cadeado", 570, y + 28, 20, C.lavanda);
    g += icone(aberto ? "fechar" : "mais", 798, y + 28, 22, C.luar);
    if (aberto) {
      const cab = ["Fase", "Estrelas", "Tempo", "Modo"];
      cab.forEach((c, k) => (g += t(100 + k * 160, y + 96, c, { s: 13, c: C.lavanda, w: 800 })));
      [["1. Ir até (3, 2)", 3, "0 min 40 s", "blocos"], ["2. Quadrantes", 2, "1 min 55 s", "blocos"], ["3. Escala", 3, "2 min 10 s", "código"], ["4. Hangar", 3, "3 min 02 s", "código"]].forEach(([f, e, tp, m], k) => {
        const yy = y + 126 + k * 30;
        g += t(100, yy, f, { s: 14 }) + estrelas(268, yy - 5, e, 3, 7) + t(420, yy, tp, { s: 14 }) + t(580, yy, m, { s: 14, c: m === "código" ? C.aqua : C.luar });
      });
    }
    y += hh + 12;
  });
  g += `<rect x="860" y="100" width="400" height="300" rx="20" fill="rgba(246,243,250,.05)"/>`;
  g += t(884, 140, "Relatório", { s: 20, f: "Baloo", w: 800 }) + t(884, 166, "PDF com fases, estrelas e selos.", { s: 14, c: C.lavanda });
  g += botao(884, 190, "Baixar relatório (PDF)", { ic: "relatorio", h: 46, s: 16 })[0];
  g += botao(884, 256, "Levar para outro aparelho", { tipo: "sec", ic: "transferir", h: 42, s: 14 })[0];
  g += botao(884, 320, "Apagar meus dados", { tipo: "ter", ic: "apagar", h: 40, s: 14 })[0];
  return g;
}

// ---------- Confirmação ----------
function confirmacao(variante) {
  let g = `<rect width="560" height="400" fill="#081219"/>` + `<rect x="0" y="0" width="560" height="400" fill="${C.pet}" opacity=".4"/>`;
  const y0 = variante === "B" ? 110 : 70;
  g += `<rect x="40" y="${y0}" width="480" height="260" rx="26" fill="${C.pet3}" stroke="rgba(246,243,250,.15)"/>`;
  if (variante === "B") g += persEm("metalgabutron", "tonto", 280, 70, 130);
  g += t(72, y0 + 58, "Apagar seu progresso?", { s: 28, f: "Baloo", w: 800 });
  g += t(72, y0 + 96, "Estrelas, fases e programas salvos neste", { s: 16, c: C.lavanda }) + t(72, y0 + 120, "aparelho serão apagados. As opções ficam.", { s: 16, c: C.lavanda });
  g += botao(72, y0 + 166, "Sim, apagar", { tipo: "perigo", ic: "apagar", h: 50, s: 17 })[0];
  g += botao(300, y0 + 166, "Cancelar", { h: 50, s: 17 })[0];
  return [560, 400, g];
}

// ---------- Relatório (capa do PDF) ----------
function relatorio(variante) {
  const escuro = variante === "A";
  const fundo = escuro ? C.pet : "#ffffff", txt = escuro ? C.luar : C.tinta, sub = escuro ? C.lavanda : "#5a5170", dest = escuro ? C.aqua : C.verde, cx = escuro ? C.pet3 : "#f1eef7";
  let g = `<rect width="595" height="842" fill="${fundo}"/>`;
  g += `<image href="${escuro ? MARCA.logoEscuro : MARCA.logoClaro}" x="36" y="30" width="96" height="96"/>`;
  g += t(146, 72, "Relatório", { s: 18, c: sub, f: "Baloo" }) + t(146, 104, "PSEUDO games", { s: 34, f: "Baloo", w: 800, c: txt });
  g += `<rect x="36" y="146" width="523" height="96" rx="16" fill="${cx}"/>`;
  [["Nome", "Ana Souza"], ["Turma", "1º Técnico A"], ["Data", "29/11/2026"]].forEach(([k, v], i) => (g += t(56 + i * 174, 182, k, { s: 11, c: sub, w: 800 }) + t(56 + i * 174, 212, v, { s: 17, c: txt, f: "Baloo", w: 700 })));
  [["40", "estrelas de 144"], ["19", "fases de 48"], ["1 h 12", "minutos jogando"]].forEach(([v, n], i) => { const x = 36 + i * 178; g += `<rect x="${x}" y="262" width="167" height="96" rx="16" fill="none" stroke="${dest}" stroke-width="2"/>` + t(x + 18, 312, v, { s: 32, f: "Baloo", w: 800, c: dest }) + t(x + 18, 338, n, { s: 12, c: sub }); });
  g += t(36, 398, "Jogos", { s: 18, f: "Baloo", w: 800, c: txt });
  const linhas = [["Labirinto do Fred", "8/8", "21", "blocos"], ["Nave do MetalgabuTRON", "6/8", "14", "blocos e código"], ["Novelo do Gojo", "2/8", "5", "blocos"], ["Abelha do para", "0/8", "0", "—"], ["Banda do Gabura", "bloqueado", "", ""], ["Arena dos robôs", "bloqueado", "", ""]];
  ["Jogo", "Fases", "Estrelas", "Modo"].forEach((c, k) => (g += t([36, 268, 348, 440][k], 428, c, { s: 11, c: sub, w: 800 })));
  linhas.forEach((l, i) => {
    const y = 456 + i * 30;
    g += `<path d="M36 ${y - 20} H559" stroke="${escuro ? "rgba(246,243,250,.1)" : "#e4dfee"}"/>`;
    l.forEach((v, k) => (g += t([36, 268, 348, 440][k], y, v, { s: 13, c: k === 0 ? txt : sub })));
  });
  g += t(36, 666, "Selos", { s: 18, f: "Baloo", w: 800, c: txt });
  for (let i = 0; i < 6; i++) g += selo(70 + i * 62, 708, 24, i === 0, "estrela", !escuro);
  g += `<rect x="420" y="640" width="139" height="139" rx="14" fill="${escuro ? "#0f2230" : "#f1eef7"}"/>` + `<polygon points="${estrelaPts(489.5, 712, 50, 19)}" fill="none" stroke="${C.coral}" stroke-width="4" stroke-linejoin="round"/>` + t(489.5, 800, "desenho livre do Gojo", { s: 11, c: sub, a: "middle" });
  g += t(36, 814, "Gerado neste aparelho · gaburadigital.github.io/pseudo", { s: 10, c: sub });
  return g;
}

// ---------- Ícone do app ----------
function iconeApp(variante) {
  const fav = variante === "B" ? MARCA.favAqua : MARCA.fav;
  const seloC = (x, y, s) => variante === "C" ? `<rect x="${x - s * 0.36}" y="${y - s * 0.2}" width="${s * 0.72}" height="${s * 0.4}" rx="${s * 0.2}" fill="${C.lima}" stroke="${C.pet}" stroke-width="${s * 0.04}"/>` + icone("codigo", x - s * 0.15, y - s * 0.15, s * 0.3, C.pet, 2.6) : "";
  const app = (x, y, s, redondo) => {
    const cid = uid("ic");
    return `<defs><clipPath id="${cid}">${redondo ? `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2}"/>` : `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.22}"/>`}</clipPath></defs>
<g clip-path="url(#${cid})"><rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${C.pet}"/><image href="${fav}" x="${x + s * 0.12}" y="${y + s * 0.2}" width="${s * 0.76}" height="${s * 0.57}"/>${seloC(x + s * 0.72, y + s * 0.8, s * 0.5)}</g>`;
  };
  let g = `<rect width="900" height="300" rx="18" fill="#081219"/>`;
  g += app(24, 24, 220, false) + t(134, 274, "512 px (app)", { s: 13, c: C.lavanda, a: "middle" });
  g += app(276, 60, 140, true) + t(346, 274, "recorte redondo", { s: 13, c: C.lavanda, a: "middle" });
  g += app(450, 96, 72, false) + t(486, 274, "192 px", { s: 13, c: C.lavanda, a: "middle" });
  // aba do navegador com 32 e 16 px (o símbolo sozinho, sem selo)
  g += `<rect x="560" y="70" width="316" height="44" rx="12" fill="#1c2a34"/><image href="${fav}" x="574" y="80" width="32" height="24"/>` + t(616, 98, "PSEUDO games", { s: 15, c: C.luar });
  g += `<rect x="560" y="140" width="316" height="34" rx="10" fill="#1c2a34"/><image href="${fav}" x="572" y="149" width="21.3" height="16"/>` + t(602, 162, "PSEUDO games", { s: 12, c: C.luar });
  g += t(718, 274, "aba: 32 e 16 px", { s: 13, c: C.lavanda, a: "middle" });
  return [900, 300, g];
}
