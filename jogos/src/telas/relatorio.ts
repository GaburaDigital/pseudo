// relatorio.ts — relatório em PDF (opção B aprovada: fundo claro). Feito todo no aparelho, sem
// internet: cada página é desenhada num canvas (A4 a 150 dpi) e vira uma imagem JPEG dentro de
// um PDF montado à mão (o formato PDF aceita JPEG direto, sem biblioteca).
// Página 1: capa com nome e turma (opcionais), números gerais, tabela dos jogos, selos e o
// desenho livre do Gojo. Depois, uma página por jogo: as 8 fases e o código da última fase.
import { MARCA, PERS } from "../arte/arte.js";
import { progresso, fasesConcluidas, estrelasDoJogo, jogoCompleto, type ResultadoFase } from "../nucleo/estado.js";

export interface JogoRelatorio { id: string; nome: string; personagem: string; fases: number }

const W = 1240, H = 1754, K = W / 595; // desenho pensado em pontos A4 (595 × 842) e ampliado
const COR = { fundo: "#ffffff", txt: "#1d1433", sub: "#5a5170", dest: "#2f8a2a", caixa: "#f1eef7", linha: "#e4dfee", estrela: "#f2b33d", coral: "#ff7a6b", codigo: "#0f2230", codigoTxt: "#e8f1f5" };
const FONTE = { titulo: "'Baloo 2', sans-serif", texto: "Nunito, sans-serif", mono: "ui-monospace, 'DejaVu Sans Mono', Menlo, Consolas, monospace" };

const tempoTxt = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
const hoje = () => new Date().toLocaleDateString("pt-BR");

function imagem(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
}
const svgParaSrc = (svg: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
const retrato = (p: string, ex = "feliz") => svgParaSrc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${(PERS as any)[p](ex)}</svg>`);

/** Lápis de desenho: tudo em pontos A4 (o canvas está ampliado por K). */
class Pagina {
  c = document.createElement("canvas");
  g: CanvasRenderingContext2D;
  constructor() {
    this.c.width = W; this.c.height = H;
    this.g = this.c.getContext("2d")!;
    this.g.scale(K, K);
    this.g.fillStyle = COR.fundo; this.g.fillRect(0, 0, 595, 842);
  }
  texto(s: string, x: number, y: number, o: { s?: number; f?: string; w?: number; c?: string; a?: CanvasTextAlign; max?: number } = {}) {
    const g = this.g;
    g.font = `${o.w ?? 600} ${o.s ?? 12}px ${o.f ?? FONTE.texto}`;
    g.fillStyle = o.c ?? COR.txt; g.textAlign = o.a ?? "left"; g.textBaseline = "alphabetic";
    let t = s;
    if (o.max) while (t.length > 1 && g.measureText(t).width > o.max) t = t.slice(0, -2) + "…";
    g.fillText(t, x, y);
  }
  caixa(x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 1.5) {
    const g = this.g;
    g.beginPath(); g.roundRect(x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  linha(x1: number, y1: number, x2: number, y2: number, c = COR.linha) { const g = this.g; g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  estrela(x: number, y: number, r: number, cheia: boolean) {
    const g = this.g; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = ((-90 + k * 36) * Math.PI) / 180, rr = k % 2 ? r * 0.45 : r; k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath();
    if (cheia) { g.fillStyle = COR.estrela; g.fill(); }
    g.strokeStyle = cheia ? "#b8831f" : "#c9c2d8"; g.lineWidth = 1.2; g.stroke();
  }
  hexagono(x: number, y: number, r: number, fill: string, stroke: string) {
    const g = this.g; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = ((k * 60 - 90) * Math.PI) / 180; k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = stroke; g.lineWidth = 2; g.stroke();
  }
  async img(src: string, x: number, y: number, w: number, h: number, opacidade = 1) {
    const i = await imagem(src);
    this.g.globalAlpha = opacidade; this.g.drawImage(i, x, y, w, h); this.g.globalAlpha = 1;
  }
  rodape(n: number, total: number) {
    this.texto("Gerado neste aparelho · gaburadigital.github.io/pseudo", 36, 818, { s: 9, c: COR.sub });
    this.texto(`${n} / ${total}`, 559, 818, { s: 9, c: COR.sub, a: "right" });
  }
  jpeg(): Uint8Array {
    const b64 = this.c.toDataURL("image/jpeg", 0.9).split(",")[1];
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
}

/** Último programa concluído do jogo: [número da fase, código]. */
function ultimoCodigo(jogo: JogoRelatorio): [number, string] | null {
  const fases = progresso(jogo.id).fases;
  for (let n = jogo.fases; n >= 1; n--) { const r = fases[n]; if (r?.estrelas && r.codigo) return [n, r.codigo]; }
  return null;
}

export async function gerarRelatorio(jogos: JogoRelatorio[], titulos: Record<string, string[]>, nome: string, turma: string): Promise<Blob> {
  await document.fonts?.ready;
  const paginas: Pagina[] = [];
  const total = 1 + jogos.length;

  // ---------- capa ----------
  const p = new Pagina();
  paginas.push(p);
  await p.img(MARCA.logoClaro, 36, 30, 96, 96);
  p.texto("Relatório", 146, 72, { s: 18, f: FONTE.titulo, w: 700, c: COR.sub });
  p.texto("PSEUDO games", 146, 106, { s: 34, f: FONTE.titulo, w: 800 });
  p.caixa(36, 146, 523, 96, 16, COR.caixa);
  [["Nome", nome || "—"], ["Turma", turma || "—"], ["Data", hoje()]].forEach(([k, v], i) => {
    p.texto(k, 56 + i * 174, 182, { s: 11, w: 800, c: COR.sub });
    p.texto(v, 56 + i * 174, 212, { s: 17, f: FONTE.titulo, w: 700, max: 160 });
  });
  const somaEst = jogos.reduce((a, j) => a + estrelasDoJogo(j.id), 0);
  const somaFases = jogos.reduce((a, j) => a + fasesConcluidas(j.id), 0);
  const somaTempo = jogos.reduce((a, j) => a + Object.values(progresso(j.id).fases).reduce((b, f) => b + (f.tempo || 0), 0), 0);
  const totFases = jogos.reduce((a, j) => a + j.fases, 0);
  [[String(somaEst), `estrelas de ${totFases * 3}`], [String(somaFases), `fases de ${totFases}`], [tempoTxt(somaTempo), "jogando"]].forEach(([v, n], i) => {
    const x = 36 + i * 178;
    p.caixa(x, 262, 167, 96, 16, undefined, COR.dest, 2);
    p.texto(v, x + 18, 312, { s: v.length > 7 ? 24 : 32, f: FONTE.titulo, w: 800, c: COR.dest });
    p.texto(n, x + 18, 338, { s: 12, c: COR.sub });
  });
  p.texto("Jogos", 36, 398, { s: 18, f: FONTE.titulo, w: 800 });
  const colunas = [36, 280, 352, 440];
  ["Jogo", "Fases", "Estrelas", "Modo"].forEach((c, k) => p.texto(c, colunas[k], 428, { s: 11, w: 800, c: COR.sub }));
  jogos.forEach((j, i) => {
    const y = 456 + i * 30, fs = Object.values(progresso(j.id).fases).filter((f) => f.estrelas);
    const codigo = fs.filter((f) => f.modo === "codigo").length, blocos = fs.length - codigo;
    const modo = !fs.length ? "—" : codigo && blocos ? "blocos e código" : codigo ? "código" : "blocos";
    p.linha(36, y - 20, 559, y - 20);
    p.texto(j.nome, colunas[0], y, { s: 13, max: 236 });
    p.texto(`${fasesConcluidas(j.id)}/${j.fases}`, colunas[1], y, { s: 13, c: COR.sub });
    p.texto(`${estrelasDoJogo(j.id)}/${j.fases * 3}`, colunas[2], y, { s: 13, c: COR.sub });
    p.texto(modo, colunas[3], y, { s: 13, c: COR.sub });
  });
  // selos: um por jogo completo (o personagem dentro do hexágono)
  p.texto("Selos", 36, 666, { s: 18, f: FONTE.titulo, w: 800 });
  for (let i = 0; i < jogos.length; i++) {
    const j = jogos[i], ok = jogoCompleto(j.id, j.fases), x = 64 + i * 58, y = 712;
    p.hexagono(x, y, 25, ok ? "#e6f4e2" : "#f3f1f7", ok ? COR.dest : "#d6d0e2");
    await p.img(retrato(j.personagem, ok ? "feliz" : "normal"), x - 20, y - 20, 40, 40, ok ? 1 : 0.3);
  }
  p.texto("Um selo para cada jogo completo.", 36, 760, { s: 10, c: COR.sub });
  // desenho livre do Gojo (Novelo, fase 8)
  p.caixa(420, 640, 139, 139, 14, COR.caixa);
  const desenho = (progresso("novelo").fases[8] as ResultadoFase | undefined)?.desenho;
  if (desenho) await p.img(svgParaSrc(desenho), 426, 646, 127, 127);
  else { p.texto("Termine a fase 8", 489.5, 704, { s: 10, c: COR.sub, a: "center" }); p.texto("do Novelo para o", 489.5, 718, { s: 10, c: COR.sub, a: "center" }); p.texto("desenho aparecer aqui", 489.5, 732, { s: 10, c: COR.sub, a: "center" }); }
  p.texto("desenho livre do Gojo", 489.5, 796, { s: 11, c: COR.sub, a: "center" });

  // ---------- uma página por jogo ----------
  for (let i = 0; i < jogos.length; i++) {
    const q = new Pagina(), j = jogos[i], y0 = 30;
    paginas.push(q);
    const fases = progresso(j.id).fases;
    await q.img(retrato(j.personagem), 36, y0, 52, 52);
    q.texto(j.nome, 98, y0 + 26, { s: 20, f: FONTE.titulo, w: 800 });
    q.texto(`${fasesConcluidas(j.id)} de ${j.fases} fases · ${estrelasDoJogo(j.id)} de ${j.fases * 3} estrelas`, 98, y0 + 46, { s: 11, c: COR.sub });
    const col = [36, 228, 300, 360, 412];
    ["Fase", "Estrelas", "Tempo", "Dicas", "Modo"].forEach((c, k) => q.texto(c, col[k], y0 + 80, { s: 10, w: 800, c: COR.sub }));
    for (let n = 1; n <= j.fases; n++) {
      const r = fases[n], y = y0 + 100 + (n - 1) * 19;
      q.linha(36, y - 13, 559, y - 13);
      q.texto(`${n}. ${titulos[j.id]?.[n - 1] ?? ""}`, col[0], y, { s: 10.5, max: 186 });
      for (let e = 0; e < 3; e++) q.estrela(col[1] + 6 + e * 15, y - 4, 6, e < (r?.estrelas ?? 0));
      q.texto(r?.estrelas ? tempoTxt(r.tempo) : "—", col[2], y, { s: 10, c: COR.sub });
      q.texto(r?.estrelas ? String(r.dicas ?? 0) : "—", col[3], y, { s: 10, c: COR.sub });
      q.texto(r?.estrelas ? (r.modo === "codigo" ? "código" : "blocos") : "—", col[4], y, { s: 10, c: COR.sub });
    }
    // código da última fase concluída
    const uc = ultimoCodigo(j);
    const cy = y0 + 100 + j.fases * 19 + 6;
    q.texto(uc ? `Código da fase ${uc[0]}` : "Código", 36, cy + 4, { s: 12, f: FONTE.titulo, w: 800 });
    const altura = 800 - (cy + 12);
    q.caixa(36, cy + 12, 523, altura, 10, COR.codigo);
    if (!uc) q.texto("Ainda sem fase concluída neste jogo.", 50, cy + 34, { s: 10.5, c: "#9fb3c0" });
    else {
      const linhasMax = Math.floor((altura - 16) / 12.5);
      const linhas = uc[1].replace(/\t/g, "    ").split("\n");
      const mostrar = linhas.length > linhasMax ? [...linhas.slice(0, linhasMax - 1), `… (mais ${linhas.length - linhasMax + 1} linhas)`] : linhas;
      mostrar.forEach((l, k) => q.texto(l, 48, cy + 30 + k * 12.5, { s: 9.5, f: FONTE.mono, w: 400, c: COR.codigoTxt, max: 500 }));
    }
  }
  paginas.forEach((pg, k) => pg.rodape(k + 1, total));
  return montarPdf(paginas.map((pg) => pg.jpeg()));
}

/** PDF mínimo: uma imagem JPEG ocupando cada página A4. */
export function montarPdf(jpegs: Uint8Array[], larguraPx = W, alturaPx = H): Blob {
  const partes: (string | Uint8Array)[] = [];
  const offsets: number[] = [];
  let tam = 0;
  const add = (p: string | Uint8Array) => { partes.push(p); tam += typeof p === "string" ? new TextEncoder().encode(p).length : p.length; };
  const obj = (n: number, corpo: (string | Uint8Array)[]) => { offsets[n] = tam; add(`${n} 0 obj\n`); corpo.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = jpegs.length;
  // 1 = catálogo, 2 = páginas; para cada página i: página (3+3i), conteúdo (4+3i), imagem (5+3i)
  obj(1, ["<< /Type /Catalog /Pages 2 0 R >>"]);
  obj(2, [`<< /Type /Pages /Count ${n} /Kids [${jpegs.map((_, i) => `${3 + 3 * i} 0 R`).join(" ")}] >>`]);
  jpegs.forEach((jpg, i) => {
    const pg = 3 + 3 * i, ct = pg + 1, im = pg + 2;
    obj(pg, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`]);
    const conteudo = `q 595.28 0 0 841.89 0 0 cm /Im${i} Do Q`;
    obj(ct, [`<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`]);
    obj(im, [`<< /Type /XObject /Subtype /Image /Width ${larguraPx} /Height ${alturaPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, "\nendstream"]);
  });
  const xref = tam, total = 3 + 3 * n;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let k = 1; k < total; k++) x += `${String(offsets[k]).padStart(10, "0")} 00000 n \n`;
  add(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes as BlobPart[], { type: "application/pdf" });
}
