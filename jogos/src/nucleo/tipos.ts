// tipos.ts — o "contrato" que cada jogo cumpre. A tela de fase (fase.ts) cuida de blocos, código,
// botões, estrelas e dicas; o jogo só descreve as fases, os comandos e desenha o palco.
import type { Extension } from "../../../src/index.js";

export interface FaseDef<M = unknown> {
  numero: number;
  titulo: string;
  /** Uma frase curta, mostrada em cima do palco. */
  objetivo: string;
  /** Blocos da caixa: trechos de código (pt). Strings "--Rótulo" viram títulos de grupo. */
  blocos: string[];
  /** Limite de blocos/comandos para a 2ª estrela. */
  limite: number;
  /** Dicas 1 (leve) e 2 (mais direta). Só aparecem quando o aluno pede; nunca mostram a resposta. */
  dicas: [string, string];
  /** Solução de referência (pt), usada só nos testes. */
  solucao: string;
  /** Código inicial (padrão: o bloco "quando início" vazio). */
  inicial?: string;
  /** Jogos 5 e 6: como a fase deixa usar blocos/código. */
  modo?: "livre" | "blocos" | "blocos_com_codigo" | "lacunas" | "codigo";
  /** Dados próprios do jogo (mapa, alvos...). */
  dados: M;
}

/** O que a tela de fase oferece aos comandos do jogo. */
export interface Controle {
  /** Executa um comando que anima: acende o bloco/linha, espera o passo a passo, roda `acao` e espera a animação. */
  comando(node: { from: number; to: number } | undefined, acao: () => number | "falhou"): Promise<void>;
  /** Lê um sensor: acende o bloco/linha e devolve o valor depois de uma pausa curta. */
  sensor<T>(node: { from: number; to: number } | undefined, valor: T): unknown;
  /** Velocidade atual (multiplica a rapidez das animações). */
  velocidade(): number;
  /** Dispara um evento no programa do aluno (ex.: tecla do show da Banda). */
  emitir?(evento: string, valor?: unknown): void;
  /** true enquanto o modo passo a passo espera o próximo clique (o mundo da Arena para). */
  emEspera?(): boolean;
  /** O programa atual do aluno (para salvar o robô no Duelo). */
  codigo?(): string;
}

export interface Palco {
  /** Volta ao estado inicial da fase (antes de rodar). */
  reiniciar(semente?: number): void;
  /** Chamado a cada quadro com o tempo em segundos, para animar. */
  quadro(dt: number): void;
  /** A fase foi vencida? */
  venceu(): boolean;
  /** Mensagem quando o programa termina sem vencer (ex.: "O Fred parou antes da semente."). */
  quaseLa(): string;
  /** true = o programa continua vivo depois do "quando iniciar", esperando eventos (ex.: teclas do show). */
  aoVivo?: boolean;
  /** Quantos comandos o programa pode dar antes de parar (padrão 500). */
  limiteComandos?: number;
  /** O programa parou (vitória, erro ou botão Parar). */
  aoParar?(): void;
  /** Programa ao vivo: o "quando iniciar" terminou (o mundo continua). */
  aoTerminar?(): void;
  /** Recebe o controle da tela (para o palco disparar eventos, como as teclas na tela). */
  ligar?(c: Controle): void;
  /** true = só confere a vitória quando o programa termina (ex.: desenho livre). */
  soNoFim?: boolean;
  /** Recebe o código que vai rodar (ex.: para conferir se tem laço dentro de laço). */
  aoRodar?(codigo: string): void;
  /** Imagem (SVG) do resultado, guardada no progresso (ex.: desenho livre do Gojo). */
  exportar?(): string;
  /** Por que o último comando falhou (ex.: "A nave saiu do mapa."), para mostrar ao aluno. */
  motivoFalha?(): string | null;
  /** Reação do personagem do palco (normal, feliz, tonto, ideia, comemorando). */
  reagir(ex: string): void;
  destruir(): void;
}

export interface JogoDef<M = unknown> {
  id: string;
  nome: string;
  /** Personagem principal (id do desenho e das falas). */
  personagem: string;
  /** Nome curto na estação (ex.: "Labirinto"). */
  curto: string;
  fases: FaseDef<M>[];
  /** Fase extra fora da contagem (ex.: Duelo da Arena), aberta em #/<jogo>/<fases+1>. */
  extra?: FaseDef<M>;
  /** Comandos do jogo para o motor PSEUDO. */
  extensoes(c: Controle, palco: () => Palco): Extension[];
  /** Cria o palco dentro do elemento. */
  criarPalco(el: HTMLElement, fase: FaseDef<M>): Palco;
}
