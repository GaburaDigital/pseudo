// Ida e volta código → blocos → código, sem tela (Blockly sem renderizar).
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtempSync, writeFileSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), "pseudo-blocos-"));
writeFileSync(join(dir, "entry.ts"), `
export * as Blockly from "blockly/core";
export { IdeLibs } from ${JSON.stringify(cwd + "/editor/libs.ts")};
export { TOPICS } from ${JSON.stringify(cwd + "/editor/ajuda-conteudo.ts")};
export { EXEMPLOS } from ${JSON.stringify(cwd + "/editor/exemplos.ts")};
export * from ${JSON.stringify(cwd + "/editor/blocos/definicoes.ts")};
export * from ${JSON.stringify(cwd + "/editor/blocos/conversao.ts")};
export { Pseudo } from ${JSON.stringify(cwd + "/src/index.ts")};
`);
await build({ entryPoints: [join(dir, "entry.ts")], bundle: true, format: "cjs", platform: "node", outfile: join(cwd, "node_modules/.cache-blocos.cjs"), loader: { ".luau": "text" }, logLevel: "error", external: ["blockly", "blockly/*", "@blockly/*", "jsdom"] });
const M = await import(pathToFileURL(join(cwd, "node_modules/.cache-blocos.cjs")).href);
const { Blockly, registrarBlocos, codigoParaBlocos, blocosParaCodigo, CARREGANDO, Pseudo, EXEMPLOS } = M;
registrarBlocos();

const fakeCtx = new Proxy({}, { get: (_t, k) => (k === "getImageData" ? () => ({}) : k === "measureText" ? () => ({ width: 80 }) : () => {}), set: () => true });
const fakeCanvas = () => ({ width: 0, height: 0, getContext: () => fakeCtx });
const exts = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() }).extensions;

const programasTeste = {};
for (const f of readdirSync(join(cwd, "tests/programas")).filter((f) => f.endsWith(".pseudo"))) programasTeste[f] = readFileSync(join(cwd, "tests/programas", f), "utf8");
const ajuda = {};
const walk = (list, path) => {
  for (const t of list) {
    (t.body ?? []).forEach((b, i) => { if (typeof b === "object" && "code" in b) ajuda[path + t.title + " #" + i] = "--!idioma pt\n" + b.code; });
    if (t.children) walk(t.children, path + t.title + " › ");
  }
};
walk(M.TOPICS, "ajuda: ");

/** Normaliza: formata, tira linhas em branco e parênteses redundantes não importam (compara a AST em Luau). */
function luau(code) {
  const r = Pseudo.toLuau(code, { extensions: exts });
  assert.ok(r.ok, "não compilou:\n" + code + "\n" + JSON.stringify(r.diagnostics?.[0]?.message));
  return r.value.replace(/--\[\[[\s\S]*?\]\]/g, "").split("\n").filter((l) => l.trim() && !/^\s*--/.test(l)).map((l) => l.replace(/\s+--.*$/, "").trim()).join("\n")
    .replace(/[()]/g, "");
}
function comentarios(code) {
  return [...code.matchAll(/--(?!!)(?:\[\[([\s\S]*?)\]\]|(.*))/g)].flatMap((m) => (m[1] ?? m[2]).split("\n")).map((t) => t.trim()).filter(Boolean).sort();
}

function idaEVolta(nome, code, lang) {
  const a = codigoParaBlocos(code, { lang, extensions: exts });
  assert.ok(a.ok, nome + ": " + JSON.stringify(a.diagnostics));
  // carrega num workspace de verdade (valida os blocos) e salva de novo
  const ws = new Blockly.Workspace();
  CARREGANDO.ativo = true;
  Blockly.serialization.workspaces.load(a.state, ws);
  CARREGANDO.ativo = false;
  const salvo = Blockly.serialization.workspaces.save(ws);
  ws.dispose();
  const b = blocosParaCodigo(salvo, { lang: a.lang, extensions: exts });
  assert.equal(b.diagnostics.length, 0, nome + ": " + JSON.stringify(b.diagnostics[0]?.message) + "\n" + b.code);
  assert.equal(b.vazios, 0, nome + ": encaixes vazios");
  assert.equal(luau(b.code), luau(code), nome);
  assert.deepEqual(comentarios(b.code), comentarios(code), nome + ": comentários");
  return a;
}

const casos = { ...EXEMPLOS, ...programasTeste, ...ajuda };
for (const [nome, code] of Object.entries(casos)) {
  test("blocos ida e volta: " + nome, () => {
    const a = idaEVolta(nome, code);
    // também nos outros idiomas
    for (const lang of ["en", "es"]) {
      const t = Pseudo.translate(code, lang, { extensions: exts });
      assert.ok(t.ok);
      idaEVolta(nome + " (" + lang + ")", t.value, lang);
    }
    if (process.env.VERBOSE) console.log(nome, "livres:", a.livres);
  });
}

test("texto com aspas e quebra de linha", () => {
  idaEVolta("aspas", 'escreva("ele disse \\"oi\\"\\n" .. "x")\n');
});
test("precedência", () => {
  idaEVolta("prec", "local a = (1 + 2) * 3\nlocal b = 2 ^ (1 + 1)\nlocal c = -(2 ^ 2)\nlocal d = (-2) ^ 2\nlocal e2 = nao (a == b)\nlocal f = 1 - (2 - 3)\nlocal g = (\"a\"):upper()\n");
});
