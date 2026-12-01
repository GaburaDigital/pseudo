// banda.ts — Jogo 5: Banda do Papi. O Papi (cachorro meio ciborgue) toca bateria e precisa de
// quem escreva as músicas. Ensina funções: refrão que se repete, parâmetros, devolver valor e,
// no show final, funções ligadas a eventos de tecla. É aqui que começa a passagem dos blocos
// para o código (fases 1–3 só blocos; 4–5 com o código ao lado; 6 lacunas; 7–8 só código).
import type { Extension } from "../../../src/index.js";
import { PERS, C, OL } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { estado } from "../nucleo/estado.js";
import { sons } from "../nucleo/sons.js";
import { salvarArquivo, aviso } from "../nucleo/ui.js";

// ------------------------------------------------------------
// Notas e sons
// ------------------------------------------------------------
export type Peca = "bumbo" | "caixa" | "prato";
export type Som = { tipo: "nota"; n: number } | { tipo: "bateria"; peca: Peca } | { tipo: "pausa" };

/** As 8 teclas do teclado: número, nome em pt, frequência (Hz) e cor (a mesma cor na faixa e na tecla). */
export const NOTAS = [
  { n: 1, nome: "dó", hz: 261.63, cor: "#ff5a5a" },
  { n: 2, nome: "ré", hz: 293.66, cor: "#ff9b3d" },
  { n: 3, nome: "mi", hz: 329.63, cor: "#ffd23f" },
  { n: 4, nome: "fá", hz: 349.23, cor: "#8fd651" },
  { n: 5, nome: "sol", hz: 392.0, cor: "#4fd6d0" },
  { n: 6, nome: "lá", hz: 440.0, cor: "#5b9bff" },
  { n: 7, nome: "si", hz: 493.88, cor: "#a77bff" },
  { n: 8, nome: "dó2", hz: 523.25, cor: "#ff7aa8" },
];
const PECAS: Peca[] = ["bumbo", "caixa", "prato"];
const COR_BATERIA = "#c9ced8";

/** Aceita o número (1 a 8) ou o nome da nota, com ou sem acento, em pt, en ou es. */
export function notaDe(v: unknown): number | null {
  if (typeof v === "number") return Number.isInteger(v) && v >= 1 && v <= 8 ? v : null;
  if (typeof v !== "string") return null;
  const s = v.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s_'-]/g, "");
  const mapa: Record<string, number> = {
    do: 1, re: 2, mi: 3, fa: 4, sol: 5, la: 6, si: 7, do2: 8, doagudo: 8,
    c: 1, d: 2, e: 3, f: 4, g: 5, a: 6, b: 7, c2: 8,
  };
  if (/^[1-8]$/.test(s)) return Number(s);
  return mapa[s] ?? null;
}
export function pecaDe(v: unknown): Peca | null {
  if (typeof v !== "string") return null;
  const s = v.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const mapa: Record<string, Peca> = { bumbo: "bumbo", kick: "bumbo", bombo: "bumbo", caixa: "caixa", snare: "caixa", caja: "caixa", prato: "prato", cymbal: "prato", platillo: "prato" };
  return mapa[s] ?? null;
}
/** "1 1 5 - B C P" → sons. Números = notas, "-" = pausa, B/C/P = bumbo, caixa, prato. */
export function lerSons(s: string): Som[] {
  return s.trim().split(/\s+/).map((t): Som => {
    if (t === "-") return { tipo: "pausa" };
    if (t === "B") return { tipo: "bateria", peca: "bumbo" };
    if (t === "C") return { tipo: "bateria", peca: "caixa" };
    if (t === "P") return { tipo: "bateria", peca: "prato" };
    return { tipo: "nota", n: Number(t) };
  });
}
export const descrever = (s: Som) => s.tipo === "nota" ? `${NOTAS[s.n - 1].nome} (${s.n})` : s.tipo === "bateria" ? `o ${s.peca}` : "uma pausa";
const igual = (a: Som, b: Som) => a.tipo === b.tipo && (a.tipo !== "nota" || a.n === (b as any).n) && (a.tipo !== "bateria" || a.peca === (b as any).peca);

// ------------------------------------------------------------
// Fases
// ------------------------------------------------------------
export interface MapaBanda {
  /** Música pedida (ver lerSons). */
  alvo?: string;
  /** Fase 8: show livre ligado a teclas. */
  livre?: boolean;
}
type Fase = FaseDef<MapaBanda>;
const INICIAL = "quando inicio faca\nfim";
const NOTAS_BLOCOS = ["--Notas", "tocar(1)", 'tocar("dó")'];

/** Show livre: quantos sons, quantas teclas e quantas funções a plateia quer. */
export const SHOW = { sons: 16, teclas: 2, funcoes: 2 };

export const FASES_BANDA: Fase[] = ([
  { numero: 1, titulo: "Brilha, brilha", modo: "blocos", limite: 7,
    objetivo: "Toque o começo de \"Brilha, brilha, estrelinha\". Ouça a música e siga as cores da faixa.",
    blocos: [...NOTAS_BLOCOS],
    dicas: ["Toque em \"Ouvir a música\" e repare nas cores: cada cor é uma tecla do teclado lá embaixo.", "Cada quadrinho da faixa vira um bloco tocar, na mesma ordem. O número de cada tecla aparece no teclado."],
    solucao: "quando inicio faca\n    tocar(1)\n    tocar(1)\n    tocar(5)\n    tocar(5)\n    tocar(6)\n    tocar(6)\n    tocar(5)\nfim",
    dados: { alvo: "1 1 5 5 6 6 5" } },
  { numero: 2, titulo: "O refrão", modo: "blocos", limite: 7,
    objetivo: "\"Frère Jacques\" repete o mesmo pedaço duas vezes. Crie a função refrao e chame duas vezes.",
    blocos: [...NOTAS_BLOCOS, "--Funções", "funcao refrao()\nfim", "refrao()"],
    dicas: ["Repare na faixa: as 4 primeiras notas se repetem.", "Coloque as 4 notas dentro do bloco da função refrao. Depois, no quando iniciar, chame refrao duas vezes."],
    solucao: "funcao refrao()\n    tocar(1)\n    tocar(2)\n    tocar(3)\n    tocar(1)\nfim\n\nquando inicio faca\n    refrao()\n    refrao()\nfim",
    dados: { alvo: "1 2 3 1 1 2 3 1" } },
  { numero: 3, titulo: "Batida do Papi", modo: "blocos", limite: 6,
    objetivo: "Agora é a bateria! Toque bumbo e caixa 4 vezes e feche com o prato.",
    blocos: ["--Bateria", "bater(\"bumbo\")", "bater(\"caixa\")", "bater(\"prato\")", "--Funções", "funcao batida()\nfim", "batida()", "--Controle", "repita 4 vezes\nfim"],
    dicas: ["Uma batida é bumbo e depois caixa. Isso se repete 4 vezes.", "Monte a função batida com bumbo e caixa. Depois use o repita para chamar a batida 4 vezes e termine com o prato."],
    solucao: "funcao batida()\n    bater(\"bumbo\")\n    bater(\"caixa\")\nfim\n\nquando inicio faca\n    repita 4 vezes\n        batida()\n    fim\n    bater(\"prato\")\nfim",
    dados: { alvo: "B C B C B C B C P" } },
  { numero: 4, titulo: "Duas vezes cada", modo: "blocos_com_codigo", limite: 12,
    objetivo: "\"Brilha, brilha\" inteira! Quase toda nota toca duas vezes. Use uma função com parâmetro.",
    blocos: [...NOTAS_BLOCOS, "pausa()", "--Funções", "funcao duas_vezes(nota)\nfim", "duas_vezes(1)", "--Variáveis", "?nota"],
    dicas: ["O parâmetro nota é como uma caixinha: cada chamada coloca uma nota diferente nela.", "Dentro da função, toque a nota duas vezes. Depois chame duas_vezes(1), duas_vezes(5)... Algumas notas tocam uma vez só."],
    solucao: "funcao duas_vezes(nota)\n    tocar(nota)\n    tocar(nota)\nfim\n\nquando inicio faca\n    duas_vezes(1)\n    duas_vezes(5)\n    duas_vezes(6)\n    tocar(5)\n    pausa()\n    duas_vezes(4)\n    duas_vezes(3)\n    duas_vezes(2)\n    tocar(1)\nfim",
    dados: { alvo: "1 1 5 5 6 6 5 - 4 4 3 3 2 2 1" } },
  { numero: 5, titulo: "O carneirinho", modo: "blocos_com_codigo", limite: 14,
    objetivo: "\"Mary had a little lamb\" tem notas que se repetem 2 ou 3 vezes. Faça uma função com dois parâmetros.",
    blocos: [...NOTAS_BLOCOS, "pausa()", "--Funções", "funcao repetir_nota(nota, vezes)\nfim", "repetir_nota(1, 2)", "--Controle", "repita 3 vezes\nfim", "--Variáveis", "?nota", "?vezes"],
    dicas: ["Uma função pode receber duas informações: qual nota e quantas vezes.", "Dentro da função, use um repita com o parâmetro vezes no lugar do número."],
    solucao: "funcao repetir_nota(nota, vezes)\n    repita vezes vezes\n        tocar(nota)\n    fim\nfim\n\nquando inicio faca\n    tocar(3)\n    tocar(2)\n    tocar(1)\n    tocar(2)\n    repetir_nota(3, 3)\n    pausa()\n    repetir_nota(2, 3)\n    pausa()\n    tocar(3)\n    repetir_nota(5, 2)\n    pausa()\nfim",
    dados: { alvo: "3 2 1 2 3 3 3 - 2 2 2 - 3 5 5 -" } },
  { numero: 6, titulo: "Ode à Alegria", modo: "lacunas", limite: 11,
    objetivo: "O código da \"Ode à Alegria\" está quase pronto. Troque cada ___ pela nota certa.",
    blocos: ["tocar(1)", "pausa()", "frase(1, 2, 3, 4)"],
    inicial: "funcao frase(a, b, c, d)\n    tocar(a)\n    tocar(b)\n    tocar(c)\n    tocar(d)\nfim\n\nquando inicio faca\n    frase(3, 3, 4, 5)\n    frase(5, ___, 3, 2)\n    frase(1, 1, ___, 3)\n    tocar(3)\n    tocar(___)\n    tocar(2)\nfim",
    dicas: ["Ouça a música e compare a faixa com o código: cada frase toca 4 notas.", "Conte as notas na faixa: a 6ª, a 11ª e a 14ª são as que faltam."],
    solucao: "funcao frase(a, b, c, d)\n    tocar(a)\n    tocar(b)\n    tocar(c)\n    tocar(d)\nfim\n\nquando inicio faca\n    frase(3, 3, 4, 5)\n    frase(5, 4, 3, 2)\n    frase(1, 1, 2, 3)\n    tocar(3)\n    tocar(2)\n    tocar(2)\nfim",
    dados: { alvo: "3 3 4 5 5 4 3 2 1 1 2 3 3 2 2" } },
  { numero: 7, titulo: "Escada", modo: "codigo", limite: 9,
    objetivo: "Toque a escada 1, 3, 5, 7 e depois 2, 4, 6, 8. A função terca precisa devolver a nota 2 acima.",
    blocos: ["tocar(1)", "retorne nota + 2", "repita 4 vezes\nfim", "local n = 1"],
    inicial: "funcao terca(nota)\n    retorne nota\nfim\n\nquando inicio faca\n    local n = 1\n    repita 4 vezes\n        tocar(n)\n        n = terca(n)\n    fim\nfim",
    dicas: ["Rode do jeito que está: a terca devolve a mesma nota, então o Papi fica parado no dó.", "Faça a terca devolver nota + 2. Depois repita a escada começando no 2 (ou crie uma função escada que recebe a primeira nota)."],
    solucao: "funcao terca(nota)\n    retorne nota + 2\nfim\n\nfuncao escada(n)\n    repita 4 vezes\n        tocar(n)\n        n = terca(n)\n    fim\nfim\n\nquando inicio faca\n    escada(1)\n    escada(2)\nfim",
    dados: { alvo: "1 3 5 7 2 4 6 8" } },
  { numero: 8, titulo: "O show", modo: "codigo", limite: 14,
    objetivo: `Monte o seu show: pelo menos ${SHOW.funcoes} funções, cada uma ligada a uma tecla (1 a 4). Rode e toque as teclas: a plateia quer ${SHOW.sons} sons!`,
    blocos: ["tocar(1)", "bater(\"bumbo\")", "pausa()", "quando tecla(\"2\") faca\nfim", "funcao nome()\nfim"],
    inicial: "funcao refrao()\n    tocar(1)\n    tocar(3)\n    tocar(5)\nfim\n\nfuncao virada()\n    bater(\"bumbo\")\n    bater(\"caixa\")\n    bater(\"prato\")\nfim\n\nquando tecla(\"1\") faca\n    refrao()\nfim",
    dicas: ["Depois de rodar, o programa fica esperando: toque as teclas 1 a 4 no teclado do computador ou nos botões do palco.", "Já tem a função virada pronta. Falta um quando tecla(\"2\") que chame a virada."],
    solucao: "funcao refrao()\n    tocar(1)\n    tocar(3)\n    tocar(5)\nfim\n\nfuncao virada()\n    bater(\"bumbo\")\n    bater(\"caixa\")\n    bater(\"prato\")\nfim\n\nquando tecla(\"1\") faca\n    refrao()\nfim\n\nquando tecla(\"2\") faca\n    virada()\nfim",
    dados: { livre: true } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

// ------------------------------------------------------------
// Mundo (sem desenho): confere a música tocada
// ------------------------------------------------------------
export class MundoBanda {
  alvo: Som[];
  tocados: { som: Som; t: number; errado?: boolean }[] = [];
  falha: string | null = null;
  /** Show livre: tecla que disparou o último evento, teclas que tocaram algo e funções do código. */
  ultimaTecla: string | null = null;
  teclas = new Set<string>();
  sonsDoShow = 0;
  funcoes = 0;
  constructor(public mapa: MapaBanda) { this.alvo = mapa.alvo ? lerSons(mapa.alvo) : []; }
  reiniciar() { this.tocados = []; this.falha = null; this.ultimaTecla = null; this.teclas.clear(); this.sonsDoShow = 0; }
  tocar(som: Som, t = 0): boolean {
    if (this.mapa.livre) {
      this.tocados.push({ som, t });
      if (this.ultimaTecla !== null && som.tipo !== "pausa") { this.sonsDoShow++; this.teclas.add(this.ultimaTecla); }
      return true;
    }
    const i = this.tocados.filter((x) => !x.errado).length;
    const esperado = this.alvo[i];
    if (!esperado) { this.tocados.push({ som, t, errado: true }); this.falha = `A música já tinha acabado, mas o programa tocou mais ${descrever(som)}.`; return false; }
    if (!igual(esperado, som)) {
      this.tocados.push({ som, t, errado: true });
      this.falha = `O som ${i + 1} devia ser ${descrever(esperado)}, mas tocou ${descrever(som)}.`;
      return false;
    }
    this.tocados.push({ som, t });
    return true;
  }
  get certos() { return this.tocados.filter((x) => !x.errado).length; }
  venceu(): boolean {
    if (this.mapa.livre) return this.sonsDoShow >= SHOW.sons && this.teclas.size >= SHOW.teclas && this.funcoes >= SHOW.funcoes;
    return !this.falha && this.certos === this.alvo.length;
  }
  quaseLa(): string {
    if (this.mapa.livre) {
      if (this.funcoes < SHOW.funcoes) return `O show precisa de pelo menos ${SHOW.funcoes} funções. Seu código tem ${this.funcoes}.`;
      if (this.teclas.size < SHOW.teclas) return `Ligue as funções a pelo menos ${SHOW.teclas} teclas diferentes e toque as duas.`;
      return `A plateia quer ${SHOW.sons} sons. Faltaram ${SHOW.sons - this.sonsDoShow}!`;
    }
    const falta = this.alvo.length - this.certos;
    return falta === 1 ? "Quase! Faltou 1 som no fim da música." : `Faltaram ${falta} sons no fim da música.`;
  }
}

/** Conta as funções criadas pelo aluno (funcao nome(...), em pt, en ou es). */
export function contarFuncoes(codigo: string): number {
  return (codigo.match(/(^|\n)\s*(local\s+)?(funcao|function|funcion)\s+[A-Za-z_]/g) ?? []).length;
}

// ------------------------------------------------------------
// Sintetizador (Web Audio): teclado e bateria, também usado para gravar o WAV
// ------------------------------------------------------------
const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();
function ruido(a: BaseAudioContext): AudioBuffer {
  let b = ruidos.get(a);
  if (!b) {
    b = a.createBuffer(1, Math.floor(a.sampleRate * 1.2), a.sampleRate);
    const d = b.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = (s / 2 ** 31) - 1; }
    ruidos.set(a, b);
  }
  return b;
}
function env(a: BaseAudioContext, t0: number, pico: number, dur: number, ataque = 0.008): GainNode {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pico), t0 + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  return g;
}
/** Toca um som no contexto (ao vivo ou gravação). */
export function sintetizar(a: BaseAudioContext, destino: AudioNode, t0: number, som: Som, vol: number) {
  if (som.tipo === "pausa") return;
  if (som.tipo === "nota") {
    const f = NOTAS[som.n - 1].hz;
    for (const [mult, amp, tipo, dur] of [[1, 1, "triangle", 0.7], [2, 0.22, "sine", 0.45], [3, 0.07, "sine", 0.25]] as [number, number, OscillatorType, number][]) {
      const o = a.createOscillator(), g = env(a, t0, vol * amp * 0.55, dur);
      o.type = tipo; o.frequency.setValueAtTime(f * mult, t0);
      o.connect(g).connect(destino); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    return;
  }
  if (som.peca === "bumbo") {
    const o = a.createOscillator(), g = env(a, t0, vol * 1.1, 0.32, 0.004);
    o.type = "sine"; o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.28);
    o.connect(g).connect(destino); o.start(t0); o.stop(t0 + 0.36);
    return;
  }
  const n = a.createBufferSource(); n.buffer = ruido(a);
  const filtro = a.createBiquadFilter();
  if (som.peca === "caixa") {
    filtro.type = "bandpass"; filtro.frequency.value = 1900; filtro.Q.value = 0.8;
    const g = env(a, t0, vol * 0.75, 0.2, 0.003);
    n.connect(filtro).connect(g).connect(destino); n.start(t0); n.stop(t0 + 0.25);
    const o = a.createOscillator(), g2 = env(a, t0, vol * 0.35, 0.12, 0.003);
    o.type = "triangle"; o.frequency.setValueAtTime(200, t0);
    o.connect(g2).connect(destino); o.start(t0); o.stop(t0 + 0.15);
  } else {
    filtro.type = "highpass"; filtro.frequency.value = 6500;
    const g = env(a, t0, vol * 0.45, 1.0, 0.003);
    n.connect(filtro).connect(g).connect(destino); n.start(t0); n.stop(t0 + 1.05);
  }
}
let ctxAoVivo: AudioContext | null = null;
function tocarAgora(som: Som) {
  if (!estado.opcoes.efeitosOn || estado.opcoes.efeitos <= 0) return;
  try {
    ctxAoVivo ??= new AudioContext();
    if (ctxAoVivo.state === "suspended") void ctxAoVivo.resume();
    sintetizar(ctxAoVivo, ctxAoVivo.destination, ctxAoVivo.currentTime + 0.01, som, estado.opcoes.efeitos);
  } catch { /* sem áudio: o jogo continua só com a parte visual */ }
}
/** Grava os sons tocados (com o tempo real de cada um) num arquivo WAV. */
export async function gravarWav(sonsTocados: { som: Som; t: number }[]): Promise<Blob> {
  const taxa = 44100;
  const t0 = sonsTocados[0]?.t ?? 0;
  const fim = (sonsTocados[sonsTocados.length - 1]?.t ?? t0) - t0 + 1.4;
  const a = new OfflineAudioContext(1, Math.ceil(fim * taxa), taxa);
  for (const s of sonsTocados) sintetizar(a, a.destination, s.t - t0 + 0.05, s.som, 0.8);
  const buf = await a.startRendering();
  return wav(buf.getChannelData(0), taxa);
}
export function wav(amostras: Float32Array, taxa: number): Blob {
  const n = amostras.length, dv = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o: number, s: string) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); dv.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, taxa, true); dv.setUint32(28, taxa * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  str(36, "data"); dv.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, amostras[i])) * 0x7fff, true);
  return new Blob([dv], { type: "audio/wav" });
}

// ------------------------------------------------------------
// Comandos
// ------------------------------------------------------------
/** Duração de um tempo (segundos, na velocidade 1). */
export const TEMPO = 0.42;
export function extensoesBanda(ctl: Controle, palco: () => Palco, mundoDe?: () => MundoBanda): Extension[] {
  const m = () => (mundoDe ? mundoDe() : (palco() as PalcoBanda).mundo);
  const p = () => palco() as PalcoBanda;
  const soar = (ctx: { node?: { from: number; to: number } }, som: Som | null, erro: string) =>
    ctl.comando(ctx.node, () => {
      if (!som) { m().falha = erro; p().animar?.(null, false); return "falhou"; }
      const ok = m().tocar(som, performance.now() / 1000);
      p().animar?.(som, ok);
      return ok ? TEMPO : "falhou";
    });
  return [{
    id: "banda", names: { pt: "banda", en: "band", es: "banda" }, color: "#CF63CF", categoria: "sound",
    functions: [
      { id: "play_note", names: { pt: "tocar", en: "play", es: "tocar" }, block: { pt: "tocar nota {0}", en: "play note {0}", es: "tocar nota {0}" },
        params: [{ type: "any", default: 1 }],
        run: (a, ctx) => { const n = notaDe(a[0]); return soar(ctx, n ? { tipo: "nota", n } : null, `A nota ${JSON.stringify(a[0]) ?? "vazia"} não existe. Use um número de 1 a 8 ou o nome: dó, ré, mi, fá, sol, lá, si, dó2.`); } },
      { id: "rest", names: { pt: "pausa", en: "rest", es: "pausa" }, block: { pt: "pausa", en: "rest", es: "pausa" },
        run: (_a, ctx) => soar(ctx, { tipo: "pausa" }, "") },
      { id: "hit", names: { pt: "bater", en: "hit", es: "golpear" }, block: { pt: "bater {0}", en: "hit {0}", es: "golpear {0}" },
        params: [{ type: "string", default: "bumbo" }],
        run: (a, ctx) => { const peca = pecaDe(a[0]); return soar(ctx, peca ? { tipo: "bateria", peca } : null, `O Papi não tem ${JSON.stringify(a[0]) ?? "essa peça"} na bateria. Use "bumbo", "caixa" ou "prato".`); } },
    ],
  }];
}

// ------------------------------------------------------------
// Palco: faixa da música (em cima), o Papi na bateria, a plateia e o teclado colorido (embaixo)
// ------------------------------------------------------------
const NS = "http://www.w3.org/2000/svg";
const W = 640, H = 400;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const KX = 14, KW = 72, KG = 4.6, KY = 296, KH = 96;

export class PalcoBanda implements Palco {
  mundo: MundoBanda;
  svg: SVGSVGElement;
  aoVivo: boolean;
  soNoFim = false;
  private ctl: Controle | null = null;
  private ex = "normal";
  private faixa!: SVGGElement;
  private papi!: SVGGElement;
  private bateria!: SVGGElement;
  private plateia!: SVGGElement;
  private teclado!: SVGGElement;
  private botoes!: SVGGElement;
  private notasVoando!: SVGGElement;
  private acesa: { n: number; ate: number } | null = null;
  private pulo = 0;
  private batida: { peca: Peca; ate: number } | null = null;
  private ouvindo: number[] = [];
  private previa = -1;
  private festa = 0;
  private t = 0;

  constructor(private el: HTMLElement, private fase: Fase) {
    this.mundo = new MundoBanda(fase.dados);
    this.aoVivo = !!fase.dados.livre;
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    this.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.appendChild(this.svg);
    this.desenhar();
  }
  ligar(c: Controle) { this.ctl = c; }
  reiniciar() { this.pararOuvir(); this.mundo.reiniciar(); this.desenharFaixa(); this.desenharBotoes(); }
  aoRodar(codigo: string) { this.mundo.funcoes = contarFuncoes(codigo); this.desenharFaixa(); }

  private desenhar() {
    let g = `<rect width="${W}" height="${H}" rx="16" fill="#0f2230"/>`;
    // holofotes geométricos (sem brilho borrado)
    g += `<polygon points="250,82 330,82 400,${KY - 8} 180,${KY - 8}" fill="${C.violeta}" opacity=".13"/><polygon points="470,82 520,82 610,${KY - 8} 440,${KY - 8}" fill="${C.aqua}" opacity=".08"/>`;
    g += `<rect x="0" y="${KY - 16}" width="${W}" height="${H - KY + 16}" fill="#173244"/>`;
    g += `<g class="faixa"></g><g class="plateia"></g><g class="papi"></g><g class="bateria"></g><g class="notas-voando"></g><g class="teclado"></g><g class="botoes"></g>`;
    this.svg.innerHTML = g;
    const q = (c: string) => this.svg.querySelector("." + c) as SVGGElement;
    this.faixa = q("faixa"); this.papi = q("papi"); this.bateria = q("bateria"); this.plateia = q("plateia");
    this.teclado = q("teclado"); this.botoes = q("botoes"); this.notasVoando = q("notas-voando");
    this.desenharFaixa(); this.desenharPapi(); this.desenharBateria(); this.desenharPlateia(); this.desenharTeclado(); this.desenharBotoes();
  }

  /** Um quadrinho da faixa: nota (cor + número + nome), peça da bateria (ícone) ou pausa. */
  private quadrinho(x: number, y: number, w: number, hh: number, som: Som, estilo: "alvo" | "certo" | "errado" | "previa"): string {
    const cheio = estilo !== "alvo";
    const cor = estilo === "errado" ? C.coral : som.tipo === "nota" ? NOTAS[som.n - 1].cor : som.tipo === "bateria" ? COR_BATERIA : "#3a5566";
    const cx = x + w / 2;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7" fill="${cor}" fill-opacity="${cheio ? 1 : 0.22}" stroke="${cheio ? OL : cor}" stroke-width="${cheio ? 2 : 2}" ${som.tipo === "pausa" ? 'stroke-dasharray="4 3"' : ""}/>`;
    const tinta = cheio ? OL : C.luar;
    const fs = Math.min(18, w * 0.5);
    if (som.tipo === "nota") {
      s += `<text x="${cx}" y="${y + hh * 0.5}" font-size="${fs}" font-family="Baloo 2" font-weight="800" fill="${tinta}" text-anchor="middle">${som.n}</text>`;
      s += `<text x="${cx}" y="${y + hh * 0.84}" font-size="${Math.min(11, w * 0.3)}" font-family="Nunito" font-weight="800" fill="${tinta}" text-anchor="middle">${NOTAS[som.n - 1].nome}</text>`;
    } else if (som.tipo === "bateria") {
      s += this.iconePeca(cx, y + hh * 0.4, Math.min(10, w * 0.26), som.peca, cheio);
      s += `<text x="${cx}" y="${y + hh * 0.86}" font-size="${Math.min(10, w * 0.26)}" font-family="Nunito" font-weight="800" fill="${tinta}" text-anchor="middle">${som.peca}</text>`;
    } else s += `<text x="${cx}" y="${y + hh * 0.62}" font-size="${fs}" font-family="Baloo 2" font-weight="800" fill="${tinta}" text-anchor="middle">–</text>`;
    if (estilo === "errado") s += `<path d="M${x + 5} ${y + 5} l${w - 10} ${hh - 10} M${x + w - 5} ${y + 5} l${-(w - 10)} ${hh - 10}" stroke="${OL}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    return s;
  }
  private iconePeca(x: number, y: number, r: number, peca: Peca, cheio: boolean): string {
    const st = `stroke="${cheio ? OL : COR_BATERIA}" stroke-width="2" fill="${cheio ? "#fff" : "none"}"`;
    if (peca === "bumbo") return `<circle cx="${x}" cy="${y}" r="${r}" ${st}/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${cheio ? OL : COR_BATERIA}"/>`;
    if (peca === "caixa") return `<rect x="${x - r}" y="${y - r * 0.6}" width="${r * 2}" height="${r * 1.2}" rx="2" ${st}/><path d="M${x - r} ${y} h${r * 2}" stroke="${cheio ? OL : COR_BATERIA}" stroke-width="1.6"/>`;
    return `<path d="M${x - r * 1.2} ${y + r * 0.2} L${x} ${y - r * 0.5} L${x + r * 1.2} ${y + r * 0.2} Z" ${st}/><path d="M${x} ${y - r * 0.5} v${r * 1.3}" stroke="${cheio ? OL : COR_BATERIA}" stroke-width="2"/>`;
  }

  private desenharFaixa() {
    const m = this.mundo;
    let g = `<rect x="8" y="8" width="${W - 16}" height="66" rx="12" fill="rgba(12,26,36,.7)" stroke="#1f4157"/>`;
    const y = 14, hh = 54;
    if (this.fase.dados.livre) {
      const ult = m.tocados.slice(-16);
      const tw = 34, gap = 4;
      if (!ult.length) g += `<text x="${(W - 130) / 2}" y="${y + 33}" font-size="14" font-family="Nunito" font-weight="700" fill="${C.lavanda}" text-anchor="middle">Rode e toque as teclas 1 a 4: os sons do show aparecem aqui.</text>`;
      ult.forEach((x, i) => { g += this.quadrinho(16 + i * (tw + gap), y, tw, hh, x.som, "certo"); });
      const ok = (v: boolean) => (v ? C.lima : C.lavanda);
      const hud = [[`sons ${Math.min(m.sonsDoShow, SHOW.sons)}/${SHOW.sons}`, m.sonsDoShow >= SHOW.sons], [`teclas ${m.teclas.size}/${SHOW.teclas}`, m.teclas.size >= SHOW.teclas], [`funções ${Math.min(m.funcoes, SHOW.funcoes)}/${SHOW.funcoes}`, m.funcoes >= SHOW.funcoes]] as [string, boolean][];
      hud.forEach(([t, v], i) => { g += `<text x="${W - 18}" y="${y + 14 + i * 18}" font-size="13" font-family="Nunito" font-weight="800" fill="${ok(v)}" text-anchor="end">${t}</text>`; });
    } else {
      const n = m.alvo.length, gap = 4, tw = Math.min(46, (W - 32 - gap * (n - 1)) / n);
      const x0 = (W - (n * tw + (n - 1) * gap)) / 2;
      const certos = m.tocados.filter((t) => !t.errado);
      const errado = m.tocados.find((t) => t.errado);
      m.alvo.forEach((som, i) => {
        const x = x0 + i * (tw + gap);
        const est = i < certos.length ? "certo" : i === this.previa ? "previa" : "alvo";
        g += this.quadrinho(x, y, tw, hh, som, est);
        if (i === certos.length && errado) g += this.quadrinho(x, y, tw, hh, errado.som, "errado");
      });
      // cursor: onde a música está agora
      const i = Math.min(certos.length, n - 1);
      if (certos.length < n || this.previa >= 0) {
        const k = this.previa >= 0 ? this.previa : i;
        g += `<path d="M${x0 + k * (tw + gap) + tw / 2 - 6} ${y + hh + 8} l6 -6 l6 6 Z" fill="${C.aqua}"/>`;
      }
    }
    this.faixa.innerHTML = g;
  }

  private desenharPapi() {
    const dy = -Math.abs(Math.sin(this.pulo * Math.PI)) * 8;
    this.papi.innerHTML = `<g transform="translate(212 ${92 + dy}) scale(.8)">${PERS.papi(this.ex)}</g>`;
  }
  private desenharBateria() {
    const b = this.batida && this.batida.ate > this.t ? this.batida.peca : null;
    const tremor = (p: Peca) => (b === p ? 1.08 : 1);
    let g = "";
    // prato (direita, no pedestal)
    g += `<path d="M372 186 V272" stroke="${OL}" stroke-width="4"/><path d="M360 272 h24" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
    g += `<g transform="translate(372 186) rotate(${b === "prato" ? -10 : -4}) scale(${tremor("prato")})"><path d="M-30 4 Q0 -10 30 4 Q0 10 -30 4Z" fill="#f2b33d" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="0" r="3" fill="${OL}"/></g>`;
    // caixa (esquerda)
    g += `<g transform="translate(206 240) scale(${tremor("caixa")})"><rect x="-26" y="-14" width="52" height="26" rx="6" fill="#e9edf3" stroke="${OL}" stroke-width="3"/><path d="M-26 -6 h52" stroke="${C.coral}" stroke-width="3"/><ellipse cx="0" cy="-14" rx="26" ry="6" fill="#fff" stroke="${OL}" stroke-width="3"/></g>`;
    g += `<path d="M190 254 l-8 26 M222 254 l8 26" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
    // bumbo (frente)
    g += `<g transform="translate(292 254) scale(${tremor("bumbo")})"><circle r="34" fill="${C.coral}" stroke="${OL}" stroke-width="4"/><circle r="24" fill="#fff" stroke="${OL}" stroke-width="3"/><text y="6" font-size="13" font-family="Baloo 2" font-weight="800" fill="${OL}" text-anchor="middle">PAPI</text></g>`;
    this.bateria.innerHTML = g;
  }
  private desenharPlateia() {
    const pulo = (fase: number) => (this.festa > this.t ? -Math.abs(Math.sin(this.t * 7 + fase)) * 10 : 0);
    this.plateia.innerHTML =
      `<g transform="translate(450 ${208 + pulo(0)}) scale(.38)">${PERS.fred(this.festa > this.t ? "feliz" : "normal")}</g>` +
      `<g transform="translate(528 ${204 + pulo(1.3)}) scale(.38)">${PERS.gojo(this.festa > this.t ? "feliz" : "normal")}</g>` +
      `<g transform="translate(548 ${96 + Math.sin(this.t * 3) * 5}) scale(.3)">${PERS.abelha(this.festa > this.t ? "feliz" : "normal")}</g>`;
  }
  private desenharTeclado() {
    const ac = this.acesa && this.acesa.ate > this.t ? this.acesa.n : 0;
    let g = "";
    NOTAS.forEach((nt, i) => {
      const x = KX + i * (KW + KG), on = ac === nt.n;
      g += `<g class="tecla-banda"><rect x="${x}" y="${KY}" width="${KW}" height="${KH}" rx="9" fill="${on ? nt.cor : C.luar}" stroke="${OL}" stroke-width="3"/>`;
      g += `<rect x="${x + 6}" y="${KY + 6}" width="${KW - 12}" height="12" rx="6" fill="${nt.cor}" stroke="${OL}" stroke-width="1.6"/>`;
      g += `<text x="${x + KW / 2}" y="${KY + 54}" font-size="28" font-family="Baloo 2" font-weight="800" fill="${OL}" text-anchor="middle">${nt.n}</text>`;
      g += `<text x="${x + KW / 2}" y="${KY + 80}" font-size="15" font-family="Nunito" font-weight="800" fill="${OL}" text-anchor="middle">${nt.nome}</text></g>`;
    });
    this.teclado.innerHTML = g;
  }
  /** Botões dentro do palco (desenhados no SVG para acompanhar o tamanho do palco). */
  private desenharBotoes() {
    this.botoes.replaceChildren();
    const botao = (x: number, y: number, w: number, hh: number, rotulo: string, aria: string, cor: string, acao: () => void, icone = "") => {
      const b = document.createElementNS(NS, "g");
      b.setAttribute("class", "botao-palco"); b.setAttribute("role", "button"); b.setAttribute("tabindex", "0"); b.setAttribute("aria-label", aria);
      b.innerHTML = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${Math.min(hh / 2, 14)}" fill="${cor}" stroke="${OL}" stroke-width="2.5"/>${icone}<text x="${x + w / 2 + (icone ? 9 : 0)}" y="${y + hh / 2 + 5}" font-size="14" font-family="Baloo 2" font-weight="800" fill="${OL}" text-anchor="middle">${esc(rotulo)}</text>`;
      b.addEventListener("click", acao);
      b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); acao(); } });
      this.botoes.appendChild(b);
    };
    if (this.fase.dados.livre) {
      ["1", "2", "3", "4"].forEach((k, i) => botao(16 + (i % 2) * 70, 92 + Math.floor(i / 2) * 64, 62, 56, `tecla ${k}`, `Tecla ${k}`, i % 2 ? C.lavanda : C.aqua, () => this.tecla(k)));
      if (this.mundo.tocados.length) botao(16, 226, 132, 34, "Baixar música", "Baixar a música do show (WAV)", C.lima, () => void this.baixar());
    } else {
      const play = `<path d="M30 ${106} l12 7 l-12 7 Z" fill="${OL}"/>`;
      botao(16, 96, 158, 36, this.ouvindo.length ? "Parar" : "Ouvir a música", "Ouvir a música desta fase", C.aqua, () => (this.ouvindo.length ? this.pararOuvir() : this.ouvir()), play);
    }
  }

  // ---- Ouvir a música pedida ----
  private ouvir() {
    this.pararOuvir();
    const vel = estado.opcoes.velocidade;
    this.mundo.alvo.forEach((som, i) => {
      this.ouvindo.push(window.setTimeout(() => { this.previa = i; this.animar(som, true, true); }, (i * TEMPO * 1000) / vel));
    });
    this.ouvindo.push(window.setTimeout(() => this.pararOuvir(), (this.mundo.alvo.length * TEMPO * 1000) / vel + 200));
    this.desenharBotoes();
  }
  private pararOuvir() {
    this.ouvindo.forEach((t) => clearTimeout(t));
    this.ouvindo = [];
    this.previa = -1;
    this.desenharFaixa();
    this.desenharBotoes();
  }

  // ---- Show livre ----
  tecla(k: string) {
    this.mundo.ultimaTecla = k;
    this.ctl?.emitir?.("key", k);
  }
  private async baixar() {
    try {
      const blob = await gravarWav(this.mundo.tocados);
      if (!(await salvarArquivo("show-do-papi.wav", blob))) aviso("Nesta prévia não dá para baixar áudio. No site do jogo o botão funciona.", this.el, 5000);
    } catch { /* navegador sem gravação de áudio */ }
  }

  // ---- chamado pelos comandos ----
  animar(som: Som | null, ok: boolean, previa = false) {
    if (!som || !ok) { if (!previa) this.bater(); this.desenharFaixa(); return; }
    tocarAgora(som);
    this.pulo = 1;
    if (som.tipo === "nota") {
      this.acesa = { n: som.n, ate: this.t + 0.3 };
      this.voarNota(som.n);
      this.desenharTeclado();
    } else if (som.tipo === "bateria") {
      this.batida = { peca: som.peca, ate: this.t + 0.15 };
      this.desenharBateria();
    }
    this.festa = this.t + 0.9;
    this.desenharFaixa();
    if (this.fase.dados.livre && this.mundo.tocados.length === 1) this.desenharBotoes();
  }
  private voarNota(n: number) {
    const x = KX + (n - 1) * (KW + KG) + KW / 2;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<g><ellipse cx="0" cy="0" rx="8" ry="6" fill="${NOTAS[n - 1].cor}" stroke="${OL}" stroke-width="2" transform="rotate(-20)"/><path d="M7 -2 V-24 l8 4" fill="none" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    g.dataset.x = String(x); g.dataset.t0 = String(this.t);
    this.notasVoando.appendChild(g);
  }
  private bater() { sons.boing(); this.reagir("tonto"); setTimeout(() => sons.tonto(), 250); setTimeout(() => this.reagir("normal"), 1400); }

  quadro(dt: number) {
    this.t += dt;
    if (this.pulo > 0) { this.pulo = Math.max(0, this.pulo - dt * 4); this.desenharPapi(); }
    if (this.acesa && this.acesa.ate <= this.t) { this.acesa = null; this.desenharTeclado(); }
    if (this.batida && this.batida.ate <= this.t) { this.batida = null; this.desenharBateria(); }
    if (this.festa > this.t - 0.1) this.desenharPlateia();
    for (const g of [...this.notasVoando.children] as SVGGElement[]) {
      const k = (this.t - Number(g.dataset.t0)) / 1.1;
      if (k >= 1) { g.remove(); continue; }
      g.setAttribute("transform", `translate(${Number(g.dataset.x) + Math.sin(k * 6) * 8} ${KY - 10 - k * 120})`);
      g.setAttribute("opacity", String(1 - k));
    }
  }
  reagir(ex: string) { if (ex !== this.ex) { this.ex = ex; this.desenharPapi(); } }
  venceu() { return this.mundo.venceu(); }
  quaseLa() { return this.mundo.quaseLa(); }
  motivoFalha() { return this.mundo.falha; }
  destruir() { this.pararOuvir(); this.svg.remove(); }
}

export const BANDA: JogoDef<MapaBanda> = {
  id: "banda", nome: "Banda do Papi", curto: "Banda", personagem: "papi",
  fases: FASES_BANDA,
  extensoes: (c, palco) => extensoesBanda(c, palco),
  criarPalco: (el, fase) => new PalcoBanda(el, fase),
};
