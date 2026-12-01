// estado.ts — progresso e opções do aluno, guardados só neste navegador (localStorage).
// Nada vai para a internet. Se o navegador bloquear o armazenamento, tudo funciona só na memória.

export type Chamado = "companheiro" | "companheira";

export interface Opcoes {
  musica: number; efeitos: number; vozes: number;           // volumes de 0 a 1
  musicaOn: boolean; efeitosOn: boolean; vozesOn: boolean;
  legendas: boolean; legendaTam: "P" | "M" | "G";
  velocidade: number;                                       // 0,5 a 3 (padrão 1)
  blocosMaiores: boolean;
  fonteFacil: boolean;
  reduzirAnimacoes: boolean;
  chamado: Chamado;
}

export interface ResultadoFase {
  estrelas: number;          // 0 = ainda não concluiu
  data?: string;             // ISO da primeira conclusão
  tempo: number;             // segundos até concluir (ou gastos até agora)
  tentativas: number;
  comandos?: number;         // blocos ou comandos na solução
  modo?: "blocos" | "codigo";
  dicas: number;             // maior dica vista (0 a 3)
  codigo?: string;           // último programa (para continuar de onde parou)
  desenho?: string;          // imagem SVG do resultado (desenho livre do Gojo)
}

export interface ProgressoJogo {
  fases: Record<number, ResultadoFase>;
  aberturaVista?: boolean;
  finalVisto?: boolean;
  ultimaVisita?: number;     // Date.now()
}

export interface Estado {
  versao_formato: 1;
  primeiraVisitaFeita: boolean;
  opcoes: Opcoes;
  jogos: Record<string, ProgressoJogo>;
  finalGeralVisto?: boolean;
}

const CHAVE = "pseudo-jogos-v1";

export const OPCOES_PADRAO: Opcoes = {
  musica: 0.18, efeitos: 0.42, vozes: 0.8, musicaOn: true, efeitosOn: true, vozesOn: true,
  legendas: true, legendaTam: "M", velocidade: 1, blocosMaiores: false, fonteFacil: false,
  reduzirAnimacoes: typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  chamado: "companheiro",
};

function novo(): Estado {
  return { versao_formato: 1, primeiraVisitaFeita: false, opcoes: { ...OPCOES_PADRAO }, jogos: {} };
}

function ler(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return novo();
    const e = JSON.parse(bruto) as Estado;
    return { ...novo(), ...e, opcoes: { ...OPCOES_PADRAO, ...e.opcoes } };
  } catch {
    return novo();
  }
}

export const estado: Estado = ler();
const ouvintes = new Set<() => void>();

export function salvar(): void {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento: segue na memória */ }
  ouvintes.forEach((f) => f());
}
export function aoMudar(f: () => void): () => void { ouvintes.add(f); return () => ouvintes.delete(f); }

export function progresso(jogo: string): ProgressoJogo {
  return (estado.jogos[jogo] ??= { fases: {} });
}
export function resultado(jogo: string, fase: number): ResultadoFase {
  return (progresso(jogo).fases[fase] ??= { estrelas: 0, tempo: 0, tentativas: 0, dicas: 0 });
}
export function fasesConcluidas(jogo: string): number {
  return Object.values(progresso(jogo).fases).filter((f) => f.estrelas > 0).length;
}
export function estrelasDoJogo(jogo: string): number {
  return Object.values(progresso(jogo).fases).reduce((a, f) => a + (f.estrelas || 0), 0);
}
export function jogoCompleto(jogo: string, total = 8): boolean { return fasesConcluidas(jogo) >= total; }

/** Apaga o progresso (estrelas, fases e programas). As opções ficam. */
export function apagarProgresso(): void {
  const op = estado.opcoes;
  Object.assign(estado, novo(), { opcoes: op, primeiraVisitaFeita: true });
  salvar();
}

/** "companheiro" ou "companheira", conforme a escolha do aluno. */
export const chamado = () => estado.opcoes.chamado;
