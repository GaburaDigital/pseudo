// Desenha e roda um app do PSEUDO apps.
//
//   desenharTela(...)  -> só desenha (montador), sem programa
//   new AppRunner(...) -> roda o app: telas, programa de cada tela, eventos
//
// O mesmo arquivo vai dentro do HTML exportado.

import PseudoAPI, { PObjeto, metodo, PTable, toJS, type Extension, type Lang, type Value, type VM } from "../src/index.js";
import { tostr } from "../src/values.js";
import { corCSS, Synth, noteToMidi } from "../editor/libs.js";
import { densidade, pularQuadro } from "../editor/leve.js";
import { montar5b, montarInvisivel5b } from "./executar5b.js";
import { TIPO, TIPOS, EVENTOS_APP, ICONES, type PropDef, type TipoDef, type N3 } from "./componentes.js";
import type { Componente, Projeto, TelaApp } from "./modelo.js";

// ------------------------------------------------------------
// Estilos do app (os mesmos no montador e no HTML exportado)
// ------------------------------------------------------------
export const APP_CSS = `
.pza-tela { box-sizing: border-box; display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden auto; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1b1e29; background-size: cover; background-position: center; position: relative; -webkit-tap-highlight-color: transparent; }
.pza-tela *, .pza-tela *::before, .pza-tela *::after { box-sizing: border-box; }
.pza-org { display: flex; min-width: 0; min-height: 0; }
.pza-grade { display: grid; }
.pza-btn { border: 0; cursor: pointer; padding: 10px 18px; min-height: 44px; font: inherit; line-height: 1.2; display: inline-flex; align-items: center; justify-content: center; gap: 8px; background-size: cover; background-position: center; touch-action: manipulation; user-select: none; }
.pza-btn:active { filter: brightness(.9); transform: translateY(1px); }
.pza-btn svg { width: 1.25em; height: 1.25em; flex: none; }
.pza-btn.contorno { background: transparent !important; border: 2px solid currentColor; }
.pza-btn.texto { background: transparent !important; }
.pza-btn.elevado { box-shadow: 0 4px 0 rgba(0,0,0,.25), 0 6px 14px rgba(0,0,0,.18); }
.pza-btn.elevado:active { box-shadow: 0 1px 0 rgba(0,0,0,.25); transform: translateY(3px); }
.pza-btn.so-icone { padding: 10px; aspect-ratio: 1; }
.pza-btn:disabled { opacity: .5; cursor: default; }
.pza-rot { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.35; }
.pza-cx { border: 1.5px solid #c9cdd9; border-radius: 10px; padding: 10px 12px; font: inherit; min-height: 44px; background: #fff; color: #1b1e29; width: 100%; resize: vertical; }
.pza-cx:focus { outline: 2px solid #4c5bd4; outline-offset: 1px; border-color: transparent; }
.pza-int { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; user-select: none; }
.pza-int input { width: 22px; height: 22px; accent-color: #4c5bd4; margin: 0; }
.pza-int .pza-chave { appearance: none; -webkit-appearance: none; width: 46px; height: 28px; border-radius: 14px; background: #c9cdd9; position: relative; transition: background .15s; cursor: pointer; }
.pza-int .pza-chave::after { content: ""; position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; transition: left .15s; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
.pza-int .pza-chave:checked { background: var(--pza-on, #4c5bd4); }
.pza-int input { accent-color: var(--pza-on, #4c5bd4); }
.pza-int.lado-esq { flex-direction: row-reverse; justify-content: flex-end; }
.pza-int.botao input { position: absolute; opacity: 0; pointer-events: none; }
.pza-int.botao { padding: 8px 16px; border-radius: 999px; border: 2px solid var(--pza-on, #4c5bd4); color: var(--pza-on, #4c5bd4); font-weight: 600; justify-content: center; position: relative; }
.pza-int.botao.on { background: var(--pza-on, #4c5bd4); color: #fff; }
.pza-int .pza-chave:checked::after { left: 21px; }
.pza-desl { width: 100%; min-height: 44px; accent-color: var(--pza-cor, #4c5bd4); }
.pza-desl.vertical { writing-mode: vertical-lr; direction: rtl; width: 44px; min-height: 0; height: 160px; }
.pza-lista { display: flex; flex-direction: column; border: 1.5px solid #e3e5ee; border-radius: 12px; overflow: hidden auto; background: #fff; }
.pza-lista input { border: 0; border-bottom: 1.5px solid #e3e5ee; padding: 10px 12px; font: inherit; min-height: 44px; }
.pza-lista button { all: unset; box-sizing: border-box; padding: 12px 14px; min-height: 44px; border-bottom: 1px solid #eef0f5; cursor: pointer; overflow-wrap: anywhere; }
.pza-lista button:last-child { border-bottom: 0; }
.pza-lista button[aria-selected="true"] { background: #e8eafd; font-weight: 600; }
.pza-img { display: block; object-fit: contain; max-width: 100%; }
.pza-img-vazia { display: flex; align-items: center; justify-content: center; background: #eef0f5; color: #8a90a6; border-radius: 8px; font-size: 13px; text-align: center; padding: 6px; }
.pza-canvas { display: block; touch-action: none; border-radius: 6px; max-width: 100%; }
.pza-oculto { display: none !important; }
.pza-toast, .pza-modal, .pza-erro { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.pza-toast { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); background: #1b1e29; color: #fff; padding: 10px 16px; border-radius: 10px; font-size: 15px; max-width: 86%; text-align: center; z-index: 10; pointer-events: none; animation: pza-in .2s; }
.pza-modal-fundo { position: absolute; inset: 0; background: rgba(10,12,20,.45); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 11; }
.pza-modal { background: #fff; color: #1b1e29; border-radius: 16px; padding: 18px; width: min(340px, 100%); display: flex; flex-direction: column; gap: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.25); font-size: 16px; }
.pza-modal p { margin: 0; white-space: pre-wrap; }
.pza-modal .pza-acoes { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
.pza-modal .pza-btn { border-radius: 10px; background: #4c5bd4; color: #fff; }
.pza-modal .pza-btn.sec { background: #eef0f5; color: #1b1e29; }
.pza-erro { position: absolute; left: 8px; right: 8px; bottom: 8px; background: #fff4f2; color: #8a1c0b; border: 1.5px solid #f3b4a8; border-radius: 12px; padding: 10px 12px; font-size: 13px; z-index: 12; max-height: 45%; overflow: auto; }
.pza-erro b { display: block; margin-bottom: 4px; }
@keyframes pza-in { from { opacity: 0; transform: translate(-50%, 8px); } }
.pza-caixa-midia { position: relative; overflow: hidden; background: #10131c; min-height: 120px; display: flex; align-items: center; justify-content: center; }
.pza-caixa-midia video { width: 100%; height: 100%; object-fit: cover; display: block; background: #000; }
.pza-video video { object-fit: contain; }
.pza-mapa { background: #e8eaf0; }
.pza-mapa .leaflet-container { font: 12px system-ui, sans-serif; }
.pza-reservado { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #9aa0b5; font: 13px system-ui, sans-serif; text-align: center; padding: 12px; }
.pza-reservado svg { width: 40px; height: 40px; }
.pza-aviso-comp { position: absolute; inset: auto 8px 8px 8px; background: #fff4f2; color: #8a1c0b; border-radius: 10px; padding: 8px 10px; font: 13px system-ui, sans-serif; z-index: 500; }
/* montador: componentes selecionáveis */
.pza-desenho .pza-c { position: relative; }
.pza-desenho .pza-c > * { pointer-events: none; }
.pza-desenho .pza-tela.pza-c > *, .pza-desenho .pza-org.pza-c > *, .pza-desenho .pza-grade.pza-c > * { pointer-events: auto; }
.pza-desenho .pza-c { cursor: pointer; }
.pza-desenho .pza-org.pza-c, .pza-desenho .pza-grade.pza-c { outline: 1px dashed #b9bfd3; outline-offset: -1px; min-height: 44px; }
.pza-desenho .pza-org.pza-c:empty::after, .pza-desenho .pza-grade.pza-c:empty::after { content: attr(data-vazio); color: #8a90a6; font-size: 12px; padding: 12px; margin: auto; }
.pza-desenho .pza-tela:empty::after { content: attr(data-vazio); color: #8a90a6; font-size: 14px; margin: auto; padding: 24px; text-align: center; }
.pza-desenho .pza-canvas { outline: 1px dashed #b9bfd3; outline-offset: -1px; }
.pza-desenho .pza-sel { outline: 2.5px solid #4c5bd4 !important; outline-offset: 1px; }
.pza-desenho .pza-alvo-antes { box-shadow: 0 -3px 0 #4c5bd4; }
.pza-desenho .pza-alvo-depois { box-shadow: 0 3px 0 #4c5bd4; }
.pza-desenho .pza-alvo-dentro { outline: 2.5px dashed #4c5bd4 !important; }
`;

let cssPosto = false;
export { Carregadores } from "./executar5b.js";
export function porCSS(doc: Document = document) {
  if (cssPosto) return;
  const st = doc.createElement("style");
  st.textContent = APP_CSS;
  doc.head.appendChild(st);
  cssPosto = true;
}

// ------------------------------------------------------------
// Conversão de valores (programa <-> propriedade)
// ------------------------------------------------------------
function opcaoCanonica(d: PropDef, v: string): string | undefined {
  const k = v.trim().toLowerCase();
  for (const [val, names] of d.opcoes ?? []) if (val === k || names.pt === k || names.en === k || names.es === k) return val;
  return undefined;
}

export function paraPropriedade(d: PropDef, v: Value, lang: Lang): any {
  switch (d.tipo) {
    case "texto": case "textoLongo": case "imagem": case "som":
      return v === undefined ? "" : tostr(v);
    case "numero": {
      const n = typeof v === "number" ? v : Number(v);
      if (!Number.isFinite(n)) throw new Error(`${d.names[lang]} precisa de um número.`);
      return n;
    }
    case "booleano": return v !== undefined && v !== false;
    case "cor": return v === undefined || v === "" ? "" : corCSS(v, lang);
    case "escolha": {
      const c = opcaoCanonica(d, tostr(v));
      if (!c) throw new Error(`Valor inválido para ${d.names[lang]}: "${tostr(v)}". Use: ${d.opcoes!.map(([, n]) => n[lang]).join(", ")}.`);
      return c;
    }
    case "lista": {
      if (v instanceof PTable) return (toJS(v) as any[] ?? []).map((x) => (typeof x === "object" ? JSON.stringify(x) : x));
      if (typeof v === "string") return v.split(",").map((x) => x.trim()).filter(Boolean);
      return [];
    }
    case "tamanho": {
      if (typeof v === "number") return String(Math.max(0, Math.round(v)));
      const s = tostr(v).trim().toLowerCase();
      if (["auto", "cheia", "fill", "llena"].includes(s)) return s === "fill" || s === "llena" ? "cheia" : s;
      if (/^\d+(\.\d+)?%?$/.test(s)) return s;
      throw new Error(`Tamanho inválido: "${s}". Use um número (pixels), "50%", "auto" ou "cheia".`);
    }
  }
}

function paraPrograma(d: PropDef, v: any): Value {
  if (d.tipo === "lista") return PTable.fromArray((v ?? []).map((x: any) => x));
  if (d.tipo === "escolha") return v;
  return v;
}

// ------------------------------------------------------------
// Instâncias
// ------------------------------------------------------------
export interface Contexto {
  lang: Lang;
  modo: "rodar" | "desenho";
  recurso(nome: string): string;
  emitir(evento: string, inst: Instancia): void;
  synth?: Synth;
  appId: string;
  raizApp: HTMLElement;
  toast(t: string): void;
  modal(texto: string, botoes: string[], campo?: boolean): Promise<string>;
  /** Cor CSS a partir de um valor do programa (nomes em pt/en/es ou #hex). */
  cor(v: Value): string;
  /**
   * Evento que não pode perder nenhuma ocorrência (linhas da placa, mensagens do Scratch):
   * cada uma roda o "quando" uma vez, em ordem. `antes` arruma as propriedades na hora certa.
   */
  emitirEmFila(evento: string, inst: Instancia, antes: () => void): void;
}

export class Instancia {
  el?: HTMLElement;
  obj: PObjeto;
  valores: Record<string, any>;
  filhos: Instancia[] = [];
  /** Atualiza o elemento quando uma propriedade muda. */
  atualizar: (prop: string) => void = () => {};
  destruir: () => void = () => {};
  estado: any = {};
  constructor(public c: Componente, public def: TipoDef, public ctx: Contexto) {
    this.valores = {};
    for (const d of def.props) this.valores[d.id] = c.props[d.id] ?? (Array.isArray(d.padrao) ? [...d.padrao] : d.padrao);
    this.obj = new PObjeto(c.nome);
    // os blocos usam isto para mostrar só os eventos deste componente
    (this.obj as any).eventos = def.eventos;
    for (const d of def.props) {
      const prop = {
        get: () => paraPrograma(d, this.valores[d.id]),
        set: d.leitura ? undefined : (v: Value) => {
          let novo: any;
          try { novo = paraPropriedade(d, v, ctx.lang); } catch (e: any) { throw new Error(e.message); }
          this.valores[d.id] = novo;
          this.atualizar(d.id);
        },
      };
      for (const l of ["pt", "en", "es"] as Lang[]) this.obj.props.set(d.names[l], prop);
    }
  }
  set(id: string, v: any) { this.valores[id] = v; this.atualizar(id); }
  metodo(id: string, run: (args: Value[]) => unknown) {
    const m = this.def.metodos.find((x) => x.id === id)!;
    const f = metodo(`${this.c.nome}:${m.names[this.ctx.lang]}`, (args) => run(args));
    for (const l of ["pt", "en", "es"] as Lang[]) this.obj.metodos.set(m.names[l], f);
  }
}

const ALIGN: Record<string, string> = { esquerda: "flex-start", topo: "flex-start", centro: "center", direita: "flex-end", baixo: "flex-end" };

function tamanho(el: HTMLElement, v: string, eixo: "width" | "height", paiDirecao: "row" | "column" | "grid") {
  el.style[eixo] = "";
  el.style.flex = el.style.flex && eixo === "height" && paiDirecao === "column" ? "" : el.style.flex;
  if (!v || v === "auto") return;
  if (v === "cheia") {
    const principal = (paiDirecao === "row" && eixo === "width") || (paiDirecao === "column" && eixo === "height");
    if (principal) { el.style.flex = "1 1 0"; el.style[eixo === "width" ? "minWidth" : "minHeight"] = "0"; }
    else el.style[eixo] = "100%";
    return;
  }
  el.style[eixo] = v.endsWith("%") ? v : `${parseFloat(v)}px`;
}

function texto(v: any) { return v === undefined || v === null ? "" : String(v); }

// ------------------------------------------------------------
// Desenho de cada tipo
// ------------------------------------------------------------
function montar(inst: Instancia, paiDirecao: "row" | "column" | "grid"): HTMLElement {
  const { def, ctx } = inst;
  const V = inst.valores;
  const rodando = ctx.modo === "rodar";
  let el: HTMLElement;
  const comum = (p: string) => {
    if (p === "visible") el.classList.toggle("pza-oculto", V.visible === false);
    if (p === "width") tamanho(el, V.width, "width", paiDirecao);
    if (p === "height") tamanho(el, V.height, "height", paiDirecao);
    if (p === "background") el.style.backgroundColor = V.background || "";
    if (p === "text_color") el.style.color = V.text_color || "";
    if (p === "font_size") el.style.fontSize = V.font_size ? `${V.font_size}px` : "";
    if (p === "bold") el.style.fontWeight = V.bold ? "700" : "";
  };
  const borda = (p: string) => {
    if (p === "radius") el.style.borderRadius = V.radius ? `${V.radius}px` : "";
    if (p === "border_color") el.style.border = V.border_color ? `2px solid ${V.border_color}` : "";
    if (p === "padding" && !def.container) el.style.padding = V.padding ? `${V.padding}px` : "";
  };
  const org = (p: string) => {
    if (p === "align_h" || p === "align_v" || p === "gap" || p === "padding") {
      const col = el.style.flexDirection === "column";
      el.style.gap = `${V.gap ?? 0}px`;
      el.style.padding = `${V.padding ?? 0}px`;
      if (el.classList.contains("pza-grade")) return;
      el.style.justifyContent = ALIGN[col ? V.align_v : V.align_h] ?? "flex-start";
      el.style.alignItems = ALIGN[col ? V.align_h : V.align_v] ?? "flex-start";
    }
  };

  switch (def.id) {
    case "Screen":
    case "VerticalArrangement":
    case "HorizontalArrangement": {
      el = document.createElement("div");
      el.className = def.id === "Screen" ? "pza-tela" : "pza-org";
      el.style.flexDirection = def.id === "HorizontalArrangement" ? "row" : "column";
      if (def.id === "HorizontalArrangement") el.style.flexWrap = "nowrap";
      inst.atualizar = (p) => {
        comum(p); org(p); borda(p);
        if (p === "scroll") el.style.overflowY = V.scroll === false ? "hidden" : "auto";
        if (p === "background_image") el.style.backgroundImage = V.background_image ? `url("${ctx.recurso(V.background_image)}")` : "";
        if (p === "title" && def.id === "Screen" && rodando && ctx.raizApp.dataset.titulo !== "nao") document.title = V.title || document.title;
      };
      break;
    }
    case "TableArrangement": {
      el = document.createElement("div");
      el.className = "pza-grade";
      inst.atualizar = (p) => {
        comum(p); org(p); borda(p);
        if (p === "columns") el.style.gridTemplateColumns = `repeat(${Math.max(1, Math.round(V.columns || 1))}, minmax(0, 1fr))`;
      };
      break;
    }
    case "Button": {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pza-btn";
      el = b;
      const rot = document.createElement("span");
      b.append(rot);
      const visual = () => {
        const ic = ICONES[V.icon]?.[1];
        b.querySelector("svg")?.remove();
        if (ic) b.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ic}"/></svg>`);
        rot.hidden = !texto(V.text);
        b.classList.toggle("so-icone", !!ic && !texto(V.text));
        b.setAttribute("aria-label", texto(V.text) || V.icon);
        b.className = b.className.replace(/\b(contorno|texto|elevado)\b/g, "").trim();
        if (V.style && V.style !== "preenchido") b.classList.add(V.style);
        // contorno e texto usam a cor do botão no texto
        if (V.style === "contorno" || V.style === "texto") b.style.color = V.background || "#4c5bd4";
        else b.style.color = V.text_color || "";
      };
      inst.atualizar = (p) => {
        comum(p);
        if (p === "text") { rot.textContent = texto(V.text); visual(); }
        if (p === "style" || p === "icon" || p === "text_color" || p === "background") visual();
        if (p === "enabled") b.disabled = V.enabled === false;
        if (p === "shape") b.style.borderRadius = V.shape === "retangular" ? "4px" : V.shape === "pilula" || V.shape === "circulo" ? "999px" : "12px";
        if (p === "shape") b.style.aspectRatio = V.shape === "circulo" ? "1" : "";
        if (p === "picture") b.style.backgroundImage = V.picture ? `url("${ctx.recurso(V.picture)}")` : "";
      };
      if (rodando) {
        b.addEventListener("click", () => ctx.emitir("clicked", inst));
        let longo: any;
        b.addEventListener("pointerdown", () => { ctx.emitir("pressed", inst); longo = setTimeout(() => ctx.emitir("long_click", inst), 600); });
        const solta = () => { if (longo !== undefined) { clearTimeout(longo); longo = undefined; ctx.emitir("released", inst); } };
        b.addEventListener("pointerup", solta);
        b.addEventListener("pointerleave", solta);
        b.addEventListener("pointercancel", solta);
      }
      break;
    }
    case "Label": {
      el = document.createElement("div");
      el.className = "pza-rot";
      inst.atualizar = (p) => {
        comum(p); borda(p);
        if (p === "text") el.textContent = texto(V.text);
        if (p === "italic") el.style.fontStyle = V.italic ? "italic" : "";
        if (p === "text_align") el.style.textAlign = V.text_align === "centro" ? "center" : V.text_align === "direita" ? "right" : "left";
      };
      if (rodando) el.addEventListener("click", () => ctx.emitir("clicked", inst));
      break;
    }
    case "TextBox": {
      let campo: HTMLInputElement | HTMLTextAreaElement;
      el = document.createElement("div");
      const criar = () => {
        const novo = V.multiline ? document.createElement("textarea") : document.createElement("input");
        novo.className = "pza-cx";
        if (novo instanceof HTMLTextAreaElement) novo.rows = 3;
        novo.value = texto(V.text);
        novo.addEventListener("input", () => { V.text = novo.value; if (rodando) ctx.emitir("changed", inst); });
        if (campo) campo.replaceWith(novo); else el.append(novo);
        campo = novo;
        for (const p of ["hint", "numbers_only", "password", "enabled", "font_size"]) inst.atualizar(p);
      };
      inst.atualizar = (p) => {
        if (p === "visible" || p === "width" || p === "height") return comum(p);
        if (!campo) return;
        if (p === "multiline") return criar();
        if (p === "text" && campo.value !== texto(V.text)) campo.value = texto(V.text);
        if (p === "hint") campo.placeholder = texto(V.hint);
        if (p === "numbers_only" || p === "password") {
          if (campo instanceof HTMLInputElement) campo.type = V.password ? "password" : V.numbers_only ? "number" : "text";
          campo.inputMode = V.numbers_only ? "decimal" : "text";
        }
        if (p === "enabled") campo.disabled = V.enabled === false;
        if (p === "font_size") campo.style.fontSize = `${V.font_size}px`;
      };
      criar();
      inst.metodo("focus", () => { campo.focus(); });
      inst.metodo("hide_keyboard", () => { campo.blur(); });
      break;
    }
    case "Switch": {
      el = document.createElement("label");
      el.className = "pza-int";
      const cx = document.createElement("input");
      cx.type = "checkbox";
      const rot = document.createElement("span");
      el.append(cx, rot);
      cx.addEventListener("change", () => { V.on = cx.checked; el.classList.toggle("on", cx.checked); if (rodando) ctx.emitir("changed", inst); });
      const escala: Record<string, string> = { pequeno: "0.8", medio: "1", grande: "1.35" };
      inst.atualizar = (p) => {
        comum(p);
        if (p === "text") rot.textContent = texto(V.text);
        if (p === "on") { cx.checked = !!V.on; el.classList.toggle("on", !!V.on); }
        if (p === "style") { cx.className = V.style === "chave" ? "pza-chave" : ""; el.classList.toggle("botao", V.style === "botao"); }
        if (p === "on_color") el.style.setProperty("--pza-on", V.on_color || "#4c5bd4");
        if (p === "size") (cx.style as any).zoom = escala[V.size] ?? "1";
        if (p === "text_side") el.classList.toggle("lado-esq", V.text_side === "esquerda");
        if (p === "enabled") cx.disabled = V.enabled === false;
      };
      break;
    }
    case "Slider": {
      const r = document.createElement("input");
      r.type = "range";
      r.className = "pza-desl";
      el = r;
      r.addEventListener("input", () => { V.value = Number(r.value); if (rodando) ctx.emitir("changed", inst); });
      inst.atualizar = (p) => {
        comum(p);
        if (p === "orientation") { r.classList.toggle("vertical", V.orientation === "vertical"); r.setAttribute("aria-orientation", V.orientation); }
        if (p === "orientation" || p === "width") if (V.orientation === "vertical" && (V.width === "cheia" || V.width === "auto")) r.style.width = "";
        if (p === "color") r.style.setProperty("--pza-cor", V.color || "#4c5bd4");
        if (p === "min") r.min = String(V.min);
        if (p === "max") r.max = String(V.max);
        if (p === "step") r.step = String(V.step || "any");
        if (p === "value" || p === "min" || p === "max") r.value = String(V.value);
        if (p === "enabled") r.disabled = V.enabled === false;
      };
      break;
    }
    case "ListView": {
      el = document.createElement("div");
      el.className = "pza-lista";
      const busca = document.createElement("input");
      busca.type = "search";
      busca.placeholder = ({ pt: "Buscar", en: "Search", es: "Buscar" } as const)[ctx.lang];
      const corpo = document.createElement("div");
      corpo.style.display = "contents";
      el.append(busca, corpo);
      const desenhar = () => {
        corpo.textContent = "";
        const f = busca.value.trim().toLowerCase();
        (V.items as any[] ?? []).forEach((it, i) => {
          const t = texto(it);
          if (f && !t.toLowerCase().includes(f)) return;
          const b = document.createElement("button");
          b.type = "button";
          b.setAttribute("role", "option");
          b.setAttribute("aria-selected", String(V.index === i + 1));
          b.textContent = t;
          b.addEventListener("click", () => {
            V.index = i + 1;
            V.selection = t;
            desenhar();
            if (rodando) ctx.emitir("selected", inst);
          });
          corpo.append(b);
        });
      };
      busca.addEventListener("input", desenhar);
      inst.atualizar = (p) => {
        comum(p);
        if (p === "filter") busca.hidden = !V.filter;
        if (p === "items" || p === "index") {
          if (p === "index") V.selection = texto((V.items ?? [])[V.index - 1]);
          desenhar();
        }
      };
      break;
    }
    case "Image": {
      el = document.createElement("div");
      inst.atualizar = (p) => {
        if (p === "visible" || p === "width" || p === "height") comum(p);
        if (p === "picture") {
          el.textContent = "";
          if (V.picture) {
            const img = document.createElement("img");
            img.className = "pza-img";
            img.alt = "";
            img.src = ctx.recurso(V.picture);
            img.style.width = "100%";
            img.style.height = "100%";
            el.append(img);
            el.className = "";
          } else {
            el.className = "pza-img-vazia";
            el.textContent = ({ pt: "Imagem", en: "Image", es: "Imagen" } as const)[ctx.lang];
          }
        }
        if (p === "rotation") el.style.transform = V.rotation ? `rotate(${V.rotation}deg)` : "";
        if (p === "radius") { el.style.borderRadius = V.radius ? `${V.radius}px` : ""; el.style.overflow = V.radius ? "hidden" : ""; }
      };
      if (rodando) el.addEventListener("click", () => ctx.emitir("clicked", inst));
      break;
    }
    case "Canvas": {
      el = montarCanvas(inst, comum);
      break;
    }
    default:
      // componentes da parte 5b (câmera, vídeo, mapa, Scratch)
      el = montar5b(inst, (p) => comum(p)) ?? document.createElement("div");
  }
  inst.el = el;
  el.classList.add("pza-c");
  el.dataset.id = inst.c.id;
  for (const d of def.props) inst.atualizar(d.id);
  return el;
}

function montarCanvas(inst: Instancia, comum: (p: string) => void): HTMLElement {
  const { ctx } = inst;
  const V = inst.valores;
  const cv = document.createElement("canvas");
  cv.className = "pza-canvas";
  const g = cv.getContext("2d")!;
  let fundo: HTMLImageElement | null = null;
  const dpr = () => densidade(2); // 1 no modo super otimizado
  // guarda o desenho ao mudar de tamanho
  const ajustar = () => {
    const w = Math.max(1, Math.round(cv.clientWidth)), h = Math.max(1, Math.round(cv.clientHeight));
    if (cv.width === Math.round(w * dpr()) && cv.height === Math.round(h * dpr())) return;
    let copia: HTMLCanvasElement | null = null;
    if (cv.width > 1) { copia = document.createElement("canvas"); copia.width = cv.width; copia.height = cv.height; copia.getContext("2d")!.drawImage(cv, 0, 0); }
    cv.width = Math.round(w * dpr());
    cv.height = Math.round(h * dpr());
    g.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    limpar();
    if (copia) g.drawImage(copia, 0, 0, copia.width / dpr(), copia.height / dpr());
    V.canvas_width = w;
    V.canvas_height = h;
  };
  const limpar = () => {
    const w = cv.width / dpr(), h = cv.height / dpr();
    g.save();
    g.fillStyle = V.background || "#ffffff";
    g.fillRect(0, 0, w, h);
    if (fundo?.complete) g.drawImage(fundo, 0, 0, w, h);
    g.restore();
  };
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(ajustar) : null;
  ro?.observe(cv);
  inst.destruir = () => ro?.disconnect();
  inst.atualizar = (p) => {
    if (p === "width" || p === "height" || p === "visible") { comum(p); queueMicrotask(ajustar); }
    if (p === "background") { cv.style.backgroundColor = V.background || "#fff"; }
    if (p === "background_image") {
      fundo = null;
      if (V.background_image) { fundo = new Image(); fundo.onload = () => limpar(); fundo.src = ctx.recurso(V.background_image); }
    }
  };
  const pinta = () => { g.strokeStyle = V.paint_color || "#000"; g.fillStyle = V.paint_color || "#000"; g.lineWidth = V.line_width || 1; g.lineCap = "round"; g.lineJoin = "round"; };
  const n = (a: Value[], i: number, d = 0) => (typeof a[i] === "number" ? (a[i] as number) : a[i] === undefined ? d : Number(a[i]));
  const pronto = () => { if (cv.width <= 1) ajustar(); };
  inst.metodo("clear", () => { pronto(); limpar(); });
  inst.metodo("line", (a) => { pronto(); pinta(); g.beginPath(); g.moveTo(n(a, 0), n(a, 1)); g.lineTo(n(a, 2), n(a, 3)); g.stroke(); });
  inst.metodo("circle", (a) => { pronto(); pinta(); g.beginPath(); g.arc(n(a, 0), n(a, 1), Math.max(0, n(a, 2, 10)), 0, Math.PI * 2); a[3] === undefined || a[3] === false ? g.stroke() : g.fill(); });
  inst.metodo("rect", (a) => { pronto(); pinta(); a[4] === undefined || a[4] === false ? g.strokeRect(n(a, 0), n(a, 1), n(a, 2), n(a, 3)) : g.fillRect(n(a, 0), n(a, 1), n(a, 2), n(a, 3)); });
  inst.metodo("dot", (a) => { pronto(); pinta(); g.beginPath(); g.arc(n(a, 0), n(a, 1), Math.max(0.5, (V.line_width || 1) / 2), 0, Math.PI * 2); g.fill(); });
  inst.metodo("text", (a) => { pronto(); pinta(); g.font = `${V.font_size || 16}px system-ui, sans-serif`; g.textBaseline = "top"; g.fillText(texto(tostr(a[0])), n(a, 1), n(a, 2)); });
  if (ctx.modo === "rodar") {
    let ultimo: { x: number; y: number } | null = null;
    const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: Math.round(e.clientX - r.left), y: Math.round(e.clientY - r.top) }; };
    cv.addEventListener("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId);
      const p = pos(e);
      ultimo = p;
      Object.assign(V, { touch_x: p.x, touch_y: p.y, prev_x: p.x, prev_y: p.y });
      ctx.emitir("touched", inst);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!ultimo) return;
      const p = pos(e);
      Object.assign(V, { prev_x: ultimo.x, prev_y: ultimo.y, touch_x: p.x, touch_y: p.y });
      ultimo = p;
      ctx.emitir("dragged", inst);
    });
    const fim = () => { if (ultimo) { ultimo = null; ctx.emitir("released", inst); } };
    cv.addEventListener("pointerup", fim);
    cv.addEventListener("pointercancel", fim);
  }
  return cv;
}

/** Componentes não visíveis: só objeto (som, temporizador, aviso, banco). */
function montarInvisivel(inst: Instancia) {
  const { ctx } = inst;
  const V = inst.valores;
  const rodando = ctx.modo === "rodar";
  switch (inst.def.id) {
    case "Sound": {
      let audio: HTMLAudioElement | null = null;
      const fonte = () => {
        if (!V.source) return null;
        if (!audio || audio.dataset.src !== V.source) {
          audio?.pause();
          audio = new Audio(ctx.recurso(V.source));
          audio.dataset.src = V.source;
          audio.addEventListener("ended", () => ctx.emitir("finished", inst));
        }
        audio.volume = Math.max(0, Math.min(1, (V.volume ?? 80) / 100));
        return audio;
      };
      inst.atualizar = (p) => { if (p === "volume" && audio) audio.volume = Math.max(0, Math.min(1, V.volume / 100)); };
      inst.metodo("play", () => { const a = fonte(); if (!a) throw new Error("Escolha um som na propriedade fonte (envie em Recursos)."); a.currentTime = 0; return a.play().catch(() => {}); });
      inst.metodo("stop", () => { if (audio) { audio.pause(); audio.currentTime = 0; } });
      inst.metodo("pause", () => { audio?.pause(); });
      inst.metodo("note", (a) => {
        const s = ctx.synth;
        if (!s) return;
        s.unlock();
        s.instrument = ({ piano: "piano", flauta: "flute", guitarra: "pluck", "8bit": "chip" } as Record<string, string>)[V.instrument] ?? "piano";
        s.vol = Math.max(0, Math.min(1, (V.volume ?? 80) / 100));
        const dur = typeof a[1] === "number" ? a[1] : 0.5;
        s.note(noteToMidi(a[0], ctx.lang), dur);
        return PseudoAPI.waitFor(dur);
      });
      inst.metodo("vibrate", (a) => { try { navigator.vibrate?.(Math.round((typeof a[0] === "number" ? a[0] : 0.2) * 1000)); } catch { /* sem vibração */ } });
      inst.destruir = () => { audio?.pause(); };
      break;
    }
    case "Clock": {
      let id: any;
      const ligar = () => {
        clearInterval(id); clearTimeout(id);
        if (!rodando || !V.on) return;
        const ms = Math.max(16, Number(V.interval) || 1000);
        if (V.repeat === false) id = setTimeout(() => { V.on = false; ctx.emitir("timer", inst); }, ms);
        else id = setInterval(() => ctx.emitir("timer", inst), ms);
      };
      inst.atualizar = (p) => { if (p === "on" || p === "interval" || p === "repeat") ligar(); };
      inst.estado.ligar = ligar;
      inst.destruir = () => { clearInterval(id); clearTimeout(id); };
      break;
    }
    case "Notifier": {
      inst.metodo("show", (a) => { ctx.toast(tostr(a[0])); });
      inst.metodo("alert", (a) => ctx.modal(tostr(a[0]), ["OK"]).then(() => undefined));
      inst.metodo("choose", (a) => ctx.modal(tostr(a[0]), [tostr(a[1] ?? "Sim"), tostr(a[2] ?? "Não")]));
      inst.metodo("ask_text", (a) => ctx.modal(tostr(a[0]), ["OK"], true));
      break;
    }
    case "TinyDB": {
      const chave = () => `pseudoapp:${ctx.appId}:${V.namespace || "dados"}`;
      const ler = (): Record<string, any> => { try { return JSON.parse(localStorage.getItem(chave()) || "{}"); } catch { return {}; } };
      const gravar = (o: Record<string, any>) => {
        try { localStorage.setItem(chave(), JSON.stringify(o)); } catch { throw new Error("Não deu para guardar: o espaço do navegador acabou ou está bloqueado."); }
      };
      inst.metodo("store", (a) => { const o = ler(); o[tostr(a[0])] = toJS(a[1]); gravar(o); });
      inst.metodo("get", (a) => { const o = ler(); const k = tostr(a[0]); return k in o ? o[k] : a[1]; });
      inst.metodo("remove", (a) => { const o = ler(); delete o[tostr(a[0])]; gravar(o); });
      inst.metodo("clear_all", () => gravar({}));
      inst.metodo("keys", () => Object.keys(ler()));
      break;
    }
    default:
      montarInvisivel5b(inst);
  }
  for (const d of inst.def.props) inst.atualizar(d.id);
}

/** Monta a árvore de uma tela. Devolve o elemento raiz e todas as instâncias. */
export function montarArvore(raiz: Componente, ctx: Contexto): { el: HTMLElement; insts: Instancia[] } {
  const insts: Instancia[] = [];
  const vazio = ({ pt: "Solte componentes aqui", en: "Drop components here", es: "Suelta componentes aquí" } as const)[ctx.lang];
  const rec = (c: Componente, paiDirecao: "row" | "column" | "grid"): HTMLElement | null => {
    const def = TIPO.get(c.tipo);
    if (!def) return null;
    const inst = new Instancia(c, def, ctx);
    insts.push(inst);
    if (!def.visivel) { montarInvisivel(inst); return null; }
    const el = montar(inst, paiDirecao);
    if (def.container) {
      el.dataset.vazio = vazio;
      const dir = def.id === "HorizontalArrangement" ? "row" : def.id === "TableArrangement" ? "grid" : "column";
      for (const f of c.filhos ?? []) {
        const fe = rec(f, dir);
        if (fe) el.append(fe);
      }
    }
    return el;
  };
  const el = rec(raiz, "column")!;
  return { el, insts };
}

// ------------------------------------------------------------
// Extensão do PSEUDO para uma tela (componentes como objetos)
// ------------------------------------------------------------
const L3 = (n: N3) => n;
let propsUnicas: { id: string; names: N3 }[] | null = null;
let metodosUnicos: { id: string; names: N3 }[] | null = null;
function nomesDosTipos() {
  if (propsUnicas) return;
  const p = new Map<string, N3>(), m = new Map<string, N3>();
  for (const t of TIPOS) {
    for (const d of t.props) p.set(d.id, d.names);
    for (const x of t.metodos) m.set(t.id + "." + x.id, x.names);
  }
  propsUnicas = [...p].map(([id, names]) => ({ id, names }));
  metodosUnicos = [...m].map(([id, names]) => ({ id, names }));
}

export const FUNCOES_TELA = {
  open: { pt: "abrir_tela", en: "open_screen", es: "abrir_pantalla" },
  close: { pt: "fechar_tela", en: "close_screen", es: "cerrar_pantalla" },
  start: { pt: "valor_inicial", en: "start_value", es: "valor_inicial" },
};

export function extensaoDaTela(insts: { c: Componente; obj: PObjeto }[], acoes: { abrir(nome: string, valor: Value): void; fechar(resultado: Value): void; valorInicial(): Value }): Extension {
  nomesDosTipos();
  return {
    id: "app",
    values: insts.map((i) => ({ id: i.c.nome, names: { pt: i.c.nome, en: i.c.nome, es: i.c.nome }, value: i.obj, luau: i.c.nome })),
    events: EVENTOS_APP.map((e) => ({ id: e.id, names: L3(e.names) })),
    properties: propsUnicas!,
    methods: metodosUnicos!,
    functions: [
      { id: "open_screen", names: FUNCOES_TELA.open, run: (a: Value[]) => acoes.abrir(tostr(a[0]), a[1]) },
      { id: "close_screen", names: FUNCOES_TELA.close, run: (a: Value[]) => acoes.fechar(a[0]) },
      { id: "start_value", names: FUNCOES_TELA.start, returns: "any", run: () => acoes.valorInicial() } as any,
    ],
  };
}

/** Extensão só para conferir o código no editor (sem página). */
export function extensaoParaChecar(t: TelaApp, lang: Lang): Extension {
  const objs: { c: Componente; obj: PObjeto }[] = [];
  const ctx = contextoVazio(lang);
  const rec = (c: Componente) => {
    const def = TIPO.get(c.tipo);
    if (def) objs.push({ c, obj: new Instancia(c, def, ctx).obj });
    for (const f of c.filhos ?? []) rec(f);
  };
  rec(t.raiz);
  return extensaoDaTela(objs, { abrir() {}, fechar() {}, valorInicial: () => undefined });
}

function contextoVazio(lang: Lang): Contexto {
  return {
    lang, modo: "desenho", recurso: (n) => n, emitir() {}, appId: "", raizApp: undefined as any,
    toast() {}, modal: async () => "", cor: (v) => corCSS(v, lang), emitirEmFila() {},
  };
}

// ------------------------------------------------------------
// Montador: desenha uma tela sem programa
// ------------------------------------------------------------
export function desenharTela(alvo: HTMLElement, p: Projeto, t: TelaApp, o: { lang: Lang; selecionado?: string }): { insts: Instancia[] } {
  porCSS();
  const ctx = contextoVazio(o.lang);
  ctx.recurso = recursoDe(p);
  ctx.raizApp = alvo;
  const { el, insts } = montarArvore(t.raiz, ctx);
  alvo.textContent = "";
  alvo.classList.add("pza-desenho");
  alvo.append(el);
  if (o.selecionado) alvo.querySelector(`[data-id="${o.selecionado}"]`)?.classList.add("pza-sel");
  for (const i of insts) i.destruir();
  return { insts };
}

export function recursoDe(p: Projeto): (nome: string) => string {
  const mapa = new Map(p.recursos.map((r) => [r.nome, r.dados]));
  return (nome) => mapa.get(nome) ?? (/^(https?:|data:|blob:)/.test(nome) ? nome : "");
}

// ------------------------------------------------------------
// Rodar o app
// ------------------------------------------------------------
export interface RunnerOptions {
  lang?: Lang;
  print?: (t: string) => void;
  /** Erro do programa (o app mostra uma faixa de erro se não houver). */
  error?: (d: any, tela: string) => void;
  limits?: "aula" | "padrao" | "livre";
  /** Muda o título da página com o título da tela (padrão: só no HTML exportado). */
  titulo?: boolean;
}

interface TelaAberta { t: TelaApp; el: HTMLElement; insts: Instancia[]; vm: VM | null; valor: Value; raf: number; }

export class AppRunner {
  private pilha: TelaAberta[] = [];
  /** Ligado enquanto o programa está rodando um passo (evita passo dentro de passo). */
  passando = false;
  private synth = new Synth();
  parado = false;
  private teclas = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (!this.raiz.isConnected || this.raiz.offsetParent === null) return;
    const MAPA: Record<string, string> = { " ": "space", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "enter" };
    const k = MAPA[e.key] ?? (e.key.length === 1 ? e.key.toLowerCase() : "");
    const a = this.pilha[this.pilha.length - 1];
    if (!k || !a?.vm) return;
    if (k === "space" || k.startsWith("up") || k === "down") e.preventDefault();
    a.vm.emit("key", k);
    this.acordar(a);
  };
  constructor(private raiz: HTMLElement, private p: Projeto, private o: RunnerOptions = {}) {
    porCSS();
    // Só vira "relative" se ainda não tiver posição: na página exportada o #app é
    // "fixed" (tela inteira) e sobrescrever deixava a área com altura zero.
    const pos = raiz.isConnected ? getComputedStyle(raiz).position : raiz.style.position;
    if (!pos || pos === "static") raiz.style.position = "relative";
    raiz.dataset.titulo = o.titulo ? "sim" : "nao";
    addEventListener("keydown", this.teclas);
  }

  get lang(): Lang { return this.o.lang ?? this.p.idioma; }

  iniciar(nome?: string) { this.abrir(nome ?? this.p.telas[0].nome, undefined); }

  abrir(nome: string, valor: Value) {
    if (this.parado) return;
    const t = this.p.telas.find((x) => x.nome === nome);
    if (!t) throw new Error(`Não existe tela chamada "${nome}". Telas: ${this.p.telas.map((x) => x.nome).join(", ")}.`);
    const atual = this.pilha[this.pilha.length - 1];
    if (atual) { atual.el.style.display = "none"; this.pausar(atual); }
    const aberta = this.montar(t, valor);
    this.pilha.push(aberta);
  }

  fechar(resultado: Value) {
    const sai = this.pilha.pop();
    if (sai) this.descartar(sai);
    const volta = this.pilha[this.pilha.length - 1];
    if (!volta) { this.parar(); return; }
    volta.el.style.display = "";
    const raizInst = volta.insts[0];
    raizInst.valores.result = resultado === undefined ? "" : resultado;
    this.continuar(volta);
    volta.vm?.emit("returned", raizInst.obj);
  }

  parar() {
    this.parado = true;
    removeEventListener("keydown", this.teclas);
    while (this.pilha.length) this.descartar(this.pilha.pop()!);
    this.synth.stop();
  }

  private ctx(aberta: () => TelaAberta): Contexto {
    const self = this;
    const filas = new Map<string, { itens: (() => void)[]; ocupado: any[] }>();
    return {
      lang: this.lang,
      modo: "rodar",
      recurso: recursoDe(this.p),
      cor: (v) => corCSS(v, this.lang),
      appId: this.p.id,
      raizApp: this.raiz,
      synth: this.synth,
      emitir(ev, inst) { const a = aberta(); if (a.vm) { a.vm.emit(ev, inst.obj); self.acordar(a); } },
      emitirEmFila(ev, inst, antes) {
        const chave = inst.c.id + ":" + ev;
        let f = filas.get(chave);
        if (!f) { f = { itens: [], ocupado: [] }; filas.set(chave, f); }
        f.itens.push(antes);
        if (f.itens.length > 500) f.itens.shift();
        const fila = f;
        const bombear = () => {
          const a = aberta();
          if (!a.vm || self.parado) { fila.itens = []; return; }
          if (fila.ocupado.some((t: any) => !t.done)) { setTimeout(bombear, 8); return; }
          const prox = fila.itens.shift();
          if (!prox) return;
          prox();
          fila.ocupado = a.vm.emit(ev, inst.obj);
          // roda já (sem esperar o próximo quadro): placas mandam muitas linhas por segundo
          if (!self.passando) {
            self.passando = true;
            try { a.vm.step(0); } finally { self.passando = false; }
          }
          self.acordar(a);
          if (fila.itens.length) {
            if (fila.ocupado.every((t: any) => t.done)) bombear();
            else setTimeout(bombear, 8);
          }
        };
        if (fila.itens.length === 1) bombear();
      },
      toast(t) {
        const d = document.createElement("div");
        d.className = "pza-toast";
        d.textContent = t;
        aberta().el.append(d);
        setTimeout(() => d.remove(), 2200);
      },
      modal(texto, botoes, campo) {
        return new Promise((ok) => {
          const fundo = document.createElement("div");
          fundo.className = "pza-modal-fundo";
          const m = document.createElement("div");
          m.className = "pza-modal";
          m.setAttribute("role", "dialog");
          m.setAttribute("aria-modal", "true");
          const p = document.createElement("p");
          p.textContent = texto;
          m.append(p);
          let inp: HTMLInputElement | null = null;
          if (campo) { inp = document.createElement("input"); inp.className = "pza-cx"; m.append(inp); }
          const acoes = document.createElement("div");
          acoes.className = "pza-acoes";
          botoes.forEach((b, i) => {
            const bt = document.createElement("button");
            bt.type = "button";
            bt.className = "pza-btn" + (i < botoes.length - 1 ? " sec" : "");
            bt.textContent = b;
            bt.onclick = () => { fundo.remove(); ok(inp ? inp.value : b); };
            acoes.append(bt);
          });
          m.append(acoes);
          fundo.append(m);
          aberta().el.append(fundo);
          (inp ?? acoes.lastElementChild as HTMLElement)?.focus();
        });
      },
    };
  }

  private montar(t: TelaApp, valor: Value): TelaAberta {
    const caixa = document.createElement("div");
    caixa.style.cssText = "position:absolute;inset:0;display:flex";
    this.raiz.append(caixa);
    let aberta!: TelaAberta;
    const ctx = this.ctx(() => aberta);
    const { el, insts } = montarArvore(t.raiz, ctx);
    caixa.append(el);
    aberta = { t, el: caixa, insts, vm: null, valor, raf: 0 };
    const ext = extensaoDaTela(insts, {
      abrir: (n, v) => {
        // confere já (vira erro amigável no programa); abre depois que o roteiro atual seguir
        if (!this.p.telas.some((x) => x.nome === n)) throw new Error(`não existe tela chamada "${n}". Telas do app: ${this.p.telas.map((x) => x.nome).join(", ")}.`);
        queueMicrotask(() => this.abrir(n, v));
      },
      fechar: (r) => queueMicrotask(() => this.fechar(r)),
      valorInicial: () => aberta.valor,
    });
    const vm = PseudoAPI.create({
      lang: this.lang, limits: this.o.limits ?? "padrao", extensions: [ext],
      host: {
        print: (s: string) => (this.o.print ? this.o.print(s) : console.log(s)),
        error: (d: any) => this.erro(aberta, d),
        // pergunte("...") abre uma janelinha com campo de texto
        ask: (pergunta: string) => ctx.modal(pergunta, ["OK"], true),
      },
    } as any);
    const diags = vm.load(t.codigo);
    if (diags.length) { this.erro(aberta, diags[0]); return aberta; }
    aberta.vm = vm;
    vm.start();
    for (const i of insts) i.estado.ligar?.();
    this.acordar(aberta);
    return aberta;
  }

  /** Roda o programa por quadros enquanto houver algo para fazer. */
  private acordar(a: TelaAberta) {
    if (a.raf || !a.vm) return;
    let ult = performance.now();
    const passo = (tm: number) => {
      a.raf = 0;
      if (!a.vm || this.parado) return;
      // modo super otimizado: no máximo ~30 quadros por segundo
      if (pularQuadro(tm, ult)) { a.raf = requestAnimationFrame(passo); return; }
      const dt = Math.min(0.1, (tm - ult) / 1000);
      ult = tm;
      this.passando = true;
      try { a.vm.step(dt); } finally { this.passando = false; }
      if ((a.vm as any).threads?.some((th: any) => !th.done)) a.raf = requestAnimationFrame(passo);
    };
    a.raf = requestAnimationFrame(passo);
  }

  private pausar(a: TelaAberta) { if (a.raf) cancelAnimationFrame(a.raf); a.raf = 0; for (const i of a.insts) if (i.def.id === "Clock") i.destruir(); }
  private continuar(a: TelaAberta) { for (const i of a.insts) i.estado.ligar?.(); this.acordar(a); }

  private descartar(a: TelaAberta) {
    if (a.raf) cancelAnimationFrame(a.raf);
    a.vm?.stop();
    a.vm = null;
    for (const i of a.insts) i.destruir();
    a.el.remove();
  }

  private erro(a: TelaAberta, d: any) {
    if (this.o.error) { this.o.error(d, a.t.nome); return; }
    const caixa = document.createElement("div");
    caixa.className = "pza-erro";
    const b = document.createElement("b");
    b.textContent = d.parts?.joke ?? "Erro no programa";
    caixa.append(b, document.createTextNode(`${d.parts?.what ?? d.text ?? ""} ${d.parts?.fix ?? ""}`));
    a.el.append(caixa);
  }
}
