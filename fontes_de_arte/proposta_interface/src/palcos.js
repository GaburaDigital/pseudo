// palcos.js — o "palco" de cada jogo (a área onde o personagem age), desenhado em (0,0)–(w,h).
"use strict";

function fundoPalco(w, h, id) {
  return `<rect width="${w}" height="${h}" rx="14" fill="#0f2230"/>` + fundoEstrelas(w, h, 18, id);
}

// Jogo 1 — Labirinto do Fred (tubos de hamster, vistos de cima)
function palcoLabirinto(w, h, o = {}) {
  const { ex = "normal", rastro = 3 } = o;
  const n = 6, cel = Math.min(w, h) / (n + 0.6), x0 = (w - cel * n) / 2, y0 = (h - cel * n) / 2;
  const caminho = [[0, 5], [1, 5], [1, 4], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [4, 1], [5, 1], [5, 0]];
  const cx = (c) => x0 + c * cel + cel / 2, cy = (r) => y0 + r * cel + cel / 2;
  let g = fundoPalco(w, h, 3);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g += `<rect x="${f1(x0 + c * cel + 2)}" y="${f1(y0 + r * cel + 2)}" width="${f1(cel - 4)}" height="${f1(cel - 4)}" rx="6" fill="#132b3a"/>`;
  const pts = caminho.map(([c, r]) => `${f1(cx(c))},${f1(cy(r))}`).join(" ");
  g += `<polyline points="${pts}" fill="none" stroke="${C.aqua}" stroke-opacity=".55" stroke-width="${f1(cel * 0.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<polyline points="${pts}" fill="none" stroke="#173a4d" stroke-width="${f1(cel * 0.66)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // anéis do tubo
  caminho.slice(0, -1).forEach(([c, r], i) => {
    const [c2, r2] = caminho[i + 1];
    const mx = (cx(c) + cx(c2)) / 2, my = (cy(r) + cy(r2)) / 2, hor = r === r2;
    g += hor ? `<rect x="${f1(mx - 3)}" y="${f1(my - cel * 0.41)}" width="6" height="${f1(cel * 0.82)}" rx="3" fill="${C.aqua}" opacity=".5"/>` : `<rect x="${f1(mx - cel * 0.41)}" y="${f1(my - 3)}" width="${f1(cel * 0.82)}" height="6" rx="3" fill="${C.aqua}" opacity=".5"/>`;
  });
  // rastro do que já rodou
  for (let i = 1; i <= rastro; i++) g += `<circle cx="${f1(cx(caminho[i][0]))}" cy="${f1(cy(caminho[i][1]))}" r="4" fill="${C.aqua}" opacity=".8"/>`;
  // semente de girassol
  const [gc, gr] = caminho[caminho.length - 1];
  g += `<g transform="rotate(25 ${cx(gc)} ${cy(gr)})"><ellipse cx="${cx(gc)}" cy="${cy(gr)}" rx="${f1(cel * 0.17)}" ry="${f1(cel * 0.28)}" fill="#2a2230" stroke="${OL}" stroke-width="2.5"/><path d="M${cx(gc) - cel * 0.06} ${cy(gr) - cel * 0.2} V${cy(gr) + cel * 0.2} M${cx(gc) + cel * 0.06} ${cy(gr) - cel * 0.2} V${cy(gr) + cel * 0.2}" stroke="${C.luar}" stroke-width="2" opacity=".8"/></g>`;
  const [fc, fr] = caminho[rastro];
  g += persEm("fred", ex, cx(fc), cy(fr) - cel * 0.08, cel * 1.15);
  return g;
}

// Jogo 2 — Nave do MetalgabuTRON (plano cartesiano)
function palcoNave(w, h) {
  const n = 4, cel = Math.min(w, h) / (n * 2 + 1.4), ox = w / 2, oy = h / 2;
  const X = (x) => ox + x * cel, Y = (y) => oy - y * cel;
  let g = fundoPalco(w, h, 11);
  for (let i = -n; i <= n; i++) {
    g += `<path d="M${f1(X(i))} ${f1(Y(n))} V${f1(Y(-n))} M${f1(X(-n))} ${f1(Y(i))} H${f1(X(n))}" stroke="rgba(246,243,250,.08)" stroke-width="1"/>`;
    if (i) g += t(X(i), oy + 15, String(i), { s: 11, c: C.aqua, a: "middle", op: 0.8 }) + t(ox - 8, Y(i) + 4, String(i), { s: 11, c: C.aqua, a: "end", op: 0.8 });
  }
  g += `<path d="M${f1(X(-n))} ${oy} H${f1(X(n) + 8)} M${ox} ${f1(Y(-n))} V${f1(Y(n) - 8)}" stroke="${C.aqua}" stroke-width="2"/>`;
  g += `<polygon points="${X(n) + 14},${oy} ${X(n) + 4},${oy - 5} ${X(n) + 4},${oy + 5}" fill="${C.aqua}"/><polygon points="${ox},${Y(n) - 14} ${ox - 5},${Y(n) - 4} ${ox + 5},${Y(n) - 4}" fill="${C.aqua}"/>`;
  g += t(X(n) + 8, oy - 10, "x", { s: 13, c: C.aqua }) + t(ox + 10, Y(n) - 6, "y", { s: 13, c: C.aqua });
  // asteroides poligonais
  for (const [x, y, r] of [[-2, 2, 0.42], [2, -1, 0.5], [-1, -3, 0.36], [3, 3, 0.4]]) {
    g += `<polygon points="${poligono(X(x), Y(y), cel * r, 7, x * 20)}" fill="#4b3d6b" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${poligono(X(x) - cel * 0.1, Y(y) - cel * 0.08, cel * r * 0.35, 5, 10)}" fill="#3a2f56"/>`;
  }
  // peças perdidas (engrenagens facetadas)
  for (const [x, y] of [[3, 2], [-3, 1]]) {
    g += `<polygon points="${estrelaPts(X(x), Y(y), cel * 0.34, cel * 0.25, 8, 0)}" fill="${C.luar}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${X(x)}" cy="${Y(y)}" r="${f1(cel * 0.1)}" fill="${C.pet}"/>`;
  }
  // a nave: foguetinho com a tela do MetalgabuTRON
  const nx = X(1), ny = Y(2);
  g += `<path d="M${nx - cel * 0.9} ${ny} h${cel * 0.5}" stroke="${C.coral}" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 6"/>
<g transform="translate(${nx} ${ny})"><polygon points="${-cel * 0.42},${-cel * 0.3} ${cel * 0.5},0 ${-cel * 0.42},${cel * 0.3}" fill="#23315e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
<rect x="${-cel * 0.26}" y="${-cel * 0.13}" width="${cel * 0.36}" height="${cel * 0.26}" rx="3" fill="#0e3b23"/><rect x="${-cel * 0.2}" y="${-cel * 0.07}" width="4" height="5" fill="${C.lima}"/><rect x="${-cel * 0.04}" y="${-cel * 0.07}" width="4" height="5" fill="${C.lima}"/>
<polygon points="${-cel * 0.42},${-cel * 0.16} ${-cel * 0.66},0 ${-cel * 0.42},${cel * 0.16}" fill="${C.coral}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
  g += `<rect x="${nx - 34}" y="${ny - cel * 0.72 - 20}" width="68" height="22" rx="11" fill="${C.aqua}"/>` + t(nx, ny - cel * 0.72 - 4, "(1, 2)", { s: 13, c: C.pet, a: "middle", f: "Baloo" });
  return g;
}

// Jogo 3 — Novelo do Gojo (tartaruga)
function palcoNovelo(w, h) {
  let g = fundoPalco(w, h, 21);
  const cx = w / 2, cy = h / 2 + 6, R = Math.min(w, h) * 0.36;
  // estrela de 5 pontas "de uma vez só" (como a tartaruga desenha): pontas 0 → 2 → 4 → 1 → 3 → 0
  const pt = (i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  g += `<polygon points="${[0, 2, 4, 1, 3].map(pt).map(([x, y]) => f1(x) + "," + f1(y)).join(" ")}" fill="none" stroke="${C.lavanda}" stroke-width="3" stroke-dasharray="8 8" stroke-linejoin="round" opacity=".8"/>`;
  const ordem = [0, 2, 4, 1].map(pt);
  g += `<polyline points="${ordem.map(([x, y]) => f1(x) + "," + f1(y)).join(" ")}" fill="none" stroke="${C.coral}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  const [ux, uy] = ordem[ordem.length - 1];
  g += persEm("gojo", "normal", ux + 30, uy - 4, Math.min(w, h) * 0.3);
  g += `<rect x="12" y="12" width="98" height="26" rx="13" fill="rgba(246,243,250,.08)"/>` + t(24, 30, "faltam 2 linhas", { s: 12, c: C.lavanda });
  return g;
}

// Jogo 4 — Abelha do para (flores numeradas + colmeia hexagonal)
function palcoAbelha(w, h, quem = "abelha") {
  let g = fundoPalco(w, h, 31);
  const hx = w * 0.13, hy = h * 0.32, hr = Math.min(w, h) * 0.075;
  for (const [dx, dy] of [[0, 0], [1.75, 0], [0.87, 1.5], [-0.87, 1.5], [0.87, -1.5]]) g += `<polygon points="${poligono(hx + dx * hr, hy + dy * hr, hr, 6, 30)}" fill="#f2b33d" stroke="${OL}" stroke-width="2.5"/>`;
  const nf = 6, y = h * 0.74;
  for (let i = 1; i <= nf; i++) {
    const x = w * 0.14 + (i - 1) * (w * 0.76) / (nf - 1), r = Math.min(w, h) * 0.06, cor = i % 2 ? C.lavanda : C.coral, colhida = i < 3;
    g += `<path d="M${x} ${y + r} V${h - 12}" stroke="#2f8a2a" stroke-width="4"/>`;
    for (let p = 0; p < 6; p++) { const a = (p * 60 * Math.PI) / 180; g += `<polygon points="${poligono(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.55, 4, p * 60)}" fill="${cor}" stroke="${OL}" stroke-width="2" opacity="${colhida ? 0.45 : 1}"/>`; }
    g += `<polygon points="${poligono(x, y, r * 0.5, 6)}" fill="#f2b33d" stroke="${OL}" stroke-width="2"/>`;
    g += `<circle cx="${x}" cy="${y - r * 2.1}" r="11" fill="${i === 3 ? C.aqua : "rgba(246,243,250,.12)"}"/>` + t(x, y - r * 2.1 + 4.5, String(i), { s: 13, a: "middle", c: i === 3 ? C.pet : C.luar, f: "Baloo" });
  }
  const bx = w * 0.14 + 2 * (w * 0.76) / (nf - 1), by = h * 0.36;
  g += persEm(quem, "feliz", bx, by, Math.min(w, h) * 0.3);
  g += `<rect x="${bx + 30}" y="${by - 58}" width="58" height="26" rx="13" fill="${C.aqua}" stroke="${OL}" stroke-width="2"/>` + t(bx + 59, by - 40, "i = 3", { s: 14, a: "middle", c: C.pet, f: "Baloo" });
  return g;
}

// Jogo 5 — Banda do Gabura
function palcoBanda(w, h) {
  let g = `<rect width="${w}" height="${h}" rx="14" fill="#0f2230"/>`;
  g += `<polygon points="${w * 0.2},0 ${w * 0.32},0 ${w * 0.5},${h * 0.7} ${w * 0.3},${h * 0.7}" fill="${C.violeta}" opacity=".18"/><polygon points="${w * 0.68},0 ${w * 0.8},0 ${w * 0.7},${h * 0.7} ${w * 0.5},${h * 0.7}" fill="${C.aqua}" opacity=".14"/>`;
  g += `<rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.12}" fill="#173244"/>`;
  for (const x of [w * 0.08, w * 0.82]) g += `<rect x="${x}" y="${h * 0.34}" width="${w * 0.1}" height="${h * 0.3}" rx="6" fill="#23315e" stroke="${OL}" stroke-width="3"/><circle cx="${x + w * 0.05}" cy="${h * 0.44}" r="${w * 0.03}" fill="${OL}"/><circle cx="${x + w * 0.05}" cy="${h * 0.56}" r="${w * 0.02}" fill="${OL}"/>`;
  g += persEm("gabura", "feliz", w * 0.5, h * 0.44, h * 0.42);
  // notas subindo (formas geométricas)
  for (const [x, y, cor] of [[0.3, 0.2, C.aqua], [0.66, 0.14, C.lavanda], [0.72, 0.32, C.aqua]]) g += `<g transform="translate(${w * x} ${h * y})"><ellipse cx="0" cy="12" rx="8" ry="6" transform="rotate(-20 0 12)" fill="${cor}" stroke="${OL}" stroke-width="2"/><path d="M7 10 V-10 L16 -6" fill="none" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const nomes = ["dó", "ré", "mi", "fá", "sol", "lá", "si", "dó"], kw = (w - 24) / 8, ky = h * 0.76;
  nomes.forEach((nm, i) => {
    const on = i === 2;
    g += `<rect x="${12 + i * kw}" y="${ky}" width="${kw - 4}" height="${h * 0.2}" rx="6" fill="${on ? C.aqua : C.luar}" stroke="${OL}" stroke-width="2.5"/>` + t(12 + i * kw + (kw - 4) / 2, ky + h * 0.2 - 10, nm, { s: 12, a: "middle", c: C.tinta, f: "Baloo" });
  });
  return g;
}

// Jogo 6 — Arena dos robôs
function palcoArena(w, h, estilo = roboA) {
  let g = `<rect width="${w}" height="${h}" rx="14" fill="#0f2230"/>`;
  const L = Math.min(w, h) - 24, x0 = (w - L) / 2, y0 = (h - L) / 2;
  g += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" rx="8" fill="#10283a" stroke="${C.luar}" stroke-opacity=".5" stroke-width="2.5"/>`;
  for (let i = 1; i < 10; i++) g += `<path d="M${x0 + (L * i) / 10} ${y0} V${y0 + L} M${x0} ${y0 + (L * i) / 10} H${x0 + L}" stroke="rgba(246,243,250,.06)"/>`;
  const ax = x0 + L * 0.28, ay = y0 + L * 0.7, bx = x0 + L * 0.72, by = y0 + L * 0.3;
  // cone do escaneamento
  const ang = Math.atan2(by - ay, bx - ax), d = L * 0.75, ab = 0.18;
  g += `<polygon points="${ax},${ay} ${f1(ax + Math.cos(ang - ab) * d)},${f1(ay + Math.sin(ang - ab) * d)} ${f1(ax + Math.cos(ang + ab) * d)},${f1(ay + Math.sin(ang + ab) * d)}" fill="${C.aqua}" opacity=".14" stroke="${C.aqua}" stroke-opacity=".5"/>`;
  g += `<path d="M${f1(ax + Math.cos(ang) * L * 0.2)} ${f1(ay + Math.sin(ang) * L * 0.2)} L${f1(ax + Math.cos(ang) * L * 0.36)} ${f1(ay + Math.sin(ang) * L * 0.36)}" stroke="${C.coral}" stroke-width="3" stroke-dasharray="3 5"/><circle cx="${f1(ax + Math.cos(ang) * L * 0.4)}" cy="${f1(ay + Math.sin(ang) * L * 0.4)}" r="5" fill="${C.coral}" stroke="${OL}" stroke-width="2"/>`;
  g += roboEm(estilo, C.aqua, ax, ay, L * 0.22) + roboEm(estilo, C.coral, bx, by, L * 0.22);
  const barra = (x, y, nome, cor, v) => `<rect x="${x}" y="${y}" width="96" height="8" rx="4" fill="rgba(246,243,250,.12)"/><rect x="${x}" y="${y}" width="${96 * v}" height="8" rx="4" fill="${cor}"/>` + t(x, y - 5, nome, { s: 11, c: cor });
  g += barra(x0 + 10, y0 + 22, "Você", C.aqua, 0.8) + barra(x0 + L - 106, y0 + 22, "Pateta", C.coral, 0.45);
  return g;
}

const PALCOS = [
  ["Labirinto do Fred", (w, h) => palcoLabirinto(w, h)],
  ["Nave do MetalgabuTRON", palcoNave],
  ["Novelo do Gojo", palcoNovelo],
  ["Abelha do para", (w, h) => palcoAbelha(w, h)],
  ["Banda do Gabura", palcoBanda],
  ["Arena dos robôs", (w, h) => palcoArena(w, h)],
];
