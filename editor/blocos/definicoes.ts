// Blocos do PSEUDO (Blockly com renderizador "zelos", visual do Scratch 3).
// Os textos dos blocos usam as mesmas palavras do código no idioma atual
// (se, entao, repita ... vezes), para a passagem de blocos para texto ser natural.

import * as Blockly from "blockly/core";
import { FieldMultilineInput } from "@blockly/field-multilineinput";
import { KEYWORDS, CONTEXTUAL, type Lang } from "../../src/lexicon.js";
import type { Registry } from "../../src/registry.js";

// ------------------------------------------------------------
// Idioma e registro atuais (os blocos leem isto ao serem criados)
// ------------------------------------------------------------
export const ATUAL: { lang: Lang; reg?: Registry } = { lang: "pt" };
const kw = (id: string) => KEYWORDS[id][ATUAL.lang];
const ctxw = (id: string) => CONTEXTUAL[id][ATUAL.lang];

const T: Record<string, Record<Lang, string>> = {
  code: { pt: "código", en: "code", es: "código" },
  expr: { pt: "expressão", en: "expression", es: "expresión" },
  events: { pt: "Eventos", en: "Events", es: "Eventos" },
  control: { pt: "Controle", en: "Control", es: "Control" },
  operators: { pt: "Operadores", en: "Operators", es: "Operadores" },
  math: { pt: "Matemática", en: "Math", es: "Matemáticas" },
  text: { pt: "Texto", en: "Text", es: "Texto" },
  variables: { pt: "Variáveis", en: "Variables", es: "Variables" },
  lists: { pt: "Listas e tabelas", en: "Lists & tables", es: "Listas y tablas" },
  functions: { pt: "Funções", en: "Functions", es: "Funciones" },
  io: { pt: "Entrada e saída", en: "Input & output", es: "Entrada y salida" },
  sensing: { pt: "Sensores e tempo", en: "Sensing & time", es: "Sensores y tiempo" },
  turtle: { pt: "Tartaruga", en: "Turtle", es: "Tortuga" },
  screen: { pt: "Tela", en: "Screen", es: "Pantalla" },
  sound: { pt: "Som", en: "Sound", es: "Sonido" },
  file: { pt: "Arquivos", en: "Files", es: "Archivos" },
  raw: { pt: "Código livre", en: "Free code", es: "Código libre" },
  other: { pt: "Extensões", en: "Extensions", es: "Extensiones" },
};
export const tr = (k: string) => T[k]?.[ATUAL.lang] ?? k;

// ------------------------------------------------------------
// Cores do Scratch 3 (primária, secundária, terciária)
// ------------------------------------------------------------
export const CORES: Record<string, [string, string, string]> = {
  events: ["#FFBF00", "#E6AC00", "#CC9900"],
  control: ["#FFAB19", "#EC9C13", "#CF8B17"],
  operators: ["#59C059", "#46B946", "#389438"],
  math: ["#59C059", "#46B946", "#389438"],
  text: ["#40BF4A", "#389438", "#2E7D32"],
  variables: ["#FF8C1A", "#FF8000", "#DB6E00"],
  lists: ["#FF661A", "#FF5500", "#E64D00"],
  functions: ["#FF6680", "#FF4D6A", "#FF3355"],
  io: ["#9966FF", "#855CD6", "#774DCB"],
  sensing: ["#5CB1D6", "#47A8D1", "#2E8EB8"],
  turtle: ["#0FBD8C", "#0DA57A", "#0B8E69"],
  screen: ["#4C97FF", "#4280D7", "#3373CC"],
  sound: ["#CF63CF", "#C94FC9", "#BD42BD"],
  file: ["#D6913C", "#C27C2A", "#A86A20"],
  raw: ["#7C8494", "#6B7280", "#4B5563"],
  other: ["#0FBDBD", "#0DA5A5", "#0B8E8E"],
};

export function criarTema(escuro: boolean): Blockly.Theme {
  const blockStyles: Record<string, any> = {};
  const categoryStyles: Record<string, any> = {};
  for (const [k, [a, b, c]] of Object.entries(CORES)) {
    blockStyles["pz_" + k] = { colourPrimary: a, colourSecondary: b, colourTertiary: c };
    categoryStyles["pz_" + k] = { colour: a };
  }
  return Blockly.Theme.defineTheme(escuro ? "pseudo-escuro" : "pseudo-claro", {
    name: escuro ? "pseudo-escuro" : "pseudo-claro",
    base: Blockly.Themes.Classic,
    blockStyles,
    categoryStyles,
    componentStyles: escuro
      ? { workspaceBackgroundColour: "#161925", toolboxBackgroundColour: "#1b1e29", toolboxForegroundColour: "#e8eaf2", flyoutBackgroundColour: "#20243a", flyoutForegroundColour: "#e8eaf2", flyoutOpacity: 0.97, scrollbarColour: "#4a5068", insertionMarkerColour: "#ffffff", insertionMarkerOpacity: 0.3 }
      : { workspaceBackgroundColour: "#F9F9F9", toolboxBackgroundColour: "#ffffff", toolboxForegroundColour: "#575E75", flyoutBackgroundColour: "#F0F1F7", flyoutForegroundColour: "#575E75", flyoutOpacity: 0.97, scrollbarColour: "#CECDCE", insertionMarkerColour: "#000000", insertionMarkerOpacity: 0.2 },
    fontStyle: { family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", weight: "600", size: 12 },
    startHats: true,
  });
}

/** Categoria (estilo) de uma função pronta pelo seu id canônico. */
export function categoriaDe(id: string | undefined): string {
  if (!id) return "functions";
  const [mod] = id.split(".");
  if (id === "print" || id === "ask") return "io";
  if (["wait", "stop_all", "stop_script", "create_clone", "delete_clone", "pcall", "error", "assert"].includes(id)) return "control";
  if (["broadcast", "broadcast_and_wait"].includes(id)) return "events";
  if (["tonumber", "tostring", "typeof"].includes(id)) return "operators";
  if (["pairs", "ipairs", "next"].includes(id)) return "lists";
  if (id === "turtle.key_down") return "sensing";
  const extDef = ATUAL.reg?.extCategory.get(id)?.ext as any;
  if (extDef?.categoria) return extDef.categoria;
  const ext = extDef?.id;
  // "app": funções de telas dos apps, que já aparecem na categoria Componentes
  if (ext) return ({ turtle: "turtle", screenlib: "screen", soundlib: "sound", filelib: "file", app: "app" } as Record<string, string>)[ext] ?? "other";
  const m: Record<string, string> = { math: "math", string: "text", table: "lists", time: "sensing", turtle: "turtle", screen: "screen", sound: "sound", file: "file" };
  return m[mod] ?? "other";
}

// ------------------------------------------------------------
// Botões + e − dentro dos blocos (aumentar/diminuir partes)
// ------------------------------------------------------------
const svg = (d: string) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,0.18)"/><path d="${d}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`);
const MAIS = svg("M12 6v12M6 12h12");
const MENOS = svg("M6 12h12");

function botao(src: string, alt: string, fn: (b: Blockly.Block) => void): Blockly.FieldImage {
  const f = new Blockly.FieldImage(src, 20, 20, alt, (field) => {
    const b = field.getSourceBlock();
    // na paleta os botões não fazem nada: o Blockly reaproveita esses blocos e um bloco
    // mudado ali quebrava a paleta inteira
    if (!b || b.isInFlyout || b.workspace?.isFlyout) return;
    mutar(b, () => fn(b));
  });
  return f;
}

/** Muda o formato do bloco registrando o evento (para desfazer funcionar). */
export function mutar(b: Blockly.Block, fn: () => void) {
  const antes = JSON.stringify((b as any).saveExtraState?.() ?? null);
  fn();
  const depois = JSON.stringify((b as any).saveExtraState?.() ?? null);
  if (antes !== depois && Blockly.Events.isEnabled()) {
    Blockly.Events.fire(new (Blockly.Events.get(Blockly.Events.BLOCK_CHANGE))(b, "mutation", null, antes, depois));
  }
}

/** Remove uma entrada guardando o bloco ligado nela (para reconectar se ela voltar). */
function tirar(b: Blockly.Block, nome: string) {
  if (b.getInput(nome)) b.removeInput(nome);
}

// ------------------------------------------------------------
// Definições
// ------------------------------------------------------------
type Def = Blockly.Block & Record<string, any>;
const B = Blockly.Blocks as Record<string, any>;

const stmt = (b: Blockly.Block, estilo: string) => { b.setPreviousStatement(true); b.setNextStatement(true); b.setStyle("pz_" + estilo); };
const expr = (b: Blockly.Block, estilo: string) => { b.setOutput(true); b.setStyle("pz_" + estilo); };
const texto = (v: string) => new Blockly.FieldTextInput(v);

/**
 * Os blocos "campo" (x = 0) só podem entrar nos encaixes de uma tabela { }.
 * Em qualquer outro lugar viraria código inválido.
 */
class VerificadorPseudo extends Blockly.ConnectionChecker {
  override doTypeChecks(a: Blockly.Connection, b: Blockly.Connection): boolean {
    const saida = a.type === Blockly.ConnectionType.OUTPUT_VALUE ? a : b.type === Blockly.ConnectionType.OUTPUT_VALUE ? b : null;
    const entrada = saida === a ? b : a;
    if (saida && saida.getSourceBlock().type.startsWith("pz_campo")) return entrada.getSourceBlock().type === "pz_table";
    return super.doTypeChecks(a, b);
  }
}
export const VERIFICADOR = "pz_verificador";

export function registrarBlocos() {
  if (B.pz_local) return;
  Blockly.registry.register(Blockly.registry.Type.CONNECTION_CHECKER, VERIFICADOR, VerificadorPseudo, true);

  // ---------- variáveis ----------
  // local x = valor  (também "local a, b = 1, 2": os nomes ficam no mesmo campo)
  B.pz_local = {
    init(this: Def) {
      this.tipo = "";
      this.n = 1;
      this.appendDummyInput("CAB").appendField(kw("local")).appendField(texto("x"), "NOME").appendField("", "TIPO_TXT");
      this.appendDummyInput("BOTOES")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).n++; (b as Def).atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { if ((b as Def).n > 0) (b as Def).n--; (b as Def).atualizar(); }), "MENOS");
      stmt(this, "variables");
      this.setInputsInline(true);
      this.atualizar();
    },
    atualizar(this: Def) {
      for (let i = 0; i < this.n; i++) {
        const nome = i === 0 ? "VALOR" : "VALOR" + i;
        if (!this.getInput(nome)) { const inp = this.appendValueInput(nome); inp.appendField(i === 0 ? "=" : ","); this.moveInputBefore(nome, "BOTOES"); }
      }
      for (let i = Math.max(this.n, 1); this.getInput("VALOR" + i); i++) this.removeInput("VALOR" + i);
      if (this.n === 0) tirar(this, "VALOR");
    },
    saveExtraState(this: Def) {
      const s: any = {};
      if (this.tipo) s.tipo = this.tipo;
      if (this.n !== 1) s.n = this.n;
      return Object.keys(s).length ? s : null;
    },
    loadExtraState(this: Def, s: any) {
      this.tipo = s?.tipo ?? "";
      this.n = s?.n ?? 1;
      this.setFieldValue(this.tipo ? ": " + this.tipo : "", "TIPO_TXT");
      this.atualizar();
    },
  };
  // a, b = 1, 2  (troca de valores, várias variáveis de uma vez)
  B.pz_setmulti = {
    init(this: Def) {
      this.n = 2;
      this.appendDummyInput("CAB").appendField(texto("a, b"), "ALVOS");
      this.appendDummyInput("BOTOES")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).n++; (b as Def).atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { if ((b as Def).n > 1) (b as Def).n--; (b as Def).atualizar(); }), "MENOS");
      stmt(this, "variables");
      this.setInputsInline(true);
      this.atualizar();
    },
    atualizar(this: Def) {
      for (let i = 0; i < this.n; i++) {
        if (!this.getInput("V" + i)) { const inp = this.appendValueInput("V" + i); inp.appendField(i === 0 ? "=" : ","); this.moveInputBefore("V" + i, "BOTOES"); }
      }
      for (let i = this.n; this.getInput("V" + i); i++) this.removeInput("V" + i);
    },
    saveExtraState(this: Def) { return { n: this.n }; },
    loadExtraState(this: Def, s: any) { this.n = s?.n ?? 2; this.atualizar(); },
  };
  B.pz_set = {
    init(this: Def) {
      this.appendValueInput("ALVO");
      this.appendValueInput("VALOR").appendField(new Blockly.FieldDropdown([["=", "="], ["+=", "+="], ["-=", "-="], ["*=", "*="], ["/=", "/="], ["//=", "//="], ["%=", "%="], ["^=", "^="], ["..=", "..="]]), "OP");
      stmt(this, "variables");
      this.setInputsInline(true);
    },
  };
  // Variável: o nome pode ser escrito ou escolhido na lista das variáveis já criadas.
  B.pz_var = {
    init(this: Def) {
      this.pronto = "";
      const nome = texto("x");
      let pronto = false;
      const lista = new FieldEscolha(() => opcoesVariaveis(this), (v: string) => {
        if (!pronto || CARREGANDO.ativo) return ESCREVER;
        // "escrever outro nome": abre o campo de texto para digitar — só quando o aluno escolheu no menu.
        // Ao arrastar o bloco da caixa, o Blockly recria o bloco e reaplica esse valor; aí não abre nada
        // (no celular isso abria o teclado toda vez).
        if (v === ESCREVER) { if (lista.porUsuario) setTimeout(() => (nome as any).showEditor?.(), 0); }
        else this.setFieldValue(v, "NOME");
        return ESCREVER;
      });
      this.appendDummyInput().appendField(nome, "NOME").appendField(lista, "LISTA");
      lista.setValue(ESCREVER);
      pronto = true;
      expr(this, "variables");
    },
    // valor pronto (ex.: matematica.pi) fica com a cor da sua categoria e sem a lista
    saveExtraState(this: Def) { return this.pronto ? { id: this.pronto } : null; },
    loadExtraState(this: Def, s: any) {
      this.pronto = s?.id ?? "";
      if (this.pronto) { this.setStyle("pz_" + categoriaDe(this.pronto)); this.getField("LISTA")?.setVisible(false); }
    },
  };
  B.pz_member = {
    init(this: Def) {
      this.appendValueInput("OBJ");
      this.appendDummyInput().appendField(".").appendField(texto("campo"), "CAMPO");
      expr(this, "variables");
      this.setInputsInline(true);
    },
  };
  B.pz_index = {
    init(this: Def) {
      this.appendValueInput("OBJ");
      this.appendValueInput("CHAVE").appendField("[");
      this.appendDummyInput().appendField("]");
      expr(this, "lists");
      this.setInputsInline(true);
    },
  };

  // ---------- valores ----------
  B.pz_num = { init(this: Def) { this.appendDummyInput().appendField(texto("0"), "NUM"); expr(this, "operators"); } };
  B.pz_str = { init(this: Def) { this.appendDummyInput().appendField("“").appendField(texto(""), "TEXTO").appendField("”"); expr(this, "text"); } };
  B.pz_bool = {
    init(this: Def) {
      this.appendDummyInput().appendField(new Blockly.FieldDropdown(() => [[kw("true"), "true"], [kw("false"), "false"]]), "VAL");
      expr(this, "operators");
    },
  };
  B.pz_nil = { init(this: Def) { this.appendDummyInput().appendField(kw("nil")); expr(this, "operators"); } };

  // ---------- operadores ----------
  const binario = (ops: string[][], estilo: string) => ({
    init(this: Def) {
      this.appendValueInput("A");
      this.appendValueInput("B").appendField(new Blockly.FieldDropdown(() => ops.map(([o, id]) => [id ? kw(id) : o, o])), "OP");
      expr(this, estilo);
      this.setInputsInline(true);
    },
  });
  B.pz_arith = binario([["+"], ["-"], ["*"], ["/"], ["//"], ["%"], ["^"]], "operators");
  B.pz_compare = binario([["=="], ["~="], ["<"], [">"], ["<="], [">="]], "operators");
  B.pz_logic = binario([["and", "and"], ["or", "or"]], "operators");
  B.pz_concat = {
    init(this: Def) { this.appendValueInput("A"); this.appendValueInput("B").appendField(".."); expr(this, "text"); this.setInputsInline(true); },
  };
  B.pz_unary = {
    init(this: Def) {
      this.appendValueInput("A").appendField(new Blockly.FieldDropdown(() => [[kw("not"), "not"], ["-", "-"], ["#", "#"]]), "OP");
      expr(this, "operators");
      this.setInputsInline(true);
    },
  };

  // ---------- controle ----------
  B.pz_if = {
    init(this: Def) {
      this.elseifs = 0;
      this.temSenao = false;
      this.appendValueInput("COND0").appendField(kw("if"));
      this.appendDummyInput("ENTAO0").appendField(kw("then"));
      this.appendStatementInput("DO0");
      this.appendDummyInput("BOTOES")
        .appendField(botao(MAIS, "+", (b) => (b as Def).mudar(1)), "MAIS")
        .appendField(botao(MENOS, "-", (b) => (b as Def).mudar(-1)), "MENOS");
      stmt(this, "control");
      this.setInputsInline(true);
      this.atualizar();
    },
    /** + acrescenta senao (e depois senaose); - tira a última parte. */
    mudar(this: Def, d: number) {
      if (d > 0) { if (!this.temSenao) this.temSenao = true; else this.elseifs++; }
      else { if (this.elseifs > 0) this.elseifs--; else this.temSenao = false; }
      this.atualizar();
    },
    atualizar(this: Def) {
      for (let i = 1; this.getInput("COND" + i); i++) { tirar(this, "COND" + i); tirar(this, "ENTAO" + i); tirar(this, "DO" + i); }
      tirar(this, "SENAO"); tirar(this, "ELSE");
      for (let i = 1; i <= this.elseifs; i++) {
        this.appendValueInput("COND" + i).appendField(kw("elseif"));
        this.appendDummyInput("ENTAO" + i).appendField(kw("then"));
        this.appendStatementInput("DO" + i);
      }
      if (this.temSenao) { this.appendDummyInput("SENAO").appendField(kw("else")); this.appendStatementInput("ELSE"); }
      this.moveInputBefore("BOTOES", null);
    },
    saveExtraState(this: Def) { return { elseifs: this.elseifs, senao: this.temSenao }; },
    loadExtraState(this: Def, s: any) { this.elseifs = s?.elseifs ?? 0; this.temSenao = !!s?.senao; this.atualizar(); },
  };
  B.pz_while = {
    init(this: Def) { this.appendValueInput("COND").appendField(kw("while")); this.appendDummyInput().appendField(kw("do")); this.appendStatementInput("DO"); stmt(this, "control"); this.setInputsInline(true); },
  };
  B.pz_repeat = {
    init(this: Def) { this.appendDummyInput().appendField(kw("repeat")); this.appendStatementInput("DO"); this.appendValueInput("COND").appendField(kw("until")); stmt(this, "control"); this.setInputsInline(true); },
  };
  B.pz_times = {
    init(this: Def) { this.appendValueInput("N").appendField(kw("repeat")); this.appendDummyInput().appendField(ctxw("times")); this.appendStatementInput("DO"); stmt(this, "control"); this.setInputsInline(true); },
  };
  B.pz_forever = {
    init(this: Def) {
      this.appendDummyInput().appendField(ATUAL.lang === "en" ? "forever" : `${kw("for")} ${ctxw("forever")}`);
      this.appendStatementInput("DO");
      stmt(this, "control");
    },
  };
  B.pz_until_scratch = {
    init(this: Def) { this.appendValueInput("COND").appendField(`${kw("repeat")} ${kw("until")}`); this.appendStatementInput("DO"); stmt(this, "control"); this.setInputsInline(true); },
  };
  B.pz_wait_until = {
    init(this: Def) { this.appendValueInput("COND").appendField(`${({ pt: "espere", en: "wait", es: "esperar" })[ATUAL.lang]} ${kw("until")}`); stmt(this, "control"); this.setInputsInline(true); },
  };
  B.pz_for = {
    init(this: Def) {
      this.temPasso = false;
      this.appendValueInput("INI").appendField(kw("for")).appendField(texto("i"), "VAR").appendField("=");
      this.appendValueInput("FIM").appendField(",");
      this.appendDummyInput("FACA").appendField(kw("do"));
      this.appendStatementInput("DO");
      stmt(this, "control");
      this.setInputsInline(true);
    },
    atualizar(this: Def) {
      if (this.temPasso && !this.getInput("PASSO")) { this.appendValueInput("PASSO").appendField(","); this.moveInputBefore("PASSO", "FACA"); }
      if (!this.temPasso) tirar(this, "PASSO");
    },
    saveExtraState(this: Def) { return this.temPasso ? { passo: true } : null; },
    loadExtraState(this: Def, s: any) { this.temPasso = !!s?.passo; this.atualizar(); },
  };
  B.pz_foreach = {
    init(this: Def) {
      this.appendValueInput("LISTA").appendField(kw("for")).appendField(texto("i, v"), "VARS").appendField(kw("in"));
      this.appendDummyInput().appendField(kw("do"));
      this.appendStatementInput("DO");
      stmt(this, "control");
      this.setInputsInline(true);
    },
  };
  B.pz_break = { init(this: Def) { this.appendDummyInput().appendField(kw("break")); this.setPreviousStatement(true); this.setStyle("pz_control"); } };
  B.pz_continue = { init(this: Def) { this.appendDummyInput().appendField(kw("continue")); this.setPreviousStatement(true); this.setStyle("pz_control"); } };
  B.pz_do = { init(this: Def) { this.appendDummyInput().appendField(kw("do")); this.appendStatementInput("DO"); stmt(this, "control"); } };

  // ---------- eventos ----------
  // "quando ... faca" é um chapéu, como no Scratch: o corpo fica pendurado embaixo.
  B.pz_when = {
    init(this: Def) {
      this.temArg = false;
      this.alvo = "";
      let campo: Blockly.FieldDropdown | null = null;
      const opcoes = () => {
        const reg = ATUAL.reg;
        let evs = reg ? [...reg.events.values()] : [];
        // quando Botao1.___: só os eventos de componentes (o "clicado" também vale)
        const b = campo?.getSourceBlock() as Def | null;
        if (b?.alvo) {
          const obj: any = objetoDe(b.alvo);
          const deles: string[] | undefined = obj?.eventos;
          evs = evs.filter((e) => (deles ? deles.includes(e.id) : !["start", "key", "message", "clone", "timer_above", "loudness_above", "frame"].includes(e.id)));
        }
        return evs.length ? evs.map((e) => [e.names[ATUAL.lang], e.id]) : [["inicio", "start"]];
      };
      campo = new Blockly.FieldDropdown(opcoes as any, (v: string) => {
        const b = campo!.getSourceBlock() as Def | null;
        if (b && !CARREGANDO.ativo && !b.alvo) mutar(b, () => { b.temArg = eventoComArg(v); b.atualizar(); });
        return v;
      });
      this.appendDummyInput("CAB").appendField(kw("when"), "QUANDO").appendField("", "ALVO").appendField(campo, "EVENTO").appendField("", "SIMPLES");
      this.appendDummyInput("FACA").appendField(kw("do"));
      this.setNextStatement(true);
      this.setStyle("pz_events");
      this.setInputsInline(true);
      this.getField("SIMPLES")!.setVisible(false);
    },
    // Versão simples para os jogos: só "quando iniciar", sem a lista de eventos (o código continua "quando inicio faca")
    simplificar(this: Def, on: boolean) {
      if (on && this.getFieldValue("EVENTO") !== "start") return;
      this.simples = on;
      const frase = ({ pt: "quando iniciar", en: "when started", es: "al iniciar" } as Record<string, string>)[ATUAL.lang] ?? "quando iniciar";
      this.getField("SIMPLES")!.setValue(frase);
      this.getField("SIMPLES")!.setVisible(on);
      for (const f of ["QUANDO", "ALVO", "EVENTO"]) this.getField(f)!.setVisible(!on);
      this.getInput("FACA")!.setVisible(!on);
      if (this.rendered) (this as any).render();
    },
    atualizar(this: Def) {
      this.setFieldValue(this.alvo ? this.alvo + "." : "", "ALVO");
      if (this.temArg && !this.alvo && !this.getInput("ARG")) { this.appendValueInput("ARG"); this.moveInputBefore("ARG", "FACA"); }
      if (!this.temArg || this.alvo) tirar(this, "ARG");
      if (this.alvo) this.setStyle("pz_" + (objetoDe(this.alvo) ? "other" : "events"));
    },
    saveExtraState(this: Def) {
      if (this.alvo) return { alvo: this.alvo };
      if (this.simples) return { simples: true };
      return this.temArg ? { arg: true } : null;
    },
    loadExtraState(this: Def, s: any) { this.temArg = !!s?.arg; this.alvo = s?.alvo ?? ""; this.atualizar(); if (s?.simples) this.simplificar(true); },
  };

  // ---------- propriedade de objeto (componente de app): Botao1.texto ----------
  B.pz_prop = {
    init(this: Def) {
      this.obj = "";
      const opcoes = () => opcoesProps(this.obj);
      this.appendDummyInput().appendField("", "OBJ").appendField(new Blockly.FieldDropdown(opcoes as any), "PROP");
      expr(this, "other");
    },
    saveExtraState(this: Def) { return { obj: this.obj }; },
    loadExtraState(this: Def, s: any) { this.obj = s?.obj ?? ""; this.setFieldValue(this.obj + ".", "OBJ"); },
  };

  // ---------- funções ----------
  // Definição de função: chapéu no nível de cima (como "defina" no Scratch)
  // e bloco em C quando está dentro de outro bloco.
  const funcao = (chapeu: boolean) => ({
    init(this: Def) {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown(() => [[`${kw("local")} ${kw("function")}`, "local"], [kw("function"), "global"]]), "TIPO")
        .appendField(texto("nome"), "NOME")
        .appendField(texto("()"), "SIG");
      if (chapeu) { this.setNextStatement(true); this.setStyle("pz_functions"); }
      else { this.appendStatementInput("DO"); stmt(this, "functions"); }
    },
  });
  B.pz_func = funcao(true);
  B.pz_funcC = funcao(false);
  B.pz_funcexpr = {
    init(this: Def) {
      this.appendDummyInput().appendField(kw("function")).appendField(texto("()"), "SIG");
      this.appendStatementInput("DO");
      expr(this, "functions");
    },
  };
  B.pz_return = {
    init(this: Def) {
      this.n = 1;
      this.appendDummyInput("CAB").appendField(kw("return"));
      this.appendDummyInput("BOTOES")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).n++; (b as Def).atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { if ((b as Def).n > 0) (b as Def).n--; (b as Def).atualizar(); }), "MENOS");
      this.setPreviousStatement(true);
      this.setStyle("pz_functions");
      this.setInputsInline(true);
      this.atualizar();
    },
    atualizar(this: Def) { ajustarArgs(this, this.n, "V"); },
    saveExtraState(this: Def) { return { n: this.n }; },
    loadExtraState(this: Def, s: any) { this.n = s?.n ?? 1; this.atualizar(); },
  };

  // ---------- chamadas (função pronta ou do aluno) ----------
  const chamada = (comoComando: boolean) => ({
    init(this: Def) {
      this.fn = "";
      this.pronto = "";
      this.n = 0;
      if (comoComando) stmt(this, "functions"); else expr(this, "functions");
      this.setInputsInline(true);
      this.montar();
    },
    montar(this: Def) {
      for (const inp of [...this.inputList]) this.removeInput(inp.name);
      const reg = ATUAL.reg;
      const def: any = this.pronto && reg ? reg.def(this.pronto) : undefined;
      this.setStyle("pz_" + (this.pronto ? categoriaDe(this.pronto) : "functions"));
      const nome = def ? nomeCompleto(this.pronto) : this.fn;
      const modelo: string | undefined = def?.block?.[ATUAL.lang] ?? modeloDe(this.pronto);
      if (def && modelo && this.n === (modelo.match(/\{\d\}/g) || []).length) {
        // texto do bloco no estilo do Scratch: "mover {0} passos"
        const partes = modelo.split(/(\{\d\})/);
        let rotulo = "";
        for (const p of partes) {
          const m = /^\{(\d)\}$/.exec(p);
          if (m) {
            const inp = this.appendValueInput("A" + m[1]);
            if (rotulo) inp.appendField(rotulo);
            rotulo = "";
          } else rotulo += p.trim() ? (rotulo ? " " : "") + p.trim() : "";
        }
        if (rotulo) this.appendDummyInput("FIM").appendField(rotulo);
        return;
      }
      const cab = this.appendDummyInput("CAB");
      if (def) {
        // funções do mesmo módulo com o mesmo jeito de chamar ficam num só bloco com lista (como no Scratch)
        const irmas = this.n >= 0 ? funcoesIrmas(this.pronto, this.n) : [];
        if (irmas.length > 1) {
          const mod = this.pronto.slice(0, this.pronto.indexOf("."));
          cab.appendField((ATUAL.reg!.def(mod) as any).names[ATUAL.lang] + ".");
          const lista = new Blockly.FieldDropdown(irmas as any, (v: string) => { if (v) this.pronto = v; return v; });
          lista.setValue(this.pronto);
          cab.appendField(lista, "FN_ID");
        } else cab.appendField(nome);
      }
      else cab.appendField(texto(this.fn || "funcao"), "FN");
      cab.appendField("(");
      for (let i = 0; i < this.n; i++) {
        const inp = this.appendValueInput("A" + i);
        if (i > 0) inp.appendField(",");
      }
      this.appendDummyInput("FIM").appendField(")")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).guardarFn(); (b as Def).n++; (b as Def).remontar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { (b as Def).guardarFn(); if ((b as Def).n > 0) (b as Def).n--; (b as Def).remontar(); }), "MENOS");
    },
    guardarFn(this: Def) { const f = this.getField("FN"); if (f) this.fn = f.getValue(); },
    remontar(this: Def) {
      // guarda os blocos ligados, remonta, e religa
      const ligados: (Blockly.Block | null)[] = [];
      for (let i = 0; i < 64; i++) { const inp = this.getInput("A" + i); if (!inp) break; ligados.push(inp.connection?.targetBlock() ?? null); }
      for (const l of ligados) l?.unplug();
      this.montar();
      ligados.forEach((l, i) => { const inp = this.getInput("A" + i); if (l && inp?.connection && l.outputConnection) inp.connection.connect(l.outputConnection); });
    },
    saveExtraState(this: Def) { this.guardarFn(); return { fn: this.fn, id: this.pronto, n: this.n }; },
    loadExtraState(this: Def, s: any) { this.fn = s?.fn ?? ""; this.pronto = s?.id ?? ""; this.n = s?.n ?? 0; this.montar(); },
  });
  B.pz_call = chamada(false);
  B.pz_callS = chamada(true);

  const metodo = (comoComando: boolean) => ({
    init(this: Def) {
      this.n = 0;
      this.appendValueInput("OBJ");
      this.appendDummyInput("CAB").appendField(":").appendField(texto("metodo"), "NOME").appendField("(");
      this.appendDummyInput("FIM").appendField(")")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).n++; (b as Def).atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { if ((b as Def).n > 0) (b as Def).n--; (b as Def).atualizar(); }), "MENOS");
      if (comoComando) stmt(this, "functions"); else expr(this, "functions");
      this.setInputsInline(true);
    },
    atualizar(this: Def) { ajustarArgs(this, this.n, "A", "FIM"); },
    saveExtraState(this: Def) { return { n: this.n }; },
    loadExtraState(this: Def, s: any) { this.n = s?.n ?? 0; this.atualizar(); },
  });
  B.pz_method = metodo(false);
  B.pz_methodS = metodo(true);

  // ---------- tabelas ----------
  // { ▢, ▢, ▢ }: cada encaixe recebe um valor ou um bloco "campo" (x = 0 / [chave] = valor).
  // Com mais de 3 itens fica em pé, um por linha.
  B.pz_table = {
    init(this: Def) {
      this.n = 0;
      this.appendDummyInput("ABRE").appendField("{");
      this.appendDummyInput("FECHA").appendField("}")
        .appendField(botao(MAIS, "+", (b) => { (b as Def).n++; (b as Def).atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { const d = b as Def; if (d.n > 0) { d.soltar(d.n - 1); d.n--; d.atualizar(); } }), "MENOS");
      expr(this, "lists");
      this.setInputsInline(true);
    },
    /** O "−" não apaga o que estava no encaixe: o bloco sai e fica solto ao lado. */
    soltar(this: Def, i: number) {
      const alvo = this.getInput("V" + i)?.connection?.targetBlock();
      if (!alvo) return;
      alvo.unplug();
      if ((alvo as any).rendered) (alvo as Blockly.BlockSvg).moveBy(24, 24);
    },
    atualizar(this: Def) {
      for (let i = 0; i < this.n; i++) {
        if (!this.getInput("V" + i)) {
          const inp = this.appendValueInput("V" + i);
          if (i > 0) inp.appendField(",");
          this.moveInputBefore("V" + i, "FECHA");
        }
      }
      for (let i = this.n; this.getInput("V" + i); i++) this.removeInput("V" + i);
      this.setInputsInline(this.n <= 3);
    },
    saveExtraState(this: Def) { return { n: this.n }; },
    loadExtraState(this: Def, s: any) {
      // formato antigo ({itens: [...]}) ainda é aceito
      this.n = typeof s?.n === "number" ? s.n : Array.isArray(s?.itens) ? s.itens.length : 0;
      this.atualizar();
    },
  };

  // Campos de tabela (só encaixam dentro de { }): nome = valor e [chave] = valor
  B.pz_campo = {
    init(this: Def) {
      this.appendValueInput("V").appendField(texto("x"), "NOME").appendField("=");
      this.setOutput(true, "Campo");
      this.setStyle("pz_variables");
      this.setInputsInline(true);
      this.setTooltip(({ pt: "Campo com nome. Só encaixa dentro de uma tabela { }.", en: "Named field. Only fits inside a table { }.", es: "Campo con nombre. Solo encaja dentro de una tabla { }." })[ATUAL.lang]);
    },
  };
  B.pz_campo_chave = {
    init(this: Def) {
      this.appendValueInput("K").appendField("[");
      this.appendValueInput("V").appendField("] =");
      this.setOutput(true, "Campo");
      this.setStyle("pz_lists");
      this.setInputsInline(true);
      this.setTooltip(({ pt: "Campo com chave calculada, ex.: [\"vermelho\"] = 3. Só encaixa dentro de uma tabela { }.", en: "Field with a computed key, e.g. [\"red\"] = 3. Only fits inside a table { }.", es: "Campo con clave calculada, ej.: [\"rojo\"] = 3. Solo encaja dentro de una tabla { }." })[ATUAL.lang]);
    },
  };

  // ---------- se em uma linha ----------
  B.pz_ifexpr = {
    init(this: Def) {
      this.elseifs = 0;
      this.appendValueInput("C0").appendField(kw("if"));
      this.appendValueInput("V0").appendField(kw("then"));
      this.appendValueInput("ELSE").appendField(kw("else"));
      expr(this, "operators");
      this.setInputsInline(true);
    },
    atualizar(this: Def) {
      for (let i = 1; this.getInput("C" + i); i++) { tirar(this, "C" + i); tirar(this, "V" + i); }
      for (let i = 1; i <= this.elseifs; i++) {
        this.appendValueInput("C" + i).appendField(kw("elseif"));
        this.appendValueInput("V" + i).appendField(kw("then"));
        this.moveInputBefore("C" + i, "ELSE");
        this.moveInputBefore("V" + i, "ELSE");
      }
    },
    saveExtraState(this: Def) { return this.elseifs ? { elseifs: this.elseifs } : null; },
    loadExtraState(this: Def, s: any) { this.elseifs = s?.elseifs ?? 0; this.atualizar(); },
  };

  // ---------- texto com valores: `Pontos: {pontos}` ----------
  B.pz_interp = {
    init(this: Def) {
      this.partes = ["", null, ""] as (string | null)[];
      expr(this, "text");
      this.setInputsInline(true);
      this.atualizar();
    },
    guardar(this: Def) {
      this.partes = this.partes.map((p: string | null, i: number) => (p === null ? null : (this.getField("T" + i)?.getValue() ?? p)));
    },
    atualizar(this: Def) {
      const ligados = new Map<number, Blockly.Block | null>();
      this.partes.forEach((p: any, i: number) => { if (p === null) ligados.set(i, this.getInput("E" + i)?.connection?.targetBlock() ?? null); });
      for (const inp of [...this.inputList]) this.removeInput(inp.name);
      this.appendDummyInput("ABRE").appendField("`");
      this.partes.forEach((p: string | null, i: number) => {
        if (p === null) this.appendValueInput("E" + i);
        else this.appendDummyInput("P" + i).appendField(texto(p), "T" + i);
      });
      this.appendDummyInput("FECHA").appendField("`")
        .appendField(botao(MAIS, "+", (b) => { const d = b as Def; d.guardar(); d.partes.push(null, ""); d.atualizar(); }), "MAIS")
        .appendField(botao(MENOS, "-", (b) => { const d = b as Def; d.guardar(); if (d.partes.length > 1) d.partes.splice(-2, 2); d.atualizar(); }), "MENOS");
      for (const [i, l] of ligados) { const inp = this.getInput("E" + i); if (l && inp?.connection && l.outputConnection && !l.outputConnection.isConnected()) inp.connection.connect(l.outputConnection); }
    },
    saveExtraState(this: Def) { this.guardar(); return { partes: this.partes }; },
    loadExtraState(this: Def, s: any) { this.partes = [...(s?.partes ?? [""])]; this.atualizar(); },
  };

  // ---------- código livre ----------
  B.pz_raw = {
    init(this: Def) {
      this.appendDummyInput().appendField(tr("code"));
      this.appendDummyInput().appendField(new FieldMultilineInput(""), "CODIGO");
      stmt(this, "raw");
    },
  };
  B.pz_nota = {
    init(this: Def) {
      this.appendDummyInput().appendField("--").appendField(new FieldMultilineInput(""), "TEXTO");
      stmt(this, "raw");
    },
  };
  B.pz_rawexpr = {
    init(this: Def) { this.appendDummyInput().appendField(texto(""), "CODIGO"); expr(this, "raw"); },
  };
}

/** Garante n entradas de valor com prefixo, antes de "antes" (se dado) ou antes dos botões. */
function ajustarArgs(b: Def, n: number, prefixo: string, antes = "BOTOES") {
  let i = 0;
  for (; i < n; i++) {
    if (!b.getInput(prefixo + i)) {
      const inp = b.appendValueInput(prefixo + i);
      if (i > 0) inp.appendField(",");
      b.moveInputBefore(prefixo + i, antes);
    }
  }
  for (; b.getInput(prefixo + i); i++) b.removeInput(prefixo + i);
}

/** Nome da função pronta no idioma atual (ex.: "matematica.raiz"). */
export function nomeCompleto(id: string): string {
  const reg = ATUAL.reg!;
  const def: any = reg.def(id);
  if (!def) return id;
  if (reg.members.has(id)) {
    const mod: any = reg.def(id.slice(0, id.indexOf(".")));
    return `${mod.names[ATUAL.lang]}.${def.names[ATUAL.lang]}`;
  }
  return def.names[ATUAL.lang];
}

/** Eventos cujo bloco "quando" tem um valor (tecla, mensagem...). */
export const COM_ARG = new Set(["key", "message", "timer_above", "loudness_above"]);
export function eventoComArg(id: string): boolean {
  return COM_ARG.has(id) || !!ATUAL.reg?.events.get(id)?.params?.length;
}
/** Ligado enquanto os blocos são carregados de um estado salvo (validadores não mexem no formato). */
export const CARREGANDO = { ativo: false };

/** Textos de bloco no estilo do Scratch para as funções da tartaruga (as outras vêm do registro). */
const M3 = (pt: string, en: string, es: string): Record<Lang, string> => ({ pt, en, es });
export const MODELOS: Record<string, Record<Lang, string>> = {
  forward: M3("avance {0} passos", "forward {0} steps", "avanzar {0} pasos"),
  back: M3("recue {0} passos", "back {0} steps", "retroceder {0} pasos"),
  right: M3("gire {0} graus à direita", "turn right {0} degrees", "girar {0} grados a la derecha"),
  left: M3("gire {0} graus à esquerda", "turn left {0} degrees", "girar {0} grados a la izquierda"),
  goto: M3("vá para x: {0} y: {1}", "go to x: {0} y: {1}", "ir a x: {0} y: {1}"),
  setx: M3("mude x para {0}", "set x to {0}", "cambiar x a {0}"),
  sety: M3("mude y para {0}", "set y to {0}", "cambiar y a {0}"),
  setheading: M3("aponte para {0} graus", "point in direction {0}", "apuntar a {0} grados"),
  home: M3("volte à origem", "go home", "volver al origen"),
  circle: M3("círculo de raio {0}", "circle radius {0}", "círculo de radio {0}"),
  dot: M3("ponto de tamanho {0}", "dot size {0}", "punto de tamaño {0}"),
  stamp: M3("carimbe", "stamp", "sellar"),
  speed: M3("velocidade {0}", "speed {0}", "velocidad {0}"),
  pensize: M3("espessura da caneta {0}", "pen size {0}", "grosor del lápiz {0}"),
  pencolor: M3("cor da caneta {0}", "pen color {0}", "color del lápiz {0}"),
  fillcolor: M3("cor de preenchimento {0}", "fill color {0}", "color de relleno {0}"),
  begin_fill: M3("comece a preencher", "begin fill", "comenzar relleno"),
  end_fill: M3("termine de preencher", "end fill", "terminar relleno"),
  penup: M3("levante a caneta", "pen up", "levantar lápiz"),
  pendown: M3("abaixe a caneta", "pen down", "bajar lápiz"),
  hideturtle: M3("esconda a tartaruga", "hide turtle", "esconder tortuga"),
  showturtle: M3("mostre a tartaruga", "show turtle", "mostrar tortuga"),
  write: M3("escreva na tela {0}", "write {0}", "escribir en pantalla {0}"),
  xcor: M3("posição x", "x position", "posición x"),
  ycor: M3("posição y", "y position", "posición y"),
  heading: M3("direção", "direction", "dirección"),
  clear: M3("limpe o desenho", "clear drawing", "limpiar dibujo"),
  bgcolor: M3("cor do fundo {0}", "background color {0}", "color de fondo {0}"),
  key_down: M3("tecla {0} pressionada?", "key {0} pressed?", "¿tecla {0} presionada?"),
};

/** Texto de bloco de uma função: do registro ou da tabela acima (funções da tartaruga). */
export function modeloDe(id: string): string | undefined {
  const def: any = ATUAL.reg?.def(id);
  return def?.block?.[ATUAL.lang] ?? (id.startsWith("turtle.") ? MODELOS[id.slice(7)]?.[ATUAL.lang] : undefined);
}

// ------------------------------------------------------------
// Listas: funções irmãs e variáveis do programa
// ------------------------------------------------------------

/** Lista suspensa que mostra só a setinha (o texto fica no campo ao lado). */
class FieldEscolha extends Blockly.FieldDropdown {
  /** true só enquanto o aluno escolhe um item no menu (e não quando o Blockly recria o bloco). */
  porUsuario = false;
  protected override getText_(): string { return ""; }
  protected override onItemSelected_(menu: any, item: any): void {
    this.porUsuario = true;
    try { super.onItemSelected_(menu, item); } finally { this.porUsuario = false; }
  }
}

const ESCREVER = "__escrever__";
const TEXTO_ESCREVER: Record<Lang, string> = { pt: "escrever outro nome…", en: "type another name…", es: "escribir otro nombre…" };
const ID_SIMPLES = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Nomes criados no programa: local, para, parâmetros de funções, a, b = ... */
function opcoesVariaveis(b: Blockly.Block): [string, string][] {
  let ws: any = b.workspace;
  if (ws?.isFlyout && ws.targetWorkspace) ws = ws.targetWorkspace;
  const nomes = new Set<string>();
  const add = (txt: string) => txt.split(",").map((x) => x.split(":")[0].trim()).forEach((x) => { if (ID_SIMPLES.test(x)) nomes.add(x); });
  for (const x of (ws?.getAllBlocks?.(false) ?? []) as Blockly.Block[]) {
    const v = (k: string) => String(x.getFieldValue(k) ?? "");
    switch (x.type) {
      case "pz_local": add(v("NOME")); break;
      case "pz_for": add(v("VAR")); break;
      case "pz_foreach": add(v("VARS")); break;
      case "pz_setmulti": add(v("ALVOS")); break;
      case "pz_func": case "pz_funcC": case "pz_funcexpr": add(v("SIG").replace(/^\(|\)(:.*)?$/g, "").replace(/\.\.\./g, "")); break;
      case "pz_set": { const alvo = (x.getInputTargetBlock("ALVO")); if (alvo?.type === "pz_var") add(String(alvo.getFieldValue("NOME"))); break; }
    }
  }
  const lista = [...nomes].sort((a, c) => a.localeCompare(c)).map((n) => [n, n] as [string, string]);
  return [...lista, [TEXTO_ESCREVER[ATUAL.lang], ESCREVER]];
}

/** Quantos argumentos a função aceita: [mínimo, máximo]. Sem informação: qualquer quantidade. */
export const ARIDADE: Record<string, [number, number]> = {
  pairs: [1, 1], ipairs: [1, 1], next: [1, 2], error: [1, 2], assert: [1, 2], "table.sort": [1, 2],
  "math.random": [0, 2], "math.min": [2, Infinity], "math.max": [2, Infinity], "math.sin": [1, 1], "math.cos": [1, 1], "math.tan": [1, 1],
  "math.rad": [1, 1], "math.atan2": [2, 2], "math.asin": [1, 1], "math.acos": [1, 1], "math.atan": [1, 1], "math.exp": [1, 1], "math.pow": [2, 2], "math.fmod": [2, 2], "math.noise": [1, 3], "math.deg": [1, 1], "math.clamp": [3, 3], "math.sign": [1, 1], "math.log": [1, 2],
  "string.len": [1, 1], "string.upper": [1, 1], "string.lower": [1, 1], "string.sub": [2, 3], "string.find": [2, 3], "string.replace": [3, 3],
  "string.split": [2, 2], "string.rep": [2, 2], "string.reverse": [1, 1], "string.contains": [2, 2], "string.letter": [2, 2], "string.trim": [1, 1],
  "string.starts_with": [2, 2], "string.ends_with": [2, 2], "string.format": [1, Infinity], "string.byte": [1, 2], "string.char": [1, Infinity],
  "table.insert": [2, 3], "table.remove": [1, 2], "table.concat": [1, 2], "table.contains": [2, 2], "table.find": [2, 2], "table.clear": [1, 1],
  "table.size": [1, 1], "table.create": [1, 2], "table.unpack": [1, 1], "table.pick": [1, 1],
  "time.now": [0, 0], "time.timer": [0, 0], "time.reset_timer": [0, 0],
};
function aridade(def: any): [number, number] {
  if (def?.id && ARIDADE[def.id]) return ARIDADE[def.id];
  const ps: any[] | undefined = def?.params;
  if (!ps) return [0, Infinity];
  const min = ps.filter((p) => !p.optional && p.default === undefined && !p.variadic).length;
  return [min, ps.some((p) => p.variadic) ? Infinity : ps.length];
}

/** Funções do mesmo módulo (matematica, texto, ...) que aceitam n argumentos e devolvem (ou não) valor do mesmo jeito. */
export function funcoesIrmas(id: string, n: number): [string, string][] {
  const reg = ATUAL.reg;
  if (!reg || !reg.members.has(id)) return [];
  const mod: any = reg.def(id.slice(0, id.indexOf(".")));
  const eu: any = reg.def(id);
  const out: [string, string][] = [];
  for (const m of mod?.members ?? []) {
    const d: any = reg.def(m.id);
    if (!d || d.kind !== "fn" || modeloDe(m.id)) continue;
    if (!!d.returns !== !!eu.returns) continue;
    const [a, b] = aridade(d);
    if (n < a || n > b) continue;
    out.push([d.names[ATUAL.lang], m.id]);
  }
  if (!out.some(([, v]) => v === id)) out.unshift([eu.names[ATUAL.lang], id]);
  return out;
}

/** Objeto pronto de uma extensão pelo nome (ex.: componente Botao1 de um app). */
export function objetoDe(nome: string): any {
  const reg = ATUAL.reg;
  if (!reg) return undefined;
  const id = reg.globalByWord[ATUAL.lang].get(nome);
  const def: any = id ? reg.def(id) : undefined;
  return def?.kind === "const" && def.value && typeof def.value === "object" && "props" in def.value ? def.value : undefined;
}

/** Propriedades de um objeto, com o nome no idioma atual. */
function opcoesProps(nome: string): [string, string][] {
  const reg = ATUAL.reg;
  const obj = objetoDe(nome);
  const out: [string, string][] = [];
  if (reg && obj) for (const [id, names] of reg.props) if (obj.props.has(names[ATUAL.lang])) out.push([names[ATUAL.lang], id]);
  return out.length ? out : [["?", "?"]];
}
