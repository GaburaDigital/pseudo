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
import { VERIFICADOR, ATUAL, CARREGANDO, CORES, modeloDe, categoriaDe, criarTema, registrarBlocos, tr } from "./definicoes.js";
import { ARGS, encaixes, MATEMATICA_MENU, type Arg } from "./paleta.js";
import { leveAtivo } from "../leve.js";
import { codigoParaBlocos, blocosParaCodigo, type WorkspaceState } from "./conversao.js";

export { codigoParaBlocos, blocosParaCodigo, registrarBlocos };
export type { WorkspaceState };

const MSGS: Record<Lang, any> = { pt: BlocklyPt, en: BlocklyEn, es: BlocklyEs };

// ------------------------------------------------------------
// Caixa de blocos (toolbox)
// ------------------------------------------------------------
// Números e textos entram como "sombra" (o campo branco do Scratch): soltar um
// repórter em cima não expulsa o campo, e ao tirar o repórter o campo volta.
const num = (v: number | string) => ({ shadow: { type: "pz_num", fields: { NUM: String(v) } } });
const txt = (v: string) => ({ shadow: { type: "pz_str", fields: { TEXTO: v } } });
// Variável de exemplo: bloco de verdade, com um campo guardado por baixo.
const vrN = (nome: string, v: number | string = 0) => ({ block: { type: "pz_var", fields: { NOME: nome } }, ...num(v) });
const vrT = (nome: string) => ({ block: { type: "pz_var", fields: { NOME: nome } }, ...txt("") });
// Variável onde o bloco pede um nome ou uma lista (alvo de "mude", lista do "para cada")
const vr = (nome: string) => ({ block: { type: "pz_var", fields: { NOME: nome } } });


/** Valor de exemplo de um encaixe (ver ARGS em paleta.ts). */
function encaixe(a: Arg, lang: Lang): any {
  if (a === null) return undefined;
  if (typeof a === "number") return num(a);
  if (typeof a === "string") return txt(a);
  if ("v" in a) return vr(a.v[lang]);
  return txt(a[lang]);
}

/**
 * Bloco de uma função pronta. Os encaixes e a frase vêm de paleta.ts; sem valores
 * de exemplo, usa a menor quantidade de encaixes que tem frase.
 * forma: "cmd" (encaixa na pilha) ou "rep" (repórter redondo). Padrão: pelo retorno.
 */
function blocoChamada(reg: Registry, id: string, lang: Lang, forma?: "cmd" | "rep"): any | null {
  const def = reg.def(id) as FnDef | undefined;
  if (!def || def.kind !== "fn") return null;
  let args: Arg[] | undefined = ARGS[id];
  let n = args?.length ?? 0;
  if (!args) {
    const modelo = modeloDe(id, undefined);
    const params = def.params ?? [];
    n = modelo !== undefined ? encaixes(modelo) : params.filter((p) => !p.optional).length;
    args = Array.from({ length: n }, (_, i) => (params[i]?.type === "string" ? "" : params[i]?.type === "table" ? { v: { pt: "numeros", en: "numbers", es: "numeros" } } : 0));
  }
  const inputs: Record<string, any> = {};
  args.forEach((a, i) => { const v = encaixe(a, lang); if (v) inputs["A" + i] = v; });
  const type = forma === "cmd" ? "pz_callS" : forma === "rep" ? "pz_call" : def.returns ? "pz_call" : "pz_callS";
  return { kind: "block", type, extraState: { fn: "", id, n }, inputs };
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
  // pares/ipares/proximo são usados pelo "para i, v em"; as de matemática de um número ficam no menu do "arredonde"
  const usadas = new Set<string>(["pairs", "ipairs", "next", "pcall", "table.unpack", "turtle.position", ...MATEMATICA_MENU]);
  /** Bloco de função pronta (marca como usada para não repetir no fim da categoria). */
  const fn = (id: string, forma?: "cmd" | "rep") => { usadas.add(id); return blocoChamada(reg, id, lang, forma); };
  /** Título de seção dentro da categoria. */
  const secao = (pt: string, en: string, es: string) => ({ kind: "label", text: L(pt, en, es), "web-class": "pz-secao" });
  /** Constante de módulo (matematica.pi, tela.largura...). */
  const constante = (id: string) => {
    const d: any = reg.def(id);
    if (!d) return null;
    const mod: any = reg.def(id.slice(0, id.indexOf(".")));
    return B("pz_var", { fields: { NOME: `${mod.names[lang]}.${d.names[lang]}` }, extraState: { id } });
  };
  /** Bloco "funcao nome(params)" com o nome especial dos jogos (carregar, atualizar...). */
  const funcaoJogo = (nomes: [string, string, string], sig: string) =>
    B("pz_funcC", { fields: { TIPO: "global", NOME: L(...nomes), SIG: sig } });

  const evs = [...reg.events.values()];
  const cat = (key: string, contents: any[]) => ({ kind: "category", name: tr(key), categorystyle: "pz_" + key, contents: contents.filter(Boolean) });

  const categorias = [
    cat("events", [
      B("pz_when", { fields: { EVENTO: "start" } }),
      B("pz_when", { fields: { EVENTO: "key" }, extraState: { arg: true }, inputs: { ARG: txt(L("espaco", "space", "espacio")) } }),
      B("pz_when", { fields: { EVENTO: "clicked" } }),
      B("pz_when", { fields: { EVENTO: "message" }, extraState: { arg: true }, inputs: { ARG: txt(L("mensagem1", "message1", "mensaje1")) } }),
      ...evs.filter((e) => !["start", "key", "clicked", "message"].includes(e.id)).map((e) =>
        B("pz_when", { fields: { EVENTO: e.id }, ...(e.params?.length || ["timer_above", "loudness_above"].includes(e.id) ? { extraState: { arg: true }, inputs: { ARG: num(10) } } : {}) })),
      fn("broadcast"), fn("broadcast_and_wait"),
    ]),
    cat("control", [
      fn("wait"),
      B("pz_times", { inputs: { N: num(10) } }),
      B("pz_forever"),
      B("pz_if", { inputs: { COND0: { block: { type: "pz_compare", fields: { OP: ">" }, inputs: { A: vrN("x"), B: num(5) } } } } }),
      B("pz_if", { extraState: { elseifs: 0, senao: true } }),
      B("pz_wait_until"),
      B("pz_until_scratch"),
      B("pz_while"),
      B("pz_for", { fields: { VAR: "i" }, inputs: { INI: num(1), FIM: num(10) } }),
      B("pz_foreach", { fields: { VARS: "i, v" }, inputs: { LISTA: vr(L("numeros", "numbers", "numeros")) } }),
      B("pz_repeat"),
      B("pz_break"),
      B("pz_continue"),
      fn("stop_all"), fn("stop_script"),
      fn("create_clone"), fn("delete_clone"),
      fn("error"), fn("assert"),
    ]),
    // Operadores, texto e matemática juntos, em seções
    cat("operators", [
      secao("Contas", "Arithmetic", "Cuentas"),
      B("pz_arith", { fields: { OP: "+" }, inputs: { A: num(1), B: num(2) } }),
      B("pz_arith", { fields: { OP: "-" }, inputs: { A: num(5), B: num(2) } }),
      B("pz_arith", { fields: { OP: "*" }, inputs: { A: num(3), B: num(4) } }),
      B("pz_arith", { fields: { OP: "/" }, inputs: { A: num(10), B: num(2) } }),
      B("pz_arith", { fields: { OP: "%" }, inputs: { A: num(10), B: num(3) } }),
      fn("math.random"),
      secao("Comparações", "Comparisons", "Comparaciones"),
      B("pz_compare", { fields: { OP: ">" }, inputs: { A: num(5), B: num(3) } }),
      B("pz_compare", { fields: { OP: "<" }, inputs: { A: num(3), B: num(5) } }),
      B("pz_compare", { fields: { OP: "==" }, inputs: { A: num(1), B: num(1) } }),
      secao("Lógica", "Logic", "Lógica"),
      B("pz_logic", { fields: { OP: "and" } }),
      B("pz_logic", { fields: { OP: "or" } }),
      B("pz_unary", { fields: { OP: "not" } }),
      B("pz_bool", { fields: { VAL: "true" } }),
      B("pz_nil"),
      B("pz_ifexpr"),
      secao("Texto", "Text", "Texto"),
      B("pz_concat", { inputs: { A: txt(L("Olá, ", "Hello, ", "Hola, ")), B: txt(L("mundo", "world", "mundo")) } }),
      B("pz_interp", { extraState: { partes: [L("Pontos: ", "Score: ", "Puntos: "), null, ""] }, fields: { T0: L("Pontos: ", "Score: ", "Puntos: "), T2: "" }, inputs: { E1: vrT(L("pontos", "score", "puntos")) } }),
      fn("string.len"), fn("string.letter"), fn("string.sub"),
      fn("string.upper"), fn("string.lower"),
      fn("string.contains"), fn("string.starts_with"), fn("string.ends_with"), fn("string.find"),
      fn("string.replace"), fn("string.split"), fn("string.rep"), fn("string.reverse"), fn("string.trim"),
      fn("string.format"), fn("string.byte"), fn("string.char"),
      fn("tostring"), fn("tonumber"), fn("typeof"),
      secao("Matemática", "Math", "Matemáticas"),
      fn("math.round"),
      fn("math.min"), fn("math.max"), fn("math.clamp"), fn("math.atan2"),
      constante("math.pi"), constante("math.huge"),
    ]),
    cat("variables", [
      B("pz_local", { fields: { NOME: L("pontos", "score", "puntos") }, inputs: { VALOR: num(0) } }),
      B("pz_set", { fields: { OP: "=" }, inputs: { ALVO: vr(L("pontos", "score", "puntos")), VALOR: num(10) } }),
      B("pz_set", { fields: { OP: "+=" }, inputs: { ALVO: vr(L("pontos", "score", "puntos")), VALOR: num(1) } }),
      B("pz_var", { fields: { NOME: L("pontos", "score", "puntos") } }),
      B("pz_setmulti", { fields: { ALVOS: "a, b" }, extraState: { n: 2 }, inputs: { V0: vrN("b"), V1: vrN("a") } }),
      B("pz_campo", { fields: { NOME: "x" }, inputs: { V: num(0) } }),
      B("pz_member", { fields: { CAMPO: "x" }, inputs: { OBJ: vr(L("jogador", "player", "jugador")) } }),
    ]),
    cat("lists", [
      secao("Criar", "Create", "Crear"),
      B("pz_local", { fields: { NOME: L("numeros", "numbers", "numeros") }, inputs: { VALOR: { block: { type: "pz_table", extraState: { n: 3 }, inputs: { V0: num(10), V1: num(20), V2: num(30) } } } } }),
      B("pz_table", { extraState: { n: 0 } }),
      B("pz_table", { extraState: { n: 2 }, inputs: {
        V0: { block: { type: "pz_campo", fields: { NOME: "x" }, inputs: { V: num(0) } } },
        V1: { block: { type: "pz_campo", fields: { NOME: "y" }, inputs: { V: num(0) } } } } }),
      B("pz_campo", { fields: { NOME: L("nome", "name", "nombre") }, inputs: { V: txt(L("Ana", "Ana", "Ana")) } }),
      B("pz_campo_chave", { inputs: { K: txt(L("vermelho", "red", "rojo")), V: num(3) } }),
      fn("table.create"),
      secao("Mudar", "Change", "Cambiar"),
      fn("table.insert"), fn("table.remove", "cmd"), fn("table.sort"), fn("table.clear"),
      secao("Consultar", "Read", "Consultar"),
      B("pz_index", { inputs: { OBJ: vr(L("numeros", "numbers", "numeros")), CHAVE: num(1) } }),
      fn("table.size"), fn("table.contains"), fn("table.find"), fn("table.pick"), fn("table.concat"),
    ]),
    cat("functions", [
      B("pz_func", { fields: { TIPO: "local", NOME: L("dobro", "double", "doble"), SIG: "(n)" } }),
      B("pz_return", { extraState: { n: 1 }, inputs: { V0: { block: { type: "pz_arith", fields: { OP: "*" }, inputs: { A: vrN("n"), B: num(2) } } } } }),
      B("pz_callS", { extraState: { fn: L("dobro", "double", "doble"), id: "", n: 1 }, fields: { FN: L("dobro", "double", "doble") }, inputs: { A0: num(5) } }),
      B("pz_call", { extraState: { fn: L("dobro", "double", "doble"), id: "", n: 1 }, fields: { FN: L("dobro", "double", "doble") }, inputs: { A0: num(5) } }),
      B("pz_funcexpr", { fields: { SIG: "()" } }),
      B("pz_methodS", { fields: { NOME: L("metodo", "method", "metodo") }, inputs: { OBJ: vr("obj") } }),
      B("pz_funcC", { fields: { TIPO: "local", NOME: L("ajudante", "helper", "ayudante"), SIG: "()" } }),
      B("pz_do"),
    ]),
    cat("io", [
      secao("Escrever e perguntar", "Print and ask", "Escribir y preguntar"),
      fn("print"), fn("ask"),
      secao("Arquivos", "Files", "Archivos"),
      fn("file.write"), fn("file.append"), fn("file.read"), fn("file.lines"),
      fn("file.exists"), fn("file.delete"), fn("file.list"),
    ]),
    cat("sensing", [
      secao("Teclado e mouse", "Keyboard and mouse", "Teclado y ratón"),
      fn("turtle.key_down"), fn("screen.mouse_x"), fn("screen.mouse_y"), fn("screen.mouse_down"),
      secao("Tempo", "Time", "Tiempo"),
      fn("time.timer"), fn("time.reset_timer"), fn("time.now"),
      secao("Data e hora", "Date and time", "Fecha y hora"),
      (usadas.add("time.current"), reg.def("time.current") ? B("pz_atual", { fields: { PARTE: "year" } }) : null),
      fn("time.date"),
    ]),
    cat("turtle", [
      secao("Movimento", "Motion", "Movimiento"),
      fn("turtle.forward"), fn("turtle.back"), fn("turtle.right"), fn("turtle.left"),
      fn("turtle.goto"), fn("turtle.setx"), fn("turtle.sety"), fn("turtle.setheading"), fn("turtle.home"),
      secao("Caneta", "Pen", "Lápiz"),
      fn("turtle.pendown"), fn("turtle.penup"), fn("turtle.pencolor"), fn("turtle.pensize", "cmd"),
      fn("turtle.fillcolor"), fn("turtle.begin_fill"), fn("turtle.end_fill"), fn("turtle.color"),
      secao("Desenho", "Drawing", "Dibujo"),
      fn("turtle.circle"), fn("turtle.dot"), fn("turtle.stamp"), fn("turtle.write"),
      fn("turtle.bgcolor"), fn("turtle.clear"), fn("turtle.reset"),
      secao("Aparência", "Looks", "Apariencia"),
      fn("turtle.showturtle"), fn("turtle.hideturtle"), fn("turtle.shape", "cmd"), fn("turtle.speed", "cmd"),
      secao("Valores", "Values", "Valores"),
      fn("turtle.xcor"), fn("turtle.ycor"), fn("turtle.heading"),
      fn("turtle.distance"), fn("turtle.towards"), fn("turtle.isdown"), fn("turtle.isvisible"), fn("turtle.Turtle"),
    ]),
    cat("screen", reg.def("screen.rectangle") ? [
      secao("Jogo", "Game", "Juego"),
      funcaoJogo(["carregar", "load", "cargar"], "()"),
      funcaoJogo(["atualizar", "update", "actualizar"], "(dt)"),
      funcaoJogo(["desenhar", "draw", "dibujar"], "()"),
      funcaoJogo(["ao_apertar_tecla", "keypressed", "al_presionar_tecla"], L("(tecla)", "(key)", "(tecla)")),
      funcaoJogo(["ao_clicar", "mousepressed", "al_hacer_clic"], "(x, y)"),
      constante("screen.width"), constante("screen.height"),
      secao("Formas", "Shapes", "Formas"),
      fn("screen.rectangle"), fn("screen.circle"), fn("screen.ellipse"), fn("screen.triangle"),
      fn("screen.line"), fn("screen.point"), fn("screen.arc"), fn("screen.polygon"),
      fn("screen.text"), fn("screen.text_width"), fn("screen.pixels"),
      secao("Cores", "Colors", "Colores"),
      fn("screen.background"), fn("screen.color"), fn("screen.line_width"), fn("screen.clear"),
      secao("Teclado e mouse", "Keyboard and mouse", "Teclado y ratón"),
      blocoChamada(reg, "turtle.key_down", lang), blocoChamada(reg, "screen.mouse_x", lang), blocoChamada(reg, "screen.mouse_y", lang), blocoChamada(reg, "screen.mouse_down", lang),
      secao("Colisão e distância", "Collision and distance", "Colisión y distancia"),
      fn("screen.collide"), fn("screen.distance"),
      secao("Mover e girar o desenho", "Move and rotate the drawing", "Mover y girar el dibujo"),
      fn("screen.push"), fn("screen.translate"), fn("screen.rotate"), fn("screen.scale"), fn("screen.pop"),
    ] : []),
    cat("sound", [
      secao("Tocar", "Play", "Tocar"),
      fn("sound.note"), fn("sound.rest"), fn("sound.frequency"), fn("sound.effect"), fn("sound.say"),
      secao("Ajustes", "Settings", "Ajustes"),
      fn("sound.instrument"), fn("sound.volume"), fn("sound.stop"),
    ]),
  ];
  // Funções que não estão na lista acima (extensões de quem embute o PSEUDO) entram no fim da sua categoria.
  const indice = new Map(categorias.map((c) => [c.categorystyle.slice(3), c]));
  const outras: any[] = [];
  for (const id of [...reg.globals.values()].flatMap((d) => (d.kind === "module" ? d.members.map((m) => m.id) : [d.id]))) {
    if (usadas.has(id) || reg.def(id)?.kind !== "fn") continue;
    let c = categoriaDe(id);
    if (c === "math" || c === "text") c = "operators";
    const b = blocoChamada(reg, id, lang);
    if (!b) continue;
    if (indice.has(c)) indice.get(c)!.contents.push(b);
    else if (c !== "app") outras.push(b);
  }
  if (outras.length) categorias.push(cat("other", outras));
  categorias.push(...extras);
  categorias.push(cat("raw", [B("pz_raw", { fields: { CODIGO: "" } }), B("pz_rawexpr", { fields: { CODIGO: "" } }), B("pz_nota", { fields: { TEXTO: L("comentário", "comment", "comentario") } })]));
  // categoria só com títulos de seção (ex.: sem a biblioteca) não aparece
  const temBloco = (c: any) => c.contents.some((x: any) => x.kind === "block");
  return { kind: "categoryToolbox", contents: filtrar(categorias.filter(temBloco), ocultar).filter(temBloco) };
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
    // sem grade no modo super otimizado (o padrão de pontos pesa em celulares fracos)
    grid: leveAtivo() ? undefined : { spacing: 40, length: 2, colour: o.dark ? "#2a2f45" : "#e3e5ee", snap: false },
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
