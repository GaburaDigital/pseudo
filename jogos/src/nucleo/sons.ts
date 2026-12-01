// sons.ts — efeitos sonoros sintetizados com Web Audio (sem arquivos, funciona offline).
// São provisórios: a trilha e os efeitos definitivos vêm da etapa de áudio (gabura-audio-jogos).
import { estado } from "./estado.js";

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (!estado.opcoes.efeitosOn || estado.opcoes.efeitos <= 0) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

/** Um bipe com envelope curto. */
function tom(freq: number, inicio: number, dur: number, tipo: OscillatorType = "triangle", vol = 1, deslize?: number) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + inicio;
  const o = a.createOscillator(), g = a.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t0);
  if (deslize) o.frequency.exponentialRampToValueAtTime(deslize, t0 + dur);
  const v = estado.opcoes.efeitos * vol * 0.5;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const sons = {
  clique: () => tom(660, 0, 0.06, "square", 0.25),
  passo: () => tom(320, 0, 0.07, "triangle", 0.35, 260),
  virar: () => tom(480, 0, 0.08, "sine", 0.35, 620),
  sensor: () => tom(880, 0, 0.05, "sine", 0.2),
  // Arena
  tiro: () => tom(560, 0, 0.09, "square", 0.22, 200),
  explosao: () => { tom(160, 0, 0.28, "sawtooth", 0.35, 45); tom(90, 0.02, 0.3, "triangle", 0.4, 40); },
  bateria: () => [660, 880, 1175].forEach((f, i) => tom(f, i * 0.06, 0.09, "sine", 0.35)),
  bip: () => tom(1250, 0, 0.05, "square", 0.12),
  boing: () => { tom(300, 0, 0.35, "sine", 0.8, 90); tom(180, 0.05, 0.3, "triangle", 0.4, 60); },
  tonto: () => [0, 1, 2, 3].forEach((i) => tom(900 - i * 120, i * 0.07, 0.07, "square", 0.15)),
  dica: () => { tom(988, 0, 0.12, "sine", 0.4); tom(1319, 0.1, 0.18, "sine", 0.4); },
  /** Jingle de fase concluída: uma nota a mais por estrela. */
  vitoria: (estrelas = 3) => {
    const notas = [523, 659, 784, 1047];
    for (let i = 0; i < 1 + estrelas; i++) tom(notas[i], i * 0.12, 0.22, "triangle", 0.6);
  },
  fanfarra: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tom(f, i * 0.13, 0.25, "square", 0.3)),
};
