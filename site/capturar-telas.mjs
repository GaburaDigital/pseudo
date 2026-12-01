// capturar-telas.mjs — tira as fotos das ferramentas para os guias da documentação e marca onde
// ficam os botões (os números da figura). Rode à mão quando a interface mudar (precisa do
// Playwright e do build pronto):  npm run build && node site/capturar-telas.mjs
// Gera site/telas/<nome>.jpg e <nome>.json (pontos em pixels da foto, na ordem dos números).
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";

const DIST = "file://" + new URL("../dist/", import.meta.url).pathname;
const PASTA = new URL("./telas/", import.meta.url).pathname;
mkdirSync(PASTA, { recursive: true });
const W = 1280, H = 800;
const b = await chromium.launch();

// Um ponto por item: [seletor, onde] — onde: "c" (centro), "e" (borda esquerda), "t" (topo), "ct" (centro, perto do topo)
async function capturar(nome, alt, preparar, itens, { largura = W, altura = H } = {}) {
  const ctx = await b.newContext({ viewport: { width: largura, height: altura }, colorScheme: "dark", deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await preparar(p);
  const pontos = [];
  for (const [sel, onde = "c"] of itens) {
    const caixa = await p.locator(sel).first().boundingBox();
    if (!caixa) throw new Error(`${nome}: não achei ${sel}`);
    const x = onde === "e" ? caixa.x + 14 : caixa.x + caixa.width / 2;
    const y = onde === "t" || onde === "ct" ? caixa.y + 18 : caixa.y + caixa.height / 2;
    pontos.push([Math.round(x), Math.round(y)]);
  }
  await p.screenshot({ path: `${PASTA}${nome}.jpg`, type: "jpeg", quality: 86 });
  writeFileSync(`${PASTA}${nome}.json`, JSON.stringify({ imagem: `${nome}.jpg`, largura, altura, alt, pontos }, null, 1));
  await ctx.close();
  console.log(nome, pontos.length, "pontos");
}

const codigoTartaruga = `--!idioma pt
-- Espiral colorida
local cores = {"vermelho", "laranja", "amarelo", "verde", "azul", "roxo"}
velocidade(0)
para i = 1, 120 faca
    cor_caneta(cores[(i % 6) + 1])
    avance(i * 1.5)
    direita(59)
fim
escreva("Pronto: 120 linhas!")
`;
const b64 = Buffer.from(codigoTartaruga).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Editor: código
await capturar("editor", "O Editor PSEUDO com um programa de tartaruga", async (p) => {
  await p.goto(DIST + "teste.html#codigo=" + b64);
  await p.waitForTimeout(800);
  await p.click("#rodar");
  await p.waitForTimeout(1800);
}, [[".marca-pseudo", "e"], ["#btnNovo"], ["#btnExemplos"], ["#idioma"], ["#btnConfig"], ["#btnAjuda"], ["#rodar"], [".modo"], ["#editor", "ct"], ["#pPainel .tabbar"], ["#stage"], ["#pSaida", "t"]]);

// Editor: blocos
await capturar("editor-blocos", "O mesmo programa no modo Blocos", async (p) => {
  await p.goto(DIST + "teste.html#codigo=" + b64);
  await p.waitForTimeout(600);
  await p.click("#mBlocos");
  await p.waitForTimeout(2500);
}, [["#mBlocos"], [".blocklyToolbox, .blocklyToolboxDiv", "ct"], ["#blocosArea", "c"], [".bctl"]]);

// Apps
await capturar("apps", "O PSEUDO apps com um app de exemplo", async (p) => {
  await p.goto(DIST + "apps.html");
  await p.waitForTimeout(1500);
  await p.click("#btExemplos");
  await p.waitForTimeout(500);
  await p.locator("#listaExemplos button, #listaExemplos [role=button], #listaExemplos li").first().click();
  await p.waitForTimeout(4500);
}, [[".marca-pseudo", "e"], ["#nomeApp"], ["#selTela"], ["#modoDesenho"], ["#btExemplos"], ["#btProjeto"], ["#btExportar"], ["#btRodar"], ["#pPaleta", "ct"], ["#celular"], ["#pLado", "ct"]]);

await capturar("apps-programa", "A tela do programa do app", async (p) => {
  await p.goto(DIST + "apps.html");
  await p.waitForTimeout(1500);
  await p.click("#btExemplos");
  await p.waitForTimeout(500);
  await p.locator("#listaExemplos button, #listaExemplos [role=button], #listaExemplos li").first().click();
  await p.waitForTimeout(1200);
  await p.click("#modoPrograma");
  await p.waitForTimeout(4500);
}, [["#modoPrograma"], ["#mTexto"], ["#pPrograma", "ct"], ["#btRodar"]]);

// Jogos: estação e uma fase
async function primeiraVisita(p) {
  await p.goto(DIST + "jogos.html");
  await p.waitForTimeout(700);
  await p.click("text=Começar");
  await p.click("text=Companheira");
  await p.waitForTimeout(900);
}
await capturar("jogos", "A estação dos PSEUDO games", primeiraVisita,
  [[".marca-pseudo", "e"], ["[aria-label='Salvar para jogar sem internet']"], ["text=Progresso"], ["[aria-label='Opções']"], [".estacao-palco", "c"]]);
await capturar("jogos-fase", "Uma fase do Labirinto do Fred", async (p) => {
  await primeiraVisita(p);
  // sem legenda na foto (a fala do Fred cobriria o palco)
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem("pseudo-jogos-v1")); e.opcoes.legendas = false; localStorage.setItem("pseudo-jogos-v1", JSON.stringify(e)); });
  await p.goto(p.url().replace(/#.*$/, "") + "#/labirinto/1");
  await p.reload();
  await p.waitForTimeout(2500);
}, [[".fase-topo", "e"], [".pontos-fases"], [".objetivo, .fase-sub"], [".fase-palco", "c"], [".fase-controles"], [".fase-programa", "ct"]]);

await b.close();
