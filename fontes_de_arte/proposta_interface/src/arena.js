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
