// Testa as 8 fases da Abelha: a solução vence em pt, en e es e pelos blocos (a fase 8 em 30 sorteios
// de néctar), e os erros comuns falham.
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica-abelha.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" }, external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

function rodar(fase, codigo, semente = 1) {
  const m = new L.MundoAbelha(fase.dados, semente);
  let fim = false;
  const ctl = { comando: (_n, a) => { if (fim) return; const r = a(); if (r === "falhou" || m.venceu()) fim = true; }, sensor: (_n, v) => v, velocidade: () => 1 };
  const vm = Pseudo.create({ extensions: L.extensoesAbelha(ctl, () => ({}), () => m) });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros, [], JSON.stringify(erros.map((e) => e.parts?.what)));
  vm.start();
  for (let i = 0; i < 20000 && vm.running && !fim; i++) vm.step(1 / 60);
  return m;
}
const exts = L.extensoesAbelha({ comando: () => {}, sensor: () => {}, velocidade: () => 1 }, () => ({}), () => new L.MundoAbelha({ gotas: [1] }));
for (const fase of L.FASES_ABELHA) {
  const sementes = fase.dados.somar ? Array.from({ length: 30 }, (_, i) => i * 7717 + 3) : [1];
  for (const lang of ["pt", "en", "es"]) {
    test(`abelha fase ${fase.numero} (${lang})`, () => {
      const tr = Pseudo.translate(fase.solucao, lang, { extensions: exts, lang: "pt" });
      assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
      for (const s of sementes) { const m = rodar(fase, tr.value, s); assert.ok(m.venceu() && !m.falha, `não venceu (${s}): ${m.falha ?? ""}`); }
    });
  }
  test(`abelha fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: exts });
    assert.ok(b.ok && b.livres === 0, "virou bloco livre");
    assert.ok(rodar(fase, L.blocosParaCodigo(b.state, { lang: "pt", extensions: exts }).code, 9).venceu());
  });
}
const F = (n) => L.FASES_ABELHA[n - 1];
const corpo = (s) => `quando inicio faca\n${s}\nfim`;
test("abelha: erros comuns falham", () => {
  assert.match(rodar(F(1), corpo("voar_para_flor(9)")).falha, /não existe/);
  assert.match(rodar(F(4), corpo("para i = 1, 10 faca\nvoar_para_flor(i)\ncoletar()\nfim")).falha, /não tem néctar/);
  assert.match(rodar(F(5), corpo("para i = 1, 5 faca\nvoar_para_flor(i)\ncoletar()\nfim")).falha, /fechada/);
  // ler o néctar sem voar até as flores dá 0
  assert.match(rodar(F(8), corpo("local total = 0\npara i = 1, 6 faca\ntotal = total + nectar_aqui()\nfim\nguardar_mel(total)")).falha, /colmeia contou/);
  assert.match(rodar(F(8), corpo("voar_para_flor(1)\nguardar_mel(3)")).falha, /só se guarda na colmeia/);
  // número escrito à mão não serve para todos os sorteios
  assert.ok([1, 2, 3, 4, 5].some((s) => !rodar(F(8), corpo("guardar_mel(18)"), s).venceu()));
});
