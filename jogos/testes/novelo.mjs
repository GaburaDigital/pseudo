// Testa as 8 fases do Novelo: a solução desenha exatamente a figura (pt, en, es e pelos blocos),
// e desenhos errados não passam.
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica-novelo.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" }, external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

function desenhar(fase, codigo) {
  const f = L.figuraDe(fase);
  const m = new L.MundoNovelo(f.x0, f.y0, f.h0);
  const ctl = { comando: (_n, a) => { a(); }, sensor: (_n, v) => v, velocidade: () => 1 };
  const vm = Pseudo.create({ extensions: L.extensoesNovelo(ctl, () => ({}), () => m) });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros, [], JSON.stringify(erros.map((e) => e.parts?.what)));
  vm.start();
  for (let i = 0; i < 5000 && vm.running; i++) vm.step(1 / 60);
  const certo = fase.dados.livre ? m.segs.length >= 6 && L.temLacoAninhado(codigo) && !m.falha : L.igual(m.segs, f.segs);
  return { m, certo, alvo: f.segs };
}
const exts = L.extensoesNovelo({ comando: () => {}, sensor: () => {}, velocidade: () => 1 }, () => ({}), () => new L.MundoNovelo());
for (const fase of L.FASES_NOVELO) {
  for (const lang of ["pt", "en", "es"]) {
    test(`novelo fase ${fase.numero} (${lang})`, () => {
      const tr = Pseudo.translate(fase.solucao, lang, { extensions: exts, lang: "pt" });
      assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
      const r = desenhar(fase, tr.value);
      assert.ok(r.certo && !r.m.falha, `desenho errado: ${r.m.falha ?? ""} (${r.m.segs.length} traços, alvo ${r.alvo.length})`);
    });
  }
  test(`novelo fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: exts });
    assert.ok(b.ok && b.livres === 0);
    assert.ok(desenhar(fase, L.blocosParaCodigo(b.state, { lang: "pt", extensions: exts }).code).certo);
  });
}
const F = (n) => L.FASES_NOVELO[n - 1];
const corpo = (s) => `quando inicio faca\n${s}\nfim`;
test("novelo: desenhos errados não passam", () => {
  assert.ok(!desenhar(F(2), corpo("repita 4 vezes\navance(150)\ndireita(80)\nfim")).certo, "ângulo errado");
  assert.ok(!desenhar(F(2), corpo("repita 3 vezes\navance(150)\ndireita(90)\nfim")).certo, "faltou um lado");
  assert.ok(!desenhar(F(5), corpo("avance(390)")).certo, "linha sem pontilhado");
  assert.ok(!desenhar(F(8), corpo("repita 8 vezes\navance(50)\ndireita(45)\nfim")).certo, "sem laço dentro de laço");
  // a mesma figura percorrida em outra ordem também vale (a comparação não depende da ordem)
  assert.ok(desenhar(F(1), corpo("avance(120)\ndireita(90)\navance(120)\ndireita(180)\navance(120)\nesquerda(90)\navance(120)")).certo);
  assert.match(desenhar(F(1), corpo("avance(900)")).m.falha, /tapete/);
});
