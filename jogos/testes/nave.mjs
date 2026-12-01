// Testa as 8 fases da Nave: a solução de referência vence em pt, en e es, também passando pelos
// blocos; as fases sorteadas vencem em 30 sorteios; e os erros comuns realmente falham.
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica-nave.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" }, external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

function rodar(fase, codigo, semente = 1) {
  const mundo = new L.MundoNave(fase.dados, semente);
  let fim = false;
  const ctl = {
    comando: (_n, acao) => { if (fim) return; const r = acao(); if (r === "falhou" || mundo.venceu()) fim = true; },
    sensor: (_n, v) => v,
    velocidade: () => 1,
  };
  const vm = Pseudo.create({ extensions: L.extensoesNave(ctl, () => ({}), () => mundo) });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros, [], "erros ao ler: " + JSON.stringify(erros.map((e) => e.parts?.what)));
  vm.start();
  for (let i = 0; i < 20000 && vm.running && !fim; i++) vm.step(1 / 60);
  return mundo;
}
const exts = L.extensoesNave({ comando: () => {}, sensor: () => {}, velocidade: () => 1 }, () => ({}), () => new L.MundoNave(L.FASES_NAVE[0].dados));

for (const fase of L.FASES_NAVE) {
  const sementes = fase.dados.sorteio || Array.isArray(fase.dados.inicio[0]) ? Array.from({ length: 30 }, (_, i) => i * 7919 + 1) : [1];
  for (const lang of ["pt", "en", "es"]) {
    test(`nave fase ${fase.numero} (${lang})`, () => {
      const tr = Pseudo.translate(fase.solucao, lang, { extensions: exts, lang: "pt" });
      assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
      for (const s of sementes) {
        const m = rodar(fase, tr.value, s);
        assert.ok(m.venceu() && !m.falha, `não venceu (semente ${s}): ${m.falha ?? ""} em ${m.x},${m.y}`);
      }
    });
  }
  test(`nave fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: exts });
    assert.ok(b.ok && b.livres === 0, "virou bloco livre");
    const c = L.blocosParaCodigo(b.state, { lang: "pt", extensions: exts });
    assert.ok(rodar(fase, c.code, 3).venceu());
  });
}
const F = (n) => L.FASES_NAVE[n - 1];
const corpo = (s) => `quando inicio faca\n${s}\nfim`;
test("nave: erros comuns falham", () => {
  assert.match(rodar(F(3), corpo("mover_x(5)\nmover_y(5)")).falha, /asteroide/);
  assert.match(rodar(F(1), corpo("ir_para(9, 0)")).falha, /mapa/);
  assert.match(rodar(F(7), corpo("abastecer()")).falha, /derramou/);
  assert.match(rodar(F(7), corpo("mover_x(8)")).falha, /combustível/);
  // hangar escrito à mão não serve para todos os sorteios
  const fixo = corpo("ir_para(0, 3)\ncoletar()\nir_para(-3, -3)");
  assert.ok([1, 2, 3, 4, 5].some((s) => !rodar(F(4), fixo, s).venceu()));
  // na fase 8, ignorar o lixo bate em algum sorteio
  const so = corpo("enquanto x() < 4 faca\nse sensor() == \"asteroide\" entao\nmover_y(1)\nsenao\nmover_x(1)\nfim\nfim");
  assert.ok(Array.from({ length: 30 }, (_, i) => i * 31 + 2).some((s) => rodar(F(8), so, s).falha));
});
