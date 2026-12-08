// Conversão código ⇄ blocos.
//
//   código → AST (parser) → estado JSON do Blockly
//   estado JSON do Blockly → texto PSEUDO → formatador (mesmo idioma)
//
// O estado JSON é o formato de serialização do próprio Blockly, então funciona
// sem tela (Node, testes) e é o mesmo que o editor salva e carrega.
// O que não cabe em blocos vira um bloco de "código livre" editável.

import type * as A from "../../src/ast.js";
import type { Comment } from "../../src/lexer.js";
import { KEYWORDS, CONTEXTUAL, LANG_DIRECTIVE, DATE_FIELDS, type Lang } from "../../src/lexicon.js";
import { parteDaData } from "../../src/registry.js";
import { tipoArg } from "./paleta.js";
import { parse as parseCode } from "../../src/parser.js";
import { Printer } from "../../src/printer.js";
import { Registry, type Extension } from "../../src/registry.js";
import { resolve, type ResolveInfo } from "../../src/resolver.js";
import { PseudoError, type Diagnostic } from "../../src/diagnostics.js";
import { detectLang } from "../../src/lexer.js";
import { format } from "../../src/index.js";
import { ATUAL } from "./definicoes.js";

export type BlockState = {
  type: string;
  id?: string;
  x?: number;
  y?: number;
  fields?: Record<string, any>;
  inputs?: Record<string, { block?: BlockState; shadow?: BlockState }>;
  next?: { block?: BlockState };
  extraState?: any;
  icons?: { comment?: { text: string; pinned?: boolean; height?: number; width?: number } };
};
export interface WorkspaceState { blocks: { languageVersion: 0; blocks: BlockState[] } }
/** Campo guardado por baixo de uma entrada (ver Conversor.valor). */
type Sombra = "num" | "txt" | "cond" | false;

const ARITH = new Set(["+", "-", "*", "/", "//", "%", "^"]);
const COMPARE = new Set(["==", "~=", "<", ">", "<=", ">="]);

// ============================================================
// código → blocos
// ============================================================

export interface ParaBlocos {
  ok: boolean;
  state?: WorkspaceState;
  lang: Lang;
  diagnostics: Diagnostic[];
  /** Quantos blocos de código livre foram criados (o que não coube em blocos). */
  livres: number;
}

export function codigoParaBlocos(code: string, o: { lang?: Lang; extensions?: Extension[] } = {}): ParaBlocos {
  const reg = new Registry(o.extensions ?? []);
  const lang = detectLang(code) ?? o.lang ?? "pt";
  let chunk: A.Chunk, info: ResolveInfo;
  try {
    const r = parseCode(code, { lang, tone: "zoeira", extraEvents: reg.eventByWord[lang] });
    chunk = r.chunk;
    info = resolve(r.chunk, reg, r.map, { lang: r.lang, tone: "zoeira" });
  } catch (e) {
    if (e instanceof PseudoError) return { ok: false, lang, diagnostics: [e.diagnostic], livres: 0 };
    throw e;
  }
  ATUAL.lang = lang;
  ATUAL.reg = reg;
  const c = new ParaBlocosConv(reg, info, lang);
  const blocks = c.topo(chunk);
  return { ok: true, lang, diagnostics: [], state: { blocks: { languageVersion: 0, blocks } }, livres: c.livres };
}

let seq = 0;
const novoId = () => "pz" + (++seq).toString(36) + Math.random().toString(36).slice(2, 6);

class ParaBlocosConv {
  livres = 0;
  private p: Printer;
  constructor(private reg: Registry, private info: ResolveInfo, private lang: Lang) {
    this.p = new Printer(reg, info, { target: "pseudo", lang, sourceLang: lang, directive: false });
  }

  b(type: string, extra: Partial<BlockState> = {}): BlockState {
    return { type, id: novoId(), ...extra };
  }

  // ---------- nível de cima: pilhas separadas ----------
  topo(chunk: A.Chunk): BlockState[] {
    const pilhas: BlockState[][] = [];
    let atual: BlockState[] = [];
    const fechar = () => { if (atual.length) pilhas.push(atual); atual = []; };
    if (chunk.comments.length) pilhas.push([this.nota(chunk.comments)]);
    for (const s of chunk.block.body) {
      const chapeu = this.chapeu(s);
      if (chapeu) {
        fechar();
        // comentário antes de "quando"/função vira um bloco "--" logo acima do chapéu
        if (s.leading?.length) pilhas.push([this.nota(s.leading)]);
        pilhas.push([chapeu]);
        continue;
      }
      if (s.blank) fechar();
      atual.push(...this.stmts(s));
    }
    fechar();
    if (chunk.block.endComments.length) pilhas.push([this.nota(chunk.block.endComments)]);
    let y = 20;
    return pilhas.map((pilha) => {
      const topo = this.encadear(pilha)!;
      topo.x = 20;
      topo.y = y;
      y += 60 + 48 * contar(topo);
      return topo;
    });
  }

  /** "quando" e definições de função no nível de cima viram chapéus. */
  chapeu(s: A.Stmt): BlockState | null {
    let bs: BlockState | null = null;
    if (s.kind === "When") {
      if (s.args.length > 1 || !this.reg.events.has(s.event)) return null;
      if (s.target && s.args[0].kind === "Name") {
        // quando Botao1.clicado faca
        bs = this.b("pz_when", { fields: { EVENTO: s.event }, extraState: { alvo: this.p.name(s.args[0].name) } });
      } else {
        bs = this.b("pz_when", { fields: { EVENTO: s.event }, extraState: s.args.length ? { arg: true } : undefined });
        if (s.args.length) bs.inputs = { ARG: this.valor(s.args[0]) };
      }
    } else if (s.kind === "LocalFunction" || s.kind === "FunctionDecl") {
      bs = this.funcao(s, "pz_func");
      if (!bs) return null;
    } else return null;
    const lista = this.lista(s.kind === "When" ? s.body : (s as any).func.body);
    if (s.trailing) lista.unshift(this.nota([s.trailing]));
    const corpo = this.encadear(lista);
    if (corpo) bs.next = { block: corpo };
    return bs;
  }

  funcao(s: A.Stmt & { kind: "LocalFunction" | "FunctionDecl" }, type: string): BlockState | null {
    const f = s.func;
    let nome: string;
    if (s.kind === "LocalFunction") nome = this.p.name(s.name);
    else nome = this.p.expr(s.target) + (s.method ? ":" + s.method : "");
    const sig = `(${this.p.params(f)})${f.ret ? ": " + this.p.type(f.ret) : ""}`;
    return this.b(type, { fields: { TIPO: s.kind === "LocalFunction" ? "local" : "global", NOME: nome, SIG: sig } });
  }

  encadear(lista: BlockState[]): BlockState | undefined {
    // retorne/interrompa/continue não têm encaixe embaixo: comentários depois deles sobem
    const FIM = new Set(["pz_return", "pz_break", "pz_continue"]);
    for (let i = 0; i < lista.length - 1; i++) {
      if (FIM.has(lista[i].type)) {
        const notas = lista.splice(i + 1).filter((b) => b.type === "pz_nota");
        lista.splice(i, 0, ...notas);
        break;
      }
    }
    for (let i = lista.length - 2; i >= 0; i--) {
      let fim = lista[i];
      while (fim.next?.block) fim = fim.next.block;
      fim.next = { block: lista[i + 1] };
    }
    return lista[0];
  }

  corpo(b: A.Block): BlockState | undefined {
    return this.encadear(this.lista(b));
  }

  lista(b: A.Block): BlockState[] {
    const lista = b.body.flatMap((s) => this.stmts(s));
    if (b.endComments.length) lista.push(this.nota(b.endComments));
    return lista;
  }

  /** Comando com seus comentários: cada comentário vira um bloco cinza "--". */
  stmts(s: A.Stmt): BlockState[] {
    const out: BlockState[] = [];
    if (s.leading?.length) out.push(this.nota(s.leading));
    out.push(this.stmtSem(s));
    if (s.trailing) out.push(this.nota([s.trailing]));
    return out;
  }

  nota(cs: Comment[]): BlockState {
    return this.b("pz_nota", { fields: { TEXTO: cs.map(textoComentario).join("\n") } });
  }

  livre(s: A.Stmt): BlockState {
    this.livres++;
    const limpo = { ...s, leading: undefined, trailing: undefined, blank: false } as A.Stmt;
    this.p.out = [];
    this.p.block({ body: [limpo], endComments: [] }, false);
    return this.b("pz_raw", { fields: { CODIGO: this.p.out.join("\n") } });
  }

  // ---------- comandos ----------
  private stmtSem(s: A.Stmt): BlockState {
    const corpo = (b: A.Block, nome = "DO") => { const c = this.corpo(b); return c ? { [nome]: { block: c } } : {}; };
    switch (s.kind) {
      case "Local": {
        if (s.names.length > 1 && s.names.some((n) => n.type)) return this.livre(s);
        const n = s.names[0];
        const bs = this.b("pz_local", { fields: { NOME: s.names.map((x) => this.p.name(x.name)).join(", ") } });
        const extra: any = {};
        if (n.type && s.names.length === 1) extra.tipo = this.p.type(n.type);
        if (s.values.length !== 1) extra.n = s.values.length;
        if (Object.keys(extra).length) bs.extraState = extra;
        bs.inputs = {};
        s.values.forEach((v, i) => (bs.inputs![i === 0 ? "VALOR" : "VALOR" + i] = this.valor(v)));
        return bs;
      }
      case "Assign":
        if (s.targets.length !== 1 || s.values.length !== 1) {
          const inputs: Record<string, any> = {};
          s.values.forEach((v, i) => (inputs["V" + i] = this.valor(v)));
          return this.b("pz_setmulti", { fields: { ALVOS: s.targets.map((t) => this.p.expr(t)).join(", ") }, extraState: { n: s.values.length }, inputs });
        }
        return this.b("pz_set", { fields: { OP: "=" }, inputs: { ALVO: this.valor(s.targets[0], false), VALOR: this.valor(s.values[0]) } });
      case "Compound":
        return this.b("pz_set", { fields: { OP: s.op }, inputs: { ALVO: this.valor(s.target, false), VALOR: this.valor(s.value) } });
      case "CallStat": {
        const e = s.call;
        const bs = e.kind === "Call" ? this.chamada(e, "pz_callS") : e.kind === "Method" ? this.metodo(e, "pz_methodS") : null;
        return bs ?? this.livre(s);
      }
      case "Do": return this.b("pz_do", { inputs: corpo(s.body) });
      case "While": return this.b("pz_while", { inputs: { COND: this.valor(s.cond, "cond"), ...corpo(s.body) } });
      case "Repeat": return this.b("pz_repeat", { inputs: { COND: this.valor(s.cond, "cond"), ...corpo(s.body) } });
      case "RepeatTimes": return this.b("pz_times", { inputs: { N: this.valor(s.count), ...corpo(s.body) } });
      case "Forever": return this.b("pz_forever", { inputs: corpo(s.body) });
      case "RepeatUntilScratch": return this.b("pz_until_scratch", { inputs: { COND: this.valor(s.cond, "cond"), ...corpo(s.body) } });
      case "WaitUntil": return this.b("pz_wait_until", { inputs: { COND: this.valor(s.cond, "cond") } });
      case "If": {
        const inputs: Record<string, any> = {};
        s.clauses.forEach((c, i) => { inputs["COND" + i] = this.valor(c.cond, "cond"); Object.assign(inputs, corpo(c.body, "DO" + i)); });
        if (s.else) Object.assign(inputs, corpo(s.else, "ELSE"));
        return this.b("pz_if", { extraState: { elseifs: s.clauses.length - 1, senao: !!s.else }, inputs });
      }
      case "NumericFor": {
        if (s.var.type) return this.livre(s);
        const inputs: Record<string, any> = { INI: this.valor(s.start), FIM: this.valor(s.end), ...corpo(s.body) };
        if (s.step) inputs.PASSO = this.valor(s.step);
        return this.b("pz_for", { fields: { VAR: this.p.name(s.var.name) }, extraState: s.step ? { passo: true } : undefined, inputs });
      }
      case "GenericFor":
        if (s.exprs.length !== 1 || s.vars.some((v) => v.type)) return this.livre(s);
        return this.b("pz_foreach", { fields: { VARS: s.vars.map((v) => this.p.name(v.name)).join(", ") }, inputs: { LISTA: this.valor(s.exprs[0], false), ...corpo(s.body) } });
      case "Return": {
        const inputs: Record<string, any> = {};
        s.values.forEach((v, i) => (inputs["V" + i] = this.valor(v)));
        return this.b("pz_return", { extraState: { n: s.values.length }, inputs });
      }
      case "Break": return this.b("pz_break");
      case "Continue": return this.b("pz_continue");
      case "LocalFunction":
      case "FunctionDecl": {
        const bs = this.funcao(s, "pz_funcC")!;
        bs.inputs = corpo(s.func.body);
        return bs;
      }
      default:
        return this.livre(s);
    }
  }

  // ---------- expressões ----------
  /**
   * Valor ligado numa entrada.
   * Números e textos viram "sombra" (o campo branco do Scratch): soltar um repórter
   * em cima esconde o campo, e tirar o repórter faz o campo voltar.
   * Quando o valor não é número nem texto, uma sombra fica guardada por baixo
   * ("num" ou "txt"), para a entrada não ficar vazia se o bloco sair.
   * "cond" = condição (sem campo por baixo); false = entrada que pede um nome/objeto.
   */
  valor(e: A.Expr, sombra: Sombra = "num"): { block?: BlockState; shadow?: BlockState } {
    while (e.kind === "Paren") e = e.expr;
    const bloco = this.expr(e);
    if (sombra === false) return { block: bloco };
    if (bloco.type === "pz_num" || bloco.type === "pz_str") return { shadow: bloco };
    if (sombra === "cond") return { block: bloco };
    return { block: bloco, shadow: sombra === "txt" ? this.b("pz_str", { fields: { TEXTO: "" } }) : this.b("pz_num", { fields: { NUM: "0" } }) };
  }

  /** Tipo de campo de cada argumento de uma função pronta. */
  private sombraArg(id: string | undefined, i: number): Sombra {
    if (!id) return "num";
    const t = tipoArg(id, i);
    if (t !== undefined) return t;
    if (id === "print" || id === "ask" || id.startsWith("string.")) return "txt";
    const p = (this.reg.def(id) as any)?.params?.[i];
    if (p?.type === "string" || typeof p?.default === "string") return "txt";
    if (p?.type === "table" || p?.type === "function") return false;
    if (p?.type === "boolean") return "cond";
    return "num";
  }

  expr(e: A.Expr): BlockState {
    switch (e.kind) {
      case "Paren": return this.expr(e.expr);
      case "Number": return this.b("pz_num", { fields: { NUM: e.raw } });
      case "String": return this.b("pz_str", { fields: { TEXTO: e.value } });
      case "Bool": return this.b("pz_bool", { fields: { VAL: e.value ? "true" : "false" } });
      case "Nil": return this.b("pz_nil");
      case "Name":
        return this.b("pz_var", { fields: { NOME: this.p.expr(e) }, extraState: e.builtin ? { id: e.builtin } : undefined });
      case "Member": {
        // propriedade de componente: Botao1.texto
        if (e.obj.kind === "Name" && e.obj.builtin) {
          const pid = this.reg.propByWord[this.lang].get(e.name);
          const def: any = this.reg.def(e.obj.builtin);
          if (pid && def?.value?.props?.has?.(e.name)) return this.b("pz_prop", { extraState: { obj: this.p.expr(e.obj) }, fields: { PROP: pid } });
        }
        if (e.builtin || cadeiaDeNomes(e)) return this.b("pz_var", { fields: { NOME: this.p.expr(e) }, extraState: e.builtin ? { id: e.builtin } : undefined });
        return this.b("pz_member", { fields: { CAMPO: e.name }, inputs: { OBJ: this.valor(e.obj, false) } });
      }
      case "Index": return this.b("pz_index", { inputs: { OBJ: this.valor(e.obj, false), CHAVE: this.valor(e.key) } });
      case "Call": return this.chamada(e, "pz_call") ?? this.livreExpr(e);
      case "Method": return this.metodo(e, "pz_method") ?? this.livreExpr(e);
      case "Binary": {
        const type = ARITH.has(e.op) ? "pz_arith" : COMPARE.has(e.op) ? "pz_compare" : e.op === ".." ? "pz_concat" : "pz_logic";
        const tipo: Sombra = type === "pz_concat" ? "txt" : type === "pz_logic" ? "cond" : "num";
        const bs = this.b(type, { inputs: { A: this.valor(e.left, tipo), B: this.valor(e.right, tipo) } });
        if (type !== "pz_concat") bs.fields = { OP: e.op };
        return bs;
      }
      case "Unary": return this.b("pz_unary", { fields: { OP: e.op }, inputs: { A: this.valor(e.arg, e.op === "-" ? "num" : e.op === "#" ? false : "cond") } });
      case "Table": {
        const inputs: Record<string, any> = {};
        e.fields.forEach((f, i) => {
          if (f.kind === "item") inputs["V" + i] = this.valor(f.value);
          else if (f.kind === "named") inputs["V" + i] = { block: this.b("pz_campo", { fields: { NOME: f.name }, inputs: { V: this.valor(f.value) } }) };
          else inputs["V" + i] = { block: this.b("pz_campo_chave", { inputs: { K: this.valor(f.key, "txt"), V: this.valor(f.value) } }) };
        });
        return this.b("pz_table", { extraState: { n: e.fields.length }, inputs });
      }
      case "Function": {
        const sig = `(${this.p.params(e)})${e.ret ? ": " + this.p.type(e.ret) : ""}`;
        const c = this.corpo(e.body);
        return this.b("pz_funcexpr", { fields: { SIG: sig }, inputs: c ? { DO: { block: c } } : {} });
      }
      case "Vararg": return this.b("pz_var", { fields: { NOME: "..." } });
      case "IfExpr": {
        const inputs: Record<string, any> = { C0: this.valor(e.cond, "cond"), V0: this.valor(e.then), ELSE: this.valor(e.else) };
        e.elseifs.forEach((x, i) => { inputs["C" + (i + 1)] = this.valor(x.cond, "cond"); inputs["V" + (i + 1)] = this.valor(x.value); });
        return this.b("pz_ifexpr", { extraState: e.elseifs.length ? { elseifs: e.elseifs.length } : undefined, inputs });
      }
      case "Interp": {
        // partes alternadas: texto, valor, texto, valor, ..., texto
        const partes: (string | null)[] = [];
        const inputs: Record<string, any> = {};
        const fields: Record<string, any> = {};
        let ultimoTexto = false;
        for (const p of e.parts) {
          if (typeof p === "string") {
            if (ultimoTexto) { partes[partes.length - 1] += p; fields["T" + (partes.length - 1)] = partes[partes.length - 1]; continue; }
            partes.push(p); fields["T" + (partes.length - 1)] = p; ultimoTexto = true;
          } else {
            if (!ultimoTexto) { partes.push(""); fields["T" + (partes.length - 1)] = ""; }
            partes.push(null); inputs["E" + (partes.length - 1)] = this.valor(p, "txt"); ultimoTexto = false;
          }
        }
        if (!ultimoTexto) { partes.push(""); fields["T" + (partes.length - 1)] = ""; }
        return this.b("pz_interp", { extraState: { partes }, inputs, fields });
      }
      default:
        return this.livreExpr(e);
    }
  }

  livreExpr(e: A.Expr): BlockState {
    this.livres++;
    return this.b("pz_rawexpr", { fields: { CODIGO: this.p.expr(e) } });
  }

  /** Nome completo de uma função: pronta (id canônico) ou do aluno (texto). */
  private alvo(fn: A.Expr): { id?: string; fn?: string } | null {
    if ((fn.kind === "Name" || fn.kind === "Member") && fn.builtin && this.reg.def(fn.builtin)?.kind === "fn") return { id: fn.builtin };
    if (fn.kind === "Name" || (fn.kind === "Member" && cadeiaDeNomes(fn))) return { fn: this.p.expr(fn) };
    return null;
  }

  chamada(e: A.CallExpr, type: string): BlockState | null {
    const a = this.alvo(e.fn);
    if (!a) return null;
    // tempo.atual("ano") vira o bloco com menu "[ano ▾] atual"
    if (a.id === "time.current" && type === "pz_call" && e.args.length === 1 && e.args[0].kind === "String") {
      const parte = parteDaData((e.args[0] as any).value);
      if (parte && DATE_FIELDS[parte][this.lang] === (e.args[0] as any).value) return this.b("pz_atual", { fields: { PARTE: parte } });
    }
    const inputs: Record<string, any> = {};
    e.args.forEach((x, i) => (inputs["A" + i] = this.valor(x, this.sombraArg(a.id, i))));
    const bs = this.b(type, { extraState: { fn: a.fn ?? "", id: a.id ?? "", n: e.args.length }, inputs });
    if (a.fn) bs.fields = { FN: a.fn };
    return bs;
  }

  metodo(e: A.Expr & { kind: "Method" }, type: string): BlockState {
    const inputs: Record<string, any> = { OBJ: this.valor(e.obj, false) };
    e.args.forEach((x, i) => (inputs["A" + i] = this.valor(x)));
    return this.b(type, { fields: { NOME: e.name }, extraState: { n: e.args.length }, inputs });
  }
}

/** a.b.c (só nomes) vira um único bloco de variável, mais fácil de ler. */
function cadeiaDeNomes(e: A.Expr): boolean {
  if (e.kind === "Name") return !e.builtin;
  if (e.kind === "Member") return !e.builtin && cadeiaDeNomes(e.obj);
  return false;
}

function textoComentario(c: Comment): string {
  return c.text.replace(/^ /, "").replace(/\s+$/, "");
}

function contar(b: BlockState | undefined): number {
  let n = 0;
  while (b) {
    n++;
    for (const inp of Object.values(b.inputs ?? {})) if (inp.block && /^(DO|ELSE)/.test(Object.keys(b.inputs!).find((k) => b!.inputs![k] === inp) ?? "")) n += contar(inp.block);
    b = b.next?.block;
  }
  return n;
}

// ============================================================
// blocos → código
// ============================================================

export interface ParaCodigo {
  code: string;
  /** Erros do formatador (por exemplo, código livre com erro). O texto bruto fica em "code". */
  diagnostics: Diagnostic[];
  /** Encaixes vazios que foram preenchidos com "nulo". */
  vazios: number;
}

export function blocosParaCodigo(state: WorkspaceState, o: { lang?: Lang; extensions?: Extension[] } = {}): ParaCodigo {
  const lang = o.lang ?? ATUAL.lang;
  const reg = ATUAL.reg && ATUAL.lang === lang ? ATUAL.reg : new Registry(o.extensions ?? []);
  const g = new Gerador(reg, lang);
  const tops = [...(state.blocks?.blocks ?? [])]
    .filter((b) => !EXPRESSOES.has(b.type))
    .sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0));
  const partes = tops.map((t) => g.pilha(t).join("\n")).filter((x) => x.trim());
  const bruto = `${LANG_DIRECTIVE[lang]}\n\n` + partes.join("\n\n") + "\n";
  const f = format(bruto, { lang, extensions: o.extensions });
  if (f.ok && f.value) return { code: f.value, diagnostics: [], vazios: g.vazios };
  return { code: bruto, diagnostics: f.diagnostics, vazios: g.vazios };
}

const EXPRESSOES = new Set(["pz_var", "pz_prop", "pz_member", "pz_index", "pz_num", "pz_str", "pz_bool", "pz_nil", "pz_arith", "pz_compare", "pz_logic", "pz_concat", "pz_unary", "pz_call", "pz_atual", "pz_method", "pz_table", "pz_funcexpr", "pz_rawexpr", "pz_ifexpr", "pz_interp", "pz_campo", "pz_campo_chave"]);

// precedência do Luau (maior = liga mais forte)
const PREC: Record<string, number> = { or: 1, and: 2, "==": 3, "~=": 3, "<": 3, ">": 3, "<=": 3, ">=": 3, "..": 4, "+": 5, "-": 5, "*": 6, "/": 6, "//": 6, "%": 6, "^": 8 };
const UNARIO = 7;
const ATOMO = 10;
/** Literais que precisam de parênteses antes de ".", ":" ou "(". */
const LITERAL = 9;

class Gerador {
  vazios = 0;
  constructor(private reg: Registry, private lang: Lang) {}
  kw(id: string) { return KEYWORDS[id][this.lang]; }

  pilha(b: BlockState): string[] {
    if (b.type === "pz_when") {
      const ev = this.reg.events.get(b.fields?.EVENTO)?.names[this.lang] ?? b.fields?.EVENTO;
      if (b.extraState?.alvo) return [...this.coment(b), `${this.kw("when")} ${b.extraState.alvo}.${ev} ${this.kw("do")}`, ...this.indentar(this.cadeia(b.next?.block)), this.kw("end")];
      const arg = b.extraState?.arg ? `(${this.v(b, "ARG")})` : "";
      return [...this.coment(b), `${this.kw("when")} ${ev}${arg} ${this.kw("do")}`, ...this.indentar(this.cadeia(b.next?.block)), this.kw("end")];
    }
    if (b.type === "pz_func") {
      return [...this.coment(b), this.cabFuncao(b), ...this.indentar(this.cadeia(b.next?.block)), this.kw("end")];
    }
    return this.cadeia(b);
  }

  cabFuncao(b: BlockState): string {
    const tipo = b.fields?.TIPO === "global" ? this.kw("function") : `${this.kw("local")} ${this.kw("function")}`;
    let sig = String(b.fields?.SIG ?? "()").trim();
    if (!sig.startsWith("(")) sig = `(${sig})`;
    return `${tipo} ${String(b.fields?.NOME ?? "nome").trim()}${sig}`;
  }

  indentar(ls: string[]) { return ls.map((l) => "    " + l); }

  cadeia(b: BlockState | undefined): string[] {
    const out: string[] = [];
    while (b) { out.push(...this.coment(b), ...this.stmt(b)); b = b.next?.block; }
    return out;
  }

  coment(b: BlockState): string[] {
    const t = b.icons?.comment?.text;
    if (!t || !t.trim()) return [];
    return t.split("\n").map((l) => (l.trim() ? "-- " + l : "--"));
  }

  corpo(b: BlockState, nome = "DO") { return this.indentar(this.cadeia(b.inputs?.[nome]?.block)); }

  stmt(b: BlockState): string[] {
    const k = (id: string) => this.kw(id);
    const f = b.fields ?? {};
    switch (b.type) {
      case "pz_local": {
        const tipo = b.extraState?.tipo ? ": " + b.extraState.tipo : "";
        const n = b.extraState?.n ?? 1;
        const vs = Array.from({ length: n }, (_, i) => this.v(b, i === 0 ? "VALOR" : "VALOR" + i));
        return [`${k("local")} ${f.NOME}${tipo}${vs.length ? " = " + vs.join(", ") : ""}`];
      }
      case "pz_setmulti": {
        const n = b.extraState?.n ?? 2;
        return [`${f.ALVOS} = ${Array.from({ length: n }, (_, i) => this.v(b, "V" + i)).join(", ")}`];
      }
      case "pz_set": return [`${this.v(b, "ALVO", ATOMO)} ${f.OP ?? "="} ${this.v(b, "VALOR")}`];
      case "pz_callS": return [this.chamada(b)];
      case "pz_methodS": return [this.metodo(b)];
      case "pz_if": {
        const n = b.extraState?.elseifs ?? 0;
        const ls = [`${k("if")} ${this.v(b, "COND0")} ${k("then")}`, ...this.corpo(b, "DO0")];
        for (let i = 1; i <= n; i++) ls.push(`${k("elseif")} ${this.v(b, "COND" + i)} ${k("then")}`, ...this.corpo(b, "DO" + i));
        if (b.extraState?.senao) ls.push(k("else"), ...this.corpo(b, "ELSE"));
        return [...ls, k("end")];
      }
      case "pz_while": return [`${k("while")} ${this.v(b, "COND")} ${k("do")}`, ...this.corpo(b), k("end")];
      case "pz_repeat": return [k("repeat"), ...this.corpo(b), `${k("until")} ${this.v(b, "COND")}`];
      case "pz_times": return [`${k("repeat")} ${this.v(b, "N")} ${CONTEXTUAL.times[this.lang]}`, ...this.corpo(b), k("end")];
      case "pz_forever": return [this.lang === "en" ? "forever" : `${k("for")} ${CONTEXTUAL.forever[this.lang]}`, ...this.corpo(b), k("end")];
      case "pz_until_scratch": return [`${k("repeat")} ${k("until")} ${this.v(b, "COND")}`, ...this.corpo(b), k("end")];
      case "pz_wait_until": return [`${({ pt: "espere", en: "wait", es: "esperar" })[this.lang]} ${k("until")} ${this.v(b, "COND")}`];
      case "pz_for": {
        const passo = b.extraState?.passo ? ", " + this.v(b, "PASSO") : "";
        return [`${k("for")} ${f.VAR} = ${this.v(b, "INI")}, ${this.v(b, "FIM")}${passo} ${k("do")}`, ...this.corpo(b), k("end")];
      }
      case "pz_foreach": return [`${k("for")} ${f.VARS} ${k("in")} ${this.v(b, "LISTA")} ${k("do")}`, ...this.corpo(b), k("end")];
      case "pz_break": return [k("break")];
      case "pz_continue": return [k("continue")];
      case "pz_do": return [k("do"), ...this.corpo(b), k("end")];
      case "pz_return": {
        const n = b.extraState?.n ?? 0;
        const vs = Array.from({ length: n }, (_, i) => this.v(b, "V" + i));
        return [vs.length ? `${k("return")} ${vs.join(", ")}` : k("return")];
      }
      case "pz_funcC": return [this.cabFuncao(b), ...this.corpo(b), k("end")];
      case "pz_when": case "pz_func": return this.pilha(b);
      case "pz_raw": return String(f.CODIGO ?? "").split("\n");
      case "pz_nota": return String(f.TEXTO ?? "").split("\n").map((l) => (l.trim() ? "-- " + l : "--"));
      default:
        // bloco de valor solto numa pilha: vira comando se for chamada
        if (b.type === "pz_call") return [this.chamada(b)];
        if (b.type === "pz_method") return [this.metodo(b)];
        return [];
    }
  }

  /** Texto do valor ligado na entrada, com parênteses se a precedência pedir. */
  v(b: BlockState, nome: string, minimo = 0): string {
    const alvo = b.inputs?.[nome]?.block ?? b.inputs?.[nome]?.shadow;
    if (!alvo) { this.vazios++; return this.kw("nil"); }
    const [t, p] = this.expr(alvo);
    return p < minimo ? `(${t})` : t;
  }

  expr(b: BlockState): [string, number] {
    const f = b.fields ?? {};
    switch (b.type) {
      case "pz_num": return [String(f.NUM ?? "0").trim() || "0", LITERAL];
      case "pz_str": return [textoLuau(String(f.TEXTO ?? "")), LITERAL];
      case "pz_bool": return [this.kw(f.VAL === "false" ? "false" : "true"), LITERAL];
      case "pz_nil": return [this.kw("nil"), LITERAL];
      case "pz_var": return [String(f.NOME ?? "x").trim() || "x", ATOMO];
      case "pz_prop": {
        const nomes = this.reg.props.get(String(f.PROP));
        return [`${b.extraState?.obj ?? "objeto"}.${nomes ? nomes[this.lang] : f.PROP}`, ATOMO];
      }
      case "pz_member": return [`${this.v(b, "OBJ", ATOMO)}.${f.CAMPO}`, ATOMO];
      case "pz_index": return [`${this.v(b, "OBJ", ATOMO)}[${this.v(b, "CHAVE")}]`, ATOMO];
      case "pz_arith": case "pz_compare": case "pz_logic": case "pz_concat": {
        const op = b.type === "pz_concat" ? ".." : String(f.OP);
        const p = PREC[op] ?? 5;
        const direita = op === "^" || op === "..";
        const a = this.v(b, "A", direita ? p + 1 : p);
        const c = this.v(b, "B", direita ? p : p + 1);
        const opTxt = op === "and" || op === "or" ? this.kw(op) : op;
        return [`${a} ${opTxt} ${c}`, p];
      }
      case "pz_unary": {
        const op = String(f.OP);
        const a = this.v(b, "A", UNARIO);
        if (op === "not") return [`${this.kw("not")} ${a}`, UNARIO];
        // evita "--x" (viraria comentário)
        return [`${op}${op === "-" && a.startsWith("-") ? " " : ""}${a}`, UNARIO];
      }
      case "pz_call": return [this.chamada(b), ATOMO];
      case "pz_atual": return [`${nomePronto(this.reg, "time.current", this.lang)}(${JSON.stringify(DATE_FIELDS[String(f.PARTE ?? "year")]?.[this.lang] ?? "ano")})`, ATOMO];
      case "pz_method": return [this.metodo(b), ATOMO];
      case "pz_table": {
        const n = b.extraState?.n ?? b.extraState?.itens?.length ?? 0;
        const partes: string[] = [];
        for (let i = 0; i < n; i++) {
          const dentro = b.inputs?.["V" + i]?.block;
          if (dentro?.type === "pz_campo") partes.push(`${String(dentro.fields?.NOME ?? "x").trim() || "x"} = ${this.v(dentro, "V")}`);
          else if (dentro?.type === "pz_campo_chave") partes.push(`[${this.v(dentro, "K")}] = ${this.v(dentro, "V")}`);
          else partes.push(this.v(b, "V" + i));
        }
        return [`{${partes.join(", ")}}`, LITERAL];
      }
      // campo solto fora de uma tabela não vira código (não é um valor)
      case "pz_campo": case "pz_campo_chave": this.vazios++; return [this.kw("nil"), LITERAL];
      case "pz_funcexpr": {
        let sig = String(f.SIG ?? "()").trim();
        if (!sig.startsWith("(")) sig = `(${sig})`;
        const corpo = this.corpo(b);
        return [[`${this.kw("function")}${sig}`, ...corpo, this.kw("end")].join("\n"), LITERAL];
      }
      case "pz_ifexpr": {
        let t = `${this.kw("if")} ${this.v(b, "C0")} ${this.kw("then")} ${this.v(b, "V0")}`;
        for (let i = 1; i <= (b.extraState?.elseifs ?? 0); i++) t += ` ${this.kw("elseif")} ${this.v(b, "C" + i)} ${this.kw("then")} ${this.v(b, "V" + i)}`;
        return [`${t} ${this.kw("else")} ${this.v(b, "ELSE")}`, 0];
      }
      case "pz_interp": {
        const partes: (string | null)[] = b.extraState?.partes ?? [""];
        let t = "`";
        partes.forEach((p, i) => {
          if (p === null) t += `{${this.v(b, "E" + i)}}`;
          else t += String(f["T" + i] ?? p).replace(/[\\`{}]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
        });
        return [t + "`", LITERAL];
      }
      case "pz_rawexpr": {
        const t = String(f.CODIGO ?? "").trim();
        return [t || this.kw("nil"), /^[\p{L}_][\p{L}\p{N}_.]*$/u.test(t) ? ATOMO : 0];
      }
      default: return [this.kw("nil"), LITERAL];
    }
  }

  args(b: BlockState): string {
    const n = b.extraState?.n ?? 0;
    return Array.from({ length: n }, (_, i) => this.v(b, "A" + i)).join(", ");
  }

  chamada(b: BlockState): string {
    const id = b.extraState?.id;
    let nome: string;
    if (id && this.reg.def(id)) nome = nomePronto(this.reg, id, this.lang);
    else nome = String(b.fields?.FN ?? b.extraState?.fn ?? "funcao").trim();
    return `${nome}(${this.args(b)})`;
  }

  metodo(b: BlockState): string {
    return `${this.v(b, "OBJ", ATOMO)}:${b.fields?.NOME}(${this.args(b)})`;
  }
}

function nomePronto(reg: Registry, id: string, lang: Lang): string {
  const def: any = reg.def(id);
  if (reg.members.has(id)) {
    const mod: any = reg.def(id.slice(0, id.indexOf(".")));
    return `${mod.names[lang]}.${def.names[lang]}`;
  }
  return def.names[lang];
}

/** Escreve um texto como literal Luau entre aspas duplas. */
export function textoLuau(s: string): string {
  return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, (c) => `\\${c.charCodeAt(0)}`) + '"';
}
