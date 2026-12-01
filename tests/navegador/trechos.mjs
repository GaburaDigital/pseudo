// Roda cada bloco da caixa dos apps dentro de um app de verdade (precisa do playwright).
// Antes: npm test (gera node_modules/.trechos-apps.json). Uso: node tests/navegador/trechos.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
const { projeto, trechos } = JSON.parse(readFileSync("node_modules/.trechos-apps.json", "utf8"));
const rt = readFileSync("dist/pseudo-apps-runtime.js", "utf8");
writeFileSync("/tmp/trechos.html", '<!doctype html><meta charset=utf-8><body><div id="app" style="position:fixed;inset:0;width:360px;height:640px"></div><script>' + rt + '</script>');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const p = await b.newPage();
const pe = []; p.on("pageerror", (e) => pe.push(e.message));
await p.goto("file:///tmp/trechos.html");
const res = await p.evaluate(async ({ projeto, trechos }) => {
  const falhas = [];
  for (const t of trechos) {
    const proj = JSON.parse(JSON.stringify(projeto));
    proj.telas[0].codigo = t.codigo;
    const el = document.getElementById("app");
    el.textContent = "";
    const erros = [];
    const r = new PseudoApps.AppRunner(el, proj, { error: (d) => erros.push(d.text.split("\n")[0] + " | " + d.parts.what), print: () => {} });
    try { r.iniciar(); } catch (e) { erros.push("JS: " + e.message); }
    await new Promise((ok) => setTimeout(ok, 120));
    // responde janelas (alerta/pergunta) se houver
    for (const bt of el.querySelectorAll(".pza-modal .pza-btn")) bt.click();
    await new Promise((ok) => setTimeout(ok, 60));
    r.parar();
    if (erros.length) falhas.push({ categoria: t.categoria, tipo: t.tipo, erros, codigo: t.codigo.split("\n").slice(4).join("\n") });
  }
  return { n: trechos.length, falhas };
}, { projeto, trechos });
// esperados: laços vazios sem espere, erro()/afirme(), encaixe vazio (nulo), nomes de exemplo (dobro, obj) e som sem arquivo
const ESPERADO = /1\.000\.000|chamou `erro`|entre texto e nulo|`dobro\(|`obj:metodo|Escolha um som|câmera|placa|Scratch|mapa|vídeo|grava|não existe tela chamada "Tela2"/;
const inesperadas = res.falhas.filter((f) => !f.erros.every((e) => ESPERADO.test(e)));
console.log("trechos:", res.n, "falhas esperadas:", res.falhas.length - inesperadas.length, "inesperadas:", inesperadas.length, "erros JS:", pe);
for (const f of inesperadas) console.log("---", f.categoria, f.tipo, "\n", f.erros.join("\n "), "\n", f.codigo);
await b.close();
