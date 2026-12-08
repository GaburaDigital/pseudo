// opcoes.ts — Opções em abas com ícones grandes (opção B aprovada): Som, Legendas, Programar, Leitura.
import { estado, salvar, type Opcoes } from "../nucleo/estado.js";
import { h, ic, botao, abrirDialogo } from "../nucleo/ui.js";
import { sons } from "../nucleo/sons.js";
import { falar, ROTEIRO } from "../nucleo/falas.js";
import { aplicarAparencia } from "./aparencia.js";
import { leveAtivo, definirLeve } from "../../../editor/leve.js";

type Aba = "som" | "legendas" | "programar" | "leitura";

function chave(rotulo: string, k: keyof Opcoes): HTMLElement {
  const inp = h("input", { type: "checkbox", role: "switch", checked: !!estado.opcoes[k], onchange: (e: Event) => { (estado.opcoes as any)[k] = (e.target as HTMLInputElement).checked; salvar(); aplicarAparencia(); } });
  return h("label", { class: "chave" }, h("span", {}, rotulo), inp, h("i", { "aria-hidden": "true" }));
}
function volume(rotulo: string, icone: string, k: "musica" | "efeitos" | "vozes", on: "musicaOn" | "efeitosOn" | "vozesOn", ouvir: () => void): HTMLElement {
  const pct = h("span", { class: "pct" }, `${Math.round(estado.opcoes[k] * 100)}%`);
  return h("div", { class: "cartao-opcao" },
    h("div", { class: "linha" }, ic(icone, 26), h("b", {}, rotulo), chave(`${rotulo} ligado`, on)),
    h("div", { class: "linha" },
      h("input", { type: "range", min: "0", max: "1", step: "0.05", value: String(estado.opcoes[k]), "aria-label": `Volume: ${rotulo}`,
        oninput: (e: Event) => { estado.opcoes[k] = Number((e.target as HTMLInputElement).value); pct.textContent = `${Math.round(estado.opcoes[k] * 100)}%`; salvar(); } }),
      pct, botao("Ouvir", "ter", ouvir)));
}
function escolha<T extends string>(rotulo: string, opcoes: [T, string][], atual: T, mudar: (v: T) => void): HTMLElement {
  const g = h("div", { class: "segmento", role: "radiogroup", "aria-label": rotulo });
  const pintar = (v: T) => g.querySelectorAll("button").forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); });
  for (const [v, nome] of opcoes) g.append(h("button", { type: "button", role: "radio", "data-v": v, onclick: () => { mudar(v); pintar(v); salvar(); aplicarAparencia(); } }, h("span", {}, nome)));
  pintar(atual);
  return h("div", { class: "cartao-opcao" }, h("b", {}, rotulo), g);
}

/** Modo super otimizado: guardado no aparelho e igual no editor e no apps. */
function cartaoLeve(): HTMLElement {
  const inp = h("input", { type: "checkbox", role: "switch", checked: leveAtivo(), onchange: (e: Event) => definirLeve((e.target as HTMLInputElement).checked) });
  return h("div", { class: "cartao-opcao" },
    h("label", { class: "chave" }, h("span", {}, "Modo super otimizado"), inp, h("i", { "aria-hidden": "true" })),
    h("p", { class: "nota" }, "Para celulares mais fracos ou que travam: sem música, sem animações e sem sombras. Os efeitos sonoros continuam."));
}

function conteudo(aba: Aba): HTMLElement {
  const o = estado.opcoes;
  if (aba === "som") return h("div", { class: "aba-conteudo" },
    ...(leveAtivo() ? [h("p", { class: "nota" }, "A música está desligada pelo modo super otimizado (aba Leitura).")] : []),
    volume("Música", "musica", "musica", "musicaOn", () => sons.fanfarra()),
    volume("Efeitos", "efeitos", "efeitos", "efeitosOn", () => sons.vitoria(3)),
    volume("Vozes", "vozes", "vozes", "vozesOn", () => void falar([ROTEIRO.estacao.abertura[0]])),
    h("p", { class: "nota" }, "As vozes chegam depois. Por enquanto, as falas aparecem como legenda."));
  if (aba === "legendas") return h("div", { class: "aba-conteudo" },
    h("div", { class: "cartao-opcao" }, chave("Mostrar legendas", "legendas")),
    escolha("Tamanho da legenda", [["P", "P"], ["M", "M"], ["G", "G"]], o.legendaTam, (v) => (o.legendaTam = v)));
  if (aba === "programar") {
    const vel = h("span", { class: "pct" }, `${o.velocidade}x`);
    return h("div", { class: "aba-conteudo" },
      h("div", { class: "cartao-opcao" }, h("div", { class: "linha" }, ic("velocidade", 26), h("b", {}, "Velocidade")),
        h("div", { class: "linha" }, h("input", { type: "range", min: "0.5", max: "3", step: "0.25", value: String(o.velocidade), "aria-label": "Velocidade",
          oninput: (e: Event) => { o.velocidade = Number((e.target as HTMLInputElement).value); vel.textContent = `${o.velocidade}x`; salvar(); } }), vel)),
      h("div", { class: "cartao-opcao" }, chave("Blocos maiores", "blocosMaiores")));
  }
  return h("div", { class: "aba-conteudo" },
    h("div", { class: "cartao-opcao" }, chave("Fonte de leitura fácil", "fonteFacil")),
    h("div", { class: "cartao-opcao" }, chave("Reduzir animações", "reduzirAnimacoes")),
    cartaoLeve(),
    escolha("Como prefere ser chamado?", [["companheiro", "Companheiro"], ["companheira", "Companheira"]], o.chamado, (v) => (o.chamado = v)));
}

export function abrirOpcoes() {
  let aba: Aba = "som";
  const abas: [Aba, string, string][] = [["som", "Som", "som"], ["legendas", "Legendas", "legendas"], ["programar", "Programar", "blocos"], ["leitura", "Leitura", "leitura"]];
  const area = h("div", {});
  const barra = h("div", { class: "abas", role: "tablist" });
  const pintar = () => {
    barra.querySelectorAll("button").forEach((b) => { const on = b.dataset.aba === aba; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
    area.replaceChildren(conteudo(aba));
  };
  for (const [id, nome, icone] of abas) barra.append(h("button", { type: "button", role: "tab", "data-aba": id, onclick: () => { aba = id; pintar(); } }, ic(icone, 26), h("span", {}, nome)));
  const d = abrirDialogo(h("div", { class: "opcoes" },
    h("div", { class: "dialogo-topo" }, botao("Voltar", "sec", () => d.fechar(), "voltar"), h("h2", {}, "Opções")),
    barra, area), { classe: "folha" });
  pintar();
}
