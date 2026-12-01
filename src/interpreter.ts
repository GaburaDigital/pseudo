// Interpretador seguro do PSEUDO.
// - Roda o código do aluno em fatias por quadro (a tela nunca trava).
// - Cada evento "quando ... faca" é um roteiro paralelo (corrotina), como no Scratch.
// - O código só enxerga as funções registradas (biblioteca padrão + extensões).

import type * as A from "./ast.js";
import { KEY_BY_WORD, type Lang } from "./lexicon.js";
import { makeDiagnostic, PseudoError, RawError, type Diagnostic, type MakeOpts, type Tone } from "./diagnostics.js";
import type { SourceMap } from "./lexer.js";
import { parse } from "./parser.js";
import { resolve } from "./resolver.js";
import { Registry, toValue, type Extension } from "./registry.js";
import {
  ACTIVE, Multi, NativeFunction, PFunction, PTable, fmtNumber, tostr, truthy, typeOf, utf8Len,
  type NativeCtx, type Value,
} from "./values.js";

// ------------------------------------------------------------------
// Limites
// ------------------------------------------------------------------

export type LimitMode = "aula" | "padrao" | "livre";
export interface Limits { loop: number; depth: number; items: number; string: number; clones: number }

export const LIMITS: Record<LimitMode, Limits> = {
  aula: { loop: 100_000, depth: 100, items: 10_000, string: 100_000, clones: 100 },
  padrao: { loop: 1_000_000, depth: 200, items: 100_000, string: 1_000_000, clones: 300 },
  livre: { loop: Infinity, depth: 1000, items: 1_000_000, string: 10_000_000, clones: 1000 },
};
const LIMIT_ALIASES: Record<string, LimitMode> = { class: "aula", clase: "aula", default: "padrao", normal: "padrao", free: "livre", libre: "livre" };
const MODE_ORDER: LimitMode[] = ["aula", "padrao", "livre"];

// ------------------------------------------------------------------
// Anfitrião (quem embute o PSEUDO)
// ------------------------------------------------------------------

export interface Host {
  /** Saída de escreva/print. */
  print?(text: string): void;
  /** pergunte/ask: devolva a resposta (ou uma Promise). */
  ask?(prompt: string): string | Promise<string>;
  /** Chamado quando um erro para o programa. */
  error?(d: Diagnostic): void;
  /** crie_clone: crie o clone no jogo e devolva um id (ou undefined para "não suportado"). */
  clone?(target: unknown): unknown;
  /** apague_clone: remova o clone com esse id. */
  deleteClone?(cloneId: unknown): void;
  /** Volume do microfone (0 a 100), para "quando volume_maior". */
  loudness?(): number;
  /** Fim de todos os roteiros. */
  finish?(): void;
}

export interface VMOptions {
  lang?: Lang;
  tone?: Tone;
  /** Modo de limites pedido pelo usuário. */
  limits?: LimitMode | string;
  /** Modo máximo que o anfitrião permite (o usuário não passa disso). */
  maxLimits?: LimitMode | string;
  extensions?: Extension[];
  host?: Host;
  /** Comandos por quadro antes de devolver o controle para a tela. Padrão 20000. */
  stepsPerFrame?: number;
  /** Parar tudo no primeiro erro (padrão: sim). */
  stopOnError?: boolean;
}

// ------------------------------------------------------------------
// Estruturas internas
// ------------------------------------------------------------------

interface Ref { v: Value }
class Env {
  vars = new Map<string, Ref>();
  varargs?: Value[];
  constructor(public parent?: Env) {}
  lookup(name: string): Ref | undefined {
    let e: Env | undefined = this;
    while (e) {
      const r = e.vars.get(name);
      if (r) return r;
      e = e.parent;
    }
    return undefined;
  }
  getVarargs(): Value[] {
    let e: Env | undefined = this;
    while (e) { if (e.varargs) return e.varargs; e = e.parent; }
    return [];
  }
  define(name: string, v: Value) { this.vars.set(name, { v }); }
}

const BREAK = { s: "break" } as const;
const CONTINUE = { s: "continue" } as const;
interface ReturnSig { s: "return"; values: Value[] }
type Signal = typeof BREAK | typeof CONTINUE | ReturnSig | undefined;

const SLICE = { t: "slice" };
class StopThread { }

interface Handler {
  event: string;
  args: Value[];
  node: Extract<A.Stmt, { kind: "When" }>;
  env: Env;
  running?: Thread;
  /** Estado para eventos de limiar (cronometro_maior, volume_maior). */
  above?: boolean;
}

export class Thread {
  static nextId = 1;
  id = Thread.nextId++;
  done = false;
  wakeAt = 0;
  frameStamp = -1;
  resumeValue: unknown;
  waitingPromise = false;
  joinOn?: Thread[];
  loop = 0;
  depth = 0;
  cloneId: unknown;
  constructor(public gen: Generator<any, any, any>, public handler?: Handler, public main = false) {}
}

type Gen<T> = Generator<any, T, any>;

// ------------------------------------------------------------------
// Máquina virtual
// ------------------------------------------------------------------

export class VM {
  readonly registry: Registry;
  lang: Lang;
  tone: Tone;
  limits: Limits;
  limitMode: LimitMode;
  host: Host;
  stepsPerFrame: number;
  stopOnError: boolean;

  src = "";
  map?: SourceMap;
  chunk?: A.Chunk;
  diagnostics: Diagnostic[] = [];

  globals = new Map<string, Value>();
  threads: Thread[] = [];
  handlers: Handler[] = [];
  current?: Thread;
  time = 0;
  frame = 0;
  private steps = 0;
  private timerStart = 0;
  private startFired = false;
  private rr = 0;
  private clones = 0;
  private pure = new WeakMap<A.Expr, boolean>();
  private keyNames: Map<string, string>;

  constructor(opts: VMOptions = {}) {
    this.registry = new Registry(opts.extensions ?? []);
    this.lang = opts.lang ?? "pt";
    this.tone = opts.tone ?? "zoeira";
    this.host = opts.host ?? {};
    this.stepsPerFrame = opts.stepsPerFrame ?? 20_000;
    this.stopOnError = opts.stopOnError ?? true;
    const max = normalizeMode(opts.maxLimits ?? "livre");
    let mode = normalizeMode(opts.limits ?? "padrao");
    if (MODE_ORDER.indexOf(mode) > MODE_ORDER.indexOf(max)) mode = max;
    this.limitMode = mode;
    this.limits = LIMITS[mode];
    this.keyNames = KEY_BY_WORD[this.lang];
  }

  get opts(): MakeOpts { return { lang: this.lang, tone: this.tone }; }

  /** Lê e confere o código. Devolve os erros encontrados (vazio = tudo certo). */
  load(code: string): Diagnostic[] {
    this.reset();
    this.src = code;
    this.diagnostics = [];
    this.chunk = undefined;
    try {
      const r = parse(code, { lang: this.lang, tone: this.tone, extraEvents: this.registry.eventByWord[this.langOf(code)] });
      this.lang = r.lang;
      this.keyNames = KEY_BY_WORD[this.lang];
      this.map = r.map;
      resolve(r.chunk, this.registry, r.map, this.opts);
      this.chunk = r.chunk;
    } catch (e) {
      if (e instanceof PseudoError) this.diagnostics.push(e.diagnostic);
      else throw e;
    }
    return this.diagnostics;
  }

  private langOf(code: string): Lang {
    const m = /^\s*--!\s*(idioma|language|lenguaje|lingua)\s+(pt|en|es)\b/im.exec(code.slice(0, 400));
    return (m ? m[2] : this.lang) as Lang;
  }

  /** Começa a executar (como clicar na bandeira verde). */
  start(): void {
    if (!this.chunk) return;
    this.reset();
    const env = new Env();
    const main = new Thread(this.execBlock(this.chunk.block, env, true), undefined, true);
    this.mainThread = main;
    this.threads.push(main);
  }

  /** Para tudo. */
  stop(): void {
    for (const t of this.threads) t.done = true;
    this.threads = [];
  }

  reset() {
    this.stop();
    this.handlers = [];
    this.globals = new Map();
    this.time = 0;
    this.frame = 0;
    this.timerStart = 0;
    this.startFired = false;
    this.mainThread = undefined;
    this.clones = 0;
    this.rr = 0;
  }

  private mainThread?: Thread;
  /** O programa principal (fora dos eventos) já terminou? */
  get mainDone(): boolean { return !!this.mainThread?.done; }

  /** Algum roteiro ainda está rodando ou esperando? */
  get running(): boolean { return this.threads.some((t) => !t.done); }

  /** Avança um quadro. Chame no loop do jogo com o tempo do quadro em segundos. */
  step(dt = 1 / 60): void {
    ACTIVE.maxItems = this.limits.items;
    ACTIVE.maxString = this.limits.string;
    this.frame++;
    this.time += dt;
    this.steps = 0;
    this.checkThresholdEvents();
    const list = this.threads;
    const n = list.length;
    for (let k = 0; k < n && this.threads === list; k++) {
      const th = list[(this.rr + k) % n];
      if (th.done || !this.ready(th)) continue;
      this.resume(th);
      if (this.steps >= this.stepsPerFrame) { this.rr = (this.rr + k + 1) % Math.max(1, n); break; }
    }
    const before = this.threads.length;
    this.threads = this.threads.filter((t) => !t.done);
    if (before > 0 && this.threads.length === 0) this.host.finish?.();
  }

  /** Roda até terminar (útil em testes e no terminal). Tempo simulado. */
  runToEnd(maxSeconds = 30, dt = 1 / 60): void {
    let guard = Math.ceil(maxSeconds / dt);
    while (this.running && guard-- > 0) this.step(dt);
  }

  /**
   * Chama uma função global do aluno (ex.: "desenhar", "update") num roteiro novo.
   * Devolve o roteiro, ou undefined se a função não existe. Usado para o modelo
   * carregar / atualizar / desenhar (estilo LÖVE e Pygame Zero).
   */
  callGlobal(name: string, ...args: unknown[]): Thread | undefined {
    const fn = this.globals.get(name);
    if (!(fn instanceof PFunction)) return undefined;
    const values = args.map(toValue);
    const self = this;
    const th = new Thread((function* () { yield* self.callValue(fn, values, fn.name); })());
    this.threads.push(th);
    return th;
  }

  /** O aluno criou uma função global com algum destes nomes? */
  hasGlobalFunction(...names: string[]): string | undefined {
    for (const n of names) if (this.globals.get(n) instanceof PFunction) return n;
    return undefined;
  }

  /** Dispara um evento do jogo (tecla, clique, mensagem ou evento de extensão). */
  emit(event: string, ...payload: unknown[]): Thread[] {
    const started: Thread[] = [];
    const values = payload.map(toValue);
    for (const h of this.handlers) {
      if (h.event !== event) continue;
      if (!this.matches(h, values)) continue;
      if (h.running && !h.running.done) {
        if (event !== "message") continue; // como no Scratch: tecla/clique não reinicia
        h.running.done = true;
      }
      started.push(this.spawn(h, values));
    }
    return started;
  }

  private matches(h: Handler, payload: Value[]): boolean {
    if (h.args.length === 0) return true;
    const want = h.args[0];
    const got = payload[0];
    if (h.event === "key") {
      const w = typeof want === "string" ? (this.keyNames.get(want.toLowerCase()) ?? want.toLowerCase()) : want;
      return w === "any" || w === got;
    }
    return want === got || (typeof want === "string" && typeof got === "string" && want.toLowerCase() === got.toLowerCase());
  }

  private spawn(h: Handler, payload: Value[] = [], cloneId?: unknown): Thread {
    const env = new Env(h.env);
    env.varargs = payload;
    const th = new Thread(this.runHandler(h, env), h);
    th.cloneId = cloneId;
    h.running = th;
    this.threads.push(th);
    return th;
  }

  private *runHandler(h: Handler, env: Env): Gen<void> {
    yield* this.execBlock(h.node.body, env);
  }

  private checkThresholdEvents() {
    for (const h of this.handlers) {
      if (h.event !== "timer_above" && h.event !== "loudness_above") continue;
      const limit = typeof h.args[0] === "number" ? h.args[0] : 0;
      const value = h.event === "timer_above" ? this.timer() : (this.host.loudness?.() ?? 0);
      const above = value > limit;
      if (above && !h.above && !(h.running && !h.running.done)) this.spawn(h);
      h.above = above;
    }
  }

  private ready(th: Thread): boolean {
    if (th.waitingPromise) return false;
    if (th.joinOn) {
      if (th.joinOn.every((t) => t.done)) { th.joinOn = undefined; return true; }
      return false;
    }
    if (th.frameStamp >= 0) return this.frame > th.frameStamp;
    return this.time >= th.wakeAt;
  }

  private resume(th: Thread): void {
    this.current = th;
    let value = th.resumeValue;
    th.resumeValue = undefined;
    th.frameStamp = -1;
    try {
      while (true) {
        const r = th.gen.next(value);
        value = undefined;
        if (r.done) { th.done = true; break; }
        const y = r.value;
        if (y === SLICE) return; // fim da fatia deste quadro
        th.loop = 0;
        if (y.t === "wait") { th.wakeAt = this.time + y.s; break; }
        if (y.t === "frame") { th.frameStamp = this.frame; break; }
        if (y.t === "join") { th.joinOn = y.threads; break; }
        if (y.t === "ask" || y.t === "promise") {
          const p = y.t === "ask" ? (this.host.ask ? this.host.ask(y.prompt) : "") : y.p;
          if (p && typeof (p as any).then === "function") {
            th.waitingPromise = true;
            (p as Promise<unknown>).then(
              (v) => { th.waitingPromise = false; th.resumeValue = v; },
              (err) => { th.waitingPromise = false; th.done = true; this.report(new RawError("PS-E015", { message: String(err) }), undefined); },
            );
            break;
          }
          value = p;
          continue;
        }
      }
    } catch (e) {
      th.done = true;
      if (e instanceof StopThread) { /* pare_script */ }
      else if (e instanceof PseudoError) this.fail(e.diagnostic);
      else if (e instanceof RawError) this.report(e, undefined);
      else throw e;
    } finally {
      this.current = undefined;
    }
    if (th.main && !this.startFired) {
      this.startFired = true;
      this.emit("start");
    }
  }

  private fail(d: Diagnostic) {
    this.diagnostics.push(d);
    this.host.error?.(d);
    if (this.stopOnError) this.stop();
  }

  private report(e: RawError, node: { from: number; to: number } | undefined) {
    const from = node?.from ?? 0, to = node?.to ?? 0;
    this.fail(makeDiagnostic(e.code, e.data, { range: this.map!.range(from, to), from, to }, this.opts));
  }

  // ------------------------------------------------------------------
  // Serviços usados pela biblioteca padrão
  // ------------------------------------------------------------------

  print(text: string) {
    if (this.host.print) this.host.print(text);
    else console.log(text);
  }
  now() { return this.time; }
  timer() { return this.time - this.timerStart; }
  resetTimer() { this.timerStart = this.time; }
  stopAll() { this.stop(); throw new StopThread(); }
  stopScript() { throw new StopThread(); }
  broadcast(name: string): Thread[] { return this.emit("message", name); }

  *createClone(target: Value): Gen<Value> {
    if (!this.host.clone) throw new RawError("PS-E015", { message: this.lang === "pt" ? "Este app não tem atores para clonar." : this.lang === "es" ? "Esta app no tiene actores para clonar." : "This app has no sprites to clone." });
    if (this.clones >= this.limits.clones) throw new RawError("PS-E014", { limit: this.limits.clones, what: "clones" });
    let id = this.host.clone(target === undefined ? this.current?.cloneId : target);
    if (id && typeof (id as any).then === "function") id = yield { t: "promise", p: id };
    if (id === undefined) return undefined;
    this.clones++;
    for (const h of this.handlers) if (h.event === "clone") this.spawn(h, [], id);
    return toValue(id);
  }

  deleteClone() {
    const id = this.current?.cloneId;
    if (id === undefined) return;
    this.host.deleteClone?.(id);
    this.clones--;
    for (const t of this.threads) if (t.cloneId === id) t.done = true;
    throw new StopThread();
  }

  // ------------------------------------------------------------------
  // Erros
  // ------------------------------------------------------------------

  private err(node: { from: number; to: number }, code: string, data: Record<string, any>): PseudoError {
    return new PseudoError(makeDiagnostic(code, data, { range: this.map!.range(node.from, node.to), from: node.from, to: node.to }, this.opts));
  }
  private text(node: { from: number; to: number }): string {
    const s = this.src.slice(node.from, node.to).replace(/\s+/g, " ");
    return s.length > 40 ? s.slice(0, 37) + "..." : s;
  }

  // ------------------------------------------------------------------
  // Comandos
  // ------------------------------------------------------------------

  private *execBlock(b: A.Block, parent: Env, reuse = false): Gen<Signal> {
    const env = reuse ? parent : new Env(parent);
    for (const s of b.body) {
      const sig = yield* this.exec(s, env);
      if (sig) return sig;
    }
    return undefined;
  }

  private tick(): boolean {
    return ++this.steps >= this.stepsPerFrame;
  }

  private loopTick(node: A.Stmt) {
    const th = this.current!;
    if (++th.loop > this.limits.loop) throw this.err({ from: node.from, to: node.from + 1 }, "PS-E005", { count: this.limits.loop.toLocaleString("pt-BR") });
  }

  private *exec(s: A.Stmt, env: Env): Gen<Signal> {
    if (this.tick()) yield SLICE;
    switch (s.kind) {
      case "Local": {
        const vals = yield* this.evalList(s.values, env);
        s.names.forEach((n, i) => {
          const v = vals[i];
          if (n.type) this.checkAnnotation(v, n.type, n.name, n);
          env.define(n.name, v);
        });
        return;
      }
      case "LocalFunction": {
        const ref: Ref = { v: undefined };
        env.vars.set(s.name, ref);
        ref.v = new PFunction(s.func, env, s.name);
        return;
      }
      case "FunctionDecl": {
        if (s.method) {
          const obj = yield* this.eval(s.target, env);
          if (!(obj instanceof PTable)) throw this.err(s.target, "PS-E003", { expr: this.text(s.target), key: s.method, type: typeOf(obj) });
          obj.set(s.method, new PFunction(s.func, env, s.func.name ?? s.method));
          return;
        }
        yield* this.assign(s.target, new PFunction(s.func, env, s.func.name ?? "?"), env);
        return;
      }
      case "Assign": {
        const vals = yield* this.evalList(s.values, env);
        for (let i = 0; i < s.targets.length; i++) yield* this.assign(s.targets[i], vals[i], env);
        return;
      }
      case "Compound": {
        const op = s.op.slice(0, -1);
        const t = s.target;
        if (t.kind === "Name") {
          const cur = yield* this.eval(t, env);
          const rhs = yield* this.eval(s.value, env);
          yield* this.assign(t, this.binop(op, cur, rhs, s), env);
        } else {
          const obj = yield* this.eval((t as any).obj, env);
          const key = t.kind === "Member" ? t.name : yield* this.eval((t as any).key, env);
          if (!(obj instanceof PTable)) throw this.err((t as any).obj, "PS-E003", { expr: this.text((t as any).obj), key: tostr(key), type: typeOf(obj) });
          const rhs = yield* this.eval(s.value, env);
          obj.set(key, this.binop(op, obj.get(key), rhs, s));
        }
        return;
      }
      case "CallStat":
        yield* this.evalMulti(s.call, env);
        return;
      case "Do":
        return yield* this.execBlock(s.body, env);
      case "While":
        while (truthy(yield* this.eval(s.cond, env))) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "Repeat":
        while (true) {
          this.loopTick(s);
          const inner = new Env(env);
          let sig: Signal;
          for (const st of s.body.body) {
            sig = yield* this.exec(st, inner);
            if (sig) break;
          }
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
          if (truthy(yield* this.eval(s.cond, inner))) break;
        }
        return;
      case "If":
        for (const c of s.clauses) {
          if (truthy(yield* this.eval(c.cond, env))) return yield* this.execBlock(c.body, env);
        }
        if (s.else) return yield* this.execBlock(s.else, env);
        return;
      case "NumericFor": {
        const a = yield* this.eval(s.start, env);
        const b = yield* this.eval(s.end, env);
        const c = s.step ? yield* this.eval(s.step, env) : 1;
        if (typeof a !== "number" || typeof b !== "number" || typeof c !== "number") throw this.err(s, "PS-E013", { zero: false });
        if (c === 0) throw this.err(s.step!, "PS-E013", { zero: true });
        for (let i = a; c > 0 ? i <= b : i >= b; i += c) {
          this.loopTick(s);
          const inner = new Env(env);
          inner.define(s.var.name, i);
          const sig = yield* this.execBlock(s.body, inner, true);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      }
      case "GenericFor":
        return yield* this.execGenericFor(s, env);
      case "Return": {
        const values = yield* this.evalList(s.values, env);
        return { s: "return", values };
      }
      case "Break": return BREAK;
      case "Continue": return CONTINUE;
      case "RepeatTimes": {
        const n = yield* this.eval(s.count, env);
        if (typeof n !== "number") throw this.err(s.count, "PS-E013", { zero: false });
        for (let i = 1; i <= n; i++) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      }
      case "Forever":
        while (true) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "RepeatUntilScratch":
        while (!truthy(yield* this.eval(s.cond, env))) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "WaitUntil":
        while (!truthy(yield* this.eval(s.cond, env))) {
          yield { t: "frame" };
        }
        return;
      case "When": {
        const args: Value[] = [];
        for (const a of s.args) args.push(yield* this.eval(a, env));
        this.handlers.push({ event: s.event, args, node: s, env });
        return;
      }
      case "TypeAlias":
        return;
    }
  }

  private *execGenericFor(s: Extract<A.Stmt, { kind: "GenericFor" }>, env: Env): Gen<Signal> {
    const vals = yield* this.evalList(s.exprs, env);
    const first = vals[0];
    const run = function* (this: VM, k: Value, v: Value): Gen<Signal> {
      this.loopTick(s);
      const inner = new Env(env);
      inner.define(s.vars[0].name, k);
      if (s.vars[1]) inner.define(s.vars[1].name, v);
      return yield* this.execBlock(s.body, inner, true);
    };
    if (first instanceof PTable) {
      // Iteração direta (Luau): para i, v em lista faca
      const snapshot = [...first.entries()];
      for (const [k, v] of snapshot) {
        const sig = yield* run.call(this, k, v);
        if (sig === BREAK) break;
        if (sig && sig !== CONTINUE) return sig;
      }
      return;
    }
    if (!(first instanceof PFunction) && !(first instanceof NativeFunction)) {
      throw this.err(s.exprs[0], "PS-E012", { expr: this.text(s.exprs[0]), type: typeOf(first) });
    }
    let control = vals[2];
    while (true) {
      const r = yield* this.callValue(first, [vals[1], control], undefined, s.exprs[0]);
      if (r[0] === undefined) break;
      control = r[0];
      this.loopTick(s);
      const inner = new Env(env);
      s.vars.forEach((p, i) => inner.define(p.name, r[i]));
      const sig = yield* this.execBlock(s.body, inner, true);
      if (sig === BREAK) break;
      if (sig && sig !== CONTINUE) return sig;
    }
    return;
  }

  private *assign(t: A.Expr, v: Value, env: Env): Gen<void> {
    if (t.kind === "Name") {
      const ref = env.lookup(t.name);
      if (ref) ref.v = v;
      else this.globals.set(t.name, v);
      return;
    }
    if (t.kind === "Member" || t.kind === "Index") {
      const obj = yield* this.eval(t.obj, env);
      const key = t.kind === "Member" ? t.name : yield* this.eval(t.key, env);
      if (!(obj instanceof PTable)) throw this.err(t.obj, "PS-E003", { expr: this.text(t.obj), key: tostr(key), type: typeOf(obj) });
      try { obj.set(key, v); } catch (e) { if (e instanceof RawError) throw this.err(t, e.code, e.data); throw e; }
      return;
    }
    throw this.err(t, "PS-E016", {});
  }

  // ------------------------------------------------------------------
  // Expressões
  // ------------------------------------------------------------------

  private isPure(e: A.Expr): boolean {
    let p = this.pure.get(e);
    if (p !== undefined) return p;
    switch (e.kind) {
      case "Call": case "Method": p = false; break;
      case "Binary": p = this.isPure(e.left) && this.isPure(e.right); break;
      case "Unary": p = this.isPure(e.arg); break;
      case "Paren": case "Cast": p = this.isPure(e.expr); break;
      case "Index": p = this.isPure(e.obj) && this.isPure(e.key); break;
      case "Member": p = this.isPure(e.obj); break;
      case "Table": p = e.fields.every((f) => this.isPure(f.value) && (f.kind !== "keyed" || this.isPure(f.key))); break;
      case "Interp": p = e.parts.every((x) => typeof x === "string" || this.isPure(x)); break;
      case "IfExpr": p = this.isPure(e.cond) && this.isPure(e.then) && this.isPure(e.else) && e.elseifs.every((x) => this.isPure(x.cond) && this.isPure(x.value)); break;
      default: p = true;
    }
    this.pure.set(e, p);
    return p;
  }

  /** Avalia uma expressão (um valor). */
  *eval(e: A.Expr, env: Env): Gen<Value> {
    if (this.isPure(e)) return this.ev(e, env);
    switch (e.kind) {
      case "Call": case "Method": return (yield* this.evalMulti(e, env))[0];
      case "Paren": case "Cast": return yield* this.eval(e.expr, env);
      case "Binary": {
        const a = yield* this.eval(e.left, env);
        if (e.op === "and") return truthy(a) ? yield* this.eval(e.right, env) : a;
        if (e.op === "or") return truthy(a) ? a : yield* this.eval(e.right, env);
        const b = yield* this.eval(e.right, env);
        return this.binop(e.op, a, b, e);
      }
      case "Unary": return this.unop(e.op, yield* this.eval(e.arg, env), e);
      case "Index": {
        const obj = yield* this.eval(e.obj, env);
        return this.index(obj, yield* this.eval(e.key, env), e);
      }
      case "Member": return this.member(e, yield* this.eval(e.obj, env));
      case "Table": {
        const t = new PTable();
        for (let i = 0; i < e.fields.length; i++) {
          const f = e.fields[i];
          if (f.kind === "item") {
            if (i === e.fields.length - 1 && (f.value.kind === "Call" || f.value.kind === "Method" || f.value.kind === "Vararg")) {
              for (const v of yield* this.evalMulti(f.value, env)) t.set(t.length + 1, v);
            } else t.set(t.length + 1, yield* this.eval(f.value, env));
          } else if (f.kind === "named") t.set(f.name, yield* this.eval(f.value, env));
          else t.set(yield* this.eval(f.key, env), yield* this.eval(f.value, env));
        }
        return t;
      }
      case "Interp": {
        let out = "";
        for (const p of e.parts) out += typeof p === "string" ? p : tostr(yield* this.eval(p, env));
        return this.checkStr(out, e);
      }
      case "IfExpr": {
        if (truthy(yield* this.eval(e.cond, env))) return yield* this.eval(e.then, env);
        for (const x of e.elseifs) if (truthy(yield* this.eval(x.cond, env))) return yield* this.eval(x.value, env);
        return yield* this.eval(e.else, env);
      }
    }
    return this.ev(e, env);
  }

  /** Avaliação direta (sem chamadas de função: não precisa pausar). */
  private ev(e: A.Expr, env: Env): Value {
    switch (e.kind) {
      case "Nil": return undefined;
      case "Bool": return e.value;
      case "Number": return e.value;
      case "String": return e.value;
      case "Vararg": return env.getVarargs()[0];
      case "Name": {
        if (e.builtin) return this.registry.value(e.builtin, this.lang);
        const ref = env.lookup(e.name);
        if (ref) return ref.v;
        return this.globals.get(e.name);
      }
      case "Member": return this.member(e, this.ev(e.obj, env));
      case "Index": return this.index(this.ev(e.obj, env), this.ev(e.key, env), e);
      case "Paren": case "Cast": return this.ev(e.expr, env);
      case "Binary": {
        const a = this.ev(e.left, env);
        if (e.op === "and") return truthy(a) ? this.ev(e.right, env) : a;
        if (e.op === "or") return truthy(a) ? a : this.ev(e.right, env);
        return this.binop(e.op, a, this.ev(e.right, env), e);
      }
      case "Unary": return this.unop(e.op, this.ev(e.arg, env), e);
      case "Function": return new PFunction(e, env, e.name ?? "?");
      case "Table": {
        const t = new PTable();
        try {
          for (let i = 0; i < e.fields.length; i++) {
            const f = e.fields[i];
            if (f.kind === "item") {
              if (i === e.fields.length - 1 && f.value.kind === "Vararg") for (const v of env.getVarargs()) t.set(t.length + 1, v);
              else t.set(t.length + 1, this.ev(f.value, env));
            } else if (f.kind === "named") t.set(f.name, this.ev(f.value, env));
            else t.set(this.ev(f.key, env), this.ev(f.value, env));
          }
        } catch (err) { if (err instanceof RawError) throw this.err(e, err.code, err.data); throw err; }
        return t;
      }
      case "Interp": {
        let out = "";
        for (const p of e.parts) out += typeof p === "string" ? p : tostr(this.ev(p, env));
        return this.checkStr(out, e);
      }
      case "IfExpr": {
        if (truthy(this.ev(e.cond, env))) return this.ev(e.then, env);
        for (const x of e.elseifs) if (truthy(this.ev(x.cond, env))) return this.ev(x.value, env);
        return this.ev(e.else, env);
      }
    }
    throw new Error("expressão inesperada: " + e.kind);
  }

  private member(e: Extract<A.Expr, { kind: "Member" }>, obj: Value): Value {
    if (e.builtin) return this.registry.value(e.builtin, this.lang);
    return this.index(obj, e.name, e, e.obj);
  }

  private index(obj: Value, key: Value, node: A.Expr, objNode?: A.Expr): Value {
    if (obj instanceof PTable) return obj.get(key);
    if (typeof obj === "string" && typeof key === "string") {
      const id = this.registry.stringMethodByWord[this.lang].get(key);
      if (id) return this.registry.value(id, this.lang);
    }
    const on = objNode ?? (node as any).obj ?? node;
    throw this.err(node, "PS-E003", { expr: this.text(on), key: tostr(key), type: typeOf(obj) });
  }

  private checkStr(s: string, node: A.Expr | A.Stmt): string {
    if (s.length > this.limits.string) throw this.err(node, "PS-E014", { limit: this.limits.string, what: "caracteres" });
    return s;
  }

  private binop(op: string, a: Value, b: Value, node: { from: number; to: number }): Value {
    switch (op) {
      case "==": return a === b;
      case "~=": return a !== b;
      case "..": {
        if ((typeof a === "string" || typeof a === "number") && (typeof b === "string" || typeof b === "number")) {
          return this.checkStr((typeof a === "number" ? fmtNumber(a) : a) + (typeof b === "number" ? fmtNumber(b) : b), node as any);
        }
        throw this.err(node, "PS-E004", { kind: "concat", op, a: typeOf(a), b: typeOf(b) });
      }
      case "<": case ">": case "<=": case ">=": {
        if ((typeof a === "number" && typeof b === "number") || (typeof a === "string" && typeof b === "string")) {
          switch (op) {
            case "<": return a < b;
            case ">": return a > b;
            case "<=": return a <= b;
            default: return a >= b;
          }
        }
        throw this.err(node, "PS-E004", { kind: "compare", op, a: typeOf(a), b: typeOf(b) });
      }
    }
    if (typeof a === "number" && typeof b === "number") {
      switch (op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        case "//": return Math.floor(a / b);
        case "%": return b === 0 ? NaN : a - Math.floor(a / b) * b;
        case "^": return Math.pow(a, b);
      }
    }
    const names: Record<string, string> = { "+": "add", "-": "sub", "*": "mul", "/": "div", "//": "idiv", "%": "mod", "^": "pow" };
    throw this.err(node, "PS-E004", { kind: "arith", op, opName: names[op] ?? op, a: typeOf(a), b: typeOf(b) });
  }

  private unop(op: string, v: Value, node: { from: number; to: number }): Value {
    if (op === "not") return !truthy(v);
    if (op === "-") {
      if (typeof v === "number") return -v;
      throw this.err(node, "PS-E004", { kind: "unary", a: typeOf(v) });
    }
    if (typeof v === "string") return utf8Len(v);
    if (v instanceof PTable) return v.length;
    throw this.err(node, "PS-E004", { kind: "len", a: typeOf(v) });
  }

  /** Avalia uma lista de expressões; a última pode trazer vários valores. */
  private *evalList(exprs: A.Expr[], env: Env): Gen<Value[]> {
    const out: Value[] = [];
    for (let i = 0; i < exprs.length; i++) {
      const e = exprs[i];
      if (i === exprs.length - 1 && (e.kind === "Call" || e.kind === "Method" || e.kind === "Vararg")) out.push(...(yield* this.evalMulti(e, env)));
      else out.push(yield* this.eval(e, env));
    }
    return out;
  }

  private *evalMulti(e: A.Expr, env: Env): Gen<Value[]> {
    if (e.kind === "Vararg") return env.getVarargs().slice();
    if (e.kind === "Call") {
      const fn = yield* this.eval(e.fn, env);
      const args = yield* this.evalList(e.args, env);
      return yield* this.callValue(fn, args, this.text(e.fn), e);
    }
    if (e.kind === "Method") {
      const obj = yield* this.eval(e.obj, env);
      const args = yield* this.evalList(e.args, env);
      let fn: Value;
      if (typeof obj === "string") {
        const id = this.registry.stringMethodByWord[this.lang].get(e.name);
        fn = id ? this.registry.value(id, this.lang) : undefined;
      } else if (obj instanceof PTable) fn = obj.get(e.name);
      else throw this.err(e.obj, "PS-E003", { expr: this.text(e.obj), key: e.name, type: typeOf(obj) });
      return yield* this.callValue(fn, [obj, ...args], `${this.text(e.obj)}:${e.name}`, e);
    }
    return [yield* this.eval(e, env)];
  }

  /** Chama uma função PSEUDO ou pronta. Devolve todos os valores de retorno. */
  *callValue(fn: Value, args: Value[], display?: string, node?: { from: number; to: number }): Gen<Value[]> {
    const at = node ?? { from: 0, to: 0 };
    if (fn instanceof PFunction) {
      const th = this.current!;
      if (++th.depth > this.limits.depth) {
        th.depth = 0;
        throw this.err(at, "PS-E006", { fn: fn.name, depth: this.limits.depth });
      }
      try {
        const env = new Env(fn.scope as Env);
        const f = fn.node;
        // Método declarado com ":" recebe self como primeiro argumento.
        const off = f.name && f.name.includes(":") ? 1 : 0;
        if (off) env.define("self", args[0]);
        f.params.forEach((p, i) => {
          const v = args[i + off];
          if (p.type) this.checkAnnotation(v, p.type, p.name, p);
          env.define(p.name, v);
        });
        if (f.vararg) env.varargs = args.slice(f.params.length + off);
        const sig = yield* this.execBlock(f.body, env, true);
        if (sig && (sig as ReturnSig).s === "return") return (sig as ReturnSig).values;
        return [];
      } finally {
        th.depth--;
      }
    }
    if (fn instanceof NativeFunction) {
      const ctx: NativeCtx = { lang: this.lang, displayName: display ?? fn.names[this.lang], vm: this, node: node };
      try {
        let r: any;
        if (fn.yields) r = yield* (fn.impl as any)(args, ctx);
        else r = (fn.impl as any)(args, ctx);
        if (r instanceof Multi) return r.values;
        return [r];
      } catch (e) {
        if (e instanceof RawError) throw this.err(at, e.code, e.data);
        throw e;
      }
    }
    const suggestion = null;
    throw this.err(at, "PS-E012", { expr: display ?? "?", type: typeOf(fn), suggestion });
  }

  // ------------------------------------------------------------------
  // Tipos (checagem simples em tempo de execução)
  // ------------------------------------------------------------------

  private checkAnnotation(v: Value, t: A.TypeNode, name: string, node: { from: number; to: number }) {
    if (this.matchesType(v, t)) return;
    throw this.err(node, "PS-E004", { kind: "annotation", name, expected: this.typeLabel(t), got: typeOf(v) });
  }

  private typeLabel(t: A.TypeNode): string {
    if (t.kind === "TName") return t.name;
    if (t.kind === "TOptional") return this.typeLabel(t.inner) + "?";
    if (t.kind === "TArray" || t.kind === "TTable") return "table";
    if (t.kind === "TFunction") return "function";
    return "?";
  }

  private matchesType(v: Value, t: A.TypeNode): boolean {
    switch (t.kind) {
      case "TName":
        if (!t.builtin) return true; // tipos do aluno: confiamos
        if (t.name === "any") return true;
        if (t.name === "nil") return v === undefined;
        return typeOf(v) === t.name;
      case "TOptional": return v === undefined || this.matchesType(v, t.inner);
      case "TArray": case "TTable": return v instanceof PTable;
      case "TFunction": return v instanceof PFunction || v instanceof NativeFunction;
      case "TUnion": return t.types.some((x) => this.matchesType(v, x));
      case "TString": return v === t.value;
      case "TParen": return this.matchesType(v, t.inner);
    }
  }
}

function normalizeMode(m: string): LimitMode {
  if (m === "aula" || m === "padrao" || m === "livre") return m;
  return LIMIT_ALIASES[m] ?? "padrao";
}
