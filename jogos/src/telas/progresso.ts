// progresso.ts — "Meu progresso" (opção B aprovada): uma linha por jogo, que abre com o detalhe de
// cada fase. Também leva o progresso para outro aparelho (arquivo) e apaga os dados (com confirmação).
import { persSVG } from "../arte/arte.js";
import { estado, salvar, progresso, fasesConcluidas, estrelasDoJogo, apagarProgresso } from "../nucleo/estado.js";
import { h, ic, botao, confirmar, aviso, salvarArquivo, abrirDialogo } from "../nucleo/ui.js";
import { gerarRelatorio } from "./relatorio.js";
import type { ItemEstacao } from "./estacao.js";

const tempo = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
const estrelinhas = (n: number) => h("span", { class: "estrelinhas", role: "img", "aria-label": `${n} de 3 estrelas` }, ...[0, 1, 2].map((i) => h("i", { class: i < n ? "on" : "" })));

export function telaProgresso(raiz: HTMLElement, jogos: ItemEstacao[], titulos: Record<string, string[]>, voltar: () => void, verFinal: (() => void) | null = null, nomes: Record<string, string> = {}) {
  const totalFases = jogos.reduce((a, j) => a + j.fases, 0);
  const somaEst = jogos.reduce((a, j) => a + estrelasDoJogo(j.id), 0);
  const somaFases = jogos.reduce((a, j) => a + fasesConcluidas(j.id), 0);
  const somaTempo = jogos.reduce((a, j) => a + Object.values(progresso(j.id).fases).reduce((b, f) => b + (f.tempo || 0), 0), 0);
  let aberto = jogos.find((j) => fasesConcluidas(j.id) > 0)?.id ?? jogos[0].id;

  const lista = h("div", { class: "lista-jogos" });
  const desenharLista = () => {
    lista.replaceChildren();
    jogos.forEach((j, idx) => {
      const p = progresso(j.id), feitas = fasesConcluidas(j.id), est = estrelasDoJogo(j.id);
      const liberado = j.pronto;
      const abre = aberto === j.id && j.pronto;
      const linha = h("section", { class: `linha-jogo ${abre ? "aberta" : ""} ${liberado ? "" : "trancada"}` },
        h("button", { type: "button", class: "linha-cabeca", "aria-expanded": String(abre), disabled: !j.pronto, onclick: () => { aberto = abre ? "" : j.id; desenharLista(); } },
          h("span", { class: "rostinho", html: persSVG(j.personagem, "normal", 52) }),
          h("b", {}, j.curto),
          h("span", { class: "barra", "aria-hidden": "true" }, h("i", { style: `width:${(feitas / j.fases) * 100}%` })),
          h("span", { class: "numeros" }, j.pronto ? `${feitas}/${j.fases} fases · ${est}/${j.fases * 3}` : "Em breve"),
          ic(abre ? "fechar" : "mais", 22)));
      if (abre) {
        const tab = h("table", { class: "tabela-fases" }, h("thead", {}, h("tr", {}, ...["Fase", "Estrelas", "Tempo", "Modo"].map((c) => h("th", { scope: "col" }, c)))));
        const tb = h("tbody");
        for (let i = 1; i <= j.fases; i++) {
          const r = p.fases[i];
          tb.append(h("tr", {}, h("td", {}, `${i}. ${titulos[j.id]?.[i - 1] ?? ""}`), h("td", {}, estrelinhas(r?.estrelas ?? 0)),
            h("td", {}, r?.estrelas ? tempo(r.tempo) : "—"), h("td", { class: r?.modo === "codigo" ? "codigo" : "" }, r?.estrelas ? (r.modo === "codigo" ? "código" : "blocos") : "—")));
        }
        tab.append(tb);
        linha.append(h("div", { class: "detalhe" }, tab));
      }
      lista.append(linha);
    });
  };
  desenharLista();

  // relatório em PDF: pede nome e turma (os dois opcionais) e gera no próprio aparelho
  const relatorio = () => {
    const nome = h("input", { type: "text", maxlength: 40, autocomplete: "off", value: (estado as any).relatorioNome ?? "" }) as HTMLInputElement;
    const turma = h("input", { type: "text", maxlength: 30, autocomplete: "off", value: (estado as any).relatorioTurma ?? "" }) as HTMLInputElement;
    const gerar = botao("Gerar PDF", "acao", async () => {
      (estado as any).relatorioNome = nome.value.trim(); (estado as any).relatorioTurma = turma.value.trim(); salvar();
      gerar.disabled = true; gerar.querySelector("span:not(.ic)")!.textContent = "Gerando...";
      try {
        const lista = jogos.filter((j) => j.pronto).map((j) => ({ id: j.id, nome: nomes[j.id] ?? j.curto, personagem: j.personagem, fases: j.fases }));
        const pdf = await gerarRelatorio(lista, titulos, nome.value.trim(), turma.value.trim());
        await salvarArquivo(`relatorio-pseudo-games${nome.value.trim() ? "-" + nome.value.trim().toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : ""}.pdf`, pdf);
        d.fechar();
      } catch { aviso("Não deu para gerar o PDF neste aparelho.", raiz); gerar.disabled = false; }
    }, "relatorio");
    const d = abrirDialogo(h("form", { class: "form-relatorio", onsubmit: (e: Event) => { e.preventDefault(); gerar.click(); } },
      h("h2", {}, "Relatório em PDF"),
      h("p", {}, "Nome e turma são opcionais. O relatório é feito aqui no aparelho."),
      h("label", {}, h("span", {}, "Nome"), nome),
      h("label", {}, h("span", {}, "Turma"), turma),
      h("div", { class: "pilha-botoes" }, gerar, botao("Cancelar", "sec", () => d.fechar(), "fechar"))), {});
    setTimeout(() => nome.focus(), 50);
  };

  const exportar = () => {
    const blob = new Blob([JSON.stringify(estado, null, 2)], { type: "application/json" });
    void salvarArquivo("pseudo-games-progresso.json", blob);
  };
  const importar = () => {
    const inp = h("input", { type: "file", accept: "application/json,.json" });
    inp.onchange = async () => {
      try {
        const dados = JSON.parse(await inp.files![0].text());
        if (dados?.versao_formato !== 1 || typeof dados.jogos !== "object") throw new Error();
        Object.assign(estado, dados); salvar();
        aviso("Progresso carregado!", raiz);
        telaProgresso(raiz, jogos, titulos, voltar, verFinal, nomes);
      } catch { aviso("Esse arquivo não é um progresso do PSEUDO games.", raiz); }
    };
    inp.click();
  };
  const apagar = async () => {
    if (await confirmar("Apagar seu progresso?", "Estrelas, fases e programas salvos neste aparelho serão apagados. As opções ficam.", "Sim, apagar")) {
      apagarProgresso();
      telaProgresso(raiz, jogos, titulos, voltar, verFinal, nomes);
    }
  };

  raiz.replaceChildren(h("div", { class: "tela-progresso" },
    h("header", { class: "progresso-topo" }, botao("Voltar", "sec", voltar, "voltar"),
      h("div", {}, h("h1", {}, "Meu progresso"), h("p", {}, `${somaEst} estrelas · ${somaFases} de ${totalFases} fases · ${tempo(somaTempo)}`))),
    h("div", { class: "progresso-corpo" }, lista,
      h("aside", { class: "painel-acoes" },
        h("h2", {}, "Relatório"),
        h("p", {}, "PDF com fases, estrelas, selos e o código de cada jogo."),
        botao("Baixar relatório (PDF)", "acao", relatorio, "relatorio"),
        h("hr"),
        verFinal ? h("h2", {}, "Créditos") : null,
        verFinal ? botao("Ver créditos", "acao", verFinal, "jogar") : null,
        verFinal ? h("hr") : null,
        h("h2", {}, "Levar para outro aparelho"),
        h("p", {}, "Salve um arquivo com o seu progresso e abra no outro aparelho."),
        botao("Salvar arquivo", "sec", exportar, "transferir"),
        botao("Abrir arquivo", "ter", importar, "sem_internet"),
        h("hr"),
        botao("Apagar meus dados", "ter", apagar, "apagar")))));
}
