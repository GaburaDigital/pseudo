// Testa as 8 fases do Labirinto: a solução de referência chega à semente em pt, en e es,
// escrita em código e passada pelos blocos (código → blocos → código).
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" },
  external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

function rodar(fase, codigo, semente = 1) {
  const mundo = new L.Mundo(fase.dados, semente);
  let fim = false, comandos = 0;
  const ctl = {
    comando: (_n, acao) => { comandos++; if (fim) return; const r = acao(); if (r === "falhou" || mundo.chegou()) fim = true; return undefined; },
    sensor: (_n, v) => v,
    velocidade: () => 1,
  };
  const exts = L.extensoesLabirinto(ctl, () => ({}), () => mundo);
  const vm = Pseudo.create({ extensions: exts });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros, [], "erros ao ler: " + JSON.stringify(erros));
  vm.start();
  for (let i = 0; i < 20000 && vm.running && !fim; i++) vm.step(1 / 60);
  return { mundo, comandos };
}
const extsVazias = L.extensoesLabirinto({ comando: () => {}, sensor: () => {}, velocidade: () => 1 }, () => ({}), () => new L.Mundo(L.FASES[0].dados));

for (const fase of L.FASES) {
  for (const lang of ["pt", "en", "es"]) {
    test(`labirinto fase ${fase.numero} (${lang})`, () => {
      const tr = Pseudo.translate(fase.solucao, lang, { extensions: extsVazias, lang: "pt" });
      assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
      const sementes = fase.dados.sorteado ? [1, 2, 3, 42, 777, 2026] : [1];
      for (const s of sementes) {
        const { mundo } = rodar(fase, tr.value, s);
        assert.ok(mundo.chegou() && !mundo.bateu, `não chegou (semente ${s}) em ${mundo.x},${mundo.y}`);
      }
    });
  }
  test(`labirinto fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: extsVazias });
    assert.ok(b.ok && b.livres === 0, "virou bloco livre: " + JSON.stringify(b.diagnostics));
    const c = L.blocosParaCodigo(b.state, { lang: "pt", extensions: extsVazias });
    const { mundo } = rodar(fase, c.code, 5);
    assert.ok(mundo.chegou());
  });
}
test("labirinto: bater na parede para o Fred", () => {
  const { mundo } = rodar(L.FASES[1], "quando inicio faca\n    virar_esquerda()\n    andar()\nfim");
  assert.ok(mundo.bateu && !mundo.chegou());
});
