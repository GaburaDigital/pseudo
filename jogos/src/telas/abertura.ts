// abertura.ts — primeira visita (opção B aprovada): o logo animado original, o MetalgabuTRON recebe
// e, depois, a pergunta "Como prefere ser chamado?".
import { MARCA, persSVG } from "../arte/arte.js";
import { estado, salvar } from "../nucleo/estado.js";
import { falar, calar, textoDe, ROTEIRO } from "../nucleo/falas.js";
import { h, botao, abrirDialogo } from "../nucleo/ui.js";

export function telaAbertura(raiz: HTMLElement, pronto: () => void) {
  const [f1, f2] = ROTEIRO.estacao.abertura;
  const balao = h("div", { class: "balao", hidden: true }, h("p", {}, textoDe(f1)), h("p", {}, textoDe(f2)));
  const robo = h("div", { class: "abertura-robo", hidden: true, html: persSVG("metalgabutron", "feliz", 240) });
  let foi = false;
  const comecar = () => {
    if (foi) return;
    foi = true;
    calar();
    perguntar(() => { estado.primeiraVisitaFeita = true; salvar(); pronto(); });
  };
  const btComecar = botao("Começar", "acao", comecar, "jogar", { class: "bt acao grande", hidden: true });
  const pular = botao("Pular", "ter", () => { mostrarTudo(); comecar(); }, undefined, { class: "bt ter bt-pular" });
  const mostrarTudo = () => { robo.hidden = false; balao.hidden = false; btComecar.hidden = false; };
  raiz.replaceChildren(h("div", { class: "tela-abertura", style: `background-image:url("${MARCA.astros}")` },
    pular,
    h("div", { class: "abertura-logo" }, h("img", { src: MARCA.introAnim, alt: "Gabura", width: "180", height: "180" }), h("h1", {}, "PSEUDO games")),
    h("div", { class: "abertura-cena" }, robo, balao), btComecar));
  // a intro do símbolo dura 4,3 s; depois o robô chega e fala
  setTimeout(() => {
    if (foi) return;
    mostrarTudo();
    void falar(ROTEIRO.estacao.abertura);
  }, 4300);
}

function perguntar(fim: () => void) {
  const escolher = (v: "companheiro" | "companheira") => { estado.opcoes.chamado = v; salvar(); d.fechar(); };
  const d = abrirDialogo(h("div", { class: "pergunta" },
    h("h2", {}, "Como prefere ser chamado?"),
    h("p", {}, "Dá para trocar depois nas Opções."),
    h("div", { class: "linha-botoes" },
      botao("Companheiro", "acao", () => escolher("companheiro")),
      botao("Companheira", "acao", () => escolher("companheira")))), { fechavel: false, aoFechar: fim });
}
