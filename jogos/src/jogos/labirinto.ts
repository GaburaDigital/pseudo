// labirinto.ts — Jogo 1: Labirinto do Fred. O hamster anda por tubos (vistos de cima) até a semente.
// Ensina sequência, repita, se/senão, repita até e enquanto (algoritmo da mão na parede).
import type { Extension } from "../../../src/index.js";
import { PERS, C, OL, estrelaPts, fundoEstrelas } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { sons } from "../nucleo/sons.js";

/** Mapa em texto: "." caminho, "#" parede, "S" início, "G" semente. dir: 0 norte, 1 leste, 2 sul, 3 oeste. */
export interface Mapa { linhas?: string[]; dir: number; sorteado?: boolean }
type Fase = FaseDef<Mapa>;

const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const INICIAL = "quando inicio faca\nfim";
const MOV = ["--Movimento", "andar()", "virar_esquerda()", "virar_direita()"];

export const FASES: Fase[] = ([
  { numero: 1, titulo: "Reta de 2 casas", objetivo: "Leve o Fred até a semente.", blocos: ["--Movimento", "andar()"], limite: 2,
    dicas: ["Arraste o bloco andar para dentro do \"quando iniciar\".", "Conte as casas até a semente. Cada andar leva o Fred uma casa."],
    solucao: "quando inicio faca\n    andar()\n    andar()\nfim", dados: { linhas: ["S.G"], dir: 1 } },
  { numero: 2, titulo: "Reta e uma curva", objetivo: "Leve o Fred até a semente.", blocos: MOV, limite: 5,
    dicas: ["Conte quantas casas o Fred anda antes da curva.", "Olhe para onde o Fred está virado: a curva fica do lado direito ou do lado esquerdo dele?"],
    solucao: "quando inicio faca\n    andar()\n    andar()\n    virar_direita()\n    andar()\n    andar()\nfim", dados: { linhas: ["S..", "##.", "##G"], dir: 1 } },
  { numero: 3, titulo: "Escada em zigue-zague", objetivo: "Leve o Fred até a semente.", blocos: MOV, limite: 9,
    dicas: ["Vá por partes: um degrau de cada vez.", "Repare que as viradas se alternam a cada degrau."],
    solucao: "quando inicio faca\n    andar()\n    virar_direita()\n    andar()\n    virar_esquerda()\n    andar()\n    virar_direita()\n    andar()\n    virar_esquerda()\n    andar()\nfim", dados: { linhas: ["S.##", "#..#", "##.G"], dir: 1 } },
  { numero: 4, titulo: "Corredor comprido", objetivo: "Leve o Fred até a semente usando no máximo 2 blocos.", blocos: [...MOV, "--Controle", "repita 3 vezes\nfim"], limite: 2,
    dicas: ["Muitos blocos andar funcionam, mas dá para usar só 2 blocos.", "O bloco repita faz o que está dentro dele várias vezes. Quantas casas tem o corredor?"],
    solucao: "quando inicio faca\n    repita 6 vezes\n        andar()\n    fim\nfim", dados: { linhas: ["S.....G"], dir: 1 } },
  { numero: 5, titulo: "Em volta da caixa", objetivo: "Contorne a caixa até a semente usando no máximo 4 blocos.", blocos: [...MOV, "--Controle", "repita 3 vezes\nfim"], limite: 4,
    dicas: ["O caminho tem um pedaço que se repete. Qual é?", "Coloque o pedaço que se repete dentro do repita. Quantas vezes ele acontece?"],
    solucao: "quando inicio faca\n    repita 3 vezes\n        andar()\n        andar()\n        virar_direita()\n    fim\nfim", dados: { linhas: ["...", ".#.", "S#G"], dir: 0 } },
  { numero: 6, titulo: "Caminho em espiral", objetivo: "Leve o Fred até a semente. Use o \"repita até\" e o \"se\".", limite: 5,
    blocos: [...MOV, "--Controle", "repita ate chegou()\nfim", "se caminho_a_esquerda() entao\nfim", "--Sensores", "?caminho_a_esquerda()", "?caminho_a_direita()", "?chegou()"],
    dicas: ["O Fred precisa continuar até chegar à semente.", "Em toda curva deste caminho o Fred vira para o mesmo lado. Como ele sabe a hora de virar?"],
    solucao: "quando inicio faca\n    repita ate chegou()\n        andar()\n        se caminho_a_esquerda() entao\n            virar_esquerda()\n        fim\n    fim\nfim",
    dados: { linhas: ["S######", ".######", ".#.....", ".#.###.", ".#G###.", ".#####.", "......."], dir: 2 } },
  { numero: 7, titulo: "Bifurcações", objetivo: "Leve o Fred até a semente sem entrar nos becos.", limite: 7,
    blocos: [...MOV, "--Controle", "repita ate chegou()\nfim", "se caminho_a_frente() entao\nsenao\nfim", "--Sensores", "?caminho_a_frente()", "?caminho_a_esquerda()", "?caminho_a_direita()", "?chegou()"],
    dicas: ["Quando não dá para seguir em frente, o Fred precisa virar.", "O se/senão escolhe entre duas ações. O que o Fred faz quando tem caminho à frente? E quando não tem?"],
    solucao: "quando inicio faca\n    repita ate chegou()\n        se caminho_a_frente() entao\n            andar()\n        senao\n            virar_direita()\n        fim\n    fim\nfim",
    dados: { linhas: ["##.###", ".....#", ".###.#", "...#..", ".###G#", "S#####"], dir: 0 } },
  { numero: 8, titulo: "Labirinto que muda", objetivo: "O labirinto muda a cada vez. Faça um programa que sempre chega.", limite: 8,
    blocos: [...MOV, "--Controle", "enquanto nao chegou() faca\nfim", "se caminho_a_esquerda() entao\nfim", "se caminho_a_frente() entao\nsenao\nfim", "--Sensores", "?caminho_a_frente()", "?caminho_a_esquerda()", "?caminho_a_direita()", "?chegou()"],
    dicas: ["O labirinto muda toda vez: o programa precisa de uma regra que funcione sempre.", "Imagine que o Fred anda com a mão encostada na parede da esquerda, sem nunca soltar."],
    solucao: "quando inicio faca\n    enquanto nao chegou() faca\n        se caminho_a_esquerda() entao\n            virar_esquerda()\n        fim\n        se caminho_a_frente() entao\n            andar()\n        senao\n            virar_direita()\n        fim\n    fim\nfim",
    dados: { dir: 0, sorteado: true } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

// ------------------------------------------------------------
// Labirinto sorteado (fase 8): labirinto "perfeito" 7 × 7 (sempre há um único caminho)
// ------------------------------------------------------------
export function sortearLabirinto(semente: number): Mapa {
  let s = semente >>> 0 || 1;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const N = 7, g = Array.from({ length: N }, () => Array(N).fill("#"));
  const pilha: [number, number][] = [[0, 6]];
  g[6][0] = ".";
  while (pilha.length) {
    const [x, y] = pilha[pilha.length - 1];
    const viz = [0, 1, 2, 3].map((d) => [x + DX[d] * 2, y + DY[d] * 2, d]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < N && ny < N && g[ny][nx] === "#");
    if (!viz.length) { pilha.pop(); continue; }
    const [nx, ny, d] = viz[Math.floor(r() * viz.length)];
    g[y + DY[d]][x + DX[d]] = ".";
    g[ny][nx] = ".";
    pilha.push([nx, ny]);
  }
  g[6][0] = "S";
  g[0][6] = "G";
  const dir = g[5][0] !== "#" ? 0 : 1;
  return { linhas: g.map((l) => l.join("")), dir };
}

// ------------------------------------------------------------
// Mundo: a lógica (sem desenho). Os testes usam só esta parte.
// ------------------------------------------------------------
export class Mundo {
  linhas: string[] = [];
  x = 0; y = 0; dir = 1; gx = 0; gy = 0;
  bateu = false;
  passos: [number, number][] = [];
  constructor(public mapa: Mapa, semente = 1) { this.reiniciar(semente); }
  reiniciar(semente = 1) {
    const m = this.mapa.sorteado ? sortearLabirinto(semente) : this.mapa;
    this.linhas = m.linhas!;
    this.dir = m.dir;
    this.bateu = false;
    this.linhas.forEach((l, y) => [...l].forEach((ch, x) => {
      if (ch === "S") { this.x = x; this.y = y; }
      if (ch === "G") { this.gx = x; this.gy = y; }
    }));
    this.passos = [[this.x, this.y]];
  }
  get w() { return Math.max(...this.linhas.map((l) => l.length)); }
  get h() { return this.linhas.length; }
  livre(x: number, y: number) { const ch = this.linhas[y]?.[x]; return ch !== undefined && ch !== "#"; }
  caminho(rel: number) { const d = (this.dir + rel + 4) % 4; return this.livre(this.x + DX[d], this.y + DY[d]); }
  chegou() { return this.x === this.gx && this.y === this.gy; }
  /** Anda uma casa. Devolve false se bateu na parede. */
  andar(): boolean {
    const nx = this.x + DX[this.dir], ny = this.y + DY[this.dir];
    if (!this.livre(nx, ny)) { this.bateu = true; return false; }
    this.x = nx; this.y = ny;
    this.passos.push([nx, ny]);
    return true;
  }
  virar(rel: 1 | -1) { this.dir = (this.dir + rel + 4) % 4; }
}

// ------------------------------------------------------------
// Comandos para o motor PSEUDO (nomes nos 3 idiomas; blocos em azul de movimento e sensores)
// ------------------------------------------------------------
export function extensoesLabirinto(ctl: Controle, palco: () => PalcoLabirinto | Palco, mundoDe?: () => Mundo): Extension[] {
  const m = () => (mundoDe ? mundoDe() : (palco() as PalcoLabirinto).mundo);
  const p = () => palco() as PalcoLabirinto;
  const mov: Extension = {
    id: "labirinto", names: { pt: "labirinto", en: "maze", es: "laberinto" }, color: "#4C97FF", categoria: "screen",
    functions: [
      { id: "move", names: { pt: "andar", en: "move", es: "avanzar" }, block: { pt: "andar", en: "move forward", es: "avanzar" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { const ok = m().andar(); if (!ok) { p().animarBatida?.(); return "falhou"; } p().animarPasso?.(); return 0.42; }) },
      { id: "turn_left", names: { pt: "virar_esquerda", en: "turn_left", es: "girar_izquierda" }, block: { pt: "virar à esquerda", en: "turn left", es: "girar a la izquierda" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { m().virar(-1); p().animarVirada?.(); return 0.3; }) },
      { id: "turn_right", names: { pt: "virar_direita", en: "turn_right", es: "girar_derecha" }, block: { pt: "virar à direita", en: "turn right", es: "girar a la derecha" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { m().virar(1); p().animarVirada?.(); return 0.3; }) },
    ],
  };
  const sen: Extension = {
    id: "labirinto_sensores", names: { pt: "sensores", en: "sensors", es: "sensores" }, color: "#5CB1D6", categoria: "sensing",
    functions: [
      { id: "path_ahead", names: { pt: "caminho_a_frente", en: "path_ahead", es: "camino_adelante" }, block: { pt: "caminho à frente?", en: "path ahead?", es: "¿camino adelante?" }, returns: "boolean",
        run: (_a, ctx) => ctl.sensor(ctx.node, m().caminho(0)) },
      { id: "path_left", names: { pt: "caminho_a_esquerda", en: "path_left", es: "camino_izquierda" }, block: { pt: "caminho à esquerda?", en: "path to the left?", es: "¿camino a la izquierda?" }, returns: "boolean",
        run: (_a, ctx) => ctl.sensor(ctx.node, m().caminho(-1)) },
      { id: "path_right", names: { pt: "caminho_a_direita", en: "path_right", es: "camino_derecha" }, block: { pt: "caminho à direita?", en: "path to the right?", es: "¿camino a la derecha?" }, returns: "boolean",
        run: (_a, ctx) => ctl.sensor(ctx.node, m().caminho(1)) },
      { id: "arrived", names: { pt: "chegou", en: "arrived", es: "llego" }, block: { pt: "chegou?", en: "arrived?", es: "¿llegó?" }, returns: "boolean",
        run: (_a, ctx) => ctl.sensor(ctx.node, m().chegou()) },
    ],
  };
  return [mov, sen];
}

// ------------------------------------------------------------
// Palco: desenho em SVG, com animação suave entre as casas
// ------------------------------------------------------------
const CEL = 64;
const NS = "http://www.w3.org/2000/svg";

export class PalcoLabirinto implements Palco {
  mundo: Mundo;
  svg: SVGSVGElement;
  private fred!: SVGGElement;
  private seta!: SVGGElement;
  private rastro!: SVGGElement;
  private ex = "normal";
  // posição desenhada (anima até a do mundo)
  private px = 0; private py = 0; private pang = 0;
  private de = { x: 0, y: 0, a: 0 }; private para = { x: 0, y: 0, a: 0 };
  private t = 1; private dur = 0.3; private batida = 0;
  private tempoReacao = 0;

  constructor(private el: HTMLElement, private fase: Fase) {
    this.mundo = new Mundo(fase.dados);
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    el.appendChild(this.svg);
    this.desenharMapa();
  }

  reiniciar(semente = Date.now()) {
    this.mundo.reiniciar(semente);
    this.ex = "normal";
    this.desenharMapa();
  }

  private desenharMapa() {
    const m = this.mundo;
    // pelo menos 3 casas de altura e de largura, para não virar uma tirinha
    const W = Math.max(m.w, 3), H = Math.max(m.h, 3), ox = Math.floor((W - m.w) / 2), oy = Math.floor((H - m.h) / 2);
    const pad = 18, VW = W * CEL + pad * 2, VH = H * CEL + pad * 2;
    this.svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
    const X = (x: number) => pad + (x + ox) * CEL + CEL / 2, Y = (y: number) => pad + (y + oy) * CEL + CEL / 2;
    this.X = X; this.Y = Y;
    let g = `<rect width="${VW}" height="${VH}" rx="16" fill="#0f2230"/>` + fundoEstrelas(VW, VH, 14, m.h * 7 + m.w);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g += `<rect x="${pad + x * CEL + 3}" y="${pad + y * CEL + 3}" width="${CEL - 6}" height="${CEL - 6}" rx="8" fill="#132b3a"/>`;
    // tubos: primeiro a borda aqua, depois o miolo escuro (casas e ligações entre vizinhas)
    const pecas = (k: number, cor: string, op = 1) => {
      let s = "";
      m.linhas.forEach((l, y) => [...l].forEach((ch, x) => {
        if (ch === "#") return;
        s += `<rect x="${X(x) - CEL * k / 2}" y="${Y(y) - CEL * k / 2}" width="${CEL * k}" height="${CEL * k}" rx="${CEL * k / 2.2}" fill="${cor}" opacity="${op}"/>`;
        if (m.livre(x + 1, y)) s += `<rect x="${X(x)}" y="${Y(y) - CEL * k / 2}" width="${CEL}" height="${CEL * k}" fill="${cor}" opacity="${op}"/>`;
        if (m.livre(x, y + 1)) s += `<rect x="${X(x) - CEL * k / 2}" y="${Y(y)}" width="${CEL * k}" height="${CEL}" fill="${cor}" opacity="${op}"/>`;
      }));
      return s;
    };
    g += `<g opacity=".55">${pecas(0.8, C.aqua)}</g>` + pecas(0.66, "#173a4d");
    // anéis do tubo entre as casas
    m.linhas.forEach((l, y) => [...l].forEach((ch, x) => {
      if (ch === "#") return;
      if (m.livre(x + 1, y)) g += `<rect x="${X(x) + CEL / 2 - 3}" y="${Y(y) - CEL * 0.41}" width="6" height="${CEL * 0.82}" rx="3" fill="${C.aqua}" opacity=".5"/>`;
      if (m.livre(x, y + 1)) g += `<rect x="${X(x) - CEL * 0.41}" y="${Y(y) + CEL / 2 - 3}" width="${CEL * 0.82}" height="6" rx="3" fill="${C.aqua}" opacity=".5"/>`;
    }));
    // semente de girassol
    const sx = X(m.gx), sy = Y(m.gy);
    g += `<g class="semente" transform="rotate(25 ${sx} ${sy})"><ellipse cx="${sx}" cy="${sy}" rx="${CEL * 0.16}" ry="${CEL * 0.27}" fill="#2a2230" stroke="${OL}" stroke-width="2.5"/><path d="M${sx - 4} ${sy - 12} V${sy + 12} M${sx + 4} ${sy - 12} V${sy + 12}" stroke="${C.luar}" stroke-width="2" opacity=".8"/></g>`;
    this.svg.innerHTML = g + `<g class="rastro"></g><g class="seta"><polygon points="0,-9 9,0 0,9" fill="${C.aqua}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g><g class="fred"></g>`;
    this.rastro = this.svg.querySelector(".rastro")!;
    this.seta = this.svg.querySelector(".seta")!;
    this.fred = this.svg.querySelector(".fred")!;
    this.px = m.x; this.py = m.y; this.pang = m.dir * 90;
    this.de = this.para = { x: m.x, y: m.y, a: this.pang };
    this.t = 1; this.batida = 0;
    this.desenharFred();
    this.posicionar();
  }
  private X = (x: number) => x;
  private Y = (y: number) => y;

  private desenharFred() {
    this.fred.innerHTML = `<g transform="translate(${-CEL * 0.6} ${-CEL * 0.66}) scale(${(CEL * 1.2) / 200})">${PERS.fred(this.ex)}</g>`;
  }
  reagir(ex: string) {
    if (ex === this.ex) return;
    this.ex = ex;
    this.desenharFred();
    this.tempoReacao = ex === "tonto" ? 1.2 : 0;
  }

  // chamados pelos comandos, logo depois de o mundo mudar
  animarPasso() {
    sons.passo();
    this.de = { x: this.px, y: this.py, a: this.pang };
    this.para = { x: this.mundo.x, y: this.mundo.y, a: this.pang };
    this.t = 0; this.dur = 0.42;
    const [x, y] = this.mundo.passos[this.mundo.passos.length - 2] ?? [this.mundo.x, this.mundo.y];
    const ns = document.createElementNS(NS, "circle");
    ns.setAttribute("cx", String(this.X(x))); ns.setAttribute("cy", String(this.Y(y))); ns.setAttribute("r", "4.5");
    ns.setAttribute("fill", C.aqua);
    this.rastro.appendChild(ns);
  }
  animarVirada() {
    sons.virar();
    // gira pelo caminho mais curto
    let alvo = this.mundo.dir * 90;
    while (alvo - this.pang > 180) alvo -= 360;
    while (this.pang - alvo > 180) alvo += 360;
    this.de = { x: this.px, y: this.py, a: this.pang };
    this.para = { x: this.px, y: this.py, a: alvo };
    this.t = 0; this.dur = 0.3;
  }
  animarBatida() {
    sons.boing();
    this.batida = 1;
    this.reagir("tonto");
    setTimeout(() => sons.tonto(), 250);
  }

  quadro(dt: number) {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / this.dur);
      const k = this.t < 0.5 ? 2 * this.t * this.t : 1 - (-2 * this.t + 2) ** 2 / 2;
      this.px = this.de.x + (this.para.x - this.de.x) * k;
      this.py = this.de.y + (this.para.y - this.de.y) * k;
      this.pang = this.de.a + (this.para.a - this.de.a) * k;
    }
    if (this.batida > 0) this.batida = Math.max(0, this.batida - dt * 2.2);
    if (this.tempoReacao > 0) { this.tempoReacao -= dt; if (this.tempoReacao <= 0 && this.ex === "tonto") this.reagir("normal"); }
    this.posicionar();
  }

  private posicionar() {
    const rad = ((this.pang - 90) * Math.PI) / 180;
    // a batida empurra o Fred um pouco para a parede e ele volta
    const empurra = Math.sin(this.batida * Math.PI) * 0.28;
    const fx = this.X(this.px + Math.cos(rad) * empurra), fy = this.Y(this.py + Math.sin(rad) * empurra);
    const andando = this.t < 1 && (this.para.x !== this.de.x || this.para.y !== this.de.y);
    const pulo = andando ? -Math.sin(this.t * Math.PI) * 6 : 0;
    this.fred.setAttribute("transform", `translate(${fx.toFixed(1)} ${(fy + pulo).toFixed(1)})`);
    this.seta.setAttribute("transform", `translate(${(fx + Math.cos(rad) * CEL * 0.5).toFixed(1)} ${(fy + Math.sin(rad) * CEL * 0.5).toFixed(1)}) rotate(${(this.pang - 90).toFixed(1)})`);
  }

  venceu() { return this.mundo.chegou(); }
  quaseLa() { return "O Fred parou antes da semente. Falta um pouquinho!"; }
  destruir() { this.svg.remove(); }
}

export const LABIRINTO: JogoDef<Mapa> = {
  id: "labirinto", nome: "Labirinto do Fred", curto: "Labirinto", personagem: "fred",
  fases: FASES,
  extensoes: (c, palco) => extensoesLabirinto(c, palco as () => PalcoLabirinto),
  criarPalco: (el, fase) => new PalcoLabirinto(el, fase),
};

// usado pela capa da estação/progresso
export const corDoJogo = C.aqua;
export { estrelaPts };
