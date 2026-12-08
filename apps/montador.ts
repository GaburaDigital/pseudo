// Montador do PSEUDO apps: paleta, celular, árvore, propriedades, programa por tela,
// recursos, salvar no navegador, exportar e importar. Funciona no celular e no computador.

import PseudoAPI, { KEYWORDS, type Lang } from "../src/index.js";
import { TIPO, TIPOS, CATEGORIAS, NOMES_EVENTO, DICA_EVENTO, LIMITES, type PropDef, type TipoDef } from "./componentes.js";
import {
  acharComPai, novaTela, novoComponente, novoProjeto, normalizarProjeto, percorrer, todos, NOME_VALIDO,
  type Componente, type Projeto, type TelaApp, type Recurso,
} from "./modelo.js";
import { AppRunner, desenharTela, extensaoParaChecar, Carregadores } from "./executar.js";
import { iniciarLeve, leveAtivo, definirLeve, aoMudarLeve } from "../editor/leve.js";
import { categoriasDaTela, OCULTAR_APP } from "./blocos-app.js";
import { EXEMPLOS_APPS } from "./exemplos.js";
import { Guardados, baixar, gerarArquivoIA, gerarHTML, lerArquivoProjeto, nomeArquivo } from "./arquivos.js";

export interface MontadorOpcoes {
  /** PseudoEditor.create (editor de código). */
  criarEditor: (div: HTMLElement, o: any) => any;
  /** Carrega e devolve window.PseudoBlocos (preguiçoso). */
  carregarBlocos: () => any;
  /** Código do runtime (para o HTML exportado). */
  runtimeJS: () => string;
  /** Código do Leaflet (só entra no HTML exportado se o app tiver Mapa). */
  mapaJS?: () => string;
}

const $ = (id: string) => document.getElementById(id) as any;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", txt = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
};
const svg = (d: string, cls = "ic") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

const ULTIMO = "pseudo-apps-ultimo";

/** Arquivos aceitos em cada tipo de recurso. */
const ACEITA: Record<string, string> = { imagem: "image/*", som: "audio/*", video: "video/*", scratch: ".html,.htm,text/html" };
/** A partir de quanto um recurso merece aviso (vídeo e Scratch são naturalmente maiores). */
const limiteDe = (tipo: string) => (tipo === "video" ? 4 * 1024 * 1024 : tipo === "scratch" ? 8 * 1024 * 1024 : LIMITES.recursoBytes);

export async function iniciarMontador(o: MontadorOpcoes) {
  // o mapa (Leaflet) só é carregado quando um app com Mapa roda
  Carregadores.mapa = () => {
    const w = window as any;
    if (!w.L && o.mapaJS) { const sc = document.createElement("script"); sc.textContent = o.mapaJS(); document.head.appendChild(sc); }
    return w.L;
  };
  let p: Projeto;
  let tela: TelaApp;
  let selecionado = "";
  let modo: "desenho" | "programa" = "desenho";
  let runner: AppRunner | null = null;
  let editor: any = null;
  let blocos: any = null;
  let modoCodigo: "texto" | "blocos" = "blocos";

  // ---------- carregar o último projeto ----------
  try {
    const id = localStorage.getItem(ULTIMO);
    const g = id ? await Guardados.ler(id) : undefined;
    p = g ? normalizarProjeto(g) : novoProjeto("pt");
  } catch {
    p = novoProjeto("pt");
  }
  tela = p.telas[0];
  const L = () => p.idioma;
  const T = (pt: string, en: string, es: string) => ({ pt, en, es })[L()];

  // ---------- salvar (com atraso) ----------
  let tSalvar: any;
  function alterou(redesenhar = true) {
    p.alterado = Date.now();
    clearTimeout(tSalvar);
    tSalvar = setTimeout(async () => {
      try { await Guardados.salvar(p); localStorage.setItem(ULTIMO, p.id); $("salvo").textContent = T("Salvo", "Saved", "Guardado"); }
      catch { $("salvo").textContent = T("Não salvou", "Not saved", "No guardado"); }
    }, 500);
    $("salvo").textContent = "…";
    if (redesenhar) desenhar();
  }

  // ---------- toast ----------
  function toast(t: string) {
    const d = $("toast");
    d.textContent = t;
    d.classList.add("on");
    clearTimeout(d._t);
    d._t = setTimeout(() => d.classList.remove("on"), 2600);
  }

  // ============================================================
  // Paleta
  // ============================================================
  /** "Adicionar em": a caixa onde os componentes novos entram (é a caixa selecionada). */
  function desenharDestino() {
    const s = $("selDestino");
    if (!s) return;
    s.textContent = "";
    const d = destino();
    for (const c of todos(tela).filter((x) => TIPO.get(x.tipo)!.container)) {
      const prof = (() => { let n = 0; let r = acharComPai(tela, c.id); while (r?.pai) { n++; r = acharComPai(tela, r.pai.id); } return n; })();
      s.append(new Option(`${"\u00a0\u00a0".repeat(prof)}${c.nome}`, c.id, false, c.id === d.pai.id));
    }
  }
  $("selDestino").onchange = () => {
    const id = $("selDestino").value;
    selecionar(id);
    toast(T(`Os próximos componentes entram em ${acharComPai(tela, id)!.c.nome}.`, `New components go into ${acharComPai(tela, id)!.c.nome}.`, `Los próximos componentes entran en ${acharComPai(tela, id)!.c.nome}.`));
  };

  function desenharPaleta() {
    const box = $("paleta");
    box.textContent = "";
    for (const cat of CATEGORIAS) {
      const tipos = TIPOS.filter((t) => t.categoria === cat.id && t.id !== "Screen");
      if (!tipos.length) continue;
      box.append(el("h3", "", cat.names[L()]));
      const grade = el("div", "pal-grade");
      for (const t of tipos) {
        const b = el("button", "pal-item");
        b.type = "button";
        b.title = t.dica;
        b.innerHTML = svg(t.icone) + `<span>${t.names[L()]}</span>`;
        b.dataset.tipo = t.id;
        b.onclick = () => { if (Date.now() - arrastou > 300) adicionar(t.id); };
        b.addEventListener("pointerdown", (e) => iniciarArraste(e, { novo: t.id }));
        grade.append(b);
      }
      box.append(grade);
    }
  }

  /** Onde entra um componente novo: dentro do selecionado (se for caixa) ou logo depois dele. */
  function destino(): { pai: Componente; indice: number } {
    const r = selecionado ? acharComPai(tela, selecionado) : null;
    if (r) {
      const def = TIPO.get(r.c.tipo)!;
      if (def.container) return { pai: r.c, indice: r.c.filhos!.length };
      if (r.pai) return { pai: r.pai, indice: r.pai.filhos!.indexOf(r.c) + 1 };
    }
    return { pai: tela.raiz, indice: tela.raiz.filhos!.length };
  }

  function adicionar(tipo: string, onde?: { pai: Componente; indice: number }) {
    const c = novoComponente(tela, tipo, L());
    const def = TIPO.get(tipo)!;
    const d = !def.visivel ? { pai: tela.raiz, indice: tela.raiz.filhos!.length } : (onde ?? destino());
    d.pai.filhos!.splice(d.indice, 0, c);
    selecionado = c.id;
    alterou();
    atualizarExtensoes();
    if (mobile() && def.visivel) mostrarAba("tela");
    toast(T(`${c.nome} adicionado`, `${c.nome} added`, `${c.nome} agregado`));
  }

  // ============================================================
  // Celular (prévia) e seleção
  // ============================================================
  function desenhar() {
    if (runner) return;
    desenharTela($("telaApp"), p, tela, { lang: L(), selecionado });
    desenharInvisiveis();
    desenharArvore();
    desenharProps();
    desenharTelas();
    desenharAvisos();
    desenharDestino();
  }

  function desenharInvisiveis() {
    const box = $("invisiveis");
    box.textContent = "";
    const lista = todos(tela).filter((c) => !TIPO.get(c.tipo)!.visivel);
    box.hidden = !lista.length;
    if (!lista.length) return;
    box.append(el("span", "rot", T("Não visíveis:", "Non-visible:", "No visibles:")));
    for (const c of lista) {
      const b = el("button", "chip" + (c.id === selecionado ? " sel" : ""));
      b.type = "button";
      b.innerHTML = svg(TIPO.get(c.tipo)!.icone) + `<span>${c.nome}</span>`;
      b.onclick = () => selecionar(c.id);
      box.append(b);
    }
  }

  function selecionar(id: string) {
    selecionado = id;
    const area = $("telaApp");
    area.querySelectorAll(".pza-sel").forEach((x: Element) => x.classList.remove("pza-sel"));
    area.querySelector(`[data-id="${id}"]`)?.classList.add("pza-sel");
    desenharInvisiveis();
    desenharArvore();
    desenharProps();
    desenharDestino();
  }

  $("telaApp").addEventListener("click", (e: MouseEvent) => {
    if (runner) return;
    const alvo = (e.target as HTMLElement).closest("[data-id]") as HTMLElement | null;
    if (alvo) { selecionar(alvo.dataset.id!); if (mobile() && arrastou < Date.now() - 300) mostrarAba("props"); }
  });

  // ---------- arrastar: mouse (na hora) ou dedo (segurando um pouco) ----------
  let arrastou = 0;
  function arraste(item: { novo?: string; mover?: string }) {
    let fantasma: HTMLElement | null = null;
    let alvo: { pai: Componente; indice: number; el: HTMLElement; cls: string } | null = null;
    const limpar = () => { alvo?.el.classList.remove(alvo.cls); alvo = null; };
    return {
      mover(x: number, y: number) {
        if (!fantasma) {
          fantasma = el("div", "fantasma", item.novo ? TIPO.get(item.novo)!.names[L()] : acharComPai(tela, item.mover!)!.c.nome);
          document.body.append(fantasma);
        }
        fantasma.style.left = x + 12 + "px";
        fantasma.style.top = y + 12 + "px";
        limpar();
        const sob = document.elementFromPoint(x, y) as HTMLElement | null;
        const cel = sob?.closest("#telaApp [data-id]") as HTMLElement | null;
        if (!cel) return;
        const r = acharComPai(tela, cel.dataset.id!);
        if (!r) return;
        if (item.mover && (r.c.id === item.mover || contem(item.mover, r.c.id))) return;
        const def = TIPO.get(r.c.tipo)!;
        const caixa = cel.getBoundingClientRect();
        const lado = r.pai?.tipo === "HorizontalArrangement" || r.pai?.tipo === "TableArrangement";
        const rel = lado ? (x - caixa.left) / caixa.width : (y - caixa.top) / caixa.height;
        if (def.container && (r.c.tipo === "Screen" || (rel > 0.25 && rel < 0.75))) {
          alvo = { pai: r.c, indice: r.c.filhos!.length, el: cel, cls: "pza-alvo-dentro" };
        } else if (r.pai) {
          const i = r.pai.filhos!.indexOf(r.c);
          alvo = rel < 0.5 ? { pai: r.pai, indice: i, el: cel, cls: "pza-alvo-antes" } : { pai: r.pai, indice: i + 1, el: cel, cls: "pza-alvo-depois" };
        }
        alvo?.el.classList.add(alvo.cls);
      },
      soltar() {
        fantasma?.remove();
        if (!fantasma) return;
        arrastou = Date.now();
        const a = alvo;
        limpar();
        if (!a) return;
        if (item.novo) adicionar(item.novo, { pai: a.pai, indice: a.indice });
        else if (item.mover) moverPara(item.mover, a.pai, a.indice);
      },
    };
  }

  function iniciarArraste(e: PointerEvent, item: { novo?: string; mover?: string }) {
    if (e.pointerType !== "mouse" || e.button !== 0 || runner) return;
    const x0 = e.clientX, y0 = e.clientY;
    const a = arraste(item);
    let comecou = false;
    const mover = (ev: PointerEvent) => {
      if (!comecou && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      comecou = true;
      a.mover(ev.clientX, ev.clientY);
    };
    const soltar = () => {
      removeEventListener("pointermove", mover);
      removeEventListener("pointerup", soltar);
      if (comecou) a.soltar();
    };
    addEventListener("pointermove", mover);
    addEventListener("pointerup", soltar);
  }

  /** No celular: segure o componente por um instante e arraste para outra caixa. */
  $("telaApp").addEventListener("touchstart", (e: TouchEvent) => {
    if (runner || e.touches.length !== 1) return;
    const alvo = (e.target as HTMLElement).closest("[data-id]") as HTMLElement | null;
    if (!alvo || alvo.dataset.id === tela.raiz.id) return;
    const t0 = e.touches[0];
    let a: ReturnType<typeof arraste> | null = null;
    const timer = setTimeout(() => {
      a = arraste({ mover: alvo.dataset.id });
      selecionar(alvo.dataset.id!);
      try { navigator.vibrate?.(20); } catch { /* sem vibração */ }
      a.mover(t0.clientX, t0.clientY);
    }, 380);
    const mover = (ev: TouchEvent) => {
      const t = ev.touches[0];
      if (!a) { if (Math.hypot(t.clientX - t0.clientX, t.clientY - t0.clientY) > 10) fim(); return; }
      ev.preventDefault();
      a.mover(t.clientX, t.clientY);
    };
    const fim = () => {
      clearTimeout(timer);
      removeEventListener("touchmove", mover);
      removeEventListener("touchend", fim);
      removeEventListener("touchcancel", fim);
      if (a) { a.soltar(); arrastou = Date.now(); }
    };
    addEventListener("touchmove", mover, { passive: false });
    addEventListener("touchend", fim);
    addEventListener("touchcancel", fim);
  }, { passive: true });

  $("telaApp").addEventListener("pointerdown", (e: PointerEvent) => {
    const alvo = (e.target as HTMLElement).closest("[data-id]") as HTMLElement | null;
    if (alvo && alvo.dataset.id !== tela.raiz.id) iniciarArraste(e, { mover: alvo.dataset.id });
  });

  function contem(idPai: string, idFilho: string): boolean {
    const r = acharComPai(tela, idPai);
    let achou = false;
    if (r) percorrer(r.c, (c) => { if (c.id === idFilho) achou = true; });
    return achou;
  }

  function moverPara(id: string, pai: Componente, indice: number) {
    const r = acharComPai(tela, id);
    if (!r || !r.pai) return;
    const i = r.pai.filhos!.indexOf(r.c);
    r.pai.filhos!.splice(i, 1);
    if (r.pai === pai && i < indice) indice--;
    pai.filhos!.splice(indice, 0, r.c);
    selecionado = id;
    alterou();
  }

  // ============================================================
  // Árvore de componentes
  // ============================================================
  function desenharArvore() {
    const box = $("arvore");
    box.textContent = "";
    const ul = el("ul", "arv");
    const rec = (c: Componente, alvo: HTMLElement, nivel: number) => {
      const def = TIPO.get(c.tipo)!;
      const li = el("li");
      const b = el("button", "arv-item" + (c.id === selecionado ? " sel" : ""));
      b.type = "button";
      b.style.paddingLeft = 8 + nivel * 16 + "px";
      b.innerHTML = svg(def.icone) + `<span>${c.nome}</span>`;
      b.setAttribute("aria-current", String(c.id === selecionado));
      b.onclick = () => selecionar(c.id);
      li.append(b);
      alvo.append(li);
      for (const f of c.filhos ?? []) rec(f, alvo, nivel + 1);
    };
    rec(tela.raiz, ul, 0);
    box.append(ul);
  }

  // ============================================================
  // Propriedades
  // ============================================================
  function desenharProps() {
    const box = $("props");
    box.textContent = "";
    const r = acharComPai(tela, selecionado) ?? { c: tela.raiz, pai: null };
    const c = r.c;
    const def = TIPO.get(c.tipo)!;
    const cab = el("div", "prop-cab");
    cab.innerHTML = svg(def.icone, "ic grande");
    const tit = el("div");
    tit.append(el("strong", "", c.nome), el("span", "tipo", def.names[L()]));
    cab.append(tit);
    box.append(cab);
    box.append(el("p", "dica", def.dica));

    // nome
    if (c.tipo !== "Screen") {
      const linha = campoLinha(T("Nome", "Name", "Nombre"));
      const inp = el("input");
      inp.value = c.nome;
      inp.spellcheck = false;
      inp.autocapitalize = "off";
      inp.onchange = () => renomear(c, inp.value.trim(), inp);
      linha.append(inp);
      box.append(linha);
    }

    for (const d of def.props) {
      if (d.soPrograma) continue;
      box.append(editorProp(c, d));
    }

    // ações
    if (c.tipo !== "Screen") {
      const acoes = el("div", "prop-acoes");
      const bt = (rot: string, ic: string, fn: () => void, perigo = false) => {
        const b = el("button", "btn" + (perigo ? " perigo" : ""));
        b.type = "button";
        b.innerHTML = svg(ic) + `<span>${rot}</span>`;
        b.onclick = fn;
        acoes.append(b);
      };
      bt(T("Subir", "Up", "Subir"), "M12 19V5M5 12l7-7 7 7", () => deslocar(c, -1));
      bt(T("Descer", "Down", "Bajar"), "M12 5v14M5 12l7 7 7-7", () => deslocar(c, 1));
      bt(T("Duplicar", "Duplicate", "Duplicar"), "M8 8h12v12H8zM4 16V4h12", () => duplicar(c));
      bt(T("Excluir", "Delete", "Eliminar"), "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", () => excluir(c), true);
      box.append(acoes);
      // mover para outra caixa
      const caixas = todos(tela).filter((x) => TIPO.get(x.tipo)!.container && x.id !== c.id && !contem(c.id, x.id));
      if (TIPO.get(c.tipo)!.visivel && caixas.length > 1) {
        const linha = campoLinha(T("Mover para", "Move into", "Mover a"));
        const s = el("select");
        for (const x of caixas) s.append(new Option(x.nome, x.id, false, r.pai?.id === x.id));
        s.onchange = () => { const pai = acharComPai(tela, s.value)!.c; moverPara(c.id, pai, pai.filhos!.length); };
        linha.append(s);
        box.append(linha);
      }
    }

    // referência para programar
    box.append(referencia(c, def));
  }

  function campoLinha(rotulo: string): HTMLElement {
    const l = el("label", "prop");
    l.append(el("span", "prop-nome", rotulo));
    return l;
  }

  function editorProp(c: Componente, d: PropDef): HTMLElement {
    const linha = campoLinha(d.names[L()]);
    const v = c.props[d.id];
    const mudar = (novo: any, redesenhar = true) => { c.props[d.id] = novo; if (c.tipo === "Screen" && d.id === "title") { /* nada */ } alterou(redesenhar); };
    switch (d.tipo) {
      case "booleano": {
        const cx = el("input");
        cx.type = "checkbox";
        cx.className = "chave";
        cx.checked = !!v;
        cx.onchange = () => mudar(cx.checked);
        linha.classList.add("linha-bool");
        linha.append(cx);
        break;
      }
      case "numero": {
        const n = el("input");
        n.type = "number";
        n.inputMode = "decimal";
        n.value = String(v);
        if (d.min !== undefined) n.min = String(d.min);
        if (d.max !== undefined) n.max = String(d.max);
        n.onchange = () => { const x = Number(n.value); if (Number.isFinite(x)) mudar(x); };
        linha.append(n);
        break;
      }
      case "escolha": {
        const s = el("select");
        for (const [val, nomes] of d.opcoes!) s.append(new Option(nomes[L()], val, false, val === v));
        s.onchange = () => mudar(s.value);
        linha.append(s);
        break;
      }
      case "cor": {
        const grupo = el("div", "cor");
        const cor = el("input");
        cor.type = "color";
        cor.value = /^#[0-9a-f]{6}$/i.test(v) ? v : "#ffffff";
        const limpar = el("button", "btn mini", T("Padrão", "Default", "Predeterminado"));
        limpar.type = "button";
        // Sem redesenhar o painel: redesenhar troca o <input type=color> por outro
        // e o seletor do sistema fecha a cada toque. Só o celular é redesenhado.
        cor.oninput = () => { cor.classList.remove("vazia"); mudar(cor.value, false); desenharTelaSo(); };
        limpar.onclick = () => mudar("");
        if (!v) cor.classList.add("vazia");
        grupo.append(cor, limpar);
        linha.append(grupo);
        break;
      }
      case "lista": {
        const t = el("textarea");
        t.rows = 4;
        t.value = (v ?? []).join("\n");
        t.placeholder = T("Um item por linha", "One item per line", "Un elemento por línea");
        t.onchange = () => mudar(t.value.split("\n").map((x) => x.trim()).filter(Boolean));
        linha.append(t);
        break;
      }
      case "tamanho": {
        const grupo = el("div", "tam");
        const s = el("select");
        const tipoAtual = !v || v === "auto" ? "auto" : v === "cheia" ? "cheia" : String(v).endsWith("%") ? "pct" : "px";
        for (const [val, rot] of [["auto", T("Automático", "Automatic", "Automático")], ["cheia", T("Preencher", "Fill", "Llenar")], ["px", T("Pixels", "Pixels", "Píxeles")], ["pct", T("Porcentagem", "Percent", "Porcentaje")]] as const)
          s.append(new Option(rot, val, false, val === tipoAtual));
        const n = el("input");
        n.type = "number";
        n.inputMode = "numeric";
        n.min = "0";
        n.value = tipoAtual === "px" || tipoAtual === "pct" ? String(parseFloat(v)) : "";
        n.hidden = !(tipoAtual === "px" || tipoAtual === "pct");
        const aplicar = () => {
          n.hidden = !(s.value === "px" || s.value === "pct");
          if (s.value === "auto" || s.value === "cheia") return mudar(s.value);
          const x = Math.max(0, Number(n.value) || (s.value === "pct" ? 50 : 100));
          n.value = String(x);
          mudar(s.value === "pct" ? `${Math.min(100, x)}%` : String(x));
        };
        s.onchange = aplicar;
        n.onchange = aplicar;
        grupo.append(s, n);
        linha.append(grupo);
        break;
      }
      case "imagem":
      case "som":
      case "video":
      case "scratch": {
        const s = el("select");
        s.append(new Option(T("(nenhum)", "(none)", "(ninguno)"), "", false, !v));
        for (const r of p.recursos.filter((x) => x.tipo === d.tipo)) s.append(new Option(r.nome, r.nome, false, r.nome === v));
        const novo = "__enviar__";
        s.append(new Option(T("Enviar arquivo…", "Upload file…", "Subir archivo…"), novo));
        s.onchange = async () => {
          if (s.value !== novo) return mudar(s.value);
          const r = await enviarRecurso(ACEITA[d.tipo]);
          if (r) mudar(r.nome); else desenharProps();
        };
        linha.append(s);
        break;
      }
      case "textoLongo":
      case "texto":
      default: {
        const t = d.tipo === "textoLongo" ? el("textarea") : el("input");
        t.value = v ?? "";
        t.oninput = () => { c.props[d.id] = t.value; desenharTelaSo(); alterou(false); };
        t.onchange = () => mudar(t.value);
        linha.append(t);
      }
    }
    return linha;
  }

  /** Redesenha só o celular (enquanto digita, sem perder o foco do campo). */
  function desenharTelaSo() {
    if (runner) return;
    desenharTela($("telaApp"), p, tela, { lang: L(), selecionado });
  }

  function referencia(c: Componente, def: TipoDef): HTMLElement {
    const box = el("details", "ref");
    box.open = !mobile();
    box.append(el("summary", "", T("Para programar", "For programming", "Para programar")));
    const k = KEYWORDS;
    const lista = el("ul");
    const item = (codigo: string, dica: string) => {
      const li = el("li");
      li.append(el("code", "", codigo), el("span", "", " " + dica));
      lista.append(li);
    };
    for (const ev of def.eventos) item(`${k.when[L()]} ${c.nome}.${NOMES_EVENTO[ev][L()]} ${k.do[L()]}`, DICA_EVENTO[ev] ?? "");
    for (const d of def.props.slice(0, 6)) item(`${c.nome}.${d.names[L()]}${d.leitura ? "" : " = ..."}`, d.leitura ? T("(só leitura)", "(read-only)", "(solo lectura)") : "");
    for (const m of def.metodos) item(`${c.nome}:${m.names[L()]}(${m.args.map((a) => a[L()]).join(", ")})`, m.dica);
    box.append(lista);
    return box;
  }

  function renomear(c: Componente, novo: string, inp: HTMLInputElement) {
    if (novo === c.nome) return;
    const usado = p.telas.some((t) => todos(t).some((x) => x.nome === novo));
    const chave = Object.values(KEYWORDS).some((k: any) => k.pt === novo || k.en === novo || k.es === novo);
    if (!NOME_VALIDO.test(novo) || usado || chave) {
      toast(usado ? T("Esse nome já existe.", "That name is taken.", "Ese nombre ya existe.") : T("Use letras sem acento, números e _ (começando com letra).", "Use letters, digits and _ (starting with a letter).", "Usa letras sin tilde, números y _ (empezando con letra)."));
      inp.value = c.nome;
      return;
    }
    const velho = c.nome;
    c.nome = novo;
    // troca o nome também no programa da tela (só onde é nome, não em textos e comentários)
    tela.codigo = trocarNome(tela.codigo, velho, novo);
    if (editor && modoCodigo === "texto") editor.setValue(tela.codigo);
    alterou();
    atualizarExtensoes();
    if (blocos && modoCodigo === "blocos") blocos.setCode(tela.codigo);
  }

  /** Troca o nome no programa: só palavras inteiras, fora de textos e comentários. */
  function trocarNome(codigo: string, velho: string, novo: string): string {
    return codigo.split("\n").map((linha) => {
      const i = linha.indexOf("--");
      const cod = i >= 0 ? linha.slice(0, i) : linha;
      const resto = i >= 0 ? linha.slice(i) : "";
      return cod.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b([A-Za-z_][A-Za-z0-9_]*)\b/g, (_m, s, w) => (s ? s : w === velho ? novo : w)) + resto;
    }).join("\n");
  }

  function deslocar(c: Componente, d: number) {
    const r = acharComPai(tela, c.id);
    if (!r?.pai) return;
    const f = r.pai.filhos!;
    const i = f.indexOf(c), j = i + d;
    if (j < 0 || j >= f.length) return;
    [f[i], f[j]] = [f[j], f[i]];
    alterou();
  }

  function duplicar(c: Componente) {
    const r = acharComPai(tela, c.id);
    if (!r?.pai) return;
    const copia: Componente = JSON.parse(JSON.stringify(c));
    percorrer(copia, (x) => {
      x.id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const def = TIPO.get(x.tipo)!;
      const base = x.nome.replace(/\d+$/, "") || def.prefixo[L()];
      x.nome = "";
      const usados = new Set(todos(tela).map((y) => y.nome));
      percorrer(copia, (y) => { if (y.nome) usados.add(y.nome); });
      let k = 1;
      while (usados.has(base + k)) k++;
      x.nome = base + k;
    });
    r.pai.filhos!.splice(r.pai.filhos!.indexOf(c) + 1, 0, copia);
    selecionado = copia.id;
    alterou();
    atualizarExtensoes();
  }

  function excluir(c: Componente) {
    const r = acharComPai(tela, c.id);
    if (!r?.pai) return;
    const n = (() => { let k = 0; percorrer(c, () => k++); return k; })();
    if (n > 1 && !confirm(T(`Excluir ${c.nome} e os ${n - 1} componentes dentro dele?`, `Delete ${c.nome} and the ${n - 1} components inside it?`, `¿Eliminar ${c.nome} y los ${n - 1} componentes dentro?`))) return;
    r.pai.filhos!.splice(r.pai.filhos!.indexOf(c), 1);
    selecionado = r.pai.id;
    alterou();
    atualizarExtensoes();
    const usado = new RegExp(`\\b${c.nome}\\b`).test(tela.codigo);
    if (usado) toast(T(`O programa ainda usa ${c.nome}.`, `The program still uses ${c.nome}.`, `El programa todavía usa ${c.nome}.`));
  }

  // ============================================================
  // Telas
  // ============================================================
  function desenharTelas() {
    const s = $("selTela");
    s.textContent = "";
    for (const t of p.telas) s.append(new Option(t.nome, t.id, false, t.id === tela.id));
    $("btApagarTela").disabled = p.telas.length < 2;
  }
  $("selTela").onchange = () => trocarTela($("selTela").value);
  function trocarTela(id: string) {
    guardarCodigo();
    tela = p.telas.find((t) => t.id === id)!;
    selecionado = "";
    pararApp();
    desenhar();
    atualizarExtensoes();
    carregarCodigo();
  }
  $("btNovaTela").onclick = () => {
    guardarCodigo();
    const t = novaTela(p, L());
    p.telas.push(t);
    alterou(false);
    trocarTela(t.id);
    toast(T(`${t.nome} criada. Abra com ${"abrir_tela"}("${t.nome}").`, `${t.nome} created. Open it with open_screen("${t.nome}").`, `${t.nome} creada. Ábrela con abrir_pantalla("${t.nome}").`));
  };
  $("btApagarTela").onclick = () => {
    if (p.telas.length < 2) return;
    if (!confirm(T(`Apagar ${tela.nome} e o programa dela?`, `Delete ${tela.nome} and its program?`, `¿Borrar ${tela.nome} y su programa?`))) return;
    p.telas = p.telas.filter((t) => t !== tela);
    alterou(false);
    trocarTela(p.telas[0].id);
  };

  // ============================================================
  // Programa da tela (texto ou blocos)
  // ============================================================
  const extensoes = () => [extensaoParaChecar(tela, L())];

  const categoriasComponentes = (lang: Lang) => categoriasDaTela(p, tela, lang);

  function atualizarExtensoes() {
    if (editor) editor.setOptions({ extensions: extensoes(), lang: L() });
    if (blocos) blocos.setExtensions(extensoes());
    checar();
  }

  function criarEditorTexto() {
    if (editor) return;
    editor = o.criarEditor($("editor"), { doc: tela.codigo, lang: L(), extensions: extensoes(), onChange: () => { tela.codigo = editor.getValue(); alterou(false); checar(); } });
  }

  function temaEscuro(): boolean {
    const t = (window as any).PseudoTema;
    return t ? t.escuro() : matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function criarBlocos() {
    if (blocos) return blocos;
    const B = o.carregarBlocos();
    blocos = B.createBlocksEditor($("blocosArea"), {
      lang: L(), extensions: extensoes(), dark: temaEscuro(),
      extraCategorias: categoriasComponentes,
      ocultar: OCULTAR_APP,
      onChange: () => { const r = blocos.getCode(); tela.codigo = r.code; alterou(false); checar(); },
    });
    $("bDesfaz").onclick = () => blocos.undo();
    $("bRefaz").onclick = () => blocos.redo();
    $("bMais").onclick = () => blocos.zoom(1);
    $("bMenos").onclick = () => blocos.zoom(-1);
    $("bCentro").onclick = () => blocos.center();
    return blocos;
  }

  function guardarCodigo() {
    if (modo !== "programa") return;
    if (modoCodigo === "blocos" && blocos) tela.codigo = blocos.getCode().code;
    else if (editor) tela.codigo = editor.getValue();
    tela.modo = modoCodigo;
  }

  function carregarCodigo() {
    if (modo !== "programa") return;
    const quer = tela.modo ?? "blocos";
    mudarModoCodigo(quer, false);
  }

  function mudarModoCodigo(m: "texto" | "blocos", avisar = true) {
    if (m === "blocos") {
      const d = PseudoAPI.check(tela.codigo, { lang: L(), extensions: extensoes() });
      if (d.length) {
        if (avisar) toast(T("Corrija o erro antes de ir para os blocos.", "Fix the error before switching to blocks.", "Corrige el error antes de pasar a bloques."));
        m = "texto";
      }
    }
    modoCodigo = m;
    tela.modo = m;
    $("editor").hidden = m !== "texto";
    $("blocos").hidden = m !== "blocos";
    $("mTexto").setAttribute("aria-pressed", String(m === "texto"));
    $("mBlocos").setAttribute("aria-pressed", String(m === "blocos"));
    if (m === "texto") { criarEditorTexto(); editor.setOptions({ extensions: extensoes(), lang: L() }); if (editor.getValue() !== tela.codigo) editor.setValue(tela.codigo); }
    else {
      criarBlocos().resize();
      blocos.setExtensions(extensoes());
      const r = blocos.setCode(tela.codigo);
      if (!r.ok) { mudarModoCodigo("texto", false); return; }
      if (avisar && r.livres) toast(T(`${r.livres} parte(s) viraram código livre (cinza).`, `${r.livres} part(s) became free code (gray).`, `${r.livres} parte(s) quedaron como código libre (gris).`));
    }
    checar();
  }
  $("mTexto").onclick = () => { guardarCodigo(); mudarModoCodigo("texto"); };
  $("mBlocos").onclick = () => { guardarCodigo(); mudarModoCodigo("blocos"); };

  let tChecar: any;
  function checar() {
    clearTimeout(tChecar);
    tChecar = setTimeout(() => {
      const d = PseudoAPI.check(tela.codigo, { lang: L(), extensions: extensoes() });
      const st = $("status");
      if (!d.length) { st.textContent = T("Sem erros", "No errors", "Sin errores"); st.className = "ok"; $("dica").hidden = true; return; }
      st.textContent = T(`Linha ${d[0].range.start.line}: erro`, `Line ${d[0].range.start.line}: error`, `Línea ${d[0].range.start.line}: error`);
      st.className = "erro";
      $("dica").hidden = false;
      $("dica").textContent = `${d[0].parts.what} ${d[0].parts.fix}`;
    }, 250);
  }

  // ============================================================
  // Modo (desenho / programa) e abas do celular
  // ============================================================
  function mudarModo(m: "desenho" | "programa") {
    if (m === modo) return;
    guardarCodigo();
    modo = m;
    $("main").dataset.modo = m;
    $("modoDesenho").setAttribute("aria-pressed", String(m === "desenho"));
    $("modoPrograma").setAttribute("aria-pressed", String(m === "programa"));
    if (m === "programa") carregarCodigo();
    else desenhar();
    if (mobile()) mostrarAba(m === "programa" ? "programa" : "tela");
    ajustarCelular();
  }
  $("modoDesenho").onclick = () => mudarModo("desenho");
  $("modoPrograma").onclick = () => mudarModo("programa");

  const mobile = () => matchMedia("(max-width: 899px)").matches;
  function mostrarAba(a: string) {
    $("main").dataset.aba = a;
    for (const b of document.querySelectorAll(".mtabs button")) b.setAttribute("aria-selected", String((b as HTMLElement).dataset.aba === a));
    if (a === "programa" && modo !== "programa") mudarModo("programa");
    if (a !== "programa" && a !== "tela" && modo === "programa") { guardarCodigo(); modo = "desenho"; $("main").dataset.modo = "desenho"; desenhar(); }
    if (a === "programa" && blocos && modoCodigo === "blocos") requestAnimationFrame(() => blocos.resize());
    ajustarCelular();
  }
  for (const b of document.querySelectorAll(".mtabs button")) (b as HTMLElement).onclick = () => {
    const a = (b as HTMLElement).dataset.aba!;
    if (a === "mais") return abrir($("dlgMais"));
    mostrarAba(a);
  };

  // celular do tamanho certo (escala para caber)
  function ajustarCelular() {
    const cel = $("celular");
    const box = $("centroCel");
    if (!cel || !box) return;
    if (mobile()) { cel.style.transform = ""; return; }
    const w = 380, h = 760;
    const s = Math.min(1, (box.clientWidth - 16) / w, (box.clientHeight - 16) / h);
    cel.style.transform = `scale(${Math.max(0.4, s)})`;
  }
  addEventListener("resize", () => { ajustarCelular(); if (blocos && modoCodigo === "blocos" && modo === "programa") blocos.resize(); });

  // ============================================================
  // Rodar
  // ============================================================
  function rodarApp() {
    guardarCodigo();
    pararApp(true);
    $("saida").textContent = "";
    const area = $("telaApp");
    area.textContent = "";
    area.classList.remove("pza-desenho");
    runner = new AppRunner(area, p, {
      lang: L(),
      print: (t) => { const l = el("div", "", t); $("saida").append(l); l.scrollIntoView({ block: "nearest" }); },
    });
    try { runner.iniciar(tela.nome); } catch (e: any) { toast(e.message); }
    $("btRodar").classList.add("rodando");
    $("btRodar").querySelector("span").textContent = T("Parar", "Stop", "Detener");
    $("celular").classList.add("rodando");
    $("main").classList.add("rodando");
    requestAnimationFrame(ajustarCelular);
    if (mobile()) mostrarAba("tela");
  }
  function pararApp(silencioso = false) {
    if (!runner) return;
    runner.parar();
    runner = null;
    $("btRodar").classList.remove("rodando");
    $("btRodar").querySelector("span").textContent = T("Rodar", "Run", "Ejecutar");
    $("celular").classList.remove("rodando");
    $("main").classList.remove("rodando");
    if (!silencioso) desenhar();
  }
  $("btRodar").onclick = () => (runner ? pararApp() : rodarApp());

  // ============================================================
  // Recursos (imagens e sons)
  // ============================================================
  async function enviarRecurso(accept: string): Promise<Recurso | null> {
    const inp = el("input");
    inp.type = "file";
    inp.accept = accept;
    const f: File | null = await new Promise((ok) => { inp.onchange = () => ok(inp.files?.[0] ?? null); inp.click(); });
    if (!f) return null;
    const tipo: Recurso["tipo"] = f.type.startsWith("image/") ? "imagem" : f.type.startsWith("audio/") ? "som" : f.type.startsWith("video/") ? "video"
      : /\.html?$/i.test(f.name) || f.type === "text/html" ? "scratch" : "imagem";
    if (tipo === "scratch") {
      const inicio = await f.slice(0, 400_000).text();
      if (!/Scaffolding|scaffolding|turbowarp/i.test(inicio)) toast(T("Esse .html não parece vir do TurboWarp Packager. Vou guardar mesmo assim.", "This .html doesn't look like a TurboWarp Packager file. Saving anyway.", "Este .html no parece del TurboWarp Packager. Lo guardo igual."));
    }
    let dados = await lerComoURL(f);
    let reduzida = false;
    if (tipo === "imagem" && f.size > 300 * 1024 && !/svg|gif/.test(f.type)) {
      const menor = await reduzirImagem(dados, 1280);
      if (menor && menor.length < dados.length) { dados = menor; reduzida = true; }
    }
    const bytes = Math.round(dados.length * 0.75);
    let nome = f.name.replace(/[^A-Za-z0-9._-]+/g, "_");
    const usados = new Set(p.recursos.map((r) => r.nome));
    for (let i = 2; usados.has(nome); i++) nome = nome.replace(/(\.[^.]+)?$/, (ext) => `_${i}${ext}`);
    const r: Recurso = { nome, tipo, dados, bytes };
    p.recursos.push(r);
    alterou();
    if (reduzida) toast(T("Imagem grande: diminuí para ficar leve no celular.", "Large image: resized to keep the app light.", "Imagen grande: la reduje para que la app sea ligera."));
    if (bytes > limiteDe(tipo)) toast(T(`${nome} é pesado (${Math.round(bytes / 1024)} KB). O app pode demorar para abrir.`, `${nome} is heavy (${Math.round(bytes / 1024)} KB). The app may load slowly.`, `${nome} es pesado (${Math.round(bytes / 1024)} KB). La app puede tardar en abrir.`));
    desenharRecursos();
    return r;
  }

  function lerComoURL(f: File): Promise<string> {
    return new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => erro(r.error); r.readAsDataURL(f); });
  }

  function reduzirImagem(url: string, max: number): Promise<string | null> {
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        const png = /^data:image\/png/.test(url);
        ok(c.toDataURL(png ? "image/png" : "image/jpeg", 0.85));
      };
      img.onerror = () => ok(null);
      img.src = url;
    });
  }

  function desenharRecursos() {
    const box = $("listaRecursos");
    box.textContent = "";
    const total = p.recursos.reduce((s, r) => s + r.bytes, 0);
    $("totalRecursos").textContent = T(`${p.recursos.length} arquivo(s), ${Math.round(total / 1024)} KB`, `${p.recursos.length} file(s), ${Math.round(total / 1024)} KB`, `${p.recursos.length} archivo(s), ${Math.round(total / 1024)} KB`);
    if (!p.recursos.length) box.append(el("p", "dica", T("Nenhum arquivo ainda. Envie imagens e sons para usar nos componentes.", "No files yet. Upload images and sounds to use in components.", "Aún no hay archivos. Sube imágenes y sonidos para usar en los componentes.")));
    for (const r of p.recursos) {
      const linha = el("div", "rec");
      if (r.tipo === "imagem") { const i = el("img"); i.src = r.dados; i.alt = ""; linha.append(i); }
      else linha.insertAdjacentHTML("beforeend", svg("M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7", "ic grande"));
      const info = el("div", "rec-info");
      info.append(el("strong", "", r.nome), el("span", "", `${r.tipo} · ${Math.round(r.bytes / 1024)} KB`));
      linha.append(info);
      const apagar = el("button", "btn mini perigo", T("Apagar", "Delete", "Borrar"));
      apagar.type = "button";
      apagar.onclick = () => {
        const usos = p.telas.flatMap((t) => todos(t)).filter((c) => Object.values(c.props).includes(r.nome));
        if (usos.length && !confirm(T(`${r.nome} é usado por ${usos.map((c) => c.nome).join(", ")}. Apagar mesmo assim?`, `${r.nome} is used by ${usos.map((c) => c.nome).join(", ")}. Delete anyway?`, `${r.nome} lo usa ${usos.map((c) => c.nome).join(", ")}. ¿Borrar igual?`))) return;
        p.recursos = p.recursos.filter((x) => x !== r);
        alterou();
        desenharRecursos();
      };
      linha.append(apagar);
      box.append(linha);
    }
  }
  $("btEnviarRecurso").onclick = () => enviarRecurso(Object.values(ACEITA).join(","));

  // ============================================================
  // Avisos (não impedem nada)
  // ============================================================
  function avisos(): string[] {
    const out: string[] = [];
    for (const t of p.telas) {
      const n = todos(t).length;
      if (n > LIMITES.componentesPorTela) out.push(T(`${t.nome} tem ${n} componentes. Telas muito cheias ficam lentas em celulares simples.`, `${t.nome} has ${n} components. Crowded screens are slow on basic phones.`, `${t.nome} tiene ${n} componentes. Las pantallas muy llenas son lentas en celulares sencillos.`));
      for (const c of todos(t)) {
        if (c.tipo === "Clock" && c.props.on && c.props.interval < LIMITES.intervaloMinimo) out.push(T(`${c.nome} dispara a cada ${c.props.interval} ms: gasta bateria. Use 25 ms ou mais (30 ms já dá um jogo fluido).`, `${c.nome} fires every ${c.props.interval} ms: drains battery. Use 25 ms or more (30 ms is already smooth).`, `${c.nome} dispara cada ${c.props.interval} ms: gasta batería. Usa 25 ms o más (30 ms ya es fluido).`));
      }
    }
    const total = p.recursos.reduce((s, r) => s + r.bytes, 0);
    if (total > LIMITES.recursosBytes) out.push(T(`Os recursos somam ${(total / 1048576).toFixed(1)} MB. O HTML exportado fica pesado para abrir no celular.`, `Assets add up to ${(total / 1048576).toFixed(1)} MB. The exported HTML gets heavy on phones.`, `Los recursos suman ${(total / 1048576).toFixed(1)} MB. El HTML exportado queda pesado en el celular.`));
    for (const r of p.recursos) if (r.bytes > limiteDe(r.tipo)) out.push(T(`${r.nome} tem ${Math.round(r.bytes / 1024)} KB.`, `${r.nome} is ${Math.round(r.bytes / 1024)} KB.`, `${r.nome} tiene ${Math.round(r.bytes / 1024)} KB.`));
    return out;
  }
  function desenharAvisos() {
    const a = avisos();
    const b = $("btAvisos");
    b.hidden = !a.length;
    b.querySelector("span").textContent = String(a.length);
    const box = $("listaAvisos");
    box.textContent = "";
    for (const t of a) box.append(el("li", "", t));
  }

  // ============================================================
  // Janelas
  // ============================================================
  let antes: Element | null = null;
  function abrir(d: HTMLElement) {
    antes = document.activeElement;
    blocos?.fecharPaleta?.();
    d.hidden = false;
    (d.querySelector("button, input, select") as HTMLElement | null)?.focus();
  }
  function fechar(d: HTMLElement) { d.hidden = true; (antes as HTMLElement | null)?.focus?.(); }
  for (const d of document.querySelectorAll(".sheet")) {
    d.addEventListener("click", (e) => { if (e.target === d || (e.target as HTMLElement).closest("[data-fechar]")) fechar(d as HTMLElement); });
    d.addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Escape") fechar(d as HTMLElement); });
  }
  $("btRecursos").onclick = () => { desenharRecursos(); abrir($("dlgRecursos")); };
  $("btExemplos").onclick = () => { desenharExemplos(); abrir($("dlgExemplos")); };
  $("maisExemplos").onclick = () => { fechar($("dlgMais")); desenharExemplos(); abrir($("dlgExemplos")); };

  // ---------- exemplos ----------
  function desenharExemplos() {
    const box = $("listaExemplos");
    box.textContent = "";
    for (const ex of EXEMPLOS_APPS) {
      const b = el("button", "ex-card");
      b.type = "button";
      const ic = el("span", "ex-ic");
      ic.style.background = ex.cor;
      ic.innerHTML = svg(ex.icone);
      b.append(ic, el("b", "", ex.titulo), el("span", "", ex.descricao), el("i", "", ex.aprende));
      b.onclick = () => {
        guardarCodigo();
        const novo = normalizarProjeto(ex.criar(L()));
        trocarProjeto(novo);
        fechar($("dlgExemplos"));
        toast(T(`Exemplo "${novo.nome}" aberto. Aperte Rodar para testar.`, `Example "${novo.nome}" opened. Press Run to try it.`, `Ejemplo "${novo.nome}" abierto. Pulsa Ejecutar para probarlo.`));
      };
      box.append(b);
    }
  }

  // ---------- programar com mais espaço (computador) ----------
  $("btAmpliar").onclick = () => {
    const largo = $("main").dataset.largo === "1";
    $("main").dataset.largo = largo ? "" : "1";
    $("btAmpliar").setAttribute("aria-pressed", String(!largo));
    $("btAmpliar").querySelector("span").textContent = largo ? T("Ampliar", "Expand", "Ampliar") : T("Layout normal", "Normal layout", "Diseño normal");
    try { localStorage.setItem("pseudo-apps-largo", largo ? "" : "1"); } catch { /* ok */ }
    requestAnimationFrame(() => { blocos?.resize(); ajustarCelular(); });
  };
  try { if (localStorage.getItem("pseudo-apps-largo") === "1") $("btAmpliar").click(); } catch { /* ok */ }
  $("btAvisos").onclick = () => abrir($("dlgAvisos"));
  $("btExportar").onclick = () => abrir($("dlgExportar"));
  $("btProjeto").onclick = () => { desenharProjetos(); abrir($("dlgProjetos")); };
  $("maisRecursos").onclick = () => { fechar($("dlgMais")); desenharRecursos(); abrir($("dlgRecursos")); };
  $("maisExportar").onclick = () => { fechar($("dlgMais")); abrir($("dlgExportar")); };
  $("maisProjeto").onclick = () => { fechar($("dlgMais")); desenharProjetos(); abrir($("dlgProjetos")); };

  // ---------- exportar ----------
  function exportar(qual: "html" | "ia" | "projeto") {
    guardarCodigo();
    const base = nomeArquivo(p.nome);
    let nome = "", texto = "", tipo = "";
    if (qual === "html") {
      const temMapa = p.telas.some((t) => todos(t).some((c) => c.tipo === "Map"));
      nome = `${base}.html`; texto = gerarHTML(p, o.runtimeJS(), temMapa && o.mapaJS ? [o.mapaJS()] : []); tipo = "text/html";
    }
    if (qual === "ia") { nome = `${base}.ia.md`; texto = gerarArquivoIA(p); tipo = "text/markdown"; }
    if (qual === "projeto") { nome = `${base}.pseudoapp.json`; texto = JSON.stringify(p); tipo = "application/json"; }
    baixar(nome, texto, tipo);
    ultimoExportado = { nome, texto };
    $("exportInfo").textContent = T(`${nome} (${Math.round(texto.length / 1024)} KB). Se o download não começar, use Copiar.`, `${nome} (${Math.round(texto.length / 1024)} KB). If the download doesn't start, use Copy.`, `${nome} (${Math.round(texto.length / 1024)} KB). Si la descarga no empieza, usa Copiar.`);
    $("btCopiarExport").hidden = false;
  }
  let ultimoExportado: { nome: string; texto: string } | null = null;
  $("expHTML").onclick = () => exportar("html");
  $("expIA").onclick = () => exportar("ia");
  $("expProjeto").onclick = () => exportar("projeto");
  $("btCopiarExport").onclick = async () => {
    if (!ultimoExportado) return;
    try { await navigator.clipboard.writeText(ultimoExportado.texto); toast(T("Copiado", "Copied", "Copiado")); }
    catch { toast(T("Não deu para copiar.", "Could not copy.", "No se pudo copiar.")); }
  };

  // ---------- projetos ----------
  async function desenharProjetos() {
    const box = $("listaProjetos");
    box.textContent = "";
    let lista: Awaited<ReturnType<typeof Guardados.listar>> = [];
    try { lista = await Guardados.listar(); } catch { box.append(el("p", "dica", T("O navegador não deixou guardar projetos.", "The browser blocked saving projects.", "El navegador no deja guardar proyectos."))); }
    for (const it of lista) {
      const linha = el("div", "rec" + (it.id === p.id ? " atual" : ""));
      const info = el("div", "rec-info");
      info.append(el("strong", "", it.nome), el("span", "", `${it.telas} ${T("tela(s)", "screen(s)", "pantalla(s)")} · ${new Date(it.alterado).toLocaleString()} · ${Math.round(it.bytes / 1024)} KB`));
      linha.append(info);
      if (it.id !== p.id) {
        const ab = el("button", "btn mini", T("Abrir", "Open", "Abrir"));
        ab.type = "button";
        ab.onclick = async () => { const g = await Guardados.ler(it.id); if (g) { trocarProjeto(normalizarProjeto(g)); fechar($("dlgProjetos")); } };
        const ap = el("button", "btn mini perigo", T("Apagar", "Delete", "Borrar"));
        ap.type = "button";
        ap.onclick = async () => { if (confirm(T(`Apagar "${it.nome}" deste navegador?`, `Delete "${it.nome}" from this browser?`, `¿Borrar "${it.nome}" de este navegador?`))) { await Guardados.apagar(it.id); desenharProjetos(); } };
        linha.append(ab, ap);
      } else linha.append(el("span", "selo", T("aberto", "open", "abierto")));
      box.append(linha);
    }
  }
  function trocarProjeto(novo: Projeto) {
    pararApp(true);
    p = novo;
    tela = p.telas[0];
    selecionado = "";
    $("nomeApp").value = p.nome;
    $("selIdioma").value = p.idioma;
    desenharPaleta();
    desenhar();
    atualizarExtensoes();
    carregarCodigo();
    alterou(false);
  }
  $("btNovoProjeto").onclick = () => {
    guardarCodigo();
    trocarProjeto(novoProjeto(L()));
    fechar($("dlgProjetos"));
    toast(T("Projeto novo criado. O anterior continua salvo.", "New project created. The previous one is still saved.", "Proyecto nuevo creado. El anterior sigue guardado."));
  };
  $("btImportar").onclick = async () => {
    const inp = el("input");
    inp.type = "file";
    inp.accept = ".json,.md,application/json,text/markdown";
    const f: File | null = await new Promise((ok) => { inp.onchange = () => ok(inp.files?.[0] ?? null); inp.click(); });
    if (!f) return;
    try {
      const novo = normalizarProjeto(lerArquivoProjeto(await f.text()));
      const existe = (await Guardados.listar()).some((x) => x.id === novo.id);
      if (existe && !confirm(T("Esse projeto já está neste navegador. Substituir pela versão do arquivo?", "This project is already in this browser. Replace it with the file version?", "Este proyecto ya está en este navegador. ¿Reemplazarlo por la versión del archivo?"))) return;
      guardarCodigo();
      trocarProjeto(novo);
      fechar($("dlgProjetos"));
      toast(T("Projeto importado.", "Project imported.", "Proyecto importado."));
    } catch (e: any) { toast(e.message); }
  };

  // ---------- nome e idioma ----------
  $("nomeApp").value = p.nome;
  $("nomeApp").oninput = () => { p.nome = $("nomeApp").value.trim() || p.nome; alterou(false); };
  $("descApp").value = p.descricao;
  $("descApp").oninput = () => { p.descricao = $("descApp").value; alterou(false); };
  // Modo super otimizado (Projetos): para celulares mais fracos. Guardado no aparelho.
  iniciarLeve();
  if ($("optLeve")) {
    ($("optLeve") as HTMLInputElement).checked = leveAtivo();
    $("optLeve").onchange = () => {
      definirLeve(($("optLeve") as HTMLInputElement).checked);
      toast(leveAtivo() ? T("Modo super otimizado ligado.", "Super optimized mode on.", "Modo súper optimizado activado.") : T("Modo super otimizado desligado.", "Super optimized mode off.", "Modo súper optimizado desactivado."));
    };
    aoMudarLeve(() => { ($("optLeve") as HTMLInputElement).checked = leveAtivo(); });
  }
  // Aparência: Automático (segue o sistema), Claro ou Escuro. Guardada no aparelho.
  const tema = (window as any).PseudoTema;
  if (tema && $("selTema")) {
    $("selTema").value = tema.pref();
    $("selTema").onchange = () => tema.mudar($("selTema").value);
    tema.aoMudar((escuro: boolean) => { blocos?.setDark?.(escuro); $("selTema").value = tema.pref(); });
  }
  $("selIdioma").value = p.idioma;
  $("selIdioma").onchange = () => {
    const para = $("selIdioma").value as Lang;
    guardarCodigo();
    // traduz o programa de todas as telas
    for (const t of p.telas) {
      const r = PseudoAPI.translate(t.codigo, para, { extensions: [extensaoParaChecar(t, p.idioma)] });
      if (r.ok && r.value) t.codigo = r.value;
    }
    p.idioma = para;
    if (blocos) { blocos.setLang?.(para); }
    desenharPaleta();
    desenhar();
    atualizarExtensoes();
    if (modo === "programa") mudarModoCodigo(modoCodigo, false);
    alterou(false);
  };

  // ---------- teclas ----------
  addEventListener("keydown", (e) => {
    if ((e.key === "Enter") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runner ? pararApp() : rodarApp(); }
    if (e.key === "Delete" && modo === "desenho" && selecionado && !(e.target as HTMLElement).closest("input, textarea, select, .blocklyWidgetDiv")) {
      const r = acharComPai(tela, selecionado);
      if (r?.pai) excluir(r.c);
    }
  });

  // ---------- começo ----------
  desenharPaleta();
  desenhar();
  mostrarAba("tela");
  ajustarCelular();
  requestAnimationFrame(ajustarCelular);
  checar();
  (window as any).__pseudoApps = { get projeto() { return p; }, rodar: rodarApp, parar: pararApp };
}
