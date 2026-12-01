// Abre os 5 apps de exemplo e usa cada um como uma pessoa (precisa do playwright).
// Antes: npm test. Uso: node tests/navegador/exemplos.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const M = createRequire(import.meta.url)("../../node_modules/.cache-apps.cjs");
const ex = Object.fromEntries(M.EXEMPLOS_APPS.map((e) => [e.id, e.criar("pt")]));
const rt = readFileSync("dist/pseudo-apps-runtime.js", "utf8");
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
async function abrir(id) {
  writeFileSync("/tmp/ex-" + id + ".html", '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><body style="margin:0"><div id="app" style="position:fixed;inset:0"></div><script>' + rt + '</script><script>window.erros=[];window.r=new PseudoApps.AppRunner(document.getElementById("app"),' + JSON.stringify(ex[id]) + ',{error:(d)=>erros.push(d.text.split("\\n")[0]),print:()=>{}});r.iniciar();</script>');
  const p = await b.newPage({ viewport: { width: 390, height: 760 }, hasTouch: true });
  p.on("pageerror", (e) => console.log("JS", id, e.message));
  await p.goto("file:///tmp/ex-" + id + ".html");
  await p.waitForTimeout(300);
  return p;
}
const fim = async (p, id) => { await p.screenshot({ path: "/tmp/ex-" + id + ".png" }); console.log(id, "erros:", await p.evaluate(() => erros)); await p.close(); };
const texto = (p, s) => p.locator(".pza-rot", { hasText: s });

// quiz
let p = await abrir("quiz");
await p.click("text=Começar"); await p.waitForTimeout(300);
for (let i = 0; i < 10; i++) {
  await p.locator(".pza-btn:visible").nth(i % 4).click();
  await p.waitForTimeout(450);
  if (i === 2) await p.screenshot({ path: "/tmp/ex-quiz2.png" });
}
for (let k = 0; k < 3; k++) { const m = p.locator(".pza-modal .pza-btn"); if (await m.count()) { await m.first().click(); await p.waitForTimeout(300); } }
console.log("quiz recorde:", await p.locator(".pza-rot:visible").last().textContent());
await fim(p, "quiz");

// calculadora
p = await abrir("calculadora");
const t = async (...ks) => { for (const k of ks) { await p.locator(".pza-btn", { hasText: new RegExp("^" + k.replace(/[+.*?^|[\]\\]/g, "\\$&") + "$") }).first().click(); await p.waitForTimeout(40); } };
const visor = async () => (await p.locator(".pza-rot").nth(1).textContent());
await t("7", "×", "6", "="); const r1 = await visor();
await t("C", "0", ",", "1", "+", "0", ",", "2", "="); const r2 = await visor();
await t("C", "1", "÷", "0", "="); const r3 = await visor();
await t("C", "1", "2", "+", "7", "×", "3", "="); const r4 = await visor();
await t("C", "5", "0", "%"); const r5 = await visor();
console.log("calc:", r1, r2, r3, r4, r5);
await fim(p, "calculadora");

// instrumentos
p = await abrir("instrumentos");
await p.click("text=Mi"); await p.click("text=Flauta"); await p.click("text=Sol"); await p.waitForTimeout(400);
console.log("instrumento:", await p.locator(".pza-rot", { hasText: "Instrumento" }).textContent());
await fim(p, "instrumentos");

// voador
p = await abrir("voador");
const cv = await p.locator("canvas").boundingBox();
for (let i = 0; i < 12; i++) { await p.mouse.click(cv.x + 100, cv.y + 200); await p.waitForTimeout(260); }
await p.screenshot({ path: "/tmp/ex-voador2.png" });
await p.waitForTimeout(2500);
await fim(p, "voador");

// dino
p = await abrir("dino");
const cv2 = await p.locator("canvas").boundingBox();
await p.mouse.click(cv2.x + 100, cv2.y + 100); await p.waitForTimeout(1200);
await p.keyboard.press("Space"); await p.waitForTimeout(300);
await p.screenshot({ path: "/tmp/ex-dino2.png" });
await p.waitForTimeout(3000);
console.log("placar:", await p.locator(".pza-rot").first().textContent());
await fim(p, "dino");
await b.close();
