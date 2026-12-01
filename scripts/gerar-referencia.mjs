// Gera docs/REFERENCIA.md a partir do próprio motor (palavras-chave, funções, eventos).
// Rode depois do build: node scripts/gerar-referencia.mjs
import { writeFileSync } from "node:fs";
import { Pseudo, KEYWORDS, TYPES, EVENTS, KEYS, CONTEXTUAL, STDLIB } from "../dist/pseudo.debug.mjs";

const L = [];
const row = (...c) => L.push(`| ${c.join(" | ")} |`);
const code = (s) => "`" + String(s).replace(/\|/g, "\\|") + "`";
const luau = (d) => (typeof d.luau === "string" ? code(d.luau) : code(d.luau(["a", "b", "c"]).replace(/\ba\b/, "a")));

L.push(`# Referência da linguagem PSEUDO ${Pseudo.VERSION}`, "",
  "Gerado automaticamente a partir do motor (`scripts/gerar-referencia.mjs`). Não edite à mão.", "",
  "## Palavras-chave", "", "| Luau / EN | Português | Espanhol |", "| --- | --- | --- |");
for (const [id, n] of Object.entries(KEYWORDS)) row(code(id), code(n.pt), code(n.es));
L.push("", "Palavras contextuais (só valem em certos lugares):", "", "| Id | Português | Inglês | Espanhol |", "| --- | --- | --- | --- |");
for (const [id, n] of Object.entries(CONTEXTUAL)) row(id, code(n.pt), code(n.en), code(n.es));
L.push("", "## Tipos", "", "| Luau | Português | Espanhol |", "| --- | --- | --- |");
for (const [id, n] of Object.entries(TYPES)) row(code(id), code(n.pt), code(n.es));
L.push("", "## Eventos (`quando ... faca`)", "", "| Id (Luau: `Pseudo.on`) | Português | Inglês | Espanhol |", "| --- | --- | --- | --- |");
for (const [id, n] of Object.entries(EVENTS)) row(code(id), code(n.pt), code(n.en), code(n.es));
L.push("", "## Nomes de teclas", "", "| Id | Português | Inglês | Espanhol |", "| --- | --- | --- | --- |");
for (const [id, n] of Object.entries(KEYS)) row(code(id), code(n.pt), code(n.en), code(n.es));
L.push("", "Letras e números valem como estão: `tecla(\"a\")`, `tecla(\"7\")`.");

L.push("", "## Funções globais", "", "| Português | Inglês | Espanhol | Luau |", "| --- | --- | --- | --- |");
for (const d of STDLIB) if (d.kind === "fn") row(code(d.names.pt), code(d.names.en), code(d.names.es), luau(d));
for (const m of STDLIB) {
  if (m.kind !== "module") continue;
  L.push("", `## Módulo ${code(m.names.pt)} / ${code(m.names.en)} / ${code(m.names.es)}`, "", "| Português | Inglês | Espanhol | Luau |", "| --- | --- | --- | --- |");
  for (const d of m.members) row(code(d.names.pt), code(d.names.en), code(d.names.es), d.kind === "const" ? code(d.luau) : luau(d));
}
L.push("", "Funções de `texto` também funcionam como método: `nome:maiusculas()`.", "");
writeFileSync("docs/REFERENCIA.md", L.join("\n"));
console.log("docs/REFERENCIA.md", L.length, "linhas");
