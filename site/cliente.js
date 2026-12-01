// cliente.js — comportamento do site do PSEUDO (entrada e documentação):
// menu no celular, idioma, Instalar (guardar o site para usar sem internet), abas de código,
// Copiar, Ver em blocos, busca, índice da página e filtro do registro de mudanças.
import { criarOffline, formatarMB } from "./offline.js";

const raiz = document.documentElement.dataset.raiz || "./";
const idioma = document.documentElement.dataset.idioma || "pt";
const T = JSON.parse(document.getElementById("textos-js")?.textContent || "{}");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

// ---------- menu (celular) e idioma ----------
const topo = $(".topo");
$(".bt-menu")?.addEventListener("click", () => {
  const aberto = topo.classList.toggle("aberto");
  $(".bt-menu").setAttribute("aria-expanded", String(aberto));
});
$$(".idiomas a").forEach((a) => a.addEventListener("click", () => guardar("pseudo-idioma", a.dataset.idioma)));
$(".bt-lateral")?.addEventListener("click", () => {
  const l = $(".lateral");
  const aberta = l.classList.toggle("aberta");
  $(".bt-lateral").setAttribute("aria-expanded", String(aberta));
});

// ---------- Instalar: guarda o site inteiro e oferece o ícone de app ----------
const offline = criarOffline(raiz);
let pedidoInstalar = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedidoInstalar = e; });
const painel = $(".painel-instalar");
const btInstalar = $(".bt-instalar");
async function montarPainel() {
  const status = $(".status", painel), barra = $("progress", painel), bt = $(".bt-guardar", painel), tam = $(".tam", painel);
  barra.hidden = true;
  if (!offline.suportado) { status.textContent = T.semSuporte; bt.hidden = true; return; }
  const e = await offline.estado("site");
  bt.hidden = false;
  bt.querySelector("span").textContent = e.salvo ? T.instalarAtualizar : T.instalarBotao;
  status.textContent = e.salvo ? T.instalado(e.info?.data ? new Date(e.info.data).toLocaleDateString(document.documentElement.lang) : "") : "";
  const bytes = await offline.tamanho("site");
  tam.textContent = bytes ? T.cerca(formatarMB(bytes, idioma)) : "";
}
// funções vêm como texto no JSON; reconstrói as que têm parâmetro
for (const k of ["instalado", "cerca", "baixando"]) if (typeof T[k] === "string") { const modelo = T[k]; T[k] = (x) => modelo.replace("{}", x); }
btInstalar?.addEventListener("click", () => {
  const abrir = painel.hidden;
  painel.hidden = !abrir;
  btInstalar.setAttribute("aria-expanded", String(abrir));
  if (abrir) { void montarPainel(); $(".bt-guardar", painel)?.focus(); }
});
$(".bt-fechar-painel", painel || document)?.addEventListener("click", () => { painel.hidden = true; btInstalar.setAttribute("aria-expanded", "false"); btInstalar.focus(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && painel && !painel.hidden) { painel.hidden = true; btInstalar.focus(); } });
document.addEventListener("click", (e) => { if (painel && !painel.hidden && !e.target.closest(".instalar-caixa")) painel.hidden = true; });
$(".bt-guardar", painel || document)?.addEventListener("click", async () => {
  const status = $(".status", painel), barra = $("progress", painel), bt = $(".bt-guardar", painel);
  bt.disabled = true; barra.hidden = false; barra.value = 0;
  try {
    await offline.salvar("site", (f) => { barra.value = f; status.textContent = T.baixando(Math.round(f * 100)); });
    if (pedidoInstalar) { pedidoInstalar.prompt(); pedidoInstalar = null; }
    else if (!matchMedia("(display-mode: standalone)").matches) status.dataset.dica = "1";
    await montarPainel();
    if (status.dataset.dica) status.textContent += " " + T.dicaInstalar;
  } catch {
    status.textContent = T.falhou;
  } finally { bt.disabled = false; barra.hidden = true; }
});

// ---------- código: abas PT/EN/ES, copiar, ver em blocos ----------
function mostrarIdiomaCodigo(l) {
  $$(".codigo").forEach((c) => {
    if (!c.querySelector(`pre[data-l="${l}"]`)) return;
    $$("pre", c).forEach((p) => (p.hidden = p.dataset.l !== l));
    $$(".abas button", c).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.l === l)));
    const ed = $(".bt-editor", c);
    if (ed) ed.href = ed.dataset["href" + l[0].toUpperCase() + l.slice(1)];
    const blocos = $(".area-blocos", c);
    if (blocos && !blocos.hidden) void desenharBlocos(c);
  });
}
$$(".codigo .abas button").forEach((b) => b.addEventListener("click", () => { guardar("pseudo-idioma-codigo", b.dataset.l); mostrarIdiomaCodigo(b.dataset.l); }));
const idiomaCodigo = ler("pseudo-idioma-codigo");
if (idiomaCodigo && idiomaCodigo !== idioma) mostrarIdiomaCodigo(idiomaCodigo);

$$(".bt-copiar").forEach((b) => b.addEventListener("click", async () => {
  const pre = $("pre:not([hidden])", b.closest(".codigo, .codigo-simples"));
  try { await navigator.clipboard.writeText(pre.textContent); } catch {
    const r = document.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r);
  }
  const s = b.querySelector("span"), antes = s.textContent;
  s.textContent = T.copiado; setTimeout(() => (s.textContent = antes), 1800);
}));

let carregando = null;
function carregarScript(src) {
  return new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.append(s); });
}
function bibliotecasBlocos() {
  carregando ??= (async () => {
    await carregarScript(raiz + "recursos/pseudo-editor.js");
    await carregarScript(raiz + "recursos/pseudo-blocos.js");
  })();
  return carregando;
}
async function desenharBlocos(c) {
  const area = $(".area-blocos", c);
  const pre = $("pre:not([hidden])", c);
  area.innerHTML = `<div class="carregando">${T.carregandoBlocos}</div>`;
  await bibliotecasBlocos();
  const tela = () => { const cv = document.createElement("canvas"); return cv; };
  const libs = new window.PseudoEditorLib.IdeLibs({ canvas: tela(), overlay: tela() });
  area.innerHTML = "";
  c._blocos?.workspace?.dispose?.();
  c._blocos = window.PseudoBlocos.createBlocksEditor(area, {
    lang: pre.dataset.l, extensions: libs.extensions, dark: true,
    injecao: { readOnly: true, scrollbars: true, zoom: { startScale: 0.8, controls: false, wheel: false } },
  });
  c._blocos.setCode(pre.textContent);
}
$$(".bt-blocos").forEach((b) => b.addEventListener("click", async () => {
  const c = b.closest(".codigo"), area = $(".area-blocos", c), s = b.querySelector("span");
  const abrir = area.hidden;
  area.hidden = !abrir;
  s.textContent = abrir ? T.verCodigo : T.verEmBlocos;
  b.setAttribute("aria-expanded", String(abrir));
  if (abrir) { try { await desenharBlocos(c); } catch { area.innerHTML = `<div class="carregando">:(</div>`; } }
}));

// ---------- busca ----------
const normal = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
let indice = null;
async function carregarIndice() {
  if (indice) return indice;
  const r = await fetch(raiz + `docs/${idioma}/busca.json`);
  indice = (await r.json()).map((p) => ({ ...p, n: normal(p.t), h: normal(p.s), x: normal(p.x) }));
  return indice;
}
$$(".busca input").forEach((inp) => {
  const lista = inp.closest(".busca").querySelector(".resultados");
  const nav = inp.closest(".lateral")?.querySelector("nav");
  inp.addEventListener("focus", () => void carregarIndice(), { once: true });
  inp.addEventListener("input", async () => {
    const q = normal(inp.value.trim());
    if (!q) { lista.innerHTML = ""; if (nav) nav.hidden = false; return; }
    const termos = q.split(/\s+/);
    const idx = await carregarIndice();
    const achados = idx.map((p) => {
      let pts = 0;
      for (const t of termos) {
        if (p.n.includes(t)) pts += 10; else if (p.h.includes(t)) pts += 5; else if (p.x.includes(t)) pts += 1; else return null;
      }
      return { p, pts };
    }).filter(Boolean).sort((a, b) => b.pts - a.pts).slice(0, 12);
    if (nav) nav.hidden = true;
    lista.innerHTML = achados.length
      ? achados.map(({ p }) => `<li><a href="${raiz}docs/${idioma}/${p.u}">${p.t.replace(/</g, "&lt;")}<small>${p.g}</small></a></li>`).join("")
      : `<li class="nada">${T.semResultados}</li>`;
  });
});

// ---------- índice da página: marca a seção que está na tela ----------
const linksIndice = $$(".indice a");
if (linksIndice.length && "IntersectionObserver" in window) {
  const alvos = linksIndice.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const obs = new IntersectionObserver((ents) => {
    for (const e of ents) if (e.isIntersecting) linksIndice.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id));
  }, { rootMargin: "0px 0px -70% 0px" });
  alvos.forEach((t) => obs.observe(t));
}

// ---------- registro de mudanças: filtro por ferramenta ----------
$$(".filtro button").forEach((b) => b.addEventListener("click", () => {
  $$(".filtro button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  const p = b.dataset.produto;
  $$(".cartao-data").forEach((cartao) => {
    let algum = false;
    $$("li", cartao).forEach((li) => { const v = !p || li.dataset.produto === p; li.hidden = !v; algum ||= v; });
    cartao.hidden = !algum;
  });
}));
