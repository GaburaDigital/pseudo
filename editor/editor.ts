// Editor de código PSEUDO (CodeMirror 6).
// - Destaque de sintaxe pelo próprio leitor do PSEUDO (funciona nos três idiomas).
// - Erros sublinhados com mensagem e correção de um clique.
// - Autocompletar de palavras-chave, funções prontas, módulos, eventos e nomes do aluno.
// - Recuo automático: entra depois de "entao/faca/...", volta no "fim".

import { Compartment, EditorState, RangeSetBuilder, StateEffect, StateField, type Extension } from "@codemirror/state";
import {
  Decoration, EditorView, ViewPlugin, drawSelection, highlightActiveLine, highlightActiveLineGutter,
  keymap, lineNumbers, type DecorationSet, type ViewUpdate,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap, type Completion, type CompletionContext,
} from "@codemirror/autocomplete";
import { linter, lintKeymap, type Diagnostic as CMDiagnostic } from "@codemirror/lint";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { bracketMatching, indentOnInput, indentService, indentUnit } from "@codemirror/language";
import * as Pseudo from "../src/index.js";
import PseudoAPI from "../src/index.js";
import type { Lang } from "../src/lexicon.js";

export interface EditorOptions {
  doc?: string;
  /** Idioma usado quando o código não tem a linha --!idioma. */
  lang?: Lang;
  extensions?: Pseudo.Extension[];
  onChange?: (code: string) => void;
  readOnly?: boolean;
  /** Mostrar erros enquanto digita (padrão: sim). */
  lint?: boolean;
}

// ------------------------------------------------------------
// Linha rodando (jogos: acende o comando que está executando)
// ------------------------------------------------------------
const marcarRodando = StateEffect.define<{ from: number; to: number } | null>();
const linhaRodando = Decoration.line({ class: "pz-rodando" });
const campoRodando = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (!e.is(marcarRodando)) continue;
      if (!e.value) return Decoration.none;
      const ln = tr.state.doc.lineAt(Math.min(e.value.from, tr.state.doc.length));
      deco = Decoration.set([linhaRodando.range(ln.from)]);
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// ------------------------------------------------------------
// Destaque
// ------------------------------------------------------------
const refresh = StateEffect.define<null>();
const marks = new Map<string, Decoration>();
const mark = (cls: string) => {
  let d = marks.get(cls);
  if (!d) { d = Decoration.mark({ class: "pz-" + cls }); marks.set(cls, d); }
  return d;
};

function highlighter(getOpts: () => EditorOptions) {
  return ViewPlugin.fromClass(class {
    decorations: DecorationSet;
    constructor(view: EditorView) { this.decorations = this.build(view); }
    update(u: ViewUpdate) {
      if (u.docChanged || u.transactions.some((t) => t.effects.some((e) => e.is(refresh)))) this.decorations = this.build(u.view);
    }
    build(view: EditorView): DecorationSet {
      const o = getOpts();
      const b = new RangeSetBuilder<Decoration>();
      const code = view.state.doc.toString();
      let last = -1;
      for (const t of Pseudo.highlight(code, { lang: o.lang, extensions: o.extensions })) {
        if (t.from < last || t.cls === "punct") continue;
        b.add(t.from, t.to, mark(t.cls));
        last = t.to;
      }
      return b.finish();
    }
  }, { decorations: (v) => v.decorations });
}

// ------------------------------------------------------------
// Recuo
// ------------------------------------------------------------
const OPEN_END = /(\b(entao|then|entonces|faca|do|hacer|senao|else|sino|repita|repeat|repetir|vezes|times|veces|sempre|forever|siempre)|[{(])\s*$/;
const OPEN_FUNC = /\b(funcao|function|funcion)\b[^"'`]*\)\s*(:\s*[^=]+)?$/;
const OPEN_REPEAT_UNTIL = /^\s*(repita|repeat|repetir)\s+(ate|until|hasta)\b/;
const CLOSE_START = /^\s*((fim|end|fin|senao|else|sino|senaose|elseif|sinosi|ate|until|hasta)\b|[})])/;

function stripComment(line: string): string {
  // tira "-- comentário" fora de textos (aproximação simples)
  let q = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = ""; continue; }
    if (c === '"' || c === "'" || c === "`") q = c;
    else if (c === "-" && line[i + 1] === "-") return line.slice(0, i);
  }
  return line;
}

const pseudoIndent = indentService.of((cx, pos) => {
  const unit = cx.unit;
  // linha anterior que não está vazia (considerando a quebra de linha simulada do Enter)
  const curLine = cx.lineAt(pos, 1);
  let at = curLine.from;
  let prev = "";
  while (at > 0) {
    const l = cx.lineAt(at - 1, -1);
    if (l.text.trim()) { prev = l.text; break; }
    at = l.from;
  }
  if (!prev) return 0;
  const base = /^\s*/.exec(prev)![0].replace(/\t/g, " ".repeat(unit)).length;
  const p = stripComment(prev).trimEnd();
  const opens = OPEN_END.test(p) || OPEN_FUNC.test(p) || OPEN_REPEAT_UNTIL.test(p) || /^\s*(senaose|elseif|sinosi)\b/.test(p) && /\b(entao|then|entonces)\s*$/.test(p);
  let indent = base + (opens ? unit : 0);
  const cur = cx.textAfterPos(pos);
  if (CLOSE_START.test(cur)) indent -= unit;
  return Math.max(0, indent);
});

// ------------------------------------------------------------
// Autocompletar
// ------------------------------------------------------------
const TYPE_LABEL: Record<string, string> = { keyword: "keyword", function: "function", module: "namespace", event: "enum", type: "type", constant: "constant" };

function completer(getOpts: () => EditorOptions) {
  const cache = new Map<string, Completion[]>();
  const listFor = (lang: Lang, exts?: Pseudo.Extension[]) => {
    const key = lang + (exts?.length ?? 0);
    let l = cache.get(key);
    if (!l) {
      l = Pseudo.completionWords(lang, exts).map((w) => ({ label: w.label, type: TYPE_LABEL[w.type] ?? "variable", detail: w.detail ? "Luau: " + w.detail : undefined }));
      cache.set(key, l);
    }
    return l;
  };
  return (cx: CompletionContext) => {
    const o = getOpts();
    const code = cx.state.doc.toString();
    const lang = (Pseudo.detectLang(code) ?? o.lang ?? "pt") as Lang;
    // Palavra com acento: oferece a versão sem acento primeiro.
    const acc = cx.matchBefore(/[\p{L}_][\p{L}\p{N}_]*/u);
    if (acc && /[^\x00-\x7f]/.test(acc.text)) {
      const fixed = Pseudo.stripAccents(acc.text).replace(/[^A-Za-z0-9_]/g, "_");
      return { from: acc.from, options: [{ label: fixed, type: "text", detail: "sem acento", boost: 99 }] };
    }
    // Membro de módulo: matematica.|
    const mem = cx.matchBefore(/[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z0-9_]*/);
    if (mem) {
      const [mod, part] = mem.text.split(".");
      const w = Pseudo.completionWords(lang, o.extensions).find((x) => x.type === "module" && x.label === mod);
      if (w?.members) return { from: mem.to - part.length, options: w.members.map((m) => ({ label: m, type: "function" })) };
      return null;
    }
    const word = cx.matchBefore(/[A-Za-z_][A-Za-z0-9_]*/);
    if (!word || (word.from === word.to && !cx.explicit)) return null;
    if (word.text.length < 1 && !cx.explicit) return null;
    const own = new Set<string>();
    for (const m of code.matchAll(/\b[A-Za-z_][A-Za-z0-9_]*\b/g)) if (m[0] !== word.text) own.add(m[0]);
    const base = listFor(lang, o.extensions);
    const seen = new Set(base.map((b) => b.label));
    const mine = [...own].filter((n) => !seen.has(n)).map((n) => ({ label: n, type: "variable" }));
    return { from: word.from, options: [...base, ...mine], validFor: /^[A-Za-z0-9_]*$/ };
  };
}

// ------------------------------------------------------------
// Erros
// ------------------------------------------------------------
function pseudoLinter(getOpts: () => EditorOptions) {
  return linter((view) => {
    const o = getOpts();
    if (o.lint === false) return [];
    const code = view.state.doc.toString();
    const ds = Pseudo.check(code, { lang: o.lang, extensions: o.extensions });
    return ds.map((d): CMDiagnostic => {
      const from = Math.min(d.from, code.length);
      const to = Math.min(Math.max(d.to, from + 1), code.length);
      return {
        from: to > from ? from : Math.max(0, from - 1), to,
        severity: d.severity,
        source: d.code,
        message: `${d.parts.joke}\n${d.parts.fix}`,
        actions: d.fixes.map((f) => ({
          name: f.label.trim(),
          apply: (v: EditorView) => v.dispatch({ changes: f.edits.map((e) => ({ from: e.from, to: e.to, insert: e.text })) }),
        })),
      };
    });
  }, { delay: 450 });
}

// ------------------------------------------------------------
// Tema (cores vêm de variáveis CSS da página: --pz-keyword etc.)
// ------------------------------------------------------------
const theme = EditorView.theme({
  "&": { height: "100%", fontSize: "var(--pz-font-size, 15px)", backgroundColor: "var(--pz-bg)", color: "var(--pz-ink)" },
  ".cm-scroller": { fontFamily: "var(--pz-mono, ui-monospace, monospace)", lineHeight: "1.6" },
  ".cm-content": { caretColor: "var(--pz-caret)", padding: "10px 0" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--pz-caret)", borderLeftWidth: "2px" },
  ".cm-gutters": { backgroundColor: "var(--pz-bg)", color: "var(--pz-muted)", border: "none", paddingLeft: "4px" },
  ".cm-activeLine": { backgroundColor: "var(--pz-active-line)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--pz-active-line)", color: "var(--pz-ink)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "var(--pz-selection) !important" },
  ".cm-matchingBracket": { backgroundColor: "var(--pz-bracket)", outline: "1px solid var(--pz-muted)" },
  ".cm-selectionMatch": { backgroundColor: "var(--pz-selection-match)" },
  ".cm-tooltip": { backgroundColor: "var(--pz-panel)", color: "var(--pz-ink)", border: "1px solid var(--pz-line)", borderRadius: "8px" },
  ".cm-tooltip-autocomplete > ul > li": { padding: "4px 8px", minHeight: "32px", display: "flex", alignItems: "center" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--pz-accent)", color: "var(--pz-accent-ink)" },
  ".cm-completionDetail": { opacity: "0.7", marginLeft: "auto", paddingLeft: "12px", fontStyle: "normal" },
  ".cm-diagnostic": { whiteSpace: "pre-wrap", padding: "6px 10px", fontFamily: "system-ui, sans-serif", maxWidth: "420px" },
  ".cm-diagnosticAction": { backgroundColor: "var(--pz-accent)", color: "var(--pz-accent-ink)", borderRadius: "6px", padding: "4px 10px", minHeight: "32px", font: "inherit", fontWeight: "600" },
  ".cm-lintRange-error": { backgroundImage: "none", textDecoration: "underline wavy var(--pz-error)", textUnderlineOffset: "3px" },
  ".pz-rodando": { backgroundColor: "rgba(79,214,208,.18)", boxShadow: "inset 3px 0 0 #4fd6d0" },
  ".pz-keyword": { color: "var(--pz-keyword)", fontWeight: "600" },
  ".pz-literal": { color: "var(--pz-literal)", fontWeight: "600" },
  ".pz-number": { color: "var(--pz-number)" },
  ".pz-string": { color: "var(--pz-string)" },
  ".pz-comment": { color: "var(--pz-comment)", fontStyle: "italic" },
  ".pz-directive": { color: "var(--pz-comment)", fontWeight: "600" },
  ".pz-operator": { color: "var(--pz-operator)" },
  ".pz-variable": { color: "var(--pz-variable)" },
  ".pz-definition": { color: "var(--pz-variable)", fontWeight: "600" },
  ".pz-function": { color: "var(--pz-function)" },
  ".pz-builtin": { color: "var(--pz-builtin)" },
  ".pz-module": { color: "var(--pz-builtin)", fontWeight: "600" },
  ".pz-event": { color: "var(--pz-event)", fontWeight: "600" },
  ".pz-type": { color: "var(--pz-type)" },
  ".pz-property": { color: "var(--pz-property)" },
  ".pz-error": { color: "var(--pz-error)", textDecoration: "underline wavy var(--pz-error)" },
});

/** Cores padrão (claro e escuro). A página pode trocar qualquer variável. */
export const DEFAULT_CSS = `
:root {
  --pz-bg:#ffffff; --pz-panel:#ffffff; --pz-ink:#1f2330; --pz-muted:#8a90a3; --pz-line:#dfe2ec; --pz-caret:#1f2330;
  --pz-active-line:rgba(76,95,213,.06); --pz-selection:rgba(76,95,213,.22); --pz-selection-match:rgba(76,95,213,.12); --pz-bracket:rgba(76,95,213,.15);
  --pz-accent:#4c5fd5; --pz-accent-ink:#fff;
  --pz-keyword:#a626a4; --pz-literal:#0000e6; --pz-number:#0a7d55; --pz-string:#b4451b; --pz-comment:#6b7a6b;
  --pz-operator:#4b5263; --pz-variable:#0b2a6f; --pz-function:#8a5a00; --pz-builtin:#0e7490; --pz-event:#c2185b;
  --pz-type:#0f766e; --pz-property:#334e9e; --pz-error:#d32f2f;
}
.pz-code .pz-keyword{color:var(--pz-keyword);font-weight:600}.pz-code .pz-literal{color:var(--pz-literal);font-weight:600}
.pz-code .pz-number{color:var(--pz-number)}.pz-code .pz-string{color:var(--pz-string)}.pz-code .pz-comment{color:var(--pz-comment);font-style:italic}
.pz-code .pz-directive{color:var(--pz-comment);font-weight:600}.pz-code .pz-operator{color:var(--pz-operator)}.pz-code .pz-variable{color:var(--pz-variable)}
.pz-code .pz-definition{color:var(--pz-variable);font-weight:600}.pz-code .pz-function{color:var(--pz-function)}.pz-code .pz-builtin{color:var(--pz-builtin)}
.pz-code .pz-module{color:var(--pz-builtin);font-weight:600}.pz-code .pz-event{color:var(--pz-event);font-weight:600}.pz-code .pz-type{color:var(--pz-type)}
.pz-code .pz-property{color:var(--pz-property)}.pz-code .pz-error{color:var(--pz-error)}
:root[data-tema="escuro"]{
  --pz-bg:#161925; --pz-panel:#1f2332; --pz-ink:#e6e8f0; --pz-muted:#7c8296; --pz-line:#2c3040; --pz-caret:#ffffff;
  --pz-active-line:rgba(255,255,255,.05); --pz-selection:rgba(138,152,255,.30); --pz-selection-match:rgba(138,152,255,.15); --pz-bracket:rgba(138,152,255,.2);
  --pz-accent:#8a98ff; --pz-accent-ink:#10121a;
  --pz-keyword:#d38cf5; --pz-literal:#6cb6ff; --pz-number:#a8e6a3; --pz-string:#f0a878; --pz-comment:#7f9a7f;
  --pz-operator:#c8ccd8; --pz-variable:#9cdcfe; --pz-function:#f5e08a; --pz-builtin:#4ec9b0; --pz-event:#ff8ab4;
  --pz-type:#5fd1c1; --pz-property:#b4c7ff; --pz-error:#ff6b6b;
}
@media (prefers-color-scheme: dark) { :root:not([data-tema]) {
  --pz-bg:#161925; --pz-panel:#1f2332; --pz-ink:#e6e8f0; --pz-muted:#7c8296; --pz-line:#2c3040; --pz-caret:#ffffff;
  --pz-active-line:rgba(255,255,255,.05); --pz-selection:rgba(138,152,255,.30); --pz-selection-match:rgba(138,152,255,.15); --pz-bracket:rgba(138,152,255,.2);
  --pz-accent:#8a98ff; --pz-accent-ink:#10121a;
  --pz-keyword:#d38cf5; --pz-literal:#6cb6ff; --pz-number:#a8e6a3; --pz-string:#f0a878; --pz-comment:#7f9a7f;
  --pz-operator:#c8ccd8; --pz-variable:#9cdcfe; --pz-function:#f5e08a; --pz-builtin:#4ec9b0; --pz-event:#ff8ab4;
  --pz-type:#5fd1c1; --pz-property:#b4c7ff; --pz-error:#ff6b6b;
} }`;

export interface PseudoEditorHandle {
  view: EditorView;
  getValue(): string;
  setValue(code: string): void;
  setOptions(o: Partial<EditorOptions>): void;
  /** Acende a linha do trecho (from/to no texto) ou apaga a marca (null). */
  markRunning(r: { from: number; to: number } | null): void;
  focus(): void;
  destroy(): void;
}

let cssInjected = false;

/** Cria o editor dentro de `parent`. */
export function create(parent: HTMLElement, options: EditorOptions = {}): PseudoEditorHandle {
  if (!cssInjected && typeof document !== "undefined") {
    const st = document.createElement("style");
    st.textContent = DEFAULT_CSS;
    document.head.prepend(st);
    cssInjected = true;
  }
  let opts: EditorOptions = { lang: "pt", lint: true, ...options };
  const getOpts = () => opts;
  const ro = new Compartment();
  const exts: Extension[] = [
    lineNumbers(),
    highlightActiveLineGutter(),
    history(),
    drawSelection(),
    indentUnit.of("    "),
    EditorState.tabSize.of(4),
    EditorState.languageData.of(() => [{
      indentOnInput: /^\s*(fim|end|fin|senao|else|sino|senaose|elseif|sinosi|ate|until|hasta|\}|\))$/,
      closeBrackets: { brackets: ["(", "[", "{", "\"", "'", "`"] },
      commentTokens: { line: "--", block: { open: "--[[", close: "]]" } },
    }]),
    pseudoIndent,
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    autocompletion({ override: [completer(getOpts)], activateOnTyping: true, icons: false }),
    highlightActiveLine(),
    highlightSelectionMatches(),
    highlighter(getOpts),
    campoRodando,
    pseudoLinter(getOpts),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap, ...lintKeymap, indentWithTab]),
    EditorView.lineWrapping,
    ro.of(EditorState.readOnly.of(!!opts.readOnly)),
    EditorView.contentAttributes.of({ spellcheck: "false", autocorrect: "off", autocapitalize: "off", "aria-label": "Código PSEUDO" }),
    EditorView.updateListener.of((u) => { if (u.docChanged) opts.onChange?.(u.state.doc.toString()); }),
    theme,
  ];
  const view = new EditorView({ state: EditorState.create({ doc: opts.doc ?? "", extensions: exts }), parent });
  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (code) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }),
    setOptions: (o) => {
      opts = { ...opts, ...o };
      if (o.readOnly !== undefined) view.dispatch({ effects: ro.reconfigure(EditorState.readOnly.of(!!o.readOnly)) });
      // força redesenho do destaque
      view.dispatch({ effects: refresh.of(null) });
    },
    markRunning: (r) => view.dispatch({ effects: marcarRodando.of(r), ...(r ? { selection: { anchor: Math.min(r.from, view.state.doc.length) }, scrollIntoView: true } : {}) }),
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}

export { PseudoAPI as Pseudo };
export { IdeLibs, FileStore, Synth, TurtleState, CALLBACKS, SCREEN_W, SCREEN_H, noteToMidi } from "./libs.js";
export { EXEMPLOS } from "./exemplos.js";
export { createHelp } from "./ajuda.js";
export { leveAtivo, definirLeve, aoMudarLeve, iniciarLeve, pularQuadro } from "./leve.js";
