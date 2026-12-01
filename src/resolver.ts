// Resolvedor de nomes: descobre quais nomes são funções prontas (escreva, matematica...)
// e quais são do aluno. Também avisa nomes que nunca foram criados (PS-E002).

import type * as A from "./ast.js";
import { closest, type Lang } from "./lexicon.js";
import { makeDiagnostic, PseudoError, type MakeOpts } from "./diagnostics.js";
import type { SourceMap } from "./lexer.js";
import type { Registry } from "./registry.js";

class Scope {
  names = new Set<string>();
  constructor(public parent?: Scope) {}
  has(n: string): boolean { return this.names.has(n) || !!this.parent?.has(n); }
  all(out: Set<string> = new Set()): Set<string> {
    for (const n of this.names) out.add(n);
    this.parent?.all(out);
    return out;
  }
}

export interface ResolveInfo {
  /** Nomes globais criados pelo aluno. */
  userGlobals: Set<string>;
  /** Nomes de métodos definidos pelo aluno (funcao obj:metodo / campos de tabela). */
  userMethods: Set<string>;
  /** Ids canônicos de funções prontas usadas (para a exportação Luau). */
  usedBuiltins: Set<string>;
}

export function resolve(chunk: A.Chunk, reg: Registry, map: SourceMap, opts: MakeOpts): ResolveInfo {
  const lang: Lang = chunk.lang;
  const info: ResolveInfo = { userGlobals: new Set(), userMethods: new Set(), usedBuiltins: new Set() };

  // 1) Coleta os globais criados pelo aluno em qualquer lugar do programa.
  const collectBlock = (b: A.Block) => b.body.forEach(collectStmt);
  const collectExpr = (e: A.Expr | undefined): void => {
    if (!e) return;
    switch (e.kind) {
      case "Function": collectBlock(e.body); break;
      case "Table":
        for (const f of e.fields) {
          if (f.kind === "named" && f.value.kind === "Function") info.userMethods.add(f.name);
          collectExpr(f.value);
          if (f.kind === "keyed") collectExpr(f.key);
        }
        break;
      case "Call": collectExpr(e.fn); e.args.forEach(collectExpr); break;
      case "Method": collectExpr(e.obj); e.args.forEach(collectExpr); break;
      case "Binary": collectExpr(e.left); collectExpr(e.right); break;
      case "Unary": collectExpr(e.arg); break;
      case "Paren": collectExpr(e.expr); break;
      case "Index": collectExpr(e.obj); collectExpr(e.key); break;
      case "Member": collectExpr(e.obj); break;
      case "IfExpr": collectExpr(e.cond); collectExpr(e.then); e.elseifs.forEach((x) => { collectExpr(x.cond); collectExpr(x.value); }); collectExpr(e.else); break;
      case "Interp": e.parts.forEach((p) => typeof p !== "string" && collectExpr(p)); break;
      case "Cast": collectExpr(e.expr); break;
    }
  };
  const collectStmt = (s: A.Stmt): void => {
    switch (s.kind) {
      case "Assign":
        for (const t of s.targets) {
          if (t.kind === "Name") info.userGlobals.add(t.name);
          if (t.kind === "Member") info.userMethods.add(t.name);
        }
        s.values.forEach(collectExpr);
        break;
      case "FunctionDecl":
        if (s.target.kind === "Name" && !s.method) info.userGlobals.add(s.target.name);
        if (s.method) info.userMethods.add(s.method);
        else if (s.target.kind === "Member") info.userMethods.add(s.target.name);
        collectBlock(s.func.body);
        break;
      case "Local": s.values.forEach(collectExpr); break;
      case "LocalFunction": collectBlock(s.func.body); break;
      case "Compound": collectExpr(s.value); break;
      case "CallStat": collectExpr(s.call); break;
      case "If": s.clauses.forEach((c) => { collectExpr(c.cond); collectBlock(c.body); }); if (s.else) collectBlock(s.else); break;
      case "Do": case "Forever": collectBlock(s.body); break;
      case "While": case "RepeatUntilScratch": collectExpr(s.cond); collectBlock(s.body); break;
      case "Repeat": collectBlock(s.body); collectExpr(s.cond); break;
      case "RepeatTimes": collectExpr(s.count); collectBlock(s.body); break;
      case "NumericFor": collectBlock(s.body); break;
      case "GenericFor": s.exprs.forEach(collectExpr); collectBlock(s.body); break;
      case "When": s.args.forEach(collectExpr); collectBlock(s.body); break;
      case "Return": s.values.forEach(collectExpr); break;
      case "WaitUntil": collectExpr(s.cond); break;
    }
  };
  collectBlock(chunk.block);

  const fail = (code: string, data: Record<string, any>, from: number, to: number, fix?: string) => {
    throw new PseudoError(makeDiagnostic(code, data, { range: map.range(from, to), from, to }, opts,
      fix ? [{ label: fix, edits: [{ from, to, text: fix }] }] : []));
  };

  // 2) Percorre com escopos, marcando funções prontas.
  const block = (b: A.Block, scope: Scope) => {
    const inner = new Scope(scope);
    for (const s of b.body) stmt(s, inner);
  };

  const funcBody = (f: A.FunctionExpr, scope: Scope, self = false) => {
    const fs = new Scope(scope);
    if (self) fs.names.add("self");
    for (const p of f.params) fs.names.add(p.name);
    block(f.body, fs);
  };

  const readName = (e: A.NameExpr, scope: Scope) => {
    if (scope.has(e.name) || info.userGlobals.has(e.name)) return;
    if (e.name === "self") return;
    const id = reg.globalByWord[lang].get(e.name);
    if (id) { e.builtin = id; info.usedBuiltins.add(id); return; }
    const candidates = new Set([...scope.all(), ...info.userGlobals, ...reg.globalByWord[lang].keys()]);
    const suggestion = closest(e.name, candidates);
    fail("PS-E002", { name: e.name, suggestion }, e.from, e.to, suggestion ?? undefined);
  };

  const expr = (e: A.Expr | undefined, scope: Scope): void => {
    if (!e) return;
    switch (e.kind) {
      case "Name": readName(e, scope); break;
      case "Member": {
        expr(e.obj, scope);
        if (e.obj.kind === "Name" && e.obj.builtin) {
          const idx = reg.memberByWord.get(e.obj.builtin);
          if (idx) {
            const id = idx[lang].get(e.name);
            if (id) { e.builtin = id; info.usedBuiltins.add(id); }
            else {
              const suggestion = closest(e.name, idx[lang].keys());
              fail("PS-E002", { name: `${e.obj.name}.${e.name}`, suggestion: suggestion ? `${e.obj.name}.${suggestion}` : null },
                e.nameFrom, e.to, suggestion ?? undefined);
            }
          }
        }
        break;
      }
      case "Index": expr(e.obj, scope); expr(e.key, scope); break;
      case "Call": expr(e.fn, scope); e.args.forEach((a) => expr(a, scope)); break;
      case "Method":
        expr(e.obj, scope);
        e.args.forEach((a) => expr(a, scope));
        { const sid = reg.stringMethodByWord[lang].get(e.name); if (sid) info.usedBuiltins.add(sid); }
        break;
      case "Function": funcBody(e, scope); break;
      case "Table":
        for (const f of e.fields) {
          if (f.kind === "keyed") expr(f.key, scope);
          expr(f.value, scope);
        }
        break;
      case "Binary": expr(e.left, scope); expr(e.right, scope); break;
      case "Unary": expr(e.arg, scope); break;
      case "Paren": expr(e.expr, scope); break;
      case "Cast": expr(e.expr, scope); break;
      case "IfExpr":
        expr(e.cond, scope); expr(e.then, scope);
        e.elseifs.forEach((x) => { expr(x.cond, scope); expr(x.value, scope); });
        expr(e.else, scope);
        break;
      case "Interp": e.parts.forEach((p) => typeof p !== "string" && expr(p, scope)); break;
    }
  };

  const target = (t: A.Expr, scope: Scope) => {
    if (t.kind === "Name") return; // atribuição cria/atualiza
    expr(t, scope);
  };

  const stmt = (s: A.Stmt, scope: Scope): void => {
    switch (s.kind) {
      case "Local":
        s.values.forEach((v) => expr(v, scope));
        for (const n of s.names) scope.names.add(n.name);
        break;
      case "LocalFunction":
        scope.names.add(s.name);
        funcBody(s.func, scope);
        break;
      case "FunctionDecl":
        if (s.target.kind !== "Name") expr((s.target as any).obj, scope);
        funcBody(s.func, scope, !!s.method);
        break;
      case "Assign":
        s.values.forEach((v) => expr(v, scope));
        s.targets.forEach((t) => target(t, scope));
        break;
      case "Compound": expr(s.target, scope); expr(s.value, scope); break;
      case "CallStat": expr(s.call, scope); break;
      case "Do": case "Forever": block(s.body, scope); break;
      case "While": case "RepeatUntilScratch": expr(s.cond, scope); block(s.body, scope); break;
      case "Repeat": {
        const inner = new Scope(scope);
        for (const x of s.body.body) stmt(x, inner);
        expr(s.cond, inner);
        break;
      }
      case "If":
        for (const c of s.clauses) { expr(c.cond, scope); block(c.body, scope); }
        if (s.else) block(s.else, scope);
        break;
      case "NumericFor": {
        expr(s.start, scope); expr(s.end, scope); expr(s.step, scope);
        const fs = new Scope(scope);
        fs.names.add(s.var.name);
        block(s.body, fs);
        break;
      }
      case "GenericFor": {
        s.exprs.forEach((x) => expr(x, scope));
        const fs = new Scope(scope);
        s.vars.forEach((v) => fs.names.add(v.name));
        block(s.body, fs);
        break;
      }
      case "RepeatTimes": expr(s.count, scope); block(s.body, scope); break;
      case "WaitUntil": expr(s.cond, scope); break;
      case "When": s.args.forEach((a) => expr(a, scope)); block(s.body, scope); break;
      case "Return": s.values.forEach((v) => expr(v, scope)); break;
    }
  };

  block(chunk.block, new Scope());
  return info;
}
