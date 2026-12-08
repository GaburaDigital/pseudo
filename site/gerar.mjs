// gerar.mjs — monta o site do PSEUDO em _site/ (o que vai para o GitHub Pages):
//   /            entrada (pt; /en/ e /es/ nos outros idiomas)
//   /editor/     Editor PSEUDO        /apps/   PSEUDO apps        /jogos/   PSEUDO games
//   /docs/<idioma>/...  documentação (Markdown de docs/site/<idioma>/ → HTML), com busca
//   sw.js, manifest.webmanifest e arquivos.json (para funcionar sem internet)
// Rode depois do build: npm run build && node site/gerar.mjs
// Cada exemplo de código PSEUDO da documentação é conferido pelo próprio motor: se algum tiver
// erro, o site não é gerado (assim a documentação nunca ensina código quebrado).
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, copyFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { build } from "esbuild";
import { T, IDIOMAS, NOME_IDIOMA, HTML_LANG, CODIGO_ENTRADA, TECNOLOGIAS, TEC_RODAPE, TEC_INTRO } from "./textos.mjs";
import { markdown, lerCabecalho, escHTML as esc } from "./md.mjs";
import { simboloSVG, simboloBarra, CORES_SELO } from "./marca.mjs";
import { iconeTec } from "./icones-tec.mjs";
import { DESC_REF, PARAMS_REF } from "./ref-desc.mjs";
import { GRUPOS_REF, EXEMPLOS_REF } from "./exemplos-ref.mjs";

const RAIZ_REPO = new URL("../", import.meta.url).pathname;
const SAIDA = join(RAIZ_REPO, "_site");
const DOCS = join(RAIZ_REPO, "docs/site");
const ler = (p) => readFileSync(join(RAIZ_REPO, p), "utf8");
function escrever(caminho, conteudo) { const p = join(SAIDA, caminho); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, conteudo); }
function copiar(de, para) { const p = join(SAIDA, para); mkdirSync(dirname(p), { recursive: true }); copyFileSync(join(RAIZ_REPO, de), p); }

// ---------- motor PSEUDO (para conferir, traduzir e colorir os exemplos) ----------
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const falso = () => new Proxy(function () {}, { get: (_, k) => (k === "width" || k === "height" ? 0 : falso()), apply: () => falso(), set: () => true });
const telaFalsa = () => ({ width: 0, height: 0, style: {}, getContext: () => falso() });
const ED = await import(join(RAIZ_REPO, "dist/pseudo-editor.mjs"));
const P = ED.Pseudo;
const EXT = new ED.IdeLibs({ canvas: telaFalsa(), overlay: telaFalsa() }).extensions;
const ENGINE = await import(join(RAIZ_REPO, "dist/pseudo.debug.mjs"));

// Descrições das funções (português) vêm da ajuda do editor; catálogo dos apps vem do montador
async function carregarTS(entrada) {
  const r = await build({ entryPoints: [join(RAIZ_REPO, entrada)], bundle: true, format: "esm", platform: "neutral", write: false, loader: { ".luau": "text", ".css": "text" }, logLevel: "silent" });
  return import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
}
const AJUDA = await carregarTS("editor/ajuda-conteudo.ts");
const APPS = await carregarTS("apps/componentes.ts");
const PALETA = await carregarTS("editor/blocos/paleta.ts");

// ---------- utilidades ----------
const DIRETIVA = { pt: "--!idioma pt", en: "--!language en", es: "--!idioma es" };
const semDiretiva = (c) => c.replace(/^--!(idioma|language)\s+\w+\s*\n/, "").replace(/\s+$/, "");
const b64url = (s) => Buffer.from(s, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function colorir(codigo, lang) {
  const toks = P.highlight(codigo, { lang, extensions: EXT });
  let out = "", pos = 0;
  for (const t of toks) {
    if (t.from < pos) continue;
    out += esc(codigo.slice(pos, t.from));
    const cls = ["punct", "operator", "variable", "definition"].includes(t.cls) ? "" : t.cls;
    out += cls ? `<span class="tk-${cls}">${esc(codigo.slice(t.from, t.to))}</span>` : esc(codigo.slice(t.from, t.to));
    pos = t.to;
  }
  return out + esc(codigo.slice(pos));
}
const ic = (nome, tam = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true">${ICONES[nome]}</svg>`;
const ICONES = {
  codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  celular: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  controle: '<path d="M7 8h10a5 5 0 0 1 4.6 7l-1 2.3a2.2 2.2 0 0 1-3.6.6L15 16H9l-2 1.9a2.2 2.2 0 0 1-3.6-.6l-1-2.3A5 5 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/>',
  livro: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/>',
  instalar: '<path d="M12 3v11"/><path d="M7.5 9.5L12 14l4.5-4.5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  seta: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  historico: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
  aluno: '<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c0 1.5 2.5 3 5 3s5-1.5 5-3v-4"/>',
  professor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l2-4M17 20l-2-4"/><path d="M7 9h6M7 12h4"/>',
  tecnico: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  blocos: '<path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4z"/>',
  jogar: '<path d="M7 5l12 7-12 7z"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  dica: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
};
const hexIcone = (nome, cor, tam = 56) => `<svg class="hex" viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true"><polygon points="32,2 58,17 58,47 32,62 6,47 6,17" fill="${cor}" fill-opacity=".16" stroke="${cor}" stroke-width="2"/><g transform="translate(18 18) scale(1.17)" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</g></svg>`;
const COR_PORTA = { editor: "#8fd651", apps: "#4fd6d0", jogos: "#c9b6ff", docs: "#ffd27f" };
const ICONE_PORTA = { editor: "codigo", apps: "celular", jogos: "controle", docs: "livro" };

// ---------- páginas da documentação ----------
const ORDEM_GRUPOS = ["comecar", "alunos", "professores", "tecnicos", "ferramentas", "referencia", "sobre"];
function lerPaginas(lang) {
  const pasta = join(DOCS, lang);
  if (!existsSync(pasta)) return new Map();
  const m = new Map();
  for (const arq of readdirSync(pasta).filter((a) => a.endsWith(".md"))) {
    const { meta, corpo } = lerCabecalho(readFileSync(join(pasta, arq), "utf8"));
    m.set(arq.replace(/\.md$/, ""), { slug: arq.replace(/\.md$/, ""), meta, corpo, lang });
  }
  return m;
}
const PAGINAS_PT = lerPaginas("pt");
const ESTRUTURA = [...PAGINAS_PT.values()].sort((a, b) => ORDEM_GRUPOS.indexOf(a.meta.grupo) - ORDEM_GRUPOS.indexOf(b.meta.grupo) || a.meta.ordem - b.meta.ordem).map((p) => ({ slug: p.slug, grupo: p.meta.grupo }));
for (const p of ESTRUTURA) if (!ORDEM_GRUPOS.includes(p.grupo)) throw new Error(`grupo desconhecido em ${p.slug}: ${p.grupo}`);
const MUDANCAS = JSON.parse(readFileSync(join(DOCS, "mudancas.json"), "utf8")).sort((a, b) => b.data.localeCompare(a.data));

// ---------- moldura comum (topo e rodapé) ----------
const gaburaSVG = Buffer.from(/"fav": "data:image\/svg\+xml;base64,([^"]+)"/.exec(ler("jogos/src/arte/marca.js"))[1], "base64").toString("utf8");
function textosCliente(t) {
  return JSON.stringify({ semSuporte: t.semSuporte, instalarBotao: t.instalarBotao, instalarAtualizar: t.instalarAtualizar, instalado: t.instalado("{}"), cerca: t.cerca("{}"), baixando: t.baixando("{}"), falhou: t.falhou, dicaInstalar: t.dicaInstalar, copiado: t.copiado, verEmBlocos: t.verEmBlocos, verCodigo: t.verCodigo, carregandoBlocos: t.carregandoBlocos, semResultados: t.semResultados }).replace(/</g, "\\u003c");
}
function pagina({ lang, raiz, titulo, descricao, ativo = null, corpo, outros, selo = null, classeCorpo = "" }) {
  const t = T[lang];
  const inicioLang = raiz + (lang === "pt" ? "" : lang + "/");
  const nav = ["editor", "apps", "jogos", "docs"].map((k) => {
    const href = k === "docs" ? `${raiz}docs/${lang}/` : `${raiz}${k}/`;
    return `<a href="${href}"${ativo === k ? ' aria-current="page"' : ""}>${t.nav[k]}</a>`;
  }).join("");
  const idiomas = IDIOMAS.map((l) => `<a href="${outros[l]}" data-idioma="${l}" hreflang="${HTML_LANG[l]}" lang="${HTML_LANG[l]}" title="${NOME_IDIOMA[l]}"${l === lang ? ' aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[lang]}" data-raiz="${raiz}" data-idioma="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao || t.slogan)}">
<meta name="theme-color" content="#0c1a24">
<link rel="icon" href="${raiz}recursos/icones/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${raiz}recursos/icones/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="${raiz}recursos/icones/icone-180.png">
<link rel="manifest" href="${raiz}manifest.webmanifest">
${IDIOMAS.map((l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${outros[l]}">`).join("\n")}
<link rel="stylesheet" href="${raiz}recursos/estilo.css">
<script type="module" src="${raiz}recursos/cliente.js"></script>
</head>
<body class="${classeCorpo}">
<a class="pular" href="#conteudo">${lang === "en" ? "Skip to content" : lang === "es" ? "Saltar al contenido" : "Pular para o conteúdo"}</a>
<header class="topo">
  <a class="marca" href="${inicioLang}" title="PSEUDO">${simboloBarra(36)}<b>PSEUDO</b>${selo ? `<span class="selo" style="background:${CORES_SELO[selo]}">${selo}</span>` : ""}</a>
  <nav aria-label="PSEUDO">${nav}</nav>
  <div class="direita">
    <span class="idiomas" role="group" aria-label="${t.idioma}">${idiomas}</span>
    <div class="instalar-caixa">
      <button class="bt sec bt-instalar" aria-expanded="false" aria-controls="painel-instalar">${ic("instalar")}<span>${t.instalar}</span></button>
      <div class="painel-instalar" id="painel-instalar" hidden role="dialog" aria-label="${t.instalarTitulo}">
        <h2>${ic("instalar", 26)}${t.instalarTitulo}</h2>
        ${t.instalarLinhas.map((l) => `<p>${l}</p>`).join("")}
        <p class="status" role="status"></p>
        <progress max="1" value="0" hidden></progress>
        <div class="linha-botoes"><button class="bt acao bt-guardar">${ic("instalar")}<span>${t.instalarBotao}</span></button><button class="bt ter bt-fechar-painel">${t.agoraNao}</button><span class="tam"></span></div>
      </div>
    </div>
    <button class="bt-menu" aria-label="${t.menu}" aria-expanded="false">${ic("menu", 22)}</button>
  </div>
</header>
${corpo}
<footer class="rodape">
  <span><img src="${raiz}recursos/gabura.svg" alt="Gabura Digital">${t.rodape} · v${P.VERSION}</span>
  <span class="links"><a href="${raiz}docs/${lang}/tecnologias.html">${t.tecnologias}</a><a href="${raiz}docs/${lang}/mudancas.html">${t.mudancas}</a></span>
</footer>
<script type="application/json" id="textos-js">${textosCliente(t)}</script>
</body>
</html>
`;
}

// ---------- código nas páginas ----------
let exemplosConferidos = 0;
function blocoCodigo(texto, tipo, opcoes, lang, raiz, onde) {
  const t = T[lang];
  if (tipo !== "pseudo") {
    return `<div class="codigo-simples"><pre>${esc(texto)}</pre><button class="bt ter mini bt-copiar" style="margin-top:8px">${ic("copiar", 16)}<span>${t.copiar}</span></button></div>`;
  }
  const so = opcoes.includes("so-este-idioma");
  const fonte = /^--!/.test(texto) ? texto : `${DIRETIVA[lang]}\n${texto}`;
  if (!opcoes.includes("sem-conferir")) {
    const erros = P.check(fonte, { lang, extensions: EXT }).filter((d) => d.severity === "error");
    if (erros.length) throw new Error(`Exemplo com erro em ${onde}:\n${texto}\n→ ${erros.map((e) => e.message || e.title || e.code).join("; ")}`);
    exemplosConferidos++;
  }
  const versoes = {};
  for (const L of so ? [lang] : IDIOMAS) {
    const r = P.translate(fonte, L, { lang, extensions: EXT });
    versoes[L] = semDiretiva(r.ok ? r.value : fonte);
  }
  const ativo = lang;
  const abas = so ? "" : `<span class="abas" role="tablist">${IDIOMAS.map((L) => `<button role="tab" data-l="${L}" aria-selected="${L === ativo}">${L.toUpperCase()}</button>`).join("")}</span>`;
  const editor = opcoes.includes("sem-editor") ? "" : (() => {
    const hrefs = Object.fromEntries(Object.entries(versoes).map(([L, c]) => [L, `${raiz}editor/#codigo=${b64url(DIRETIVA[L] + "\n" + c + "\n")}`]));
    return `<a class="bt sec mini bt-editor" href="${hrefs[ativo]}" ${Object.entries(hrefs).map(([L, h]) => `data-href-${L}="${h}"`).join(" ")}>${ic("jogar", 16)}<span>${t.abrirNoEditor}</span></a>`;
  })();
  const blocos = opcoes.includes("sem-blocos") ? "" : `<button class="bt ter mini bt-blocos" aria-expanded="false">${ic("blocos", 16)}<span>${t.verEmBlocos}</span></button>`;
  return `<div class="codigo">
<div class="codigo-barra">${abas}<span class="acoes">${blocos}<button class="bt ter mini bt-copiar">${ic("copiar", 16)}<span>${t.copiar}</span></button>${editor}</span></div>
${Object.entries(versoes).map(([L, c]) => `<pre data-l="${L}"${L === ativo ? "" : " hidden"} lang="${HTML_LANG[L]}">${colorir(c, L)}</pre>`).join("\n")}
${blocos ? '<div class="area-blocos" hidden></div>' : ""}
</div>`;
}

// ---------- diretivas: telas, referência e componentes ----------
function tela(nome, raiz) {
  const arq = join(RAIZ_REPO, "site/telas", nome + ".json");
  if (!existsSync(arq)) throw new Error("tela sem captura: " + nome);
  const d = JSON.parse(readFileSync(arq, "utf8"));
  return `<figure class="tela-ferramenta"><img src="${raiz}recursos/telas/${d.imagem}" width="${d.largura}" height="${d.altura}" alt="${esc(d.alt || nome)}" loading="lazy">${d.pontos.map(([x, y], i) => `<span class="num" style="left:${((x / d.largura) * 100).toFixed(2)}%;top:${((y / d.altura) * 100).toFixed(2)}%">${i + 1}</span>`).join("")}</figure>`;
}
const cod = (s) => `\`${String(s).replace(/\|/g, "\\|")}\``;
function tabelaMD(cab, linhas) { return [`| ${cab.join(" | ")} |`, `| ${cab.map(() => "---").join(" | ")} |`, ...linhas.map((l) => `| ${l.join(" | ")} |`)].join("\n"); }
const ROT = {
  pt: { palavra: "Palavra", tipo: "Tipo", evento: "Evento", tecla: "Tecla", funcao: "Função", faz: "O que faz", luau: "Luau", pt: "Português", en: "Inglês", es: "Espanhol", contextuais: "Palavras contextuais (só valem em certos lugares):", modulo: "Módulo", prop: "Propriedade", inicial: "Inicial", eventos: "Eventos", acoes: "Ações", soLeitura: "só leitura", programa: "pelo programa", naoAparece: "Não aparece na tela.", letras: "Letras e números valem como estão: `tecla(\"a\")`, `tecla(\"7\")`." },
  en: { palavra: "Keyword", tipo: "Type", evento: "Event", tecla: "Key", funcao: "Function", faz: "What it does", luau: "Luau", pt: "Portuguese", en: "English", es: "Spanish", contextuais: "Contextual words (only special in some places):", modulo: "Module", prop: "Property", inicial: "Initial", eventos: "Events", acoes: "Actions", soLeitura: "read-only", programa: "set by the program", naoAparece: "Not shown on screen.", letras: "Letters and digits work as they are: `key(\"a\")`, `key(\"7\")`." },
  es: { palavra: "Palabra", tipo: "Tipo", evento: "Evento", tecla: "Tecla", funcao: "Función", faz: "Qué hace", luau: "Luau", pt: "Portugués", en: "Inglés", es: "Español", contextuais: "Palabras contextuales (solo valen en ciertos lugares):", modulo: "Módulo", prop: "Propiedad", inicial: "Inicial", eventos: "Eventos", acoes: "Acciones", soLeitura: "solo lectura", programa: "por el programa", naoAparece: "No aparece en la pantalla.", letras: "Letras y números valen tal cual: `tecla(\"a\")`, `tecla(\"7\")`." },
};
const ordemIdiomas = (lang) => [lang, ...IDIOMAS.filter((l) => l !== lang)];
function referencia(qual, lang) {
  const r = ROT[lang], L3 = ordemIdiomas(lang);
  const cab = L3.map((l) => r[l]);
  if (qual === "palavras") {
    return [tabelaMD([...cab, r.luau], Object.entries(ENGINE.KEYWORDS).map(([id, n]) => [...L3.map((l) => cod(n[l])), cod(id)])), "", r.contextuais, "",
      tabelaMD(cab, Object.values(ENGINE.CONTEXTUAL).map((n) => L3.map((l) => cod(n[l])))), "", `### ${r.tipo}`, "",
      tabelaMD([...cab, r.luau], Object.entries(ENGINE.TYPES).map(([id, n]) => [...L3.map((l) => cod(n[l])), cod(id)]))].join("\n");
  }
  if (qual === "eventos") {
    return [tabelaMD([...cab, "Luau (`Pseudo.on`)"], Object.entries(ENGINE.EVENTS).map(([id, n]) => [...L3.map((l) => cod(n[l])), cod(id)])), "", `### ${r.tecla}`, "",
      tabelaMD(cab, Object.values(ENGINE.KEYS).map((n) => L3.map((l) => cod(n[l])))), "", r.letras].join("\n");
  }
  if (qual === "funcoes") {
    const linhas = [];
    const desc = (id) => (DESC_REF[lang] && DESC_REF[lang][id]) || (AJUDA.DESC[id] ? AJUDA.DESC[id][1] : "");
    const assinatura = (id, nome, mod) => {
      const pt = AJUDA.DESC[id]?.[0];
      const args = pt && /\(([^)]*)\)/.exec(pt)?.[1];
      const traduzir = (a) => a.split(/,\s*/).map((p) => (PARAMS_REF[lang] && PARAMS_REF[lang][p.trim()]) || p.trim()).join(", ");
      const nomeCompleto = mod ? `${mod}.${nome}` : nome;
      if (pt && !pt.includes("(")) return nomeCompleto;
      return `${nomeCompleto}(${args ? (lang === "pt" ? args : traduzir(args)) : ""})`;
    };
    linhas.push(tabelaMD([r.funcao, r.faz, ...L3.slice(1).map((l) => r[l]), r.luau],
      ENGINE.STDLIB.filter((d) => d.kind === "fn").map((d) => [cod(assinatura(d.id, d.names[lang])), desc(d.id), ...L3.slice(1).map((l) => cod(d.names[l])), cod(typeof d.luau === "string" ? d.luau : d.id)])));
    for (const m of ENGINE.STDLIB.filter((d) => d.kind === "module")) {
      linhas.push("", `### ${r.modulo} \`${m.names[lang]}\``, "");
      linhas.push(tabelaMD([r.funcao, r.faz, ...L3.slice(1).map((l) => r[l]), r.luau],
        m.members.map((d) => { const id = `${m.id}.${d.id}`; return [cod(assinatura(id, d.names[lang], m.names[lang])), desc(id), ...L3.slice(1).map((l) => cod(`${m.names[l]}.${d.names[l]}`)), cod(typeof d.luau === "string" ? d.luau : id)]; })));
    }
    return linhas.join("\n");
  }
  if (qual === "editor") { // tartaruga, tela, som e arquivo (bibliotecas do editor)
    const linhas = [];
    const desc = (id) => (DESC_REF[lang] && DESC_REF[lang][id]) || (AJUDA.DESC[id] ? AJUDA.DESC[id][1] : "");
    const cabF = [r.funcao, r.faz, ...L3.slice(1).map((l) => r[l])];
    for (const ext of EXT) {
      linhas.push("", `### ${ext.names[lang]}`, "");
      if (ext.functions) linhas.push(tabelaMD(cabF, ext.functions.map((d) => [cod(d.names[lang]), desc(`${ext.id}.${d.id}`), ...L3.slice(1).map((l) => cod(d.names[l]))])));
      for (const m of ext.modules || []) {
        const itens = [...(m.functions || []), ...(m.constants || [])];
        linhas.push(tabelaMD(cabF, itens.map((d) => [cod(`${m.names[lang]}.${d.names[lang]}`), desc(`${m.id}.${d.id}`), ...L3.slice(1).map((l) => cod(`${m.names[l]}.${d.names[l]}`))])));
      }
    }
    return linhas.join("\n");
  }
  throw new Error("referência desconhecida: " + qual);
}
// ---------- referência com um exemplo por função (::: exemplos tartaruga) ----------
const DEFS = new Map();
for (const g of ENGINE.catalog({ extensions: EXT }).globals) {
  if (g.kind === "module") for (const m of g.members) DEFS.set(m.id, { d: m, mod: g });
  else DEFS.set(g.id, { d: g });
}
const ROT_EX = { pt: "Bloco", en: "Block", es: "Bloque" };
function assinaturaRef(id, lang) {
  const info = DEFS.get(id);
  if (!info) throw new Error("função de exemplo que não existe no motor: " + id);
  const nome = info.mod ? `${info.mod.names[lang]}.${info.d.names[lang]}` : info.d.names[lang];
  const pt = AJUDA.DESC[id]?.[0];
  if (!pt || !pt.includes("(")) return nome;
  const args = /\(([^)]*)\)/.exec(pt)?.[1] ?? "";
  const traduzir = (a) => a.split(/,\s*/).map((p) => (PARAMS_REF[lang] && PARAMS_REF[lang][p.trim()]) || p.trim()).join(", ");
  return `${nome}(${lang === "pt" || !args ? args : traduzir(args)})`;
}
/** Frase do bloco como aparece na paleta: "avance ( ) passos". */
function fraseBloco(id, lang) {
  const info = DEFS.get(id);
  if (PALETA.MATEMATICA_MENU.includes(id)) return `[${info.d.names[lang]} ▾] ${PALETA.DE[lang]} ( )`;
  const n = PALETA.ARGS[id]?.length;
  let f = PALETA.fraseDe(id, lang, n) ?? PALETA.fraseDe(id, lang);
  if (!f && info?.d.block?.[lang]) f = info.d.block[lang];
  return f ? f.replace(/\{\d\}/g, "( )").replace(/\n/g, " ") : null;
}
function exemplosRef(grupo, lang) {
  const grupos = GRUPOS_REF[grupo];
  if (!grupos) throw new Error("grupo de exemplos desconhecido: " + grupo);
  const desc = (id) => (DESC_REF[lang] && DESC_REF[lang][id]) || (AJUDA.DESC[id] ? AJUDA.DESC[id][1] : "");
  const L = [];
  for (const [pt, en, es, ids] of grupos) {
    L.push(`## ${{ pt, en, es }[lang]}`, "");
    for (const id of ids) {
      const ex = EXEMPLOS_REF[id];
      if (!ex) throw new Error("função sem exemplo: " + id);
      if (!desc(id)) throw new Error("função sem descrição: " + id);
      const r = P.translate(`${DIRETIVA.pt}\n${ex}\n`, lang, { extensions: EXT });
      if (!r.ok) throw new Error(`exemplo de ${id} não traduz para ${lang}`);
      const frase = fraseBloco(id, lang);
      L.push(`### ${cod(assinaturaRef(id, lang))}`, "", desc(id), "");
      if (frase) L.push(`**${ROT_EX[lang]}:** ${cod(frase)}`, "");
      L.push("```pseudo", r.value.replace(/\s+$/, ""), "```", "");
    }
  }
  return L.join("\n");
}

function componentes(lang) {
  const r = ROT[lang], L = [];
  const dicaComp = (t) => (DESC_REF[lang]?.["app." + t.id]) || t.dica;
  for (const cat of APPS.CATEGORIAS) {
    const tipos = APPS.TIPOS.filter((t) => t.categoria === cat.id);
    if (!tipos.length) continue;
    L.push(`## ${cat.names[lang]}`, "");
    for (const t of tipos) {
      L.push(`### ${t.names[lang]}`, "", `${dicaComp(t)}${t.visivel ? "" : " " + r.naoAparece}`, "");
      if (t.props.length) {
        L.push(tabelaMD([r.prop, r.tipo, r.inicial], t.props.map((d) => [cod(d.names[lang]), `${d.tipo}${d.leitura ? ` (${r.soLeitura})` : ""}${d.opcoes ? ": " + d.opcoes.map(([v]) => v).join(", ") : ""}`, d.soPrograma ? `(${r.programa})` : cod(JSON.stringify(d.padrao))])), "");
      }
      if (t.eventos.length) L.push(`**${r.eventos}:** ${t.eventos.map((e) => cod(APPS.NOMES_EVENTO[e][lang])).join(", ")}`, "");
      if (t.metodos.length) L.push(`**${r.acoes}:** ${t.metodos.map((m) => cod(`${m.names[lang]}(${m.args.map((a) => a[lang] ?? a.pt).join(", ")})`)).join(", ")}`, "");
    }
  }
  return L.join("\n");
}

// ---------- montagem das páginas da documentação ----------
const busca = Object.fromEntries(IDIOMAS.map((l) => [l, []]));
function linkDocs(destino, raiz, lang) {
  if (/^(https?:|mailto:|#)/.test(destino)) return destino;
  if (destino.startsWith("@")) { const [k, resto = ""] = destino.slice(1).split(/(?=[#/])/); return ({ editor: `${raiz}editor/`, apps: `${raiz}apps/`, jogos: `${raiz}jogos/`, raiz: raiz })[k] + resto.replace(/^\//, ""); }
  if (destino.startsWith("img/")) return `${raiz}recursos/${destino}`;
  if (/^[a-z0-9-]+(#.*)?$/.test(destino)) { const [slug, ancora = ""] = destino.split("#"); if (!PAGINAS_PT.has(slug) && !["tecnologias", "mudancas", "index"].includes(slug)) throw new Error("link para página que não existe: " + slug); return `${slug}.html${ancora ? "#" + ancora : ""}`; }
  return destino;
}
function renderMD(md, lang, raiz, onde) {
  return markdown(md, {
    link: (d) => linkDocs(d, raiz, lang),
    codigo: (texto, tipo, opcoes) => blocoCodigo(texto, tipo, opcoes, lang, raiz, onde),
    rotuloCaixa: (tipo) => esc(T[lang].callout[tipo] || tipo),
    diretiva: (nome, arg) => {
      if (nome === "tela") return { html: tela(arg, raiz) };
      if (nome === "ref") { const r = renderMD(referencia(arg, lang), lang, raiz, onde); return { html: r.html, texto: r.texto }; }
      if (nome === "exemplos") { const r = renderMD(exemplosRef(arg, lang), lang, raiz, onde); return { html: r.html, texto: r.texto }; }
      if (nome === "componentes") { const r = renderMD(componentes(lang), lang, raiz, onde); return { html: r.html, texto: r.texto }; }
      throw new Error(`diretiva desconhecida em ${onde}: ${nome}`);
    },
  });
}
function lateral(lang, aqui, raiz, titulos) {
  const t = T[lang];
  const grupos = ORDEM_GRUPOS.map((g) => {
    let itens = ESTRUTURA.filter((p) => p.grupo === g).map((p) => `<a href="${p.slug}.html"${p.slug === aqui ? ' aria-current="page"' : ""}>${esc(titulos.get(p.slug))}</a>`).join("");
    if (g === "sobre") itens = [["tecnologias", t.tecnologias], ["mudancas", t.mudancas]].map(([slug, nome]) => `<a href="${slug}.html"${slug === aqui ? ' aria-current="page"' : ""}>${esc(nome)}</a>`).join("") + itens;
    return itens ? `<h3>${t.grupos[g]}</h3>${itens}` : "";
  }).join("");
  return `<aside class="lateral" aria-label="${t.docs}">
  <div class="busca">${ic("busca")}<input type="search" placeholder="${t.buscarCurto}" aria-label="${t.buscar}"><ul class="resultados"></ul></div>
  <button class="bt ter bt-lateral" aria-expanded="false">${ic("menu")}<span>${t.docs}</span></button>
  <nav><a class="inicio-docs" href="./">${t.docs}</a>${grupos}</nav>
</aside>`;
}
function outrosIdiomas(caminho) { return Object.fromEntries(IDIOMAS.map((l) => [l, caminho(l)])); }

function gerarDocs(lang) {
  const t = T[lang], raiz = "../../";
  const paginas = lerPaginas(lang);
  const pegar = (slug) => paginas.get(slug) || { ...PAGINAS_PT.get(slug), falta: lang !== "pt" };
  const titulos = new Map(ESTRUTURA.map((p) => [p.slug, pegar(p.slug).meta.titulo]));
  const outros = (slug) => outrosIdiomas((l) => `../${l}/${slug}.html`);
  ESTRUTURA.forEach((p, i) => {
    const pg = pegar(p.slug);
    const langConteudo = pg.falta ? "pt" : lang;
    const r = renderMD(pg.corpo, langConteudo, raiz, `${lang}/${p.slug}`);
    const ant = ESTRUTURA[i - 1], prox = ESTRUTURA[i + 1];
    const indice = r.titulos.filter((x) => x.nivel <= 3);
    const corpo = `<div class="docs">
${lateral(lang, p.slug, raiz, titulos)}
<main class="conteudo" id="conteudo">
  <p class="trilha-migalha">${t.grupos[p.grupo]}</p>
  <h1>${esc(pg.meta.titulo)}</h1>
  ${pg.meta.resumo ? `<p class="resumo">${esc(pg.meta.resumo)}</p>` : ""}
  ${pg.falta ? `<p class="aviso-traducao">${t.faltaTraducao}</p>` : ""}
  ${r.html}
  <nav class="navegar">${ant ? `<a href="${ant.slug}.html"><small>← ${t.anterior}</small><b>${esc(titulos.get(ant.slug))}</b></a>` : ""}${prox ? `<a class="prox" href="${prox.slug}.html"><small>${t.proxima} →</small><b>${esc(titulos.get(prox.slug))}</b></a>` : ""}</nav>
</main>
${indice.length > 1 ? `<aside class="indice" aria-label="${t.nestaPagina}"><h3>${t.nestaPagina}</h3>${indice.map((x) => `<a href="#${x.id}"${x.nivel === 3 ? ' class="sub"' : ""}>${esc(x.texto)}</a>`).join("")}</aside>` : ""}
</div>`;
    escrever(`docs/${lang}/${p.slug}.html`, pagina({ lang, raiz, titulo: `${pg.meta.titulo} · ${t.docs} PSEUDO`, descricao: pg.meta.resumo, ativo: "docs", corpo, outros: outros(p.slug), selo: "docs" }));
    busca[lang].push({ t: pg.meta.titulo, u: `${p.slug}.html`, g: t.grupos[p.grupo], s: r.titulos.map((x) => x.texto).join(" · "), x: r.texto.slice(0, 4000) });
  });

  // páginas especiais (no grupo Sobre): tecnologias e registro de mudanças
  const especial = (slug, titulo, html, textoBusca) => {
    const corpo = `<div class="docs">${lateral(lang, slug, raiz, titulos)}<main class="conteudo conteudo-largo" id="conteudo"><p class="trilha-migalha">${t.grupos.sobre}</p>${html}</main></div>`;
    escrever(`docs/${lang}/${slug}.html`, pagina({ lang, raiz, titulo: `${titulo} · PSEUDO`, ativo: "docs", corpo, outros: outros(slug), selo: "docs" }));
    busca[lang].push({ t: titulo, u: `${slug}.html`, g: t.grupos.sobre, s: "", x: textoBusca });
  };
  especial("tecnologias", t.tecnologias, `<h1 style="display:flex;align-items:center;gap:12px">${ic("coracao", 34).replace('class="ic"', 'class="ic" style="color:var(--coral)"')}${t.tecnologias}</h1>
<p class="resumo">${TEC_INTRO[lang][0]}<br>${TEC_INTRO[lang][1]}</p>
<div class="tecs">${TECNOLOGIAS.map((x) => `<section class="tec">${iconeTec(x.id)}<div><h2>${x.nome}<a href="${x.url}" rel="noopener" target="_blank">${t.siteOficial}</a></h2><p>${x[lang][0]}</p><p class="uso">${t.noPseudo} ${x[lang][1]}</p></div></section>`).join("")}</div>
<p style="color:var(--lavanda);font-size:14px;margin-top:22px">${TEC_RODAPE[lang]}</p>`,
  TECNOLOGIAS.map((x) => `${x.nome} ${x[lang].join(" ")}`).join(" "));

  const porData = new Map();
  for (const m of MUDANCAS) { if (!porData.has(m.data)) porData.set(m.data, []); porData.get(m.data).push(m); }
  const corTipo = { novo: "var(--lima)", melhoria: "var(--aqua)", correcao: "var(--coral)" };
  const produtos = [...new Set(MUDANCAS.map((m) => m.produto))];
  especial("mudancas", t.mudancas, `<h1 style="display:flex;align-items:center;gap:12px">${ic("historico", 34).replace('class="ic"', 'class="ic" style="color:var(--aqua)"')}${t.mudancas}</h1>
<div class="filtro" role="group"><button aria-pressed="true" data-produto="">${t.tudo}</button>${produtos.map((p) => `<button aria-pressed="false" data-produto="${p}">${t.produtos[p]}</button>`).join("")}</div>
${[...porData].map(([data, itens]) => `<section class="cartao-data"><h2>${t.data(data)}</h2><ul>${itens.map((m) => `<li data-produto="${m.produto}"><span class="ponto" style="background:${corTipo[m.tipo]}"></span><span><span class="tipo" style="color:${corTipo[m.tipo]}">${t.tipos[m.tipo]} · ${t.produtos[m.produto]}:</span> ${esc(m.texto[lang] || m.texto.pt)}</span></li>`).join("")}</ul></section>`).join("\n")}`,
  MUDANCAS.map((m) => m.texto[lang] || m.texto.pt).join(" "));

  // início da documentação (três trilhas + guias + novidades + agradecimentos)
  const trilha = (g, icone, cor) => `<section class="trilha" style="border-color:${cor}99"><div class="cab">${hexIcone(icone, cor)}<h2>${t.trilhas[g][0]}</h2></div><p>${t.trilhas[g][1]}</p><ul>${ESTRUTURA.filter((p) => p.grupo === g).slice(0, 6).map((p) => `<li><a href="${p.slug}.html">${ic("seta", 16).replace('class="ic"', `class="ic" style="color:${cor}"`)}${esc(titulos.get(p.slug))}</a></li>`).join("")}</ul></section>`;
  const comecar = ESTRUTURA.filter((p) => p.grupo === "comecar");
  const corpoInicio = `<main class="docs-inicio" id="conteudo">
<div class="cabeca"><div><h1>${t.docs}</h1><p>${t.docsSub} <a href="${comecar[0].slug}.html">${esc(titulos.get(comecar[0].slug))}</a> · <a href="${comecar[1].slug}.html">${esc(titulos.get(comecar[1].slug))}</a></p></div>
<div class="busca">${ic("busca")}<input type="search" placeholder="${t.buscar}" aria-label="${t.buscar}"><ul class="resultados"></ul></div></div>
<div class="trilhas">${trilha("alunos", "aluno", "#8fd651")}${trilha("professores", "professor", "#4fd6d0")}${trilha("tecnicos", "tecnico", "#c9b6ff")}</div>
<h2 class="guias-titulo">${t.guias}</h2>
<div class="guias">${["editor", "apps", "jogos"].map((k) => `<a class="guia" href="${k}.html">${hexIcone(ICONE_PORTA[k], COR_PORTA[k], 50)}<span><b>${t.guiasItens[k][0]}</b><span>${t.guiasItens[k][1]}</span></span></a>`).join("")}</div>
<div class="duas">
<section class="bloco-inicio"><h2>${ic("historico").replace('class="ic"', 'class="ic" style="color:var(--aqua)"')}${t.novidades}<a class="ver" href="mudancas.html">${t.verRegistro}</a></h2>${MUDANCAS.slice(0, 3).map((m) => `<p class="novidade"><b>${t.data(m.data).replace(/\/\d{4}$/, "").replace(/, \d{4}$/, "")}</b><span>${esc(m.texto[lang] || m.texto.pt)}</span></p>`).join("")}</section>
<section class="bloco-inicio"><h2>${ic("coracao").replace('class="ic"', 'class="ic" style="color:var(--coral)"')}<a href="tecnologias.html" style="color:inherit;text-decoration:none">${t.gigantes}</a></h2><div class="icones-tec">${TECNOLOGIAS.map((x) => `<a href="tecnologias.html" title="${x.nome}">${iconeTec(x.id, 44)}</a>`).join("")}</div></section>
</div>
</main>`;
  escrever(`docs/${lang}/index.html`, pagina({ lang, raiz, titulo: `${t.docs} · PSEUDO`, descricao: t.docsSub, ativo: "docs", corpo: corpoInicio, outros: outrosIdiomas((l) => `../${l}/`), selo: "docs" }));
  escrever(`docs/${lang}/busca.json`, JSON.stringify(busca[lang]));
}

// ---------- entrada (opção C aprovada) ----------
function blocosEntrada(lang) {
  const r = { pt: ["repita", "vezes", "escreva", "Olá!"], en: ["repeat", "times", "print", "Hello!"], es: ["repetir", "veces", "escribir", "¡Hola!"] }[lang];
  return `<svg viewBox="0 0 230 140" width="230" height="140" role="img" aria-label="${r[0]} 3 ${r[1]}: ${r[2]} ${r[3]}">
<path d="M2 2h12l4 4h10l4-4H226v38H48l-4 4H34l-4-4h-2v44H140v22H2z" fill="#ffab19" stroke="#cf8b17" stroke-width="1.5" stroke-linejoin="round"/>
<text x="12" y="27" font-family="Nunito" font-weight="800" font-size="15" fill="#fff">${r[0]}</text>
<rect x="${20 + r[0].length * 8.5}" y="9" width="32" height="24" rx="12" fill="#fff"/><text x="${36 + r[0].length * 8.5}" y="26" text-anchor="middle" font-family="Nunito" font-weight="700" font-size="14" fill="#555">3</text>
<text x="${58 + r[0].length * 8.5}" y="27" font-family="Nunito" font-weight="800" font-size="15" fill="#fff">${r[1]}</text>
<rect x="28" y="44" width="190" height="40" rx="5" fill="#9966ff" stroke="#774dcb" stroke-width="1.5"/>
<text x="40" y="69" font-family="Nunito" font-weight="800" font-size="15" fill="#fff">${r[2]}</text>
<rect x="${48 + r[2].length * 8.5}" y="51" width="80" height="26" rx="13" fill="#fff"/><text x="${88 + r[2].length * 8.5}" y="69" text-anchor="middle" font-family="Nunito" font-weight="700" font-size="14" fill="#555">${r[3]}</text>
</svg>`;
}
function gerarEntrada(lang) {
  const t = T[lang], raiz = lang === "pt" ? "./" : "../";
  const titulosCod = { pt: "Português", en: "English", es: "Español" };
  const corpo = `<main class="entrada" id="conteudo">
<div class="heroi">
  <div>
    <div class="heroi-marca">${simboloSVG(132, { rotulo: "" }).replace('aria-label=""', 'aria-hidden="true"').replace('role="img" ', "")}<h1>PSEUDO</h1></div>
    <h2>${t.slogan}</h2>
    <p class="sub">${t.entradaTexto[0]}<br>${t.entradaTexto[1]}</p>
    <a class="bt acao" href="${raiz}editor/">${ic("codigo")}<span>${t.abrirEditor}</span></a>
  </div>
  <div class="com-blocos">
    <div class="tres">${ordemIdiomas(lang).map((l) => `<div class="cartao-codigo"><span class="rotulo">${titulosCod[l]}</span><pre lang="${HTML_LANG[l]}">${colorir(CODIGO_ENTRADA[l], l)}</pre></div>`).join("")}</div>
    <div class="blocos-exemplo">${blocosEntrada(lang)}<br>${t.emBlocos}</div>
  </div>
</div>
<div class="portas">${["editor", "apps", "jogos", "docs"].map((k) => `<a class="porta" style="border-color:${COR_PORTA[k]}88" href="${k === "docs" ? `${raiz}docs/${lang}/` : `${raiz}${k}/`}"><span class="bola" style="background:${COR_PORTA[k]}29;color:${COR_PORTA[k]}">${ic(ICONE_PORTA[k], 24)}</span><span><b>${t.portas[k][0]}</b><span>${t.portas[k][1]}</span></span><span class="seta" style="color:${COR_PORTA[k]}">${ic("seta")}</span></a>`).join("")}</div>
</main>`;
  const outros = { pt: lang === "pt" ? "./" : "../", en: lang === "pt" ? "en/" : lang === "en" ? "./" : "../en/", es: lang === "pt" ? "es/" : lang === "es" ? "./" : "../es/" };
  let html = pagina({ lang, raiz, titulo: `PSEUDO · ${t.slogan}`, corpo, outros });
  if (lang === "pt") {
    // primeira visita: segue a escolha guardada ou o idioma do navegador
    html = html.replace("</head>", `<script>try{var e=localStorage.getItem("pseudo-idioma")||(navigator.language||"").slice(0,2);if(e==="en"||e==="es"){if(!localStorage.getItem("pseudo-idioma")||e!=="pt")location.replace(e+"/"+location.hash)}}catch(x){}</script>\n</head>`);
  }
  escrever(lang === "pt" ? "index.html" : `${lang}/index.html`, html);
}

// ---------- montagem ----------
rmSync(SAIDA, { recursive: true, force: true });
mkdirSync(SAIDA, { recursive: true });
// ferramentas (arquivos únicos já prontos pelo build)
copiar("dist/teste.html", "editor/index.html");
copiar("dist/apps.html", "apps/index.html");
copiar("dist/jogos.html", "jogos/index.html");
// bibliotecas usadas pelo "Ver em blocos" da documentação e para quem quiser embutir o PSEUDO
copiar("dist/pseudo-editor.js", "recursos/pseudo-editor.js");
copiar("dist/pseudo-blocos.js", "recursos/pseudo-blocos.js");
for (const f of ["pseudo.js", "pseudo.mjs", "pseudo-apps-runtime.js", "pseudo_runtime.luau"]) copiar(`dist/${f}`, `dist/${f}`);
// recursos do site
copiar("site/estilo.css", "recursos/estilo.css");
copiar("site/cliente.js", "recursos/cliente.js");
copiar("site/offline.js", "recursos/offline.js");
for (const f of readdirSync(join(RAIZ_REPO, "site/icones"))) copiar(`site/icones/${f}`, `recursos/icones/${f}`);
if (existsSync(join(RAIZ_REPO, "site/telas"))) for (const f of readdirSync(join(RAIZ_REPO, "site/telas")).filter((f) => /\.(png|webp|jpg)$/.test(f))) copiar(`site/telas/${f}`, `recursos/telas/${f}`);
if (existsSync(join(RAIZ_REPO, "docs/site/img"))) for (const f of readdirSync(join(RAIZ_REPO, "docs/site/img"))) copiar(`docs/site/img/${f}`, `recursos/img/${f}`);
escrever("recursos/gabura.svg", gaburaSVG);
const FS = "node_modules/@fontsource";
for (const [de, para] of [["baloo-2/files/baloo-2-latin-700-normal.woff2", "baloo-2-700"], ["baloo-2/files/baloo-2-latin-800-normal.woff2", "baloo-2-800"], ["nunito/files/nunito-latin-400-normal.woff2", "nunito-400"], ["nunito/files/nunito-latin-700-normal.woff2", "nunito-700"], ["nunito/files/nunito-latin-800-normal.woff2", "nunito-800"]]) copiar(`${FS}/${de}`, `recursos/fontes/${para}.woff2`);
// manifests (o site inteiro e os jogos sozinhos)
const icones = (raiz) => [{ src: `${raiz}recursos/icones/icone-192.png`, sizes: "192x192", type: "image/png" }, { src: `${raiz}recursos/icones/icone-512.png`, sizes: "512x512", type: "image/png" }, { src: `${raiz}recursos/icones/icone-512-maskable.png`, sizes: "512x512", type: "image/png", purpose: "maskable" }];
escrever("manifest.webmanifest", JSON.stringify({ name: "PSEUDO", short_name: "PSEUDO", description: "Programe na sua língua: editor, apps, jogos e documentação.", lang: "pt-BR", start_url: "./", scope: "./", display: "standalone", background_color: "#0c1a24", theme_color: "#0c1a24", icons: icones("./") }, null, 2));
escrever("jogos/manifest.webmanifest", JSON.stringify({ name: "PSEUDO games", short_name: "PSEUDO games", lang: "pt-BR", start_url: "./", scope: "./", display: "standalone", background_color: "#0c1a24", theme_color: "#0c1a24", icons: icones("../") }, null, 2));

for (const l of IDIOMAS) { gerarEntrada(l); gerarDocs(l); }
escrever("docs/index.html", `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>PSEUDO</title><meta name="viewport" content="width=device-width"><script>var l="pt";try{l=localStorage.getItem("pseudo-idioma")||(navigator.language||"pt").slice(0,2)}catch(e){}if(l!=="en"&&l!=="es")l="pt";location.replace(l+"/"+location.hash)</script></head><body><a href="pt/">Documentação</a> · <a href="en/">Docs</a> · <a href="es/">Documentación</a></body></html>`);
escrever("404.html", pagina({ lang: "pt", raiz: "/pseudo/", titulo: "PSEUDO · 404", corpo: `<main class="entrada" id="conteudo" style="text-align:center">${simboloSVG(120)}<h1 style="font-size:64px;margin:10px 0">404</h1><p class="sub">Esta caixa está vazia. · This box is empty. · Esta caja está vacía.</p><p><a class="bt acao" href="/pseudo/">PSEUDO</a></p></main>`, outros: { pt: "/pseudo/", en: "/pseudo/en/", es: "/pseudo/es/" } }));

// lista de arquivos para guardar sem internet (grupos "site" e "jogos") e a versão
function listar(pasta = SAIDA) { return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listar(join(pasta, e.name)) : [relative(SAIDA, join(pasta, e.name))])); }
const todos = listar().filter((f) => !f.startsWith("dist/") && f !== "404.html" && f !== "sw.js" && f !== "arquivos.json").sort();
const comPastas = (lista) => lista.flatMap((f) => (f.endsWith("index.html") ? [f.replace(/index\.html$/, "") || "./", f] : [f]));
const grupoJogos = ["jogos/index.html", "jogos/manifest.webmanifest", "recursos/icones/favicon.svg", "recursos/icones/icone-192.png", "recursos/icones/icone-512.png", "recursos/icones/icone-512-maskable.png"];
const hash = createHash("sha256");
for (const f of todos) hash.update(f).update(readFileSync(join(SAIDA, f)));
const versao = hash.digest("hex").slice(0, 12);
const tamanho = (lista) => lista.reduce((s, f) => s + statSync(join(SAIDA, f)).size, 0);
escrever("arquivos.json", JSON.stringify({ versao, grupos: { site: comPastas(todos), jogos: comPastas(grupoJogos) }, tamanhos: { site: tamanho(todos), jogos: tamanho(grupoJogos) } }));
escrever("sw.js", ler("site/sw.js").replace("__VERSAO__", versao));
escrever(".nojekyll", "");

console.log(`_site/ pronto (versão ${versao}): ${todos.length} arquivos, ${(tamanho(todos) / 1048576).toFixed(1)} MB; ${exemplosConferidos} exemplos de código conferidos; páginas por idioma: ${ESTRUTURA.length + 3}`);
