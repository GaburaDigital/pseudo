// falas.ts — roteiro de falas (aprovado em 29/11/2026) e o tocador de legendas.
// Enquanto a dublagem não fica pronta, o jogo mostra só a legenda. Quando houver áudio em
// audio/falas/<id>.ogg, o tocador usa o arquivo (versão "companheira": <id>_a.ogg).
import { estado } from "./estado.js";

export interface Fala { id: string; quem: string; texto: string }

export const NOMES: Record<string, string> = { metalgabutron: "MetalgabuTRON", fred: "Fred", gojo: "Gojo", zuzu: "Zuzu", gabura: "Gabura", papi: "Papi" };
export const CORES_FALA: Record<string, string> = { metalgabutron: "#4fd6d0", fred: "#c9d0db", gojo: "#c9b6ff", zuzu: "#ffd23f", gabura: "#8fd651", papi: "#f08a2c" };

const F = (id: string, texto: string): Fala => ({ id, quem: id.split("_")[1], texto });

/** Falas por momento. Cada lista de dica/comemoração é sorteada (sem repetir a última). */
export const ROTEIRO = {
  estacao: {
    abertura: [F("estacao_metalgabutron_001", "Bip-bop! Bem-vindo à estação."), F("estacao_metalgabutron_002", "Escolha uma porta e vamos programar. Eu supervisiono. Do sofá.")],
    jogoConcluido: [F("estacao_metalgabutron_003", "Mais um módulo funcionando. A estação agradece. Eu também, mas não conta pra ninguém.")],
    moduloNovo: [F("estacao_metalgabutron_004", "Módulo novo liberado. Tenta não quebrar nada.")],
  },
  // cena final (todos os jogos concluídos): cada um entra e fala; o MetalgabuTRON fecha
  final: {
    cena: [
      F("final_metalgabutron_001", "Seis módulos funcionando. Estou... sem sarcasmo. Isso nunca aconteceu."),
      F("final_fred_001", "Semente é vida! E você também!"),
      F("final_gojo_001", "Miau, óbvio que a gente ia conseguir."),
      F("final_zuzu_001", "Torre, missão completa! Câmbio final!"),
      F("final_papi_001", "Au! Essa banda agora tem um integrante novo: você!"),
      F("final_metalgabutron_003", "Valeu, companheiro! Agora é com você: abre o editor e cria o seu jogo."),
      F("final_metalgabutron_002", "Bip-bop. Créditos rolando. Pode aplaudir."),
    ],
  },
  labirinto: {
    abertura: [
      F("labirinto_fred_001", "(guincho) Companheiro! Acordei com uma fome de leão. De hamster, mas de leão."),
      F("labirinto_fred_002", "Minha semente de girassol tá do outro lado desse labirinto de tubos."),
      F("labirinto_fred_003", "Eu só sei andar e virar. Monta o caminho pra mim? Semente é vida!"),
    ],
    dica: [F("labirinto_fred_010", "Psiu! Tive uma ideia. Olha o cartão!"), F("labirinto_fred_011", "Hmm... meu bigode tá sentindo um caminho. Lê a dica!"), F("labirinto_fred_012", "Ei, ei! Essa dica aqui é boa, rapidinho!")],
    comemora: [F("labirinto_fred_020", "(guincho feliz) Mais perto da semente!"), F("labirinto_fred_021", "Andei, virei, venci!"), F("labirinto_fred_022", "Isso! Meus tubos favoritos!"), F("labirinto_fred_023", "Semente é vida! Próxima!")],
    final: [F("labirinto_fred_030", "A SEMENTE! (mastigando) Você programou o hamster mais feliz do mundo."), F("labirinto_fred_031", "Mão na parede e o labirinto nem viu de onde veio. Valeu, companheiro!")],
    volta: [F("labirinto_fred_040", "Voltou! Eu guardei uma semente pra você. Mentira, comi.")],
  },
  abelha: {
    abertura: [
      F("abelha_zuzu_001", "Zzz-Zuzu na escuta! Piloto-chefe da colmeia, câmbio!"),
      F("abelha_zuzu_002", "As flores têm número. Com o \"para\", o contador vai de uma em uma sozinho."),
      F("abelha_zuzu_003", "Prepara o plano de voo, companheiro. Câmbio, desligo!"),
    ],
    dica: [F("abelha_zuzu_010", "Torre pra Zuzu: tem dica no cartão, câmbio!"), F("abelha_zuzu_011", "Zzz... alerta de rota! Confere o cartão."), F("abelha_zuzu_012", "Ajuste de voo! Dá uma olhadinha na dica.")],
    comemora: [F("abelha_zuzu_020", "Pouso perfeito! Néctar na conta, câmbio!"), F("abelha_zuzu_021", "Zzz-zuuum! Missão cumprida!"), F("abelha_zuzu_022", "O \"i\" contou certinho! Que voo!"), F("abelha_zuzu_023", "Colmeia em festa! Câmbio, desligo!")],
    final: [F("abelha_zuzu_030", "Mel pra adoçar o ano inteiro! Você é ás do \"para\"!"), F("abelha_zuzu_031", "Zuzu pra torre: temos um novo piloto na colmeia. Câmbio final!")],
  },
  arena: {
    abertura: [
      F("arena_metalgabutron_001", "Bip-bop. Bem-vindo à Arena. Aqui os robôs lutam e eu comento."),
      F("arena_metalgabutron_002", "Seu robô roda sozinho, num laço sem fim: escanear, mirar, atirar."),
      F("arena_metalgabutron_003", "Ninguém se machuca. No máximo, o orgulho de algum robô."),
    ],
    dica: [F("arena_metalgabutron_010", "Seu robô está confuso. Eu também estaria. Olha o cartão."), F("arena_metalgabutron_011", "Dica: escanear antes de atirar. Revolucionário, eu sei."), F("arena_metalgabutron_012", "Bip. Mandei uma dica. De nada.")],
    comemora: [F("arena_metalgabutron_020", "Vitória! Vou atualizar minhas estatísticas de espanto."), F("arena_metalgabutron_021", "Bip-bop! Esse robô tem futuro. O programador também."), F("arena_metalgabutron_022", "Nocaute técnico. Literalmente técnico."), F("arena_metalgabutron_023", "Ganhou. Vou fingir que já esperava.")],
    final: [F("arena_metalgabutron_030", "Você derrotou o Mk II. Ele está chorando óleo."), F("arena_metalgabutron_031", "Modo Duelo liberado. Chama os colegas: que vença o melhor código.")],
  },
  banda: {
    abertura: [
      F("banda_papi_001", "Au! E aí, companheiro! Montei uma banda e só falta quem escreva as músicas."),
      F("banda_papi_002", "Refrão que se repete vira função: dá um nome e chama quantas vezes quiser."),
      F("banda_papi_003", "Bora fazer barulho? Um, dois, três, au!"),
    ],
    dica: [F("banda_papi_010", "Ih, desafinou? Tem dica no cartão!"), F("banda_papi_011", "Calma, todo rock começa com uma nota. Olha a dica."), F("banda_papi_012", "Meu ouvido biônico pegou uma nota torta. Lê o cartão!")],
    comemora: [F("banda_papi_020", "Isso é música pros meus ouvidos... pros dois!"), F("banda_papi_021", "Que groove! Meu rabo até abanou!"), F("banda_papi_022", "Afinadinho! Próxima faixa!"), F("banda_papi_023", "A banda inteira te aplaude, companheiro!")],
    final: [F("banda_papi_030", "O show é seu! Funções, eventos e um público em delírio."), F("banda_papi_031", "Leva esse código pro editor. Vai que vira hit!")],
  },
  novelo: {
    abertura: [
      F("novelo_gojo_001", "Miau. Eu sou um artista. O novelo é meu pincel."),
      F("novelo_gojo_002", "Mas pensar no caminho cansa. Você manda, eu só desfilo."),
      F("novelo_gojo_003", "Ângulos, distâncias, detalhes. Faz bonito que eu levo a fama."),
    ],
    dica: [F("novelo_gojo_010", "Dica de gato: menos pressa, mais ângulo. Olha o cartão."), F("novelo_gojo_011", "(boceja) Lê a dica enquanto eu tiro um cochilo."), F("novelo_gojo_012", "Hmm. Até um artista olha a referência. Ali, no cartão.")],
    comemora: [F("novelo_gojo_020", "Miau, óbvio. Ficou perfeito."), F("novelo_gojo_021", "Obra-prima. Pode emoldurar."), F("novelo_gojo_022", "Viu? Arte é só um laço bem feito."), F("novelo_gojo_023", "(ronrona) Eu sabia. Eu sempre sei.")],
    final: [F("novelo_gojo_030", "Finalmente alguém reconhece meu talento. E o seu também, vai."), F("novelo_gojo_031", "Você programa, eu ronrono. Melhor dupla do museu.")],
  },
  nave: {
    abertura: [
      F("nave_metalgabutron_001", "Bip-bop. Perdi umas peças no espaço. Não foi descuido. Foi... um teste."),
      F("nave_metalgabutron_002", "Esta nave só entende coordenadas: x anda pro lado, y anda pra cima."),
      F("nave_metalgabutron_003", "Programa a rota, companheiro. Eu fico aqui torcendo. Sarcasticamente."),
    ],
    dica: [F("nave_metalgabutron_010", "Bip. Dica grátis no cartão. Aproveita que a próxima eu cobro."), F("nave_metalgabutron_011", "Processando sua dúvida... pronto. Olha o cartão."), F("nave_metalgabutron_012", "Até eu precisei de manual uma vez. Uma. Lê a dica.")],
    comemora: [F("nave_metalgabutron_020", "Bip-bop! Peça recuperada. Quase me emocionei."), F("nave_metalgabutron_021", "Rota perfeita. Vou fingir que eu ajudei."), F("nave_metalgabutron_022", "Coordenadas certinhas. Estou... impressionado. Anota aí."), F("nave_metalgabutron_023", "Nenhum asteroide arranhado. Milagre registrado.")],
    final: [F("nave_metalgabutron_030", "Todas as peças de volta. Sou um robô inteiro de novo. Quase."), F("nave_metalgabutron_031", "Você domina o plano cartesiano. Eu domino o sarcasmo. Time perfeito.")],
  },
} as const;

const ultimo = new Map<string, string>();
/** Sorteia uma fala da lista sem repetir a última sorteada dessa mesma lista. */
export function sortear(lista: readonly Fala[]): Fala {
  const chave = lista.map((f) => f.id).join(",");
  const opcoes = lista.length > 1 ? lista.filter((f) => f.id !== ultimo.get(chave)) : lista;
  const f = opcoes[Math.floor(Math.random() * opcoes.length)];
  ultimo.set(chave, f.id);
  return f;
}

/** Texto já com "companheira" quando o aluno escolheu assim. */
export function textoDe(f: Fala): string {
  return estado.opcoes.chamado === "companheira" ? f.texto.replace(/companheiro/g, "companheira").replace(/Companheiro/g, "Companheira") : f.texto;
}

// ------------------------------------------------------------
// Tocador de legendas
// ------------------------------------------------------------
let caixa: HTMLDivElement | null = null;
let fila: { f: Fala; fim: () => void }[] = [];
let atual: { f: Fala; fim: () => void; timer: number; audio?: HTMLAudioElement } | null = null;

function garantirCaixa(): HTMLDivElement {
  if (caixa && document.body.contains(caixa)) return caixa;
  caixa = document.createElement("div");
  caixa.className = "legenda";
  caixa.setAttribute("role", "status");
  caixa.setAttribute("aria-live", "polite");
  caixa.hidden = true;
  caixa.addEventListener("click", () => avancar());
  document.body.appendChild(caixa);
  return caixa;
}

function mostrar(f: Fala) {
  const c = garantirCaixa();
  const txt = textoDe(f);
  c.dataset.tam = estado.opcoes.legendaTam;
  c.hidden = !estado.opcoes.legendas;
  c.innerHTML = `<b style="color:${CORES_FALA[f.quem] ?? "#fff"}">${NOMES[f.quem] ?? f.quem}</b><span></span>`;
  c.querySelector("span")!.textContent = txt;
}

function tocarProxima() {
  const prox = fila.shift();
  if (!prox) { atual = null; if (caixa) caixa.hidden = true; return; }
  mostrar(prox.f);
  // duração da legenda: ~65 ms por letra, mínimo 2,2 s (sem áudio ainda)
  const dur = Math.max(2200, textoDe(prox.f).length * 65);
  atual = { ...prox, timer: window.setTimeout(() => avancar(), dur) };
}

/** Pula para a próxima fala (toque na legenda ou botão Pular). */
export function avancar() {
  if (!atual) return;
  clearTimeout(atual.timer);
  atual.audio?.pause();
  const fim = atual.fim;
  atual = null;
  fim();
  tocarProxima();
}

/** Fala uma sequência. A Promise termina quando a última fala acaba (ou é pulada). */
export function falar(falas: readonly Fala[]): Promise<void> {
  return new Promise((ok) => {
    falas.forEach((f, i) => fila.push({ f, fim: i === falas.length - 1 ? ok : () => {} }));
    if (!falas.length) ok();
    if (!atual) tocarProxima();
  });
}

/** Para tudo (ao sair de uma tela). */
export function calar() {
  fila.forEach((x) => x.fim());
  fila = [];
  if (atual) { clearTimeout(atual.timer); atual.audio?.pause(); const fim = atual.fim; atual = null; fim(); }
  if (caixa) caixa.hidden = true;
}

export const falando = () => !!atual;
