// Painel de ajuda do PSEUDO editor: sumário em árvore, busca, artigos com exemplos
// (Experimentar / Copiar) traduzidos para o idioma do código, e ajuda contextual (F1).

import PseudoAPI, { type Extension, type Lang } from "../src/index.js";
import { LANG_DIRECTIVE, KEYWORD_BY_WORD, CONTEXTUAL } from "../src/lexicon.js";
import { CONTEXT, DESC, TOPICS, type HelpBlock, type HelpTopic } from "./ajuda-conteudo.js";

export interface HelpOptions {
  getLang: () => Lang;
  extensions?: Extension[];
  /** Abre o exemplo no editor e roda. */
  onTry: (code: string) => void;
  /**
   * Desenha o exemplo em blocos (só leitura) dentro de `div`. Se for dado, cada exemplo
   * ganha a escolha "Código | Blocos". Pode devolver uma função que libera a memória.
   */
  renderBlocks?: (div: HTMLElement, code: string, lang: Lang) => (() => void) | void;
}

/** Preferência do aluno: ver os exemplos da ajuda em código ou em blocos. */
let verBlocos = false;
try { verBlocos = localStorage.getItem("pseudo-ajuda-blocos") === "1"; } catch { /* sem armazenamento */ }

const MODULE_TOPIC: Record<string, string> = {
  math: "matematica", string: "textos", table: "lista-lib", time: "tempo", screen: "tela", sound: "som", file: "arquivos",
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

interface Flat { topic: HelpTopic; path: HelpTopic[]; text: string }

export function createHelp(root: HTMLElement, o: HelpOptions) {
  // ---------- índices ----------
  const flat: Flat[] = [];
  const walk = (list: HelpTopic[], path: HelpTopic[]) => {
    for (const t of list) {
      const text = norm([t.title, t.keywords ?? "", ...(t.body ?? []).map((b) => typeof b === "string" ? b : "code" in b ? b.code : "")].join(" "));
      flat.push({ topic: t, path, text });
      if (t.children) walk(t.children, [...path, t]);
    }
  };
  walk(TOPICS, []);
  const byId = new Map(flat.map((f) => [f.topic.id, f]));
  const refTopic = new Map<string, string>();
  for (const f of flat) for (const b of f.topic.body ?? []) if (typeof b === "object" && "ref" in b) for (const id of b.ref) if (!refTopic.has(id)) refTopic.set(id, f.topic.id);
  // leitura linear (anterior / próximo)
  const order = flat.filter((f) => f.topic.body).map((f) => f.topic.id);

  // nomes das funções prontas no idioma atual
  const cat = PseudoAPI.catalog({ extensions: o.extensions });
  const names = new Map<string, Record<Lang, string>>();
  for (const d of cat.globals as any[]) {
    names.set(d.id, d.names);
    if (d.kind === "module") for (const m of d.members) names.set(m.id, { pt: `${d.names.pt}.${m.names.pt}`, en: `${d.names.en}.${m.names.en}`, es: `${d.names.es}.${m.names.es}` });
  }

  // ---------- estrutura ----------
  root.classList.add("help");
  root.textContent = "";
  const bar = el("div", "help-bar");
  const home = button("Sumário", "help-home");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar na ajuda (ex.: repetição, sorteio, texto)";
  search.setAttribute("aria-label", "Buscar na ajuda");
  bar.append(home, search);
  const body = el("div", "help-body");
  body.tabIndex = -1;
  root.append(bar, body);
  home.onclick = () => { search.value = ""; showIndex(); };
  search.oninput = () => { const q = search.value.trim(); if (q) showSearch(q); else showIndex(); };

  // ---------- desenho de texto seguro (`código` e **negrito**) ----------
  function rich(parent: HTMLElement, text: string) {
    const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    let last = 0, m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
      const tok = m[0];
      if (tok.startsWith("`")) parent.append(Object.assign(document.createElement("code"), { textContent: tok.slice(1, -1) }));
      else parent.append(Object.assign(document.createElement("strong"), { textContent: tok.slice(2, -2) }));
      last = m.index + tok.length;
    }
    if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
    return parent;
  }

  function translateExample(code: string, lang: Lang): string {
    if (lang === "pt") return code;
    const r = PseudoAPI.translate(LANG_DIRECTIVE.pt + "\n" + code, lang, { extensions: o.extensions });
    if (!r.ok || !r.value) return code;
    return r.value.split("\n").slice(1).join("\n").replace(/\n$/, "");
  }

  function highlighted(code: string, lang: Lang): HTMLElement {
    const pre = el("pre", "pz-code");
    let pos = 0;
    for (const t of PseudoAPI.highlight(code, { lang, extensions: o.extensions })) {
      if (t.from < pos) continue;
      if (t.from > pos) pre.append(document.createTextNode(code.slice(pos, t.from)));
      pre.append(Object.assign(document.createElement("span"), { className: "pz-" + t.cls, textContent: code.slice(t.from, t.to) }));
      pos = t.to;
    }
    if (pos < code.length) pre.append(document.createTextNode(code.slice(pos)));
    return pre;
  }

  // blocos desenhados nos exemplos da página aberta (liberados ao trocar de página)
  let descartar: (() => void)[] = [];
  let trocas: ((blocos: boolean) => void)[] = [];
  function limparBlocos() {
    for (const f of descartar) { try { f(); } catch { /* ok */ } }
    descartar = [];
    trocas = [];
  }

  function block(b: HelpBlock, lang: Lang): HTMLElement {
    if (typeof b === "string") return rich(el("p"), b);
    if ("code" in b) {
      const code = translateExample(b.code, lang);
      const box = el("figure", "help-example");
      if (b.title) box.append(Object.assign(el("figcaption"), { textContent: b.title }));
      const pre = highlighted(code, lang);
      box.append(pre);
      if (o.renderBlocks) {
        const area = el("div", "help-blocks");
        area.hidden = true;
        let desenhado = false;
        const seg = el("div", "help-seg");
        seg.setAttribute("role", "group");
        seg.setAttribute("aria-label", "Ver exemplo como");
        const bCod = button("Código", "");
        const bBlo = button("Blocos", "");
        const mostrar = (blocos: boolean) => {
          bCod.setAttribute("aria-pressed", String(!blocos));
          bBlo.setAttribute("aria-pressed", String(blocos));
          pre.hidden = blocos;
          area.hidden = !blocos;
          if (blocos && !desenhado) {
            desenhado = true;
            const fim = o.renderBlocks!(area, LANG_DIRECTIVE[lang] + "\n" + code + "\n", lang);
            if (fim) descartar.push(fim);
          }
        };
        const escolher = (blocos: boolean) => {
          verBlocos = blocos;
          try { localStorage.setItem("pseudo-ajuda-blocos", blocos ? "1" : "0"); } catch { /* ok */ }
          // vale para todos os exemplos da página aberta
          for (const f of trocas) f(blocos);
        };
        bCod.onclick = () => escolher(false);
        bBlo.onclick = () => escolher(true);
        seg.append(bCod, bBlo);
        box.insertBefore(seg, pre);
        box.append(area);
        trocas.push(mostrar);
        // desenha depois de entrar na página (precisa de tamanho)
        requestAnimationFrame(() => mostrar(verBlocos));
      }
      const acts = el("div", "help-actions");
      const tryBtn = button("Experimentar", "btn run small");
      tryBtn.onclick = () => o.onTry(LANG_DIRECTIVE[lang] + "\n" + code + "\n");
      const copy = button("Copiar", "btn small");
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(code); copy.textContent = "Copiado"; } catch { copy.textContent = "Não deu para copiar"; }
        setTimeout(() => { copy.textContent = "Copiar"; }, 1400);
      };
      acts.append(tryBtn, copy);
      box.append(acts);
      return box;
    }
    if ("list" in b) {
      const ul = el("ul");
      for (const item of b.list) ul.append(rich(el("li"), item));
      return ul;
    }
    if ("table" in b) return table(b.table);
    if ("tip" in b) return rich(el("p", "help-tip"), b.tip);
    if ("warn" in b) return rich(el("p", "help-warn"), b.warn);
    // referência de funções
    const rows: string[][] = [["Função", "O que faz"]];
    for (const id of b.ref) {
      const d = DESC[id];
      if (!d) continue;
      const n = names.get(id)?.[lang];
      const sig = n ? n + (d[0].includes("(") ? d[0].slice(d[0].indexOf("(")) : "") : d[0];
      rows.push(["`" + sig + "`", d[1]]);
    }
    const t = table(rows);
    t.classList.add("help-ref");
    return t;
  }

  function table(rows: string[][]): HTMLElement {
    const wrap = el("div", "help-table");
    const t = el("table");
    rows.forEach((r, i) => {
      const tr = el("tr");
      for (const c of r) tr.append(rich(el(i === 0 ? "th" : "td"), c));
      t.append(tr);
    });
    wrap.append(t);
    return wrap;
  }

  // ---------- telas ----------
  function showIndex() {
    limparBlocos();
    body.textContent = "";
    body.append(rich(el("p", "help-intro"), "Escolha um assunto. Os exemplos aparecem no idioma do seu código e podem ser abertos no editor com **Experimentar**."));
    const tree = (list: HelpTopic[]): HTMLElement => {
      const ul = el("ul", "help-tree");
      for (const t of list) {
        const li = el("li");
        if (t.body) {
          const b = button(t.title, "help-link");
          b.onclick = () => open(t.id);
          li.append(b);
        } else li.append(Object.assign(el("span", "help-group"), { textContent: t.title }));
        if (t.children) li.append(tree(t.children));
        ul.append(li);
      }
      return ul;
    };
    body.append(tree(TOPICS));
    body.scrollTop = 0;
  }

  function showSearch(q: string) {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hits = flat.filter((f) => f.topic.body && words.every((w) => f.text.includes(w)));
    limparBlocos();
    body.textContent = "";
    if (!hits.length) {
      body.append(rich(el("p"), `Nada encontrado para "${q}". Tente outra palavra, como **laço**, **lista** ou **sortear**.`));
      return;
    }
    const ul = el("ul", "help-tree");
    for (const h of hits) {
      const li = el("li");
      const b = button(h.topic.title, "help-link");
      b.onclick = () => open(h.topic.id);
      li.append(b);
      if (h.path.length) li.append(Object.assign(el("span", "help-path"), { textContent: " · " + h.path.map((p) => p.title).join(" › ") }));
      ul.append(li);
    }
    body.append(ul);
  }

  function open(id: string) {
    const f = byId.get(id);
    if (!f) return showIndex();
    const lang = o.getLang();
    limparBlocos();
    body.textContent = "";
    const crumbs = el("nav", "help-crumbs");
    crumbs.setAttribute("aria-label", "Caminho");
    const top = button("Sumário", "help-link");
    top.onclick = showIndex;
    crumbs.append(top);
    for (const p of f.path) crumbs.append(document.createTextNode(" › " + p.title));
    body.append(crumbs, Object.assign(el("h2"), { textContent: f.topic.title }));
    for (const b of f.topic.body ?? []) body.append(block(b, lang));
    if (lang !== "pt") body.append(rich(el("p", "help-tip"), "Os textos da ajuda ainda estão em português; os exemplos já aparecem no idioma do seu código."));
    // anterior / próximo
    const i = order.indexOf(id);
    const nav = el("div", "help-nav");
    if (i > 0) { const b = button("‹ " + byId.get(order[i - 1])!.topic.title, "btn small"); b.onclick = () => open(order[i - 1]); nav.append(b); }
    if (i >= 0 && i < order.length - 1) { const b = button(byId.get(order[i + 1])!.topic.title + " ›", "btn small"); b.onclick = () => open(order[i + 1]); nav.append(b); }
    body.append(nav);
    body.scrollTop = 0;
    body.focus({ preventScroll: true });
  }

  /** Abre o tópico da palavra (ajuda contextual). Devolve falso se não achou. */
  function openForWord(word: string, lang: Lang): boolean {
    const kw = KEYWORD_BY_WORD[lang].get(word);
    if (kw && CONTEXT[kw]) { open(CONTEXT[kw]); return true; }
    for (const [id, n] of Object.entries(CONTEXTUAL)) if (n[lang] === word && CONTEXT[id]) { open(CONTEXT[id]); return true; }
    for (const [id, n] of names) {
      const full = n[lang];
      const short = full.includes(".") ? full.slice(full.indexOf(".") + 1) : full;
      if (full === word || short === word || full.split(".")[0] === word) {
        const mod = id.split(".")[0];
        const topic = refTopic.get(id) ?? MODULE_TOPIC[mod] ?? MODULE_TOPIC[id];
        if (topic) { open(topic); return true; }
      }
    }
    return false;
  }

  showIndex();
  return { showIndex, open, openForWord, search: (q: string) => { search.value = q; showSearch(q); } };
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}
function button(text: string, cls: string): HTMLButtonElement {
  const b = el("button", cls);
  b.type = "button";
  b.textContent = text;
  return b;
}
