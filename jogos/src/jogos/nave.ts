// nave.ts — Jogo 2: Nave do MetalgabuTRON. A nave voa num plano cartesiano (x e y de -4 a 4)
// coletando peças e desviando de asteroides. Ensina coordenadas, variáveis, comparações e se/senão.
import type { Extension } from "../../../src/index.js";
import { C, OL, estrelaPts, poligono, fundoEstrelas } from "../arte/arte.js";
import type { Controle, FaseDef, JogoDef, Palco } from "../nucleo/tipos.js";
import { sons } from "../nucleo/sons.js";

type P = [number, number];
type Obstaculo = "asteroide" | "lixo";
export interface MapaNave {
  inicio: P | P[];                 // vários = o hangar é sorteado
  pecas?: P[];
  asteroides?: P[];
  lixo?: P[];
  boias?: P[];                     // onde dá para abastecer
  meta: "pecas" | "pecas_hangar" | "planeta";
  autoColeta?: boolean;            // fase 1: chegar na peça já coleta
  combustivel?: number;            // tanque (padrão: sem limite)
  sorteio?: "linha" | "campo";     // fases 6 e 8: obstáculos mudam a cada vez
}
type Fase = FaseDef<MapaNave>;
const N = 4; // o mapa vai de -N a N

// ------------------------------------------------------------
// Fases
// ------------------------------------------------------------
const INICIAL = "quando inicio faca\nfim";
export const FASES_NAVE: Fase[] = ([
  { numero: 1, titulo: "Primeira coordenada", objetivo: "Leve a nave até a peça em (3, 2).", blocos: ["--Movimento", "ir_para(0, 0)"], limite: 1,
    dicas: ["O bloco ir para leva a nave direto para um ponto (x, y).", "Conte quanto a peça está para a direita (x) e para cima (y) a partir do centro (0, 0)."],
    solucao: "quando inicio faca\n    ir_para(3, 2)\nfim", dados: { inicio: [-2, -1], pecas: [[3, 2]], meta: "pecas", autoColeta: true } },
  { numero: 2, titulo: "Quadrantes", objetivo: "Colete as duas peças.", blocos: ["--Movimento", "ir_para(0, 0)", "coletar()"], limite: 4,
    dicas: ["Depois de chegar em cada peça, use coletar.", "Uma das peças está do lado esquerdo do centro: o x dela é negativo."],
    solucao: "quando inicio faca\n    ir_para(3, 1)\n    coletar()\n    ir_para(-2, 3)\n    coletar()\nfim",
    dados: { inicio: [0, 0], pecas: [[3, 1], [-2, 3]], asteroides: [[1, -2], [-3, -1], [-1, -3]], meta: "pecas" } },
  { numero: 3, titulo: "Passo a passo no espaço", objetivo: "Colete as peças sem bater nos asteroides.", blocos: ["--Movimento", "mover_x(1)", "mover_y(1)", "coletar()"], limite: 6,
    dicas: ["Agora não dá para ir direto: mova em x e em y separadamente. Número negativo volta.", "Se for primeiro para a direita, a nave bate nos asteroides. E se subir primeiro?"],
    solucao: "quando inicio faca\n    mover_y(5)\n    coletar()\n    mover_x(5)\n    coletar()\nfim",
    dados: { inicio: [-3, -2], pecas: [[-3, 3], [2, 3]], asteroides: [[-1, -2], [0, -2], [1, -2], [2, -1], [2, 0], [0, 1], [1, 1], [-1, 0]], meta: "pecas" } },
  { numero: 4, titulo: "De volta ao hangar", objetivo: "Colete a peça e volte ao hangar. O hangar muda de lugar!", limite: 6,
    blocos: ["--Movimento", "ir_para(0, 0)", "coletar()", "--Variáveis", "local hx = x()", "local hy = y()", "?hx", "?hy", "--Sensores", "?x()", "?y()"],
    dicas: ["O hangar muda de lugar a cada vez. Guarde onde a nave começou antes de sair.", "Crie variáveis com x() e y() logo no início. No final, use essas variáveis no ir para."],
    solucao: "quando inicio faca\n    local hx = x()\n    local hy = y()\n    ir_para(0, 3)\n    coletar()\n    ir_para(hx, hy)\nfim",
    dados: { inicio: [[-3, -3], [3, -3], [-3, 1], [2, -2], [4, 0]], pecas: [[0, 3]], asteroides: [[-4, 4], [4, 4]], meta: "pecas_hangar" } },
  { numero: 5, titulo: "Peças em fila", objetivo: "Colete as 4 peças usando no máximo 5 blocos.", limite: 5,
    blocos: ["--Movimento", "ir_para(0, 0)", "mover_x(1)", "coletar()", "--Controle", "repita 4 vezes\nfim", "--Variáveis", "local px = -3", "px = px + 2", "?px"],
    dicas: ["As peças estão na mesma altura, a cada 2 casas.", "Uma variável pode guardar o x da próxima peça. Depois de coletar, aumente ela em 2."],
    solucao: "quando inicio faca\n    local px = -3\n    repita 4 vezes\n        ir_para(px, 2)\n        coletar()\n        px = px + 2\n    fim\nfim",
    dados: { inicio: [0, -2], pecas: [[-3, 2], [-1, 2], [1, 2], [3, 2]], meta: "pecas" } },
  { numero: 6, titulo: "Asteroide surpresa", objetivo: "Chegue ao planeta (x = 4). O asteroide muda de lugar a cada vez!", limite: 7,
    blocos: ["--Movimento", "mover_x(1)", "mover_y(1)", "--Controle", "repita 8 vezes\nfim", "se sensor() == \"asteroide\" entao\nfim", "--Sensores", "?sensor()"],
    dicas: ["O asteroide pode estar em qualquer lugar da linha. Use o sensor para olhar a casa à frente.", "Se o sensor disser \"asteroide\", suba uma casa antes de andar para a direita."],
    solucao: "quando inicio faca\n    repita 8 vezes\n        se sensor() == \"asteroide\" entao\n            mover_y(1)\n        fim\n        mover_x(1)\n    fim\nfim",
    dados: { inicio: [-4, 0], meta: "planeta", sorteio: "linha" } },
  { numero: 7, titulo: "Tanque pequeno", objetivo: "Chegue ao planeta. Abasteça nas boias só quando o combustível estiver abaixo de 2.", limite: 6,
    blocos: ["--Movimento", "mover_x(1)", "abastecer()", "--Controle", "enquanto x() < 4 faca\nfim", "se combustivel() < 2 entao\nsenao\nfim", "--Sensores", "?combustivel()", "?x()"],
    dicas: ["Abasteça só quando precisar: com combustível sobrando, o tanque derrama.", "O se/senão escolhe entre duas ações: com pouco combustível, uma; senão, a outra."],
    solucao: "quando inicio faca\n    enquanto x() < 4 faca\n        se combustivel() < 2 entao\n            abastecer()\n        senao\n            mover_x(1)\n        fim\n    fim\nfim",
    dados: { inicio: [-4, 0], boias: [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => [x, 0] as P), combustivel: 3, meta: "planeta" } },
  { numero: 8, titulo: "Campo de asteroides", objetivo: "Atravesse o campo até o planeta. Ele muda a cada vez!", limite: 10,
    blocos: ["--Movimento", "mover_x(1)", "mover_y(1)", "--Controle", "enquanto x() < 4 faca\nfim", "se sensor() == \"asteroide\" entao\nsenao\nfim", "--Operadores", "?sensor() == \"lixo\"", "?verdadeiro ou falso", "?verdadeiro e falso", "?nao verdadeiro", "--Sensores", "?sensor()", "?x()"],
    dicas: ["Agora tem dois tipos de obstáculo: asteroide e lixo espacial.", "O bloco ou junta duas condições: o resultado é verdade se qualquer uma delas for verdade."],
    solucao: "quando inicio faca\n    enquanto x() < 4 faca\n        se sensor() == \"asteroide\" ou sensor() == \"lixo\" entao\n            mover_y(1)\n        senao\n            mover_x(1)\n        fim\n    fim\nfim",
    dados: { inicio: [-4, -4], meta: "planeta", sorteio: "campo" } },
] as Fase[]).map((f) => ({ inicial: INICIAL, ...f }));

// ------------------------------------------------------------
// Sorteios (fases 6 e 8): o desvio "subir quando tem obstáculo à frente" sempre funciona
// ------------------------------------------------------------
function aleatorio(semente: number) {
  let s = semente >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export function sortearLinha(semente: number): { asteroides: P[] } {
  const r = aleatorio(semente);
  const a1 = -3 + Math.floor(r() * 5);                  // de -3 a 1
  const ast: P[] = [[a1, 0]];
  if (r() < 0.6 && a1 < 3) ast.push([a1 + 1 + Math.floor(r() * (3 - a1)), 1]); // um segundo na linha de cima
  // enfeites longe do caminho
  ast.push([-2, -3], [2, -2], [0, 3]);
  return { asteroides: ast.filter(([x, y], i) => i < 2 || !(y >= 0 && y <= 2)) };
}
export function sortearCampo(semente: number): { asteroides: P[]; lixo: P[] } {
  const r = aleatorio(semente);
  let x = -4, y = -4, subidas = 0;
  const caminho = new Set<string>([`${x},${y}`]);
  const bloqueios: P[] = [];
  while (x < N) {
    // sobe no máximo 6 vezes; antes de subir, o que está à frente vira obstáculo
    if (subidas < 6 && y < N && r() < 0.35 && !caminho.has(`${x + 1},${y}`)) { bloqueios.push([x + 1, y]); y++; subidas++; }
    else x++;
    caminho.add(`${x},${y}`);
  }
  const ast: P[] = [], lixo: P[] = [];
  const por = (p: P) => (r() < 0.5 ? ast : lixo).push(p);
  bloqueios.forEach(por);
  // enfeites fora do caminho
  for (let i = 0; i < 10; i++) {
    const p: P = [-4 + Math.floor(r() * 9), -4 + Math.floor(r() * 9)];
    if (!caminho.has(`${p[0]},${p[1]}`) && !bloqueios.some(([a, b]) => a === p[0] && b === p[1])) por(p);
  }
  return { asteroides: ast, lixo };
}

// ------------------------------------------------------------
// Mundo (sem desenho): é o que os testes usam
// ------------------------------------------------------------
export class MundoNave {
  x = 0; y = 0; hx = 0; hy = 0;
  comb = Infinity; combMax = Infinity;
  pecas: { x: number; y: number; ok: boolean }[] = [];
  obst = new Map<string, Obstaculo>();
  boias = new Set<string>();
  falha: string | null = null;
  rota: P[] = [];
  constructor(public mapa: MapaNave, semente = 1) { this.reiniciar(semente); }
  reiniciar(semente = 1) {
    const m = this.mapa;
    const ini = Array.isArray(m.inicio[0]) ? (m.inicio as P[])[semente % (m.inicio as P[]).length] : (m.inicio as P);
    [this.x, this.y] = ini; [this.hx, this.hy] = ini;
    this.comb = this.combMax = m.combustivel ?? Infinity;
    this.pecas = (m.pecas ?? []).map(([x, y]) => ({ x, y, ok: false }));
    this.obst.clear();
    let ast = m.asteroides ?? [], lixo = m.lixo ?? [];
    if (m.sorteio === "linha") ast = sortearLinha(semente).asteroides;
    if (m.sorteio === "campo") ({ asteroides: ast, lixo } = sortearCampo(semente));
    ast.forEach(([x, y]) => this.obst.set(`${x},${y}`, "asteroide"));
    lixo.forEach(([x, y]) => this.obst.set(`${x},${y}`, "lixo"));
    this.boias = new Set((m.boias ?? []).map(([x, y]) => `${x},${y}`));
    this.falha = null;
    this.rota = [[this.x, this.y]];
  }
  private entrar(nx: number, ny: number): boolean {
    if (Math.abs(nx) > N || Math.abs(ny) > N) { this.falha = "Bip! A nave saiu do mapa."; return false; }
    const o = this.obst.get(`${Math.round(nx)},${Math.round(ny)}`);
    if (o) { this.falha = o === "asteroide" ? "Pou! A nave bateu num asteroide." : "Crás! A nave bateu no lixo espacial."; return false; }
    return true;
  }
  private gastar(d: number): boolean {
    if (this.comb === Infinity) return true;
    if (this.comb < d - 1e-9) { this.comb = 0; this.falha = "Ih, acabou o combustível no meio do caminho."; return false; }
    this.comb -= d;
    return true;
  }
  /** Anda em linha reta casa por casa (mover_x / mover_y). */
  mover(dx: number, dy: number): boolean {
    const passos = Math.abs(dx + dy), sx = Math.sign(dx), sy = Math.sign(dy);
    for (let i = 0; i < passos; i++) {
      if (!this.gastar(1)) return false;
      if (!this.entrar(this.x + sx, this.y + sy)) return false;
      this.x += sx; this.y += sy;
      this.rota.push([this.x, this.y]);
    }
    if (this.mapa.autoColeta) this.coletar();
    return true;
  }
  /** Voa em linha reta até (tx, ty), checando os obstáculos no caminho. */
  irPara(tx: number, ty: number): boolean {
    if (!Number.isFinite(tx) || !Number.isFinite(ty)) { this.falha = "Bip? Essa coordenada não é um número."; return false; }
    tx = Math.round(tx); ty = Math.round(ty);
    const d = Math.hypot(tx - this.x, ty - this.y), n = Math.max(1, Math.ceil(d * 4));
    if (!this.gastar(Math.ceil(d))) return false;
    for (let i = 1; i <= n; i++) {
      const px = this.x + ((tx - this.x) * i) / n, py = this.y + ((ty - this.y) * i) / n;
      if (!this.entrar(px, py)) {
        // para no último ponto seguro antes da batida
        const k = (i - 1) / n;
        this.rota.push([this.x + (tx - this.x) * k, this.y + (ty - this.y) * k]);
        return false;
      }
    }
    this.x = tx; this.y = ty;
    this.rota.push([tx, ty]);
    if (this.mapa.autoColeta) this.coletar();
    return true;
  }
  coletar(): boolean {
    const p = this.pecas.find((q) => !q.ok && q.x === this.x && q.y === this.y);
    if (p) p.ok = true;
    return !!p;
  }
  abastecer(): boolean {
    if (!this.boias.has(`${this.x},${this.y}`)) { this.falha = "Não tem boia de combustível aqui."; return false; }
    if (this.comb >= 2) { this.falha = "Glub! O tanque ainda tinha combustível e derramou tudo."; return false; }
    this.comb = this.combMax;
    return true;
  }
  sensor(): string {
    const nx = this.x + 1;
    if (nx > N) return "borda";
    const o = this.obst.get(`${nx},${this.y}`);
    if (o) return o;
    if (this.pecas.some((p) => !p.ok && p.x === nx && p.y === this.y)) return "peca";
    return "vazio";
  }
  venceu(): boolean {
    const m = this.mapa;
    if (m.meta === "planeta") return this.x >= N && !this.falha;
    const todas = this.pecas.every((p) => p.ok);
    if (m.meta === "pecas_hangar") return todas && this.x === this.hx && this.y === this.hy;
    return todas;
  }
}

// ------------------------------------------------------------
// Comandos para o motor PSEUDO
// ------------------------------------------------------------
const num = (v: unknown) => (typeof v === "number" ? v : NaN);
export function extensoesNave(ctl: Controle, palco: () => Palco, mundoDe?: () => MundoNave): Extension[] {
  const m = () => (mundoDe ? mundoDe() : (palco() as PalcoNave).mundo);
  const p = () => palco() as PalcoNave;
  // depois de mudar o mundo, anima a rota nova; se falhou, anima a batida
  const animar = (ok: boolean, desde: number) => { p().animarRota?.(desde, ok); return ok ? Math.max(0.25, (m().rota.length - desde) * 0.2) : "falhou" as const; };
  const nx = { type: "number" as const, default: 0 };
  const mov: Extension = {
    id: "nave", names: { pt: "nave", en: "ship", es: "nave" }, color: "#4C97FF", categoria: "screen",
    functions: [
      { id: "go_to", names: { pt: "ir_para", en: "go_to", es: "ir_a" }, block: { pt: "ir para ({0}, {1})", en: "go to ({0}, {1})", es: "ir a ({0}, {1})" }, params: [nx, nx],
        run: (a, ctx) => ctl.comando(ctx.node, () => { const d = m().rota.length - 1; const ok = m().irPara(num(a[0]), num(a[1])); p().animarVoo?.(d, ok); return ok ? Math.max(0.35, Math.hypot(...(m().rota[m().rota.length - 1].map((v, i) => v - m().rota[d][i]) as P)) * 0.16) : "falhou"; }) },
      { id: "move_x", names: { pt: "mover_x", en: "move_x", es: "mover_x" }, block: { pt: "mover x em {0}", en: "move x by {0}", es: "mover x en {0}" }, params: [{ type: "number", default: 1 }],
        run: (a, ctx) => ctl.comando(ctx.node, () => { const d = m().rota.length - 1; return animar(m().mover(Math.round(num(a[0]) || 0), 0), d); }) },
      { id: "move_y", names: { pt: "mover_y", en: "move_y", es: "mover_y" }, block: { pt: "mover y em {0}", en: "move y by {0}", es: "mover y en {0}" }, params: [{ type: "number", default: 1 }],
        run: (a, ctx) => ctl.comando(ctx.node, () => { const d = m().rota.length - 1; return animar(m().mover(0, Math.round(num(a[0]) || 0)), d); }) },
      { id: "collect", names: { pt: "coletar", en: "collect", es: "recoger" }, block: { pt: "coletar peça", en: "collect part", es: "recoger pieza" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { const ok = m().coletar(); p().animarColeta?.(ok); return 0.35; }) },
      { id: "refuel", names: { pt: "abastecer", en: "refuel", es: "repostar" }, block: { pt: "abastecer", en: "refuel", es: "repostar" },
        run: (_a, ctx) => ctl.comando(ctx.node, () => { const ok = m().abastecer(); p().animarAbastecer?.(ok); return ok ? 0.45 : "falhou"; }) },
    ],
  };
  const sen: Extension = {
    id: "nave_sensores", names: { pt: "sensores", en: "sensors", es: "sensores" }, color: "#5CB1D6", categoria: "sensing",
    functions: [
      { id: "x", names: { pt: "x", en: "x", es: "x" }, block: { pt: "x da nave", en: "ship x", es: "x de la nave" }, returns: "number", run: (_a, ctx) => ctl.sensor(ctx.node, m().x) },
      { id: "y", names: { pt: "y", en: "y", es: "y" }, block: { pt: "y da nave", en: "ship y", es: "y de la nave" }, returns: "number", run: (_a, ctx) => ctl.sensor(ctx.node, m().y) },
      { id: "fuel", names: { pt: "combustivel", en: "fuel", es: "combustible" }, block: { pt: "combustível", en: "fuel", es: "combustible" }, returns: "number",
        run: (_a, ctx) => ctl.sensor(ctx.node, m().comb === Infinity ? 99 : m().comb) },
      { id: "sensor", names: { pt: "sensor", en: "sensor", es: "sensor" }, block: { pt: "sensor à frente", en: "sensor ahead", es: "sensor adelante" }, returns: "string",
        run: (_a, ctx) => { p().piscarSensor?.(); return ctl.sensor(ctx.node, m().sensor()); } },
    ],
  };
  return [mov, sen];
}

// ------------------------------------------------------------
// Palco: plano cartesiano em SVG
// ------------------------------------------------------------
const NS = "http://www.w3.org/2000/svg";
const CEL = 56, MARG = 30;
export class PalcoNave implements Palco {
  mundo: MundoNave;
  svg: SVGSVGElement;
  private nave!: SVGGElement;
  private camada!: SVGGElement;
  private dica!: SVGGElement;
  private pos: P = [0, 0];
  private ang = 0;
  private anim: { pts: P[]; t: number; dur: number; batida: boolean } | null = null;
  private tremer = 0;
  private semente = 1;

  constructor(private el: HTMLElement, private fase: Fase) {
    this.mundo = new MundoNave(fase.dados);
    this.svg = document.createElementNS(NS, "svg");
    this.svg.classList.add("palco-svg");
    this.svg.addEventListener("click", (e) => this.mostrarCoordenada(e));
    el.appendChild(this.svg);
    this.desenhar();
  }
  private X = (x: number) => MARG + (x + N) * CEL + CEL / 2;
  private Y = (y: number) => MARG + (N - y) * CEL + CEL / 2;

  reiniciar(semente = Date.now()) {
    this.semente = semente;
    this.mundo.reiniciar(semente);
    this.anim = null;
    this.desenhar();
  }

  private desenhar() {
    const m = this.mundo, W = MARG * 2 + CEL * (2 * N + 1);
    this.svg.setAttribute("viewBox", `0 0 ${W} ${W}`);
    let g = `<rect width="${W}" height="${W}" rx="16" fill="#0f2230"/>` + fundoEstrelas(W, W, 26, 11);
    for (let i = -N; i <= N; i++) {
      g += `<path d="M${this.X(i)} ${this.Y(N) - CEL / 2} V${this.Y(-N) + CEL / 2} M${this.X(-N) - CEL / 2} ${this.Y(i)} H${this.X(N) + CEL / 2}" stroke="rgba(246,243,250,.07)"/>`;
      if (i) g += `<text x="${this.X(i)}" y="${this.Y(0) + 18}" font-size="12" font-family="Nunito" font-weight="700" fill="${C.aqua}" text-anchor="middle" opacity=".85">${i}</text><text x="${this.X(0) - 8}" y="${this.Y(i) + 4}" font-size="12" font-family="Nunito" font-weight="700" fill="${C.aqua}" text-anchor="end" opacity=".85">${i}</text>`;
    }
    g += `<path d="M${this.X(-N) - CEL / 2} ${this.Y(0)} H${this.X(N) + CEL / 2} M${this.X(0)} ${this.Y(-N) + CEL / 2} V${this.Y(N) - CEL / 2}" stroke="${C.aqua}" stroke-width="2" opacity=".8"/>`;
    g += `<text x="${this.X(N) + CEL / 2 - 4}" y="${this.Y(0) - 8}" font-size="14" font-family="Nunito" font-weight="800" fill="${C.aqua}" text-anchor="end">x</text><text x="${this.X(0) + 8}" y="${this.Y(N) - CEL / 2 + 14}" font-size="14" font-family="Nunito" font-weight="800" fill="${C.aqua}">y</text>`;
    // planeta de chegada (coluna x = 4)
    if (this.fase.dados.meta === "planeta") {
      g += `<rect x="${this.X(N) - CEL / 2}" y="${this.Y(N) - CEL / 2}" width="${CEL}" height="${CEL * (2 * N + 1)}" fill="${C.violeta}" opacity=".16"/><path d="M${this.X(N) - CEL / 2} ${this.Y(N) - CEL / 2} V${this.Y(-N) + CEL / 2}" stroke="${C.lavanda}" stroke-width="2" stroke-dasharray="6 6"/>`;
      g += `<circle cx="${W + 44}" cy="${W / 2}" r="${CEL * 1.3}" fill="${C.violeta}" stroke="${OL}" stroke-width="4"/><circle cx="${W + 2}" cy="${W / 2 - 34}" r="9" fill="${C.lavanda}" opacity=".5"/>`;
    }
    // hangar (fase 4)
    if (this.fase.dados.meta === "pecas_hangar") g += `<rect x="${this.X(m.hx) - 24}" y="${this.Y(m.hy) - 24}" width="48" height="48" rx="10" fill="none" stroke="${C.lima}" stroke-width="3" stroke-dasharray="7 5"/><text x="${this.X(m.hx)}" y="${this.Y(m.hy) + 38}" font-size="11" font-family="Nunito" font-weight="800" fill="${C.lima}" text-anchor="middle">HANGAR</text>`;
    // boias de combustível
    m.boias.forEach((k) => { const [x, y] = k.split(",").map(Number); g += `<polygon points="${poligono(this.X(x), this.Y(y) + 16, 7, 4)}" fill="${C.aqua}" stroke="${OL}" stroke-width="2"/>`; });
    // obstáculos
    m.obst.forEach((tipo, k) => {
      const [x, y] = k.split(",").map(Number), cx = this.X(x), cy = this.Y(y);
      g += tipo === "asteroide"
        ? `<polygon points="${poligono(cx, cy, CEL * 0.38, 7, x * 23 + y * 7)}" fill="#4b3d6b" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${poligono(cx - 5, cy - 4, CEL * 0.12, 5, 10)}" fill="#3a2f56"/>`
        : `<g transform="rotate(${(x * 37 + y * 11) % 60 - 30} ${cx} ${cy})"><rect x="${cx - 16}" y="${cy - 6}" width="32" height="12" rx="2" fill="#8a93a5" stroke="${OL}" stroke-width="2.4"/><rect x="${cx - 6}" y="${cy - 14}" width="12" height="28" fill="#5f6779" stroke="${OL}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.coral}"/></g>`;
    });
    g += `<g class="pecas"></g><path class="rastro" fill="none" stroke="${C.coral}" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round" opacity=".8"/><g class="nave"></g><g class="hud"></g><g class="dica-coord"></g>`;
    this.svg.innerHTML = g;
    this.camada = this.svg.querySelector(".pecas")!;
    this.nave = this.svg.querySelector(".nave")!;
    this.dica = this.svg.querySelector(".dica-coord")!;
    this.desenharPecas();
    this.nave.innerHTML = this.naveSVG();
    this.pos = [m.x, m.y];
    this.ang = 0;
    this.posicionar();
    this.desenharHud();
  }
  private naveSVG() {
    const s = CEL * 0.42;
    return `<g class="corpo-nave"><polygon points="${-s},${-s * 0.72} ${s * 1.15},0 ${-s},${s * 0.72}" fill="#23315e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
<rect x="${-s * 0.62}" y="${-s * 0.32}" width="${s * 0.9}" height="${s * 0.64}" rx="4" fill="#0e3b23"/><rect x="${-s * 0.48}" y="${-s * 0.16}" width="5" height="6" fill="${C.lima}"/><rect x="${-s * 0.12}" y="${-s * 0.16}" width="5" height="6" fill="${C.lima}"/>
<polygon class="fogo" points="${-s},${-s * 0.36} ${-s * 1.55},0 ${-s},${s * 0.36}" fill="${C.coral}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/></g>
<g class="rotulo"><rect x="-30" y="${-CEL * 0.86}" width="60" height="22" rx="11" fill="${C.aqua}"/><text x="0" y="${-CEL * 0.86 + 16}" font-size="13" font-family="Baloo 2" font-weight="800" fill="${C.pet}" text-anchor="middle"></text></g>`;
  }
  private desenharPecas() {
    this.camada.innerHTML = this.mundo.pecas.filter((p) => !p.ok).map((p) => `<polygon points="${estrelaPts(this.X(p.x), this.Y(p.y), CEL * 0.3, CEL * 0.22, 8, 0)}" fill="${C.luar}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${this.X(p.x)}" cy="${this.Y(p.y)}" r="${CEL * 0.09}" fill="${C.pet}"/>`).join("");
  }
  private desenharHud() {
    const hud = this.svg.querySelector(".hud")!;
    const m = this.mundo;
    let s = "";
    if (m.pecas.length) s += `<rect x="12" y="10" width="104" height="26" rx="13" fill="rgba(12,26,36,.85)"/><text x="64" y="28" font-size="13" font-family="Nunito" font-weight="800" fill="${C.luar}" text-anchor="middle">peças ${m.pecas.filter((p) => p.ok).length}/${m.pecas.length}</text>`;
    if (m.combMax !== Infinity) {
      s += `<rect x="126" y="10" width="150" height="26" rx="13" fill="rgba(12,26,36,.85)"/><text x="138" y="28" font-size="13" font-family="Nunito" font-weight="800" fill="${C.luar}">combustível</text>`;
      for (let i = 0; i < m.combMax; i++) s += `<rect x="${226 + i * 15}" y="16" width="11" height="14" rx="3" fill="${i < m.comb ? (m.comb < 2 ? C.coral : C.lima) : "rgba(246,243,250,.15)"}"/>`;
    }
    hud.innerHTML = s;
  }
  private posicionar() {
    const [x, y] = this.pos;
    const tr = Math.sin(this.tremer * 40) * this.tremer * 6;
    this.nave.setAttribute("transform", `translate(${(this.X(x) + tr).toFixed(1)} ${this.Y(y).toFixed(1)})`);
    this.nave.querySelector(".corpo-nave")!.setAttribute("transform", `rotate(${(this.ang + this.tremer * 360).toFixed(1)})`);
    const fmt = (v: number) => String(Math.round(v)).replace("-", "−");
    this.nave.querySelector(".rotulo text")!.textContent = `(${fmt(x)}, ${fmt(y)})`;
  }

  // chamados pelos comandos
  animarVoo(desde: number, ok: boolean) { this.animarRota(desde, ok, true); }
  animarRota(desde: number, ok: boolean, direto = false) {
    const pts = this.mundo.rota.slice(desde);
    if (pts.length < 2) { if (!ok) this.bater(); return; }
    sons.passo();
    const dist = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    this.anim = { pts, t: 0, dur: Math.max(0.25, dist * (direto ? 0.16 : 0.2)), batida: !ok };
    const r = this.svg.querySelector(".rastro")!;
    r.setAttribute("d", this.mundo.rota.map(([x, y], i) => `${i ? "L" : "M"}${this.X(x)} ${this.Y(y)}`).join(" "));
    if (!ok && pts.length < 2) this.bater();
  }
  animarColeta(ok: boolean) {
    if (ok) { sons.vitoria(0); this.desenharPecas(); this.desenharHud(); } else sons.sensor();
  }
  animarAbastecer(ok: boolean) { if (ok) { sons.dica(); this.desenharHud(); } else this.bater(); }
  piscarSensor() {
    const [x, y] = [this.mundo.x, this.mundo.y];
    const f = document.createElementNS(NS, "rect");
    f.setAttribute("x", String(this.X(x + 1) - CEL / 2 + 3)); f.setAttribute("y", String(this.Y(y) - CEL / 2 + 3));
    f.setAttribute("width", String(CEL - 6)); f.setAttribute("height", String(CEL - 6)); f.setAttribute("rx", "8");
    f.setAttribute("fill", "none"); f.setAttribute("stroke", C.aqua); f.setAttribute("stroke-width", "3");
    this.dica.appendChild(f);
    setTimeout(() => f.remove(), 260);
  }
  private bater() { sons.boing(); this.tremer = 1; setTimeout(() => sons.tonto(), 250); }

  quadro(dt: number) {
    if (this.anim) {
      const a = this.anim;
      a.t = Math.min(1, a.t + dt / a.dur);
      // posição ao longo da polilinha
      const segs = a.pts.slice(1).map((p, i) => Math.hypot(p[0] - a.pts[i][0], p[1] - a.pts[i][1]));
      const total = segs.reduce((s, v) => s + v, 0) || 1;
      let alvo = a.t * total, i = 0;
      while (i < segs.length - 1 && alvo > segs[i]) { alvo -= segs[i]; i++; }
      const k = segs[i] ? alvo / segs[i] : 1, [x0, y0] = a.pts[i], [x1, y1] = a.pts[i + 1];
      this.pos = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
      if (x1 !== x0 || y1 !== y0) this.ang = (Math.atan2(-(y1 - y0), x1 - x0) * 180) / Math.PI;
      if (a.t >= 1) {
        this.anim = null;
        this.desenharHud();
        if (a.batida) this.bater();
      }
    }
    if (this.tremer > 0) this.tremer = Math.max(0, this.tremer - dt * 1.6);
    this.posicionar();
  }

  private mostrarCoordenada(e: MouseEvent) {
    const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(this.svg.getScreenCTM()!.inverse());
    const x = Math.round((p.x - MARG - CEL / 2) / CEL) - N, y = N - Math.round((p.y - MARG - CEL / 2) / CEL);
    if (Math.abs(x) > N || Math.abs(y) > N) return;
    this.dica.innerHTML = `<rect x="${this.X(x) - 30}" y="${this.Y(y) - 11}" width="60" height="22" rx="11" fill="${C.luar}" stroke="${OL}" stroke-width="2"/><text x="${this.X(x)}" y="${this.Y(y) + 5}" font-size="13" font-family="Baloo 2" font-weight="800" fill="${C.tinta}" text-anchor="middle">(${x}, ${y})</text>`;
    clearTimeout((this as any)._t);
    (this as any)._t = setTimeout(() => (this.dica.innerHTML = ""), 1600);
  }

  reagir(ex: string) { if (ex === "comemorando") this.tremer = 0; }
  venceu() { return this.mundo.venceu(); }
  quaseLa() {
    const m = this.mundo;
    if (m.mapa.meta === "planeta") return "A nave parou antes do planeta. Falta pouco!";
    const faltam = m.pecas.filter((p) => !p.ok).length;
    if (faltam) return `Bip. Ainda ${faltam === 1 ? "falta 1 peça" : `faltam ${faltam} peças`}. Lembre de coletar!`;
    return "Peças coletadas! Agora volte ao hangar.";
  }
  motivoFalha() { return this.mundo.falha; }
  destruir() { this.svg.remove(); }
}

export const NAVE: JogoDef<MapaNave> = {
  id: "nave", nome: "Nave do MetalgabuTRON", curto: "Nave", personagem: "metalgabutron",
  fases: FASES_NAVE,
  extensoes: (c, palco) => extensoesNave(c, palco),
  criarPalco: (el, fase) => new PalcoNave(el, fase),
};
