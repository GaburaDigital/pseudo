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
export { criarToolbox } from ${JSON.stringify(cwd + "/editor/blocos/index.ts")};
export { Registry } from ${JSON.stringify(cwd + "/src/registry.ts")};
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

test("campos de número e texto ficam por baixo do repórter (sombra)", () => {
  const r = codigoParaBlocos("local x = 5\nescreva(x + 1)\nescreva(\"oi\")\n", { lang: "pt", extensions: exts });
  assert.ok(r.ok);
  const ws = new Blockly.Workspace();
  Blockly.serialization.workspaces.load(r.state, ws);
  const soma = ws.getAllBlocks(false).find((b) => b.type === "pz_arith");
  // "x" é variável (bloco) com um campo guardado por baixo; "1" é só o campo
  assert.equal(soma.getInputTargetBlock("A").type, "pz_var");
  assert.ok(soma.getInput("A").connection.getShadowState());
  assert.ok(soma.getInputTargetBlock("B").isShadow());
  const topo = ws.getTopBlocks(false).length;
  // solta um repórter no lugar do "1": o campo não pula para fora
  const rep = ws.newBlock("pz_var"); rep.setFieldValue("y", "NOME");
  soma.getInput("B").connection.connect(rep.outputConnection);
  assert.equal(ws.getTopBlocks(false).length, topo);
  // tira o repórter: o campo volta
  rep.unplug();
  assert.ok(soma.getInputTargetBlock("B")?.isShadow());
  assert.equal(soma.getInputTargetBlock("B").getFieldValue("NUM"), "1");
  ws.dispose();
});

test("paleta: todo bloco vira código válido, com frase e sem menu de funções irmãs", () => {
  for (const lang of ["pt", "en", "es"]) {
    const reg = new M.Registry(exts);
    M.ATUAL.reg = reg; M.ATUAL.lang = lang;
    const tb = M.criarToolbox(reg, lang);
    const nomes = tb.contents.map((c) => c.name);
    // Operadores, Texto e Matemática numa categoria só; Arquivos dentro de Entrada e saída
    assert.equal(nomes.filter((n) => /^(Texto|Text|Matemática|Math|Matemáticas|Arquivos|Files|Archivos)$/.test(n)).length, 0, nomes.join(","));
    for (const c of tb.contents) {
      for (const b of c.contents.filter((x) => x.kind === "block" && !["pz_break", "pz_continue", "pz_campo", "pz_campo_chave"].includes(x.type))) {
        const ws = new Blockly.Workspace();
        const { kind, ...estado } = b;
        const bloco = Blockly.serialization.blocks.append(estado, ws);
        if (b.type === "pz_call" || b.type === "pz_callS") {
          // tem frase (ou é o menu de matemática): nada de "modulo.funcao(...)" com lista
          assert.ok(!bloco.getField("FN_ID") || b.extraState.id.startsWith("math."), b.extraState.id);
          assert.ok(!bloco.getInput("CAB") || b.extraState.id.startsWith("math.") || !b.extraState.id, lang + ": sem frase: " + b.extraState.id);
        }
        // monta um programa com o bloco (comando direto; repórter dentro de "escreva")
        let alvo = estado;
        if (bloco.outputConnection) alvo = { type: "pz_callS", extraState: { fn: "", id: "print", n: 1 }, inputs: { A0: { block: estado } } };
        else if (!bloco.previousConnection) alvo = estado;
        ws.dispose();
        const r = blocosParaCodigo({ blocks: { languageVersion: 0, blocks: [alvo] } }, { lang, extensions: exts });
        // as variáveis de exemplo (x, pontos, numeros...) são criadas antes, para o código conferir
        const VARS = { pt: "local x, n, a, b, obj, pontos, numeros, nome, jogador, desenho = 1, 1, 1, 1, {}, 0, {1}, \"\", {}, {}\nlocal funcao dobro(n) retorne n fim\n", en: "local x, n, a, b, obj, score, numbers, name, player, drawing, points = 1, 1, 1, 1, {}, 0, {1}, \"\", {}, {}, {}\nlocal function double(n) return n end\n", es: "local x, n, a, b, obj, puntos, numeros, nombre, jugador, dibujo = 1, 1, 1, 1, {}, 0, {1}, \"\", {}, {}\nlocal funcion doble(n) retornar n fin\n" };
        const corpo = r.code.split("\n").filter((l) => !l.startsWith("--!")).join("\n");
        const d = Pseudo.check(VARS[lang] + corpo, { lang, extensions: exts });
        assert.equal(d.length, 0, lang + " " + JSON.stringify(b).slice(0, 160) + "\n" + corpo + "\n" + String(JSON.stringify(d[0])).slice(0, 300));
        // e o código volta para os mesmos blocos
        const ida = codigoParaBlocos(VARS[lang] + corpo, { lang, extensions: exts });
        assert.ok(ida.ok, corpo);
      }
    }
  }
  M.ATUAL.lang = "pt";
});

test("velocidade e espessura: comando na paleta, repórter sem número", () => {
  M.ATUAL.reg = new M.Registry(exts); M.ATUAL.lang = "pt";
  const r = codigoParaBlocos("velocidade(5)\nescreva(velocidade())\nespessura_caneta(3)\n", { lang: "pt", extensions: exts });
  const ws = new Blockly.Workspace();
  Blockly.serialization.workspaces.load(r.state, ws);
  const textos = ws.getAllBlocks(true).filter((b) => b.type.startsWith("pz_call")).map((b) => b.type + ":" + b.inputList.flatMap((i) => i.fieldRow.map((f) => f.getText())).join(" ").trim());
  ws.dispose();
  assert.deepEqual(textos, ["pz_callS:mude a velocidade para", "pz_callS:escreva", "pz_call:velocidade", "pz_callS:mude a espessura da caneta para"]);
});

test("colidiu e distancia na tela", () => {
  const out = [];
  const libs = new M.IdeLibs({ canvas: fakeCanvas(), overlay: fakeCanvas() });
  const vm = Pseudo.create({ extensions: libs.extensions, host: { print: (t) => out.push(t) } });
  vm.load("escreva(tela.colidiu(0, 0, 10, 10, 5, 5, 10, 10), tela.colidiu(0, 0, 10, 10, 20, 0, 5, 5), tela.distancia(0, 0, 3, 4))");
  vm.start(); vm.step();
  assert.deepEqual(out, ["verdadeiro\tfalso\t5"].map((x) => x.replace("verdadeiro", "true").replace("falso", "false")));
  const lu = Pseudo.toLuau("escreva(tela.distancia(0, 0, 3, 4))", { extensions: libs.extensions });
  assert.match(lu.value, /math\.sqrt\(\(3 - 0\) \^ 2 \+ \(4 - 0\) \^ 2\)/);
});
