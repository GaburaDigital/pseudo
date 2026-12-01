// novelo.ts — Jogo 3: Novelo do Gojo. O gato corre puxando um novelo e o fio vira desenho
// (tartaruga, com os mesmos comandos do editor PSEUDO). Ensina ângulos, laços e laços aninhados.
import { Pseudo, type Extension } from "../../../src/index.js";
import { corCSS } from "../../../editor/libs.js";
import { PERS, C } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { sons } from "../nucleo/sons.js";

export interface MapaNovelo { h?: number; livre?: boolean }
type Fase = FaseDef<MapaNovelo>;
type Seg = { x1: number; y1: number; x2: number; y2: number; cor: string };
const LIMITE = 230; // o tapete vai de -230 a 230
const COR_FIO = C.coral;

const INICIAL = "quando inicio faca\nfim";
const BASE = ["--Movimento", "avance(100)", "direita(90)"];
const GIROS = ["--Movimento", "avance(100)", "direita(90)", "esquerda(90)"];
export const FASES_NOVELO: Fase[] = ([
  { numero: 1, titulo: "Linha e curva", objetivo: "Cubra a figura tracejada com o fio do novelo.", blocos: BASE, limite: 3,
    dicas: ["O avance faz o Gojo correr para a frente. O direita gira ele no lugar.", "Repare no canto da figura: é um ângulo reto, de 90 graus."],
    solucao: "quando inicio faca\n    avance(120)\n    direita(90)\n    avance(120)\nfim", dados: {} },
  { numero: 2, titulo: "Quadrado", objetivo: "Desenhe o quadrado usando no máximo 3 blocos.", blocos: [...BASE, "--Controle", "repita 3 vezes\nfim"], limite: 3,
    dicas: ["Um quadrado tem 4 lados iguais e 4 cantos iguais.", "O repita faz os blocos de dentro várias vezes. Quantas vezes o Gojo corre e vira?"],
    solucao: "quando inicio faca\n    repita 4 vezes\n        avance(150)\n        direita(90)\n    fim\nfim", dados: {} },
  { numero: 3, titulo: "Hexágono", objetivo: "Desenhe o hexágono (6 lados) com o repita.", blocos: [...GIROS, "--Controle", "repita 3 vezes\nfim"], limite: 3,
    dicas: ["Para fechar uma figura, o Gojo dá uma volta inteira: 360 graus somando todos os cantos.", "Divida 360 pelo número de lados para achar o giro de cada canto."],
    solucao: "quando inicio faca\n    repita 6 vezes\n        avance(100)\n        esquerda(60)\n    fim\nfim", dados: {} },
  { numero: 4, titulo: "Escada", objetivo: "Desenhe a escada usando no máximo 5 blocos.", blocos: [...GIROS, "--Controle", "repita 3 vezes\nfim"], limite: 5,
    dicas: ["Cada degrau tem um pedaço para cima e um pedaço para o lado.", "Monte um degrau só e coloque dentro do repita."],
    solucao: "quando inicio faca\n    repita 4 vezes\n        avance(50)\n        esquerda(90)\n        avance(50)\n        direita(90)\n    fim\nfim", dados: {} },
  { numero: 5, titulo: "Linha pontilhada", objetivo: "Desenhe a linha pontilhada: traço, espaço, traço...", blocos: [...GIROS, "--Caneta", "levante_caneta()", "abaixe_caneta()", "--Controle", "repita 3 vezes\nfim"], limite: 5,
    dicas: ["Levante a caneta para correr sem desenhar e abaixe para voltar a desenhar.", "Cada pedaço é um traço e um espaço. Quantos traços tem a linha?"],
    solucao: "quando inicio faca\n    repita 5 vezes\n        avance(40)\n        levante_caneta()\n        avance(30)\n        abaixe_caneta()\n    fim\nfim", dados: {} },
  { numero: 6, titulo: "Estrela", objetivo: "Desenhe a estrela de 5 pontas sem tirar a caneta.", blocos: [...GIROS, "--Controle", "repita 3 vezes\nfim"], limite: 3,
    dicas: ["A estrela tem 5 traços iguais e o Gojo vira sempre para o mesmo lado.", "Para desenhar a estrela, o Gojo dá duas voltas inteiras somando os giros. Divida isso por 5."],
    solucao: "quando inicio faca\n    repita 5 vezes\n        avance(260)\n        direita(144)\n    fim\nfim", dados: {} },
  { numero: 7, titulo: "Flor de quadrados", objetivo: "Desenhe a flor com 8 quadrados girados.", blocos: [...GIROS, "--Controle", "repita 3 vezes\nfim"], limite: 5,
    dicas: ["A flor é o mesmo quadrado desenhado várias vezes, girando um pouco entre um e outro.", "Coloque o quadrado inteiro dentro de outro repita. Quanto girar para dar 8 pétalas numa volta?"],
    solucao: "quando inicio faca\n    repita 8 vezes\n        repita 4 vezes\n            avance(110)\n            direita(90)\n        fim\n        direita(45)\n    fim\nfim", dados: { h: 90 } },
  { numero: 8, titulo: "Desenho livre", objetivo: "Desenho livre! Crie seu padrão com um repita dentro de outro.", limite: 99,
    blocos: [...GIROS, "--Caneta", "cor_caneta(\"aqua\")", "levante_caneta()", "abaixe_caneta()", "circulo(40)", "--Controle", "repita 3 vezes\nfim", "--Variáveis", "local tam = 50", "tam = tam + 10", "?tam"],
    dicas: ["Aqui vale qualquer desenho! Só precisa ter um repita dentro de outro e pelo menos 6 traços.", "Experimente trocar a cor da caneta e usar o círculo dentro dos laços."],
    solucao: "quando inicio faca\n    repita 12 vezes\n        cor_caneta(\"aqua\")\n        repita 3 vezes\n            avance(90)\n            direita(120)\n        fim\n        direita(30)\n    fim\nfim", dados: { livre: true } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

// ------------------------------------------------------------
// Mundo (tartaruga sem desenho) — usado também pelos testes
// ------------------------------------------------------------
export class MundoNovelo {
  x = 0; y = 0; h = 0; caneta = true; cor = COR_FIO;
  segs: Seg[] = [];
  falha: string | null = null;
  constructor(public x0 = 0, public y0 = 0, public h0 = 0, public semLimite = false) { this.reiniciar(); }
  reiniciar() { this.x = this.x0; this.y = this.y0; this.h = this.h0; this.caneta = true; this.cor = COR_FIO; this.segs = []; this.falha = null; }
  avance(d: number): boolean {
    if (!Number.isFinite(d)) { this.falha = "Miau? Isso não é um número."; return false; }
    const r = (this.h * Math.PI) / 180, nx = this.x + Math.cos(r) * d, ny = this.y + Math.sin(r) * d;
    if (!this.semLimite && (Math.abs(nx) > LIMITE + 1e-6 || Math.abs(ny) > LIMITE + 1e-6)) { this.falha = "Miau! O Gojo saiu do tapete."; return false; }
    if (this.caneta && Math.abs(d) > 1e-9) this.segs.push({ x1: this.x, y1: this.y, x2: nx, y2: ny, cor: this.cor });
    this.x = nx; this.y = ny;
    return true;
  }
  girar(g: number) { if (Number.isFinite(g)) this.h = (this.h + g) % 360; }
  /** Círculo como no Python: o centro fica à esquerda do Gojo; ele volta ao mesmo lugar. */
  circulo(raio: number): boolean {
    if (!Number.isFinite(raio)) { this.falha = "Miau? Isso não é um número."; return false; }
    const n = 36, passo = (2 * Math.PI * Math.abs(raio)) / n, giro = (raio >= 0 ? 360 : -360) / n;
    this.girar(giro / 2);
    for (let i = 0; i < n; i++) { if (!this.avance(passo)) return false; if (i < n - 1) this.girar(giro); }
    this.girar(giro / 2);
    return true;
  }
}

/** Figura-alvo da fase: roda a solução num mundo de teste e centraliza o desenho no tapete. */
export function figuraDe(fase: Fase): { segs: Seg[]; x0: number; y0: number; h0: number } {
  const h0 = fase.dados.h ?? 0;
  // 1º ensaio sem limite de tapete (só para medir o tamanho); o 2º já começa centralizado
  const tenta = (x0: number, y0: number, semLimite = false) => {
    const m = new MundoNovelo(x0, y0, h0, semLimite);
    const ctl: Controle = { comando: (_n, a) => { a(); return undefined as any; }, sensor: (_n, v) => v, velocidade: () => 1 };
    const vm = Pseudo.create({ extensions: extensoesNovelo(ctl, () => ({}) as Palco, () => m) });
    vm.load(fase.solucao); vm.start();
    for (let i = 0; i < 5000 && vm.running; i++) vm.step(1 / 60);
    return m.segs;
  };
  const s0 = tenta(0, 0, true);
  const xs = s0.flatMap((s) => [s.x1, s.x2]), ys = s0.flatMap((s) => [s.y1, s.y2]);
  const x0 = -(Math.min(...xs) + Math.max(...xs)) / 2, y0 = -(Math.min(...ys) + Math.max(...ys)) / 2;
  return { segs: tenta(x0, y0), x0, y0, h0 };
}

// Compara desenhos sem depender da ordem: cada ponto de um precisa estar perto do outro.
function pontos(segs: Seg[], passo = 4): [number, number][] {
  const out: [number, number][] = [];
  for (const s of segs) {
    const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1), n = Math.max(1, Math.ceil(L / passo));
    for (let i = 0; i <= n; i++) out.push([s.x1 + ((s.x2 - s.x1) * i) / n, s.y1 + ((s.y2 - s.y1) * i) / n]);
  }
  return out;
}
function distSeg(px: number, py: number, s: Seg) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L2 = dx * dx + dy * dy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - s.x1) * dx + (py - s.y1) * dy) / L2)) : 0;
  return Math.hypot(px - (s.x1 + t * dx), py - (s.y1 + t * dy));
}
export function cobre(a: Seg[], b: Seg[], tol = 6): boolean {
  return pontos(a).every(([x, y]) => b.some((s) => distSeg(x, y, s) <= tol));
}
export function igual(aluno: Seg[], alvo: Seg[]) { return aluno.length > 0 && cobre(alvo, aluno) && cobre(aluno, alvo); }
const LACOS = new Set(["Repeat", "RepeatTimes", "RepeatUntilScratch", "While", "NumericFor", "GenericFor", "Forever"]);
/** O programa tem um laço dentro de outro? (fase 8) */
export function temLacoAninhado(codigo: string): boolean {
  // a análise precisa conhecer os comandos do jogo (senão "cor_caneta" vira nome desconhecido)
  const nada: Controle = { comando: () => undefined as any, sensor: (_n, v) => v, velocidade: () => 1 };
  const r = Pseudo.parse(codigo, { lang: "pt", extensions: extensoesNovelo(nada, () => ({}) as Palco, () => new MundoNovelo()) });
  if (!r.value) return false;
  let achou = false;
  const visitar = (no: any, dentro: number) => {
    if (!no || typeof no !== "object" || achou) return;
    if (Array.isArray(no)) { no.forEach((n) => visitar(n, dentro)); return; }
    const laco = LACOS.has(no.kind);
    if (laco && dentro > 0) { achou = true; return; }
    for (const [k, v] of Object.entries(no)) if (k !== "from" && k !== "to" && typeof v === "object") visitar(v, dentro + (laco && (k === "body") ? 1 : 0));
  };
  visitar(r.value, 0);
  return achou;
}

// ------------------------------------------------------------
// Comandos (mesmos nomes da tartaruga do editor)
// ------------------------------------------------------------
const num = (v: unknown) => (typeof v === "number" ? v : NaN);
export function extensoesNovelo(ctl: Controle, palco: () => Palco, mundoDe?: () => MundoNovelo): Extension[] {
  const m = () => (mundoDe ? mundoDe() : (palco() as PalcoNovelo).mundo);
  const p = () => palco() as PalcoNovelo;
  const n100 = { type: "number" as const, default: 100 }, n90 = { type: "number" as const, default: 90 };
  const mover = (desde: number, ok: boolean, d: number) => { p().animar?.(desde); return ok ? Math.max(0.2, Math.abs(d) / 260) : "falhou" as const; };
  const girar = (g: number) => { p().animarGiro?.(); return Math.max(0.15, Math.abs(g) / 500); };
  const mov: Extension = {
    id: "novelo", names: { pt: "novelo", en: "yarn", es: "ovillo" }, color: "#4C97FF", categoria: "screen",
    functions: [
      { id: "forward", names: { pt: "avance", en: "forward", es: "avanzar" }, block: { pt: "avance {0} passos", en: "forward {0} steps", es: "avanzar {0} pasos" }, params: [n100],
        run: (a, ctx) => ctl.comando(ctx.node, () => { const d0 = m().segs.length; const d = num(a[0]); return mover(d0, m().avance(d), d); }) },
      { id: "right", names: { pt: "direita", en: "right", es: "derecha" }, block: { pt: "vire à direita {0} graus", en: "turn right {0} degrees", es: "girar a la derecha {0} grados" }, params: [n90],
        run: (a, ctx) => ctl.comando(ctx.node, () => { m().girar(-num(a[0])); return girar(num(a[0])); }) },
      { id: "left", names: { pt: "esquerda", en: "left", es: "izquierda" }, block: { pt: "vire à esquerda {0} graus", en: "turn left {0} degrees", es: "girar a la izquierda {0} grados" }, params: [n90],
        run: (a, ctx) => ctl.comando(ctx.node, () => { m().girar(num(a[0])); return girar(num(a[0])); }) },
      { id: "circle", names: { pt: "circulo", en: "circle", es: "circulo" }, block: { pt: "círculo de raio {0}", en: "circle radius {0}", es: "círculo de radio {0}" }, params: [{ type: "number", default: 40 }],
        run: (a, ctx) => ctl.comando(ctx.node, () => { const d0 = m().segs.length; const r = num(a[0]); return mover(d0, m().circulo(r), 2 * Math.PI * Math.abs(r)); }) },
    ],
  };
  const caneta: Extension = {
    id: "novelo_caneta", names: { pt: "caneta", en: "pen", es: "lapiz" }, color: "#0FBD8C", categoria: "turtle",
    functions: [
      { id: "penup", names: { pt: "levante_caneta", en: "penup", es: "levantar_lapiz" }, block: { pt: "levante a caneta", en: "pen up", es: "levantar el lápiz" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { m().caneta = false; p().atualizarCaneta?.(); return 0.15; }) },
      { id: "pendown", names: { pt: "abaixe_caneta", en: "pendown", es: "bajar_lapiz" }, block: { pt: "abaixe a caneta", en: "pen down", es: "bajar el lápiz" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { m().caneta = true; p().atualizarCaneta?.(); return 0.15; }) },
      { id: "pencolor", names: { pt: "cor_caneta", en: "pencolor", es: "color_lapiz" }, block: { pt: "cor da caneta {0}", en: "pen color {0}", es: "color del lápiz {0}" }, params: [{ type: "any", default: "aqua" }],
        run: (a, ctx) => ctl.comando(ctx.node, () => { m().cor = corDe(a[0]); p().atualizarCaneta?.(); return 0.12; }) },
    ],
  };
  return [mov, caneta];
}
const CORES_JOGO: Record<string, string> = { coral: C.coral, aqua: C.aqua, lima: C.lima, lavanda: C.lavanda, violeta: C.violeta, luar: C.luar };
function corDe(v: unknown): string {
  if (typeof v === "string" && CORES_JOGO[v.toLowerCase()]) return CORES_JOGO[v.toLowerCase()];
  try { return corCSS(v as any, "pt"); } catch { return COR_FIO; }
}

// ------------------------------------------------------------
// Palco: tapete com a figura tracejada; o fio aparece aos poucos
// ------------------------------------------------------------
const NS = "http://www.w3.org/2000/svg";
export class PalcoNovelo implements Palco {
  mundo: MundoNovelo;
  svg: SVGSVGElement;
  soNoFim: boolean;
  private alvo: Seg[];
  private fios!: SVGGElement;
  private gojo!: SVGGElement;
  private seta!: SVGGElement;
  private figura!: SVGGElement;
  private ex = "normal";
  private pos = { x: 0, y: 0, h: 0 };
  private fila: { tipo: "seg"; seg: Seg; el: SVGLineElement } | { tipo: "giro" } | null = null;
  private anim: { de: { x: number; y: number; h: number }; para: { x: number; y: number; h: number }; t: number; dur: number; linhas: { seg: Seg; el: SVGLineElement }[] } | null = null;
  private codigo = "";

  constructor(private el: HTMLElement, private fase: Fase) {
    const f = fase.dados.livre ? { segs: [], x0: 0, y0: 0, h0: 0 } : figuraDe(fase);
    this.alvo = f.segs;
    this.soNoFim = !!fase.dados.livre;
    this.mundo = new MundoNovelo(f.x0, f.y0, f.h0);
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    this.svg.setAttribute("viewBox", `${-LIMITE - 20} ${-LIMITE - 20} ${2 * LIMITE + 40} ${2 * LIMITE + 40}`);
    el.appendChild(this.svg);
    this.desenhar();
  }
  // y do mundo cresce para cima; no SVG, para baixo
  private Y = (y: number) => -y;

  reiniciar() { this.mundo.reiniciar(); this.anim = null; this.desenhar(); }
  aoRodar(codigo: string) { this.codigo = codigo; }

  private desenhar() {
    const L = LIMITE;
    let g = `<rect x="${-L - 20}" y="${-L - 20}" width="${2 * L + 40}" height="${2 * L + 40}" rx="18" fill="#0f2230"/>`;
    for (let i = -L + 30; i < L; i += 40) g += `<g fill="rgba(246,243,250,.09)">${Array.from({ length: Math.floor((2 * L - 30) / 40) + 1 }, (_, k) => `<circle cx="${-L + 30 + k * 40}" cy="${i}" r="1.6"/>`).join("")}</g>`;
    g += `<g class="figura">${this.alvo.map((s) => `<line x1="${s.x1}" y1="${this.Y(s.y1)}" x2="${s.x2}" y2="${this.Y(s.y2)}" stroke="${C.lavanda}" stroke-width="4" stroke-dasharray="9 9" stroke-linecap="round" opacity=".75"/>`).join("")}</g>`;
    g += `<g class="fios"></g><g class="seta"><polygon points="0,-9 11,0 0,9" fill="${C.aqua}" stroke="#14101f" stroke-width="2" stroke-linejoin="round"/></g><g class="gojo"></g>`;
    this.svg.innerHTML = g;
    this.fios = this.svg.querySelector(".fios")!;
    this.gojo = this.svg.querySelector(".gojo")!;
    this.seta = this.svg.querySelector(".seta")!;
    this.figura = this.svg.querySelector(".figura")!;
    this.pos = { x: this.mundo.x, y: this.mundo.y, h: this.mundo.h };
    this.desenharGojo();
    this.posicionar();
  }
  private desenharGojo() {
    // Gojo pequeno com o novelo (o novelo fica na ponta do fio)
    this.gojo.innerHTML = `<circle cx="0" cy="0" r="9" fill="${this.mundo.caneta ? this.mundo.cor : "#5f6779"}" stroke="#14101f" stroke-width="2.4"/><g transform="translate(-34 -78) scale(.34)">${PERS.gojo(this.ex)}</g>`;
  }
  atualizarCaneta() { this.desenharGojo(); }
  private posicionar() {
    const { x, y, h } = this.pos, r = (h * Math.PI) / 180;
    this.gojo.setAttribute("transform", `translate(${x.toFixed(1)} ${this.Y(y).toFixed(1)})`);
    this.seta.setAttribute("transform", `translate(${(x + Math.cos(r) * 22).toFixed(1)} ${this.Y(y + Math.sin(r) * 22).toFixed(1)}) rotate(${(-h).toFixed(1)})`);
  }

  // chamados pelos comandos depois de o mundo mudar
  animar(desde: number) {
    const novos = this.mundo.segs.slice(desde);
    const linhas = novos.map((seg) => {
      const el = document.createElementNS(NS, "line");
      el.setAttribute("x1", String(seg.x1)); el.setAttribute("y1", String(this.Y(seg.y1)));
      el.setAttribute("x2", String(seg.x1)); el.setAttribute("y2", String(this.Y(seg.y1)));
      el.setAttribute("stroke", seg.cor); el.setAttribute("stroke-width", "5"); el.setAttribute("stroke-linecap", "round");
      this.fios.appendChild(el);
      return { seg, el };
    });
    sons.passo();
    const total = novos.reduce((a, s) => a + Math.hypot(s.x2 - s.x1, s.y2 - s.y1), 0) || Math.hypot(this.mundo.x - this.pos.x, this.mundo.y - this.pos.y);
    this.anim = { de: { ...this.pos }, para: { x: this.mundo.x, y: this.mundo.y, h: this.mundo.h }, t: 0, dur: Math.max(0.2, total / 260), linhas };
    if (this.mundo.falha) this.reagir("tonto");
  }
  animarGiro() {
    sons.virar();
    let alvo = this.mundo.h;
    while (alvo - this.pos.h > 180) alvo -= 360;
    while (this.pos.h - alvo > 180) alvo += 360;
    this.anim = { de: { ...this.pos }, para: { x: this.pos.x, y: this.pos.y, h: alvo }, t: 0, dur: Math.max(0.15, Math.abs(alvo - this.pos.h) / 500), linhas: [] };
  }

  quadro(dt: number) {
    const a = this.anim;
    if (!a) return;
    a.t = Math.min(1, a.t + dt / a.dur);
    if (a.linhas.length) {
      // o fio vai sendo puxado: cada linha cresce na sua vez
      const comp = a.linhas.map((l) => Math.hypot(l.seg.x2 - l.seg.x1, l.seg.y2 - l.seg.y1));
      const total = comp.reduce((s, v) => s + v, 0);
      let resto = a.t * total;
      a.linhas.forEach((l, i) => {
        const k = Math.max(0, Math.min(1, resto / (comp[i] || 1)));
        resto -= comp[i];
        const x = l.seg.x1 + (l.seg.x2 - l.seg.x1) * k, y = l.seg.y1 + (l.seg.y2 - l.seg.y1) * k;
        l.el.setAttribute("x2", x.toFixed(1)); l.el.setAttribute("y2", this.Y(y).toFixed(1));
        if (k > 0 && k <= 1 && resto <= 0 && resto > -comp[i]) this.pos = { x, y, h: (Math.atan2(l.seg.y2 - l.seg.y1, l.seg.x2 - l.seg.x1) * 180) / Math.PI };
      });
    } else {
      this.pos = { x: a.de.x + (a.para.x - a.de.x) * a.t, y: a.de.y + (a.para.y - a.de.y) * a.t, h: a.de.h + (a.para.h - a.de.h) * a.t };
    }
    if (a.t >= 1) { this.pos = { ...a.para }; this.anim = null; }
    this.posicionar();
  }

  reagir(ex: string) { if (ex !== this.ex) { this.ex = ex; this.desenharGojo(); } }
  venceu(): boolean {
    if (this.fase.dados.livre) return this.mundo.segs.length >= 6 && temLacoAninhado(this.codigo) && !this.mundo.falha;
    return igual(this.mundo.segs, this.alvo);
  }
  quaseLa(): string {
    if (this.fase.dados.livre) {
      if (!temLacoAninhado(this.codigo)) return "Miau. Falta um repita dentro de outro repita!";
      return "Miau. Desenhe pelo menos 6 traços para virar uma obra-prima.";
    }
    // a figura certa pisca por cima, para comparar
    this.figura.classList.remove("piscar"); void (this.figura as any).getBBox(); this.figura.classList.add("piscar");
    this.reagir("tonto");
    setTimeout(() => this.reagir("normal"), 1400);
    return cobre(this.alvo, this.mundo.segs) ? "Quase! Tem fio sobrando fora da figura." : "O desenho ainda não bateu com a figura tracejada.";
  }
  motivoFalha() { return this.mundo.falha; }
  /** O desenho (SVG) vai para o progresso e para o relatório. */
  exportar(): string {
    const s = this.mundo.segs.map((q) => `<line x1="${q.x1.toFixed(1)}" y1="${(-q.y1).toFixed(1)}" x2="${q.x2.toFixed(1)}" y2="${(-q.y2).toFixed(1)}" stroke="${q.cor}" stroke-width="5" stroke-linecap="round"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-LIMITE - 20} ${-LIMITE - 20} ${2 * LIMITE + 40} ${2 * LIMITE + 40}"><rect x="${-LIMITE - 20}" y="${-LIMITE - 20}" width="${2 * LIMITE + 40}" height="${2 * LIMITE + 40}" rx="18" fill="#0f2230"/>${s}</svg>`;
  }
  destruir() { this.svg.remove(); }
}

export const NOVELO: JogoDef<MapaNovelo> = {
  id: "novelo", nome: "Novelo do Gojo", curto: "Novelo", personagem: "gojo",
  fases: FASES_NOVELO,
  extensoes: (c, palco) => extensoesNovelo(c, palco),
  criarPalco: (el, fase) => new PalcoNovelo(el, fase),
};
