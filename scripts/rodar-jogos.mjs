import { build } from "esbuild";
import { pathToFileURL } from "node:url";
await build({ stdin: { contents: `export { IdeLibs } from "./editor/libs.ts"; export { EXEMPLOS } from "./editor/exemplos.ts"; export * from "./src/index.ts";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: "/tmp/ide-test.mjs", loader: { ".luau": "text" }, logLevel: "error" });
const M = await import(pathToFileURL("/tmp/ide-test.mjs").href);
const calls = { n: 0 };
const fakeCtx = new Proxy({}, { get: (_t, k) => (k === "getImageData" ? () => ({}) : k === "measureText" ? () => ({ width: 100 }) : () => { calls.n++; }), set: () => true });
const fakeCanvas = () => ({ width: 0, height: 0, getContext: () => fakeCtx });
for (const [name, code] of Object.entries(M.EXEMPLOS)) {
  const libs = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() });
  libs.reset();
  const out = [];
  const vm = M.create({ extensions: libs.extensions, limits: "aula", host: { print: (t) => out.push(t) } });
  const d = vm.load("--!idioma pt\n" + code);
  if (d.length) { console.log("LOAD ERR", name, d[0].text); continue; }
  vm.start();
  const keys = ["right", "down", "left", "up", "space"];
  let frames = 0, ms = 0, maxMs = 0;
  for (let f = 0; f < 60 * 40 && libs.isActive(vm); f++) {
    if (f % 45 === 0) { const k = keys[(f / 45) % keys.length]; libs.keyDown(vm, k); }
    if (f % 45 === 20) for (const k of keys) libs.keyUp(vm, k);
    calls.n = 0;
    const t = performance.now();
    libs.tick(vm, 1 / 60);
    const dt = performance.now() - t;
    if (f > 5) { ms += dt; maxMs = Math.max(maxMs, dt); }
    frames++;
    if (vm.diagnostics.length) break;
  }
  const js = vm.diagnostics.length ? "ERRO " + vm.diagnostics[0].text.split("\n").slice(0, 3).join(" | ") : "ok";
  console.log(name.padEnd(42), js, `| quadros ${frames}, média ${(ms / Math.max(1, frames - 6)).toFixed(2)} ms, pior ${maxMs.toFixed(1)} ms, desenhos/quadro ${calls.n}`, out.slice(0, 2).join(" / "));
}
