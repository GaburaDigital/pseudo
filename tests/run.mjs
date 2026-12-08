// Testes do motor PSEUDO.
// Rode com: node build.mjs && node --test tests/
// Se o Luau oficial estiver instalado (variável LUAU_BIN ou "luau" no PATH),
// o Luau gerado também é executado e a saída comparada com a do interpretador.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { Pseudo } from "../dist/pseudo.debug.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const progDir = join(here, "programas");

function luauBin() {
  const cands = [process.env.LUAU_BIN, "/tmp/luau", "luau"].filter(Boolean);
  for (const c of cands) {
    try { execFileSync(c, ["-h"], { stdio: "ignore" }); return c; } catch (e) { if (e.status !== undefined && e.status !== null) return c; }
  }
  return null;
}
const LUAU = luauBin();

/** Roda no interpretador e devolve as linhas impressas. */
export function runVM(code, opts = {}) {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t) }, ...opts });
  const diags = vm.load(code);
  if (diags.length) throw new Error(diags[0].text);
  vm.start();
  vm.runToEnd(60);
  if (vm.diagnostics.length) throw new Error(vm.diagnostics[0].text);
  return out;
}

function runLuau(code) {
  const dir = mkdtempSync(join(tmpdir(), "pseudo-"));
  copyFileSync(join(root, "runtime", "pseudo_runtime.luau"), join(dir, "pseudo_runtime.luau"));
  const r = Pseudo.toLuau(code);
  if (!r.ok) throw new Error(r.diagnostics[0].text);
  writeFileSync(join(dir, "main.luau"), r.value);
  const out = execFileSync(LUAU, ["main.luau"], { cwd: dir, encoding: "utf8" });
  return out.replace(/\n$/, "").split("\n");
}

const programs = readdirSync(progDir).filter((f) => f.endsWith(".pseudo")).sort();

for (const file of programs) {
  const code = readFileSync(join(progDir, file), "utf8");
  test(`${file}: roda no interpretador`, () => {
    const out = runVM(code);
    assert.ok(out.length > 0);
  });
  if (LUAU) {
    test(`${file}: Luau oficial dá a mesma saída`, () => {
      assert.deepEqual(runLuau(code), runVM(code));
    });
  }
  test(`${file}: tradução pt/en/es dá a mesma saída e volta igual`, () => {
    const lang = Pseudo.detectLang(code);
    const base = runVM(code);
    const formatted = Pseudo.format(code).value;
    let cur = code;
    for (const to of ["en", "es", "pt", lang]) {
      const r = Pseudo.translate(cur, to);
      assert.ok(r.ok, r.diagnostics[0]?.text);
      cur = r.value;
      assert.deepEqual(runVM(cur), base, `saída diferente em ${to}`);
    }
    assert.equal(cur, formatted);
  });
}

// ---------------- erros ----------------
const errorCases = [
  ["PS-E001", "se x entao\n  escreva(1)\n"],
  ["PS-E002", "local pontos = 1\nescreva(pontso)"],
  ["PS-E003", "local nave = nulo\nescreva(nave.motor)"],
  ["PS-E004", "escreva(\"5\" + 3)"],
  ["PS-E004", "local v: numero = \"oi\""],
  ["PS-E005", "local i = 0\nenquanto verdadeiro faca\n  i += 1\nfim"],
  ["PS-E006", "local funcao f(n)\n  retorne f(n + 1)\nfim\nf(1)"],
  ["PS-E007", "se 1 > 0 entao\n  escreva(1)\nsenão\n  escreva(2)\nfim"],
  ["PS-E008", "--!idioma es\nlocal a, b = 1, 2\nsi a > 0 y b > 0 entonces\n  escribir(1)\nfin"],
  ["PS-E009", "se 1 != 2 entao escreva(1) fim"],
  ["PS-E010", "se 1 > 0 then\n  escreva(1)\nfim"],
  ["PS-E011", "escreva(\"oi)"],
  ["PS-E012", "local x = 5\nx()"],
  ["PS-E013", "para i = 1, 10, 0 faca fim"],
  ["PS-E014", "local t = {}\npara i = 1, 20000 faca t[i] = i fim"],
  ["PS-E015", "erro(\"socorro\")"],
  ["PS-E016", "1 = 2"],
  ["PS-E017", "escreva(matematica.raiz(\"a\"))"],
  ["PS-E018", "quando inicoi faca\nfim"],
  ["PS-E019", "local x = 3 @ 4"],
  ["PS-E020", "interrompa"],
];

for (const [code, src] of errorCases) {
  test(`erro ${code}: ${src.split("\n")[0]}`, () => {
    const vm = Pseudo.create({ limits: "aula", host: { print() {} } });
    let d = vm.load(src);
    if (!d.length) { vm.start(); vm.runToEnd(5); d = vm.diagnostics; }
    assert.ok(d.length, "esperava um erro");
    assert.equal(d[0].code, code, d[0].text);
    assert.match(d[0].text, new RegExp(code));
    assert.ok(d[0].parts.joke && d[0].parts.fix);
  });
}

test("correção de acento oferece a troca", () => {
  const d = Pseudo.check("local posição = 1");
  assert.equal(d[0].code, "PS-E007");
  assert.equal(d[0].fixes[0].edits[0].text, "posicao");
});

test("palavra-chave de outro idioma ganha dica", () => {
  const d = Pseudo.check("se 1 > 0 then\nfim");
  assert.equal(d[0].fixes[0].label, "entao");
});

test("tom neutro não tem piada", () => {
  const d = Pseudo.check("escreva(x)", { tone: "neutro" });
  assert.ok(!d[0].text.includes(d[0].parts.joke));
});

test("mensagens nos três idiomas", () => {
  for (const [lang, word] of [["pt", "O que aconteceu"], ["en", "What happened"], ["es", "Qué pasó"]]) {
    const d = Pseudo.check(`--!idioma ${lang}\nprint(zzz)`);
    assert.match(d[0].text, new RegExp(word));
  }
});

test("extensão: função com nomes nos 3 idiomas, evento e Promise", async () => {
  const log = [];
  const nave = {
    id: "nave",
    names: { pt: "Nave", en: "Ship", es: "Nave" },
    functions: [
      { id: "move", names: { pt: "mover", en: "move", es: "mover" }, params: [{ type: "number" }], run: ([n]) => { log.push("move " + n); } },
      { id: "scan", names: { pt: "escanear", en: "scan", es: "escanear" }, returns: "number", run: () => Promise.resolve(99) },
    ],
    events: [{ id: "hit", names: { pt: "colidiu", en: "hit", es: "choco" } }],
  };
  const out = [];
  const vm = Pseudo.create({ extensions: [nave], host: { print: (t) => out.push(t) } });
  assert.deepEqual(vm.load("mover(5)\nescreva(escanear())\nquando colidiu(\"parede\") faca\n  escreva(\"bateu\", ...)\nfim"), []);
  vm.start();
  for (let i = 0; i < 5; i++) { vm.step(); await new Promise((r) => setTimeout(r, 0)); }
  vm.emit("hit", "chao");
  vm.emit("hit", "parede", 3);
  vm.step();
  assert.deepEqual(log, ["move 5"]);
  assert.deepEqual(out, ["99", "bateu\tparede\t3"]);
  assert.match(Pseudo.translate("mover(5)", "en", { extensions: [nave] }).value, /move\(5\)/);
  assert.match(Pseudo.toLuau("mover(5)", { extensions: [nave] }).value, /Nave\.move\(5\)/);
});

test("teclas: nome traduzido e evento", () => {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t) } });
  vm.load("quando tecla(\"espaco\") faca\n  escreva(\"pulo\")\nfim");
  vm.start(); vm.step();
  vm.emit("key", "space"); vm.step();
  vm.emit("key", "a"); vm.step();
  assert.deepEqual(out, ["pulo"]);
  assert.match(Pseudo.translate("quando tecla(\"espaco\") faca\nfim", "en").value, /when key\("space"\) do/);
});

test("pergunte usa o anfitrião", async () => {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t), ask: (p) => Promise.resolve("Ana") } });
  vm.load("local n = pergunte(\"Nome?\")\nescreva(\"Oi \" .. n)");
  vm.start();
  for (let i = 0; i < 4; i++) { vm.step(); await new Promise((r) => setTimeout(r, 0)); }
  assert.deepEqual(out, ["Oi Ana"]);
});

test("laço sem espere não trava: roda em fatias", () => {
  const vm = Pseudo.create({ stepsPerFrame: 1000, host: { print() {} } });
  vm.load("local i = 0\nenquanto i < 50000 faca\n  i += 1\nfim\nescreva(i)");
  vm.start();
  vm.step();
  assert.ok(vm.running, "deveria continuar no próximo quadro");
  vm.runToEnd();
  assert.equal(vm.diagnostics.length, 0);
});

test("limite máximo do anfitrião vence a escolha do usuário", () => {
  const vm = Pseudo.create({ limits: "livre", maxLimits: "aula" });
  assert.equal(vm.limitMode, "aula");
});

test("Luau Roblox usa task.wait", () => {
  const r = Pseudo.toLuau("espere(1)\nespere ate verdadeiro", { target: "roblox" });
  assert.match(r.value, /task\.wait\(1\)/);
  assert.match(r.value, /repeat task\.wait\(\) until true/);
});

test("comentários sobrevivem à tradução", () => {
  const src = "-- topo\nlocal a = 1 -- fim da linha\n--[[ bloco ]]\nse a entao\n  -- dentro\n  escreva(a)\nfim\n";
  const en = Pseudo.translate(src, "en").value;
  for (const c of ["-- topo", "-- fim da linha", "--[[ bloco ]]", "-- dentro"]) assert.ok(en.includes(c), c);
});

test("nome do aluno que vira palavra-chave ganha _", () => {
  const r = Pseudo.translate("--!language en\nlocal fim = 1\nprint(fim)", "pt");
  assert.match(r.value, /local fim_ = 1/);
});

test("extensão: valores globais e erro JS vira erro do aluno", () => {
  const ext = {
    id: "tela",
    functions: [{ id: "boom", names: { pt: "explodir", en: "boom", es: "explotar" }, run: () => { throw new Error("sem tela"); } }],
    values: [{ id: "width", names: { pt: "LARGURA", en: "WIDTH", es: "ANCHO" }, value: 480 }],
  };
  const out = [];
  const vm = Pseudo.create({ extensions: [ext], host: { print: (t) => out.push(t) } });
  vm.load("escreva(LARGURA)\nexplodir()");
  vm.start(); vm.runToEnd();
  assert.deepEqual(out, ["480"]);
  assert.equal(vm.diagnostics[0].code, "PS-E021");
  assert.match(vm.diagnostics[0].text, /sem tela/);
  assert.match(vm.diagnostics[0].text, /explodir/);
});

test("clicado com filtro", () => {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t) } });
  vm.load("quando clicado(\"porta\") faca\n  escreva(\"abriu\")\nfim\nquando clicado faca\n  escreva(\"clique\")\nfim");
  vm.start(); vm.step();
  vm.emit("clicked", "janela"); vm.step();
  vm.emit("clicked", "porta"); vm.step();
  assert.deepEqual(out, ["clique", "abriu", "clique"]);
});

test("cronometro_maior dispara uma vez", () => {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t) } });
  vm.load("quando cronometro_maior(1) faca\n  escreva(\"passou\")\nfim\nquando inicio faca\n  espere(2)\nfim");
  vm.start(); vm.runToEnd(3);
  assert.deepEqual(out, ["passou"]);
});

test("nome do aluno igual a função pronta do destino ganha _", () => {
  const src = "local print = 3\nescreva(print)";
  const en = Pseudo.translate(src, "en").value;
  assert.match(en, /local print_ = 3\nprint\(print_\)/);
  assert.deepEqual(runVM(en), ["3"]);
  assert.match(Pseudo.toLuau(src).value, /local print_ = 3/);
});

test("destaque de sintaxe nos três idiomas", () => {
  const cls = (code, word) => {
    const at = code.indexOf(word);
    return Pseudo.highlight(code).find((t) => t.from === at)?.cls;
  };
  const pt = "local mel: numero = 0\nquando inicio faca\n  escreva(mel, verdadeiro)\nfim -- ok";
  assert.equal(cls(pt, "local"), "keyword");
  assert.equal(cls(pt, "mel"), "definition");
  assert.equal(cls(pt, "numero"), "type");
  assert.equal(cls(pt, "inicio"), "event");
  assert.equal(cls(pt, "escreva"), "builtin");
  assert.equal(cls(pt, "verdadeiro"), "literal");
  assert.equal(cls(pt, "-- ok"), "comment");
  const es = "--!idioma es\nsi x > 0 y& y < 1 entonces\nfin";
  assert.equal(cls(es, "si"), "keyword");
  assert.equal(cls(es, "y&"), "keyword");
  // código com erro: ainda destaca e marca o erro
  const bad = "se 1 > 0 entao\nsenão\nfim";
  assert.equal(cls(bad, "se"), "keyword");
  assert.equal(cls(bad, "senão"), "error");
});

test("nomes de teclas em textos são traduzidos junto com o programa", () => {
  const src = "--!idioma pt\nlocal funcao ao_apertar_tecla(tecla)\n  se tecla == \"cima\" entao escreva(\"subiu\") fim\nfim\nescreva(\"cimas\")";
  const en = Pseudo.translate(src, "en").value;
  assert.match(en, /tecla == "up"/);
  assert.match(en, /"cimas"/);
  assert.match(Pseudo.toLuau(src).value, /tecla == "up"/);
});

test("data atual: tabela no idioma do programa, atual(...) e tradução dos campos", () => {
  const out = [];
  const vm = Pseudo.create({ host: { print: (t) => out.push(t) } });
  vm.load("local d = tempo.data_atual()\nescreva(d.ano == tempo.atual(\"ano\"), d.mes >= 1, d.dia_semana <= 7, tempo.atual(\"Mês\") == d.mes)");
  vm.start(); vm.step();
  assert.deepEqual(out, ["true\ttrue\ttrue\ttrue"]);
  const src = "--!idioma pt\nlocal d = tempo.data_atual()\nescreva(d.ano, d.hora, tempo.atual(\"minuto\"), tempo.data_atual().dia)\nlocal p = {ano = 1}\nescreva(p.ano)";
  const en = Pseudo.translate(src, "en").value;
  assert.match(en, /d\.year, d\.hour, time\.current\("minute"\), time\.current_date\(\)\.day/);
  assert.match(en, /print\(p\.ano\)/);
  const es = Pseudo.translate(en, "es").value;
  assert.match(es, /d\.anio, d\.hora, tiempo\.actual\("minuto"\)/);
  const lu = Pseudo.toLuau(src).value;
  assert.match(lu, /d\.year/);
  assert.match(lu, /Pseudo\.current\("minute"\)/);
  const outEn = [];
  const vm2 = Pseudo.create({ host: { print: (t) => outEn.push(t) } });
  vm2.load(en); vm2.start(); vm2.step();
  assert.equal(outEn.length, 2);
  const outErr = [];
  const vm3 = Pseudo.create({ host: { print: (t) => outErr.push(t) } });
  vm3.load("escreva(tempo.atual(\"semana\"))");
  vm3.start(); vm3.step();
  assert.equal(outErr.length, 0);
});
