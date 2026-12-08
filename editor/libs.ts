// Bibliotecas do PSEUDO para o navegador: tartaruga, tela (estilo LÖVE), som e arquivos.
// São extensões comuns do motor: qualquer jogo ou app pode reaproveitar.

import type { Extension, ExtensionFunction, Lang, Value } from "../src/index.js";
import { PTable, NativeFunction, Multi, RawError, toJS, waitFor, stripAccents } from "../src/index.js";
import { densidade } from "./leve.js";

type N = { pt: string; en: string; es: string };
const N = (pt: string, en: string, es: string): N => ({ pt, en, es });

export const SCREEN_W = 480;
export const SCREEN_H = 360;

// ------------------------------------------------------------
// Cores (nomes nos três idiomas, #hex, ou r, g, b de 0 a 255)
// ------------------------------------------------------------
const COLOR_NAMES: Record<string, string> = {};
const addColor = (hex: string, ...names: string[]) => { for (const n of names) COLOR_NAMES[n] = hex; };
addColor("#000000", "preto", "black", "negro");
addColor("#ffffff", "branco", "white", "blanco");
addColor("#e53935", "vermelho", "red", "rojo");
addColor("#43a047", "verde", "green");
addColor("#1e88e5", "azul", "blue");
addColor("#fdd835", "amarelo", "yellow", "amarillo");
addColor("#fb8c00", "laranja", "orange", "naranja");
addColor("#8e24aa", "roxo", "purple", "morado");
addColor("#ec407a", "rosa", "pink");
addColor("#9e9e9e", "cinza", "gray", "grey", "gris");
addColor("#6d4c41", "marrom", "brown", "marron");
addColor("#00bcd4", "ciano", "cyan", "cian");
addColor("#8fd651", "lima", "lime");
addColor("#4fd6d0", "agua", "aqua");
addColor("#0c1a24", "noite", "night", "noche");
addColor("rgba(0,0,0,0)", "transparente", "transparent");

const MSG = {
  color: N("Cor desconhecida: \"{0}\". Use um nome (vermelho, azul...), \"#ff0000\" ou três números de 0 a 255.",
    "Unknown color: \"{0}\". Use a name (red, blue...), \"#ff0000\" or three numbers from 0 to 255.",
    "Color desconocido: \"{0}\". Usa un nombre (rojo, azul...), \"#ff0000\" o tres números de 0 a 255."),
  note: N("Nota desconhecida: \"{0}\". Use do, re, mi, fa, sol, la, si (com # ou b e oitava, ex.: \"do#5\") ou um número.",
    "Unknown note: \"{0}\". Use C, D, E, F, G, A, B (with # or b and octave, e.g. \"C#5\") or a number.",
    "Nota desconocida: \"{0}\". Usa do, re, mi, fa, sol, la, si (con # o b y octava, ej.: \"do#5\") o un número."),
  number: N("\"{0}\" precisa de um número.", "\"{0}\" needs a number.", "\"{0}\" necesita un número."),
  file: N("Nome de arquivo inválido: \"{0}\". Use letras, números, ponto, - e _.", "Invalid file name: \"{0}\". Use letters, digits, dot, - and _.", "Nombre de archivo inválido: \"{0}\". Usa letras, números, punto, - y _."),
  full: N("A pasta de arquivos está cheia (limite de 2 MB). Apague arquivos que não usa.", "The file folder is full (2 MB limit). Delete files you don't need.", "La carpeta de archivos está llena (límite de 2 MB). Borra archivos que no uses."),
  sound: N("Som desconhecido: \"{0}\".", "Unknown sound: \"{0}\".", "Sonido desconocido: \"{0}\"."),
  shape: N("Forma desconhecida: \"{0}\". Use classica, seta, tartaruga, circulo, quadrado ou triangulo.", "Unknown shape: \"{0}\". Use classic, arrow, turtle, circle, square or triangle.", "Forma desconocida: \"{0}\". Usa clasica, flecha, tortuga, circulo, cuadrado o triangulo."),
  method: N("Use dois pontos: t:{0}(...) (a tartaruga vem antes dos dois pontos).", "Use a colon: t:{0}(...) (the turtle comes before the colon).", "Usa dos puntos: t:{0}(...) (la tortuga va antes de los dos puntos)."),
  polygon: N("tela.poligono precisa de uma lista com pelo menos 3 pontos: {x1, y1, x2, y2, x3, y3}.", "screen.polygon needs a list with at least 3 points: {x1, y1, x2, y2, x3, y3}.", "pantalla.poligono necesita una lista con al menos 3 puntos: {x1, y1, x2, y2, x3, y3}."),
};
const msg = (m: N, lang: Lang, x: unknown = "") => m[lang].replace("{0}", String(x));

/** Cor CSS a partir de um valor do PSEUDO (nome em pt/en/es, #hex). Usado também pelos apps. */
export function corCSS(v: Value, lang: Lang = "pt"): string { return colorFrom([v], 0, lang); }

function colorFrom(args: Value[], i: number, lang: Lang): string {
  const v = args[i];
  if (typeof v === "number") {
    const r = Math.max(0, Math.min(255, v)), g = Math.max(0, Math.min(255, Number(args[i + 1] ?? 0))), b = Math.max(0, Math.min(255, Number(args[i + 2] ?? 0)));
    const a = args[i + 3] === undefined ? 1 : Math.max(0, Math.min(255, Number(args[i + 3]))) / 255;
    return `rgba(${r},${g},${b},${a})`;
  }
  if (typeof v === "string") {
    const key = stripAccents(v.trim().toLowerCase());
    if (COLOR_NAMES[key]) return COLOR_NAMES[key];
    if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(key)) return key;
  }
  throw new Error(msg(MSG.color, lang, v));
}

const num = (args: Value[], i: number, name: string, lang: Lang, def?: number): number => {
  const v = args[i];
  if (typeof v === "number") return v;
  if (v === undefined && def !== undefined) return def;
  throw new Error(msg(MSG.number, lang, name));
};
const bool = (v: Value, def: boolean) => (v === undefined ? def : v !== false);

// ------------------------------------------------------------
// Arquivos (pasta virtual no navegador)
// ------------------------------------------------------------
export class FileStore {
  files = new Map<string, string>();
  private key = "pseudo-arquivos-v1";
  onChange?: () => void;
  constructor() {
    try {
      const raw = globalThis.localStorage?.getItem(this.key);
      if (raw) for (const [k, v] of Object.entries(JSON.parse(raw))) this.files.set(k, String(v));
    } catch { /* sem armazenamento */ }
  }
  private save() {
    try { globalThis.localStorage?.setItem(this.key, JSON.stringify(Object.fromEntries(this.files))); } catch { /* cheio ou indisponível */ }
    this.onChange?.();
  }
  size(): number { let n = 0; for (const [k, v] of this.files) n += k.length + v.length; return n; }
  check(name: string, lang: Lang): string {
    const n = String(name ?? "").trim();
    if (!/^[A-Za-z0-9._-]{1,60}$/.test(n) || n.startsWith(".")) throw new Error(msg(MSG.file, lang, n));
    return n;
  }
  write(name: string, text: string, lang: Lang) {
    const n = this.check(name, lang);
    const before = this.files.get(n)?.length ?? 0;
    if (this.size() - before + text.length > 2_000_000) throw new Error(msg(MSG.full, lang));
    this.files.set(n, text);
    this.save();
  }
  read(name: string, lang: Lang): string | undefined { return this.files.get(this.check(name, lang)); }
  remove(name: string, lang: Lang) { this.files.delete(this.check(name, lang)); this.save(); }
  list(): string[] { return [...this.files.keys()].sort(); }
}

// ------------------------------------------------------------
// Som (sintetizado na hora: funciona offline e não usa arquivos)
// ------------------------------------------------------------
const NOTE_INDEX: Record<string, number> = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

export function noteToMidi(v: Value, lang: Lang): number {
  if (typeof v === "number") return v;
  const s = stripAccents(String(v ?? "")).trim().toLowerCase();
  const m = /^(do|re|mi|fa|sol|la|si|[a-g])\s*([#b]?)\s*(-?\d)?$/.exec(s);
  if (!m) throw new Error(msg(MSG.note, lang, v));
  let n = NOTE_INDEX[m[1]];
  if (m[2] === "#") n++;
  else if (m[2] === "b") n--;
  const oct = m[3] === undefined ? 4 : Number(m[3]);
  return 12 * (oct + 1) + n;
}

const INSTRUMENTS: Record<string, string> = {
  piano: "piano", orgao: "organ", organ: "organ", organo: "organ", flauta: "flute", flute: "flute",
  videogame: "chip", chiptune: "chip", videojuego: "chip", baixo: "bass", bass: "bass", bajo: "bass",
  sino: "bell", bell: "bell", campana: "bell", violao: "pluck", guitar: "pluck", guitarra: "pluck",
};
const EFFECTS: Record<string, string> = {
  pulo: "jump", jump: "jump", salto: "jump", moeda: "coin", coin: "coin", moneda: "coin",
  explosao: "boom", explosion: "boom", laser: "laser", acerto: "win", success: "win", acierto: "win",
  erro: "fail", error: "fail", fallo: "fail", bip: "beep", beep: "beep",
};

export class Synth {
  ctx?: AudioContext;
  master?: GainNode;
  instrument = "piano";
  vol = 0.7;
  private live = new Set<AudioScheduledSourceNode>();
  /** Notas tocadas (para desenhar a representação visual). */
  onNote?: (midi: number, dur: number, instrument: string) => void;

  unlock() {
    const AC = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC() as AudioContext;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.vol;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }
  setVolume(v: number) { this.vol = Math.max(0, Math.min(1, v)); if (this.master) this.master.gain.value = this.vol; }
  stop() {
    for (const n of this.live) { try { n.stop(); } catch { /* já parou */ } }
    this.live.clear();
    try { globalThis.speechSynthesis?.cancel(); } catch { /* sem fala */ }
  }
  private track(n: AudioScheduledSourceNode) { this.live.add(n); n.onended = () => this.live.delete(n); }

  private osc(type: OscillatorType, freq: number, t: number, dur: number, peak: number, attack: number, release: number) {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, dur - release));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
    this.track(o);
    return o;
  }

  note(midi: number, dur: number) {
    this.onNote?.(midi, dur, this.instrument);
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01, f = 440 * Math.pow(2, (midi - 69) / 12);
    const d = Math.max(0.05, dur);
    switch (this.instrument) {
      case "organ": this.osc("sine", f, t, d, 0.25, 0.02, 0.05); this.osc("sine", f * 2, t, d, 0.1, 0.02, 0.05); break;
      case "flute": this.osc("sine", f, t, d, 0.3, 0.08, 0.1); break;
      case "chip": this.osc("square", f, t, d, 0.12, 0.005, 0.02); break;
      case "bass": this.osc("sawtooth", f / 2, t, d, 0.2, 0.01, 0.1); break;
      case "bell": this.osc("sine", f, t, d + 1, 0.3, 0.005, d + 0.9); this.osc("sine", f * 2.76, t, d * 0.6 + 0.4, 0.08, 0.005, 0.4); break;
      case "pluck": this.osc("triangle", f, t, Math.min(d, 1.2), 0.35, 0.005, Math.min(d, 1.2) - 0.01); break;
      default: this.osc("triangle", f, t, d, 0.35, 0.01, Math.min(0.3, d * 0.8)); this.osc("sine", f * 2, t, d * 0.5, 0.08, 0.01, 0.1);
    }
  }

  freq(hz: number, dur: number) {
    if (!this.ctx) return;
    this.osc("sine", hz, this.ctx.currentTime + 0.01, Math.max(0.05, dur), 0.3, 0.01, 0.05);
  }

  effect(name: string) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + 0.01;
    const sweep = (type: OscillatorType, f0: number, f1: number, dur: number, peak = 0.25) => {
      const o = this.osc(type, f0, t, dur, peak, 0.005, dur * 0.6);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    };
    switch (name) {
      case "jump": sweep("square", 220, 660, 0.18, 0.12); break;
      case "coin": this.osc("square", 988, t, 0.08, 0.1, 0.003, 0.02); this.osc("square", 1319, t + 0.08, 0.25, 0.1, 0.003, 0.2); break;
      case "laser": sweep("sawtooth", 1400, 120, 0.25, 0.12); break;
      case "win": [523, 659, 784, 1047].forEach((f, i) => this.osc("triangle", f, t + i * 0.09, 0.18, 0.25, 0.005, 0.1)); break;
      case "fail": sweep("sawtooth", 300, 80, 0.5, 0.15); break;
      case "beep": this.osc("square", 880, t, 0.12, 0.1, 0.003, 0.03); break;
      case "boom": {
        const len = Math.floor(c.sampleRate * 0.7);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
        const src = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter();
        lp.type = "lowpass"; lp.frequency.value = 900;
        g.gain.value = 0.6;
        src.buffer = buf;
        src.connect(lp).connect(g).connect(this.master!);
        src.start(t);
        this.track(src);
        break;
      }
    }
  }

  say(text: string, lang: Lang): Promise<void> {
    const sp = globalThis.speechSynthesis;
    const U = (globalThis as any).SpeechSynthesisUtterance;
    if (!sp || !U) return Promise.resolve();
    return new Promise((resolve) => {
      const u = new U(text);
      u.lang = lang === "pt" ? "pt-BR" : lang === "es" ? "es-ES" : "en-US";
      u.onend = () => resolve();
      u.onerror = () => resolve();
      sp.speak(u);
      setTimeout(resolve, 15000); // segurança: nunca prende o roteiro
    });
  }
}

// ------------------------------------------------------------
// Tartaruga (fiel ao módulo turtle do Python)
// ------------------------------------------------------------
// Convenções do Python (modo "standard"):
//   - centro da tela = (0, 0), y cresce para cima;
//   - direção 0 = leste (direita), ângulos crescem no sentido anti-horário;
//   - velocidade 1 (lenta) a 10 (rápida); 0 = sem animação; padrão 3;
//   - espessura padrão 1, cores padrão preto, forma padrão "classic" (seta).

type Pt = [number, number];
type TurtleOp =
  | { kind: "move"; x0: number; y0: number; x1: number; y1: number; dur: number; t: number; pen: boolean; color: string; width: number; lx: number; ly: number }
  | { kind: "turn"; h0: number; h1: number; dur: number; t: number }
  | { kind: "do"; fn: () => void; dur: 0; t: 0 };

export class TurtleState {
  x = 0; y = 0; h = 0;
  pen = true; pencolor = "#000000"; fillcolor = "#000000"; width = 1; speed = 3;
  visible = true; shape = "classic"; used = false;
  fill: { pts: Pt[]; segs: [Pt, Pt, string, number][] } | null = null;
  ops: TurtleOp[] = [];
  /** Posição e direção mostradas agora (podem estar no meio de uma animação). */
  sx = 0; sy = 0; sh = 0;
}

// Formas com a ponta para a frente (+x). A "turtle" é o polígono do Python, girado.
const PY_TURTLE: Pt[] = [[0, 16], [-2, 14], [-1, 10], [-4, 7], [-7, 9], [-9, 8], [-6, 5], [-7, 1], [-5, -3], [-8, -6], [-6, -8],
  [-4, -5], [0, -7], [4, -5], [6, -8], [8, -6], [5, -3], [7, 1], [6, 5], [9, 8], [7, 9], [4, 7], [1, 10], [2, 14]];
const SHAPES: Record<string, Pt[]> = {
  classic: [[8, 0], [-6, -6], [-3, 0], [-6, 6]],
  arrow: [[10, 0], [-4, -9], [-4, 9]],
  triangle: [[10, 0], [-5, -8.66], [-5, 8.66]],
  square: [[10, 10], [10, -10], [-10, -10], [-10, 10]],
  turtle: PY_TURTLE.map(([a, b]) => [b, a] as Pt),
};
const SHAPE_NAMES: Record<string, string> = {
  classica: "classic", classic: "classic", clasica: "classic",
  seta: "arrow", arrow: "arrow", flecha: "arrow",
  tartaruga: "turtle", turtle: "turtle", tortuga: "turtle",
  circulo: "circle", circle: "circle",
  quadrado: "square", square: "square", cuadrado: "square",
  triangulo: "triangle", triangle: "triangle",
};

const ALIGN: Record<string, CanvasTextAlign> = { esquerda: "left", left: "left", izquierda: "left", centro: "center", center: "center", direita: "right", right: "right", derecha: "right" };

/** Uma operação da tartaruga: nomes nos três idiomas (inglês = nome do Python). */
interface TurtleFn { id: string; names: N; run: (st: TurtleState, a: Value[], lang: Lang) => unknown; returns?: "number" | "boolean" | "string" }

// ------------------------------------------------------------
// Bibliotecas
// ------------------------------------------------------------
export interface IdeLibsOptions {
  /** Camada de desenho (o que o aluno desenha fica aqui). */
  canvas: HTMLCanvasElement;
  /** Camada de cima (as tartarugas). */
  overlay: HTMLCanvasElement;
  /** Elemento que mostra a cor de fundo (atrás da camada de desenho). */
  background?: HTMLElement;
  files?: FileStore;
}

/** Nomes das funções que o aluno pode criar (modelo LÖVE / Pygame Zero). Inglês = nomes do LÖVE. */
export const CALLBACKS = {
  load: ["carregar", "load", "cargar"],
  update: ["atualizar", "update", "actualizar"],
  draw: ["desenhar", "draw", "dibujar"],
  keypressed: ["ao_apertar_tecla", "keypressed", "al_presionar_tecla"],
  keyreleased: ["ao_soltar_tecla", "keyreleased", "al_soltar_tecla"],
  mousepressed: ["ao_clicar", "mousepressed", "al_hacer_clic"],
};

const KEY_LOCAL: Record<string, N> = {
  space: N("espaco", "space", "espacio"), up: N("cima", "up", "arriba"), down: N("baixo", "down", "abajo"),
  left: N("esquerda", "left", "izquierda"), right: N("direita", "right", "derecha"), enter: N("enter", "enter", "enter"),
};

export class IdeLibs {
  readonly files: FileStore;
  readonly synth = new Synth();
  readonly extensions: Extension[];
  private g: CanvasRenderingContext2D;
  private og: CanvasRenderingContext2D;
  private scale = 1;
  // tela
  fill = "#1e88e5";
  bg = "#ffffff";
  lineWidth = 2;
  private pushes = 0;
  mouse = { x: 0, y: 0, down: false };
  keys = new Set<string>();
  // tartarugas
  turtles: TurtleState[] = [];
  turtle = new TurtleState();
  private objs = new WeakMap<PTable, TurtleState>();
  /** A tela ou a tartaruga foram usadas nesta execução (para mostrar a aba Tela). */
  used = false;
  // modelo LÖVE
  private loaded = false;
  private upTh?: { done: boolean };
  private drTh?: { done: boolean };
  private turtleFns: TurtleFn[];

  constructor(private o: IdeLibsOptions) {
    this.files = o.files ?? new FileStore();
    this.g = o.canvas.getContext("2d")!;
    this.og = o.overlay.getContext("2d")!;
    this.turtleFns = this.makeTurtleFns();
    this.resize();
    this.extensions = [this.turtleExt(), this.screenExt(), this.soundExt(), this.fileExt()];
  }

  resize() {
    const dpr = densidade(3); // 1 no modo super otimizado
    if (this.scale === dpr && this.o.canvas.width === SCREEN_W * dpr) return;
    const snapshot = this.o.canvas.width ? this.g.getImageData(0, 0, this.o.canvas.width, this.o.canvas.height) : null;
    for (const c of [this.o.canvas, this.o.overlay]) { c.width = SCREEN_W * dpr; c.height = SCREEN_H * dpr; }
    this.scale = dpr;
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.og.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (snapshot && (snapshot as any).data) this.g.putImageData(snapshot, 0, 0);
  }

  private setBackground(color: string) {
    this.bg = color;
    if (this.o.background) this.o.background.style.backgroundColor = color;
  }

  private wipe() {
    this.g.save();
    this.g.setTransform(1, 0, 0, 1, 0, 0);
    this.g.clearRect(0, 0, this.o.canvas.width, this.o.canvas.height);
    this.g.restore();
    if (!this.o.background) { this.g.fillStyle = this.bg; this.g.fillRect(0, 0, SCREEN_W, SCREEN_H); }
  }

  private resetTransform() {
    while (this.pushes > 0) { this.g.restore(); this.pushes--; }
    this.g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
  }

  /** Começo de cada execução. */
  reset() {
    this.synth.stop();
    this.synth.instrument = "piano";
    this.fill = "#1e88e5";
    this.lineWidth = 2;
    this.resetTransform();
    this.setBackground("#ffffff");
    this.turtle = new TurtleState();
    this.turtles = [this.turtle];
    this.used = false;
    this.loaded = false;
    this.upTh = this.drTh = undefined;
    this.keys.clear();
    this.wipe();
    this.drawTurtles();
  }

  stop() {
    this.synth.stop();
    for (const t of this.turtles) while (t.ops.length) this.stepOp(t, Infinity);
    this.drawTurtles();
  }

  /** Avança as animações das tartarugas (chame a cada quadro). */
  frame(dt: number) {
    for (const t of this.turtles) {
      let left = dt;
      while (left > 0 && t.ops.length) left = this.stepOp(t, left);
    }
    this.drawTurtles();
  }

  /**
   * Um quadro completo: animações, evento "quadro" e funções do aluno no modelo LÖVE
   * (carregar uma vez; atualizar(dt) e desenhar() a cada quadro, com a tela limpa antes).
   * Depois chama vm.step(dt).
   */
  tick(vm: any, dt: number) {
    this.frame(dt);
    if (vm.mainDone) {
      const L = (k: keyof typeof CALLBACKS) => vm.hasGlobalFunction(...CALLBACKS[k]);
      if (!this.loaded) { this.loaded = true; const n = L("load"); if (n) vm.callGlobal(n); }
      if (vm.handlers.some((h: any) => h.event === "frame")) vm.emit("frame", dt);
      const up = L("update");
      if (up && (!this.upTh || this.upTh.done)) this.upTh = vm.callGlobal(up, dt);
      const dr = L("draw");
      if (dr && (!this.drTh || this.drTh.done)) {
        this.used = true;
        this.resetTransform();
        this.wipe();
        this.drTh = vm.callGlobal(dr);
      }
    }
    vm.step(dt);
  }

  /** O programa espera algo (eventos ou funções do modelo LÖVE)? */
  isActive(vm: any): boolean {
    if (!vm) return false;
    if (vm.running) return true;
    if (vm.handlers.some((h: any) => h.event !== "start" && h.event !== "clone")) return true;
    if (!vm.mainDone) return true;
    return !!vm.hasGlobalFunction(...CALLBACKS.update, ...CALLBACKS.draw, ...CALLBACKS.keypressed, ...CALLBACKS.mousepressed, ...CALLBACKS.keyreleased);
  }

  /** Tecla apertada (nome em inglês: "space", "left", "a"...). */
  keyDown(vm: any, key: string) {
    if (this.keys.has(key)) return;
    this.keys.add(key);
    if (!vm) return;
    vm.emit("key", key);
    const n = vm.hasGlobalFunction(...CALLBACKS.keypressed);
    if (n) vm.callGlobal(n, KEY_LOCAL[key]?.[vm.lang as Lang] ?? key);
  }
  keyUp(vm: any, key: string) {
    this.keys.delete(key);
    const n = vm?.hasGlobalFunction(...CALLBACKS.keyreleased);
    if (n) vm.callGlobal(n, KEY_LOCAL[key]?.[vm.lang as Lang] ?? key);
  }
  mouseDown(vm: any, x: number, y: number) {
    this.mouse.x = x; this.mouse.y = y; this.mouse.down = true;
    if (!vm) return;
    vm.emit("clicked", Math.round(x), Math.round(y));
    const n = vm.hasGlobalFunction(...CALLBACKS.mousepressed);
    if (n) vm.callGlobal(n, Math.round(x), Math.round(y));
  }

  // ---------------- tartaruga: animação ----------------
  private toScreen(x: number, y: number) { return { x: SCREEN_W / 2 + x, y: SCREEN_H / 2 - y }; }

  private stepOp(t: TurtleState, dt: number): number {
    const op = t.ops[0];
    if (op.kind === "do") { t.ops.shift(); this.withIdentity(() => op.fn()); return dt; }
    const use = Math.min(dt, op.dur - op.t);
    op.t += use;
    const k = op.dur > 0 ? Math.min(1, op.t / op.dur) : 1;
    if (op.kind === "move") {
      const x = op.x0 + (op.x1 - op.x0) * k, y = op.y0 + (op.y1 - op.y0) * k;
      if (op.pen) this.withIdentity(() => this.stroke(op.lx, op.ly, x, y, op.color, op.width));
      op.lx = x; op.ly = y;
      t.sx = x; t.sy = y;
    } else {
      t.sh = op.h0 + (op.h1 - op.h0) * k;
    }
    if (k >= 1) t.ops.shift();
    return dt - use;
  }

  private withIdentity(fn: () => void) {
    this.g.save();
    this.g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    try { fn(); } finally { this.g.restore(); }
  }

  private stroke(x0: number, y0: number, x1: number, y1: number, color: string, width: number) {
    const p = this.toScreen(x0, y0), q = this.toScreen(x1, y1);
    const c = this.g;
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
  }

  private shapePath(c: CanvasRenderingContext2D, t: { shape: string; x: number; y: number; h: number; width: number }) {
    const p = this.toScreen(t.x, t.y);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(-t.h * Math.PI / 180);
    c.beginPath();
    if (t.shape === "circle") c.arc(0, 0, 10, 0, Math.PI * 2);
    else {
      const pts = SHAPES[t.shape] ?? SHAPES.classic;
      pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
      c.closePath();
    }
  }

  private drawShapeOn(c: CanvasRenderingContext2D, t: TurtleState, at?: { x: number; y: number; h: number }) {
    const s = at ?? { x: t.sx, y: t.sy, h: t.sh };
    this.shapePath(c, { shape: t.shape, ...s, width: t.width });
    c.fillStyle = t.fillcolor; c.strokeStyle = t.pencolor; c.lineWidth = Math.max(1, Math.min(3, t.width));
    c.fill(); c.stroke();
    c.restore();
  }

  private drawTurtles() {
    const c = this.og;
    c.clearRect(0, 0, SCREEN_W, SCREEN_H);
    for (const t of this.turtles) if (t.used && t.visible) this.drawShapeOn(c, t);
  }

  private rate(t: TurtleState) { return t.speed <= 0 ? Infinity : 40 * Math.pow(t.speed, 1.4); }

  private push(t: TurtleState, op: TurtleOp): number {
    t.used = true;
    this.used = true;
    t.ops.push(op);
    if (op.dur <= 0 && t.ops.length === 1) { while (t.ops.length && t.ops[0].dur <= 0) this.stepOp(t, 0); this.drawTurtles(); }
    return op.dur;
  }
  private doOp(t: TurtleState, fn: () => void) { return this.push(t, { kind: "do", fn, dur: 0, t: 0 }); }

  private move(t: TurtleState, x1: number, y1: number): number {
    const dist = Math.hypot(x1 - t.x, y1 - t.y);
    const d = this.push(t, { kind: "move", x0: t.x, y0: t.y, x1, y1, dur: dist / this.rate(t), t: 0, pen: t.pen, color: t.pencolor, width: t.width, lx: t.x, ly: t.y });
    if (t.fill) {
      if (t.pen) t.fill.segs.push([[t.x, t.y], [x1, y1], t.pencolor, t.width]);
      t.fill.pts.push([x1, y1]);
    }
    t.x = x1; t.y = y1;
    return d;
  }
  private forward(t: TurtleState, dist: number): number {
    const r = t.h * Math.PI / 180;
    return this.move(t, t.x + Math.cos(r) * dist, t.y + Math.sin(r) * dist);
  }
  private turn(t: TurtleState, deg: number): number {
    const d = this.push(t, { kind: "turn", h0: t.h, h1: t.h + deg, dur: Math.abs(deg) / (this.rate(t) * 3), t: 0 });
    t.h = ((t.h + deg) % 360 + 360) % 360;
    // a operação termina com o ângulo normalizado
    const last = t.ops[t.ops.length - 1];
    if (last && last.kind === "turn") { /* o desenho usa h1 até terminar */ }
    return d;
  }
  /** circle(raio, extensao, passos): mesmo algoritmo do Python (polígono que se aproxima do círculo). */
  private circle(t: TurtleState, radius: number, extent = 360, steps?: number): number {
    const frac = Math.abs(extent) / 360;
    const n = steps ?? 1 + Math.floor(Math.min(11 + Math.abs(radius) / 6, 59) * frac);
    let w = extent / n, w2 = 0.5 * w;
    let l = 2 * radius * Math.sin(w2 * Math.PI / 180);
    if (radius < 0) { l = -l; w = -w; w2 = -w2; }
    let dur = this.turn(t, w2);
    for (let i = 0; i < n; i++) { dur += this.forward(t, l); dur += this.turn(t, w); }
    dur += this.turn(t, -w2);
    return dur;
  }

  private wait(d: number) { return d > 0 && Number.isFinite(d) ? waitFor(d) : undefined; }

  private makeTurtleFns(): TurtleFn[] {
    const n = (a: Value[], i: number, name: string, lang: Lang, def?: number) => num(a, i, name, lang, def);
    const fnColor = (a: Value[], lang: Lang) => colorFrom(a, 0, lang);
    const F = (id: string, names: N, run: TurtleFn["run"], returns?: TurtleFn["returns"]): TurtleFn => ({ id, names, run, returns });
    return [
      F("forward", N("avance", "forward", "avanzar"), (t, a, l) => this.wait(this.forward(t, n(a, 0, "avance", l)))),
      F("back", N("recue", "back", "retroceder"), (t, a, l) => this.wait(this.forward(t, -n(a, 0, "recue", l)))),
      F("right", N("direita", "right", "derecha"), (t, a, l) => this.wait(this.turn(t, -n(a, 0, "direita", l)))),
      F("left", N("esquerda", "left", "izquierda"), (t, a, l) => this.wait(this.turn(t, n(a, 0, "esquerda", l)))),
      F("goto", N("va_para", "goto", "ir_a"), (t, a, l) => this.wait(this.move(t, n(a, 0, "va_para", l), n(a, 1, "va_para", l)))),
      F("setx", N("mude_x", "setx", "cambiar_x"), (t, a, l) => this.wait(this.move(t, n(a, 0, "mude_x", l), t.y))),
      F("sety", N("mude_y", "sety", "cambiar_y"), (t, a, l) => this.wait(this.move(t, t.x, n(a, 0, "mude_y", l)))),
      F("setheading", N("aponte", "setheading", "apuntar"), (t, a, l) => {
        const target = n(a, 0, "aponte", l);
        const d = ((target - t.h) % 360 + 540) % 360 - 180;
        return this.wait(this.turn(t, d));
      }),
      F("home", N("origem", "home", "origen"), (t) => {
        let d = this.move(t, 0, 0);
        d += this.turn(t, ((0 - t.h) % 360 + 540) % 360 - 180);
        return this.wait(d);
      }),
      F("circle", N("circulo", "circle", "circulo"), (t, a, l) => this.wait(this.circle(t, n(a, 0, "circulo", l), n(a, 1, "circulo", l, 360), a[2] === undefined ? undefined : Math.max(1, Math.floor(n(a, 2, "circulo", l)))))),
      F("dot", N("ponto", "dot", "punto"), (t, a, l) => {
        const size = a[0] === undefined ? Math.max(t.width + 4, t.width * 2) : n(a, 0, "ponto", l);
        const color = a[1] === undefined ? t.pencolor : colorFrom(a, 1, l);
        const x = t.x, y = t.y;
        this.doOp(t, () => { const p = this.toScreen(x, y); this.g.fillStyle = color; this.g.beginPath(); this.g.arc(p.x, p.y, size / 2, 0, Math.PI * 2); this.g.fill(); });
      }),
      F("stamp", N("carimbe", "stamp", "sellar"), (t) => {
        const snap = { ...t, x: t.x, y: t.y, h: t.h } as TurtleState;
        const at = { x: t.x, y: t.y, h: t.h };
        this.doOp(t, () => this.drawShapeOn(this.g, snap, at));
      }),
      F("speed", N("velocidade", "speed", "velocidad"), (t, a, l) => {
        if (a[0] === undefined) return t.speed;
        const v = n(a, 0, "velocidade", l);
        t.speed = v > 10 || v < 0.5 ? 0 : Math.round(v);
      }, "number"),
      F("pensize", N("espessura_caneta", "pensize", "grosor_lapiz"), (t, a, l) => {
        if (a[0] === undefined) return t.width;
        t.width = Math.max(0.5, n(a, 0, "espessura_caneta", l));
      }, "number"),
      F("pencolor", N("cor_caneta", "pencolor", "color_lapiz"), (t, a, l) => { t.pencolor = fnColor(a, l); t.used = true; this.used = true; }),
      F("fillcolor", N("cor_preenchimento", "fillcolor", "color_relleno"), (t, a, l) => { t.fillcolor = fnColor(a, l); t.used = true; }),
      F("color", N("cor", "color", "color"), (t, a, l) => {
        t.used = true;
        if (typeof a[0] === "number") { t.pencolor = t.fillcolor = colorFrom(a, 0, l); return; }
        t.pencolor = colorFrom(a, 0, l);
        t.fillcolor = a[1] === undefined ? t.pencolor : colorFrom(a, 1, l);
      }),
      F("begin_fill", N("comece_preenchimento", "begin_fill", "comenzar_relleno"), (t) => { t.fill = { pts: [[t.x, t.y]], segs: [] }; t.used = true; }),
      F("end_fill", N("termine_preenchimento", "end_fill", "terminar_relleno"), (t) => {
        const f = t.fill; t.fill = null;
        if (!f || f.pts.length < 3) return;
        const color = t.fillcolor;
        this.doOp(t, () => {
          const c = this.g;
          c.fillStyle = color;
          c.beginPath();
          f.pts.forEach(([x, y], i) => { const p = this.toScreen(x, y); if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); });
          c.closePath();
          c.fill("evenodd");
          // como no Python, o contorno fica por cima do preenchimento
          for (const [[x0, y0], [x1, y1], col, w] of f.segs) this.stroke(x0, y0, x1, y1, col, w);
        });
      }),
      F("penup", N("levante_caneta", "penup", "levantar_lapiz"), (t) => { t.pen = false; t.used = true; }),
      F("pendown", N("abaixe_caneta", "pendown", "bajar_lapiz"), (t) => { t.pen = true; t.used = true; }),
      F("isdown", N("caneta_abaixada", "isdown", "lapiz_abajo"), (t) => t.pen, "boolean"),
      F("hideturtle", N("esconda_tartaruga", "hideturtle", "ocultar_tortuga"), (t) => { t.visible = false; this.drawTurtles(); }),
      F("showturtle", N("mostre_tartaruga", "showturtle", "mostrar_tortuga"), (t) => { t.visible = true; t.used = true; this.drawTurtles(); }),
      F("isvisible", N("tartaruga_visivel", "isvisible", "tortuga_visible"), (t) => t.visible, "boolean"),
      F("shape", N("forma", "shape", "forma"), (t, a, l) => {
        if (a[0] === undefined) return t.shape;
        const k = SHAPE_NAMES[stripAccents(String(a[0]).toLowerCase())];
        if (!k) throw new Error(msg(MSG.shape, l, a[0]));
        t.shape = k; t.used = true; this.drawTurtles();
      }, "string"),
      F("write", N("escreva_texto", "write", "escribir_texto"), (t, a, l) => {
        const text = a[0] === undefined ? "" : typeof a[0] === "string" ? a[0] : String(toJS(a[0]));
        const size = n(a, 1, "escreva_texto", l, 14);
        const align = ALIGN[stripAccents(String(a[2] ?? "esquerda").toLowerCase())] ?? "left";
        const x = t.x, y = t.y, color = t.pencolor;
        this.doOp(t, () => {
          const p = this.toScreen(x, y);
          const c = this.g;
          c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic";
          c.font = `${Math.max(6, Math.min(200, size))}px system-ui, sans-serif`;
          c.fillText(text, p.x, p.y);
          c.textAlign = "left";
        });
      }),
      F("xcor", N("tartaruga_x", "xcor", "tortuga_x"), (t) => Math.round(t.x * 1e6) / 1e6, "number"),
      F("ycor", N("tartaruga_y", "ycor", "tortuga_y"), (t) => Math.round(t.y * 1e6) / 1e6, "number"),
      F("heading", N("direcao", "heading", "direccion"), (t) => Math.round(t.h * 1e6) / 1e6, "number"),
      F("position", N("posicao", "position", "posicion"), (t) => new Multi([Math.round(t.x * 1e6) / 1e6, Math.round(t.y * 1e6) / 1e6])),
      F("distance", N("distancia", "distance", "distancia"), (t, a, l) => Math.hypot(n(a, 0, "distancia", l) - t.x, n(a, 1, "distancia", l) - t.y), "number"),
      F("towards", N("direcao_para", "towards", "direccion_hacia"), (t, a, l) => {
        const ang = Math.atan2(n(a, 1, "direcao_para", l) - t.y, n(a, 0, "direcao_para", l) - t.x) * 180 / Math.PI;
        return Math.round(((ang % 360) + 360) % 360 * 1e6) / 1e6;
      }, "number"),
      F("clear", N("limpe_desenho", "clear", "limpiar_dibujo"), (t) => { this.doOp(t, () => this.wipe()); }),
      F("reset", N("reinicie", "reset", "reiniciar"), (t) => {
        this.doOp(t, () => this.wipe());
        Object.assign(t, { x: 0, y: 0, h: 0, sx: 0, sy: 0, sh: 0, pen: true, pencolor: "#000000", fillcolor: "#000000", width: 1, visible: true, fill: null });
        this.drawTurtles();
      }),
    ];
  }

  /** Cria uma tartaruga nova como objeto PSEUDO, com métodos nos três idiomas. */
  private newTurtleObject(): PTable {
    const t = new TurtleState();
    t.used = true;
    this.turtles.push(t);
    const obj = new PTable();
    obj.label = "tartaruga";
    this.objs.set(obj, t);
    for (const f of this.turtleFns) {
      const self = this;
      const nf = new NativeFunction("turtle:" + f.id, function* (args: Value[], ctx: any): Generator<any, any, any> {
        const st = args[0] instanceof PTable ? self.objs.get(args[0]) : undefined;
        if (!st) throw new RawError("PS-E021", { fn: ctx.displayName, message: msg(MSG.method, ctx.lang, f.names[ctx.lang as Lang]) });
        let r: any;
        try { r = f.run(st, args.slice(1), ctx.lang); } catch (e: any) { throw new RawError("PS-E021", { fn: ctx.displayName, message: String(e?.message ?? e) }); }
        if (r && typeof r === "object" && "__pseudoWait" in r) { yield { t: "wait", s: r.__pseudoWait }; r = r.value; }
        return r;
      } as any, true, f.names);
      for (const lang of ["pt", "en", "es"] as Lang[]) obj.set(f.names[lang], nf);
    }
    this.drawTurtles();
    return obj;
  }

  // ---------------- extensões ----------------
  private turtleExt(): Extension {
    const fns: ExtensionFunction[] = this.turtleFns.map((f) => ({
      id: f.id, names: f.names, returns: f.returns, luau: `Turtle.${f.id}`,
      run: (a: Value[], c: any) => f.run(this.turtle, a, c.lang),
    }));
    fns.push(
      { id: "Turtle", names: N("nova_tartaruga", "Turtle", "nueva_tortuga"), luau: "Turtle.new", returns: "table" as any, run: () => this.newTurtleObject() },
      { id: "bgcolor", names: N("cor_fundo", "bgcolor", "color_fondo"), luau: "Turtle.bgcolor", run: (a, c) => { this.setBackground(colorFrom(a, 0, c.lang)); if (!this.o.background) this.wipe(); } },
      {
        id: "key_down", names: N("tecla_pressionada", "key_down", "tecla_presionada"), returns: "boolean", luau: "Screen.keyDown",
        run: (a) => {
          const k = stripAccents(String(a[0] ?? "").toLowerCase());
          const map: Record<string, string> = { espaco: "space", espacio: "space", cima: "up", arriba: "up", baixo: "down", abajo: "down", esquerda: "left", izquierda: "left", direita: "right", derecha: "right" };
          const key = map[k] ?? k;
          return key === "qualquer" || key === "any" || key === "cualquiera" ? this.keys.size > 0 : this.keys.has(key);
        },
      },
    );
    return {
      id: "turtle", names: N("Tartaruga", "Turtle", "Tortuga"), color: "#2f8a2a",
      functions: fns,
      methods: this.turtleFns.map((f) => ({ id: "turtle:" + f.id, names: f.names })),
      events: [{ id: "frame", names: N("quadro", "frame", "cuadro"), luau: "frame" }],
    };
  }

  private screenExt(): Extension {
    const g = () => { this.used = true; return this.g; };
    const shape = (filled: boolean, draw: (c: CanvasRenderingContext2D) => void) => {
      const c = g();
      c.fillStyle = this.fill; c.strokeStyle = this.fill; c.lineWidth = this.lineWidth; c.lineJoin = "round";
      c.beginPath(); draw(c);
      if (filled) c.fill(); else c.stroke();
    };
    const nums = (a: Value[], k: number, name: string, lang: Lang) => Array.from({ length: k }, (_, i) => num(a, i, name, lang));
    const f = (id: string, names: N, run: ExtensionFunction["run"], returns?: ExtensionFunction["returns"]): ExtensionFunction => ({ id, names, run, returns });
    return {
      id: "screenlib", names: N("Tela", "Screen", "Pantalla"), color: "#4c97ff",
      modules: [{
        id: "screen", names: N("tela", "screen", "pantalla"), luau: "Screen",
        functions: [
          f("clear", N("limpe", "clear", "limpiar"), (a, c) => {
            const x = g();
            if (a[0] === undefined) { this.withIdentity(() => this.wipe()); return; }
            const color = colorFrom(a, 0, c.lang);
            this.withIdentity(() => { x.fillStyle = color; x.fillRect(0, 0, SCREEN_W, SCREEN_H); });
          }),
          f("background", N("cor_fundo", "background", "color_fondo"), (a, c) => { this.used = true; this.setBackground(colorFrom(a, 0, c.lang)); if (!this.o.background) this.wipe(); }),
          f("color", N("cor", "color", "color"), (a, c) => { this.fill = colorFrom(a, 0, c.lang); }),
          f("line_width", N("espessura", "line_width", "grosor"), (a, c) => { this.lineWidth = Math.max(0.5, num(a, 0, "espessura", c.lang)); }),
          f("rectangle", N("retangulo", "rectangle", "rectangulo"), (a, c) => {
            const [x, y, w, h] = nums(a, 4, "retangulo", c.lang);
            shape(bool(a[4], true), (k) => k.rect(x, y, w, h));
          }),
          f("circle", N("circulo", "circle", "circulo"), (a, c) => {
            const [x, y, r] = nums(a, 3, "circulo", c.lang);
            shape(bool(a[3], true), (k) => k.arc(x, y, Math.max(0, r), 0, Math.PI * 2));
          }),
          f("ellipse", N("elipse", "ellipse", "elipse"), (a, c) => {
            const [x, y, rx, ry] = nums(a, 4, "elipse", c.lang);
            shape(bool(a[4], true), (k) => k.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2));
          }),
          f("arc", N("arco", "arc", "arco"), (a, c) => {
            const [x, y, r, a1, a2] = nums(a, 5, "arco", c.lang);
            const filled = bool(a[5], true);
            shape(filled, (k) => { if (filled) k.moveTo(x, y); k.arc(x, y, Math.max(0, r), a1 * Math.PI / 180, a2 * Math.PI / 180); if (filled) k.closePath(); });
          }),
          f("triangle", N("triangulo", "triangle", "triangulo"), (a, c) => {
            const p = nums(a, 6, "triangulo", c.lang);
            shape(bool(a[6], true), (k) => { k.moveTo(p[0], p[1]); k.lineTo(p[2], p[3]); k.lineTo(p[4], p[5]); k.closePath(); });
          }),
          f("polygon", N("poligono", "polygon", "poligono"), (a, c) => {
            const pts = a[0] instanceof PTable ? (a[0] as PTable).arr : [];
            if (pts.length < 6) throw new Error(msg(MSG.polygon, c.lang));
            shape(bool(a[1], true), (k) => {
              for (let i = 0; i + 1 < pts.length; i += 2) (i ? k.lineTo(Number(pts[i]), Number(pts[i + 1])) : k.moveTo(Number(pts[i]), Number(pts[i + 1])));
              k.closePath();
            });
          }),
          f("line", N("linha", "line", "linea"), (a, c) => {
            const p = nums(a, 4, "linha", c.lang);
            shape(false, (k) => { k.lineCap = "round"; k.moveTo(p[0], p[1]); k.lineTo(p[2], p[3]); });
          }),
          f("point", N("ponto", "point", "punto"), (a, c) => {
            const [x, y] = nums(a, 2, "ponto", c.lang);
            const k = g(); k.fillStyle = this.fill; k.fillRect(x - this.lineWidth / 2, y - this.lineWidth / 2, this.lineWidth, this.lineWidth);
          }),
          f("text", N("texto", "text", "texto"), (a, c) => {
            const t = a[0] === undefined ? "" : (typeof a[0] === "string" ? a[0] : typeof a[0] === "number" ? String(a[0]) : String(toJS(a[0])));
            const x = num(a, 1, "texto", c.lang), y = num(a, 2, "texto", c.lang), size = num(a, 3, "texto", c.lang, 16);
            const k = g(); k.fillStyle = this.fill; k.textBaseline = "top";
            k.font = `600 ${Math.max(6, Math.min(200, size))}px system-ui, sans-serif`;
            k.fillText(t, x, y);
          }),
          f("text_width", N("largura_texto", "text_width", "ancho_texto"), (a, c) => {
            const k = this.g;
            k.font = `600 ${Math.max(6, Math.min(200, num(a, 1, "largura_texto", c.lang, 16)))}px system-ui, sans-serif`;
            return Math.round(k.measureText(String(a[0] ?? "")).width);
          }, "number"),
          f("pixels", N("pixels", "pixels", "pixeles"), (a, c) => {
            // Desenho por matriz de caracteres: {"..##..", ".####."}; "." e " " são transparentes.
            const rows = a[0] instanceof PTable ? (a[0] as PTable).arr : [];
            const x = num(a, 1, "pixels", c.lang), y = num(a, 2, "pixels", c.lang), size = num(a, 3, "pixels", c.lang, 4);
            const pal = a[4] instanceof PTable ? (a[4] as PTable) : undefined;
            const cache = new Map<string, string>();
            const colorOf = (ch: string) => {
              let col = cache.get(ch);
              if (!col) { const v = pal?.get(ch); col = v === undefined ? this.fill : colorFrom([v], 0, c.lang); cache.set(ch, col); }
              return col;
            };
            const k = g();
            rows.forEach((row, r) => {
              const s = String(row ?? "");
              let i = 0;
              while (i < s.length) {
                const ch = s[i];
                if (ch === "." || ch === " ") { i++; continue; }
                let j = i + 1;
                while (j < s.length && s[j] === ch) j++;
                k.fillStyle = colorOf(ch);
                k.fillRect(x + i * size, y + r * size, (j - i) * size + 0.5, size + 0.5);
                i = j;
              }
            });
          }),
          f("push", N("empilhe", "push", "apilar"), () => { g().save(); this.pushes++; }),
          f("pop", N("desempilhe", "pop", "desapilar"), () => { if (this.pushes > 0) { this.g.restore(); this.pushes--; } }),
          f("translate", N("translade", "translate", "trasladar"), (a, c) => { const [x, y] = nums(a, 2, "translade", c.lang); g().translate(x, y); }),
          f("rotate", N("gire", "rotate", "rotar"), (a, c) => { g().rotate(num(a, 0, "gire", c.lang) * Math.PI / 180); }),
          f("scale", N("escale", "scale", "escalar"), (a, c) => { const sx = num(a, 0, "escale", c.lang); g().scale(sx, num(a, 1, "escale", c.lang, sx)); }),
          // Para jogos: dois retângulos (x, y, largura, altura) se encostam?
          { ...f("collide", N("colidiu", "collided", "colisiono"), (a, c) => {
            const [x1, y1, w1, h1, x2, y2, w2, h2] = nums(a, 8, "colidiu", c.lang);
            return x1 < x2 + w2 && x2 < x1 + w1 && y1 < y2 + h2 && y2 < y1 + h1;
          }, "boolean"), luau: (x: string[]) => `(${x[0]} < ${x[4]} + ${x[6]} and ${x[4]} < ${x[0]} + ${x[2]} and ${x[1]} < ${x[5]} + ${x[7]} and ${x[5]} < ${x[1]} + ${x[3]})` },
          // Distância entre dois pontos
          { ...f("distance", N("distancia", "distance", "distancia"), (a, c) => {
            const [x1, y1, x2, y2] = nums(a, 4, "distancia", c.lang);
            return Math.hypot(x2 - x1, y2 - y1);
          }, "number"), luau: (x: string[]) => `math.sqrt((${x[2]} - ${x[0]}) ^ 2 + (${x[3]} - ${x[1]}) ^ 2)` },
          f("mouse_x", N("mouse_x", "mouse_x", "raton_x"), () => Math.round(this.mouse.x), "number"),
          f("mouse_y", N("mouse_y", "mouse_y", "raton_y"), () => Math.round(this.mouse.y), "number"),
          f("mouse_down", N("mouse_pressionado", "mouse_down", "raton_presionado"), () => this.mouse.down, "boolean"),
        ],
        values: [
          { id: "width", names: N("largura", "width", "ancho"), value: SCREEN_W },
          { id: "height", names: N("altura", "height", "alto"), value: SCREEN_H },
        ],
      }],
    };
  }

  private soundExt(): Extension {
    const s = this.synth;
    const f = (id: string, names: N, run: ExtensionFunction["run"]): ExtensionFunction => ({ id, names, run });
    return {
      id: "soundlib", names: N("Som", "Sound", "Sonido"), color: "#cf63cf",
      modules: [{
        id: "sound", names: N("som", "sound", "sonido"), luau: "Sound",
        functions: [
          f("note", N("nota", "note", "nota"), (a, c) => {
            const midi = noteToMidi(a[0], c.lang);
            const dur = Math.max(0, num(a, 1, "nota", c.lang, 0.5));
            s.note(midi, dur);
            return waitFor(dur);
          }),
          f("rest", N("pausa", "rest", "silencio"), (a, c) => waitFor(Math.max(0, num(a, 0, "pausa", c.lang, 0.5)))),
          f("frequency", N("frequencia", "frequency", "frecuencia"), (a, c) => {
            const hz = num(a, 0, "frequencia", c.lang), dur = Math.max(0, num(a, 1, "frequencia", c.lang, 0.5));
            s.freq(hz, dur);
            return waitFor(dur);
          }),
          f("instrument", N("instrumento", "instrument", "instrumento"), (a, c) => {
            const key = stripAccents(String(a[0] ?? "").toLowerCase());
            if (!INSTRUMENTS[key]) throw new Error(msg(MSG.sound, c.lang, a[0]));
            s.instrument = INSTRUMENTS[key];
          }),
          f("effect", N("efeito", "effect", "efecto"), (a, c) => {
            const key = stripAccents(String(a[0] ?? "").toLowerCase());
            if (!EFFECTS[key]) throw new Error(msg(MSG.sound, c.lang, a[0]));
            s.effect(EFFECTS[key]);
          }),
          f("volume", N("volume", "volume", "volumen"), (a, c) => { s.setVolume(num(a, 0, "volume", c.lang) / 100); }),
          f("say", N("fale", "say", "hablar"), (a, c) => s.say(String(a[0] ?? ""), c.lang)),
          f("stop", N("pare", "stop", "parar"), () => { s.stop(); }),
        ],
      }],
    };
  }

  private fileExt(): Extension {
    const fs = this.files;
    const f = (id: string, names: N, run: ExtensionFunction["run"]): ExtensionFunction => ({ id, names, run });
    const text = (v: Value) => (typeof v === "string" ? v : v === undefined ? "" : typeof v === "number" ? String(v) : String(toJS(v)));
    return {
      id: "filelib", names: N("Arquivos", "Files", "Archivos"), color: "#ff8c1a",
      modules: [{
        id: "file", names: N("arquivo", "file", "archivo"), luau: "File",
        functions: [
          f("write", N("escreva", "write", "escribir"), (a, c) => { fs.write(String(a[0]), text(a[1]), c.lang); }),
          f("append", N("acrescente", "append", "agregar"), (a, c) => { fs.write(String(a[0]), (fs.read(String(a[0]), c.lang) ?? "") + text(a[1]), c.lang); }),
          { ...f("read", N("leia", "read", "leer"), (a, c) => fs.read(String(a[0]), c.lang)), returns: "string" },
          { ...f("lines", N("linhas", "lines", "lineas"), (a, c) => {
            const t = fs.read(String(a[0]), c.lang);
            if (t === undefined) return undefined;
            const lines = t.split(/\r?\n/);
            if (lines.length && lines[lines.length - 1] === "") lines.pop();
            return PTable.fromArray(lines);
          }), returns: "table" },
          { ...f("exists", N("existe", "exists", "existe"), (a, c) => fs.read(String(a[0]), c.lang) !== undefined), returns: "boolean" },
          f("delete", N("apague", "delete", "borrar"), (a, c) => { fs.remove(String(a[0]), c.lang); }),
          { ...f("list", N("liste", "list", "listar"), () => PTable.fromArray(fs.list())), returns: "table" },
        ],
      }],
    };
  }
}

