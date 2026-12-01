// final.ts — cena final (todos os jogos concluídos) e créditos. A estação acende inteira, cada
// personagem entra e fala, o MetalgabuTRON fecha a história e os créditos sobem. No fim: abrir
// o editor PSEUDO ou voltar à estação. "Pular" vai direto para os créditos (e depois para o fim).
import { MARCA, PERS, persEm, poligono, C, OL } from "../arte/arte.js";
import { estado, progresso, salvar } from "../nucleo/estado.js";
import { falar, calar, textoDe, ROTEIRO } from "../nucleo/falas.js";
import { sons } from "../nucleo/sons.js";
import { h, botao } from "../nucleo/ui.js";

/** Onde fica o editor PSEUDO no site (ajustado na etapa do site). */
export const LINK_EDITOR = "../";

/** Ordem de entrada: [personagem, fala que diz ao entrar (índice em ROTEIRO.final.cena) ou -1]. */
const ELENCO: [string, number][] = [["fred", 1], ["gojo", 2], ["abelha", 3], ["papi", 4], ["robo", -1]];

// ---- ícones originais das tecnologias (desenhos próprios no estilo Gaburaverso, não os logotipos) ----
const ICONES_TEC: Record<string, string> = {
  lua: `<polygon points="${poligono(32, 32, 26, 8, 22.5)}" fill="#1d2a6b" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M38 16 A16 16 0 1 0 38 48 A12 12 0 1 1 38 16Z" fill="${C.luar}"/><polygon points="46,14 48,19 53,19 49,22 51,27 46,24 41,27 43,22 39,19 44,19" fill="#ffd23f"/>`,
  luau: `<polygon points="${poligono(32, 32, 27, 6, 0)}" fill="#0c2a3a" stroke="${C.aqua}" stroke-width="2.5"/><path d="M36 18 A14 14 0 1 0 36 46 A10 10 0 1 1 36 18Z" fill="${C.aqua}"/><text x="45" y="44" font-size="16" font-family="Baloo 2" font-weight="800" fill="${C.luar}">:</text>`,
  scratch: `<path d="M8 20 h10 l4 5 h10 l4 -5 h20 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-20 l-4 5 h-10 l-4 -5 h-10 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="#ffab19" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 31 h30" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  turbowarp: `<path d="M14 20 h8 l4 5 h8 l4 -5 h14 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-14 l-4 5 h-8 l-4 -5 h-8 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4z" fill="${C.coral}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 24 h6 M0 31 h8 M2 38 h6" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/><path d="M36 22 l-7 11 h6 l-4 9 l9 -12 h-6 l4 -8z" fill="#fff"/>`,
  blockly: `<path d="M8 12 h18 v8 a5 5 0 0 0 0 10 v8 h-18z" fill="#4c97ff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 26 h26 v22 h-26 v-8 a5 5 0 0 0 0 -10z" fill="#5cb1d6" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`,
  codemirror: `<rect x="10" y="8" width="44" height="48" rx="6" fill="#1a2433" stroke="${C.lavanda}" stroke-width="2.5"/><path d="M24 24 l-7 8 l7 8 M40 24 l7 8 l-7 8 M35 21 l-6 22" fill="none" stroke="${C.lima}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const TEC_DESTAQUE: [string, string, string][] = [
  ["lua", "Lua 5.1", "A linguagem de onde tudo veio: o Luau nasceu do Lua 5.1."],
  ["luau", "Luau", "A sintaxe do PSEUDO. Todo programa PSEUDO vira Luau puro."],
  ["scratch", "Scratch", "Os blocos que ensinaram o mundo a programar. Inspiração dos nossos blocos."],
  ["turbowarp", "TurboWarp", "O Scratch turbinado: inspiração para fazer tudo rápido e leve."],
  ["blockly", "Blockly", "A biblioteca dos blocos do PSEUDO."],
  ["codemirror", "CodeMirror", "O editor de código, com cores e acendendo a linha que roda."],
];
const estrela = (x: number, y: number, r: number) => `<polygon points="${[...Array(10)].map((_, k) => { const a = (-90 + k * 36) * Math.PI / 180, rr = k % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; }).join(" ")}" fill="#ffd23f" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
const icone = (id: string, tam = 64) => `<svg viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true">${ICONES_TEC[id]}</svg>`;
const retrato = (pers: string, ex = "feliz", tam = 96) => `<svg viewBox="0 0 200 200" width="${tam}" height="${tam}" aria-hidden="true">${(PERS as any)[pers](ex)}</svg>`;

/** O final está liberado quando os 6 jogos têm as 8 fases concluídas. */
declare const __SIMBOLO_PSEUDO__: string;
function simboloPseudo(): HTMLElement { const s = h("span", { class: "simbolo-pseudo", "aria-hidden": "true" }); s.innerHTML = __SIMBOLO_PSEUDO__; return s; }

export function finalLiberado(jogos: { id: string; fases: number }[], completo: (id: string, n: number) => boolean) {
  return jogos.every((j) => completo(j.id, j.fases));
}
export function finalVisto(): boolean { return !!(progresso("_estacao") as any).finalVisto; }

export function telaFinal(raiz: HTMLElement, sair: () => void): () => void {
  let acabou = false;
  const timers: number[] = [];
  const reduzir = estado.opcoes.reduzirAnimacoes || matchMedia("(prefers-reduced-motion: reduce)").matches;
  (progresso("_estacao") as any).finalVisto = true;
  salvar();

  const cena = h("div", { class: "final-cena" });
  const creditos = h("div", { class: "final-creditos", hidden: true });
  const pular = botao("Pular", "ter", () => (creditos.hidden ? irParaCreditos() : terminar()), "passo", { class: "bt ter final-pular" });
  const tela = h("div", { class: "tela-final" }, cena, creditos, pular);
  raiz.replaceChildren(tela);

  // ---- cena: estação acesa e o elenco entrando ----
  const desenharCena = () => {
    const largo = cena.clientWidth > cena.clientHeight;
    const W = largo ? 1280 : 360, H = largo ? 720 : 640;
    const cx = W / 2, cy = largo ? 250 : 165;
    let g = `<image href="${MARCA.astros}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity=".45"/>`;
    // estação com os 6 módulos acesos, cada um com uma estrela de concluído
    const R = largo ? 170 : 100, rm = largo ? 44 : 27;
    for (let i = 0; i < 6; i++) {
      const a = ((-90 + i * 60) * Math.PI) / 180, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.75;
      g += `<path d="M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#23315e" stroke-width="${largo ? 10 : 7}"/>`;
      g += `<g class="modulo-aceso" style="animation-delay:${i * 0.15}s"><polygon points="${poligono(x, y, rm, 6, 0)}" fill="#1c4a5c" stroke="${C.aqua}" stroke-width="4"/>${estrela(x, y, rm * 0.45)}</g>`;
    }
    g += `<polygon points="${poligono(cx, cy, largo ? 62 : 38, 6, 0)}" fill="#23315e" stroke="${OL}" stroke-width="4"/><image href="${MARCA.fav}" x="${cx - (largo ? 40 : 25)}" y="${cy - (largo ? 30 : 19)}" width="${largo ? 80 : 50}" height="${largo ? 60 : 38}"/>`;
    // chão e elenco: uma fileira no computador; duas no celular em pé
    const ordem = ["fred", "gojo", "metalgabutron", "abelha", "papi", "robo"];
    const lugares: [number, number, number][] = largo
      ? ordem.map((_, i) => [W * 0.07 + ((W * 0.86) / 6) * (i + 0.5), 560, 170])
      : [[60, 405, 100], [180, 405, 100], [300, 405, 100], [60, 545, 108], [180, 545, 130], [300, 545, 108]];
    const ordemCel = ["fred", "gojo", "abelha", "papi", "metalgabutron", "robo"];
    g += largo ? `<ellipse cx="${cx}" cy="600" rx="${W * 0.46}" ry="60" fill="#163447"/>` : `<ellipse cx="${cx}" cy="430" rx="170" ry="34" fill="#163447" opacity=".7"/><ellipse cx="${cx}" cy="575" rx="176" ry="40" fill="#163447"/>`;
    (largo ? ordem : ordemCel).forEach((p, i) => {
      const [x, chao, tam0] = lugares[i];
      const tam = p === "metalgabutron" && largo ? tam0 * 1.25 : tam0;
      g += `<g class="ator" data-p="${p}" ${reduzir ? "" : 'style="opacity:0"'}>${persEm(p, "feliz", x, chao - tam / 2 + 20, tam)}</g>`;
    });
    cena.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="final-svg" role="img" aria-label="Todos os personagens reunidos na estação">${g}</svg>`;
    entrados.forEach((p) => mostrar(p));
  };
  const entrados = new Set<string>();
  const mostrar = (p: string) => {
    entrados.add(p);
    const el = cena.querySelector<SVGGElement>(`.ator[data-p="${p}"]`);
    if (el) { el.style.opacity = "1"; el.classList.add("entrou"); }
  };
  desenharCena();
  const ro = new ResizeObserver(() => desenharCena());
  ro.observe(cena);

  const espera = (ms: number) => new Promise<void>((ok) => timers.push(window.setTimeout(ok, ms)));
  const falas = ROTEIRO.final.cena;
  (async () => {
    await espera(600);
    if (acabou || !creditos.hidden) return;
    mostrar("metalgabutron"); sons.vitoria(3);
    await falar([falas[0]]);
    for (const [p, k] of ELENCO) {
      if (acabou || !creditos.hidden) return;
      mostrar(p); sons.bip?.();
      if (k >= 0) await falar([falas[k]]); else await espera(900);
    }
    if (acabou || !creditos.hidden) return;
    await falar([falas[5], falas[6]]);
    if (!acabou && creditos.hidden) irParaCreditos();
  })();

  // ---- créditos ----
  function irParaCreditos() {
    calar();
    cena.classList.add("ao-fundo");
    ELENCO.forEach(([p]) => mostrar(p)); mostrar("metalgabutron");
    creditos.hidden = false;
    creditos.replaceChildren(montarCreditos());
    const rolo = creditos.querySelector<HTMLElement>(".rolo")!;
    if (reduzir) { rolo.classList.add("parado"); return; }
    // os créditos sobem sozinhos (~45 px por segundo); dá para rolar com o dedo ou a roda do mouse
    rolo.classList.add("rolando");
    let antes = performance.now(), pos = 0;
    const passo = (agora: number) => {
      if (acabou || rolo.classList.contains("parado")) return;
      const dt = Math.min(0.1, (agora - antes) / 1000); antes = agora;
      if (Math.abs(rolo.scrollTop - pos) > 2) pos = rolo.scrollTop; // a pessoa rolou
      pos += 45 * dt; rolo.scrollTop = pos;
      if (rolo.scrollTop >= rolo.scrollHeight - rolo.clientHeight - 1) { terminar(); return; }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  function terminar() {
    const rolo = creditos.querySelector<HTMLElement>(".rolo");
    rolo?.classList.add("parado");
    if (rolo) rolo.scrollTop = rolo.scrollHeight;
    pular.hidden = true;
    creditos.querySelector<HTMLElement>(".final-acoes button, .final-acoes a")?.focus();
  }

  function montarCreditos(): HTMLElement {
    const pessoa = (pers: string, nome: string, papel: string) => h("div", { class: "cred-pessoa" }, h("div", { html: retrato(pers, "feliz", 88) }), h("div", {}, h("b", {}, nome), h("span", {}, papel)));
    const tec = ([id, nome, txt]: [string, string, string]) => h("div", { class: "cred-tec" }, h("div", { html: icone(id) }), h("b", {}, nome), h("span", {}, txt));
    const gojoPeca = `<svg viewBox="0 0 200 200" width="120" height="120" aria-hidden="true">${PERS.gojo("feliz")}<g transform="translate(140 40) rotate(18)"><polygon points="${[...Array(16)].map((_, k) => { const a = k * Math.PI / 8, rr = k % 2 ? 17 : 24; return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`; }).join(" ")}" fill="#c9ced8" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle r="7" fill="${OL}"/></g></svg>`;
    return h("div", { class: "rolo" },
      h("div", { class: "cred-bloco cred-titulo" }, simboloPseudo(), h("h1", { class: "lilita" }, "PSEUDO games"), h("p", {}, "Seis jogos para aprender a programar, dos blocos ao código.")),
      h("div", { class: "cred-bloco" }, h("h2", {}, "Feito por"),
        h("div", { class: "cred-pessoas" },
          h("div", { class: "cred-pessoa" }, h("img", { src: MARCA.fav, alt: "", width: 88 }), h("div", {}, h("b", {}, "Gabura"), h("span", {}, "Criação, roteiro, arte, game design e programação · Gabura Digital"))),
          pessoa("metalgabutron", "MetalgabuTRON", "Narração, supervisão de sarcasmo e peças perdidas"),
          h("div", { class: "cred-pessoa" }, h("div", { class: "cred-ia", html: `<svg viewBox="0 0 64 64" width="88" height="88" aria-hidden="true"><polygon points="${poligono(32, 32, 28, 6, 30)}" fill="#1c2f45" stroke="${C.violeta}" stroke-width="3"/><path d="M20 30 h8 M36 30 h8" stroke="${C.aqua}" stroke-width="4" stroke-linecap="round"/><path d="M24 40 q8 6 16 0" fill="none" stroke="${C.aqua}" stroke-width="3" stroke-linecap="round"/></svg>` }),
            h("div", {}, h("b", {}, "Claudio"), h("span", {}, "Agente de IA: ajudou a programar, desenhar e testar. Jura que não é parente de ninguém famoso."))))),
      h("div", { class: "cred-bloco" }, h("h2", {}, "Elenco"),
        h("div", { class: "cred-elenco" },
          ...[["fred", "Fred", "Labirinto"], ["metalgabutron", "MetalgabuTRON", "Nave"], ["gojo", "Gojo", "Novelo"], ["abelha", "Zuzu", "Abelha"], ["papi", "Papi", "Banda"], ["robo", "Robôs da Arena", "Arena"]]
            .map(([p, n, j]) => h("div", { class: "cred-ator" }, h("div", { html: retrato(p, "feliz", 84) }), h("b", {}, n), h("span", {}, j))))),
      h("div", { class: "cred-bloco" }, h("h2", {}, "Tecnologias"), h("p", { class: "cred-nota" }, "Ícones desenhados para estes créditos, em homenagem a cada projeto."),
        h("div", { class: "cred-tecs" }, ...TEC_DESTAQUE.map(tec)),
        h("p", { class: "cred-mais" }, "Também: TypeScript, esbuild, Playwright e as fontes livres Baloo 2, Nunito e Lilita One (SIL Open Font License).")),
      h("div", { class: "cred-bloco cred-peca" }, h("div", { html: gojoPeca }), h("div", {}, h("h2", {}, "Achados e perdidos"), h("p", {}, "A peça que o MetalgabuTRON perdeu \"de propósito\" na Nave foi encontrada: estava presa no pelo do Gojo o tempo todo."))),
      h("div", { class: "cred-bloco" }, h("h2", {}, "Licença"), h("p", {}, "O código é livre (licença MIT). A marca, o nome Gabura, os personagens e a arte são de uso reservado do Gabura Digital.")),
      h("div", { class: "cred-bloco cred-fim" }, h("p", { class: "lilita cred-obrigado" }, textoDe({ id: "", quem: "", texto: "Obrigado por jogar, companheiro!" } as any)),
        h("p", {}, "Modo Duelo liberado na Arena: chama os colegas!"),
        h("div", { class: "final-acoes" },
          h("a", { class: "bt acao", href: LINK_EDITOR, target: "_top" }, "Abrir o editor PSEUDO"),
          botao("Voltar à estação", "sec", sair, "estacao"))));
  }

  return () => { acabou = true; calar(); timers.forEach(clearTimeout); ro.disconnect(); };
}
