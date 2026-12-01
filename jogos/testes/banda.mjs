// Testa as 8 fases da Banda do Papi: a solução vence em pt, en e es e pelos blocos, o show livre
// (fase 8) com teclas, os nomes das notas e os erros comuns.
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica-banda.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" }, external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

/** Roda o código; `teclas` = teclas tocadas depois do início (show livre). */
function rodar(fase, codigo, teclas = []) {
  const m = new L.MundoBanda(fase.dados);
  m.funcoes = L.contarFuncoes(codigo);
  let fim = false;
  const ctl = { comando: (_n, a) => { if (fim) return; const r = a(); if (r === "falhou" || m.venceu()) fim = true; }, sensor: (_n, v) => v, velocidade: () => 1 };
  const vm = Pseudo.create({ extensions: L.extensoesBanda(ctl, () => ({}), () => m) });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros, [], JSON.stringify(erros.map((e) => e.parts?.what)));
  vm.start();
  for (let i = 0; i < 600 && !fim; i++) vm.step(1 / 60);
  for (const k of teclas) {
    if (fim) break;
    m.ultimaTecla = k;
    vm.emit("key", k);
    for (let i = 0; i < 120 && !fim; i++) vm.step(1 / 60);
  }
  return m;
}
const exts = L.extensoesBanda({ comando: () => {}, sensor: () => {}, velocidade: () => 1 }, () => ({}), () => new L.MundoBanda({ alvo: "1" }));
const TECLAS = ["1", "2", "1", "2", "1", "2", "1", "2"];
for (const fase of L.FASES_BANDA) {
  const teclas = fase.dados.livre ? TECLAS : [];
  for (const lang of ["pt", "en", "es"]) {
    test(`banda fase ${fase.numero} (${lang})`, () => {
      const tr = Pseudo.translate(fase.solucao, lang, { extensions: exts, lang: "pt" });
      assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
      const m = rodar(fase, tr.value, teclas);
      assert.ok(m.venceu() && !m.falha, `não venceu: ${m.falha ?? m.quaseLa()}`);
    });
  }
  test(`banda fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: exts });
    assert.ok(b.ok && b.livres === 0, "virou bloco livre");
    assert.ok(rodar(fase, L.blocosParaCodigo(b.state, { lang: "pt", extensions: exts }).code, teclas).venceu());
  });
  test(`banda fase ${fase.numero}: cabe no limite e o código inicial não vence sozinho`, () => {
    const r = Pseudo.parse(fase.solucao, { lang: "pt", extensions: exts });
    let n = 0;
    const visitar = (b) => b?.body?.forEach((s) => { if (s.kind !== "When") n++; if (s.kind === "If") { s.clauses.forEach((c) => visitar(c.body)); visitar(s.else); } else if (s.kind === "LocalFunction" || s.kind === "FunctionDecl") visitar(s.func.body); else if (s.body) visitar(s.body); });
    visitar(r.value.block);
    assert.ok(n <= fase.limite, `solução tem ${n} comandos, limite ${fase.limite}`);
    if (!fase.inicial.includes("___")) assert.ok(!rodar(fase, fase.inicial, teclas).venceu(), "o código inicial já vence");
  });
}
const F = (n) => L.FASES_BANDA[n - 1];
const corpo = (s) => `quando inicio faca\n${s}\nfim`;
test("banda: notas por número e por nome", () => {
  for (const [v, n] of [[1, 1], [8, 8], ["dó", 1], ["do", 1], ["Ré", 2], ["fa", 4], ["sol", 5], ["lá", 6], ["si", 7], ["dó2", 8], ["C", 1], ["G", 5], ["3", 3]]) assert.strictEqual(L.notaDe(v), n, String(v));
  for (const v of [0, 9, 1.5, "xa", "", null]) assert.strictEqual(L.notaDe(v), null, String(v));
  assert.strictEqual(L.pecaDe("Caixa"), "caixa");
  assert.ok(rodar(F(1), corpo('tocar("dó")\ntocar(1)\ntocar("sol")\ntocar(5)\ntocar("lá")\ntocar(6)\ntocar("sol")')).venceu());
});
test("banda: erros comuns falham", () => {
  assert.match(rodar(F(1), corpo("tocar(1)\ntocar(2)")).falha, /O som 2 devia ser dó \(1\), mas tocou ré \(2\)/);
  assert.match(rodar(F(1), corpo("tocar(9)")).falha, /não existe/);
  assert.match(rodar(F(3), corpo('bater("tambor")')).falha, /não tem/);
  assert.match(rodar(F(1), corpo("tocar(1)\ntocar(1)\ntocar(5)\ntocar(5)\ntocar(6)\ntocar(6)\ntocar(5)\ntocar(1)")).falha ?? "", /^$/); // vence antes do som extra
  const m = rodar(F(2), corpo("tocar(1)\ntocar(2)\ntocar(3)"));
  assert.ok(!m.venceu() && /Faltaram 5/.test(m.quaseLa()));
  // show: uma tecla só não basta; sem funções também não
  assert.ok(!rodar(F(8), F(8).solucao, ["1", "1", "1", "1", "1", "1", "1"]).venceu());
  const s = rodar(F(8), 'quando tecla("1") faca\ntocar(1)\ntocar(2)\nfim\nquando tecla("2") faca\ntocar(3)\nfim', TECLAS);
  assert.ok(!s.venceu() && /funções/.test(s.quaseLa()));
});
test("banda: WAV tem cabeçalho certo", async () => {
  const b = L.wav(new Float32Array([0, 0.5, -0.5, 1]), 44100);
  const buf = Buffer.from(await b.arrayBuffer());
  assert.strictEqual(buf.toString("ascii", 0, 4), "RIFF");
  assert.strictEqual(buf.length, 44 + 8);
});
