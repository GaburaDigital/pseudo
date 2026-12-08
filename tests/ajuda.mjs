// Confere todos os exemplos da ajuda: leitura nos 3 idiomas e execução sem erro.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "pseudo-ajuda-"));
writeFileSync(join(dir, "entry.ts"), `
export { IdeLibs } from ${JSON.stringify(process.cwd() + "/editor/libs.ts")};
export { TOPICS, DESC } from ${JSON.stringify(process.cwd() + "/editor/ajuda-conteudo.ts")};
export { EXEMPLOS } from ${JSON.stringify(process.cwd() + "/editor/exemplos.ts")};
export * from ${JSON.stringify(process.cwd() + "/src/index.ts")};
`);
await build({ entryPoints: [join(dir, "entry.ts")], bundle: true, format: "esm", platform: "node", outfile: join(dir, "ide.mjs"), loader: { ".luau": "text" }, logLevel: "error" });
const M = await import(pathToFileURL(join(dir, "ide.mjs")).href);

// tela falsa (no Node não existe canvas)
const fakeCtx = new Proxy({}, { get: (_t, k) => (k === "getImageData" ? () => ({}) : k === "measureText" ? () => ({ width: 80 }) : () => {}), set: () => true });
const fakeCanvas = () => ({ width: 0, height: 0, getContext: () => fakeCtx });
const libs = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() });
const extensions = libs.extensions;

const examples = [];
const walk = (list, path) => {
  for (const t of list) {
    for (const b of t.body ?? []) if (typeof b === "object" && "code" in b) examples.push([path + t.title, b.code]);
    if (t.children) walk(t.children, path + t.title + " › ");
  }
};
walk(M.TOPICS, "");

test(`a ajuda tem exemplos (${examples.length})`, () => assert.ok(examples.length > 40));

for (const [where, code] of examples) {
  test(`exemplo em "${where}": ${code.split("\n")[0].slice(0, 40)}`, () => {
    const src = "--!idioma pt\n" + code;
    for (const lang of ["pt", "en", "es"]) {
      const r = lang === "pt" ? { ok: true, value: src } : M.translate(src, lang, { extensions });
      assert.ok(r.ok, `tradução ${lang}: ${r.diagnostics?.[0]?.text}`);
      const d = M.check(r.value, { extensions });
      assert.deepEqual(d.map((x) => x.text), [], `leitura em ${lang}`);
    }
    for (const lang of ["pt", "en", "es"]) {
      const code = lang === "pt" ? src : M.translate(src, lang, { extensions }).value;
      rodar(code, `execução em ${lang}`);
    }
  });
}

/** Roda como o editor: tick por quadro (modelo LÖVE), teclas simuladas, 20 s de jogo. */
function rodar(code, msg, segundos = 20) {
  let n = 0;
  const l = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() });
  l.reset();
  const vm = M.create({ extensions: l.extensions, limits: "aula", host: { print() {}, ask: () => String((n++ % 20) + 1), clone: () => undefined } });
  assert.deepEqual(vm.load(code).map((d) => d.text), [], msg + " (leitura)");
  vm.start();
  const keys = ["right", "down", "left", "up", "space"];
  for (let f = 0; f < 60 * segundos && l.isActive(vm); f++) {
    if (f % 40 === 0) l.keyDown(vm, keys[(f / 40) % keys.length]);
    if (f % 40 === 15) for (const k of keys) l.keyUp(vm, k);
    if (f === 30) l.mouseDown(vm, 100, 120);
    l.tick(vm, 1 / 60);
    if (vm.diagnostics.length) break;
  }
  assert.deepEqual(vm.diagnostics.map((d) => d.text), [], msg);
}

for (const [name, code] of Object.entries(M.EXEMPLOS)) {
  test(`exemplo do editor "${name}" roda nos 3 idiomas`, () => {
    const src = "--!idioma pt\n" + code;
    for (const lang of ["pt", "en", "es"]) {
      const r = lang === "pt" ? { ok: true, value: src } : M.translate(src, lang, { extensions });
      assert.ok(r.ok, r.diagnostics?.[0]?.text);
      rodar(r.value, `${name} em ${lang}`, 30);
    }
  });
}

test("toda função da referência tem descrição e existe no motor", () => {
  const cat = M.catalog({ extensions });
  const ids = new Set();
  for (const d of cat.globals) { ids.add(d.id); if (d.kind === "module") for (const m of d.members) ids.add(m.id); }
  const refs = [];
  const w = (list) => { for (const t of list) { for (const b of t.body ?? []) if (typeof b === "object" && "ref" in b) refs.push(...b.ref); if (t.children) w(t.children); } };
  w(M.TOPICS);
  for (const id of refs) { assert.ok(M.DESC[id], "sem descrição: " + id); assert.ok(ids.has(id), "não existe no motor: " + id); }
  for (const id of ids) if (!["next", "time"].includes(id) && !id.startsWith("screen") && cat.globals.find((g) => g.id === id)?.kind !== "module") assert.ok(M.DESC[id], "função sem descrição na ajuda: " + id);
});

// Valores de referência gerados com as mesmas fórmulas do turtle do CPython (Lib/turtle.py).
const PYTHON = {"avance(100)\nesquerda(90)\navance(50)": [100.0, 50.0, 90.0], "direita(45)\navance(80)\ncirculo(30, 90)": [98.995, -56.569, 45.0], "repita 5 vezes\n    avance(37)\n    esquerda(144)\nfim": [-0.0, 0.0, 0.0], "circulo(-25, 270, 7)\navance(10)": [-25.0, -15.0, 90.0], "esquerda(30)\navance(40)\naponte(direcao_para(-10, 90))": [34.641, 20.0, 122.527]};

test("tartaruga dá as mesmas posições e direções do turtle do Python", () => {
  for (const [prog, esperado] of Object.entries(PYTHON)) {
    for (const lang of ["pt", "en", "es"]) {
      const src = M.translate("--!idioma pt\nvelocidade(0)\n" + prog + "\nlocal x, y = posicao()\nescreva(x, y, direcao())", lang, { extensions }).value;
      const l = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() });
      l.reset();
      const out = [];
      const vm = M.create({ extensions: l.extensions, host: { print: (t) => out.push(t) } });
      assert.deepEqual(vm.load(src), []);
      vm.start();
      for (let i = 0; i < 100 && l.isActive(vm); i++) l.tick(vm, 1 / 60);
      const [x, y, h] = out[0].split("\t").map(Number);
      const r = (v) => Math.round(v * 1000) / 1000 + 0;
      assert.deepEqual([r(x), r(y), r(h) % 360], esperado.map((v) => v + 0), `${prog} (${lang})`);
    }
  }
});

test("nomes em inglês da tartaruga são os do Python", () => {
  const nomes = ["forward", "back", "left", "right", "goto", "setx", "sety", "setheading", "home", "circle", "dot", "stamp", "speed", "pensize", "pencolor", "fillcolor", "color", "begin_fill", "end_fill", "penup", "pendown", "isdown", "hideturtle", "showturtle", "isvisible", "shape", "write", "xcor", "ycor", "heading", "position", "distance", "towards", "clear", "reset", "bgcolor", "Turtle"];
  const d = M.check("--!language en\n" + nomes.map((n) => `local _${n} = ${n}`).join("\n"), { extensions });
  assert.deepEqual(d.map((x) => x.text), []);
});

// Exemplos das páginas de referência (um por função): rodam sem erro nos 3 idiomas
const { EXEMPLOS_REF, GRUPOS_REF } = await import(pathToFileURL(join(process.cwd(), "site/exemplos-ref.mjs")).href);
test("referência: toda função das bibliotecas tem exemplo, e todos rodam nos 3 idiomas", () => {
  const listados = new Set(Object.values(GRUPOS_REF).flatMap((g) => g.flatMap((s) => s[3])));
  for (const id of listados) assert.ok(EXEMPLOS_REF[id], "sem exemplo: " + id);
  // toda função de tartaruga, tela, som, arquivo, matemática, texto e lista tem exemplo
  const cat = M.catalog({ extensions });
  for (const g of cat.globals) {
    const ids = g.kind === "module" ? g.members.map((m) => m.id) : [g.id];
    for (const id of ids) if (/^(turtle|screen|sound|file|math|string|table)\./.test(id)) assert.ok(listados.has(id), "função sem exemplo na referência: " + id);
  }
  for (const [id, code] of Object.entries(EXEMPLOS_REF)) {
    const src = "--!idioma pt\n" + code;
    for (const lang of ["pt", "en", "es"]) {
      const r = lang === "pt" ? { ok: true, value: src } : M.translate(src, lang, { extensions });
      assert.ok(r.ok, id + " " + lang);
      rodar(r.value, `exemplo de ${id} em ${lang}`, 4);
    }
  }
});
