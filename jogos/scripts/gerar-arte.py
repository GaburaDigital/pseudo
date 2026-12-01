# gerar-arte.py — transforma os desenhos aprovados na proposta de interface em módulos dos jogos.
# Fonte: fontes_de_arte/proposta_interface/src (nucleo.js + personagens.js) e o pacote da marca.
import base64, json, re, pathlib, sys
RAIZ = pathlib.Path(__file__).resolve().parents[2]
PROPOSTA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "fontes_de_arte/proposta_interface/src"
MARCA = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else RAIZ / "fontes_de_arte/marca"
SAIDA = RAIZ / "jogos/src/arte"

def limpa(c):
    s = (MARCA / c).read_text(encoding="utf-8")
    s = re.sub(r"<metadata>.*?</metadata>", "", s, flags=re.S)
    return re.sub(r'\s*xmlns:c2pa="[^"]*"', "", s)
uri = lambda s: "data:image/svg+xml;base64," + base64.b64encode(s.encode()).decode()
fav = limpa("02-favicon/favicon-escuro.svg")
marca = {"fav": uri(fav), "logoEscuro": uri(limpa("01-svg/estatico/gabura-escuro.svg")), "logoClaro": uri(limpa("01-svg/estatico/gabura-claro.svg")),
         "intro": uri(limpa("01-svg/animado/gabura-intro-escuro.svg")), "idle": uri(limpa("01-svg/animado/gabura-idle-escuro.svg")), "astros": uri(limpa("08-kit/fundos/astros-escuro.svg")),
         # o SVG "animado" do pacote só tem o 1º quadro; a intro animada vem do WebP original (reduzido a 256 px)
         "introAnim": "data:image/webp;base64," + base64.b64encode((MARCA / "04-webp-animado/gabura-intro-escuro-256.webp").read_bytes()).decode()}
icones = {}
for arq in sorted((MARCA / "08-kit/icones/escuro").glob("*.svg")):
    s = limpa(arq.relative_to(MARCA))
    icones[arq.stem] = re.sub(r"</svg>\s*$", "", re.sub(r"^.*?<svg[^>]*>", "", s, flags=re.S)).strip()
(SAIDA / "marca.js").write_text("// Gerado por jogos/scripts/gerar-arte.py a partir do pacote original da marca. Não edite à mão.\n"
    f"export const MARCA = {json.dumps(marca)};\nexport const ICONES_KIT = {json.dumps(icones, ensure_ascii=False)};\n", encoding="utf-8")
corpo = "\n".join((PROPOSTA / f).read_text(encoding="utf-8") for f in ["nucleo.js", "personagens.js", "arena.js"])
corpo = corpo.replace('"use strict";', "")
# escolhas aprovadas: Gabura rosto mochi, bem gordinho
corpo = corpo.replace('let GABURA_VARIANTE = "A";', 'let GABURA_VARIANTE = "A";').replace("let GABURA_GORDURA = 0;", "let GABURA_GORDURA = 2;")
cab = "// Gerado por jogos/scripts/gerar-arte.py a partir da proposta de interface aprovada. Não edite à mão.\n// @ts-nocheck\nimport { MARCA, ICONES_KIT } from \"./marca.js\";\n"
exp = "\nexport { C, OL, uid, esc, f1, t, estrelaPts, poligono, tom, icone, iconeSVG, NOVOS, estrelas, botaoIcone, persSVG, persEm, roboEm, roboA, roboMon, mk2, ADVERSARIOS, PERS, REACOES, fundoEstrelas, MARCA };\n"
(SAIDA / "arte.js").write_text(cab + corpo + exp, encoding="utf-8")
print("arte.js", len(corpo) // 1024, "KB; marca.js ok")
