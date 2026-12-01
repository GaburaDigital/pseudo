// Roda os exemplos "Controle de placa", "Medidor de barulho" e "Onde estou?" com placa, microfone e GPS simulados.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "../..");
const M = createRequire(import.meta.url)(join(raiz, "node_modules/.cache-apps.cjs"));
const rt = readFileSync(join(raiz, "dist/pseudo-apps-runtime.js"), "utf8");
const mapa = readFileSync(join(raiz, "dist/pseudo-apps-mapa.js"), "utf8");
const ex = Object.fromEntries(M.EXEMPLOS_APPS.map((e) => [e.id, e.criar("pt")]));
const falsa = `Object.defineProperty(navigator, "serial", { configurable: true, value: { addEventListener() {}, async requestPort() {
  const enc = new TextEncoder(); let ctrl; window.__env = [];
  const readable = new ReadableStream({ start(c) { ctrl = c; } });
  return { async open() { let v = 0; setInterval(() => ctrl.enqueue(enc.encode((v = (v + 97) % 1024) + "\\n")), 60); }, readable,
    writable: new WritableStream({ write(b) { __env.push(new TextDecoder().decode(b)); } }), async close() {} };
} } });`;
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
let falhou = 0;
for (const id of ["placa", "barulho", "onde"]) {
  writeFileSync(`/tmp/ex5b-${id}.html`, `<!doctype html><meta charset=utf-8><body style="margin:0"><div id="app" style="position:fixed;inset:0"></div><script>${falsa}</script><script>${mapa}</script><script>${rt}</script><script>window.erros=[];window.r=new PseudoApps.AppRunner(document.getElementById("app"),${JSON.stringify(ex[id])},{error:(d)=>erros.push(d.text.split("\\n")[0]+" | "+d.parts.what),print:()=>{}});r.iniciar();</script>`);
  const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, permissions: ["geolocation", "microphone"], geolocation: { latitude: -3.7172, longitude: -38.5433, accuracy: 8 } });
  const p = await ctx.newPage();
  const js = []; p.on("pageerror", (e) => js.push(e.message));
  await p.goto(`file:///tmp/ex5b-${id}.html`);
  await p.waitForTimeout(800);
  let info = "";
  if (id === "placa") {
    await p.click("text=Arduino USB"); await p.waitForTimeout(900);
    await p.click("text=Ligar LED"); await p.waitForTimeout(200);
    info = (await p.locator(".pza-rot").nth(1).textContent()) + " | " + (await p.locator(".pza-rot", { hasText: "Sensor" }).textContent()) + " | enviado " + JSON.stringify(await p.evaluate(() => __env));
    if (!/Conectado: arduino/.test(info) || !/Sensor: \d+/.test(info) || !/LED 1/.test(info)) falhou++;
  }
  if (id === "barulho") {
    await p.waitForTimeout(1500);
    info = "nível " + (await p.locator(".pza-rot").nth(1).textContent());
    if (!/\d/.test(info)) falhou++;
  }
  if (id === "onde") {
    await p.waitForTimeout(1500);
    await p.click("text=Marcar aqui"); await p.waitForTimeout(300);
    info = (await p.locator(".pza-rot").first().textContent()) + " | marcadores: " + (await p.locator(".leaflet-interactive").count());
    if (!/Lat -3.7172/.test(info) || /marcadores: 0/.test(info)) falhou++;
  }
  const erros = await p.evaluate(() => erros);
  console.log(id, "→", info, "| erros:", erros, js);
  if (erros.length || js.length) falhou++;
  await p.screenshot({ path: `/tmp/ex5b-${id}.png` });
  await ctx.close();
}
await b.close();
console.log(falhou ? "FALHOU" : "TUDO OK");
process.exit(falhou ? 1 : 0);
