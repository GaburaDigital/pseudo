// gerar-icones.mjs — gera os ícones do PSEUDO (favicon e ícones de app) em site/icones/.
// Rode à mão quando o logo mudar (precisa do rsvg-convert): node site/gerar-icones.mjs
// Os PNG ficam no repositório, então a publicação no GitHub não precisa do rsvg-convert.
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { iconeAppSVG, faviconSVG, simboloSVG } from "./marca.mjs";

const pasta = new URL("./icones/", import.meta.url).pathname;
mkdirSync(pasta, { recursive: true });
writeFileSync(pasta + "favicon.svg", faviconSVG());
writeFileSync(pasta + "simbolo.svg", simboloSVG(256, { rotulo: "PSEUDO" }));
writeFileSync(pasta + "simbolo-claro.svg", simboloSVG(256, { claro: true, rotulo: "PSEUDO" }));
const png = (svg, nome, lado) => { writeFileSync("/tmp/_ic.svg", svg); execFileSync("rsvg-convert", ["-w", String(lado), "-h", String(lado), "-o", pasta + nome, "/tmp/_ic.svg"]); };
png(faviconSVG(), "favicon-32.png", 32);
png(faviconSVG(), "favicon-16.png", 16);
for (const lado of [180, 192, 512]) png(iconeAppSVG(lado), `icone-${lado}.png`, lado);
png(iconeAppSVG(512, { maskable: true }), "icone-512-maskable.png", 512);
console.log("ícones gerados em", pasta);
