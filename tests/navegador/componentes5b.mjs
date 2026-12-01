// Testa câmera, vídeo, mapa, sensores, conexão com placas (simuladas) e projeto Scratch do Packager.
// Precisa do playwright. Uso: node tests/navegador/componentes5b.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "../..");
const rt = readFileSync(join(raiz, "dist/pseudo-apps-runtime.js"), "utf8");
const mapa = readFileSync(join(raiz, "dist/pseudo-apps-mapa.js"), "utf8");
const scratch = "data:text/html;base64," + readFileSync(join(aqui, "scratch-teste.html")).toString("base64");

const c = (tipo, nome, props = {}) => ({ id: nome, tipo, nome, props });
const projeto = {
  formato: "pseudo-app", versao: 1, id: "teste5b", nome: "Teste 5b", idioma: "pt", descricao: "", criado: 0, alterado: 0,
  recursos: [{ nome: "projeto.html", tipo: "scratch", dados: scratch, bytes: 1 }],
  telas: [{ id: "t", nome: "Tela1", raiz: { id: "r", tipo: "Screen", nome: "Tela1", props: {}, filhos: [
    c("Button", "Botao1", { text: "Testar" }),
    c("Camera", "Camera1", { height: "120" }),
    c("VideoPlayer", "Video1", { height: "120", max_seconds: 2 }),
    c("Map", "Mapa1", { height: "160" }),
    c("ScratchProject", "Scratch1", { file: "projeto.html", height: "160" }),
    c("Accelerometer", "Acelerometro1"), c("LocationSensor", "Localizacao1"), c("SoundSensor", "Microfone1", { threshold: 1 }),
    c("Compass", "Bussola1"), c("Connection", "Conexao1", { board: "arduino" }), c("Connection", "Conexao2", { board: "esp32" }),
  ] }, codigo: `--!idioma pt
local ouviu = falso
quando inicio faca
    Mapa1:marcador(-3.73, -38.52, "Centro", "azul")
    escreva("distancia", Mapa1:distancia(-3.73, -38.52, -3.74, -38.52))
fim
quando Acelerometro1.chacoalhado faca
    escreva("chacoalhou")
fim
quando Localizacao1.mudou faca
    escreva("gps", Localizacao1.latitude, Localizacao1.longitude)
fim
quando Microfone1.barulho faca
    se nao ouviu entao
        ouviu = verdadeiro
        escreva("microfone", Microfone1.nivel > 0)
    fim
fim
quando Bussola1.mudou faca
    escreva("bussola", Bussola1.direcao)
fim
quando Botao1.clicado faca
    Conexao1:conectar()
    Conexao1:enviar("LED 1")
    Conexao2:conectar()
    Conexao2:enviar("oi esp32, mensagem comprida para dividir em pedacos")
    local foto = Camera1:foto()
    escreva("foto", texto.parte(foto, 1, 10))
    Scratch1:iniciar()
    espere(0.5)
    escreva("scratch inicio", Scratch1:variavel("pontos"))
    Scratch1:enviar("pular")
    espere(0.5)
    escreva("scratch pontos", Scratch1:variavel("pontos"))
    Scratch1:mudar_variavel("pontos", 99)
    escreva("scratch mudou", Scratch1:variavel("pontos"))
    Video1:gravar(1)
    escreva("video", texto.parte(Video1.fonte, 1, 5))
fim
quando Conexao1.recebeu faca
    escreva("arduino", Conexao1.ultima_linha)
fim
quando Conexao2.recebeu faca
    escreva("esp32", Conexao2.ultima_linha)
fim
quando Conexao1.conectou faca
    escreva("conectou", Conexao1.conectado)
fim
quando Scratch1.recebeu faca
    escreva("scratch mandou", Scratch1.ultima_mensagem)
fim
quando Mapa1.escolhido faca
    escreva("marcador", Mapa1.escolhido)
fim
` }],
};

// Placas de mentira: Web Serial e Web Bluetooth
const placasFalsas = `
window.__enviado = [];
const enc = new TextEncoder(), dec = new TextDecoder();
Object.defineProperty(navigator, "serial", { configurable: true, value: { addEventListener() {}, async requestPort() {
  let ctrl;
  const readable = new ReadableStream({ start(c) { ctrl = c; } });
  return { async open() { setTimeout(() => { ctrl.enqueue(enc.encode("OLA DO ")); ctrl.enqueue(enc.encode("ARDUINO\\r\\nSEGUNDA\\n")); }, 100); },
    readable, writable: new WritableStream({ write(b) { __enviado.push("usb:" + dec.decode(b)); } }), async close() {} };
} } });
Object.defineProperty(navigator, "bluetooth", { configurable: true, value: { async requestDevice(o) {
  const ouvintes = [];
  const entrada = { properties: { notify: true }, async startNotifications() { setTimeout(() => ouvintes.forEach((f) => f({ target: { value: new DataView(enc.encode("OLA ESP32\\n").buffer) } })), 100); }, addEventListener(_, f) { ouvintes.push(f); } };
  const saida = { properties: { write: true }, async writeValue(b) { __enviado.push("ble:" + dec.decode(b)); } };
  return { addEventListener() {}, removeEventListener() {}, gatt: { async connect() { return { async getPrimaryService() { return { async getCharacteristics() { return [saida, entrada]; } }; } }; }, disconnect() {} } };
} } });
`;
writeFileSync("/tmp/teste5b.html", `<!doctype html><meta charset=utf-8><body style="margin:0"><div id="app" style="position:fixed;inset:0;width:400px;height:900px"></div><script>${placasFalsas}</script><script>${mapa}</script><script>${rt}</script><script>
window.saida = []; window.erros = [];
window.r = new PseudoApps.AppRunner(document.getElementById("app"), ${JSON.stringify(projeto)}, { print: (s) => saida.push(s), error: (d) => erros.push(d.text.split("\\n")[0] + " | " + d.parts.what) });
r.iniciar();
</script>`);

const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
const ctx = await b.newContext({ viewport: { width: 400, height: 900 }, permissions: ["geolocation", "camera", "microphone"], geolocation: { latitude: -3.7172, longitude: -38.5433 } });
const p = await ctx.newPage();
const js = []; p.on("pageerror", (e) => js.push(e.message));
await p.goto("file:///tmp/teste5b.html");
await p.waitForTimeout(1500);
// sensores de movimento
await p.evaluate(() => {
  dispatchEvent(new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity: { x: 30, y: 5, z: 9.8 } }));
  const ev = new DeviceOrientationEvent("deviceorientation", { alpha: 270, beta: 10, gamma: -5, absolute: true });
  dispatchEvent(ev);
  dispatchEvent(new DeviceOrientationEvent("deviceorientationabsolute", { alpha: 270, beta: 10, gamma: -5, absolute: true }));
});
await p.click("text=Testar");
await p.waitForTimeout(4500);
// toca no marcador do mapa
const m = p.locator(".leaflet-interactive").first();
if (await m.count()) await m.click({ force: true });
await p.waitForTimeout(400);
await p.screenshot({ path: "/tmp/teste5b.png" });
const res = await p.evaluate(() => ({ saida, erros, enviado: __enviado }));
console.log(res.saida.join("\n"));
console.log("enviado:", JSON.stringify(res.enviado));
console.log("erros:", res.erros, "js:", js);
const tem = (s) => res.saida.some((x) => x.startsWith(s));
const esperado = ["distancia", "chacoalhou", "gps", "microfone", "bussola", "conectou", "arduino\tOLA DO ARDUINO", "arduino\tSEGUNDA", "esp32\tOLA ESP32", "foto\tdata:image", "scratch inicio\t10", "scratch mandou\tpulou", "scratch pontos\t11", "scratch mudou\t99", "video\tblob:", "marcador\tCentro"];
const faltou = esperado.filter((e) => !tem(e));
console.log(faltou.length ? "FALTOU: " + faltou.join(", ") : "TUDO OK");
await b.close();
process.exit(faltou.length || res.erros.length || js.length ? 1 : 0);
