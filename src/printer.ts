// Impressora: escreve a árvore de volta como texto.
// - Modo "pseudo": traduz o programa para outro idioma (pt, en, es), mantendo comentários.
// - Modo "luau": gera Luau legível (portátil ou estilo Roblox).

import type * as A from "./ast.js";
import {
  CONTEXTUAL, DATE_FIELDS, DATE_FIELD_BY_WORD, KEYWORDS, KEY_BY_WORD, KEYS, LANG_DIRECTIVE, LUAU_RESERVED, STRICT_DIRECTIVE, TYPES, type Lang,
} from "./lexicon.js";
import type { Comment } from "./lexer.js";
import type { Registry, FnDef, LuauForm } from "./registry.js";
import type { ResolveInfo } from "./resolver.js";

/** Globais do Luau que um nome do aluno não pode esconder no código exportado. */
const LUAU_GLOBALS = new Set([
  "Pseudo", "print", "math", "string", "table", "utf8", "os", "task", "typeof", "type", "tostring", "tonumber",
  "error", "assert", "pairs", "ipairs", "next", "pcall", "select", "require", "coroutine", "bit32", "buffer",
]);

const WAIT_WORD: Record<Lang, string> = { pt: "espere", en: "wait", es: "esperar" };

export interface PrintOptions {
  target: "pseudo" | "luau";
  /** Idioma de saída (modo pseudo). */
  lang: Lang;
  /** Idioma do código original. */
  sourceLang: Lang;
  /** Luau estilo Roblox (task.wait) em vez de portátil. */
  roblox?: boolean;
  /** Escrever a diretiva de idioma no topo (modo pseudo). Padrão: sim. */
  directive?: boolean;
  indent?: string;
}

export class Printer {
  out: string[] = [];
  private ind = 0;
  private indent: string;

  constructor(private reg: Registry, private info: ResolveInfo, private o: PrintOptions) {
    this.indent = o.indent ?? "    ";
  }

  get luau() { return this.o.target === "luau"; }
  kw(id: string): string { return this.luau ? id : KEYWORDS[id][this.o.lang]; }

  /** Nome escrito pelo aluno, renomeado se virar palavra reservada no destino. */
  name(n: string): string {
    if (this.luau) return LUAU_RESERVED.has(n) || LUAU_GLOBALS.has(n) ? n + "_" : n;
    const isKw = Object.values(KEYWORDS).some((k) => k[this.o.lang] === n);
    // Também evita esconder uma função pronta do idioma de destino (ex.: variável "print" vinda do português).
    const isBuiltin = this.o.lang !== this.o.sourceLang && this.reg.globalByWord[this.o.lang].has(n);
    return isKw || isBuiltin ? n + "_" : n;
  }

  line(text: string) { this.out.push(this.indent.repeat(this.ind) + text); }

  comment(c: Comment): string {
    return c.block ? `--[[${c.text}]]` : `--${c.text}`;
  }

  // ------------------------------------------------------------
  /** Variáveis que guardam tempo.data_atual(): os campos delas (ano, mes...) são traduzidos. */
  private datas = new Set<string>();

  private ehData(e: A.Expr): boolean {
    while (e.kind === "Paren") e = e.expr;
    return e.kind === "Call" && this.builtinDef(e.fn)?.id === "time.date";
  }

  /** Procura `local d = tempo.data_atual()` (e `d = ...`) em todo o programa. */
  private acharDatas(no: any) {
    if (!no || typeof no !== "object") return;
    if (Array.isArray(no)) { for (const x of no) this.acharDatas(x); return; }
    if (no.kind === "Local") no.names.forEach((n: any, i: number) => { if (no.values[i] && this.ehData(no.values[i])) this.datas.add(n.name); });
    if (no.kind === "Assign") no.targets.forEach((t: any, i: number) => { if (t.kind === "Name" && !t.builtin && no.values[i] && this.ehData(no.values[i])) this.datas.add(t.name); });
    for (const k in no) if (k !== "from" && k !== "to") { const v = no[k]; if (v && typeof v === "object") this.acharDatas(v); }
  }

  print(chunk: A.Chunk): string {
    this.acharDatas(chunk.block);
    const body: string[] = [];
    this.out = body;
    this.block(chunk.block, false);
    const head: string[] = [];
    if (this.luau) {
      if (chunk.strict) head.push("--!strict");
      const text = body.join("\n");
      if (/\bPseudo\./.test(text)) {
        head.push(`local Pseudo = require("./pseudo_runtime")`);
        body.push("", "Pseudo.run()");
      }
    } else if (this.o.directive !== false) {
      head.push(LANG_DIRECTIVE[this.o.lang]);
      if (chunk.strict) head.push(STRICT_DIRECTIVE[this.o.lang]);
    }
    const sep = this.luau && head.length && body.length && body[0] !== "" ? [""] : [];
    const all = [...head, ...sep, ...body];
    return all.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
  }

  block(b: A.Block, indent = true) {
    if (indent) this.ind++;
    b.body.forEach((s, i) => {
      if (s.blank && i > 0) this.out.push("");
      for (const c of s.leading ?? []) this.line(this.comment(c));
      const start = this.out.length;
      this.stmt(s);
      if (s.trailing) this.out[start] += " " + this.comment(s.trailing);
    });
    for (const c of b.endComments) this.line(this.comment(c));
    if (indent) this.ind--;
  }

  /** Abre um bloco: imprime a linha, o corpo e o fim. */
  private wrap(head: string, body: A.Block, end = this.kw("end")) {
    this.line(head);
    this.block(body);
    this.line(end);
  }

  stmt(s: A.Stmt) {
    const k = (id: string) => this.kw(id);
    switch (s.kind) {
      case "Local": {
        const names = s.names.map((p) => this.param(p)).join(", ");
        this.line(s.values.length ? `${k("local")} ${names} = ${this.exprs(s.values)}` : `${k("local")} ${names}`);
        return;
      }
      case "LocalFunction":
        this.funcStmt(`${k("local")} ${k("function")} ${this.name(s.name)}`, s.func);
        return;
      case "FunctionDecl": {
        let target = this.expr(s.target);
        if (s.method) target += ":" + s.method;
        this.funcStmt(`${k("function")} ${target}`, s.func);
        return;
      }
      case "Assign":
        this.line(`${this.exprs(s.targets)} = ${this.exprs(s.values)}`);
        return;
      case "Compound":
        this.line(`${this.expr(s.target)} ${s.op} ${this.expr(s.value)}`);
        return;
      case "CallStat":
        this.line(this.expr(s.call));
        return;
      case "Do": this.wrap(k("do"), s.body); return;
      case "While": this.wrap(`${k("while")} ${this.expr(s.cond)} ${k("do")}`, s.body); return;
      case "Repeat":
        this.line(k("repeat"));
        this.block(s.body);
        this.line(`${k("until")} ${this.expr(s.cond)}`);
        return;
      case "If": {
        s.clauses.forEach((c, i) => {
          this.line(`${i === 0 ? k("if") : k("elseif")} ${this.expr(c.cond)} ${k("then")}`);
          this.block(c.body);
        });
        if (s.else) { this.line(k("else")); this.block(s.else); }
        this.line(k("end"));
        return;
      }
      case "NumericFor": {
        const step = s.step ? `, ${this.expr(s.step)}` : "";
        this.wrap(`${k("for")} ${this.param(s.var)} = ${this.expr(s.start)}, ${this.expr(s.end)}${step} ${k("do")}`, s.body);
        return;
      }
      case "GenericFor":
        this.wrap(`${k("for")} ${s.vars.map((p) => this.param(p)).join(", ")} ${k("in")} ${this.exprs(s.exprs)} ${k("do")}`, s.body);
        return;
      case "Return":
        this.line(s.values.length ? `${k("return")} ${this.exprs(s.values)}` : k("return"));
        return;
      case "Break": this.line(k("break")); return;
      case "Continue": this.line(k("continue")); return;
      case "RepeatTimes":
        if (this.luau) this.wrap(`for _ = 1, ${this.expr(s.count)} do`, s.body);
        else this.wrap(`${k("repeat")} ${this.expr(s.count)} ${CONTEXTUAL.times[this.o.lang]}`, s.body);
        return;
      case "Forever":
        if (this.luau) this.wrap("while true do", s.body);
        else if (this.o.lang === "en") this.wrap("forever", s.body);
        else this.wrap(`${k("for")} ${CONTEXTUAL.forever[this.o.lang]}`, s.body);
        return;
      case "WaitUntil":
        if (this.luau) this.line(`repeat ${this.o.roblox ? "task.wait()" : "Pseudo.wait()"} until ${this.expr(s.cond)}`);
        else this.line(`${WAIT_WORD[this.o.lang]} ${k("until")} ${this.expr(s.cond)}`);
        return;
      case "RepeatUntilScratch":
        if (this.luau) this.wrap(`while not (${this.expr(s.cond)}) do`, s.body);
        else this.wrap(`${k("repeat")} ${k("until")} ${this.expr(s.cond)}`, s.body);
        return;
      case "When": {
        const args = s.args.map((a) => this.eventArg(s.event, a));
        if (this.luau) {
          const ev = this.reg.events.get(s.event);
          const name = ev?.luau ?? s.event;
          this.line(`Pseudo.on(${JSON.stringify(name)}, ${args.length ? args.join(", ") + ", " : ""}function(...)`);
          this.block(s.body);
          this.line("end)");
        } else {
          const ev = this.reg.events.get(s.event);
          const word = ev ? ev.names[this.o.lang] : s.eventWord;
          if (s.target) this.wrap(`${k("when")} ${args[0]}.${word} ${k("do")}`, s.body);
          else this.wrap(`${k("when")} ${word}${args.length ? `(${args.join(", ")})` : ""} ${k("do")}`, s.body);
        }
        return;
      }
      case "TypeAlias": {
        const gen = s.generics.length ? `<${s.generics.join(", ")}>` : "";
        const typeKw = this.luau ? "type" : CONTEXTUAL.type[this.o.lang];
        const exp = s.exported ? (this.luau ? "export " : CONTEXTUAL.export[this.o.lang] + " ") : "";
        this.line(`${exp}${typeKw} ${s.name}${gen} = ${this.type(s.type)}`);
        return;
      }
    }
  }

  /** Nome de tecla traduzido em tecla("espaco") / Pseudo.on("key", "space", ...). */
  private eventArg(event: string, a: A.Expr): string {
    if (event === "key" && a.kind === "String") {
      const id = KEY_BY_WORD[this.o.sourceLang].get(a.value.toLowerCase());
      if (id) return JSON.stringify(this.luau ? id : KEYS[id][this.o.lang]);
    }
    return this.expr(a);
  }

  private funcStmt(head: string, f: A.FunctionExpr) {
    this.line(`${head}(${this.params(f)})${f.ret ? ": " + this.type(f.ret) : ""}`);
    this.block(f.body);
    this.line(this.kw("end"));
  }

  params(f: A.FunctionExpr): string {
    const ps = f.params.map((p) => this.param(p));
    if (f.vararg) ps.push("...");
    return ps.join(", ");
  }

  param(p: A.Param): string {
    return this.name(p.name) + (p.type ? ": " + this.type(p.type) : "");
  }

  // ------------------------------------------------------------
  type(t: A.TypeNode): string {
    switch (t.kind) {
      case "TName": {
        const base = t.builtin ? (this.luau ? t.name : TYPES[t.name][this.o.lang]) : t.name;
        return base + (t.generics ? `<${t.generics.map((g) => this.type(g)).join(", ")}>` : "");
      }
      case "TOptional": return this.type(t.inner) + "?";
      case "TArray": return `{${this.type(t.item)}}`;
      case "TTable":
        if (t.indexer) return `{[${this.type(t.indexer.key)}]: ${this.type(t.indexer.value)}}`;
        return `{ ${t.props.map((p) => `${p.name}: ${this.type(p.type)}`).join(", ")} }`;
      case "TFunction": return `(${t.params.map((p) => this.type(p)).join(", ")}) -> ${this.type(t.ret)}`;
      case "TUnion": return t.types.map((x) => this.type(x)).join(" | ");
      case "TString": return JSON.stringify(t.value);
      case "TParen": return `(${this.type(t.inner)})`;
    }
  }

  // ------------------------------------------------------------
  exprs(list: A.Expr[]): string { return list.map((e) => this.expr(e)).join(", "); }

  private luauForm(form: LuauForm, args: string[]): string {
    return typeof form === "string" ? `${form}(${args.join(", ")})` : form(args);
  }

  private builtinDef(e: A.Expr): FnDef | undefined {
    const id = e.kind === "Name" ? e.builtin : e.kind === "Member" ? e.builtin : undefined;
    if (!id) return undefined;
    const d = this.reg.def(id);
    return d && d.kind === "fn" ? d : undefined;
  }

  private builtinName(id: string): string {
    const d = this.reg.def(id)!;
    if (!this.luau) {
      if (id.includes(".") && this.reg.members.has(id)) {
        const mod = id.slice(0, id.indexOf("."));
        const md = this.reg.def(mod)!;
        return `${md.names[this.o.lang]}.${d.names[this.o.lang]}`;
      }
      return d.names[this.o.lang];
    }
    if (d.kind === "module" || d.kind === "const") return d.luau;
    const form = this.o.roblox && d.luauRoblox ? d.luauRoblox : d.luau;
    if (typeof form === "string") return form;
    // Forma com modelo usada como valor: embrulha numa função.
    return `(function(a, b, c) return ${form(["a", "b", "c"])} end)`;
  }

  expr(e: A.Expr): string {
    switch (e.kind) {
      case "Nil": return this.kw("nil");
      case "Bool": return this.kw(e.value ? "true" : "false");
      case "Number": return e.raw;
      case "String": {
        // Nomes de teclas ("cima", "espaco"...) são traduzidos junto com o programa,
        // para que comparações como tecla == "cima" continuem funcionando em outro idioma.
        const key = KEY_BY_WORD[this.o.sourceLang].get(e.value);
        if (key && key !== "any") {
          const word = this.luau ? key : KEYS[key][this.o.lang];
          if (word !== e.value) return JSON.stringify(word);
        }
        return e.raw;
      }
      case "Vararg": return "...";
      case "Name": return e.builtin ? this.builtinName(e.builtin) : this.name(e.name);
      case "Member": {
        if (e.builtin) return this.builtinName(e.builtin);
        const obj = this.expr(e.obj);
        // propriedade de objeto de extensão (Botao1.texto -> Botao1.text)
        if (e.obj.kind === "Name" && e.obj.builtin) {
          const pid = this.reg.propByWord[this.o.sourceLang].get(e.name);
          if (pid) return `${obj}.${this.luau ? pid : this.reg.props.get(pid)![this.o.lang]}`;
        }
        // campo da data: d.ano -> d.year
        if (this.ehData(e.obj) || (e.obj.kind === "Name" && !e.obj.builtin && this.datas.has(e.obj.name))) {
          const id = DATE_FIELD_BY_WORD[this.o.sourceLang].get(e.name);
          if (id) return `${obj}.${this.luau ? id : DATE_FIELDS[id][this.o.lang]}`;
        }
        if (this.luau && LUAU_RESERVED.has(e.name)) return `${obj}[${JSON.stringify(e.name)}]`;
        return `${obj}.${e.name}`;
      }
      case "Index": return `${this.expr(e.obj)}[${this.expr(e.key)}]`;
      case "Call": {
        const args = e.args.map((a) => this.expr(a));
        const def = this.builtinDef(e.fn);
        // atual("ano") -> current("year")
        if (def?.id === "time.current" && e.args[0]?.kind === "String") {
          const id = DATE_FIELD_BY_WORD[this.o.sourceLang].get((e.args[0] as any).value);
          if (id) args[0] = JSON.stringify(this.luau ? id : DATE_FIELDS[id][this.o.lang]);
        }
        if (def && this.luau) {
          return this.luauForm(this.o.roblox && def.luauRoblox ? def.luauRoblox : def.luau, args);
        }
        return `${this.expr(e.fn)}(${args.join(", ")})`;
      }
      case "Method": {
        const args = e.args.map((a) => this.expr(a));
        const sid = !this.info.userMethods.has(e.name) ? this.reg.stringMethodByWord[this.o.sourceLang].get(e.name) : undefined;
        const obj = this.expr(e.obj);
        if (sid) {
          const def = this.reg.def(sid) as FnDef;
          if (this.luau) return this.luauForm(def.luau, [obj, ...args]);
          return `${obj}:${def.names[this.o.lang]}(${args.join(", ")})`;
        }
        const mid = !this.info.userMethods.has(e.name) ? this.reg.methodByWord[this.o.sourceLang].get(e.name) : undefined;
        if (mid) {
          const n = this.reg.methods.get(mid)!;
          return `${obj}:${this.luau ? n.en : n[this.o.lang]}(${args.join(", ")})`;
        }
        if (this.luau && LUAU_RESERVED.has(e.name)) return `${obj}[${JSON.stringify(e.name)}](${[obj, ...args].join(", ")})`;
        return `${obj}:${e.name}(${args.join(", ")})`;
      }
      case "Function": {
        const saved = this.out;
        const savedInd = this.ind;
        this.out = [];
        this.ind = savedInd;
        this.block(e.body);
        const body = this.out;
        this.out = saved;
        this.ind = savedInd;
        const head = `${this.kw("function")}(${this.params(e)})${e.ret ? ": " + this.type(e.ret) : ""}`;
        if (body.length === 0) return `${head} ${this.kw("end")}`;
        return [head, ...body, this.indent.repeat(savedInd) + this.kw("end")].join("\n");
      }
      case "Table": {
        if (e.fields.length === 0) return "{}";
        const parts = e.fields.map((f) => {
          if (f.kind === "item") return this.expr(f.value);
          if (f.kind === "named") {
            const key = this.luau && LUAU_RESERVED.has(f.name) ? `[${JSON.stringify(f.name)}]` : f.name;
            return `${key} = ${this.expr(f.value)}`;
          }
          return `[${this.expr(f.key)}] = ${this.expr(f.value)}`;
        });
        const oneLine = `{${parts.join(", ")}}`;
        if (oneLine.length <= 72 && !oneLine.includes("\n")) return oneLine;
        const pad = this.indent.repeat(this.ind + 1);
        return `{\n${parts.map((p) => pad + p.replace(/\n/g, "\n" + this.indent) + ",").join("\n")}\n${this.indent.repeat(this.ind)}}`;
      }
      case "Binary": {
        const op = e.op === "and" || e.op === "or" ? this.kw(e.op) : e.op;
        return `${this.expr(e.left)} ${op} ${this.expr(e.right)}`;
      }
      case "Unary":
        if (e.op === "not") return `${this.kw("not")} ${this.expr(e.arg)}`;
        return e.op + this.expr(e.arg);
      case "Paren": return `(${this.expr(e.expr)})`;
      case "Cast": return `${this.expr(e.expr)} :: ${this.type(e.type)}`;
      case "IfExpr": {
        let s = `${this.kw("if")} ${this.expr(e.cond)} ${this.kw("then")} ${this.expr(e.then)}`;
        for (const x of e.elseifs) s += ` ${this.kw("elseif")} ${this.expr(x.cond)} ${this.kw("then")} ${this.expr(x.value)}`;
        return s + ` ${this.kw("else")} ${this.expr(e.else)}`;
      }
      case "Interp": {
        let s = "`";
        for (const p of e.parts) {
          if (typeof p === "string") s += p.replace(/[\\`{}]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
          else s += `{${this.expr(p)}}`;
        }
        return s + "`";
      }
    }
  }
}
