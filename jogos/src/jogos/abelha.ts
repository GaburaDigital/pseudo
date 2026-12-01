// abelha.ts — Jogo 4: Abelha do para. A Zuzu (abelha aviadora) visita flores numeradas levando
// néctar para a colmeia. Ensina o laço "para": contador, passo, laços aninhados, listas e soma.
import type { Extension } from "../../../src/index.js";
import { PERS, C, OL, poligono } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { sons } from "../nucleo/sons.js";

export interface MapaAbelha {
  /** Gotas de néctar de cada flor (flor 1 = posição 0). */
  gotas?: number[];
  /** Canteiro em grade (linhas × colunas), cada flor com 1 gota. */
  canteiro?: [number, number];
  /** Ordem obrigatória das coletas (números das flores). */
  ordem?: number[];
  /** Fase 8: néctar sorteado e a colmeia pergunta o total. */
  somar?: boolean;
}
type Fase = FaseDef<MapaAbelha>;

const INICIAL = "quando inicio faca\nfim";
const VOO = ["--Movimento", "voar_para_flor(1)", "coletar()"];
export const FASES_ABELHA: Fase[] = ([
  { numero: 1, titulo: "Três flores", objetivo: "Colete o néctar das flores 1, 2 e 3.", limite: 3,
    blocos: [...VOO, "--Controle", "para i = 1, 3 faca\nfim", "--Variáveis", "?i"],
    dicas: ["O para repete os blocos de dentro, e o contador i muda sozinho: 1, depois 2, depois 3.", "Dentro do para, use o i para dizer qual flor visitar."],
    solucao: "quando inicio faca\n    para i = 1, 3 faca\n        voar_para_flor(i)\n        coletar()\n    fim\nfim", dados: { gotas: [1, 1, 1] } },
  { numero: 2, titulo: "Jardim comprido", objetivo: "Colete o néctar das 8 flores usando no máximo 3 blocos.", limite: 3,
    blocos: [...VOO, "--Controle", "para i = 1, 3 faca\nfim", "--Variáveis", "?i"],
    dicas: ["É quase igual à fase anterior. O que muda é até onde o i vai.", "Mude o número final do para."],
    solucao: "quando inicio faca\n    para i = 1, 8 faca\n        voar_para_flor(i)\n        coletar()\n    fim\nfim", dados: { gotas: [1, 1, 1, 1, 1, 1, 1, 1] } },
  { numero: 3, titulo: "Cada flor, i gotas", objetivo: "A flor 1 tem 1 gota, a flor 2 tem 2 gotas... Colete tudo!", limite: 4,
    blocos: [...VOO, "--Controle", "para i = 1, 3 faca\nfim", "repita 3 vezes\nfim", "--Variáveis", "?i"],
    dicas: ["Repare: cada flor tem o mesmo número de gotas que o seu número.", "O repita também aceita o i no lugar do número de vezes."],
    solucao: "quando inicio faca\n    para i = 1, 5 faca\n        voar_para_flor(i)\n        repita i vezes\n            coletar()\n        fim\n    fim\nfim", dados: { gotas: [1, 2, 3, 4, 5] } },
  { numero: 4, titulo: "Só as pares", objetivo: "Só as flores pares têm néctar. Colete todas usando no máximo 3 blocos.", limite: 3,
    blocos: [...VOO, "--Controle", "para i = 1, 10, 1 faca\nfim", "--Variáveis", "?i"],
    dicas: ["As flores com néctar são a 2, a 4, a 6...", "O para tem um terceiro número, o passo: de quanto em quanto o i anda."],
    solucao: "quando inicio faca\n    para i = 2, 10, 2 faca\n        voar_para_flor(i)\n        coletar()\n    fim\nfim", dados: { gotas: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1] } },
  { numero: 5, titulo: "Contagem regressiva", objetivo: "As flores fecham da última para a primeira: colete da 5 até a 1.", limite: 3,
    blocos: [...VOO, "--Controle", "para i = 1, 10, 1 faca\nfim", "--Variáveis", "?i"],
    dicas: ["Comece pela flor 5 e termine na flor 1.", "Com o passo negativo, o i conta para trás."],
    solucao: "quando inicio faca\n    para i = 5, 1, -1 faca\n        voar_para_flor(i)\n        coletar()\n    fim\nfim", dados: { gotas: [1, 1, 1, 1, 1], ordem: [5, 4, 3, 2, 1] } },
  { numero: 6, titulo: "Canteiro", objetivo: "Colete o néctar do canteiro inteiro: 3 linhas e 4 colunas.", limite: 5,
    blocos: ["--Movimento", "voar_para_canteiro(1, 1)", "coletar()", "--Controle", "para linha = 1, 3 faca\nfim", "para coluna = 1, 4 faca\nfim", "--Variáveis", "?linha", "?coluna"],
    dicas: ["Para cada linha, a Zuzu visita todas as colunas.", "Coloque um para dentro do outro: um para a linha e outro para a coluna."],
    solucao: "quando inicio faca\n    para linha = 1, 3 faca\n        para coluna = 1, 4 faca\n            voar_para_canteiro(linha, coluna)\n            coletar()\n        fim\n    fim\nfim", dados: { canteiro: [3, 4] } },
  { numero: 7, titulo: "Lista do jardineiro", objetivo: "Siga a lista do jardineiro: flores {3, 1, 4, 1, 5}, nessa ordem.", limite: 5,
    blocos: [...VOO, "--Controle", "para i = 1, 5 faca\nfim", "--Listas", "local lista = {3, 1, 4, 1, 5}", "?lista[i]", "?#lista", "--Variáveis", "?i"],
    dicas: ["A lista diz a ordem das flores. A flor 1 aparece duas vezes!", "O para pode ir de 1 até o tamanho da lista (#lista). Com lista[i] você pega cada flor."],
    solucao: "quando inicio faca\n    local lista = {3, 1, 4, 1, 5}\n    para i = 1, #lista faca\n        voar_para_flor(lista[i])\n        coletar()\n    fim\nfim", dados: { gotas: [2, 0, 1, 1, 1], ordem: [3, 1, 4, 1, 5] } },
  { numero: 8, titulo: "Total da colmeia", objetivo: "Desta vez a Zuzu não coleta: ela voa até cada uma das 6 flores e mede o néctar. Some tudo e guarde o total na colmeia. O néctar muda a cada vez!", limite: 7,
    blocos: ["--Movimento", "voar_para_flor(1)", "voltar_colmeia()", "guardar_mel(0)", "--Controle", "para i = 1, 6 faca\nfim", "--Variáveis", "local total = 0", "total = total + 1", "?total", "?i", "--Sensores", "?nectar_aqui()"],
    dicas: ["A colmeia quer o total de néctar de todas as flores juntas. O sensor só mede a flor onde a Zuzu está.", "Comece uma variável com 0. Dentro do para, voe até cada flor e some nela o néctar de lá."],
    solucao: "quando inicio faca\n    local total = 0\n    para i = 1, 6 faca\n        voar_para_flor(i)\n        total = total + nectar_aqui()\n    fim\n    voltar_colmeia()\n    guardar_mel(total)\nfim", dados: { somar: true } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

// ------------------------------------------------------------
// Mundo (sem desenho)
// ------------------------------------------------------------
export interface Flor { id: string; gotas: number; inicial: number }
export class MundoAbelha {
  flores = new Map<string, Flor>();
  onde = "colmeia";
  prox = 0;
  coletado = 0;
  mel: number | null = null;
  falha: string | null = null;
  constructor(public mapa: MapaAbelha, semente = 1) { this.reiniciar(semente); }
  reiniciar(semente = 1) {
    this.flores.clear();
    const m = this.mapa;
    if (m.canteiro) {
      for (let l = 1; l <= m.canteiro[0]; l++) for (let c = 1; c <= m.canteiro[1]; c++) this.flores.set(`${l},${c}`, { id: `${l},${c}`, gotas: 1, inicial: 1 });
    } else {
      let g = m.gotas ?? [];
      if (m.somar) {
        let s = semente >>> 0 || 1;
        g = Array.from({ length: 6 }, () => 1 + ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) % 5));
      }
      g.forEach((n, i) => this.flores.set(String(i + 1), { id: String(i + 1), gotas: n, inicial: n }));
    }
    this.onde = "colmeia"; this.prox = 0; this.coletado = 0; this.mel = null; this.falha = null;
  }
  get total() { return [...this.flores.values()].reduce((a, f) => a + f.inicial, 0); }
  voar(id: string): boolean {
    if (!this.flores.has(id)) { this.falha = `Zzz...? A Zuzu procurou a flor ${id.replace(",", ", ")}, mas ela não existe.`; return false; }
    this.onde = id;
    return true;
  }
  coletar(): boolean {
    if (this.onde === "colmeia") { this.falha = "Na colmeia não tem néctar para coletar. Voe até uma flor!"; return false; }
    const f = this.flores.get(this.onde)!;
    const ordem = this.mapa.ordem;
    if (ordem && String(ordem[this.prox]) !== this.onde) { this.falha = `A flor ${this.onde} ainda está fechada. A ordem é ${ordem.join(", ")}.`; return false; }
    if (f.gotas <= 0) { this.falha = `A flor ${this.onde.replace(",", ", ")} não tem néctar. A Zuzu ficou pesada de tanto tentar!`; return false; }
    f.gotas--; this.coletado++; this.prox++;
    return true;
  }
  voltar() { this.onde = "colmeia"; }
  /** Néctar da flor onde a Zuzu está (na colmeia, 0). */
  nectarAqui(): number { return this.flores.get(this.onde)?.inicial ?? 0; }
  guardar(n: unknown): boolean {
    if (this.onde !== "colmeia") { this.falha = "Mel só se guarda na colmeia. Volte para lá antes!"; return false; }
    this.mel = typeof n === "number" ? n : NaN;
    if (this.mel !== this.total) { this.falha = `A colmeia contou ${this.total} gotas, e não ${typeof n === "number" ? n : String(n)}. Confira a soma!`; return false; }
    return true;
  }
  venceu(): boolean {
    if (this.mapa.somar) return this.mel === this.total;
    const vazias = [...this.flores.values()].every((f) => f.gotas === 0);
    return vazias && (!this.mapa.ordem || this.prox === this.mapa.ordem.length);
  }
}

// ------------------------------------------------------------
// Comandos
// ------------------------------------------------------------
const idDe = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? String(v) : String(v));
export function extensoesAbelha(ctl: Controle, palco: () => Palco, mundoDe?: () => MundoAbelha): Extension[] {
  const m = () => (mundoDe ? mundoDe() : (palco() as PalcoAbelha).mundo);
  const p = () => palco() as PalcoAbelha;
  const voo = (ctx: { node?: { from: number; to: number } }, id: string, rotulo: string) =>
    ctl.comando(ctx.node, () => { const de = m().onde; const ok = m().voar(id); p().animarVoo?.(de, ok ? id : null, ctx.node, rotulo); return ok ? 0.55 : "falhou"; });
  const mov: Extension = {
    id: "abelha", names: { pt: "abelha", en: "bee", es: "abeja" }, color: "#4C97FF", categoria: "screen",
    functions: [
      { id: "fly_to_flower", names: { pt: "voar_para_flor", en: "fly_to_flower", es: "volar_a_flor" }, block: { pt: "voar para a flor {0}", en: "fly to flower {0}", es: "volar a la flor {0}" },
        params: [{ type: "number", default: 1 }], run: (a, ctx) => voo(ctx, idDe(a[0]), String(a[0])) },
      { id: "fly_to_bed", names: { pt: "voar_para_canteiro", en: "fly_to_bed", es: "volar_a_cantero" }, block: { pt: "voar para linha {0} coluna {1}", en: "fly to row {0} column {1}", es: "volar a fila {0} columna {1}" },
        params: [{ type: "number", default: 1 }, { type: "number", default: 1 }], run: (a, ctx) => voo(ctx, `${idDe(a[0])},${idDe(a[1])}`, `${a[0]}, ${a[1]}`) },
      { id: "collect", names: { pt: "coletar", en: "collect", es: "recoger" }, block: { pt: "coletar néctar", en: "collect nectar", es: "recoger néctar" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { const ok = m().coletar(); p().animarColeta?.(ok); return ok ? 0.3 : "falhou"; }) },
      { id: "back_home", names: { pt: "voltar_colmeia", en: "back_to_hive", es: "volver_colmena" }, block: { pt: "voltar para a colmeia", en: "back to the hive", es: "volver a la colmena" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { const de = m().onde; m().voltar(); p().animarVoo?.(de, "colmeia"); return 0.55; }) },
      { id: "store_honey", names: { pt: "guardar_mel", en: "store_honey", es: "guardar_miel" }, block: { pt: "guardar na colmeia {0} gotas de mel", en: "store {0} drops of honey in the hive", es: "guardar en la colmena {0} gotas de miel" },
        params: [{ type: "number", default: 0 }], run: (a, ctx) => ctl.comando(ctx.node, () => { const ok = m().guardar(a[0]); p().animarMel?.(ok); return ok ? 0.5 : "falhou"; }) },
    ],
  };
  const sen: Extension = {
    id: "abelha_sensores", names: { pt: "sensores", en: "sensors", es: "sensores" }, color: "#5CB1D6", categoria: "sensing",
    functions: [
      { id: "nectar_here", names: { pt: "nectar_aqui", en: "nectar_here", es: "nectar_aqui" }, block: { pt: "néctar desta flor", en: "nectar of this flower", es: "néctar de esta flor" },
        returns: "number", run: (_a, ctx) => { p().piscarFlor?.(m().onde); return ctl.sensor(ctx.node, m().nectarAqui()); } },
    ],
  };
  return [mov, sen];
}

// ------------------------------------------------------------
// Palco: jardim (ou canteiro) com a colmeia hexagonal
// ------------------------------------------------------------
const NS = "http://www.w3.org/2000/svg";
const W = 640, H = 400;
export class PalcoAbelha implements Palco {
  mundo: MundoAbelha;
  svg: SVGSVGElement;
  private pos = new Map<string, [number, number]>();
  private abelha!: SVGGElement;
  private balao!: SVGGElement;
  private flores!: SVGGElement;
  private hud!: SVGGElement;
  private ex = "normal";
  private xy: [number, number] = [0, 0];
  private anim: { de: [number, number]; para: [number, number]; t: number; dur: number } | null = null;
  private codigo = "";
  private semente = 1;

  constructor(private el: HTMLElement, private fase: Fase) {
    this.mundo = new MundoAbelha(fase.dados);
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    this.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.appendChild(this.svg);
    this.desenhar();
  }
  reiniciar(semente = Date.now()) { this.semente = semente; this.mundo.reiniciar(semente); this.anim = null; this.desenhar(); }
  aoRodar(codigo: string) { this.codigo = codigo; }

  private posicoes() {
    this.pos.clear();
    this.pos.set("colmeia", [62, 200]);
    const m = this.fase.dados;
    if (m.canteiro) {
      const [L, Cc] = m.canteiro;
      for (let l = 1; l <= L; l++) for (let c = 1; c <= Cc; c++) this.pos.set(`${l},${c}`, [210 + (c - 1) * 115, 100 + (l - 1) * 105]);
    } else {
      const n = this.mundo.flores.size, x0 = 160, x1 = 610;
      for (let i = 1; i <= n; i++) this.pos.set(String(i), [n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * (i - 1)) / (n - 1), 270]);
    }
  }

  private desenhar() {
    this.posicoes();
    const grade = !!this.fase.dados.canteiro;
    let g = `<rect width="${W}" height="${H}" rx="16" fill="#0f2230"/>` + (grade ? "" : `<rect x="0" y="${H - 46}" width="${W}" height="46" fill="#173244"/>`);
    // colmeia: favos hexagonais
    const [hx, hy] = this.pos.get("colmeia")!, r = 20;
    for (const [dx, dy] of [[0, 0], [1.75, 0], [0.87, 1.5], [-0.87, 1.5], [0.87, -1.5], [-0.87, -1.5]]) g += `<polygon points="${poligono(hx + dx * r * 0.9, hy + dy * r * 0.9, r, 6, 30)}" fill="#f2b33d" stroke="${OL}" stroke-width="2.5"/>`;
    g += `<text x="${hx + 6}" y="${hy + 70}" font-size="13" font-family="Baloo 2" font-weight="800" fill="#f2b33d" text-anchor="middle">colmeia</text>`;
    if (this.fase.dados.canteiro) {
      const [L, Cc] = this.fase.dados.canteiro;
      for (let l = 1; l <= L; l++) g += `<text x="152" y="${100 + (l - 1) * 105 + 5}" font-size="12" font-family="Nunito" font-weight="800" fill="${C.aqua}" text-anchor="end">linha ${l}</text>`;
      for (let c = 1; c <= Cc; c++) g += `<text x="${210 + (c - 1) * 115}" y="28" font-size="12" font-family="Nunito" font-weight="800" fill="${C.aqua}" text-anchor="middle">coluna ${c}</text>`;
    }
    g += `<g class="flores"></g><g class="hud"></g><g class="abelha"></g><g class="balao"></g>`;
    this.svg.innerHTML = g;
    this.flores = this.svg.querySelector(".flores")!;
    this.abelha = this.svg.querySelector(".abelha")!;
    this.balao = this.svg.querySelector(".balao")!;
    this.hud = this.svg.querySelector(".hud")!;
    this.desenharFlores();
    this.desenharAbelha();
    this.xy = this.alvo("colmeia");
    this.posicionar();
    this.desenharHud();
  }
  private alvo(id: string): [number, number] {
    const [x, y] = this.pos.get(id)!;
    return id === "colmeia" ? [x + 4, y - 58] : [x, y - (this.fase.dados.canteiro ? 52 : 84)];
  }
  private desenharFlores() {
    const m = this.mundo, grade = !!this.fase.dados.canteiro;
    const ordem = this.fase.dados.ordem;
    let g = "";
    m.flores.forEach((f, id) => {
      const [x, y] = this.pos.get(id)!, rr = grade ? 15 : 17;
      const aberta = !ordem || (String(ordem[m.prox]) === id) || f.gotas === 0;
      const cor = grade ? ((Number(id.split(",")[0]) + Number(id.split(",")[1])) % 2 ? C.lavanda : C.coral) : Number(id) % 2 ? C.lavanda : C.coral;
      if (!grade) g += `<path d="M${x} ${y + rr} V${H - 40}" stroke="#2f8a2a" stroke-width="4"/>`;
      if (aberta) for (let k = 0; k < 6; k++) { const a = (k * 60 * Math.PI) / 180; g += `<polygon points="${poligono(x + Math.cos(a) * rr * 0.95, y + Math.sin(a) * rr * 0.95, rr * 0.58, 4, k * 60)}" fill="${cor}" stroke="${OL}" stroke-width="2" opacity="${f.gotas || !f.inicial ? 1 : 0.55}"/>`; }
      else g += `<polygon points="${x},${y - rr * 1.3} ${x - rr * 0.75},${y + rr * 0.4} ${x + rr * 0.75},${y + rr * 0.4}" fill="${cor}" stroke="${OL}" stroke-width="2" opacity=".7"/>`;
      g += `<polygon points="${poligono(x, y, rr * 0.48, 6)}" fill="${aberta ? "#f2b33d" : "#8a7a4a"}" stroke="${OL}" stroke-width="2"/>`;
      // gotas de néctar (até 5 aparecem; na fase 8 elas mostram quanto néctar tem)
      for (let k = 0; k < Math.min(5, f.gotas); k++) { const gx = x - 10 + (k % 3) * 10, gy = y - rr - 12 - Math.floor(k / 3) * 12; g += `<path d="M${gx} ${gy - 6} Q${gx + 5} ${gy} ${gx} ${gy + 4} Q${gx - 5} ${gy} ${gx} ${gy - 6}Z" fill="#f2b33d" stroke="${OL}" stroke-width="1.4"/>`; }
      if (!grade) g += `<circle cx="${x}" cy="${H - 22}" r="12" fill="rgba(246,243,250,.12)"/><text x="${x}" y="${H - 17}" font-size="13" font-family="Baloo 2" font-weight="800" fill="${C.luar}" text-anchor="middle">${id}</text>`;
    });
    this.flores.innerHTML = g;
  }
  private desenharHud() {
    const m = this.mundo;
    const t = this.fase.dados.somar ? `mel guardado: ${m.mel ?? "?"}` : `néctar: ${m.coletado}`;
    const y = this.fase.dados.canteiro ? H - 40 : 10;
    this.hud.innerHTML = `<rect x="${W - 168}" y="${y}" width="156" height="26" rx="13" fill="rgba(12,26,36,.85)"/><text x="${W - 90}" y="${y + 18}" font-size="13" font-family="Nunito" font-weight="800" fill="#f2b33d" text-anchor="middle">${t}</text>`;
  }
  private desenharAbelha() {
    this.abelha.innerHTML = `<g transform="translate(-36 -40) scale(.36)">${PERS.abelha(this.ex)}</g>`;
  }
  private posicionar() {
    const [x, y] = this.xy;
    const flutua = Math.sin(performance.now() / 260) * 2.5;
    this.abelha.setAttribute("transform", `translate(${x.toFixed(1)} ${(y + flutua).toFixed(1)})`);
  }

  // ---- chamados pelos comandos ----
  animarVoo(_de: string, para: string | null, node?: { from: number; to: number }, rotulo?: string) {
    if (!para) { this.bater(); return; }
    sons.passo();
    this.anim = { de: [...this.xy] as [number, number], para: this.alvo(para), t: 0, dur: 0.55 };
    this.mostrarBalao(node, rotulo);
  }
  /** Balãozinho com o contador: "i = 3" (lê o texto do argumento no código do aluno). */
  private mostrarBalao(node?: { from: number; to: number }, rotulo?: string) {
    if (!node || !rotulo) { this.balao.innerHTML = ""; return; }
    const txt = this.codigo.slice(node.from, node.to);
    const arg = txt.slice(txt.indexOf("(") + 1, txt.lastIndexOf(")")).trim();
    const literal = /^[-\d.,\s]+$/.test(arg);
    const s = literal || !arg ? `flor ${rotulo}` : `${arg.replace(/\s+/g, " ")} = ${rotulo}`;
    const w = Math.max(64, s.length * 8.4 + 20);
    this.balao.innerHTML = `<g class="balao-i"><rect x="${-w / 2}" y="-22" width="${w}" height="26" rx="13" fill="${C.aqua}" stroke="${OL}" stroke-width="2"/><text x="0" y="-4" font-size="14" font-family="Baloo 2" font-weight="800" fill="${C.pet}" text-anchor="middle">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></g>`;
  }
  animarColeta(ok: boolean) {
    if (!ok) { this.bater(); return; }
    sons.sensor(); setTimeout(() => sons.passo(), 80);
    this.desenharFlores(); this.desenharHud();
  }
  animarMel(ok: boolean) { this.desenharHud(); if (ok) sons.vitoria(1); else this.bater(); }
  piscarFlor(id: string) {
    const p = this.pos.get(id);
    if (!p) return;
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", String(p[0])); c.setAttribute("cy", String(p[1])); c.setAttribute("r", "30");
    c.setAttribute("fill", "none"); c.setAttribute("stroke", C.aqua); c.setAttribute("stroke-width", "3");
    this.flores.appendChild(c);
    setTimeout(() => c.remove(), 220);
  }
  private bater() { sons.boing(); this.reagir("tonto"); setTimeout(() => sons.tonto(), 250); setTimeout(() => this.reagir("normal"), 1400); }

  quadro(dt: number) {
    if (this.anim) {
      const a = this.anim;
      a.t = Math.min(1, a.t + dt / a.dur);
      const k = a.t < 0.5 ? 2 * a.t * a.t : 1 - (-2 * a.t + 2) ** 2 / 2;
      const arco = -Math.sin(a.t * Math.PI) * 36; // voa fazendo uma curvinha
      this.xy = [a.de[0] + (a.para[0] - a.de[0]) * k, a.de[1] + (a.para[1] - a.de[1]) * k + arco];
      if (a.t >= 1) this.anim = null;
    }
    this.posicionar();
    const [x, y] = this.xy;
    this.balao.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - 44).toFixed(1)})`);
  }
  reagir(ex: string) { if (ex !== this.ex) { this.ex = ex; this.desenharAbelha(); } }
  venceu() { return this.mundo.venceu(); }
  quaseLa() {
    const m = this.mundo;
    if (this.fase.dados.somar) return "A colmeia ainda está esperando o total de néctar.";
    const faltam = [...m.flores.values()].reduce((a, f) => a + f.gotas, 0);
    return faltam === 1 ? "Ainda falta 1 gota de néctar!" : `Ainda faltam ${faltam} gotas de néctar!`;
  }
  motivoFalha() { return this.mundo.falha; }
  destruir() { this.svg.remove(); }
}

export const ABELHA: JogoDef<MapaAbelha> = {
  id: "abelha", nome: "Abelha do para", curto: "Abelha", personagem: "abelha",
  fases: FASES_ABELHA,
  extensoes: (c, palco) => extensoesAbelha(c, palco),
  criarPalco: (el, fase) => new PalcoAbelha(el, fase),
};
