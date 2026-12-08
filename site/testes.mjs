// testes.mjs — testa o site montado em _site/ num Chrome sem tela (Playwright).
// Sobe um servidor local só durante o teste e desliga no fim, mesmo se algo falhar.
// Rode: npm run test:site   (ou: node site/gerar.mjs && node site/testes.mjs)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, dirname, normalize } from "node:path";

const SAIDA = new URL("../_site/", import.meta.url).pathname;
const PORTA = 8766, BASE = `http://127.0.0.1:${PORTA}/`;
const falhas = [];
const ok = (cond, nome, extra = "") => { console.log(`${cond ? "ok  " : "FALHOU"} ${nome}${extra ? " · " + extra : ""}`); if (!cond) falhas.push(nome); };

// 1) links internos de todas as páginas apontam para arquivos que existem
function listar(p = SAIDA) { return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listar(join(p, e.name)) : [join(p, e.name)])); }
const paginas = listar().filter((f) => f.endsWith(".html") && !f.includes("/editor/") && !f.includes("/apps/") && !f.includes("/jogos/") && !f.endsWith("404.html"));
let quebrados = [];
for (const f of paginas) {
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"#]*)(#[^"]*)?"/g)) {
    const alvo = m[1];
    if (!alvo || /^(https?:|data:|mailto:)/.test(alvo)) continue;
    let caminho = normalize(join(dirname(f), alvo));
    if (alvo.endsWith("/") || existsSync(caminho) && !caminho.includes(".")) caminho = join(caminho, "index.html");
    if (!existsSync(caminho)) quebrados.push(`${relative(SAIDA, f)} → ${alvo}`);
    // âncoras para outras páginas da documentação
    if (m[2] && m[2].length > 1 && caminho.includes("/docs/") && caminho.endsWith(".html") && existsSync(caminho)) {
      const id = decodeURIComponent(m[2].slice(1));
      if (!readFileSync(caminho, "utf8").includes(`id="${id}"`)) quebrados.push(`${relative(SAIDA, f)} → ${alvo}${m[2]} (âncora)`);
    }
  }
}
ok(!quebrados.length, `links internos (${paginas.length} páginas)`, quebrados.slice(0, 5).join(" | "));

const srv = spawn("python3", ["-m", "http.server", String(PORTA), "--bind", "127.0.0.1"], { cwd: SAIDA, stdio: "ignore" });
const b = await chromium.launch();
try {
  for (let i = 0; i < 40; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  const erros = [];
  const nova = async (o = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 }, locale: "pt-BR", ...o });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => erros.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) erros.push(m.text()); });
    return [ctx, p];
  };

  // 2) todas as páginas da documentação abrem sem erro, nos três idiomas
  {
    const [ctx, p] = await nova();
    const docs = paginas.filter((f) => f.includes("/docs/")).map((f) => relative(SAIDA, f));
    for (const u of docs) await p.goto(BASE + u, { waitUntil: "domcontentloaded" });
    ok(!erros.length, `${docs.length} páginas de documentação abrem sem erro`, erros.slice(0, 3).join(" | "));
    await ctx.close();
  }

  // 3) primeira visita segue o idioma do navegador; a escolha fica guardada
  for (const [locale, esperado] of [["en-US", "/en/"], ["es-ES", "/es/"], ["pt-BR", "/"]]) {
    const [ctx, p] = await nova({ locale });
    await p.goto(BASE); await p.waitForTimeout(300);
    ok(new URL(p.url()).pathname === esperado, `entrada em ${locale}`, p.url());
    await ctx.close();
  }
  {
    const [ctx, p] = await nova({ locale: "en-US" });
    await p.goto(BASE + "en/"); await p.click('.idiomas a[data-idioma="pt"]'); await p.waitForTimeout(300);
    await p.goto(BASE); await p.waitForTimeout(300);
    ok(new URL(p.url()).pathname === "/", "escolha de idioma fica guardada (PT num navegador em inglês)");
    await ctx.close();
  }

  // 4) código: abas, copiar, abrir no editor, ver em blocos
  {
    const [ctx, p] = await nova({ permissions: ["clipboard-read", "clipboard-write"] });
    await p.goto(BASE + "docs/pt/repeticoes.html");
    const c = p.locator(".codigo").first();
    await c.locator('.abas button[data-l="en"]').click();
    const en = await c.locator('pre[data-l="en"]').isVisible() && !(await c.locator('pre[data-l="pt"]').isVisible());
    const enTexto = await c.locator('pre[data-l="en"]').textContent();
    ok(en && /repeat 3 times/.test(enTexto), "aba EN mostra o código em inglês", enTexto.split("\n")[0]);
    const outra = await p.locator(".codigo").nth(2).locator('pre[data-l="en"]').isVisible();
    ok(outra, "trocar a aba vale para todos os exemplos da página");
    await c.locator(".bt-copiar").click();
    const copiado = await p.evaluate(() => navigator.clipboard.readText());
    ok(/repeat 3 times/.test(copiado), "Copiar copia a aba visível");
    const href = await c.locator(".bt-editor").getAttribute("href");
    const ed = await ctx.newPage();
    await ed.goto(new URL(href, p.url()).href); await ed.waitForTimeout(1200);
    const noEditor = await ed.evaluate(() => document.querySelector(".cm-content")?.textContent || "");
    ok(/repeat 3 times/.test(noEditor) && !/#codigo=/.test(ed.url()), "Abrir no editor abre o exemplo no editor", noEditor.slice(0, 40));
    // com um programa do aluno no editor, o link pede confirmação antes de trocar
    await ed.evaluate(() => localStorage.setItem("pseudo-teste-codigo", "--!idioma pt\nescreva(1)\n"));
    await ed.goto("about:blank");
    await ed.goto(new URL(href, p.url()).href); await ed.waitForTimeout(1200);
    const pediu = await ed.locator("#dlgConfirma").isVisible();
    await ed.click("#cfSim"); await ed.waitForTimeout(300);
    const depois = await ed.evaluate(() => document.querySelector(".cm-content")?.textContent || "");
    ok(pediu && /repeat 3 times/.test(depois), "Abrir no editor pede confirmação quando há um programa", String(pediu));
    await c.locator(".bt-blocos").click();
    await p.waitForSelector(".codigo .area-blocos .blocklySvg", { timeout: 15000 }).catch(() => {});
    const blocos = await p.locator(".codigo .area-blocos .blocklyBlockCanvas .blocklyPath").count();
    ok(blocos > 0, "Ver em blocos desenha os blocos", `${blocos} blocos`);
    await ctx.close();
  }

  // 5) busca
  {
    const [ctx, p] = await nova();
    await p.goto(BASE + "docs/pt/");
    await p.fill(".busca input", "tartaruga");
    await p.waitForTimeout(500);
    const r = await p.locator(".resultados a").allTextContents();
    ok(r.length > 0 && r.some((x) => /Desenhar/.test(x)), "busca acha \"tartaruga\"", r.slice(0, 3).join(" / "));
    await p.goto(BASE + "docs/es/");
    await p.fill(".busca input", "funcion");
    await p.waitForTimeout(500);
    const r2 = await p.locator(".resultados a").allTextContents();
    ok(r2.some((x) => /Funciones/.test(x)), "busca em espanhol, sem acento, acha \"Funciones\"");
    await ctx.close();
  }

  // 6) Instalar: guarda o site inteiro e tudo abre sem internet
  {
    const [ctx, p] = await nova();
    await p.goto(BASE);
    await p.click(".bt-instalar");
    ok(await p.locator(".painel-instalar").isVisible(), "botão Instalar abre o painel");
    await p.click(".bt-guardar");
    await p.waitForFunction(() => /Pronto|Done|Listo/.test(document.querySelector(".painel-instalar .status")?.textContent || ""), null, { timeout: 60000 }).catch(() => {});
    const status = await p.locator(".painel-instalar .status").textContent();
    ok(/Pronto/.test(status), "Instalar guarda o site", status.slice(0, 60));
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload(); await p.waitForTimeout(500);
    await ctx.setOffline(true);
    const semRede = [];
    for (const u of ["", "en/", "docs/pt/funcoes.html", "docs/es/", "editor/", "apps/", "jogos/"]) {
      try { const r = await p.goto(BASE + u); if (!r || !r.ok()) semRede.push(u); } catch { semRede.push(u); }
    }
    ok(!semRede.length, "sem internet, entrada, docs, editor, apps e jogos abrem", semRede.join(", "));
    await ctx.close();
  }

  // 7) jogos: Salvar para jogar sem internet guarda só os jogos
  {
    const [ctx, p] = await nova();
    await p.goto(BASE + "jogos/"); await p.waitForTimeout(600);
    await p.click("text=Começar"); await p.click("text=Companheira"); await p.waitForTimeout(600);
    await p.click('[aria-label="Salvar para jogar sem internet"]');
    await p.click("text=Salvar os jogos");
    await p.waitForSelector("text=/Pronto: os jogos funcionam sem internet/", { timeout: 30000 }).catch(() => {});
    ok(await p.locator("text=/Pronto: os jogos funcionam sem internet/").count() > 0, "jogos: Salvar para jogar sem internet");
    await p.evaluate(() => navigator.serviceWorker.ready);
    await ctx.setOffline(true);
    const r = await p.goto(BASE + "jogos/").catch(() => null);
    ok(!!r && r.ok(), "jogos abrem sem internet");
    const doc = await p.goto(BASE + "docs/pt/").catch(() => null);
    ok(!doc || !doc.ok(), "a documentação não foi guardada junto (só os jogos)");
    await ctx.close();
  }

  // 8) celular: sem rolagem para o lado, menu abre, lateral da documentação abre
  {
    const [ctx, p] = await nova({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    for (const u of ["", "docs/pt/", "docs/pt/listas.html", "docs/en/tecnologias.html", "docs/es/mudancas.html", "docs/pt/componentes.html"]) {
      await p.goto(BASE + u);
      const largo = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(largo <= 1, `celular sem rolagem lateral: /${u}`, `${largo}px`);
    }
    await p.goto(BASE);
    await p.click(".bt-menu");
    ok(await p.locator(".topo nav").isVisible(), "celular: menu abre");
    await p.goto(BASE + "docs/pt/variaveis.html");
    await p.click(".bt-lateral");
    ok(await p.locator(".lateral nav").isVisible(), "celular: índice da documentação abre");
    await ctx.close();
  }

  ok(!erros.length, "sem erros nas páginas", erros.slice(0, 5).join(" | "));
} finally {
  await b.close();
  srv.kill();
}
console.log(falhas.length ? `\n${falhas.length} FALHA(S): ${falhas.join("; ")}` : "\nsite: tudo certo");
process.exit(falhas.length ? 1 : 0);
