// Gera os arquivos de distribuição do motor PSEUDO.
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";

const common = { bundle: true, loader: { ".luau": "text" }, target: "es2020", legalComments: "eof" };
mkdirSync("dist", { recursive: true });

// Módulo ES (import { Pseudo } from "./pseudo.mjs")
await build({ ...common, entryPoints: ["src/index.ts"], format: "esm", outfile: "dist/pseudo.mjs", minify: true });
// Script clássico (<script src="pseudo.js">) → window.Pseudo
await build({ ...common, entryPoints: ["src/index.ts"], format: "iife", globalName: "PseudoLib", outfile: "dist/pseudo.js", minify: true,
  footer: { js: "window.Pseudo=PseudoLib.Pseudo;" } });
// Versão legível para estudo (sem minificar)
await build({ ...common, entryPoints: ["src/index.ts"], format: "esm", outfile: "dist/pseudo.debug.mjs" });
copyFileSync("runtime/pseudo_runtime.luau", "dist/pseudo_runtime.luau");
// Editor (CodeMirror 6 + motor): window.PseudoEditor e window.Pseudo
await build({ ...common, entryPoints: ["editor/editor.ts"], format: "iife", globalName: "PseudoEditorLib", outfile: "dist/pseudo-editor.js", minify: true,
  footer: { js: "window.PseudoEditor=PseudoEditorLib;window.Pseudo=PseudoEditorLib.Pseudo;" } });
await build({ ...common, entryPoints: ["editor/editor.ts"], format: "esm", outfile: "dist/pseudo-editor.mjs", minify: true });
// Blocos (Blockly com visual do Scratch 3): window.PseudoBlocos
await build({ ...common, entryPoints: ["editor/blocos/index.ts"], format: "iife", globalName: "PseudoBlocos", outfile: "dist/pseudo-blocos.js", minify: true });
await build({ ...common, entryPoints: ["editor/blocos/index.ts"], format: "esm", outfile: "dist/pseudo-blocos.mjs", minify: true });

// PSEUDO apps: runtime (vai dentro do HTML exportado) e montador
await build({ ...common, entryPoints: ["apps/index.ts"], format: "iife", globalName: "PseudoApps", outfile: "dist/pseudo-apps-runtime.js", minify: true });
await build({ ...common, entryPoints: ["apps/mapa-entry.ts"], format: "iife", outfile: "dist/pseudo-apps-mapa.js", minify: true, loader: { ".css": "text" }, legalComments: "eof" });
await build({ ...common, entryPoints: ["apps/montador-entry.ts"], format: "iife", globalName: "PseudoAppsMontador", outfile: "dist/pseudo-apps.js", minify: true });

// Marca do PSEUDO (logo aprovado) nas ferramentas: símbolo, nome, selo, ícone e a fonte Baloo 2
const { marcaFerramenta, CSS_MARCA, faviconSVG } = await import("./site/marca.mjs");
const baloo = readFileSync("node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2").toString("base64");
const cssMarca = `@font-face{font-family:'Baloo 2';font-weight:800;font-display:swap;src:url(data:font/woff2;base64,${baloo}) format('woff2')}\n${CSS_MARCA}`;
const icone = `<link rel="icon" href="data:image/svg+xml;base64,${Buffer.from(faviconSVG()).toString("base64")}">\n<link rel="manifest" href="../manifest.webmanifest">\n<meta name="theme-color" content="#0c1a24">`;
// Tema claro/escuro das ferramentas, aplicado antes de desenhar (sem piscar).
// Preferência guardada no aparelho: "auto" (segue o sistema), "claro" ou "escuro".
const TEMA_JS = `<script>(function(){var K="pseudo-tema",m=matchMedia("(prefers-color-scheme: dark)"),cbs=[];
function pref(){try{return localStorage.getItem(K)||"auto"}catch(e){return "auto"}}
function aplicar(){var p=pref(),e=p==="escuro"||(p!=="claro"&&m.matches),r=document.documentElement;r.dataset.tema=e?"escuro":"claro";r.style.colorScheme=e?"dark":"light";cbs.forEach(function(f){try{f(e)}catch(x){}})}
m.addEventListener("change",aplicar);addEventListener("storage",function(e){if(e.key===K)aplicar()});
window.PseudoTema={pref:pref,escuro:function(){return document.documentElement.dataset.tema==="escuro"},mudar:function(p){try{localStorage.setItem(K,p)}catch(e){}aplicar()},aoMudar:function(f){cbs.push(f)}};aplicar()})();</script>`;
const comMarca = (html, produto, extraCss = "") => html.replace(`<!--PSEUDO_MARCA:${produto}-->`, () => marcaFerramenta(produto))
  .replace("/*PSEUDO_CSS_MARCA*/", () => cssMarca + extraCss).replace("<!--PSEUDO_ICONE-->", () => icone + "\n" + TEMA_JS);

// Página de teste com o motor embutido (um único arquivo HTML)
try {
  const page = readFileSync("playground/teste.html", "utf8");
  const js = readFileSync("dist/pseudo-editor.js", "utf8").replace(/<\/script/gi, "<\\/script");
  const bjs = readFileSync("dist/pseudo-blocos.js", "utf8").replace(/<\/script/gi, "<\\/script");
  writeFileSync("dist/teste.html", comMarca(page, "editor").replace("<!--PSEUDO_JS-->", () => `<script>${js}</script>`).replace("<!--PSEUDO_BLOCOS_JS-->", () => `<script type="text/x-pseudo-blocos" id="srcBlocos">${bjs}</script>`));
  // montador de apps
  const ap = readFileSync("playground/apps.html", "utf8");
  const esc = (f) => readFileSync(f, "utf8").replace(/<\/script/gi, "<\\/script");
  writeFileSync("dist/apps.html", comMarca(ap, "apps", "\n.marca-pseudo{margin-right:0}@media (max-width:899px){.marca-pseudo b,.marca-pseudo .selo-pseudo{display:none}}")
    .replace("<!--PSEUDO_JS-->", () => `<script>${js}</script>`)
    .replace("<!--PSEUDO_BLOCOS_JS-->", () => `<script type="text/x-pseudo-blocos" id="srcBlocos">${bjs}</script>`)
    .replace("<!--PSEUDO_APPS_RUNTIME-->", () => `<script type="text/x-pseudo-apps" id="srcRuntime">${esc("dist/pseudo-apps-runtime.js")}</script><script type="text/x-pseudo-mapa" id="srcMapa">${esc("dist/pseudo-apps-mapa.js")}</script>`)
    .replace("<!--PSEUDO_APPS_JS-->", () => `<script>${esc("dist/pseudo-apps.js")}</script>`));
} catch (e) { if (e.code !== "ENOENT") throw e; }

const size = (f) => (readFileSync(f).length / 1024).toFixed(1) + " KB";
console.log("dist/pseudo.mjs", size("dist/pseudo.mjs"), "| dist/pseudo.js", size("dist/pseudo.js"), "| dist/pseudo-editor.js", size("dist/pseudo-editor.js"), "| dist/pseudo-blocos.js", size("dist/pseudo-blocos.js"), "| dist/pseudo-apps-runtime.js", size("dist/pseudo-apps-runtime.js"), "| dist/pseudo-apps.js", size("dist/pseudo-apps.js"));
