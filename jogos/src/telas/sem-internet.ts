// sem-internet.ts — "Salvar para jogar sem internet": guarda só os PSEUDO games no aparelho.
// (O botão Instalar da página principal guarda o site inteiro.) Só funciona no site publicado:
// aberto como arquivo ou numa prévia, o painel explica onde fazer.
// @ts-ignore — módulo JavaScript compartilhado com o site
import { criarOffline, formatarMB } from "../../../site/offline.js";
import { h, ic, botao, abrirDialogo } from "../nucleo/ui.js";

const offline = criarOffline("../");

export async function abrirSemInternet() {
  const corpo = h("div", { class: "sem-internet" });
  const d = abrirDialogo(corpo);
  const titulo = h("div", { class: "dialogo-topo" }, ic("sem_internet", 30), h("h2", {}, "Salvar para jogar sem internet"));
  const montar = async () => {
    const e = await offline.estado("jogos");
    if (!e.suportado) {
      corpo.replaceChildren(titulo,
        h("p", {}, "Isso funciona no site do PSEUDO: gaburadigital.github.io/pseudo/jogos."),
        h("p", { class: "nota" }, "Abra por lá, toque neste botão e os jogos ficam guardados neste aparelho."),
        h("div", { class: "linha-botoes" }, botao("Fechar", "acao", () => d.fechar())));
      return;
    }
    const tam = await offline.tamanho("jogos");
    const status = h("p", { class: "nota", role: "status" });
    const barra = h("progress", { max: "1", value: "0", hidden: true });
    const salvarAgora = async () => {
      bt.disabled = true; barra.hidden = false; status.textContent = "Baixando...";
      try {
        await offline.salvar("jogos", (f: number) => { barra.value = f; status.textContent = `Baixando... ${Math.round(f * 100)}%`; });
        void montar();
      } catch {
        status.textContent = "Não deu para baixar agora. Confira a internet e tente de novo.";
        bt.disabled = false; barra.hidden = true;
      }
    };
    const bt = botao(e.salvo ? "Atualizar agora" : "Salvar os jogos", "acao", () => void salvarAgora(), e.salvo ? "atualizar" : "sem_internet");
    if (e.salvo) {
      const quando = e.info?.data ? new Date(e.info.data).toLocaleDateString("pt-BR") : "";
      status.textContent = `Pronto: os jogos funcionam sem internet neste aparelho${quando ? ` (salvos em ${quando})` : ""}.`;
    }
    corpo.replaceChildren(titulo,
      h("p", {}, "Guarda só os PSEUDO games neste aparelho."),
      h("p", {}, "O progresso continua aqui, mesmo sem internet."),
      status, barra,
      h("div", { class: "linha-botoes" }, bt, botao(e.salvo ? "Fechar" : "Agora não", "ter", () => d.fechar())),
      tam ? h("p", { class: "nota" }, `cerca de ${formatarMB(tam)}`) : "");
  };
  await montar();
}
