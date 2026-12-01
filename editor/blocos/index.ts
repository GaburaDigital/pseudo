// Editor de blocos do PSEUDO: Blockly com visual do Scratch 3.
//
//   const blocos = createBlocksEditor(div, { lang: "pt", extensions });
//   blocos.setCode(codigo)   // código → blocos (devolve erros, se houver)
//   blocos.getCode()         // blocos → código formatado no idioma atual
//   blocos.setLang("en")     // troca o idioma dos blocos (traduz junto)

import * as Blockly from "blockly/core";
import "@blockly/field-multilineinput";
import * as BlocklyPt from "blockly/msg/pt-br";
import * as BlocklyEn from "blockly/msg/en";
import * as BlocklyEs from "blockly/msg/es";
import type { Lang } from "../../src/lexicon.js";
import { Registry, type Extension, type FnDef } from "../../src/registry.js";
import { translate } from "../../src/index.js";
import { VERIFICADOR, ARIDADE, ATUAL, CARREGANDO, CORES, modeloDe, funcoesIrmas, categoriaDe, criarTema, registrarBlocos, tr } from "./definicoes.js";
import { codigoParaBlocos, blocosParaCodigo, type WorkspaceState } from "./conversao.js";

export { codigoParaBlocos, blocosParaCodigo, registrarBlocos };
export type { WorkspaceState };

const MSGS: Record<Lang, any> = { pt: BlocklyPt, en: BlocklyEn, es: BlocklyEs };

// ------------------------------------------------------------
// Caixa de blocos (toolbox)
// ------------------------------------------------------------
// valores iniciais são blocos comuns (não "sombras"): o aluno pode arrancar e trocar
const num = (v: number | string) => ({ block: { type: "pz_num", fields: { NUM: String(v) } } });
const txt = (v: string) => ({ block: { type: "pz_str", fields: { TEXTO: v } } });
const vr = (nome: string) => ({ block: { type: "pz_var", fields: { NOME: nome } } });

const EXEMPLO_TXT: Record<Lang, string> = { pt: "Olá!", en: "Hello!", es: "¡Hola!" };

function blocoChamada(reg: Registry, id: string, lang: Lang): any | null {
  const def = reg.def(id) as FnDef | undefined;
  if (!def || def.kind !== "fn") return null;
  const modelo = modeloDe(id);
  const params = def.params ?? [];
  let n = modelo ? (modelo.match(/\{\d\}/g) || []).length : ARIDADE[id] ? ARIDADE[id][0] : params.filter((p) => !p.optional || p.default !== undefined).length;
  const inputs: Record<string, any> = {};
  for (let i = 0; i < n; i++) {
    const p = params[i];
    const d = p?.default;
    if (!p && id.startsWith("string.") && i === 0) inputs["A" + i] = txt("PSEUDO");
    else if (!p && (id.startsWith("table.") || categoriaDe(id) === "lists") && i === 0) inputs["A" + i] = vr(({ pt: "numeros", en: "numbers", es: "numeros" } as const)[lang]);
    else if (p?.type === "string" || typeof d === "string") inputs["A" + i] = txt(typeof d === "string" ? d : id === "print" || id === "ask" ? EXEMPLO_TXT[lang] : "");
    else if (p?.type === "number" || typeof d === "number") inputs["A" + i] = num(typeof d === "number" ? d : 10);
    else if (p?.type === "table") inputs["A" + i] = vr(({ pt: "numeros", en: "numbers", es: "numeros" } as const)[lang]);
    else if (p?.type === "any" && (id === "print")) inputs["A" + i] = txt(EXEMPLO_TXT[lang]);
    else inputs["A" + i] = num(lang === "en" ? 10 : 10);
  }
  return { kind: "block", type: def.returns ? "pz_call" : "pz_callS", extraState: { fn: "", id, n }, inputs };
}

/** Blocos que não fazem sentido num lugar (ex.: clones e "quando clicado" sem componente nos apps). */
export interface Ocultar { eventos?: string[]; funcoes?: string[]; blocos?: string[] }

function filtrar(cats: any[], o: Ocultar): any[] {
  const ok = (b: any) => {
    if (b.kind !== "block") return true;
    if (o.blocos?.includes(b.type)) return false;
    if (b.type === "pz_when" && !b.extraState?.alvo && o.eventos?.includes(b.fields?.EVENTO)) return false;
    if ((b.type === "pz_call" || b.type === "pz_callS") && o.funcoes?.includes(b.extraState?.id)) return false;
    return true;
  };
  return cats.map((c) => ({ ...c, contents: c.contents.filter(ok) })).filter((c) => c.contents.length);
}

export function criarToolbox(reg: Registry, lang: Lang, extras: any[] = [], ocultar: Ocultar = {}): any {
  const B = (type: string, extra: any = {}) => ({ kind: "block", type, ...extra });
  const L = (pt: string, en: string, es: string) => ({ pt, en, es })[lang];
  const porCategoria = new Map<string, any[]>();
  const ids = [...reg.globals.values()].flatMap((d) => (d.kind === "module" ? d.members.map((m) => m.id) : [d.id]));
  const grupos = new Set<string>();
  for (const id of ids) {
    // pares/ipares/proximo são usados pelo bloco "para i, v em" (sozinhos não fazem nada)
    if (id === "pairs" || id === "ipairs" || id === "next") continue;
    const cat = categoriaDe(id);
    const b = blocoChamada(reg, id, lang);
    if (!b) continue;
    // funções irmãs (mesmo módulo, mesmo jeito de chamar) aparecem uma vez só: o bloco tem a lista
    if (reg.members.has(id) && !modeloDe(id)) {
      const irmas = funcoesIrmas(id, b.extraState.n);
      const chave = irmas.map(([, v]) => v).sort().join("|") + "|" + b.type;
      if (irmas.length > 1 && grupos.has(chave)) continue;
      grupos.add(chave);
    }
    if (!porCategoria.has(cat)) porCategoria.set(cat, []);
    porCategoria.get(cat)!.push(b);
  }
  const prontas = (cat: string) => porCategoria.get(cat) ?? [];
  const evs = [...reg.events.values()];
  const cat = (key: string, contents: any[]) => ({ kind: "category", name: tr(key), categorystyle: "pz_" + key, contents });

  const categorias = [
    cat("events", [
      B("pz_when", { fields: { EVENTO: "start" } }),
      B("pz_when", { fields: { EVENTO: "key" }, extraState: { arg: true }, inputs: { ARG: txt(L("espaco", "space", "espacio")) } }),
      B("pz_when", { fields: { EVENTO: "clicked" } }),
      B("pz_when", { fields: { EVENTO: "message" }, extraState: { arg: true }, inputs: { ARG: txt(L("mensagem1", "message1", "mensaje1")) } }),
      ...evs.filter((e) => !["start", "key", "clicked", "message"].includes(e.id)).map((e) =>
        B("pz_when", { fields: { EVENTO: e.id }, ...(e.params?.length || ["timer_above", "loudness_above"].includes(e.id) ? { extraState: { arg: true }, inputs: { ARG: num(10) } } : {}) })),
      ...prontas("events"),
    ]),
    cat("control", [
      ...prontas("control").filter((b) => b.extraState.id === "wait"),
      B("pz_times", { inputs: { N: num(10) } }),
      B("pz_forever"),
      B("pz_if", { inputs: { COND0: { block: { type: "pz_compare", fields: { OP: ">" }, inputs: { A: vr("x"), B: num(5) } } } } }),
      B("pz_if", { extraState: { elseifs: 0, senao: true } }),
      B("pz_wait_until"),
      B("pz_until_scratch"),
      B("pz_while"),
      B("pz_for", { fields: { VAR: "i" }, inputs: { INI: num(1), FIM: num(10) } }),
      B("pz_foreach", { fields: { VARS: "i, v" }, inputs: { LISTA: vr(L("numeros", "numbers", "numeros")) } }),
      B("pz_repeat"),
      B("pz_break"),
      B("pz_continue"),
      ...prontas("control").filter((b) => b.extraState.id !== "wait"),
    ]),
    cat("operators", [
      B("pz_arith", { fields: { OP: "+" }, inputs: { A: num(1), B: num(2) } }),
      B("pz_arith", { fields: { OP: "-" }, inputs: { A: num(5), B: num(2) } }),
      B("pz_arith", { fields: { OP: "*" }, inputs: { A: num(3), B: num(4) } }),
      B("pz_arith", { fields: { OP: "/" }, inputs: { A: num(10), B: num(2) } }),
      B("pz_arith", { fields: { OP: "%" }, inputs: { A: num(10), B: num(3) } }),
      B("pz_compare", { fields: { OP: ">" }, inputs: { A: num(5), B: num(3) } }),
      B("pz_compare", { fields: { OP: "<" }, inputs: { A: num(3), B: num(5) } }),
      B("pz_compare", { fields: { OP: "==" }, inputs: { A: num(1), B: num(1) } }),
      B("pz_logic", { fields: { OP: "and" } }),
      B("pz_logic", { fields: { OP: "or" } }),
      B("pz_unary", { fields: { OP: "not" } }),
      B("pz_num", { fields: { NUM: "0" } }),
      B("pz_bool", { fields: { VAL: "true" } }),
      B("pz_nil"),
      B("pz_ifexpr"),
      ...prontas("operators"),
    ]),
    cat("math", prontas("math")),
    cat("text", [
      B("pz_str", { fields: { TEXTO: EXEMPLO_TXT[lang] } }),
      B("pz_concat", { inputs: { A: txt(L("Olá, ", "Hello, ", "Hola, ")) } }),
      B("pz_interp", { extraState: { partes: [L("Pontos: ", "Score: ", "Puntos: "), null, ""] }, fields: { T0: L("Pontos: ", "Score: ", "Puntos: "), T2: "" }, inputs: { E1: vr(L("pontos", "score", "puntos")) } }),
      B("pz_unary", { fields: { OP: "#" }, inputs: { A: txt("PSEUDO") } }),
      B("pz_method", { fields: { NOME: L("maiusculas", "upper", "mayusculas") }, inputs: { OBJ: vr(L("nome", "name", "nombre")) } }),
      ...prontas("text"),
    ]),
    cat("variables", [
      B("pz_local", { fields: { NOME: L("pontos", "score", "puntos") }, inputs: { VALOR: num(0) } }),
      B("pz_set", { fields: { OP: "=" }, inputs: { ALVO: vr(L("pontos", "score", "puntos")), VALOR: num(10) } }),
      B("pz_set", { fields: { OP: "+=" }, inputs: { ALVO: vr(L("pontos", "score", "puntos")), VALOR: num(1) } }),
      B("pz_var", { fields: { NOME: L("pontos", "score", "puntos") } }),
      B("pz_setmulti", { fields: { ALVOS: "a, b" }, extraState: { n: 2 }, inputs: { V0: vr("b"), V1: vr("a") } }),
      B("pz_campo", { fields: { NOME: "x" }, inputs: { V: num(0) } }),
      B("pz_member", { fields: { CAMPO: "x" }, inputs: { OBJ: vr(L("jogador", "player", "jugador")) } }),
    ]),
    cat("lists", [
      B("pz_local", { fields: { NOME: L("numeros", "numbers", "numeros") }, inputs: { VALOR: { block: { type: "pz_table", extraState: { n: 3 }, inputs: { V0: num(10), V1: num(20), V2: num(30) } } } } }),
      B("pz_table", { extraState: { n: 0 } }),
      B("pz_table", { extraState: { n: 2 }, inputs: {
        V0: { block: { type: "pz_campo", fields: { NOME: "x" }, inputs: { V: num(0) } } },
        V1: { block: { type: "pz_campo", fields: { NOME: "y" }, inputs: { V: num(0) } } } } }),
      B("pz_campo", { fields: { NOME: L("nome", "name", "nombre") }, inputs: { V: txt(L("Ana", "Ana", "Ana")) } }),
      B("pz_campo_chave", { inputs: { K: txt(L("vermelho", "red", "rojo")), V: num(3) } }),
      B("pz_index", { inputs: { OBJ: vr(L("numeros", "numbers", "numeros")), CHAVE: num(1) } }),
      B("pz_unary", { fields: { OP: "#" }, inputs: { A: vr(L("numeros", "numbers", "numeros")) } }),
      ...prontas("lists"),
    ]),
    cat("functions", [
      B("pz_func", { fields: { TIPO: "local", NOME: L("dobro", "double", "doble"), SIG: "(n)" } }),
      B("pz_return", { extraState: { n: 1 }, inputs: { V0: { block: { type: "pz_arith", fields: { OP: "*" }, inputs: { A: vr("n"), B: num(2) } } } } }),
      B("pz_callS", { extraState: { fn: L("dobro", "double", "doble"), id: "", n: 1 }, fields: { FN: L("dobro", "double", "doble") }, inputs: { A0: num(5) } }),
      B("pz_call", { extraState: { fn: L("dobro", "double", "doble"), id: "", n: 1 }, fields: { FN: L("dobro", "double", "doble") }, inputs: { A0: num(5) } }),
      B("pz_funcexpr", { fields: { SIG: "()" } }),
      B("pz_methodS", { fields: { NOME: L("metodo", "method", "metodo") }, inputs: { OBJ: vr("obj") } }),
      B("pz_funcC", { fields: { TIPO: "local", NOME: L("ajudante", "helper", "ayudante"), SIG: "()" } }),
      B("pz_do"),
    ]),
    cat("io", prontas("io")),
    cat("sensing", prontas("sensing")),
  ];
  for (const k of ["turtle", "screen", "sound", "file", "other"]) if (prontas(k).length) categorias.push(cat(k, prontas(k)));
  categorias.push(...extras);
  categorias.push(cat("raw", [B("pz_raw", { fields: { CODIGO: "" } }), B("pz_rawexpr", { fields: { CODIGO: "" } }), B("pz_nota", { fields: { TEXTO: L("comentário", "comment", "comentario") } })]));
  return { kind: "categoryToolbox", contents: filtrar(categorias.filter((c) => c.contents.length), ocultar) };
}

// ------------------------------------------------------------
// Categorias com bolinha colorida, como no Scratch 3
// ------------------------------------------------------------
class CategoriaScratch extends Blockly.ToolboxCategory {
  override addColourBorder_(cor: string) { this.rowDiv_?.style.setProperty("--pz-cat", cor); }
  override createIconDom_() { const s = document.createElement("span"); s.className = "pz-bolinha"; return s; }
  override setSelected(sel: boolean) { this.rowDiv_?.classList.toggle("pz-sel", sel); super.setSelected(sel); if (this.rowDiv_) this.rowDiv_.style.backgroundColor = ""; }
}
let categoriaRegistrada = false;
// ------------------------------------------------------------
// Menu do botão direito: extrair e duplicar
// ------------------------------------------------------------
const MENU: Record<string, Record<Lang, string>> = {
  extrair: { pt: "Extrair só este bloco", en: "Extract only this block", es: "Extraer solo este bloque" },
  dupUm: { pt: "Duplicar só este bloco", en: "Duplicate only this block", es: "Duplicar solo este bloque" },
  dupTudo: { pt: "Duplicar daqui para baixo", en: "Duplicate from here down", es: "Duplicar desde aquí hacia abajo" },
};

function duplicar(bloco: Blockly.BlockSvg, comAbaixo: boolean) {
  const ws = bloco.workspace;
  const st = Blockly.serialization.blocks.save(bloco, { addCoordinates: true, addNextBlocks: comAbaixo, saveIds: false }) as any;
  st.x = (st.x ?? 0) + 30;
  st.y = (st.y ?? 0) + 30;
  Blockly.Events.setGroup(true);
  try {
    const novo = Blockly.serialization.blocks.append(st, ws) as Blockly.BlockSvg;
    novo.select();
  } finally { Blockly.Events.setGroup(false); }
}

function registrarMenu() {
  const R = Blockly.ContextMenuRegistry.registry;
  // o "Duplicar" padrão dá lugar às duas opções abaixo
  if (R.getItem("blockDuplicate")) R.unregister("blockDuplicate");
  const comando = (b: Blockly.BlockSvg) => !!b.previousConnection || !!b.nextConnection;
  R.register({
    id: "pz_extrair",
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    displayText: () => MENU.extrair[ATUAL.lang],
    weight: 0,
    preconditionFn: (sc: any) => {
      const b = sc.block as Blockly.BlockSvg;
      if (b.isInFlyout || !comando(b)) return "hidden";
      // só faz sentido se o bloco estiver numa pilha (tem bloco acima ou abaixo)
      return b.getPreviousBlock() || b.getNextBlock() ? "enabled" : "disabled";
    },
    callback: (sc: any) => {
      const b = sc.block as Blockly.BlockSvg;
      Blockly.Events.setGroup(true);
      try {
        const xy = b.getRelativeToSurfaceXY();
        // tira o bloco e fecha o buraco na pilha (o de baixo sobe)
        b.unplug(true);
        b.moveTo(new Blockly.utils.Coordinate(xy.x + 40, xy.y + 20));
        b.select();
      } finally { Blockly.Events.setGroup(false); }
    },
  } as any);
  R.register({
    id: "pz_dup_um",
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    displayText: () => MENU.dupUm[ATUAL.lang],
    weight: 1,
    preconditionFn: (sc: any) => (sc.block.isInFlyout || !sc.block.isDuplicatable() ? "hidden" : "enabled"),
    callback: (sc: any) => duplicar(sc.block, false),
  } as any);
  R.register({
    id: "pz_dup_tudo",
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    displayText: () => MENU.dupTudo[ATUAL.lang],
    weight: 2,
    preconditionFn: (sc: any) => (sc.block.isInFlyout || !sc.block.getNextBlock() || !sc.block.isDuplicatable() ? "hidden" : "enabled"),
    callback: (sc: any) => duplicar(sc.block, true),
  } as any);
  // comentários ficam nos blocos cinzas "--", não dentro dos blocos
  if (R.getItem("blockComment")) R.unregister("blockComment");
}

function prepararEstilos() {
  if (categoriaRegistrada) return;
  registrarMenu();
  Blockly.registry.register(Blockly.registry.Type.TOOLBOX_ITEM, Blockly.ToolboxCategory.registrationName, CategoriaScratch, true);
  const st = document.createElement("style"); st.textContent = CSS_TOOLBOX; document.head.appendChild(st);
  categoriaRegistrada = true;
}

const CSS_TOOLBOX = `
.blocklyToolbox { padding: 0 !important; }
.blocklyToolboxCategory { margin: 0; }
.blocklyToolboxCategory .blocklyTreeRow, .blocklyToolboxCategoryContainer > .blocklyToolboxCategory { height: auto !important; line-height: 1.15 !important; padding: 7px 2px !important; margin: 0 !important; border: 0 !important; display: flex; flex-direction: column; align-items: center; width: 74px; box-sizing: border-box; cursor: pointer; }
.blocklyTreeRowContentContainer, .blocklyToolboxCategoryContainer .blocklyToolboxCategory > div { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.pz-bolinha { width: 20px; height: 20px; border-radius: 50%; background: var(--pz-cat); border: 1px solid rgba(0,0,0,.18); display: block; }
.blocklyTreeLabel, .blocklyToolboxCategoryLabel { font: 600 10.5px/1.15 system-ui, sans-serif !important; text-align: center; white-space: normal !important; word-break: normal; overflow-wrap: normal; hyphens: none; max-width: 70px; padding: 0 !important; }
.pz-sel { background: rgba(127,127,127,.18) !important; }
.pz-sel .blocklyTreeLabel, .pz-sel .blocklyToolboxCategoryLabel { color: inherit; }
`;

// ------------------------------------------------------------
// Editor
// ------------------------------------------------------------
export interface BlocksEditorOptions {
  lang?: Lang;
  extensions?: Extension[];
  dark?: boolean;
  /** Chamado (com atraso curto) quando o aluno muda os blocos. */
  onChange?: () => void;
  /** Categorias a mais na caixa de blocos (ex.: componentes de um app). Recebe o idioma. */
  extraCategorias?: (lang: Lang) => any[];
  /** Blocos escondidos da caixa (o código com eles continua valendo). */
  ocultar?: Ocultar;
  /** Caixa de blocos feita pelo anfitrião (ex.: só os blocos de uma fase de jogo). Substitui a padrão. */
  toolbox?: (reg: Registry, lang: Lang) => any;
  /** Opções extras do Blockly.inject (ex.: caixa horizontal embaixo no celular). */
  injecao?: Record<string, any>;
}

export interface BlocksEditor {
  workspace: Blockly.WorkspaceSvg;
  /** Código → blocos. Com erro de leitura, os blocos não mudam e os erros voltam. */
  setCode(code: string): { ok: boolean; diagnostics: any[]; livres: number };
  /** Blocos → código formatado. */
  getCode(): { code: string; diagnostics: any[]; vazios: number };
  setLang(lang: Lang): void;
  setDark(dark: boolean): void;
  resize(): void;
  undo(): void;
  redo(): void;
  zoom(d: number): void;
  center(): void;
  /** Troca as extensões (ex.: componentes do app mudaram) e refaz a caixa de blocos. */
  setExtensions(exts: Extension[]): void;
  /** Fecha a paleta aberta, menus e campos em edição. */
  fecharPaleta(): void;
  dispose(): void;
}

export function createBlocksEditor(parent: HTMLElement, o: BlocksEditorOptions = {}): BlocksEditor {
  registrarBlocos();
  prepararEstilos();
  let lang: Lang = o.lang ?? "pt";
  let exts = o.extensions ?? [];
  const extras = () => o.extraCategorias?.(lang) ?? [];
  let reg = new Registry(exts);
  ATUAL.lang = lang;
  ATUAL.reg = reg;
  Blockly.setLocale(MSGS[lang].default ?? MSGS[lang]);
  const temas = { claro: criarTema(false), escuro: criarTema(true) };
  const caixa = () => (o.toolbox ? o.toolbox(reg, lang) : criarToolbox(reg, lang, extras(), o.ocultar));
  const toque = matchMedia("(pointer: coarse)").matches;
  const estreito = () => parent.clientWidth < 520;

  const ws = Blockly.inject(parent, {
    renderer: "zelos",
    plugins: { connectionChecker: VERIFICADOR },
    theme: o.dark ? temas.escuro : temas.claro,
    toolbox: caixa(),
    trashcan: false,
    sounds: false,
    media: "data:,",
    zoom: { controls: false, wheel: true, startScale: estreito() ? 0.6 : 0.75, maxScale: 2, minScale: 0.3, scaleSpeed: 1.15, pinch: true },
    move: { scrollbars: true, drag: true, wheel: !toque },
    grid: { spacing: 40, length: 2, colour: o.dark ? "#2a2f45" : "#e3e5ee", snap: false },
    oneBasedIndex: true,
    comments: false,
    maxTrashcanContents: 0,
    ...(o.injecao ?? {}),
  });

  let timer: any = 0;
  ws.addChangeListener((e: any) => {
    if (e.isUiEvent || CARREGANDO.ativo) return;
    clearTimeout(timer);
    timer = setTimeout(() => o.onChange?.(), 300);
  });

  function carregar(state: WorkspaceState) {
    ws.hideChaff();
    (ws.getToolbox() as any)?.clearSelection?.();
    CARREGANDO.ativo = true;
    Blockly.Events.disable();
    try {
      ws.clear();
      Blockly.serialization.workspaces.load(state as any, ws);
    } finally {
      Blockly.Events.enable();
      CARREGANDO.ativo = false;
    }
    ws.clearUndo();
    // pilhas uma embaixo da outra, na ordem do código
    ws.cleanUp();
    ws.scrollCenter();
    const top = ws.getTopBlocks(true)[0];
    if (top) ws.scroll(20 - top.getRelativeToSurfaceXY().x * ws.scale, 20 - top.getRelativeToSurfaceXY().y * ws.scale);
  }

  function getCode() {
    ATUAL.lang = lang;
    ATUAL.reg = reg;
    const state = Blockly.serialization.workspaces.save(ws) as any;
    // a ordem das pilhas segue a posição na tela (de cima para baixo)
    return blocosParaCodigo(state, { lang, extensions: exts });
  }

  function setCode(code: string) {
    const r = codigoParaBlocos(code, { lang, extensions: exts });
    if (!r.ok || !r.state) return { ok: false, diagnostics: r.diagnostics, livres: 0 };
    if (r.lang !== lang) setLangSemTraduzir(r.lang);
    carregar(r.state);
    return { ok: true, diagnostics: [], livres: r.livres };
  }

  function setLangSemTraduzir(l: Lang) {
    lang = l;
    ATUAL.lang = l;
    ATUAL.reg = reg;
    Blockly.setLocale(MSGS[l].default ?? MSGS[l]);
    ws.updateToolbox(caixa());
  }

  function setLang(l: Lang) {
    if (l === lang) return;
    const atual = getCode();
    setLangSemTraduzir(l);
    const t = translate(atual.code, l, { extensions: exts });
    if (t.ok && t.value) setCode(t.value);
  }

  return {
    workspace: ws,
    setCode,
    getCode,
    setLang,
    setExtensions(e) {
      exts = e;
      reg = new Registry(exts);
      ATUAL.reg = reg;
      ATUAL.lang = lang;
      ws.updateToolbox(caixa());
    },
    setDark(d) { ws.setTheme(d ? temas.escuro : temas.claro); },
    resize() { Blockly.svgResize(ws); },
    undo() { ws.undo(false); },
    redo() { ws.undo(true); },
    zoom(d) { ws.zoomCenter(d); },
    center() { ws.scrollCenter(); },
    fecharPaleta() { ws.hideChaff(); Blockly.WidgetDiv.hide(); Blockly.DropDownDiv.hideWithoutAnimation(); (ws.getToolbox() as any)?.clearSelection?.(); },
    dispose() { clearTimeout(timer); ws.dispose(); },
  };
}

export { CORES };

// ------------------------------------------------------------
// Blocos só para ver (exemplos da ajuda)
// ------------------------------------------------------------
let temasLeitura: { claro: Blockly.Theme; escuro: Blockly.Theme } | null = null;

/**
 * Desenha o código como blocos, só para leitura, do tamanho do conteúdo.
 * Devolve uma função que libera o workspace.
 */
export function renderReadOnly(div: HTMLElement, code: string, o: { lang?: Lang; extensions?: Extension[]; dark?: boolean } = {}): () => void {
  registrarBlocos();
  prepararEstilos();
  temasLeitura ??= { claro: criarTema(false), escuro: criarTema(true) };
  const antes = { lang: ATUAL.lang, reg: ATUAL.reg };
  const r = codigoParaBlocos(code, { lang: o.lang, extensions: o.extensions });
  if (!r.ok || !r.state) {
    ATUAL.lang = antes.lang; ATUAL.reg = antes.reg;
    div.textContent = "Esse exemplo não pôde virar blocos.";
    return () => {};
  }
  const escala = div.clientWidth < 420 ? 0.55 : 0.65;
  const caixa = document.createElement("div");
  caixa.className = "pz-leitura";
  caixa.style.cssText = "position:relative;width:100%;height:120px;pointer-events:none";
  div.append(caixa);
  const ws = Blockly.inject(caixa, {
    renderer: "zelos",
    theme: o.dark ? temasLeitura.escuro : temasLeitura.claro,
    readOnly: true,
    sounds: false,
    media: "data:,",
    move: { scrollbars: false, drag: false, wheel: false },
    zoom: { controls: false, wheel: false, pinch: false, startScale: escala },
  });
  CARREGANDO.ativo = true;
  Blockly.Events.disable();
  try { Blockly.serialization.workspaces.load(r.state as any, ws); } finally { Blockly.Events.enable(); CARREGANDO.ativo = false; }
  ws.cleanUp();
  // ajusta o tamanho da área ao tamanho dos blocos (com rolagem lateral se precisar)
  const bb = ws.getBlocksBoundingBox();
  const larg = (bb.right - bb.left) * escala + 24;
  const alt = (bb.bottom - bb.top) * escala + 24;
  caixa.style.height = Math.ceil(alt) + "px";
  caixa.style.width = Math.max(div.clientWidth, Math.ceil(larg)) + "px";
  Blockly.svgResize(ws);
  ws.translate(-bb.left * escala + 12, -bb.top * escala + 12);
  ATUAL.lang = antes.lang;
  ATUAL.reg = antes.reg;
  return () => ws.dispose();
}
