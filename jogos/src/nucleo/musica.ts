// musica.ts — trilhas (uma por lugar, em loop, trocando suave) e deixas curtas (fase completa,
// jogo completo, módulo novo). O som é sintetizado no aparelho pelo motor aprovado na revisão
// de áudio (motor-audio.js) com as seeds escolhidas pelo autor: nada de arquivo de áudio pesado.
// A trilha abaixa sozinha enquanto alguém fala e segue o volume de "Música" das Opções.
// @ts-ignore — motor em JavaScript puro, copiado da página de revisão
import { renderizar, ITENS_AUDIO } from "./motor-audio.js";
import { estado } from "./estado.js";
import { falando } from "./falas.js";
import { leveAtivo, aoMudarLeve } from "../../../editor/leve.js";

/** Propostas aprovadas na revisão de áudio (rodada 1 e 2). */
export const APROVADOS: Record<string, number> = {
  mus_estacao_loop: 426133523,
  mus_labirinto_loop: 2420111200,
  mus_nave_loop: 3640706645,
  mus_novelo_loop: 2867876130,
  mus_abelha_loop: 3739170366,
  mus_banda_base: 1057985050,
  mus_arena_loop: 3911083273,
  mus_final_creditos: 2438569720,
  mus_fase_completa: 2883825511,
  mus_modulo_novo: 1526083581,
  mus_jogo_completo: 796601951,
};
/** Ajuste fino de volume por trilha (o autor pediu a base da Banda mais baixa). */
const VOLUME: Record<string, number> = { mus_banda_base: 0.55 };
export const TRILHA_DO_JOGO: Record<string, string> = {
  labirinto: "mus_labirinto_loop", nave: "mus_nave_loop", novelo: "mus_novelo_loop",
  abelha: "mus_abelha_loop", banda: "mus_banda_base", arena: "mus_arena_loop",
};

const itens: any[] = ITENS_AUDIO;
let ctx: AudioContext | null = null;
let mestre: GainNode | null = null;
const cache = new Map<string, Promise<AudioBuffer>>();
let atual: { id: string; src: AudioBufferSourceNode; g: GainNode } | null = null;
let pedida: string | null = null;
let pausada = false;

function contexto(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext();
    mestre = ctx.createGain();
    mestre.connect(ctx.destination);
    aplicarVolume();
    // o navegador só deixa tocar depois de um toque: na primeira interação, retoma
    const destravar = () => { void ctx?.resume(); };
    addEventListener("pointerdown", destravar, { once: true, capture: true });
    addEventListener("keydown", destravar, { once: true, capture: true });
    ctx.addEventListener("statechange", () => { if (ctx?.state === "running" && pedida && !atual && !pausada) void trilha(pedida); });
    // abaixa a trilha enquanto alguém fala
    setInterval(() => { if (mestre && ctx) mestre.gain.setTargetAtTime(alvoVolume() * (falando() ? 0.35 : 1), ctx.currentTime, 0.25); }, 200);
  } catch { ctx = null; }
  return ctx;
}
const alvoVolume = () => (estado.opcoes.musicaOn ? estado.opcoes.musica : 0);
export function aplicarVolume() { if (mestre && ctx) mestre.gain.setTargetAtTime(alvoVolume(), ctx.currentTime, 0.05); }

/** Gera (uma vez) o som de um item aprovado. */
function buffer(id: string, extra: Record<string, unknown> = {}): Promise<AudioBuffer> | null {
  const seed = APROVADOS[id];
  const item = itens.find((x) => x.id === id);
  if (seed === undefined || !item) return null;
  const chave = id + JSON.stringify(extra);
  let p = cache.get(chave);
  if (!p) { p = renderizar({ ...item, ...extra }, seed).then((r: { buf: AudioBuffer }) => r.buf); cache.set(chave, p!); }
  return p!;
}

/** Todas as fontes de trilha ligadas (para nunca deixar uma tocando esquecida). */
const ligadas = new Set<{ src: AudioBufferSourceNode; g: GainNode }>();
/** Cada pedido ganha um número; só o pedido mais recente pode começar a tocar. Sem isso, dois
 *  pedidos da mesma trilha durante a geração do som ligavam duas cópias (e uma ficava solta). */
let pedidoAtual = 0;

function desligar(f: { src: AudioBufferSourceNode; g: GainNode }, c: AudioContext) {
  f.g.gain.setTargetAtTime(0, c.currentTime, 0.25);
  setTimeout(() => { try { f.src.stop(); } catch { /* já parou */ } ligadas.delete(f); }, 1500);
}

/** Troca a trilha de fundo (null = silêncio), com transição suave de 0,8 s. */
export async function trilha(id: string | null) {
  pedida = id;
  // modo super otimizado: sem música (nem gera o som, que gasta memória e processador)
  if (leveAtivo()) id = null;
  const c = contexto();
  if (!c || !mestre) return;
  if (atual?.id === id && !pausada) return;
  const meu = ++pedidoAtual;
  atual = null;
  ligadas.forEach((f) => desligar(f, c));
  if (!id || pausada) return;
  const p = buffer(id);
  if (!p) return;
  const buf = await p;
  if (meu !== pedidoAtual || pedida !== id || pausada || c.state !== "running") return;
  ligadas.forEach((f) => desligar(f, c));
  const src = c.createBufferSource(), g = c.createGain();
  src.buffer = buf; src.loop = true;
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(VOLUME[id] ?? 1, c.currentTime + 0.8);
  src.connect(g).connect(mestre);
  src.start();
  atual = { id, src, g };
  ligadas.add(atual);
}
/** Pausa a trilha por um tempo (ex.: a Banda enquanto o programa do aluno toca). */
export function pausarTrilha(sim: boolean) {
  if (pausada === sim) return;
  pausada = sim;
  if (sim) { const id = pedida; void trilha(null); pedida = id; }
  else if (pedida) void trilha(pedida);
}

/** Deixas curtas: tocam por cima da trilha, no volume de Efeitos. */
export async function deixa(id: "mus_fase_completa" | "mus_jogo_completo" | "mus_modulo_novo", estrelas = 3) {
  const c = contexto();
  if (!c || !estado.opcoes.efeitosOn) return;
  const real = APROVADOS[id] === undefined ? "mus_fase_completa" : id;
  const p = buffer(real, real === "mus_fase_completa" ? { menos: 3 - Math.max(1, Math.min(3, estrelas)) } : {});
  if (!p) return;
  const buf = await p;
  if (c.state !== "running") return;
  const src = c.createBufferSource(), g = c.createGain();
  src.buffer = buf;
  g.gain.value = estado.opcoes.efeitos * 0.9;
  src.connect(g).connect(c.destination);
  src.start();
}
/** Prepara um som antes de precisar dele (evita atraso na primeira vez). */
export function preparar(...ids: string[]) { ids.forEach((id) => { if (!(leveAtivo() && id.endsWith("_loop"))) void buffer(id); }); }

// Ao ligar o modo super otimizado, a música para e as trilhas geradas saem da memória;
// ao desligar, a trilha do lugar atual volta.
aoMudarLeve((ligado) => {
  const lugar = pedida;
  if (ligado) { void trilha(null); pedida = lugar; for (const k of [...cache.keys()]) if (/_loop|_base|_creditos/.test(k)) cache.delete(k); }
  else if (lugar) void trilha(lugar);
});

/** Para os testes: assinatura numérica do som gerado (confere que é o mesmo da revisão). */
export async function assinatura(id: string): Promise<number> {
  const b = await buffer(id);
  if (!b) return -1;
  const d = b.getChannelData(0);
  let s = 0;
  for (let i = 0; i < d.length; i += 97) s += Math.abs(d[i]);
  return Math.round(s * 1000) / 1000;
}
export const tocandoAgora = () => (atual ? atual.id : null);
/** Para os testes: quantas trilhas estão soando agora (deve ser 0 ou 1, fora a troca suave). */
export const trilhasLigadas = () => ligadas.size;
