// build.mjs — gera os PSEUDO games num único arquivo HTML (fontes, arte e código embutidos),
// que funciona offline e no GitHub Pages: dist/jogos.html e dist/jogos/index.html.
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

// marca do PSEUDO (logo aprovado em 01/12/2026) no topo da estação e nos créditos
const { marcaFerramenta, CSS_MARCA, faviconSVG, simboloSVG } = await import("../site/marca.mjs");
const r = await build({ entryPoints: ["jogos/src/main.ts"], bundle: true, format: "iife", minify: true, write: false, target: "es2020",
  loader: { ".luau": "text" }, legalComments: "eof",
  define: { __MARCA_GAMES__: JSON.stringify(marcaFerramenta("games")), __SIMBOLO_PSEUDO__: JSON.stringify(simboloSVG(96, { anima: false })) } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const fs = "node_modules/@fontsource";
const fonte = (fam, arq, peso) => `@font-face{font-family:'${fam}';font-weight:${peso};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`${fs}/${arq}`).toString("base64")}) format('woff2')}`;
const fontes = [
  fonte("Baloo 2", "baloo-2/files/baloo-2-latin-700-normal.woff2", 700), fonte("Baloo 2", "baloo-2/files/baloo-2-latin-800-normal.woff2", 800),
  fonte("Lilita One", "lilita-one/files/lilita-one-latin-400-normal.woff2", 400),
  fonte("Nunito", "nunito/files/nunito-latin-400-normal.woff2", 400), fonte("Nunito", "nunito/files/nunito-latin-700-normal.woff2", 700), fonte("Nunito", "nunito/files/nunito-latin-800-normal.woff2", 800),
  fonte("Atkinson Hyperlegible", "atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2", 400), fonte("Atkinson Hyperlegible", "atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2", 700),
].join("\n");
const icone = "data:image/svg+xml;base64," + Buffer.from(faviconSVG()).toString("base64");
const css = readFileSync("jogos/src/estilo.css", "utf8") + "\n" + CSS_MARCA + "\n.marca-pseudo .simb{color:#4fd6d0}.marca-pseudo{margin-right:0}";
const html = readFileSync("jogos/index.html", "utf8").replace(/__FAVICON__/g, icone).replace("__FONTES__", () => fontes)
  .replace("__CSS__", () => css).replace("__JS__", () => js);
mkdirSync("dist/jogos", { recursive: true });
writeFileSync("dist/jogos.html", html);
writeFileSync("dist/jogos/index.html", html);
console.log("dist/jogos.html", (html.length / 1024).toFixed(0), "KB");
