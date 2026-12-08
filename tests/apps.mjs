// PSEUDO apps sem navegador: componentes como objetos, eventos, tradução,
// blocos, arquivo para IA e importação.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";

const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), "pseudo-apps-"));
writeFileSync(join(dir, "e.ts"), `
export * as Blockly from "blockly/core";
export { extensaoParaChecar, paraPropriedade } from ${JSON.stringify(cwd + "/apps/executar.ts")};
export * from ${JSON.stringify(cwd + "/apps/modelo.ts")};
export * from ${JSON.stringify(cwd + "/apps/componentes.ts")};
export { gerarArquivoIA, lerArquivoProjeto } from ${JSON.stringify(cwd + "/apps/arquivos.ts")};
export { registrarBlocos, CARREGANDO, VERIFICADOR } from ${JSON.stringify(cwd + "/editor/blocos/definicoes.ts")};
export { codigoParaBlocos, blocosParaCodigo } from ${JSON.stringify(cwd + "/editor/blocos/conversao.ts")};
export { default as P } from ${JSON.stringify(cwd + "/src/index.ts")};
export { EXEMPLOS_APPS, SKETCH_ARDUINO } from ${JSON.stringify(cwd + "/apps/exemplos.ts")};
export { categoriasDaTela, OCULTAR_APP } from ${JSON.stringify(cwd + "/apps/blocos-app.ts")};
export { criarToolbox } from ${JSON.stringify(cwd + "/editor/blocos/index.ts")};
export { Registry } from ${JSON.stringify(cwd + "/src/registry.ts")};
export { ATUAL } from ${JSON.stringify(cwd + "/editor/blocos/definicoes.ts")};
`);
const out = join(cwd, "node_modules/.cache-apps.cjs");
await build({ entryPoints: [join(dir, "e.ts")], bundle: true, format: "cjs", platform: "node", outfile: out, loader: { ".luau": "text" }, logLevel: "error", external: ["blockly", "blockly/*", "@blockly/*"] });
const M = createRequire(import.meta.url)(out);
const { P } = M;

function projetoExemplo() {
  const p = M.novoProjeto("pt", "Teste");
  const t = p.telas[0];
  for (const tipo of ["Label", "Button", "TextBox", "Switch", "Slider", "ListView", "Image", "Canvas", "Sound", "Clock", "Notifier", "TinyDB",
    "Camera", "VideoPlayer", "Map", "Accelerometer", "LocationSensor", "SoundSensor", "Compass", "Connection", "ScratchProject"]) t.raiz.filhos.push(M.novoComponente(t, tipo, "pt"));
  t.codigo = `--!idioma pt
-- contador
local n = 0
quando Botao1.clicado faca
    n += 1
    Rotulo1.texto = "Cliques: " .. n
    Rotulo1.cor_texto = "vermelho"
    Desenho1:circulo(10, 20, 5, verdadeiro)
    Banco1:guardar("n", n)
fim
quando Deslizador1.mudou faca
    Rotulo1.tamanho_fonte = Deslizador1.valor
fim
quando Temporizador1.tique faca
    Temporizador1.ligado = falso
fim
quando Lista1.escolhido faca
    escreva(Lista1.escolhido, Lista1.indice)
fim
quando Desenho1.arrastado faca
    Desenho1:linha(Desenho1.anterior_x, Desenho1.anterior_y, Desenho1.toque_x, Desenho1.toque_y)
fim
`;
  return p;
}

test("componentes: nomes únicos de propriedades e ações por idioma", () => {
  for (const lang of ["pt", "en", "es"]) {
    const prop = new Map(), met = new Map();
    for (const t of M.TIPOS) {
      for (const d of t.props) { const o = prop.get(d.names[lang]); assert.ok(!o || o === d.id, `${lang}: ${d.names[lang]} é ${o} e ${d.id}`); prop.set(d.names[lang], d.id); }
      for (const m of t.metodos) assert.match(m.names[lang], /^[a-z_][a-z0-9_]*$/);
    }
  }
});

test("programa do app: confere, traduz para en/es e volta", () => {
  const p = projetoExemplo();
  const t = p.telas[0];
  const ext = M.extensaoParaChecar(t, "pt");
  assert.deepEqual(P.check(t.codigo, { extensions: [ext] }), []);
  const luau = P.toLuau(t.codigo, { extensions: [ext] }).value;
  for (const l of ["en", "es"]) {
    const tr = P.translate(t.codigo, l, { extensions: [ext] });
    assert.ok(tr.ok, JSON.stringify(tr.diagnostics?.[0]?.text));
    assert.equal(P.toLuau(tr.value, { extensions: [ext] }).value, luau, l);
    const volta = P.translate(tr.value, "pt", { extensions: [ext] }).value;
    assert.equal(P.toLuau(volta, { extensions: [ext] }).value, luau);
  }
  assert.match(P.translate(t.codigo, "en", { extensions: [ext] }).value, /when Button1\.clicked do|when Botao1\.clicked do/);
  assert.match(P.translate(t.codigo, "en", { extensions: [ext] }).value, /Rotulo1\.text = /);
});

test("propriedades vivas: ler, escrever, converter e avisar erros", () => {
  const p = projetoExemplo();
  const t = p.telas[0];
  const ext = M.extensaoParaChecar(t, "pt");
  const saida = [], erros = [];
  const vm = P.create({ lang: "pt", extensions: [ext], host: { print: (s) => saida.push(s), error: (d) => erros.push(d) } });
  vm.load(`--!idioma pt
Rotulo1.texto = 42
escreva(Rotulo1.texto, tipo_de(Rotulo1.texto))
Botao1.forma = "pilula"
escreva(Botao1.forma)
Lista1.itens = {"a", "b"}
escreva(#Lista1.itens)
Interruptor1.ligado = 1
escreva(Interruptor1.ligado)
Botao1.forma = "estrela"
`);
  vm.start();
  for (let i = 0; i < 5; i++) vm.step(0.016);
  if (!saida.length) console.log(erros.map((e) => e.text));
  assert.deepEqual(saida, ["42\tstring", "pilula", "2", "true"]);
  assert.equal(erros.length, 1);
  assert.match(erros[0].text, /estrela/);
  assert.equal(erros[0].code, "PS-E021");
});

test("evento de componente só dispara para aquele componente", () => {
  const p = projetoExemplo();
  const t = p.telas[0];
  t.raiz.filhos.push(M.novoComponente(t, "Button", "pt"));
  const ext = M.extensaoParaChecar(t, "pt");
  const objs = Object.fromEntries(ext.values.map((v) => [v.id, v.value]));
  const saida = [];
  const vm = P.create({ extensions: [ext], host: { print: (s) => saida.push(s) } });
  vm.load(`--!idioma pt\nquando Botao1.clicado faca\n escreva("um")\nfim\nquando Botao2.clicado faca\n escreva("dois")\nfim\n`);
  vm.start(); vm.step(0.016);
  vm.emit("clicked", objs.Botao2); vm.step(0.016);
  vm.emit("clicked", objs.Botao1); vm.step(0.016);
  assert.deepEqual(saida, ["dois", "um"]);
});

test("blocos: quando Botao1.clicado e Rotulo1.texto vão e voltam", () => {
  M.registrarBlocos();
  const p = projetoExemplo();
  const t = p.telas[0];
  const ext = M.extensaoParaChecar(t, "pt");
  const a = M.codigoParaBlocos(t.codigo, { extensions: [ext] });
  assert.ok(a.ok);
  assert.equal(a.livres, 0);
  const s = JSON.stringify(a.state);
  assert.match(s, /"alvo":"Botao1"/);
  assert.match(s, /"type":"pz_prop"/);
  const ws = new M.Blockly.Workspace();
  M.CARREGANDO.ativo = true;
  M.Blockly.serialization.workspaces.load(a.state, ws);
  M.CARREGANDO.ativo = false;
  const salvo = M.Blockly.serialization.workspaces.save(ws);
  const b = M.blocosParaCodigo(salvo, { lang: "pt", extensions: [ext] });
  assert.deepEqual(b.diagnostics, []);
  const semVazias = (x) => x.split("\n").filter((l) => l.trim()).join("\n");
  assert.equal(semVazias(P.toLuau(b.code, { extensions: [ext] }).value), semVazias(P.toLuau(t.codigo, { extensions: [ext] }).value));
});

test("arquivo para IA: descreve o app e importa de volta", () => {
  const p = projetoExemplo();
  p.descricao = "Um contador de cliques.";
  const md = M.gerarArquivoIA(p);
  assert.match(md, /^# Teste/);
  assert.match(md, /Um contador de cliques/);
  assert.match(md, /\*\*Botao1\*\* \(Botao\)/);
  assert.match(md, /```luau/);
  const volta = M.normalizarProjeto(M.lerArquivoProjeto(md));
  assert.deepEqual(volta, JSON.parse(JSON.stringify(p)));
  assert.deepEqual(M.normalizarProjeto(M.lerArquivoProjeto(JSON.stringify(p))), JSON.parse(JSON.stringify(p)));
  assert.throws(() => M.normalizarProjeto({ formato: "outro" }));
});

test("tamanhos e escolhas aceitam os três idiomas", () => {
  const d = M.TIPO.get("Button").props.find((x) => x.id === "shape");
  assert.equal(M.paraPropriedade(d, "pill", "en"), "pilula");
  assert.equal(M.paraPropriedade(d, "pildora", "es"), "pilula");
  const w = M.TIPO.get("Button").props.find((x) => x.id === "width");
  assert.equal(M.paraPropriedade(w, 120, "pt"), "120");
  assert.equal(M.paraPropriedade(w, "fill", "en"), "cheia");
  assert.equal(M.paraPropriedade(w, "50%", "pt"), "50%");
  assert.throws(() => M.paraPropriedade(w, "grande", "pt"));
});

function idaEVoltaBlocos(code, ext, lang) {
  const a = M.codigoParaBlocos(code, { lang, extensions: [ext] });
  assert.ok(a.ok, JSON.stringify(a.diagnostics?.[0]?.text));
  const ws = new M.Blockly.Workspace();
  M.CARREGANDO.ativo = true;
  M.Blockly.serialization.workspaces.load(a.state, ws);
  M.CARREGANDO.ativo = false;
  const b = M.blocosParaCodigo(M.Blockly.serialization.workspaces.save(ws), { lang, extensions: [ext] });
  ws.dispose();
  assert.deepEqual(b.diagnostics, []);
  const semVazias = (x) => x.split("\n").filter((l) => l.trim() && !/^\s*--/.test(l)).join("\n");
  assert.equal(semVazias(P.toLuau(b.code, { extensions: [ext] }).value), semVazias(P.toLuau(code, { extensions: [ext] }).value));
  return a.livres;
}

for (const ex of M.EXEMPLOS_APPS) {
  test("exemplo de app: " + ex.titulo, () => {
    M.registrarBlocos();
    for (const lang of ["pt", "en", "es"]) {
      const p = M.normalizarProjeto(ex.criar(lang));
      assert.equal(p.idioma, lang);
      for (const t of p.telas) {
        const ext = M.extensaoParaChecar(t, lang);
        const d = P.check(t.codigo, { extensions: [ext] });
        assert.deepEqual(d.map((x) => x.text), [], `${ex.id}/${t.nome}/${lang}`);
        assert.ok(P.toLuau(t.codigo, { extensions: [ext] }).ok);
        // o exemplo inteiro vira blocos sem "código livre"
        assert.equal(idaEVoltaBlocos(t.codigo, ext, lang), 0, `${ex.id}/${t.nome}/${lang}: código livre`);
      }
    }
  });
}

test("caixa de blocos dos apps: todo bloco gera código válido", async () => {
  M.registrarBlocos();
  const p = projetoExemplo();
  const t = p.telas[0];
  const ext = M.extensaoParaChecar(t, "pt");
  const reg = new M.Registry([ext]);
  M.ATUAL.lang = "pt";
  M.ATUAL.reg = reg;
  const tb = M.criarToolbox(reg, "pt", M.categoriasDaTela(p, t, "pt"), M.OCULTAR_APP);
  const trechos = [];
  const expressoes = new Set(["pz_var", "pz_prop", "pz_member", "pz_index", "pz_num", "pz_str", "pz_bool", "pz_nil", "pz_arith", "pz_compare", "pz_logic", "pz_concat", "pz_unary", "pz_call", "pz_method", "pz_table", "pz_funcexpr", "pz_rawexpr", "pz_ifexpr", "pz_interp", "pz_atual"]);
  for (const cat of tb.contents) {
    for (const b of cat.contents) {
      if (b.kind !== "block") continue;
      const bloco = { ...b };
      delete bloco.kind;
      let topo;
      if (b.type === "pz_when" || b.type === "pz_func") topo = bloco;
      else if (b.type.startsWith("pz_campo")) topo = { type: "pz_when", fields: { EVENTO: "start" }, next: { block: { type: "pz_callS", extraState: { fn: "", id: "print", n: 1 }, inputs: { A0: { block: { type: "pz_table", extraState: { n: 1 }, inputs: { V0: { block: bloco } } } } } } } };
      else if (expressoes.has(b.type)) topo = { type: "pz_when", fields: { EVENTO: "start" }, next: { block: { type: "pz_callS", extraState: { fn: "", id: "print", n: 1 }, inputs: { A0: { block: bloco } } } } };
      else if (b.type === "pz_break" || b.type === "pz_continue") topo = { type: "pz_when", fields: { EVENTO: "start" }, next: { block: { type: "pz_while", inputs: { COND: { block: { type: "pz_bool", fields: { VAL: "true" } } }, DO: { block: bloco } } } } };
      else topo = { type: "pz_when", fields: { EVENTO: "start" }, next: { block: bloco } };
      // variáveis de exemplo usadas pelos blocos da caixa
      const pre = { type: "pz_raw", fields: { CODIGO: "local x, n, nome, numeros, pontos, jogador, obj, a, b, dobro = 1, 2, \"Ana\", {1, 2, 3}, 0, {x = 0}, {}, 1, 2, nulo" }, x: 0, y: 0 };
      topo.x = 0; topo.y = 100;
      const state = { blocks: { languageVersion: 0, blocks: [pre, topo] } };
      const ws = new M.Blockly.Workspace();
      M.CARREGANDO.ativo = true;
      M.Blockly.serialization.workspaces.load(state, ws);
      M.CARREGANDO.ativo = false;
      const r = M.blocosParaCodigo(M.Blockly.serialization.workspaces.save(ws), { lang: "pt", extensions: [ext] });
      ws.dispose();
      const d = P.check(r.code, { extensions: [ext] });
      assert.deepEqual(d.map((x) => x.text.split("\n")[0]), [], `${cat.name}: ${b.type} ${JSON.stringify(b.extraState ?? b.fields ?? {})}\n${r.code}`);
      trechos.push({ categoria: cat.name, tipo: b.type, codigo: r.code });
    }
  }
  assert.ok(trechos.length > 80, "poucos blocos: " + trechos.length);
  // nenhum bloco de clone, volume ou "clicado" sem componente
  assert.ok(!trechos.some((x) => /clone|volume_acima|quando clicado faca/.test(x.codigo)));
  writeFileSync(join(cwd, "node_modules/.trechos-apps.json"), JSON.stringify({ projeto: p, trechos }));
});

test("blocos de tabela: campo só encaixa em { }, − solta o bloco, em pé com mais de 3", () => {
  M.registrarBlocos();
  const B = M.Blockly;
  const ws = new B.Workspace(new B.Options({ plugins: { connectionChecker: M.VERIFICADOR } }));
  B.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [
    { type: "pz_table", id: "t", x: 0, y: 0, extraState: { n: 2 }, inputs: { V0: { block: { type: "pz_campo", id: "c", fields: { NOME: "x" }, inputs: { V: { block: { type: "pz_num", fields: { NUM: "0" } } } } } } } },
    { type: "pz_callS", id: "e", x: 0, y: 200, extraState: { fn: "", id: "print", n: 1 } },
    { type: "pz_campo", id: "solto", x: 0, y: 300, fields: { NOME: "y" } },
  ] } }, ws);
  const t = ws.getBlockById("t"), solto = ws.getBlockById("solto"), esc = ws.getBlockById("e");
  const ck = ws.connectionChecker;
  // campo não entra no escreva(...), mas entra na tabela
  assert.equal(ck.canConnect(solto.outputConnection, esc.getInput("A0").connection, false), false);
  assert.equal(ck.canConnect(solto.outputConnection, t.getInput("V1").connection, false), true);
  // tabela comum continua entrando em qualquer lugar
  assert.equal(ck.canConnect(t.outputConnection, esc.getInput("A0").connection, false), true);
  // − solta o campo do último encaixe em vez de apagar
  t.n = 1; t.soltar(1); t.atualizar();
  t.soltar(0); t.n = 0; t.atualizar();
  assert.ok(ws.getBlockById("c"), "o campo continua no espaço de trabalho");
  assert.equal(ws.getBlockById("c").getParent(), null);
  // em pé com mais de 3 itens
  t.n = 3; t.atualizar(); assert.equal(t.getInputsInline(), true);
  t.n = 4; t.atualizar(); assert.equal(t.getInputsInline(), false);
  ws.dispose();
});
