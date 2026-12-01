// arena.ts — Jogo 6: Arena dos robôs. O MetalgabuTRON abriu uma arena de treino: o aluno programa
// um robô que escaneia, mira, atira e anda. Os adversários (Alvo, Pião, Corredor, Tanque e o chefe
// Mk II) têm o "cérebro" escrito aqui em TypeScript; no Duelo, o adversário é o código de um colega,
// rodando numa segunda máquina PSEUDO dentro do palco.
//
// Coordenadas: a arena vai de 0 a 100 nos dois eixos, com (0, 0) no canto de baixo à esquerda.
// Ângulos em graus como na matemática: 0 = direita, 90 = cima, 180 = esquerda, 270 = baixo.
import { Pseudo, type Extension } from "../../../src/index.js";
import { roboMon, mk2, C, OL } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { sons } from "../nucleo/sons.js";
import { aviso, salvarArquivo } from "../nucleo/ui.js";

// ------------------------------------------------------------
// Regras da arena
// ------------------------------------------------------------
export const REGRAS = {
  tamanho: 100,
  raio: 3.5,
  velMax: 24, // unidades por segundo com velocidade 100
  aceleracao: 90,
  recarga: 0.8, // segundos entre tiros
  velBala: 80,
  alcance: 70,
  aberturaMax: 30,
  caixa: 5, // metade do lado da caixa
  bateria: 40, // energia que a bateria devolve
  tempoBateria: 6, // segundos para a próxima bateria aparecer
};
/** O canhão do Mk II é mais forte. */
export const FORCA_MK2 = 1.3;
/** Dano da explosão conforme a distância até o centro do robô. */
export const danoExplosao = (d: number) => (d < 3 ? 10 : d < 6 ? 6 : d < 10 ? 3 : 0);

export type TipoRobo = "jogador" | "alvo" | "piao" | "corredor" | "tanque" | "mk2" | "colega";
export interface Robo {
  i: number;
  tipo: TipoRobo;
  nome: string;
  cor: string;
  x: number; y: number; vx: number; vy: number;
  dirMov: number; velAlvo: number;
  energia: number; energiaMax: number; armadura: number;
  recarga: number;
  tiro: { dir: number; dist: number } | null;
  mira: number;
  voa: boolean;
  armado: boolean;
  velocidade: number; // fator da velocidade máxima (IA)
  /** escaneamento desenhado: direção, abertura, quando */
  scan: { dir: number; ab: number; t: number; achou: boolean } | null;
  ia: Record<string, number>;
  tomouDano: number;
}
export interface Bala { x: number; y: number; dx: number; dy: number; resta: number; dono: number; forca: number }

export interface InimigoDef { tipo: Exclude<TipoRobo, "jogador" | "colega">; x?: number; y?: number; armado?: boolean; energia?: number }
export interface MapaArena {
  jogador: [number, number];
  energiaJogador?: number;
  inimigos: InimigoDef[];
  caixas?: [number, number][];
  baterias?: boolean;
  /** Fase 4: passar pelos 4 cantos sem bater na parede. */
  cantos?: boolean;
  /** Onde a primeira bateria aparece (sem isso, é sorteada). */
  bateriaInicial?: [number, number];
  /** Sorteia a posição do primeiro inimigo (perto do jogador, sem caixa no caminho). */
  sorteio?: boolean;
  tempo?: number;
  /** Duelo: o adversário pode ser o código de um colega. */
  duelo?: boolean;
}
type Fase = FaseDef<MapaArena>;

const rad = (g: number) => (g * Math.PI) / 180;
const graus = (r: number) => ((((r * 180) / Math.PI) % 360) + 360) % 360;
const difAng = (a: number, b: number) => { const d = (((a - b) % 360) + 540) % 360 - 180; return Math.abs(d); };
function aleatorio(semente: number) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const PERFIS: Record<string, { nome: string; cor: string; energia: number; armadura: number; vel: number; voa?: boolean }> = {
  jogador: { nome: "Você", cor: C.aqua, energia: 100, armadura: 1, vel: 1 },
  colega: { nome: "Colega", cor: C.coral, energia: 100, armadura: 1, vel: 1 },
  alvo: { nome: "Alvo", cor: "#c9ced8", energia: 30, armadura: 1, vel: 0 },
  piao: { nome: "Pião", cor: C.violeta, energia: 60, armadura: 1, vel: 0.3 },
  corredor: { nome: "Corredor", cor: "#ffd23f", energia: 40, armadura: 1, vel: 0.55 },
  tanque: { nome: "Tanque", cor: "#5f8f4e", energia: 50, armadura: 0.5, vel: 0.25 },
  mk2: { nome: "Mk II", cor: C.coral, energia: 80, armadura: 0.8, vel: 0.7, voa: true },
};

// ------------------------------------------------------------
// Mundo (sem desenho): física, tiros, escaneamento e cérebros dos adversários
// ------------------------------------------------------------
export class MundoArena {
  t = 0;
  robos: Robo[] = [];
  balas: Bala[] = [];
  explosoes: { x: number; y: number; t: number }[] = [];
  caixas: [number, number][];
  bateria: { x: number; y: number } | null = null;
  proxBateria = 0;
  cantos: { x: number; y: number; ok: boolean }[] = [];
  falha: string | null = null;
  terminou = false;
  /** Tempo de luta que os comandos do aluno já "pagaram": a tela só avança o mundo até aí,
   *  assim a luta é justa em qualquer aparelho e em qualquer velocidade. */
  credito = 0;
  private calmo = 0;
  rnd: () => number;
  /** eventos para o palco tocar sons e animar */
  eventos: { tipo: "tiro" | "explosao" | "dano" | "parede" | "bateria" | "canto"; i?: number }[] = [];

  constructor(public mapa: MapaArena, semente = 1, colega = false) {
    this.rnd = aleatorio(semente);
    this.caixas = mapa.caixas ?? [];
    this.robos.push(this.novo("jogador", mapa.jogador[0], mapa.jogador[1], mapa.energiaJogador));
    if (colega) this.robos.push(this.novo("colega", 100 - mapa.jogador[0], 100 - mapa.jogador[1]));
    else mapa.inimigos.forEach((d, k) => {
      let [x, y] = [d.x ?? 70, d.y ?? 50];
      if (mapa.sorteio && k === 0) [x, y] = this.lugarSorteado();
      const r = this.novo(d.tipo, x, y, d.energia);
      r.armado = d.armado ?? (d.tipo !== "alvo");
      this.robos.push(r);
    });
    if (mapa.baterias) { if (mapa.bateriaInicial) this.bateria = { x: mapa.bateriaInicial[0], y: mapa.bateriaInicial[1] }; else this.novaBateria(); }
    if (mapa.cantos) this.cantos = [[12, 12], [88, 12], [88, 88], [12, 88]].map(([x, y]) => ({ x, y, ok: false }));
    this.marcarCantos();
  }
  private novo(tipo: TipoRobo, x: number, y: number, energia?: number): Robo {
    const p = PERFIS[tipo];
    const e = energia ?? p.energia;
    return { i: this.robos.length, tipo, nome: p.nome, cor: p.cor, x, y, vx: 0, vy: 0, dirMov: 0, velAlvo: 0, energia: e, energiaMax: Math.max(100, e), armadura: p.armadura,
      recarga: 0, tiro: null, mira: tipo === "jogador" ? 0 : 180, voa: !!p.voa, armado: true, velocidade: p.vel, scan: null, ia: { ang: this.rnd() * 360, prox: 0, wp: 0 }, tomouDano: -9 };
  }
  private lugarSorteado(): [number, number] {
    const [jx, jy] = this.mapa.jogador;
    for (let k = 0; k < 50; k++) {
      const a = this.rnd() * 360, d = 25 + this.rnd() * 20;
      const x = jx + Math.cos(rad(a)) * d, y = jy + Math.sin(rad(a)) * d;
      if (x > 10 && x < 90 && y > 10 && y < 90 && !this.bloqueado(jx, jy, x, y)) return [x, y];
    }
    return [jx + 30, jy];
  }
  get jogador() { return this.robos[0]; }
  inimigos() { return this.robos.slice(1); }
  vivos(r: Robo) { return r.energia > 0; }

  // ---- geometria ----
  private dentroCaixa(x: number, y: number, folga = 0) {
    return this.caixas.some(([cx, cy]) => Math.abs(x - cx) < REGRAS.caixa + folga && Math.abs(y - cy) < REGRAS.caixa + folga);
  }
  /** Uma caixa fica no caminho entre dois pontos? */
  bloqueado(x1: number, y1: number, x2: number, y2: number): boolean {
    const passos = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.5);
    for (let k = 1; k < passos; k++) { const f = k / passos; if (this.dentroCaixa(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)) return true; }
    return false;
  }
  private novaBateria() {
    for (let k = 0; k < 60; k++) {
      const x = 12 + this.rnd() * 76, y = 12 + this.rnd() * 76;
      if (!this.dentroCaixa(x, y, 6) && this.robos.every((r) => Math.hypot(r.x - x, r.y - y) > 18)) { this.bateria = { x, y }; return; }
    }
    this.bateria = { x: 50, y: 50 };
  }
  private marcarCantos() {
    const j = this.jogador;
    for (const c of this.cantos) if (!c.ok && Math.hypot(j.x - c.x, j.y - c.y) < 7) { c.ok = true; this.eventos.push({ tipo: "canto" }); }
  }

  // ---- comandos (iguais para o aluno, o colega e os adversários) ----
  escanear(i: number, dir: number, abertura: number): number {
    const r = this.robos[i];
    const ab = Math.max(1, Math.min(REGRAS.aberturaMax, Math.abs(abertura)));
    let melhor = 0;
    for (const o of this.robos) {
      if (o === r || !this.vivos(o)) continue;
      const d = Math.hypot(o.x - r.x, o.y - r.y);
      const a = graus(Math.atan2(o.y - r.y, o.x - r.x));
      // o robô conta se o centro ou a borda dele cai dentro do cone
      const meiaLargura = graus(Math.atan2(REGRAS.raio, Math.max(d, 0.01)));
      if (difAng(a, dir) > ab / 2 + meiaLargura) continue;
      if (this.bloqueado(r.x, r.y, o.x, o.y)) continue;
      if (!melhor || d < melhor) melhor = d;
    }
    r.scan = { dir, ab, t: this.t, achou: melhor > 0 };
    return Math.round(melhor * 10) / 10;
  }
  /** Atira (assim que o canhão estiver pronto). Devolve quanto tempo o robô fica recarregando:
   *  o aluno espera a recarga depois do tiro, então o próximo escanear já vê o mundo de agora. */
  atirar(i: number, dir: number, dist: number): number {
    const r = this.robos[i];
    r.tiro = { dir, dist: Math.max(0, Math.min(REGRAS.alcance, dist)) };
    r.mira = dir;
    return Math.max(0, r.recarga) + REGRAS.recarga;
  }
  mover(i: number, dir: number, vel: number) {
    const r = this.robos[i];
    r.dirMov = dir;
    r.velAlvo = Math.max(0, Math.min(100, vel));
    if (r.velAlvo > 0) r.mira = dir;
  }
  direcaoPara(i: number, x: number, y: number) { const r = this.robos[i]; return Math.round(graus(Math.atan2(y - r.y, x - r.x)) * 10) / 10; }
  distanciaPara(i: number, x: number, y: number) { const r = this.robos[i]; return Math.round(Math.hypot(x - r.x, y - r.y) * 10) / 10; }

  // ---- simulação ----
  passo(dt: number) {
    if (this.fim()) return;
    const h = 1 / 120;
    for (let s = dt; s > 1e-6; s -= h) this.tick(Math.min(h, s));
  }
  private tick(dt: number) {
    this.t += dt;
    const lim = this.mapa.tempo ?? 60;
    for (const r of this.robos) if (this.vivos(r) && r.tipo !== "jogador" && r.tipo !== "colega") this.cerebro(r, dt);
    for (const r of this.robos) {
      if (!this.vivos(r)) { r.vx = r.vy = 0; continue; }
      // recarga e tiro agendado
      r.recarga = Math.max(0, r.recarga - dt);
      if (r.tiro && r.recarga <= 0) {
        const { dir, dist } = r.tiro;
        r.tiro = null;
        r.recarga = REGRAS.recarga;
        this.balas.push({ x: r.x + Math.cos(rad(dir)) * (REGRAS.raio + 0.5), y: r.y + Math.sin(rad(dir)) * (REGRAS.raio + 0.5), dx: Math.cos(rad(dir)), dy: Math.sin(rad(dir)), resta: Math.max(0, dist - REGRAS.raio - 0.5), dono: r.i, forca: r.tipo === "mk2" ? FORCA_MK2 : 1 });
        this.eventos.push({ tipo: "tiro", i: r.i });
      }
      // movimento com aceleração
      const v = (r.velAlvo / 100) * REGRAS.velMax;
      const tx = Math.cos(rad(r.dirMov)) * v, ty = Math.sin(rad(r.dirMov)) * v;
      const ax = tx - r.vx, ay = ty - r.vy, am = Math.hypot(ax, ay), passoA = REGRAS.aceleracao * dt;
      if (am <= passoA) { r.vx = tx; r.vy = ty; } else { r.vx += (ax / am) * passoA; r.vy += (ay / am) * passoA; }
      const nx = r.x + r.vx * dt, ny = r.y + r.vy * dt;
      const m = REGRAS.raio;
      if (nx < m || nx > 100 - m || ny < m || ny > 100 - m) {
        // bateu na parede: o robô rebate e segue andando (não perde energia). Na Patrulha, a fase acaba.
        const bx = nx < m || nx > 100 - m, by = ny < m || ny > 100 - m;
        r.x = Math.max(m, Math.min(100 - m, nx)); r.y = Math.max(m, Math.min(100 - m, ny));
        if (Math.hypot(r.vx, r.vy) > 2) { this.eventos.push({ tipo: "parede", i: r.i }); if (this.mapa.cantos && r.tipo === "jogador") this.falha = "Bateu na parede! O robô precisa virar antes de chegar nela."; }
        if (bx) { r.vx = -r.vx; r.dirMov = 180 - r.dirMov; }
        if (by) { r.vy = -r.vy; r.dirMov = -r.dirMov; }
        r.dirMov = ((r.dirMov % 360) + 360) % 360;
      } else if (!r.voa && this.dentroCaixa(nx, ny, m)) {
        r.vx = r.vy = 0; r.velAlvo = 0;
      } else { r.x = nx; r.y = ny; }
    }
    // robô contra robô
    for (const a of this.robos) for (const b of this.robos) {
      if (a.i >= b.i || !this.vivos(a) || !this.vivos(b) || a.voa || b.voa) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < REGRAS.raio * 2 && d > 0) {
        const k = (REGRAS.raio * 2 - d) / 2 / d;
        a.x += (a.x - b.x) * k; a.y += (a.y - b.y) * k; b.x -= (a.x - b.x) * k; b.y -= (a.y - b.y) * k;
        a.vx = a.vy = b.vx = b.vy = 0;
      }
    }
    // balas
    for (const b of this.balas) {
      const passoB = Math.min(b.resta, REGRAS.velBala * dt);
      const nx = b.x + b.dx * passoB, ny = b.y + b.dy * passoB;
      b.resta -= passoB;
      const fora = nx < 0 || nx > 100 || ny < 0 || ny > 100;
      if (fora || this.dentroCaixa(nx, ny) || b.resta <= 1e-6) {
        b.x = Math.max(0, Math.min(100, nx)); b.y = Math.max(0, Math.min(100, ny)); b.resta = -1;
        this.explodir(b.x, b.y, b.forca);
      } else { b.x = nx; b.y = ny; }
    }
    this.balas = this.balas.filter((b) => b.resta >= 0);
    this.explosoes = this.explosoes.filter((e) => this.t - e.t < 0.5);
    // bateria
    if (this.mapa.baterias) {
      if (this.bateria) {
        for (const r of this.robos) if (this.vivos(r) && !r.voa && Math.hypot(r.x - this.bateria.x, r.y - this.bateria.y) < 6) {
          r.energia = Math.min(r.energiaMax, r.energia + REGRAS.bateria);
          this.bateria = null; this.proxBateria = this.t + REGRAS.tempoBateria;
          this.eventos.push({ tipo: "bateria", i: r.i });
          break;
        }
      } else if (this.t >= this.proxBateria) this.novaBateria();
    }
    this.marcarCantos();
    // fim por tempo, por energia ou porque o programa acabou e nada mais acontece
    if (!this.falha && !this.venceu()) {
      if (!this.vivos(this.jogador)) this.falha = "Seu robô ficou sem energia. Que tal se mexer para desviar dos tiros (ou buscar a bateria)?";
      else if (this.t >= lim) this.falha = `Acabou o tempo! ${this.quaseLa()}`;
      else if (this.terminou && !this.balas.length && !this.jogador.tiro) {
        this.calmo += dt;
        if (this.calmo > 1.2 && Math.hypot(this.jogador.vx, this.jogador.vy) < 0.1) this.falha = `O programa terminou antes da luta acabar. ${this.quaseLa()}`;
      }
    }
  }
  private explodir(x: number, y: number, forca = 1) {
    this.explosoes.push({ x, y, t: this.t });
    this.eventos.push({ tipo: "explosao" });
    for (const r of this.robos) {
      if (!this.vivos(r)) continue;
      const d = danoExplosao(Math.hypot(r.x - x, r.y - y)) * forca;
      if (d) this.dano(r, d);
    }
  }
  private dano(r: Robo, d: number) {
    r.energia = Math.max(0, r.energia - d * r.armadura);
    r.tomouDano = this.t;
    this.eventos.push({ tipo: "dano", i: r.i });
  }

  // ---- cérebros dos adversários ----
  private cerebro(r: Robo, dt: number) {
    const j = this.jogador, ia = r.ia;
    const veJogador = this.vivos(j) && !this.bloqueado(r.x, r.y, j.x, j.y);
    const distJ = Math.hypot(j.x - r.x, j.y - r.y), angJ = graus(Math.atan2(j.y - r.y, j.x - r.x));
    switch (r.tipo) {
      case "alvo": break;
      case "piao": {
        // gira o canhão e atira para todo lado, andando em roda
        ia.ang = (ia.ang + 160 * dt) % 360;
        this.mover(r.i, ia.ang + 90, 100 * r.velocidade);
        if (r.armado && r.recarga <= 0 && !r.tiro) this.atirar(r.i, ia.ang, 20 + this.rnd() * 40);
        break;
      }
      case "corredor": {
        // anda colado nas paredes, de canto em canto
        const wps = [[12, 12], [88, 12], [88, 88], [12, 88]];
        const [wx, wy] = wps[ia.wp % 4];
        if (Math.hypot(wx - r.x, wy - r.y) < 4) ia.wp++;
        this.mover(r.i, this.direcaoPara(r.i, wx, wy), 100 * r.velocidade);
        if (r.armado && veJogador && r.recarga <= 0 && !r.tiro) this.atirar(r.i, angJ + (this.rnd() - 0.5) * 20, distJ + (this.rnd() - 0.5) * 10);
        break;
      }
      case "tanque": {
        // lento: vai até um ponto sorteado e atira bem onde o jogador está agora
        if (this.t >= ia.prox) { ia.px = 20 + this.rnd() * 60; ia.py = 20 + this.rnd() * 60; ia.prox = this.t + 4; }
        this.mover(r.i, this.direcaoPara(r.i, ia.px, ia.py), Math.hypot(ia.px - r.x, ia.py - r.y) > 3 ? 100 * r.velocidade : 0);
        if (r.armado && veJogador && r.recarga <= 0 && !r.tiro && distJ <= REGRAS.alcance) { this.atirar(r.i, angJ, distJ); r.recarga = Math.max(r.recarga, 0); ia.extra = 0.7; }
        break;
      }
      case "mk2": {
        // voa rápido, muda de lugar quando apanha e mira na frente de quem anda
        if (this.t >= ia.prox || r.tomouDano > this.t - dt) { ia.px = 15 + this.rnd() * 70; ia.py = 15 + this.rnd() * 70; ia.prox = this.t + 3 + this.rnd() * 1.5; }
        this.mover(r.i, this.direcaoPara(r.i, ia.px, ia.py), Math.hypot(ia.px - r.x, ia.py - r.y) > 3 ? 100 * r.velocidade : 0);
        if (r.armado && veJogador && r.recarga <= 0 && !r.tiro && distJ <= REGRAS.alcance) {
          const tVoo = distJ / REGRAS.velBala;
          const px = j.x + j.vx * tVoo * 0.5, py = j.y + j.vy * tVoo * 0.5;
          this.atirar(r.i, graus(Math.atan2(py - r.y, px - r.x)) + (this.rnd() - 0.5) * 16, Math.hypot(px - r.x, py - r.y));
          ia.extra = 1.8;
        }
        break;
      }
    }
    // o Tanque e o Mk II recarregam mais devagar
    if ((r.tipo === "tanque" || r.tipo === "mk2") && r.tiro === null && ia.extra) { r.recarga += ia.extra; ia.extra = 0; }
  }

  venceu(): boolean {
    if (this.falha) return false;
    if (this.mapa.cantos) return this.cantos.every((c) => c.ok);
    return this.inimigos().length > 0 && this.inimigos().every((r) => !this.vivos(r));
  }
  fim() { return !!this.falha || this.venceu(); }
  quaseLa(): string {
    if (this.mapa.cantos) { const f = this.cantos.filter((c) => !c.ok).length; return `Faltou passar por ${f} ${f === 1 ? "canto" : "cantos"}.`; }
    const vivos = this.inimigos().filter((r) => this.vivos(r));
    return vivos.map((r) => `Faltou tirar ${Math.ceil(r.energia)} de energia do ${r.nome}.`).join(" ");
  }
}

// ------------------------------------------------------------
// Comandos do robô (o mesmo conjunto para o aluno e para o colega do Duelo)
// ------------------------------------------------------------
const DUR = { escanear: 0.06, atirar: 0.06, mover: 0.04, sensor: 0.03 };
type Acao = () => { dur: number; valor?: unknown } | "falhou";
/** Comandos do aluno passam pela tela (acendem o bloco, passo a passo); os do colega só esperam. */
export type Esperar = (node: { from: number; to: number } | undefined, acao: Acao) => unknown;
export function esperarPelaTela(ctl: Controle): Esperar {
  return (node, acao) => {
    let valor: unknown;
    return ctl.comando(node, () => { const r = acao(); if (r === "falhou") return "falhou"; valor = r.valor; return r.dur; }).then(() => valor);
  };
}
export const esperarDireto: Esperar = (_n, acao) => {
  const r = acao();
  return r === "falhou" ? new Promise(() => {}) : Pseudo.waitFor(r.dur, r.valor);
};

export function extensoesArena(esperar: Esperar, mundo: () => MundoArena | null, i = 0): Extension[] {
  const m = () => mundo()!;
  const vivo = () => { const w = mundo(); return !!w && !w.fim(); };
  const num = (v: unknown, nome: string) => {
    if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${nome} precisa ser um número.`);
    return v;
  };
  const r1 = (v: number) => Math.round(v * 10) / 10;
  /** Monta um comando: lê os argumentos, espera a duração (acendendo o bloco) e devolve o valor. */
  const fn = (id: string, nomes: [string, string, string], blocos: [string, string, string], padroes: number[], devolve: boolean,
    fazer: (a: unknown[]) => () => { dur: number; valor?: unknown }) => ({
    id, names: { pt: nomes[0], en: nomes[1], es: nomes[2] }, block: { pt: blocos[0], en: blocos[1], es: blocos[2] },
    params: padroes.map((d) => ({ type: "number" as const, default: d })),
    ...(devolve ? { returns: "number" as const } : {}),
    // luta acabada: se foi vitória, o comando só espera (a tela já vai comemorar); se foi derrota, falha
    run: (a: unknown[], ctx: any) => {
      const f = fazer(a);
      return esperar(ctx.node, () => {
        if (!vivo()) return mundo()?.venceu() ? { dur: 999 } : "falhou";
        const r = f();
        if (i === 0) m().credito += r.dur;
        return r;
      });
    },
  });
  const sensor = (v: () => number) => () => () => ({ dur: DUR.sensor, valor: r1(v()) });
  return [{
    id: "arena", names: { pt: "arena", en: "arena", es: "arena" }, color: "#4C97FF", categoria: "screen",
    functions: [
      fn("fire", ["atirar", "fire", "disparar"], ["atirar direção {0} distância {1}", "fire direction {0} distance {1}", "disparar dirección {0} distancia {1}"], [0, 50], false,
        (a) => { const d = num(a[0], "A direção"), di = num(a[1], "A distância"); return () => ({ dur: DUR.atirar + m().atirar(i, d, di) }); }),
      fn("drive", ["mover", "drive", "mover"], ["mover direção {0} velocidade {1}", "drive direction {0} speed {1}", "mover dirección {0} velocidad {1}"], [0, 100], false,
        (a) => { const d = num(a[0], "A direção"), v = num(a[1], "A velocidade"); return () => { m().mover(i, d, v); return { dur: DUR.mover }; }; }),
    ],
  }, {
    id: "arena_sensores", names: { pt: "sensores", en: "sensors", es: "sensores" }, color: "#5CB1D6", categoria: "sensing",
    functions: [
      fn("scan", ["escanear", "scan", "escanear"], ["escanear direção {0} abertura {1}", "scan direction {0} width {1}", "escanear dirección {0} apertura {1}"], [0, 20], true,
        (a) => { const d = num(a[0], "A direção"), ab = num(a[1], "A abertura"); return () => ({ dur: DUR.escanear, valor: m().escanear(i, d, ab) }); }),
      fn("loc_x", ["x", "loc_x", "x"], ["x", "x", "x"], [], true, sensor(() => m().robos[i].x)),
      fn("loc_y", ["y", "loc_y", "y"], ["y", "y", "y"], [], true, sensor(() => m().robos[i].y)),
      fn("health", ["energia", "health", "energia"], ["energia", "health", "energía"], [], true, sensor(() => m().robos[i].energia)),
      fn("angle_to", ["direcao_para", "angle_to", "direccion_a"], ["direção para x {0} y {1}", "angle to x {0} y {1}", "dirección a x {0} y {1}"], [50, 50], true,
        (a) => { const x = num(a[0], "O x"), y = num(a[1], "O y"); return () => ({ dur: DUR.sensor, valor: m().direcaoPara(i, x, y) }); }),
      fn("distance_to", ["distancia_para", "distance_to", "distancia_a"], ["distância para x {0} y {1}", "distance to x {0} y {1}", "distancia a x {0} y {1}"], [50, 50], true,
        (a) => { const x = num(a[0], "O x"), y = num(a[1], "O y"); return () => ({ dur: DUR.sensor, valor: m().distanciaPara(i, x, y) }); }),
      fn("battery_x", ["bateria_x", "battery_x", "bateria_x"], ["bateria x", "battery x", "batería x"], [], true, sensor(() => m().bateria?.x ?? -1)),
      fn("battery_y", ["bateria_y", "battery_y", "bateria_y"], ["bateria y", "battery y", "batería y"], [], true, sensor(() => m().bateria?.y ?? -1)),
    
    ],
  }];
}

// ------------------------------------------------------------
// Fases (1–2 blocos, 3–4 blocos com o código ao lado, 5 lacunas, 6–8 código)
// ------------------------------------------------------------
const INICIAL = "quando inicio faca\nfim";
const CACADOR = "local dir = 0\n    enquanto verdadeiro faca\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, d)\n        senao\n            dir = dir + 20\n        fim\n    fim";
export const FASES_ARENA: Fase[] = ([
  { numero: 1, titulo: "Alvo parado", modo: "blocos", limite: 2,
    objetivo: "O Alvo está bem à sua direita (direção 0), a 50 de distância. Atire até a energia dele acabar.",
    blocos: ["--Robô", "atirar(0, 50)", "--Controle", "repita 3 vezes\nfim"],
    dicas: ["Cada tiro certeiro tira 10 de energia, e o Alvo tem 30. O canhão leva 1 segundo para recarregar.", "Use o repita para atirar 3 vezes na direção 0, distância 50."],
    solucao: "quando inicio faca\n    repita 3 vezes\n        atirar(0, 50)\n    fim\nfim",
    dados: { jogador: [20, 50], inimigos: [{ tipo: "alvo", x: 70, y: 50 }], tempo: 30 } },
  { numero: 2, titulo: "Alvo escondido", modo: "blocos", limite: 6,
    objetivo: "O Alvo aparece num lugar diferente a cada luta. Gire o radar com escanear até achar e atire na distância que ele mostrar.",
    blocos: ["--Robô", "?escanear(dir, 20)", "atirar(dir, d)", "--Variáveis", "local dir = 0", "local d = escanear(dir, 20)", "dir = dir + 20", "?dir", "?d", "--Controle", "enquanto verdadeiro faca\nfim", "se d > 0 entao\nsenao\nfim"],
    dicas: ["escanear(direção, abertura) devolve a distância do robô que estiver naquela direção, ou 0 se não tiver nada.", "Num laço sem fim: escaneie na direção dir. Se achou (d > 0), atire em dir com distância d. Se não achou, some 20 na direção."],
    solucao: `quando inicio faca\n    ${CACADOR}\nfim`,
    dados: { jogador: [50, 50], inimigos: [{ tipo: "alvo" }], sorteio: true, tempo: 40 } },
  { numero: 3, titulo: "Alvo que anda", modo: "blocos_com_codigo", limite: 6,
    objetivo: "O Corredor não para de andar pelas paredes (mas não atira). Escaneie, mire e atire até a energia dele acabar.",
    blocos: ["--Robô", "?escanear(dir, 20)", "atirar(dir, d)", "--Variáveis", "local dir = 0", "local d = escanear(dir, 20)", "dir = dir + 20", "?dir", "?d", "--Controle", "enquanto verdadeiro faca\nfim", "se d > 0 entao\nsenao\nfim"],
    dicas: ["O mesmo radar da fase 2 funciona aqui: o escanear vê o Corredor onde ele estiver.", "Quando achar, não mude a direção: escaneie de novo no mesmo lugar e atire de novo. Só gire quando perder o Corredor."],
    solucao: `quando inicio faca\n    ${CACADOR}\nfim`,
    dados: { jogador: [50, 50], inimigos: [{ tipo: "corredor", x: 12, y: 50, armado: false }], tempo: 60 } },
  { numero: 4, titulo: "Patrulha", modo: "blocos_com_codigo", limite: 6,
    objetivo: "Passe pelos cantos marcados sem bater na parede. Use x() e y() para saber a hora de virar.",
    blocos: ["--Robô", "mover(0, 100)", "?x()", "?y()", "--Controle", "enquanto x() < 88 faca\nfim", "enquanto y() < 88 faca\nfim"],
    dicas: ["mover(direção, velocidade) faz o robô andar sem parar. 0 = direita, 90 = cima, 180 = esquerda, 270 = baixo.", "Mova para a direita e espere num enquanto até o x passar de 88. Depois vire para cima (90) e espere o y passar de 88. Por fim, vá para a esquerda (180) até o x ficar menor que 12."],
    solucao: "quando inicio faca\n    mover(0, 100)\n    enquanto x() < 88 faca\n    fim\n    mover(90, 100)\n    enquanto y() < 88 faca\n    fim\n    mover(180, 100)\n    enquanto x() > 12 faca\n    fim\nfim",
    dados: { jogador: [12, 12], inimigos: [], cantos: true, tempo: 40 } },
  { numero: 5, titulo: "Esquiva", modo: "lacunas", limite: 12,
    objetivo: "O Tanque é lento, mas acerta quem fica parado. Complete os ___ para o robô mudar de lugar quando levar um tiro.",
    blocos: ["mover(dir + 90, 100)", "energia()", "escanear(dir, 20)", "atirar(dir, d)"],
    inicial: "quando inicio faca\n    local dir = 0\n    local ultima = energia()\n    enquanto verdadeiro faca\n        -- levou tiro? hora de mudar de lugar!\n        se energia() < ___ entao\n            mover(dir + 90, 100)\n            ultima = energia()\n        fim\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, ___)\n        senao\n            dir = dir + 20\n        fim\n    fim\nfim",
    dicas: ["A variável ultima guarda a energia de antes. Se a energia de agora for menor, o robô levou um tiro.", "Primeira lacuna: ultima. Segunda: a distância que o escanear achou (d)."],
    solucao: "quando inicio faca\n    local dir = 0\n    local ultima = energia()\n    enquanto verdadeiro faca\n        se energia() < ultima entao\n            mover(dir + 90, 100)\n            ultima = energia()\n        fim\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, d)\n        senao\n            dir = dir + 20\n        fim\n    fim\nfim",
    dados: { jogador: [25, 50], inimigos: [{ tipo: "tanque", x: 75, y: 50 }], tempo: 60 } },
  { numero: 6, titulo: "Bateria e caixas", modo: "codigo", limite: 14,
    objetivo: "Sua energia começa em 40 e o Pião atira para todo lado. Pegue a bateria (bateria_x(), bateria_y()) e use as caixas: elas seguram tiros e escondem robôs.",
    blocos: ["mover(direcao_para(bateria_x(), bateria_y()), 100)", "energia()", "bateria_x()", "escanear(dir, 20)", "atirar(dir, d)"],
    inicial: `quando inicio faca\n    ${CACADOR}\nfim`,
    dicas: ["direcao_para(x, y) diz para que lado fica um ponto. Com ela e a bateria, mover(direcao_para(bateria_x(), bateria_y()), 100) leva o robô até a bateria.", "Dentro do laço: se a energia estiver baixa e tiver bateria (bateria_x() >= 0), vá até ela; senão, pare (mover com velocidade 0). Depois continue escaneando e atirando."],
    solucao: "quando inicio faca\n    local dir = 0\n    enquanto verdadeiro faca\n        se energia() < 60 e bateria_x() >= 0 entao\n            mover(direcao_para(bateria_x(), bateria_y()), 100)\n        senao\n            mover(0, 0)\n        fim\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, d)\n        senao\n            dir = dir + 20\n        fim\n    fim\nfim",
    dados: { jogador: [15, 20], energiaJogador: 40, inimigos: [{ tipo: "piao", x: 62, y: 62 }], caixas: [[38, 41], [30, 75]], baterias: true, bateriaInicial: [78, 22], tempo: 60 } },
  { numero: 7, titulo: "Dois de uma vez", modo: "codigo", limite: 16,
    objetivo: "Pião e Corredor juntos, e os dois atiram! O escanear mostra o robô mais perto. Vença os dois.",
    blocos: ["escanear(dir, 20)", "atirar(dir, d)", "mover(dir + 90, 100)", "energia()", "direcao_para(50, 50)"],
    inicial: `quando inicio faca\n    ${CACADOR}\nfim`,
    dicas: ["Parado, seu robô vira alvo fácil. Mude de lugar de vez em quando (por exemplo, quando levar um tiro).", "Junte o radar da fase 2 com a esquiva da fase 5. Se for parar numa parede, vá para o centro com direcao_para(50, 50)."],
    solucao: "quando inicio faca\n    local dir = 0\n    local ultima = energia()\n    enquanto verdadeiro faca\n        se energia() < ultima entao\n            mover(dir + 90, 100)\n            ultima = energia()\n        fim\n        se distancia_para(50, 50) > 30 entao\n            mover(direcao_para(50, 50), 100)\n        fim\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, d)\n        senao\n            dir = dir + 20\n        fim\n    fim\nfim",
    dados: { jogador: [50, 25], inimigos: [{ tipo: "piao", x: 30, y: 72, energia: 25 }, { tipo: "corredor", x: 88, y: 88, energia: 20 }], tempo: 60 } },
  { numero: 8, titulo: "Chefe: Mk II", modo: "codigo", limite: 14,
    objetivo: "O MetalgabuTRON Mk II voa por cima das caixas, foge quando apanha e o canhão dele é mais forte. Vença usando o radar e as baterias.",
    blocos: ["escanear(dir, 20)", "atirar(dir, d)", "mover(direcao_para(bateria_x(), bateria_y()), 100)", "mover(0, 0)", "energia()", "bateria_x()"],
    inicial: `quando inicio faca\n    ${CACADOR}\nfim`,
    dicas: ["Só atirar não basta: o Mk II tira muita energia. As baterias aparecem toda hora e devolvem 40 de energia.", "No laço: se a energia() estiver abaixo de 60 e tiver bateria (bateria_x() >= 0), vá até ela; senão, fique parado (mover(0, 0)) para mirar melhor. Depois, o radar de sempre."],
    solucao: "quando inicio faca\n    local dir = 0\n    enquanto verdadeiro faca\n        se energia() < 60 e bateria_x() >= 0 entao\n            mover(direcao_para(bateria_x(), bateria_y()), 100)\n        senao\n            mover(0, 0)\n        fim\n        local d = escanear(dir, 20)\n        se d > 0 entao\n            atirar(dir, d)\n        senao\n            dir = dir + 20\n        fim\n    fim\nfim",
    dados: { jogador: [20, 20], inimigos: [{ tipo: "mk2", x: 75, y: 75 }], caixas: [[40, 60], [60, 40]], baterias: true, tempo: 90 } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

export const DUELO_ARENA: Fase = {
  numero: 9, titulo: "Duelo", modo: "codigo", limite: 99, inicial: `quando inicio faca\n    ${CACADOR}\nfim`,
  objetivo: "Abra o robô de um colega (arquivo .txt) e lute! Para mandar o seu robô, toque em Salvar meu robô. Sem arquivo, você treina contra o Pião.",
  blocos: ["escanear(dir, 20)", "atirar(dir, d)", "mover(dir + 90, 100)", "energia()", "bateria_x()", "direcao_para(50, 50)"],
  dicas: ["O arquivo do colega é só o código dele. Os dois robôs usam os mesmos comandos.", "Vale tudo que você aprendeu: radar, esquiva, bateria e caixas."],
  solucao: `quando inicio faca\n    ${CACADOR}\nfim`,
  dados: { jogador: [25, 50], inimigos: [{ tipo: "piao", x: 75, y: 50 }], caixas: [[50, 25], [50, 75]], baterias: true, tempo: 90, duelo: true },
};

// ------------------------------------------------------------
// Palco: arena vista de cima (quadra de treino), placar no alto e cartão de direções
// ------------------------------------------------------------
const NS = "http://www.w3.org/2000/svg";
const W = 440, X0 = 20, Y0 = 52, L = 400, K = L / 100;
const px = (x: number) => X0 + x * K, py = (y: number) => Y0 + (100 - y) * K;
const f1 = (v: number) => Math.round(v * 10) / 10;
const ADV: Record<string, { cor: string; rosto: string; acess: string }> = {
  alvo: { cor: "#c9ced8", rosto: "tedio", acess: "alvo" }, piao: { cor: C.violeta, rosto: "tonto", acess: "piao" },
  corredor: { cor: "#ffd23f", rosto: "rapido", acess: "corredor" }, tanque: { cor: "#5f8f4e", rosto: "bravo", acess: "tanque" },
  jogador: { cor: C.aqua, rosto: "normal", acess: "" }, colega: { cor: C.coral, rosto: "normal", acess: "" },
};
function desenhoRobo(r: Robo, ruim: boolean): string {
  if (r.tipo === "mk2") return mk2("C", ruim ? "tonto" : "bravo");
  const a = ADV[r.tipo];
  return roboMon(a.cor, ruim ? "tonto" : a.rosto, a.acess);
}

export class PalcoArena implements Palco {
  mundo: MundoArena;
  svg: SVGSVGElement;
  aoVivo = true;
  soNoFim = false;
  limiteComandos = 100000;
  private ativo = false;
  private ctl: Controle | null = null;
  private H: number;
  private camRobos!: SVGGElement;
  private camDin!: SVGGElement;
  private camHud!: SVGGElement;
  private camCartao!: SVGGElement;
  private camBotoes!: SVGGElement;
  private sprites: { g: SVGGElement; ruim: boolean; vivo: boolean }[] = [];
  private cartao = false;
  private parado = 0;
  private semente = Math.floor(Math.random() * 1e9);
  /** Duelo: o código do colega e a máquina PSEUDO que roda o robô dele. */
  private colega: { nome: string; codigo: string } | null = null;
  private vm2: ReturnType<typeof Pseudo.create> | null = null;

  constructor(private el: HTMLElement, private fase: Fase) {
    this.H = fase.dados.duelo ? 500 : 462;
    this.mundo = new MundoArena(fase.dados, this.semente);
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    this.svg.setAttribute("viewBox", `0 0 ${W} ${this.H}`);
    el.appendChild(this.svg);
    this.montar();
  }
  ligar(c: Controle) { this.ctl = c; }

  private montar() {
    let g = `<rect width="${W}" height="${this.H}" rx="16" fill="#0f2230"/>`;
    g += `<rect x="${X0}" y="${Y0}" width="${L}" height="${L}" rx="8" fill="#10283a" stroke="${C.luar}" stroke-opacity=".5" stroke-width="2.5"/>`;
    for (let i = 1; i < 10; i++) g += `<path d="M${X0 + (L * i) / 10} ${Y0} V${Y0 + L} M${X0} ${Y0 + (L * i) / 10} H${X0 + L}" stroke="rgba(246,243,250,.06)"/>`;
    g += `<circle cx="${px(50)}" cy="${py(50)}" r="${L * 0.12}" fill="none" stroke="rgba(246,243,250,.12)" stroke-width="2"/>`;
    for (const [cx, cy] of this.mundo.caixas) {
      const s = REGRAS.caixa * 2 * K, x = px(cx) - s / 2, y = py(cy) - s / 2;
      g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="4" fill="#8a5a3c" stroke="${OL}" stroke-width="3"/><path d="M${x} ${y} L${x + s} ${y + s} M${x + s} ${y} L${x} ${y + s}" stroke="#5e3b25" stroke-width="3"/>`;
    }
    g += `<g class="din"></g><g class="robos"></g><g class="hud"></g><g class="cartao"></g><g class="botoes"></g>`;
    this.svg.innerHTML = g;
    const q = (c: string) => this.svg.querySelector("." + c) as SVGGElement;
    this.camDin = q("din"); this.camRobos = q("robos"); this.camHud = q("hud"); this.camCartao = q("cartao"); this.camBotoes = q("botoes");
    this.montarRobos();
    this.desenharBotoes();
    this.desenhar();
  }
  private montarRobos() {
    this.camRobos.replaceChildren();
    this.sprites = this.mundo.robos.map((r) => {
      const g = document.createElementNS(NS, "g");
      g.innerHTML = this.spriteHTML(r, false);
      this.camRobos.appendChild(g);
      return { g, ruim: false, vivo: true };
    });
  }
  private spriteHTML(r: Robo, ruim: boolean) {
    const tam = r.tipo === "mk2" ? 52 : 40;
    return `<g class="corpo" transform="translate(${-tam / 2} ${-tam / 2 - 4}) scale(${tam / 200})">${desenhoRobo(r, ruim)}</g>`;
  }

  /** Placar, robôs, balas, explosões, escaneamentos, bateria e cantos. */
  private desenhar() {
    const m = this.mundo;
    // dinâmico simples (refeito a cada quadro)
    let d = "";
    for (const c of m.cantos) d += `<circle cx="${px(c.x)}" cy="${py(c.y)}" r="${7 * K}" fill="${c.ok ? C.lima : "none"}" fill-opacity=".18" stroke="${c.ok ? C.lima : C.aqua}" stroke-width="2.5" stroke-dasharray="${c.ok ? "" : "6 5"}"/>`;
    if (m.bateria) { const x = px(m.bateria.x), y = py(m.bateria.y), s = 22; d += `<g><rect x="${x - s * 0.3}" y="${y - s / 2}" width="${s * 0.6}" height="${s}" rx="4" fill="${C.lima}" stroke="${OL}" stroke-width="3"/><rect x="${x - s * 0.14}" y="${y - s / 2 - 5}" width="${s * 0.28}" height="6" rx="2" fill="${OL}"/><path d="M${x + 2} ${y - s * 0.3} l-7 ${s * 0.32} h8 l-6 ${s * 0.3}" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/></g>`; }
    for (const r of m.robos) {
      if (!r.scan || m.t - r.scan.t > 0.25 || !m.vivos(r)) continue;
      const a1 = rad(r.scan.dir - r.scan.ab / 2), a2 = rad(r.scan.dir + r.scan.ab / 2), dd = 140;
      const cor = r.tipo === "jogador" ? C.aqua : C.coral;
      d += `<polygon points="${f1(px(r.x))},${f1(py(r.y))} ${f1(px(r.x + Math.cos(a1) * dd))},${f1(py(r.y + Math.sin(a1) * dd))} ${f1(px(r.x + Math.cos(a2) * dd))},${f1(py(r.y + Math.sin(a2) * dd))}" fill="${cor}" fill-opacity="${r.scan.achou ? 0.2 : 0.09}" stroke="${cor}" stroke-opacity=".4"/>`;
    }
    for (const b of m.balas) d += `<circle cx="${f1(px(b.x))}" cy="${f1(py(b.y))}" r="4" fill="${b.dono === 0 ? C.aqua : C.coral}" stroke="${OL}" stroke-width="1.6"/>`;
    for (const e of m.explosoes) {
      const k = (m.t - e.t) / 0.5, raio = (4 + k * 8) * K;
      d += `<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4 + k, rr = i % 2 ? raio * 0.55 : raio; return `${f1(px(e.x) + Math.cos(a) * rr)},${f1(py(e.y) + Math.sin(a) * rr)}`; }).join(" ")}" fill="#ffd23f" fill-opacity="${0.8 * (1 - k)}" stroke="${C.coral}" stroke-opacity="${1 - k}" stroke-width="2"/>`;
    }
    // mira de cada robô
    for (const r of m.robos) if (m.vivos(r)) d += `<path d="M${f1(px(r.x))} ${f1(py(r.y))} L${f1(px(r.x + Math.cos(rad(r.mira)) * 8))} ${f1(py(r.y + Math.sin(rad(r.mira)) * 8))}" stroke="${r.tipo === "jogador" ? C.aqua : C.coral}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    this.camDin.innerHTML = d;
    // robôs (só a posição muda; o desenho troca quando apanham ou caem)
    m.robos.forEach((r, i) => {
      const sp = this.sprites[i];
      if (!sp) return;
      const ruim = !m.vivos(r) || m.t - r.tomouDano < 0.4;
      if (ruim !== sp.ruim) { sp.ruim = ruim; sp.g.innerHTML = this.spriteHTML(r, ruim); }
      sp.g.setAttribute("transform", `translate(${f1(px(r.x))} ${f1(py(r.y))})`);
      sp.g.setAttribute("opacity", m.vivos(r) ? "1" : ".45");
    });
    // placar
    const barra = (x: number, nome: string, cor: string, r: Robo) => {
      const v = Math.max(0, r.energia / r.energiaMax);
      return `<text x="${x}" y="20" font-size="12" font-family="Nunito" font-weight="800" fill="${cor}">${nome} ${Math.ceil(r.energia)}</text><rect x="${x}" y="27" width="96" height="8" rx="4" fill="rgba(246,243,250,.12)"/><rect x="${x}" y="27" width="${f1(96 * v)}" height="8" rx="4" fill="${cor}"/>`;
    };
    let h = barra(X0, "Você", C.aqua, m.jogador);
    m.inimigos().forEach((r, k) => { h += barra(X0 + 112 + k * 112, this.colega && r.tipo === "colega" ? this.colega.nome.slice(0, 10) : r.nome, r.tipo === "colega" ? C.coral : ADV[r.tipo]?.cor ?? C.coral, r); });
    const resta = Math.max(0, (this.fase.dados.tempo ?? 60) - m.t);
    h += `<text x="${W - X0}" y="34" font-size="22" font-family="Baloo 2" font-weight="800" fill="${resta < 10 ? C.coral : C.luar}" text-anchor="end">${Math.floor(resta / 60)}:${String(Math.floor(resta % 60)).padStart(2, "0")}</text>`;
    if (m.cantos.length) h += `<text x="${X0 + 112}" y="31" font-size="13" font-family="Nunito" font-weight="800" fill="${C.lima}">cantos ${m.cantos.filter((c) => c.ok).length}/4</text>`;
    this.camHud.innerHTML = h;
  }

  /** Botões no próprio SVG: ícone do cartão de direções e, no Duelo, abrir/salvar robô. */
  private desenharBotoes() {
    this.camBotoes.replaceChildren();
    const botao = (aria: string, acao: () => void, html: string) => {
      const b = document.createElementNS(NS, "g");
      b.setAttribute("class", "botao-palco"); b.setAttribute("role", "button"); b.setAttribute("tabindex", "0"); b.setAttribute("aria-label", aria);
      b.innerHTML = html;
      b.addEventListener("click", acao);
      b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); acao(); } });
      this.camBotoes.appendChild(b);
    };
    const x = X0 + L - 24, y = Y0 + 24;
    botao(this.cartao ? "Fechar o cartão de direções" : "Ver as direções (ângulos)", () => { this.cartao = !this.cartao; this.desenharCartao(); this.desenharBotoes(); },
      `<circle cx="${x}" cy="${y}" r="18" fill="${this.cartao ? C.aqua : C.pet}" stroke="${C.aqua}" stroke-width="2.5"/><path d="M${x - 9} ${y + 8} H${x + 10} M${x - 9} ${y + 8} L${x + 6} ${y - 9}" stroke="${this.cartao ? OL : C.aqua}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x + 2} ${y + 8} A11 11 0 0 0 ${x - 2} ${y + 1}" fill="none" stroke="${this.cartao ? OL : C.aqua}" stroke-width="2"/>`);
    if (this.fase.numero === 8) {
      // atalho para o Duelo (a fase extra), no canto de baixo à esquerda
      botao("Ir para o Duelo entre colegas", () => { location.hash = "#/arena/duelo"; },
        `<rect x="${X0 + 8}" y="${Y0 + L - 40}" width="92" height="30" rx="14" fill="${C.pet}" stroke="${C.lavanda}" stroke-width="2"/><text x="${X0 + 54}" y="${Y0 + L - 20}" font-size="13" font-family="Baloo 2" font-weight="800" fill="${C.lavanda}" text-anchor="middle">Duelo →</text>`);
    }
    if (this.fase.dados.duelo) {
      const pilula = (x0: number, w: number, rot: string, cor: string) => `<rect x="${x0}" y="${Y0 + L + 10}" width="${w}" height="32" rx="14" fill="${cor}" stroke="${OL}" stroke-width="2.5"/><text x="${x0 + w / 2}" y="${Y0 + L + 31}" font-size="14" font-family="Baloo 2" font-weight="800" fill="${OL}" text-anchor="middle">${rot}</text>`;
      const x1 = this.colega ? X0 + 46 : X0;
      if (this.colega) botao("Voltar a treinar contra o Pião", () => { this.colega = null; this.reiniciar(); }, pilula(X0, 38, "×", C.lavanda));
      botao("Abrir o robô de um colega (arquivo .txt)", () => this.abrirColega(), pilula(x1, 170, this.colega ? `Colega: ${this.colega.nome.slice(0, 10)}` : "Abrir robô do colega", C.aqua));
      botao("Salvar meu robô num arquivo", () => void this.salvarMeu(), pilula(x1 + 178, 140, "Salvar meu robô", C.lima));
    }
  }
  private desenharCartao() {
    if (!this.cartao) { this.camCartao.replaceChildren(); return; }
    const cw = 200, ch = 150, x0 = X0 + L - cw - 48, y0 = Y0 + 6, ox = x0 + 60, oy = y0 + 86, r = 40;
    const tx = (x: number, y: number, s: string, o = "") => `<text x="${x}" y="${y}" font-size="11" font-family="Nunito" font-weight="800" fill="${C.luar}" ${o}>${s}</text>`;
    let g = `<rect x="${x0}" y="${y0}" width="${cw}" height="${ch}" rx="14" fill="${C.pet}" stroke="${C.aqua}" stroke-width="2.5"/><text x="${x0 + 12}" y="${y0 + 22}" font-size="15" font-family="Baloo 2" font-weight="800" fill="${C.aqua}">Direções</text>`;
    g += `<circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="${C.lavanda}" stroke-width="2"/>`;
    for (const a of [0, 90, 180, 270]) g += `<path d="M${ox} ${oy} L${f1(ox + Math.cos(-rad(a)) * r)} ${f1(oy + Math.sin(-rad(a)) * r)}" stroke="${C.lavanda}" stroke-width="2.4"/>`;
    for (const a of [45, 135, 225, 315]) g += `<path d="M${f1(ox + Math.cos(-rad(a)) * r * 0.6)} ${f1(oy + Math.sin(-rad(a)) * r * 0.6)} L${f1(ox + Math.cos(-rad(a)) * r)} ${f1(oy + Math.sin(-rad(a)) * r)}" stroke="${C.lavanda}" stroke-width="1.6" opacity=".6"/>`;
    g += tx(ox + r + 4, oy + 4, "0") + tx(ox, oy - r - 5, "90", 'text-anchor="middle"') + tx(ox - r - 4, oy + 4, "180", 'text-anchor="end"') + tx(ox, oy + r + 13, "270", 'text-anchor="middle"');
    ["0 → direita", "90 → cima", "180 → esquerda", "270 → baixo"].forEach((s, i) => { g += `<text x="${x0 + 116}" y="${y0 + 62 + i * 16}" font-size="10.5" font-family="Nunito" font-weight="700" fill="${C.lavanda}">${s}</text>`; });
    this.camCartao.innerHTML = g;
  }

  // ---- Duelo ----
  private abrirColega() {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = ".txt,.pseudo,.luau,text/plain";
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      const codigo = await f.text();
      const r = Pseudo.parse(codigo, { lang: "pt", extensions: extensoesArena(esperarDireto, () => null, 1) });
      if (!r.ok) { aviso("Esse arquivo não é um robô da Arena (o código tem erro).", this.el, 4500); return; }
      this.colega = { nome: f.name.replace(/\.[^.]+$/, ""), codigo };
      this.reiniciar();
      aviso(`Robô de ${this.colega.nome} pronto. Toque em Rodar para lutar!`, this.el);
    };
    inp.click();
  }
  private async salvarMeu() {
    const codigo = this.ctl?.codigo?.();
    if (!codigo) return;
    await salvarArquivo("meu-robo.txt", new Blob([codigo], { type: "text/plain" }));
  }

  // ---- ciclo da luta ----
  reiniciar() {
    this.ativo = false;
    this.vm2?.stop(); this.vm2 = null;
    this.semente = Math.floor(Math.random() * 1e9);
    this.mundo = new MundoArena(this.fase.dados, this.semente, !!this.colega);
    this.montarRobos();
    this.desenharBotoes();
    this.desenhar();
  }
  aoRodar() {
    this.ativo = true;
    if (this.colega) {
      const vm = Pseudo.create({ lang: "pt", extensions: extensoesArena(esperarDireto, () => this.mundo, 1), stepsPerFrame: 2000, host: {
        error: (d: any) => { aviso(`O robô do colega deu erro: ${d.parts?.what ?? ""}`, this.el, 4500); this.vm2?.stop(); } } });
      if (vm.load(this.colega.codigo).length === 0) { vm.start(); this.vm2 = vm; }
    }
  }
  aoTerminar() { this.mundo.terminou = true; }
  aoParar() { this.ativo = false; this.vm2?.stop(); this.vm2 = null; }

  quadro(dt: number) {
    if (this.ativo && !this.ctl?.emEspera?.()) {
      // o mundo anda só o tempo que os comandos do aluno já gastaram (depois que o programa acaba, anda livre)
      const passo = this.mundo.terminou ? Math.min(dt, 0.05) : Math.min(dt, 0.05, this.mundo.credito);
      this.mundo.credito = Math.max(0, this.mundo.credito - passo);
      // laço sem nenhum comando de robô: o mundo não anda; depois de 4 s avisa
      this.parado = passo > 0 || this.mundo.terminou ? 0 : this.parado + dt;
      if (this.parado > 4 && !this.mundo.falha) this.mundo.falha = "O robô ficou sem dar nenhum comando. Tem um laço sem fim vazio?";
      this.vm2?.step(passo);
      this.mundo.passo(passo);
      for (const e of this.mundo.eventos) {
        if (e.tipo === "tiro") sons.tiro();
        else if (e.tipo === "explosao") sons.explosao();
        else if (e.tipo === "bateria" || e.tipo === "canto") sons.bateria();
      }
      this.mundo.eventos = [];
    }
    this.desenhar();
  }
  reagir() { /* o crachá mostra a reação; os robôs reagem na arena */ }
  venceu() { return this.mundo.venceu(); }
  quaseLa() { return this.mundo.quaseLa(); }
  motivoFalha() { return this.mundo.falha; }
  destruir() { this.aoParar(); this.svg.remove(); }
}

export const ARENA: JogoDef<MapaArena> = {
  id: "arena", nome: "Arena dos robôs", curto: "Arena", personagem: "robo",
  fases: FASES_ARENA,
  extra: DUELO_ARENA,
  extensoes: (c, palco) => extensoesArena(esperarPelaTela(c), () => (palco() as PalcoArena | undefined)?.mundo ?? null),
  criarPalco: (el, fase) => new PalcoArena(el, fase),
};
