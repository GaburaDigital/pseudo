// main.ts — ponto de entrada dos PSEUDO games: escolhe a tela pelo endereço (#/, #/progresso,
// #/labirinto/3) e liga as telas entre si.
import "../../editor/blocos/index.js";
import { estado, progresso, fasesConcluidas, jogoCompleto, salvar } from "./nucleo/estado.js";
import { calar } from "./nucleo/falas.js";
import { TelaFase } from "./nucleo/fase.js";
import type { JogoDef } from "./nucleo/tipos.js";
import { LABIRINTO } from "./jogos/labirinto.js";
import { NAVE } from "./jogos/nave.js";
import { NOVELO } from "./jogos/novelo.js";
import { ABELHA } from "./jogos/abelha.js";
import { BANDA } from "./jogos/banda.js";
import { ARENA } from "./jogos/arena.js";
import { telaEstacao, type ItemEstacao } from "./telas/estacao.js";
import { telaAbertura } from "./telas/abertura.js";
import { telaProgresso } from "./telas/progresso.js";
import { telaFinal, finalLiberado, finalVisto } from "./telas/final.js";
import { trilha, deixa, TRILHA_DO_JOGO, preparar, assinatura, tocandoAgora, trilhasLigadas } from "./nucleo/musica.js";
import { aplicarAparencia } from "./telas/aparencia.js";
import { iniciarLeve } from "../../editor/leve.js";

const PRONTOS: Record<string, JogoDef<any>> = { labirinto: LABIRINTO, nave: NAVE, novelo: NOVELO, abelha: ABELHA, banda: BANDA, arena: ARENA };
const JOGOS: ItemEstacao[] = [
  { id: "labirinto", curto: "Labirinto", personagem: "fred", pronto: true, fases: 8 },
  { id: "nave", curto: "Nave", personagem: "metalgabutron", pronto: true, fases: 8 },
  { id: "novelo", curto: "Novelo", personagem: "gojo", pronto: true, fases: 8 },
  { id: "abelha", curto: "Abelha", personagem: "abelha", pronto: true, fases: 8 },
  { id: "banda", curto: "Banda", personagem: "papi", pronto: true, fases: 8 },
  { id: "arena", curto: "Arena", personagem: "robo", pronto: true, fases: 8 },
];
const NOMES_JOGOS = Object.fromEntries(Object.values(PRONTOS).map((j) => [j.id, j.nome]));
const TITULOS = Object.fromEntries(Object.values(PRONTOS).map((j) => [j.id, j.fases.map((f) => f.titulo)]));

const raiz = document.getElementById("app")!;
let tela: { destruir?: () => void } | null = null;
let soltarEstacao: (() => void) | null = null;

function ir(hash: string) { if (location.hash !== hash) location.hash = hash; else rota(); }

/** Fase onde o aluno parou: a primeira ainda não concluída (ou a última). */
function faseAtual(jogo: JogoDef<any>): number {
  const p = progresso(jogo.id);
  for (const f of jogo.fases) if (!(p.fases[f.numero]?.estrelas > 0)) return f.numero;
  return jogo.fases.length;
}

const final = () => finalLiberado(JOGOS.filter((j) => j.pronto), jogoCompleto);

function rota() {
  calar();
  tela?.destruir?.();
  tela = null;
  soltarEstacao?.();
  soltarEstacao = null;
  document.querySelectorAll(".dialogo-fundo").forEach((d) => d.remove());
  if (!estado.primeiraVisitaFeita) { void trilha(null); telaAbertura(raiz, () => ir("#/")); return; }
  const [, a, b] = location.hash.replace(/^#\/?/, "/").split("/");
  if (a === "progresso") { void trilha("mus_estacao_loop"); telaProgresso(raiz, JOGOS, TITULOS, () => ir("#/"), () => ir("#/final"), NOMES_JOGOS); return; }
  if (a === "final") { void trilha("mus_final_creditos"); document.title = "PSEUDO games · Final"; soltarEstacao = telaFinal(raiz, () => ir("#/")); return; }
  const jogo = PRONTOS[a];
  if (jogo) {
    // todas as fases ficam abertas (as duas últimas mostram um aviso se faltar terminar as iniciais)
    let n = b === "duelo" && jogo.extra ? jogo.fases.length + 1 : Number(b) || faseAtual(jogo);
    if (n < 1 || n > jogo.fases.length + (jogo.extra ? 1 : 0)) n = faseAtual(jogo);
    document.title = `${jogo.nome} · Fase ${n} · PSEUDO games`;
    void trilha(TRILHA_DO_JOGO[jogo.id] ?? null);
    tela = new TelaFase(raiz, jogo, n, { estacao: () => ir("#/"), fase: (k) => ir(`#/${jogo.id}/${k}`) });
    return;
  }
  document.title = "PSEUDO games";
  // todos os jogos concluídos pela primeira vez: a cena final aparece sozinha
  if (final() && !finalVisto()) { ir("#/final"); return; }
  void trilha("mus_estacao_loop");
  // jogo completado desde a última visita: o módulo dele "liga" na estação
  const vistos: string[] = ((progresso("_estacao") as any).selos ??= []);
  const novos = JOGOS.filter((j) => j.pronto && jogoCompleto(j.id, j.fases) && !vistos.includes(j.id));
  if (novos.length) { vistos.push(...novos.map((j) => j.id)); salvar(); setTimeout(() => void deixa("mus_modulo_novo"), 600); }
  soltarEstacao = telaEstacao(raiz, JOGOS, (id) => ir(`#/${id}`), () => ir("#/progresso"));
}

// acesso para os testes automáticos (Playwright): a tela atual
(window as any).__pseudoJogos = { tela: () => tela, audio: { assinatura, tocandoAgora, trilhasLigadas } };

aplicarAparencia();
// modo super otimizado (Opções › Leitura), guardado no aparelho e igual no editor e no apps
iniciarLeve();
preparar("mus_estacao_loop", "mus_fase_completa");
addEventListener("hashchange", rota);
rota();
void fasesConcluidas;
