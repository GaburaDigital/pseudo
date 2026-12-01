// ui.ts — pedacinhos de interface: criar elementos, botões com ícone (SVG, nada de emoji),
// janelas (diálogos) e a confirmação padrão Gabura.
import { iconeSVG } from "../arte/arte.js";
import { sons } from "./sons.js";

type Filho = Node | string | null | undefined | false;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, any> = {}, ...filhos: (Filho | Filho[])[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const f of filhos.flat()) if (f !== null && f !== undefined && f !== false) el.append(f);
  return el;
}

/** Ícone SVG do kit (traço 2 px). */
export function ic(nome: string, tam = 22): HTMLSpanElement {
  return h("span", { class: "ic", "aria-hidden": "true", html: iconeSVG(nome, tam) });
}

export type TipoBotao = "acao" | "sec" | "ter" | "perigo";
/** Botão em pílula: ação principal em Lima, secundária com contorno, terciária suave. */
export function botao(rotulo: string, tipo: TipoBotao, aoClicar: () => void, icone?: string, extra: Record<string, any> = {}): HTMLButtonElement {
  return h("button", { class: `bt ${tipo}`, type: "button", onclick: () => { sons.clique(); aoClicar(); }, ...extra }, icone ? ic(icone) : null, h("span", {}, rotulo));
}
/** Botão redondo só com ícone (sempre com nome acessível). */
export function botaoIcone(icone: string, rotulo: string, aoClicar: () => void, tipo: "sec" | "ter" | "acao" = "sec", extra: Record<string, any> = {}): HTMLButtonElement {
  return h("button", { class: `bti ${tipo}`, type: "button", "aria-label": rotulo, title: rotulo, onclick: () => { sons.clique(); aoClicar(); }, ...extra }, ic(icone));
}

// ------------------------------------------------------------
// Diálogos
// ------------------------------------------------------------
const pilha: HTMLElement[] = [];
export function abrirDialogo(conteudo: HTMLElement, o: { classe?: string; aoFechar?: () => void; fechavel?: boolean } = {}): { fechar: () => void; el: HTMLElement } {
  const anterior = document.activeElement as HTMLElement | null;
  const fundo = h("div", { class: `dialogo-fundo ${o.classe ?? ""}` });
  const caixa = h("div", { class: "dialogo", role: "dialog", "aria-modal": "true" }, conteudo);
  fundo.append(caixa);
  document.body.append(fundo);
  pilha.push(fundo);
  const fechar = () => {
    if (!fundo.isConnected) return;
    fundo.remove();
    pilha.splice(pilha.indexOf(fundo), 1);
    document.removeEventListener("keydown", tecla);
    o.aoFechar?.();
    anterior?.focus?.();
  };
  const tecla = (e: KeyboardEvent) => { if (e.key === "Escape" && o.fechavel !== false && pilha[pilha.length - 1] === fundo) fechar(); };
  document.addEventListener("keydown", tecla);
  if (o.fechavel !== false) fundo.addEventListener("click", (e) => { if (e.target === fundo) fechar(); });
  requestAnimationFrame(() => (caixa.querySelector("button, [tabindex], input") as HTMLElement | null)?.focus());
  return { fechar, el: caixa };
}

/** Confirmação padrão: pergunta, duas linhas do que se perde, "Sim, …" em Coral e Cancelar em Lima. */
export function confirmar(titulo: string, linhas: string, sim: string): Promise<boolean> {
  return new Promise((ok) => {
    let resp = false;
    const d = abrirDialogo(h("div", { class: "confirmacao" },
      h("h2", {}, titulo), h("p", {}, linhas),
      h("div", { class: "linha-botoes" },
        botao(sim, "perigo", () => { resp = true; d.fechar(); }, "apagar"),
        botao("Cancelar", "acao", () => d.fechar()))), { aoFechar: () => ok(resp) });
  });
}

/** Mensagem curta que some sozinha (ex.: "O Fred parou antes da semente"). */
export function aviso(texto: string, el: HTMLElement = document.body, ms = 3600) {
  const a = h("div", { class: "aviso", role: "status" }, texto);
  el.append(a);
  setTimeout(() => a.classList.add("saindo"), ms - 400);
  setTimeout(() => a.remove(), ms);
}

/** Entrega um arquivo para o aluno baixar. Dentro da prévia do Claude usa a permissão de downloads
 *  da página; no site (GitHub Pages) e offline, um link de download comum.
 *  Devolve false quando o formato não pode ser salvo aqui (ex.: WAV na prévia). */
export async function salvarArquivo(nome: string, dados: Blob): Promise<boolean> {
  const claude = (window as any).claude;
  if (claude?.use) {
    const dl = await Promise.race([claude.use("downloads"), new Promise((ok) => setTimeout(() => ok(null), 3000))]).catch(() => null) as any;
    if (dl) {
      try { await dl.save({ filename: nome, data: dados }); return true; }
      catch (e: any) { return e?.code === "declined" || e?.code === "rate_limited"; }
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(dados);
  a.download = nome;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
