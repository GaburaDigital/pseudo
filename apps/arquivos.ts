// Salvar projetos no navegador (IndexedDB) e gerar os arquivos de exportação.

import PseudoAPI, { KEYWORDS, type Lang } from "../src/index.js";
import { TIPO, NOMES_EVENTO, DICA_EVENTO, CATEGORIAS } from "./componentes.js";
import { todos, type Componente, type Projeto } from "./modelo.js";
import { FUNCOES_TELA, extensaoParaChecar } from "./executar.js";

// ------------------------------------------------------------
// IndexedDB (sem limite de 5 MB do localStorage; imagens e sons cabem)
// ------------------------------------------------------------
const DB = "pseudo-apps";
const STORE = "projetos";

function abrirDB(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrirDB();
  return new Promise((ok, erro) => {
    const t = db.transaction(STORE, modo);
    const r = fn(t.objectStore(STORE));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

export const Guardados = {
  salvar: (p: Projeto) => tx("readwrite", (s) => s.put(JSON.parse(JSON.stringify(p)))),
  ler: (id: string) => tx<Projeto | undefined>("readonly", (s) => s.get(id)),
  apagar: (id: string) => tx("readwrite", (s) => s.delete(id)),
  async listar(): Promise<{ id: string; nome: string; alterado: number; telas: number; bytes: number }[]> {
    const todosP = await tx<Projeto[]>("readonly", (s) => s.getAll());
    return todosP
      .map((p) => ({ id: p.id, nome: p.nome, alterado: p.alterado, telas: p.telas.length, bytes: JSON.stringify(p).length }))
      .sort((a, b) => b.alterado - a.alterado);
  },
};

// ------------------------------------------------------------
// Baixar arquivos
// ------------------------------------------------------------
export async function baixar(nome: string, conteudo: string, tipo: string): Promise<boolean> {
  // Dentro de um artefato do Claude, o download passa pela capacidade "downloads".
  const claude = (globalThis as any).claude;
  if (claude?.use) {
    try {
      const d = await Promise.race([claude.use("downloads"), new Promise((ok) => setTimeout(() => ok(null), 1500))]) as any;
      if (d) { await d.save({ filename: nome, data: conteudo }); return true; }
    } catch {
      return false;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

export const nomeArquivo = (s: string) =>
  (s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "meu-app");

// ------------------------------------------------------------
// HTML de página única (roda sem internet; o mapa da parte 5b vai precisar)
// ------------------------------------------------------------
export function gerarHTML(p: Projeto, runtimeJS: string, bibliotecas: string[] = []): string {
  const json = JSON.stringify(p).replace(/</g, "\\u003c");
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const cor = TIPO.get("Screen") ? (p.telas[0].raiz.props.background || "#ffffff") : "#ffffff";
  return `<!DOCTYPE html>
<html lang="${p.idioma === "pt" ? "pt-BR" : p.idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${esc(String(cor))}">
<meta name="generator" content="PSEUDO apps ${PseudoAPI.VERSION}">
<title>${esc(p.nome)}</title>
<style>html,body{margin:0;height:100%;background:${esc(String(cor))}}#app{position:fixed!important;inset:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}</style>
</head>
<body>
<div id="app"></div>
${bibliotecas.map((b) => `<script>${b.replace(/<\/script/gi, "<\\/script")}</script>`).join("\n")}
<script>${runtimeJS.replace(/<\/script/gi, "<\\/script")}</script>
<script>PseudoApps.rodar(document.getElementById("app"), ${json});</script>
</body>
</html>
`;
}

// ------------------------------------------------------------
// Arquivo para IA: Markdown com a descrição do app e o projeto em JSON no fim
// ------------------------------------------------------------
const T = (lang: Lang, pt: string, en: string, es: string) => ({ pt, en, es })[lang];

function valorTexto(v: any): string {
  if (Array.isArray(v)) return `[${v.map((x) => JSON.stringify(x)).join(", ")}]`;
  if (typeof v === "string") return JSON.stringify(v);
  return String(v);
}

function arvore(c: Componente, lang: Lang, nivel = 0): string[] {
  const def = TIPO.get(c.tipo)!;
  const alteradas = def.props.filter((d) => !d.soPrograma && JSON.stringify(c.props[d.id]) !== JSON.stringify(d.padrao));
  const props = alteradas.map((d) => `${d.names[lang]}=${valorTexto(c.props[d.id])}`).join(", ");
  const linha = `${"  ".repeat(nivel)}- **${c.nome}** (${def.names[lang]}${def.visivel ? "" : T(lang, ", não visível", ", non-visible", ", no visible")})${props ? `: ${props}` : ""}`;
  return [linha, ...(c.filhos ?? []).flatMap((f) => arvore(f, lang, nivel + 1))];
}

export function gerarArquivoIA(p: Projeto): string {
  const lang = p.idioma;
  const L: string[] = [];
  const tiposUsados = new Set<string>();
  for (const t of p.telas) for (const c of todos(t)) tiposUsados.add(c.tipo);

  L.push(`# ${p.nome}`);
  L.push("");
  L.push(T(lang,
    "> Arquivo para IA gerado pelo **PSEUDO apps**. Ele descreve o app inteiro (telas, componentes, propriedades e programas) e traz o projeto completo em JSON no fim. Use para explicar o app, recriá-lo em outra tecnologia ou continuar no PSEUDO apps (menu Projeto > Importar).",
    "> AI file generated by **PSEUDO apps**. It describes the whole app (screens, components, properties and programs) and has the complete project as JSON at the end. Use it to explain the app, rebuild it with another technology, or keep working in PSEUDO apps (Project menu > Import).",
    "> Archivo para IA generado por **PSEUDO apps**. Describe toda la app (pantallas, componentes, propiedades y programas) y trae el proyecto completo en JSON al final. Úsalo para explicar la app, recrearla con otra tecnología o seguir en PSEUDO apps (menú Proyecto > Importar)."));
  L.push("");
  L.push(`## ${T(lang, "Resumo", "Summary", "Resumen")}`);
  L.push("");
  if (p.descricao) { L.push(p.descricao); L.push(""); }
  L.push(`- ${T(lang, "Idioma do código", "Code language", "Idioma del código")}: ${lang}`);
  L.push(`- ${T(lang, "Telas", "Screens", "Pantallas")}: ${p.telas.map((t) => t.nome).join(", ")} (${T(lang, "o app abre na primeira", "the app opens on the first one", "la app abre en la primera")})`);
  L.push(`- ${T(lang, "Recursos", "Assets", "Recursos")}: ${p.recursos.length ? p.recursos.map((r) => `${r.nome} (${r.tipo}, ${Math.round(r.bytes / 1024)} KB)`).join(", ") : T(lang, "nenhum", "none", "ninguno")}`);
  L.push("");

  L.push(`## ${T(lang, "Como o código funciona", "How the code works", "Cómo funciona el código")}`);
  L.push("");
  L.push(T(lang,
    "O PSEUDO é uma linguagem de ensino com a sintaxe do Luau, escrita em português, inglês ou espanhol (a primeira linha diz o idioma). Cada tela tem o seu programa. Os componentes são objetos com o nome dado no montador:",
    "PSEUDO is a teaching language with Luau syntax, written in Portuguese, English or Spanish (the first line says the language). Each screen has its own program. Components are objects named in the designer:",
    "PSEUDO es un lenguaje de enseñanza con la sintaxis de Luau, escrito en portugués, inglés o español (la primera línea dice el idioma). Cada pantalla tiene su programa. Los componentes son objetos con el nombre dado en el diseñador:"));
  L.push("");
  const k = KEYWORDS;
  L.push(`- ${T(lang, "Evento", "Event", "Evento")}: \`${k.when[lang]} Botao1.${NOMES_EVENTO.clicked[lang]} ${k.do[lang]} ... ${k.end[lang]}\``);
  L.push(`- ${T(lang, "Propriedade", "Property", "Propiedad")}: \`Rotulo1.${TIPO.get("Label")!.props[0].names[lang]} = "Oi"\``);
  L.push(`- ${T(lang, "Ação", "Action", "Acción")}: \`Desenho1:${TIPO.get("Canvas")!.metodos[1].names[lang]}(0, 0, 100, 100)\``);
  L.push(`- ${T(lang, "Telas", "Screens", "Pantallas")}: \`${FUNCOES_TELA.open[lang]}("Tela2", valor)\`, \`${FUNCOES_TELA.close[lang]}(resultado)\`, \`${FUNCOES_TELA.start[lang]}()\``);
  L.push(`- ${T(lang, "Referência da linguagem", "Language reference", "Referencia del lenguaje")}: llms.txt ${T(lang, "do repositório Linguagem PSEUDO", "in the PSEUDO language repository", "del repositorio Lenguaje PSEUDO")}`);
  L.push("");

  for (const t of p.telas) {
    L.push(`## ${T(lang, "Tela", "Screen", "Pantalla")}: ${t.nome}`);
    L.push("");
    L.push(...arvore(t.raiz, lang));
    L.push("");
    L.push(`### ${T(lang, "Programa", "Program", "Programa")} (PSEUDO)`);
    L.push("");
    L.push("```lua");
    L.push(t.codigo.trimEnd());
    L.push("```");
    L.push("");
    const luau = PseudoAPI.toLuau(t.codigo, { extensions: [extensaoParaChecar(t, lang)] });
    if (luau.ok && luau.value) {
      L.push(`### ${T(lang, "O mesmo programa em Luau", "The same program in Luau", "El mismo programa en Luau")}`);
      L.push("");
      L.push("```luau");
      L.push(luau.value.trimEnd());
      L.push("```");
      L.push("");
    }
  }

  L.push(`## ${T(lang, "Componentes usados", "Components used", "Componentes usados")}`);
  L.push("");
  for (const cat of CATEGORIAS) {
    for (const def of [...TIPO.values()].filter((d) => d.categoria === cat.id && tiposUsados.has(d.id))) {
      L.push(`### ${def.names[lang]}`);
      L.push("");
      L.push(def.dica);
      L.push("");
      if (def.props.length) L.push(`- ${T(lang, "Propriedades", "Properties", "Propiedades")}: ${def.props.map((d) => `\`${d.names[lang]}\` (${d.tipo}${d.leitura ? ", " + T(lang, "só leitura", "read-only", "solo lectura") : ""})`).join(", ")}`);
      if (def.eventos.length) L.push(`- ${T(lang, "Eventos", "Events", "Eventos")}: ${def.eventos.map((e) => `\`${NOMES_EVENTO[e][lang]}\` (${DICA_EVENTO[e]})`).join("; ")}`);
      if (def.metodos.length) L.push(`- ${T(lang, "Ações", "Actions", "Acciones")}: ${def.metodos.map((m) => `\`${m.names[lang]}(${m.args.map((a) => a[lang]).join(", ")})\`${m.retorna ? " → valor" : ""}: ${m.dica}`).join("; ")}`);
      L.push("");
    }
  }

  L.push(`## ${T(lang, "Projeto completo (JSON)", "Complete project (JSON)", "Proyecto completo (JSON)")}`);
  L.push("");
  L.push(T(lang, "Formato `pseudo-app` versão 1. Recursos (imagens e sons) estão em `recursos[].dados` como data URL.",
    "Format `pseudo-app` version 1. Assets (images and sounds) are in `recursos[].dados` as data URLs.",
    "Formato `pseudo-app` versión 1. Los recursos (imágenes y sonidos) están en `recursos[].dados` como data URL."));
  L.push("");
  // vídeos e projetos Scratch são grandes demais para um arquivo de IA: vão só no Projeto (.pseudoapp.json)
  const leve = { ...p, recursos: p.recursos.map((r) => (r.tipo === "video" || r.tipo === "scratch" ? { ...r, dados: "", omitido: true } : r)) };
  if (leve.recursos.some((r: any) => r.omitido)) {
    L.push(T(lang, "Vídeos e projetos Scratch não vêm neste arquivo (são grandes). Use Exportar > Projeto para levá-los.", "Videos and Scratch projects are not included here (too big). Use Export > Project to carry them.", "Los videos y proyectos Scratch no vienen en este archivo (son grandes). Usa Exportar > Proyecto para llevarlos."));
    L.push("");
  }
  L.push("```json");
  L.push(JSON.stringify(leve, null, 1));
  L.push("```");
  L.push("");
  return L.join("\n");
}

/** Lê um projeto de um .pseudoapp.json ou do bloco JSON do arquivo para IA (.md). */
export function lerArquivoProjeto(texto: string): any {
  const t = texto.trim();
  if (t.startsWith("{")) return JSON.parse(t);
  const m = /```json\s*\n([\s\S]*?)\n```\s*$/m.exec(t) ?? /```json\s*\n([\s\S]*?)\n```/m.exec(t);
  if (m) return JSON.parse(m[1]);
  throw new Error("Não achei o projeto neste arquivo.");
}
