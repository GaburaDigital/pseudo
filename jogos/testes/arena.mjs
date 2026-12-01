// Testa as fases da Arena: a solução vence em várias sementes (o mundo tem sorteio), em pt/en/es
// e pelos blocos; o código inicial não vence; erros comuns perdem.
import { build } from "esbuild";
import test from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
const saida = "node_modules/.jogos-logica-arena.cjs";
await build({ entryPoints: ["jogos/testes/entrada-logica.ts"], bundle: true, format: "cjs", platform: "node", outfile: saida, loader: { ".luau": "text" }, external: ["blockly", "blockly/*"], logLevel: "error" });
const L = createRequire(import.meta.url)("../../" + saida);
const { Pseudo } = L;

/** Roda uma luta: o mundo e o programa avançam juntos, quadro a quadro (1/60 s). */
export function lutar(fase, codigo, semente = 1, colega = null) {
  const m = new L.MundoArena(fase.dados, semente, !!colega);
  const erroRun = [];
  const vm = Pseudo.create({ extensions: L.extensoesArena(L.esperarDireto, () => m, 0), stepsPerFrame: 2000, host: { finish: () => { m.terminou = true; }, error: (d) => erroRun.push(d.parts?.what) } });
  const erros = vm.load(codigo);
  assert.deepStrictEqual(erros.map((e) => e.parts?.what), []);
  let vm2 = null;
  if (colega) { vm2 = Pseudo.create({ extensions: L.extensoesArena(L.esperarDireto, () => m, 1) }); vm2.load(colega); vm2.start(); }
  vm.start();
  for (let i = 0; i < 60 * 100 && !m.fim(); i++) {
    vm.step(1 / 60);
    assert.deepStrictEqual(erroRun, []);
    vm2?.step(1 / 60);
    m.passo(1 / 60);
  }
  return m;
}
const exts = L.extensoesArena(L.esperarDireto, () => null, 0);
const SEMENTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
for (const fase of L.FASES_ARENA) {
  // o chefe tem sorte no meio: a solução precisa vencer pelo menos 7 de 10 lutas; as outras fases, todas
  const minimo = fase.numero === 8 ? 7 : SEMENTES.length;
  const semente = fase.numero === 8 ? 2 : 1;
  test(`arena fase ${fase.numero}: vence ${minimo} de ${SEMENTES.length} sorteios`, () => {
    const res = SEMENTES.map((s) => { const m = lutar(fase, fase.solucao, s); return m.venceu() ? "ok" : `semente ${s}: ${m.falha} (t=${m.t.toFixed(1)})`; });
    const ruins = res.filter((r) => r !== "ok");
    assert.ok(SEMENTES.length - ruins.length >= minimo, ruins.join("\n"));
  });
  for (const lang of ["en", "es"]) test(`arena fase ${fase.numero} (${lang})`, () => {
    const tr = Pseudo.translate(fase.solucao, lang, { extensions: exts, lang: "pt" });
    assert.ok(tr.ok, JSON.stringify(tr.diagnostics));
    assert.ok(lutar(fase, tr.value, semente).venceu());
  });
  test(`arena fase ${fase.numero}: blocos ida e volta`, () => {
    const b = L.codigoParaBlocos(fase.solucao, { lang: "pt", extensions: exts });
    assert.ok(b.ok && b.livres === 0, "virou bloco livre");
    assert.ok(lutar(fase, L.blocosParaCodigo(b.state, { lang: "pt", extensions: exts }).code, semente).venceu());
  });
  test(`arena fase ${fase.numero}: cabe no limite e o inicial não vence`, () => {
    const r = Pseudo.parse(fase.solucao, { lang: "pt", extensions: exts });
    let n = 0;
    const visitar = (b) => b?.body?.forEach((s) => { if (s.kind !== "When") n++; if (s.kind === "If") { s.clauses.forEach((c) => visitar(c.body)); visitar(s.else); } else if (s.kind === "LocalFunction" || s.kind === "FunctionDecl") visitar(s.func.body); else if (s.body) visitar(s.body); });
    visitar(r.value.block);
    assert.ok(n <= fase.limite, `solução tem ${n} comandos, limite ${fase.limite}`);
    if (!fase.inicial.includes("___")) {
      const v = SEMENTES.filter((s) => lutar(fase, fase.inicial, s).venceu()).length;
      assert.ok(v <= 3, `o código inicial vence ${v} de ${SEMENTES.length}`);
    }
  });
}

const F = (n) => L.FASES_ARENA[n - 1];
const corpo = (s) => `quando inicio faca\n${s}\nfim`;
test("arena: regras básicas", () => {
  // tiro errado não acerta; o programa que acaba sem vencer perde logo
  const m = lutar(F(1), corpo("atirar(90, 50)"), 1);
  assert.ok(!m.venceu() && /terminou antes/.test(m.falha), m.falha);
  // na Patrulha, bater na parede acaba a fase
  assert.match(lutar(F(4), corpo("mover(0, 100)\nenquanto verdadeiro faca\n    x()\nfim"), 1).falha, /parede/);
  // o escanear não vê através das caixas
  const w = new L.MundoArena({ jogador: [20, 50], inimigos: [{ tipo: "alvo", x: 80, y: 50 }], caixas: [[50, 50]] }, 1);
  assert.strictEqual(w.escanear(0, 0, 20), 0);
  const w2 = new L.MundoArena({ jogador: [20, 50], inimigos: [{ tipo: "alvo", x: 80, y: 50 }] }, 1);
  assert.strictEqual(w2.escanear(0, 0, 20), 60);
  assert.strictEqual(w2.direcaoPara(0, 20, 80), 90);
});
test("arena: duelo com o código de um colega", () => {
  const D = L.DUELO_ARENA;
  const parado = corpo("mover(0, 0)");
  const m = lutar(D, D.solucao, 1, parado);
  assert.ok(m.venceu(), m.falha ?? "");
  assert.strictEqual(m.robos[1].tipo, "colega");
});
