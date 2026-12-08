// fase.ts — a tela de fase, igual para todos os jogos: palco, blocos ou código, Rodar / Passo /
// Recomeçar, contador de blocos, dicas em cartão, estrelas e vitória.
// Funciona como uma "cena" da Godot: o jogo entrega o palco e os comandos; esta tela cuida do resto.
import { Pseudo, type Extension } from "../../../src/index.js";
import { createBlocksEditor, codigoParaBlocos, type BlocksEditor } from "../../../editor/blocos/index.js";
import { create as criarEditorCodigo, type PseudoEditorHandle } from "../../../editor/editor.js";
import { persSVG } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "./tipos.js";
import { estado, salvar, resultado, progresso } from "./estado.js";
import { pularQuadro, leveAtivo } from "../../../editor/leve.js";
import { falar, calar, sortear, ROTEIRO, type Fala } from "./falas.js";
import { sons } from "./sons.js";
import { h, ic, botao, botaoIcone, abrirDialogo, aviso } from "./ui.js";
import { abrirOpcoes } from "../telas/opcoes.js";
import { PaletaCompacta } from "./paleta.js";
import { deixa, pausarTrilha } from "./musica.js";

const DIRETIVA = /^--!\s*idioma\s+pt\s*\n+/;
const LIMITE_COMANDOS = 500;

export interface Navegacao { estacao(): void; fase(n: number): void }

type No = { from: number; to: number };
type Stmt = { kind: string; from: number; to: number; [k: string]: any };

/** Comandos (blocos de comando) do programa, em pré-ordem, na mesma ordem dos blocos na tela. */
function comandosDe(code: string, exts: Extension[]): Stmt[] | null {
  const r = Pseudo.parse(code, { lang: "pt", extensions: exts });
  if (!r.ok || !r.value) return null;
  const out: Stmt[] = [];
  const bloco = (b: any) => b?.body?.forEach((s: Stmt) => visitar(s));
  const visitar = (s: Stmt) => {
    out.push(s);
    if (s.kind === "If") { s.clauses.forEach((c: any) => bloco(c.body)); bloco(s.else); }
    else if (s.kind === "LocalFunction" || s.kind === "FunctionDecl") bloco(s.func.body);
    else if (s.body) bloco(s.body);
  };
  bloco(r.value.block);
  return out;
}

export class TelaFase {
  el: HTMLElement;
  private palco!: Palco;
  blocos: BlocksEditor | null = null;
  codigo: PseudoEditorHandle | null = null;
  private modo: "blocos" | "codigo" = "blocos";
  private exts: Extension[];
  private vm: ReturnType<typeof Pseudo.create> | null = null;
  private rodando = false;
  private passo = false;
  private liberarPasso: (() => void) | null = null;
  private parado = false;
  private comandos = 0;
  private ultimoComando = 0;
  private mapaBlocos: string[] | null = null;
  private stmts: Stmt[] | null = null;
  private raf = 0;
  private antes = 0;
  private inicio = performance.now();
  private nivelDica = 0;
  private horizontal = false;
  private salvarTimer = 0;
  private refs: Record<string, HTMLElement> = {};
  private fase: FaseDef<any>;
  private ex = "normal";
  /** Jogos 5 e 6: como esta fase deixa programar (blocos, blocos com o código ao lado, lacunas, só código). */
  private modoFase: NonNullable<FaseDef["modo"]>;
  private ladoCodigo: PseudoEditorHandle | null = null;
  private ladoTimer = 0;
  /** Tamanho da linha "--! idioma pt" que os blocos põem no começo do código (para acender a linha certa). */
  private desvio = 0;

  constructor(private raiz: HTMLElement, private jogo: JogoDef<any>, private n: number, private nav: Navegacao) {
    // n além das fases normais = fase extra do jogo (ex.: o Duelo da Arena)
    this.fase = n > jogo.fases.length && jogo.extra ? jogo.extra : jogo.fases[n - 1];
    this.modoFase = this.fase.modo ?? "livre";
    this.exts = jogo.extensoes(this.controle(), () => this.palco);
    this.el = this.montar();
    raiz.replaceChildren(this.el);
    this.palco = jogo.criarPalco(this.refs.palco, this.fase);
    this.palco.ligar?.(this.controle());
    this.horizontal = this.querHorizontal();
    if (this.soCodigo()) this.abrirCodigo(this.codigoSalvo());
    else this.criarBlocos(this.codigoSalvo());
    // fases com modo definido não deixam trocar entre blocos e código
    if (this.modoFase !== "livre") this.refs.seg.hidden = true;
    this.atualizarContador();
    this.antes = performance.now();
    this.raf = requestAnimationFrame((t) => this.laco(t));
    addEventListener("resize", this.aoRedimensionar);
    addEventListener("keydown", this.aoTeclar);
    addEventListener("pagehide", this.salvarAgora);
    document.addEventListener("visibilitychange", this.aoEsconder);
    void this.falasDeEntrada();
  }

  // ------------------------------------------------------------
  // Montagem da tela
  // ------------------------------------------------------------
  private montar(): HTMLElement {
    const f = this.fase, total = this.jogo.fases.length;
    const prog = progresso(this.jogo.id);
    const pontos = h("div", { class: "pontos-fases", role: "list" });
    for (let i = 1; i <= total; i++) {
      const r = prog.fases[i];
      const b = h("button", { class: `ponto ${r?.estrelas ? "feito" : ""} ${i === this.n ? "atual" : ""}`, type: "button", role: "listitem",
        "aria-label": `Fase ${i}${r?.estrelas ? `, ${r.estrelas} estrelas` : ""}`, disabled: i === this.n,
        onclick: () => this.nav.fase(i) });
      pontos.append(b);
    }
    const r = (k: string, el: HTMLElement) => (this.refs[k] = el);
    const rodar = r("rodar", botao("Rodar", "acao", () => (this.rodando ? this.pararPeloBotao() : this.rodar(false)), "jogar", { class: "bt acao bt-rodar" }));
    const contador = r("contador", h("span", { class: "contador" }));
    const seg = r("seg", h("div", { class: "segmento", role: "tablist", "aria-label": "Modo" },
      r("segBlocos", h("button", { type: "button", role: "tab", class: "on", "aria-selected": "true", onclick: () => this.trocarModo("blocos") }, ic("blocos", 18), h("span", {}, "Blocos"))),
      r("segCodigo", h("button", { type: "button", role: "tab", "aria-selected": "false", onclick: () => this.trocarModo("codigo") }, ic("codigo", 18), h("span", {}, "Código")))));
    const tela = h("div", { class: "tela-fase" },
      h("header", { class: "fase-topo" },
        botao("Voltar", "sec", () => this.sair(), "voltar", { class: "bt sec bt-voltar" }),
        h("div", { class: "fase-titulo" }, h("h1", {}, this.jogo.nome), h("div", { class: "fase-sub" }, pontos, h("span", {}, this.extra() ? this.fase.titulo : `Fase ${this.n} de ${total}`))),
        botao("Dica", "ter", () => this.pedirDica(), "dica", { class: "bt ter bt-dica" }),
        botaoIcone("ajustes", "Opções", () => abrirOpcoes())),
      h("section", { class: "fase-palco", "aria-label": "Palco" },
        r("palco", h("div", { class: "palco" })),
        h("p", { class: "objetivo" }, ic("estrela", 18), h("span", {}, f.objetivo)),
        this.avisoFasesFinais(),
        r("cracha", h("div", { class: "cracha", "aria-hidden": "true" }))),
      h("div", { class: "fase-controles" }, rodar,
        botaoIcone("passo", "Passo a passo", () => this.darPasso()),
        botaoIcone("recomecar", "Recomeçar", () => this.recomecar()),
        h("label", { class: "velocidade" }, ic("velocidade", 20), h("span", { class: "sr" }, "Velocidade"),
          h("input", { type: "range", min: "0.5", max: "3", step: "0.25", value: String(estado.opcoes.velocidade), oninput: (e: Event) => { estado.opcoes.velocidade = Number((e.target as HTMLInputElement).value); salvar(); } })),
        botaoIcone("dica", "Dica", () => this.pedirDica(), "ter", { class: "bti ter so-celular" })),
      h("section", { class: "fase-programa", "aria-label": "Programa" },
        h("div", { class: "programa-topo" }, contador,
          r("rodarAmpliado", botaoIcone("jogar", "Rodar", () => { this.ampliar(false); this.rodar(false); }, "acao", { class: "bti acao so-ampliado" })),
          r("ampliar", botao("Ampliar", "ter", () => this.ampliar(!this.ampliado), "tela_cheia", { class: "bt ter bt-ampliar", "aria-pressed": "false" })),
          seg),
        r("areaBlocos", h("div", { class: "area-blocos" })),
        r("areaCodigo", h("div", { class: "area-codigo", hidden: true },
          r("palavras", h("div", { class: "palavras" })), r("editor", h("div", { class: "editor-codigo" })))),
        r("dica", h("div", { class: "cartao-dica", hidden: true }))));
    this.desenharCracha();
    return tela;
  }

  /** Todas as fases ficam abertas; nas duas últimas, um aviso se ainda faltam fases iniciais. */
  private avisoFasesFinais(): HTMLElement | null {
    const total = this.jogo.fases.length;
    if (this.n < total - 1 || this.extra()) return null;
    const prog = progresso(this.jogo.id);
    const faltam = this.jogo.fases.slice(0, total - 2).some((f) => !(prog.fases[f.numero]?.estrelas > 0));
    if (!faltam) return null;
    const el = h("div", { class: "aviso-fase", role: "note" }, ic("estrela", 18),
      h("span", {}, "Atenção: recomendo terminar as fases iniciais antes de fazer esta."),
      h("button", { type: "button", class: "fechar-aviso", "aria-label": "Fechar aviso", onclick: () => el.remove() }, ic("fechar", 18)));
    return el;
  }

  /** Área de programação ampliada: esconde o palco e os controles para sobrar espaço para os blocos. */
  private ampliado = false;
  private ampliar(on: boolean) {
    if (on === this.ampliado) return;
    this.ampliado = on;
    this.el.classList.toggle("ampliado", on);
    const b = this.refs.ampliar;
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span:not(.ic)")!.textContent = on ? "Tamanho normal" : "Ampliar";
    b.querySelector(".ic")!.replaceWith(ic(on ? "reduzir" : "tela_cheia"));
    requestAnimationFrame(() => this.blocos?.resize());
  }

  private desenharCracha() {
    this.refs.cracha.innerHTML = persSVG(this.jogo.personagem, this.ex, 120);
  }
  private reagir(ex: string) {
    this.ex = ex;
    this.desenharCracha();
    this.palco?.reagir(ex);
  }

  // ------------------------------------------------------------
  // Blocos
  // ------------------------------------------------------------
  private querHorizontal() { return innerWidth < innerHeight && innerWidth < 900; }

  private caixaDeBlocos(): any {
    const conteudo: any[] = [];
    // tira id e posição só dos blocos (o extraState.id é o nome da função e precisa ficar)
    const limpar = (b: any): any => {
      if (!b || typeof b !== "object") return b;
      if (Array.isArray(b)) return b.map(limpar);
      const c: any = {};
      const ehBloco = typeof b.type === "string";
      for (const [k, v] of Object.entries(b)) {
        if (ehBloco && (k === "id" || k === "x" || k === "y")) continue;
        c[k] = k === "extraState" ? v : typeof v === "object" ? limpar(v) : v;
      }
      return c;
    };
    for (const item of this.fase.blocos) {
      if (item.startsWith("--")) { conteudo.push({ kind: "label", text: item.slice(2), "web-class": "rotulo-caixa" }); continue; }
      const expr = item.startsWith("?");
      // variável sozinha (ex.: "?hx"): o bloco de variável é montado direto, porque a conversão
      // recusa um nome que ainda não existe
      if (expr && /^[A-Za-z_]\w*$/.test(item.slice(1))) { conteudo.push({ kind: "block", type: "pz_var", fields: { NOME: item.slice(1) } }); continue; }
      let r = codigoParaBlocos(expr ? `local _x = ${item.slice(1)}` : item, { lang: "pt", extensions: this.exts });
      let b = r.state?.blocks.blocks[0];
      if (expr && !b) {
        // expressão com nomes que ainda não existem (ex.: "lista[i]"): declara de mentirinha e pega o último bloco
        // (nomes seguidos de "(" são funções do jogo: não viram variável)
        const nomes = [...new Set(item.slice(1).match(/[A-Za-z_]\w*(?!\w*\s*\()/g) ?? [])].filter((n) => !/^(e|ou|nao|verdadeiro|falso|nil)$/.test(n));
        r = codigoParaBlocos(nomes.map((n) => `local ${n} = 0`).join("\n") + `\nlocal _x = ${item.slice(1)}`, { lang: "pt", extensions: this.exts });
        b = r.state?.blocks.blocks[0];
        while (b?.next?.block) b = b.next.block;
      }
      if (expr && b) b = Object.values(b.inputs ?? {}).map((i: any) => i.block)[0];
      // comando com variáveis que ainda não existem (ex.: "atirar(dir, d)"): declara de mentirinha e pega o último bloco
      if (!expr && !b && !/^\s*funcao\b/.test(item)) {
        const chave = /^(local|se|entao|senao|fim|enquanto|faca|repita|vezes|para|funcao|retorne|quando|inicio|verdadeiro|falso|nil|e|ou|nao)$/;
        const nomes = [...new Set(item.match(/[A-Za-z_]\w*(?!\w*\s*\()/g) ?? [])].filter((n) => !chave.test(n));
        if (nomes.length) {
          const r3 = codigoParaBlocos(nomes.map((n) => `local ${n} = 0`).join("\n") + "\n" + item, { lang: "pt", extensions: this.exts });
          let b3 = r3.state?.blocks.blocks[0];
          while (b3?.next?.block) b3 = b3.next.block;
          if (b3) b = b3;
        }
      }
      // chamada de uma função que o aluno ainda vai criar (ex.: "refrao()"): cria a função de mentirinha e pega o bloco da chamada
      const chamada = !expr && !b ? /^([A-Za-z_]\w*)\((.*)\)$/.exec(item) : null;
      if (chamada) {
        const nArgs = chamada[2].trim() ? chamada[2].split(",").length : 0;
        const params = Array.from({ length: nArgs }, (_, i) => `p${i + 1}`).join(", ");
        const r2 = codigoParaBlocos(`funcao ${chamada[1]}(${params})\nfim\nquando inicio faca\n    ${item}\nfim`, { lang: "pt", extensions: this.exts });
        const achar = (x: any): any => {
          if (!x || typeof x !== "object") return null;
          if (x.type === "pz_callS") return x;
          for (const v of Object.values(x)) { const r = achar(v); if (r) return r; }
          return null;
        };
        b = achar(r2.state?.blocks);
        if (b) b = { ...b, next: undefined };
      }
      if (b) conteudo.push({ kind: "block", ...limpar(b) });
    }
    return { kind: "flyoutToolbox", contents: conteudo };
  }

  private criarBlocos(code: string) {
    this.blocos?.dispose();
    this.refs.areaBlocos.replaceChildren();
    const area = h("div", { class: "blockly" });
    this.refs.areaBlocos.append(area);
    this.ladoCodigo?.destroy();
    this.ladoCodigo = null;
    const comCodigo = this.modoFase === "blocos_com_codigo";
    this.refs.areaBlocos.classList.toggle("com-codigo", comCodigo);
    this.refs.areaBlocos.classList.toggle("deitado", comCodigo && this.horizontal);
    let lado: HTMLElement | null = null;
    if (comCodigo) {
      lado = h("div", { class: "codigo-ao-lado editor-codigo", "aria-label": "O mesmo programa em código" });
      this.refs.areaBlocos.append(h("div", { class: "lado-rotulo" }, ic("codigo", 16), h("span", {}, "Em código")), lado);
    }
    this.blocos = createBlocksEditor(area, {
      lang: "pt", extensions: this.exts, dark: true,
      toolbox: () => this.caixaDeBlocos(),
      injecao: this.horizontal ? { horizontalLayout: true, toolboxPosition: "end", zoom: { controls: false, wheel: true, startScale: estado.opcoes.blocosMaiores ? 0.8 : 0.62, pinch: true } }
        : { zoom: { controls: false, wheel: true, startScale: estado.opcoes.blocosMaiores ? 0.95 : 0.78, pinch: true }, plugins: { flyoutsVerticalToolbox: PaletaCompacta } },
      onChange: () => { this.atualizarContador(); this.agendarSalvar(); this.reiniciarSeParado(); this.agendarLado(); },
    });
    this.blocos.setCode(code);
    if (lado) this.ladoCodigo = criarEditorCodigo(lado, { doc: this.codigoAtual(), lang: "pt", extensions: this.exts, readOnly: true, lint: false });
    this.travarChapeu();
    if (this.horizontal) this.setaDaCaixa();
  }

  /** No celular em pé a caixa de blocos é uma faixa que rola para o lado:
   *  uma seta avisa que há mais blocos e rola a faixa quando tocada. */
  private setaDaCaixa() {
    const fw = (this.blocos!.workspace as any).getFlyout?.()?.getWorkspace?.();
    if (!fw) return;
    const seta = h("button", { class: "mais-blocos", type: "button", "aria-label": "Ver mais blocos", title: "Ver mais blocos",
      onclick: () => {
        const v = fw.getMetricsManager().getViewMetrics();
        fw.scrollbar?.set(v.left + v.width * 0.7, v.top);
        atualizar();
      } }, ic("voltar", 26));
    const atualizar = () => {
      const mm = fw.getMetricsManager(), v = mm.getViewMetrics(), c = mm.getScrollMetrics();
      seta.hidden = v.left + v.width >= c.left + c.width - 4;
    };
    this.refs.areaBlocos.append(seta);
    atualizar();
    fw.addChangeListener(atualizar);
    const t = setInterval(() => { if (!seta.isConnected) clearInterval(t); else atualizar(); }, 500);
  }
  private travarChapeu() {
    for (const b of this.blocos?.workspace.getAllBlocks(false) ?? []) if (b.type === "pz_when") { b.setDeletable(false); (b as any).simplificar?.(true); }
  }

  /** Ordem dos blocos de comando na tela, igual à ordem dos comandos no código. */
  private ordemDosBlocos(): string[] {
    const ws = this.blocos!.workspace;
    const out: string[] = [];
    const visitar = (b: any) => {
      while (b) {
        if (b.type !== "pz_nota") out.push(b.id);
        for (const inp of b.inputList) if (inp.type === 3 && inp.connection?.targetBlock()) visitar(inp.connection.targetBlock());
        b = b.getNextBlock();
      }
    };
    const tops = ws.getTopBlocks(false).filter((b: any) => !b.outputConnection)
      .sort((a: any, b: any) => a.getRelativeToSurfaceXY().y - b.getRelativeToSurfaceXY().y || a.getRelativeToSurfaceXY().x - b.getRelativeToSurfaceXY().x);
    tops.forEach(visitar);
    return out;
  }

  // ------------------------------------------------------------
  // Código do aluno
  // ------------------------------------------------------------
  private codigoSalvo(): string {
    return resultado(this.jogo.id, this.n).codigo ?? this.fase.inicial ?? "quando inicio faca\nfim";
  }
  private codigoAtual(): string {
    if (this.modo === "codigo" && this.codigo) return this.codigo.getValue();
    return (this.blocos?.getCode().code ?? "").replace(DIRETIVA, "");
  }
  private contar(code: string): number | null {
    const s = comandosDe(code, this.exts);
    return s ? s.filter((x) => x.kind !== "When").length : null;
  }
  private atualizarContador() {
    const n = this.contar(this.codigoAtual());
    if (n === null) return;
    const lim = this.fase.limite, nome = this.modo === "blocos" ? "blocos" : "comandos";
    this.refs.contador.textContent = `${n} de ${lim} ${nome}`;
    this.refs.contador.classList.toggle("passou", n > lim);
  }
  private agendarSalvar() {
    clearTimeout(this.salvarTimer);
    // no modo super otimizado salva na hora: se o celular fraco recarregar a página, o código não se perde
    this.salvarTimer = window.setTimeout(this.salvarAgora, leveAtivo() ? 0 : 600);
  }
  /** Guarda o código da fase (também quando a página vai fechar ou sair da tela). */
  private salvarAgora = () => {
    clearTimeout(this.salvarTimer);
    const r = resultado(this.jogo.id, this.n);
    r.codigo = this.codigoAtual();
    r.modo = this.modo;
    salvar();
  };
  private aoEsconder = () => { if (document.visibilityState === "hidden") this.salvarAgora(); };

  /** Fases 4 e 5 da Banda: o código ao lado acompanha os blocos. */
  private agendarLado() {
    if (!this.ladoCodigo) return;
    clearTimeout(this.ladoTimer);
    this.ladoTimer = window.setTimeout(() => this.ladoCodigo?.setValue(this.codigoAtual()), 120);
  }
  private soCodigo() { return this.modoFase === "lacunas" || this.modoFase === "codigo"; }
  /** Abre (ou atualiza) o editor de código com o texto dado. */
  private abrirCodigo(code: string) {
    this.modo = "codigo";
    this.refs.areaBlocos.hidden = true;
    this.refs.areaCodigo.hidden = false;
    if (!this.codigo) {
      this.codigo = criarEditorCodigo(this.refs.editor, { doc: code, lang: "pt", extensions: this.exts, onChange: () => { this.atualizarContador(); this.agendarSalvar(); this.reiniciarSeParado(); } });
      this.montarPalavras();
    } else this.codigo.setValue(code);
  }

  private trocarModo(m: "blocos" | "codigo") {
    if (m === this.modo) return;
    if (this.modoFase !== "livre") return;
    this.parar(true);
    if (m === "codigo") {
      this.abrirCodigo(this.codigoAtual());
    } else {
      const code = this.codigoAtual();
      const r = this.blocos!.setCode(code);
      if (!r.ok) { aviso("Tem um erro no código. Arrume antes de voltar para os blocos.", this.el); return; }
      this.travarChapeu();
      this.modo = "blocos";
      this.refs.areaCodigo.hidden = true;
      this.refs.areaBlocos.hidden = false;
      this.blocos!.resize();
    }
    this.refs.segBlocos.classList.toggle("on", this.modo === "blocos");
    this.refs.segCodigo.classList.toggle("on", this.modo === "codigo");
    this.refs.segBlocos.setAttribute("aria-selected", String(this.modo === "blocos"));
    this.refs.segCodigo.setAttribute("aria-selected", String(this.modo === "codigo"));
    this.atualizarContador();
    this.agendarSalvar();
  }

  /** No modo código, as palavras liberadas na fase viram atalhos que inserem o trecho. */
  private montarPalavras() {
    const box = this.refs.palavras;
    box.replaceChildren();
    for (const item of this.fase.blocos) {
      if (item.startsWith("--")) continue;
      const trecho = item.replace(/^\?/, "");
      const rotulo = trecho.split("\n")[0];
      box.append(h("button", { type: "button", class: "palavra", onclick: () => this.inserir(trecho, item.startsWith("?")) }, rotulo));
    }
  }
  private inserir(trecho: string, expr: boolean) {
    const v = this.codigo!.view;
    const pos = v.state.selection.main.head;
    const linha = v.state.doc.lineAt(pos);
    const recuo = /^\s*/.exec(linha.text)![0];
    const txt = expr ? trecho : (linha.text.trim() ? "\n" + recuo : "") + trecho.split("\n").join("\n" + recuo);
    v.dispatch({ changes: { from: pos, insert: txt }, selection: { anchor: pos + txt.length } });
    v.focus();
  }

  // ------------------------------------------------------------
  // Execução
  // ------------------------------------------------------------
  private controle(): Controle {
    const pendente = () => new Promise<void>(() => {});
    return {
      comando: async (node, acao) => {
        if (this.parado) return pendente();
        this.acender(node);
        if (++this.comandos > (this.palco.limiteComandos ?? LIMITE_COMANDOS)) { this.falhar("Ufa! Muitos comandos. Será que o programa repete para sempre?"); return pendente(); }
        if (this.passo) {
          await new Promise<void>((ok) => (this.liberarPasso = ok));
          if (this.parado) return pendente();
        }
        const r = acao();
        this.ultimoComando = performance.now();
        if (r === "falhou") { this.falhar(this.palco.motivoFalha?.() ?? null); return pendente(); }
        await new Promise((ok) => setTimeout(ok, (r * 1000) / estado.opcoes.velocidade));
        this.ultimoComando = performance.now();
        if (this.parado) return pendente();
        if (!this.palco.soNoFim && this.palco.venceu()) { this.vencer(); return pendente(); }
      },
      sensor: (node, valor) => {
        this.acender(node);
        sons.sensor();
        this.ultimoComando = performance.now();
        return Pseudo.waitFor(0.15 / estado.opcoes.velocidade, valor);
      },
      velocidade: () => estado.opcoes.velocidade,
      emEspera: () => this.passo && (!this.rodando || !!this.liberarPasso),
      codigo: () => this.codigoAtual(),
      emitir: (evento, valor) => {
        if (!this.rodando || !this.vm) return;
        this.vm.emit(evento, valor);
        this.ultimoComando = performance.now();
      },
    };
  }

  private acender(node?: No) {
    if (!node) return;
    if (this.modo === "codigo") { this.codigo?.markRunning(node); return; }
    this.ladoCodigo?.markRunning({ from: node.from - this.desvio, to: node.to - this.desvio });
    if (!this.stmts || !this.mapaBlocos) return;
    let melhor = -1, tam = Infinity;
    this.stmts.forEach((s, i) => { if (s.from <= node.from && node.to <= s.to && s.to - s.from < tam) { melhor = i; tam = s.to - s.from; } });
    const id = melhor >= 0 ? this.mapaBlocos[melhor] : null;
    if (id) (this.blocos!.workspace as any).highlightBlock(id);
  }
  /** No modo código, leva o cursor até o erro (o editor já sublinha). */
  private marcarErro(d: { from: number; to: number }) {
    if (this.modo === "codigo") this.codigo?.markRunning({ from: d.from, to: d.to });
  }
  private apagarDestaque() {
    this.codigo?.markRunning(null);
    this.ladoCodigo?.markRunning(null);
    (this.blocos?.workspace as any)?.highlightBlock?.(null);
  }

  private rodar(passo: boolean) {
    this.ampliar(false);
    calar();
    this.esconderDica();
    this.parar(true);
    this.palco.reiniciar();
    this.reagir("normal");
    const code = this.codigoAtual();
    if (/(^|[^\w])___([^\w]|$)/.test(code)) { aviso("Preencha as lacunas ___ antes de rodar.", this.el); this.palco.reiniciar(); return; }
    const completo = this.modo === "blocos" ? (this.blocos!.getCode().code) : code;
    this.desvio = completo.length - code.length;
    this.stmts = comandosDe(completo, this.exts);
    if (this.modo === "blocos") {
      const ordem = this.ordemDosBlocos();
      this.mapaBlocos = this.stmts && ordem.length === this.stmts.length ? ordem : null;
    }
    const vm = Pseudo.create({ lang: "pt", extensions: this.exts, stepsPerFrame: 2000, host: {
      error: (d: any) => { if (!this.parado) { this.falhar(`${d.parts?.what ?? "Erro no programa."} ${d.parts?.fix ?? ""}`); this.marcarErro(d); } },
      finish: () => {
        if (this.parado || !this.rodando) return;
        if (this.palco.aoVivo) this.palco.aoTerminar?.();
        else this.terminouSemVencer();
      },
      print: (t: string) => aviso(t, this.el),
    } });
    this.palco.aoRodar?.(completo);
    const erros = vm.load(completo);
    if (erros.length) { aviso(`${erros[0].parts.what} ${erros[0].parts.fix}`, this.el, 6000); this.marcarErro(erros[0]); return; }
    const r = resultado(this.jogo.id, this.n);
    r.tentativas++;
    salvar();
    this.vm = vm;
    this.passo = passo;
    this.parado = false;
    this.rodando = true;
    // na Banda, a base para enquanto o programa do aluno toca (para não brigar com as notas dele)
    if (this.jogo.id === "banda") pausarTrilha(true);
    this.comandos = 0;
    this.ultimoComando = performance.now();
    this.atualizarBotaoRodar();
    vm.start();
  }

  /** Passo a passo: o primeiro toque começa; cada toque seguinte libera um comando. */
  private darPasso() {
    if (!this.rodando) { this.rodar(true); setTimeout(() => this.liberarPasso?.(), 0); return; }
    this.passo = true;
    const l = this.liberarPasso;
    this.liberarPasso = null;
    l?.();
  }

  /** Parar pelo botão. No show (programa ao vivo) diz o que ainda falta para a plateia. */
  private pararPeloBotao() {
    const vivo = this.palco.aoVivo && this.rodando;
    this.parar();
    if (vivo) { if (this.palco.venceu()) this.vencer(); else aviso(this.palco.quaseLa(), this.el); }
  }
  /** Teclas do computador viram eventos "quando tecla" enquanto um programa ao vivo roda. */
  private aoTeclar = (e: KeyboardEvent) => {
    if (!this.rodando || !this.vm || !this.palco.aoVivo || e.repeat) return;
    const alvo = e.target as HTMLElement | null;
    if (alvo?.closest?.(".cm-editor, input, textarea, .blocklyHtmlInput")) return;
    const nomes: Record<string, string> = { " ": "space", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "enter" };
    const k = nomes[e.key] ?? (e.key.length === 1 ? e.key.toLowerCase() : null);
    if (!k) return;
    e.preventDefault();
    (this.palco as any).tecla ? (this.palco as any).tecla(k) : this.vm.emit("key", k);
  };

  private parar(silencioso = false) {
    if (!this.rodando && silencioso) { this.apagarDestaque(); return; }
    this.parado = true;
    this.rodando = false;
    this.vm?.stop();
    this.vm = null;
    this.palco.aoParar?.();
    pausarTrilha(false);
    const l = this.liberarPasso;
    this.liberarPasso = null;
    l?.();
    this.apagarDestaque();
    this.atualizarBotaoRodar();
  }
  private recomecar() {
    this.parar(true);
    this.palco.reiniciar();
    this.reagir("normal");
  }
  private reiniciarSeParado() {
    if (this.rodando) return;
    this.apagarDestaque();
  }
  private atualizarBotaoRodar() {
    const b = this.refs.rodar;
    b.querySelector("span:last-child")!.textContent = this.rodando ? "Parar" : "Rodar";
    b.querySelector(".ic")!.replaceWith(ic(this.rodando ? "pausar" : "jogar"));
    b.classList.toggle("rodando", this.rodando);
  }

  private falhar(msg: string | null) {
    this.parar();
    this.reagir("tonto");
    this.contarFalha();
    if (msg) aviso(msg, this.el, 4500);
    setTimeout(() => { if (!this.rodando) this.reagir("normal"); }, 1600);
  }
  private terminouSemVencer() {
    this.parar();
    if (this.palco.venceu()) return this.vencer();
    this.contarFalha();
    aviso(this.palco.quaseLa(), this.el);
  }
  private falhas = 0;
  private contarFalha() {
    this.falhas++;
  }

  private laco(t: number) {
    // modo super otimizado: no máximo ~30 quadros por segundo
    if (pularQuadro(t, this.antes)) { this.raf = requestAnimationFrame((x) => this.laco(x)); return; }
    const dt = Math.min(0.1, (t - this.antes) / 1000);
    this.antes = t;
    this.palco.quadro(dt * Math.max(1, estado.opcoes.velocidade));
    // palco ao vivo (Arena): o mundo segue mesmo sem comandos, então ele mesmo diz quando venceu ou perdeu
    if (this.rodando && this.vm && this.palco.aoVivo) {
      if (this.palco.venceu()) this.vencer();
      else { const m = this.palco.motivoFalha?.(); if (m) this.falhar(m); }
    }
    if (this.rodando && this.vm) {
      this.vm.step(dt);
      // laço sem fim sem nenhum comando (ex.: "enquanto verdadeiro faca fim")
      if (!this.passo && !this.palco.aoVivo && performance.now() - this.ultimoComando > 5000) this.falhar("O programa ficou rodando sem fazer nada. Tem um laço sem fim?");
    }
    this.raf = requestAnimationFrame((x) => this.laco(x));
  }

  // ------------------------------------------------------------
  // Vitória e estrelas
  // ------------------------------------------------------------
  /** Fase extra (fora da contagem de fases e estrelas). */
  private extra() { return this.n > this.jogo.fases.length; }

  private vencer() {
    this.parar();
    if (this.extra()) { this.vencerExtra(); return; }
    const code = this.codigoAtual();
    const n = this.contar(code) ?? 99;
    const r = resultado(this.jogo.id, this.n);
    const estrelas = 1 + (n <= this.fase.limite ? 1 : 0) + (this.nivelDica === 0 ? 1 : 0);
    const primeira = !r.estrelas;
    r.estrelas = Math.max(r.estrelas, estrelas);
    r.data ??= new Date().toISOString();
    if (primeira) r.tempo = Math.round((performance.now() - this.inicio) / 1000) + (r.tempo || 0);
    r.comandos = n;
    r.modo = this.modo;
    r.dicas = Math.max(r.dicas, this.nivelDica);
    r.codigo = code;
    const img = this.palco.exportar?.();
    if (img) r.desenho = img;
    salvar();
    this.reagir("comemorando");
    void deixa(this.n === this.jogo.fases.length ? "mus_jogo_completo" : "mus_fase_completa", estrelas);
    const ultima = this.n === this.jogo.fases.length;
    const falas = (ROTEIRO as any)[this.jogo.id];
    const p = progresso(this.jogo.id);
    let seq: readonly Fala[] = falas ? [sortear(falas.comemora)] : [];
    if (ultima && primeira && falas) { seq = falas.final; p.finalVisto = true; salvar(); }
    this.mostrarVitoria(estrelas, n, ultima);
    void falar(seq);
  }

  private vencerExtra() {
    resultado(this.jogo.id, this.n).codigo = this.codigoAtual();
    salvar();
    this.reagir("comemorando");
    void deixa("mus_fase_completa", 3);
    const falas = (ROTEIRO as any)[this.jogo.id];
    if (falas) void falar([sortear(falas.comemora)]);
    const d = abrirDialogo(h("div", { class: "vitoria" },
      h("div", { class: "vitoria-pers", html: persSVG(this.jogo.personagem, "comemorando", 170) }),
      h("h2", { class: "lilita" }, `${this.fase.titulo.toUpperCase()}: VITÓRIA!`),
      h("div", { class: "pilha-botoes" },
        botao("Lutar de novo", "acao", () => { d.fechar(); this.recomecar(); }, "recomecar"),
        botao("Voltar à estação", "sec", () => { d.fechar(); this.sair(); }, "estacao"))),
      { classe: "fundo-vitoria", aoFechar: () => { calar(); } });
  }

  private mostrarVitoria(estrelas: number, n: number, ultima: boolean) {
    const nome = this.modo === "blocos" ? "blocos" : "comandos";
    const dica = this.nivelDica === 0 ? "sem dica" : this.nivelDica === 1 ? "1 dica" : `${this.nivelDica} dicas`;
    const linhaEstrelas = h("div", { class: "estrelas-grandes", role: "img", "aria-label": `${estrelas} de 3 estrelas` });
    for (let i = 0; i < 3; i++) linhaEstrelas.append(h("span", { class: `estrela ${i < estrelas ? "cheia" : ""}`, html: `<svg viewBox="-24 -24 48 48"><polygon points="0,-22 6.5,-7 22,-6.8 10,4 13.6,20 0,11.5 -13.6,20 -10,4 -22,-6.8 -6.5,-7" /></svg>` }));
    const d = abrirDialogo(h("div", { class: "vitoria" },
      h("div", { class: "vitoria-pers", html: persSVG(this.jogo.personagem, "comemorando", 170) }),
      h("h2", { class: "lilita" }, ultima ? "JOGO COMPLETO!" : `FASE ${this.n}!`),
      linhaEstrelas,
      h("p", { class: "vitoria-info" }, `${n} ${nome} · ${dica}`),
      h("div", { class: "pilha-botoes" },
        ultima ? botao("Voltar à estação", "acao", () => { d.fechar(); this.sair(); }, "estacao")
          : botao("Próxima fase", "acao", () => { d.fechar(); this.nav.fase(this.n + 1); }, "jogar"),
        botao("Jogar de novo", "sec", () => { d.fechar(); this.recomecar(); }, "recomecar"),
        ultima && this.jogo.extra ? botao(`${this.jogo.extra.titulo} com colegas`, "sec", () => { d.fechar(); this.nav.fase(this.jogo.fases.length + 1); }, "jogar") : null,
        this.modo === "blocos" && this.modoFase === "livre" ? botao("Ver em código", "ter", () => { d.fechar(); this.recomecar(); this.trocarModo("codigo"); }, "codigo") : null)),
      { classe: "fundo-vitoria", aoFechar: () => { calar(); } });
  }

  // ------------------------------------------------------------
  // Dicas (cartão, opção B aprovada)
  // ------------------------------------------------------------
  /** Dica só quando o aluno pede (botão Dica). */
  private pedirDica() {
    this.mostrarDica(Math.max(1, this.nivelDica), true);
  }
  private mostrarDica(nivel: number, manual: boolean) {
    this.nivelDica = Math.max(this.nivelDica, nivel);
    const c = this.refs.dica;
    const total = this.fase.dicas.length;
    const pontos = h("span", { class: "dica-pontos", "aria-hidden": "true" }, ...this.fase.dicas.map((_, i) => h("i", { class: i < nivel ? "on" : "" })));
    c.replaceChildren(
      h("div", { class: "dica-topo" }, ic("dica", 22), h("b", {}, `Dica ${nivel} de ${total}`), pontos),
      h("p", {}, this.fase.dicas[nivel - 1]),
      h("div", { class: "linha-botoes" },
        botao("Entendi", "acao", () => this.esconderDica()),
        nivel < total ? botao("Outra dica", "ter", () => this.mostrarDica(nivel + 1, true)) : null));
    c.hidden = false;
    sons.dica();
    this.reagir("ideia");
    const falas = (ROTEIRO as any)[this.jogo.id];
    if (falas) void falar([sortear(falas.dica)]);
    if (manual) (c.querySelector("button") as HTMLElement)?.focus();
  }
  private esconderDica() {
    this.refs.dica.hidden = true;
    if (this.ex === "ideia") this.reagir("normal");
  }

  // ------------------------------------------------------------
  // Entrada, saída e tamanho da tela
  // ------------------------------------------------------------
  private async falasDeEntrada() {
    const p = progresso(this.jogo.id);
    const falas = (ROTEIRO as any)[this.jogo.id];
    const semanas = p.ultimaVisita ? (Date.now() - p.ultimaVisita) / 86_400_000 : 0;
    p.ultimaVisita = Date.now();
    salvar();
    if (!falas) return;
    if (!p.aberturaVista) { p.aberturaVista = true; salvar(); await falar(falas.abertura); }
    else if (semanas > 7 && "volta" in falas) await falar(falas.volta);
  }

  private aoRedimensionar = () => {
    const quer = this.querHorizontal();
    if (quer !== this.horizontal && this.modo === "blocos") {
      this.horizontal = quer;
      this.criarBlocos(this.codigoAtual());
    } else this.blocos?.resize();
  };

  private sair() { this.nav.estacao(); }
  private destruida = false;

  destruir() {
    if (this.destruida) return;
    this.destruida = true;
    this.parar(true);
    calar();
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.aoRedimensionar);
    removeEventListener("pagehide", this.salvarAgora);
    document.removeEventListener("visibilitychange", this.aoEsconder);
    removeEventListener("keydown", this.aoTeclar);
    pausarTrilha(false);
    clearTimeout(this.ladoTimer);
    const r = resultado(this.jogo.id, this.n);
    if (!r.estrelas) r.tempo = (r.tempo || 0) + Math.round((performance.now() - this.inicio) / 1000);
    r.codigo = this.codigoAtual();
    salvar();
    this.blocos?.dispose();
    this.codigo?.destroy();
    this.ladoCodigo?.destroy();
    this.palco.destruir();
  }
}
