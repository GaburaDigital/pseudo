// estacao.ts — a estação do MetalgabuTRON vista de fora (opção B2 aprovada): um módulo por jogo
// em volta do núcleo com o símbolo. Toque num módulo para entrar no jogo.
import { MARCA, persEm, poligono, icone, t, uid, C, OL } from "../arte/arte.js";
import { estrelasDoJogo, fasesConcluidas, jogoCompleto, progresso, estado, salvar } from "../nucleo/estado.js";
import { falar, ROTEIRO } from "../nucleo/falas.js";
import { h, botao, botaoIcone } from "../nucleo/ui.js";
import { abrirOpcoes } from "./opcoes.js";
import { abrirSemInternet } from "./sem-internet.js";

declare const __MARCA_GAMES__: string;
/** Logo do PSEUDO com o selo "games" (link para a página principal do site). */
function marcaGames(): HTMLElement {
  const h1 = h("h1", { class: "marca-games" });
  h1.innerHTML = __MARCA_GAMES__;
  return h1;
}

export interface ItemEstacao { id: string; curto: string; personagem: string; pronto: boolean; fases: number }

export function telaEstacao(raiz: HTMLElement, jogos: ItemEstacao[], abrir: (id: string) => void, progressoTela: () => void) {
  const palco = h("div", { class: "estacao-palco" });
  const tela = h("div", { class: "tela-estacao" },
    h("header", { class: "estacao-topo" },
      marcaGames(),
      botaoIcone("sem_internet", "Salvar para jogar sem internet", () => void abrirSemInternet()),
      botao("Progresso", "sec", progressoTela, "trofeu", { class: "bt sec so-largo" }),
      botaoIcone("trofeu", "Progresso", progressoTela, "sec", { class: "bti sec so-estreito" }),
      botaoIcone("ajustes", "Opções", () => abrirOpcoes())),
    palco);
  raiz.replaceChildren(tela);

  // todo jogo pronto fica aberto, sem precisar terminar o anterior
  const liberado = (i: number) => jogos[i].pronto;

  const desenhar = () => {
    const largo = palco.clientWidth > palco.clientHeight;
    const W = largo ? 1280 : 360, H = largo ? 700 : 640;
    const cx = W / 2, cy = largo ? 350 : 320, R = largo ? 250 : 128, ry = largo ? 0.92 : 1.75, rm = largo ? 78 : 50;
    let g = `<image href="${MARCA.astros}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity=".4"/>`;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * ry}" fill="none" stroke="rgba(201,182,255,.25)" stroke-width="10"/>`;
    const pos = jogos.map((_, i) => { const a = ((-90 + i * 60) * Math.PI) / 180; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * ry]; });
    pos.forEach(([x, y]) => (g += `<path d="M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#23315e" stroke-width="${largo ? 14 : 9}"/>`));
    g += `<polygon points="${poligono(cx, cy, largo ? 92 : 60, 6, 0)}" fill="#23315e" stroke="${OL}" stroke-width="4"/><polygon points="${poligono(cx, cy, largo ? 70 : 44, 6, 0)}" fill="#0b1430"/>`;
    g += `<image href="${MARCA.fav}" x="${cx - (largo ? 50 : 32)}" y="${cy - (largo ? 38 : 24)}" width="${largo ? 100 : 64}" height="${largo ? 76 : 48}"/>`;
    jogos.forEach((j, i) => {
      const [x, y] = pos[i], ok = liberado(i), cid = uid("mod");
      const est = estrelasDoJogo(j.id), feitas = fasesConcluidas(j.id);
      const rotulo = !j.pronto ? "Em breve" : `${est}/${j.fases * 3}`;
      const aria = `${j.curto}. ${!j.pronto ? "Em breve." : `${feitas} de ${j.fases} fases, ${est} estrelas.`}`;
      const pers = persEm(j.personagem, "normal", x, y + rm * 0.25, rm * 2);
      g += `<g class="modulo ${ok ? "livre" : "trancado"}" data-id="${j.id}" ${ok ? `role="button" tabindex="0"` : `role="img"`} aria-label="${aria}">
<polygon points="${poligono(x, y, rm, 6, 0)}" fill="${ok ? "#163447" : "#121f28"}" stroke="${ok ? C.violeta : "rgba(201,182,255,.25)"}" stroke-width="5" class="borda"/>
<defs><clipPath id="${cid}"><polygon points="${poligono(x, y, rm - 6, 6, 0)}"/></clipPath></defs><g clip-path="url(#${cid})">${pers}</g>
${ok ? "" : `<polygon points="${poligono(x, y, rm - 6, 6, 0)}" fill="${C.pet}" opacity=".6"/>` + icone("cadeado", x - rm * 0.22, y - rm * 0.22, rm * 0.44, C.lavanda)}
<rect x="${x - (largo ? 74 : 50)}" y="${y + rm + (largo ? 8 : 4)}" width="${largo ? 148 : 100}" height="${largo ? 30 : 24}" rx="${largo ? 15 : 12}" fill="${C.pet}" opacity=".9"/>
${t(x, y + rm + (largo ? 29 : 21), `${j.curto} · ${rotulo}`, { s: largo ? 16 : 12, f: "Baloo", a: "middle", c: ok ? C.luar : "rgba(246,243,250,.55)" })}</g>`;
    });
    palco.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="estacao-svg" role="group" aria-label="Estação: escolha um jogo">${g}</svg>`;
    palco.querySelectorAll<SVGGElement>(".modulo.livre").forEach((m) => {
      const ir = () => abrir(m.dataset.id!);
      m.addEventListener("click", ir);
      m.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } });
    });
  };
  desenhar();
  const ro = new ResizeObserver(() => desenhar());
  ro.observe(palco);

  // MetalgabuTRON comenta quando um jogo foi concluído desde a última vez
  const p = progresso("_estacao");
  const concluidos = jogos.filter((j) => jogoCompleto(j.id, j.fases)).length;
  const antes = (p as any).concluidos ?? 0;
  if (concluidos > antes) {
    (p as any).concluidos = concluidos;
    salvar();
    void falar([...ROTEIRO.estacao.jogoConcluido, ...(jogos[concluidos]?.pronto ? ROTEIRO.estacao.moduloNovo : [])]);
  }
  void estado;
  return () => ro.disconnect();
}
