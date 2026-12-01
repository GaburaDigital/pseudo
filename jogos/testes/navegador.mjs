// Teste no navegador: primeira visita, estação, e as 8 fases do Labirinto vencidas
// (algumas pelos blocos, outras pelo código), em tamanho de celular e de PC.
import { chromium } from "playwright";
import { createRequire } from "node:module";
const L = createRequire(import.meta.url)("../../node_modules/.jogos-logica.cjs");
const URL = "file://" + process.cwd() + "/dist/jogos.html";
const pasta = process.argv[2] || "/tmp/jg";
const b = await chromium.launch();
const erros = [];
async function pagina(w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", (e) => erros.push(`${w}x${h}: ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error") erros.push(`${w}x${h} console: ${m.text()}`); });
  return p;
}
// 1) primeira visita no celular
const cel = await pagina(390, 844);
await cel.goto(URL);
await cel.waitForTimeout(600);
await cel.screenshot({ path: `${pasta}/01-abertura.png` });
await cel.waitForTimeout(4200);
await cel.screenshot({ path: `${pasta}/02-abertura-robo.png` });
await cel.click("text=Começar");
await cel.click("text=Companheira");
await cel.waitForTimeout(500);
await cel.screenshot({ path: `${pasta}/03-estacao-cel.png` });
await cel.click(".modulo.livre");
await cel.waitForTimeout(1500);
await cel.screenshot({ path: `${pasta}/04-fase1-cel.png` });
// velocidade máxima para o teste andar rápido
await cel.evaluate(() => { const e = JSON.parse(localStorage.getItem("pseudo-jogos-v1")); e.opcoes.velocidade = 3; localStorage.setItem("pseudo-jogos-v1", JSON.stringify(e)); });
await cel.reload(); await cel.waitForTimeout(1200);

async function vencer(p, n, modo, jogo = "labirinto", fases = L.FASES) {
  await p.evaluate(([n, jogo]) => (location.hash = `#/${jogo}/${n}`), [n, jogo]);
  await p.waitForTimeout(900);
  const sol = fases[n - 1].solucao;
  if (modo === "codigo") {
    await p.click(".segmento button:has-text('Código')");
    await p.evaluate((c) => window.__pseudoJogos.tela().codigo.setValue(c), sol);
  } else {
    await p.evaluate((c) => window.__pseudoJogos.tela().blocos.setCode(c), sol);
  }
  await p.waitForTimeout(500);
  await p.click(".bt-rodar");
  await p.waitForSelector(".vitoria", { timeout: 60000 });
  const txt = await p.textContent(".vitoria");
  return txt;
}
const resultados = [];
for (let n = 1; n <= 8; n++) {
  const modo = n % 2 ? "blocos" : "codigo";
  try { const t = await vencer(cel, n, modo); resultados.push(`fase ${n} (${modo}): ${t.replace(/\s+/g, " ").slice(0, 60)}`); }
  catch (e) { resultados.push(`fase ${n} (${modo}): FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-fase${n}.png` }); }
  if (n === 6) await cel.screenshot({ path: `${pasta}/05-vitoria-cel.png` });
  await cel.keyboard.press("Escape");
}
// Nave: as 8 fases (as pares em blocos, as ímpares em código)
const LN = createRequire(import.meta.url)("../../node_modules/.jogos-logica-nave.cjs");
for (let n = 1; n <= 8; n++) {
  const modo = n % 2 ? "codigo" : "blocos";
  try { const t = await vencer(cel, n, modo, "nave", LN.FASES_NAVE); resultados.push(`nave ${n} (${modo}): ${t.replace(/\s+/g, " ").slice(0, 50)}`); }
  catch (e) { resultados.push(`nave ${n} (${modo}): FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-nave${n}.png` }); }
  await cel.keyboard.press("Escape");
}
const LV = createRequire(import.meta.url)("../../node_modules/.jogos-logica-novelo.cjs");
for (let n = 1; n <= 8; n++) {
  const modo = n % 2 ? "blocos" : "codigo";
  try { const t = await vencer(cel, n, modo, "novelo", LV.FASES_NOVELO); resultados.push(`novelo ${n} (${modo}): ${t.replace(/\s+/g, " ").slice(0, 50)}`); }
  catch (e) { resultados.push(`novelo ${n} (${modo}): FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-novelo${n}.png` }); }
  await cel.keyboard.press("Escape");
}
const LA = createRequire(import.meta.url)("../../node_modules/.jogos-logica-abelha.cjs");
for (let n = 1; n <= 8; n++) {
  const modo = n % 2 ? "codigo" : "blocos";
  try { const t = await vencer(cel, n, modo, "abelha", LA.FASES_ABELHA); resultados.push(`abelha ${n} (${modo}): ${t.replace(/\s+/g, " ").slice(0, 50)}`); }
  catch (e) { resultados.push(`abelha ${n} (${modo}): FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-abelha${n}.png` }); }
  await cel.keyboard.press("Escape");
}
// Banda: o modo vem da fase (blocos, blocos com código ao lado, lacunas, só código); a fase 8 é o show com teclas
const LB = createRequire(import.meta.url)("../../node_modules/.jogos-logica-banda.cjs");
for (let n = 1; n <= 8; n++) {
  const f = LB.FASES_BANDA[n - 1];
  const codigo = f.modo === "lacunas" || f.modo === "codigo";
  try {
    await cel.evaluate((n) => (location.hash = `#/banda/${n}`), n);
    await cel.waitForTimeout(900);
    const trocar = await cel.locator(".segmento").isVisible();
    if (trocar) throw new Error("botão Blocos/Código apareceu numa fase com modo fixo");
    await cel.evaluate(([c, cod]) => (cod ? window.__pseudoJogos.tela().codigo.setValue(c) : window.__pseudoJogos.tela().blocos.setCode(c)), [f.solucao, codigo]);
    await cel.waitForTimeout(500);
    if (n === 4) await cel.screenshot({ path: `${pasta}/22-banda-codigo-ao-lado.png` });
    await cel.click(".bt-rodar");
    if (f.dados.livre) {
      for (const k of ["1", "2", "1", "2", "1", "2"]) { await cel.click(`.botao-palco[aria-label="Tecla ${k}"]`); await cel.waitForTimeout(1500); }
    }
    await cel.waitForSelector(".vitoria", { timeout: 60000 });
    resultados.push(`banda ${n} (${f.modo}): ${(await cel.textContent(".vitoria")).replace(/\s+/g, " ").slice(0, 50)}`);
  } catch (e) { resultados.push(`banda ${n}: FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-banda${n}.png` }); }
  await cel.keyboard.press("Escape");
}
// Arena: as fases 1 a 7 (a 8, o chefe, depende de sorte: basta rodar sem erro)
const LR = createRequire(import.meta.url)("../../node_modules/.jogos-logica-arena.cjs");
for (let n = 1; n <= 8; n++) {
  const f = LR.FASES_ARENA[n - 1];
  const codigo = f.modo === "lacunas" || f.modo === "codigo";
  try {
    await cel.evaluate((n) => (location.hash = `#/arena/${n}`), n);
    await cel.waitForTimeout(900);
    await cel.evaluate(([c, cod]) => (cod ? window.__pseudoJogos.tela().codigo.setValue(c) : window.__pseudoJogos.tela().blocos.setCode(c)), [f.solucao, codigo]);
    await cel.waitForTimeout(400);
    await cel.evaluate(() => { const r = document.querySelector('input[type="range"]'); r.value = "3"; r.dispatchEvent(new Event("input")); });
    await cel.click(".bt-rodar");
    if (n === 8) {
      await cel.waitForSelector(".vitoria, .aviso, .cartao-erro, .falha", { timeout: 90000 }).catch(() => {});
      resultados.push(`arena 8: rodou (${(await cel.locator(".vitoria").count()) ? "venceu" : "perdeu desta vez"})`);
    } else {
      // a luta tem sorteio: se perder, tenta mais uma vez
      const ok = await cel.waitForSelector(".vitoria", { timeout: 60000 }).then(() => true).catch(() => false);
      if (!ok) { await cel.click(".bt-rodar"); await cel.waitForSelector(".vitoria", { timeout: 60000 }); }
      resultados.push(`arena ${n} (${f.modo}): ${(await cel.textContent(".vitoria")).replace(/\s+/g, " ").slice(0, 40)}`);
    }
  } catch (e) { resultados.push(`arena ${n}: FALHOU ${e.message.split("\n")[0]}`); await cel.screenshot({ path: `${pasta}/erro-arena${n}.png` }); }
  await cel.keyboard.press("Escape");
}
await cel.evaluate(() => { const r = document.querySelector('input[type="range"]'); if (r) { r.value = "1"; r.dispatchEvent(new Event("input")); } });
console.log(resultados.join("\n"));
// 2) as três disposições da tela de fase (com o progresso já feito)
const estadoSalvo = await cel.evaluate(() => localStorage.getItem("pseudo-jogos-v1"));
for (const [w, h, nome] of [[390, 844, "cel"], [844, 390, "deitado"], [1366, 768, "pc"]]) {
  const p = await pagina(w, h);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?r=1#/labirinto/6"); await p.waitForTimeout(1500);
  await p.goto(URL + "?r=8#/abelha/6"); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${pasta}/23-abelha6-${nome}.png` });
  await p.goto(URL + "?r=9#/abelha/3"); await p.waitForTimeout(1000);
  await p.click(".bt-rodar"); await p.waitForTimeout(2600);
  await p.screenshot({ path: `${pasta}/24-abelha3-rodando-${nome}.png` });
  await p.goto(URL + "?r=7#/novelo/7"); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${pasta}/22-novelo7-${nome}.png` });
  await p.goto(URL + "?r=5#/nave/8"); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${pasta}/20-nave8-${nome}.png` });
  await p.goto(URL + "?r=6#/nave/7"); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${pasta}/21-nave7-${nome}.png` });
  await p.goto(URL + "?r=1#/labirinto/6"); await p.waitForTimeout(1200);
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem("pseudo-jogos-v1")); });
  await p.screenshot({ path: `${pasta}/10-fase6-${nome}.png` });
  await p.click(".bt-dica, .so-celular >> visible=true").catch(() => {});
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${pasta}/11-dica-${nome}.png` });
  if (nome === "pc") {
    await p.goto(URL + "?r=2#/"); await p.waitForTimeout(800); await p.screenshot({ path: `${pasta}/12-estacao-pc.png` });
    await p.goto(URL + "?r=3#/progresso"); await p.waitForTimeout(600); await p.screenshot({ path: `${pasta}/13-progresso-pc.png` });
  }
  await p.close();
}
// 3) regressão: no celular em pé, o modo código não pode alargar a tela (palco sumia nas fases 6, 7 e 8)
{
  const p = await pagina(390, 844);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  for (const n of [4, 6, 7, 8]) {
    await p.goto(URL + `?r=${10 + n}#/labirinto/${n}`); await p.waitForTimeout(1000);
    await p.click(".segmento button:has-text('Código')"); await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const s = document.querySelector(".palco svg").getBoundingClientRect(); return { largura: document.documentElement.scrollWidth, tela: innerWidth, svgDireita: Math.round(s.right) }; });
    const ok = m.largura <= m.tela && m.svgDireita <= m.tela;
    console.log(`código no celular, fase ${n}: ${ok ? "ok" : "FALHOU " + JSON.stringify(m)}`);
    if (!ok) erros.push(`fase ${n}: tela mais larga que o celular no modo código`);
    if (n === 7) await p.screenshot({ path: `${pasta}/14-codigo-cel-fase7.png` });
  }
  await p.close();
}
// 4) botão Ampliar: esconde o palco, a tela continua cabendo, e Rodar volta ao tamanho normal
for (const [w, h, nome] of [[390, 844, "cel"], [1366, 768, "pc"]]) {
  const p = await pagina(w, h);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + `?r=30#/labirinto/7`); await p.waitForTimeout(1000);
  await p.click(".bt-ampliar"); await p.waitForTimeout(400);
  const m = await p.evaluate(() => ({ palco: getComputedStyle(document.querySelector(".fase-palco")).display, largura: document.documentElement.scrollWidth, tela: innerWidth, altBlocos: Math.round(document.querySelector(".area-blocos").getBoundingClientRect().height) }));
  await p.screenshot({ path: `${pasta}/15-ampliado-${nome}.png` });
  await p.click(".so-ampliado"); await p.waitForTimeout(400);
  const volta = await p.evaluate(() => getComputedStyle(document.querySelector(".fase-palco")).display);
  const ok = m.palco === "none" && m.largura <= m.tela && volta !== "none";
  console.log(`ampliar (${nome}): ${ok ? "ok" : "FALHOU"} área de blocos ${m.altBlocos}px`);
  if (!ok) erros.push(`ampliar ${nome}: ${JSON.stringify(m)} volta=${volta}`);
  await p.close();
}
// 5) a caixa de blocos de toda fase tem todos os itens pedidos (faltavam as variáveis hx/hy/px)
{
  const p = await pagina(1366, 900);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  for (const [jogo, fases] of [["labirinto", L.FASES], ["nave", LN.FASES_NAVE], ["novelo", LV.FASES_NOVELO], ["abelha", LA.FASES_ABELHA], ["banda", LB.FASES_BANDA], ["arena", LR.FASES_ARENA]]) {
    for (const f of fases.filter((f) => f.modo !== "lacunas" && f.modo !== "codigo")) {
      await p.goto(URL + `?c=${jogo}${f.numero}#/${jogo}/${f.numero}`); await p.waitForTimeout(700);
      const n = await p.evaluate(() => window.__pseudoJogos.tela().blocos.workspace.getFlyout().getWorkspace().getTopBlocks(false).length);
      const esperado = f.blocos.filter((b) => !b.startsWith("--")).length;
      if (n !== esperado) { erros.push(`${jogo} fase ${f.numero}: caixa com ${n} blocos, esperado ${esperado}`); console.log(`caixa ${jogo} ${f.numero}: FALHOU (${n}/${esperado})`); }
    }
  }
  console.log("caixas de blocos conferidas");
  await p.close();
}
// 6) arrastar um bloco de variável da caixa não abre o campo de digitação (no celular abria o teclado)
{
  const p = await pagina(1366, 768);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?arrasto#/abelha/1"); await p.waitForTimeout(1500);
  const c = await p.evaluate(() => { const fl = window.__pseudoJogos.tela().blocos.workspace.getFlyout().getWorkspace(); const r = fl.getTopBlocks(false).find((b) => b.type === "pz_var").getSvgRoot().getBoundingClientRect(); return { x: r.x + 8, y: r.y + r.height / 2 }; });
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 150, c.y + 40, { steps: 8 }); await p.mouse.move(c.x + 320, c.y + 80, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(500);
  const abriu = await p.evaluate(() => !!document.querySelector(".blocklyHtmlInput"));
  console.log(`arrastar variável da caixa: ${abriu ? "FALHOU (abriu o campo)" : "ok"}`);
  if (abriu) erros.push("arrastar variável abriu o campo de digitação");
  await p.close();
}
// 8) PC: a caixa de blocos fica estreita, abre com o mouse em cima e fecha ao arrastar um bloco para fora
{
  const p = await pagina(1366, 800);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?paleta#/arena/2"); await p.waitForTimeout(1500);
  const larg = () => p.evaluate(() => Math.round(document.querySelector(".blocklyFlyout").getBoundingClientRect().width));
  const fechada = await larg();
  const caixa = await p.locator(".blocklyFlyout").first().boundingBox();
  await p.mouse.move(caixa.x + 60, caixa.y + 200); await p.waitForTimeout(300);
  const aberta = await larg();
  const blk = await p.evaluate(() => { const b = window.__pseudoJogos.tela().blocos.workspace.getFlyout().getWorkspace().getTopBlocks(true)[3]; const r = b.getSvgRoot().getBoundingClientRect(); return { x: r.x + 10, y: r.y + 10 }; });
  await p.mouse.move(blk.x, blk.y); await p.mouse.down();
  for (let k = 1; k <= 20; k++) { await p.mouse.move(blk.x + k * 15, blk.y + k * 12); await p.waitForTimeout(15); }
  await p.mouse.up(); await p.waitForTimeout(300);
  const blocos = await p.evaluate(() => window.__pseudoJogos.tela().blocos.workspace.getTopBlocks().length);
  const ok = fechada <= 252 && aberta > fechada && blocos === 2;
  console.log(`caixa estreita no PC: ${ok ? "ok" : "FALHOU"} (fechada ${fechada}px, aberta ${aberta}px, blocos ${blocos})`);
  if (!ok) erros.push("caixa de blocos do PC");
  await p.close();
}
// 9) cena final: abre pelo Progresso, "Pular" vai aos créditos e depois ao fim com os botões
{
  const p = await pagina(1366, 800);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?final#/progresso"); await p.waitForTimeout(800);
  await p.click("text=Ver créditos"); await p.waitForTimeout(6000);
  const atores = await p.evaluate(() => [...document.querySelectorAll(".final-svg .ator")].filter((a) => getComputedStyle(a).opacity === "1").length);
  await p.click(".final-pular"); await p.waitForTimeout(1500);
  const cred = await p.locator(".final-creditos:not([hidden]) .cred-tec").count();
  await p.click(".final-pular"); await p.waitForTimeout(500);
  const fim = await p.locator(".final-acoes a").isVisible();
  const ok = atores >= 2 && cred === 6 && fim;
  console.log(`cena final: ${ok ? "ok" : "FALHOU"} (atores ${atores}, tecnologias ${cred}, botões ${fim})`);
  if (!ok) erros.push("cena final");
  await p.close();
}
// 10) relatório em PDF: o formulário gera um PDF de verdade (capa + uma página por jogo)
{
  const p = await b.newPage({ viewport: { width: 1366, height: 800 }, acceptDownloads: true });
  p.on("pageerror", (e) => erros.push(e.message));
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?pdf#/progresso"); await p.waitForTimeout(800);
  await p.click("text=Baixar relatório (PDF)");
  await p.fill(".form-relatorio input >> nth=0", "Teste");
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("text=Gerar PDF")]);
  const caminho = `${pasta}/relatorio.pdf`;
  await dl.saveAs(caminho);
  const { readFileSync } = await import("node:fs");
  const pdf = readFileSync(caminho).toString("latin1");
  const paginas = (pdf.match(/\/Type \/Page\b/g) ?? []).length;
  const ok = pdf.startsWith("%PDF-1.4") && pdf.trimEnd().endsWith("%%EOF") && paginas === 7;
  console.log(`relatório PDF: ${ok ? "ok" : "FALHOU"} (${paginas} páginas, ${dl.suggestedFilename()})`);
  if (!ok) erros.push("relatório PDF");
  await p.close();
}
// 11) música: o jogo gera exatamente o som aprovado na página de revisão e troca a trilha por tela
{
  const { fileURLToPath } = await import("node:url");
  const revisao = new globalThis.URL("../../fontes_de_arte/audio/audio_pseudo_games_r1.html", import.meta.url).href;
  const r = await b.newPage();
  await r.goto(revisao); await r.waitForTimeout(400);
  const seeds = { mus_estacao_loop: 426133523, mus_fase_completa: 2883825511 };
  const ref = await r.evaluate(async (seeds) => { const o = {}; for (const [id, s] of Object.entries(seeds)) { const { buf } = await renderizar(PROJETO.itens.find((x) => x.id === id), s); const d = buf.getChannelData(0); let t = 0; for (let i = 0; i < d.length; i += 97) t += Math.abs(d[i]); o[id] = Math.round(t * 1000) / 1000; } return o; }, seeds);
  await r.goto(revisao.replace("_r1", "_r2")); await r.waitForTimeout(400);
  Object.assign(ref, await r.evaluate(async () => { const { buf } = await renderizar(PROJETO.itens[0], 796601951); const d = buf.getChannelData(0); let t = 0; for (let i = 0; i < d.length; i += 97) t += Math.abs(d[i]); return { mus_jogo_completo: Math.round(t * 1000) / 1000 }; }));
  seeds.mus_jogo_completo = 796601951;
  await r.close();
  const p = await pagina(1366, 800);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  // a essa altura os 6 jogos já foram vencidos (o armazenamento é o mesmo das outras páginas):
  // marca o final como visto para a estação não abrir os créditos sozinha
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem("pseudo-jogos-v1")); (e.jogos._estacao ??= { fases: {} }).finalVisto = true; localStorage.setItem("pseudo-jogos-v1", JSON.stringify(e)); });
  await p.goto(URL + "?musica#/"); await p.waitForTimeout(600); await p.mouse.click(5, 5);
  const jogo = await p.evaluate(async (ids) => { const o = {}; for (const id of ids) o[id] = await window.__pseudoJogos.audio.assinatura(id); return o; }, Object.keys(seeds));
  // espera a trilha começar (o som é gerado no aparelho; no Chrome de teste leva alguns segundos)
  const esperarTrilha = async (id) => { for (let i = 0; i < 30; i++) { const a = await p.evaluate(() => window.__pseudoJogos.audio.tocandoAgora()); if (a === id) return a; await p.waitForTimeout(200); } return p.evaluate(() => window.__pseudoJogos.audio.tocandoAgora()); };
  const naEstacao = await esperarTrilha("mus_estacao_loop");
  await p.evaluate(() => (location.hash = "#/nave/1"));
  const naNave = await esperarTrilha("mus_nave_loop");
  // trocas rápidas de tela (com cliques enquanto o som ainda está sendo gerado) não podem deixar
  // trilhas tocando uma em cima da outra
  for (const h of ["#/", "#/arena/1", "#/", "#/abelha/1", "#/", "#/arena/1"]) { await p.evaluate((x) => (location.hash = x), h); await p.mouse.click(5, 5); await p.waitForTimeout(120); }
  await p.waitForTimeout(4000);
  const sobra = await p.evaluate(() => [window.__pseudoJogos.audio.trilhasLigadas(), window.__pseudoJogos.audio.tocandoAgora()]);
  await p.evaluate(() => (location.hash = "#/")); await p.waitForTimeout(3500);
  const sobra2 = await p.evaluate(() => [window.__pseudoJogos.audio.trilhasLigadas(), window.__pseudoJogos.audio.tocandoAgora()]);
  const ok = JSON.stringify(ref) === JSON.stringify(jogo) && naEstacao === "mus_estacao_loop" && naNave === "mus_nave_loop"
    && sobra[0] === 1 && sobra[1] === "mus_arena_loop" && sobra2[0] === 1 && sobra2[1] === "mus_estacao_loop";
  console.log(`música: ${ok ? "ok" : "FALHOU"} (${JSON.stringify(jogo)} · estação ${naEstacao} · nave ${naNave} · trocas rápidas ${sobra} · volta ${sobra2})`);
  if (!ok) erros.push("música");
  await p.close();
}
// 7) celular em pé: a seta "mais blocos" aparece, rola a faixa e some no fim
{
  const p = await pagina(390, 844);
  await p.goto(URL); await p.evaluate((e) => localStorage.setItem("pseudo-jogos-v1", e), estadoSalvo);
  await p.goto(URL + "?seta#/abelha/8"); await p.waitForTimeout(1500);
  const vis = () => p.evaluate(() => { const s = document.querySelector(".mais-blocos"); return !!s && !s.hidden; });
  const pos = () => p.evaluate(() => window.__pseudoJogos.tela().blocos.workspace.getFlyout().getWorkspace().getMetricsManager().getViewMetrics().left);
  for (let i = 0; i < 8 && await p.locator(".legenda:not([hidden])").count(); i++) { await p.click(".legenda"); await p.waitForTimeout(150); }
  const antes = await vis(), x0 = await pos();
  await p.screenshot({ path: `${pasta}/20-seta-caixa.png` });
  let toques = 0;
  while (await vis() && toques < 10) { await p.click(".mais-blocos", { force: true }); await p.waitForTimeout(250); toques++; }
  const x1 = await pos(), depois = await vis();
  const ok = antes && x1 > x0 && !depois;
  console.log(`seta da caixa no celular: ${ok ? "ok" : "FALHOU"} (${toques} toques, ${Math.round(x0)} → ${Math.round(x1)})`);
  if (!ok) erros.push("seta da caixa de blocos");
  await p.screenshot({ path: `${pasta}/21-seta-fim.png` });
  await p.close();
}
console.log(erros.length ? "ERROS:\n" + erros.join("\n") : "sem erros na página");
await b.close();
