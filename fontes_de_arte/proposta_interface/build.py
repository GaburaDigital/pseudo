# build.py — junta fontes, marca original e scripts num único proposta.html (sem nada de fora).
import base64, json, re, pathlib, sys
RODADA = int(sys.argv[1]) if len(sys.argv) > 1 else 2
INTROS = {6: "Jogo 6 — Arena dos robôs. Escolha a arena, os itens de estratégia, o visual dos adversários, o chefe Mk II e como mostrar os ângulos (0° = direita, 90° = cima). Comente o que ajustar.", 5: "O Papi A (meio rosto de metal) com as orelhas mais abertas. Se estiver bom, aprove e copie o relatório.", 4: "Novo personagem da Banda: o Papi, cachorro laranja peludo de olhos arregalados, meio ciborgue. Escolha uma das três versões (e o nome do jogo) e comente o que ajustar.", 1: "Escolha uma opção por tela, aprove os personagens e deixe comentários. As escolhas ficam salvas neste navegador; no fim, copie o relatório e cole na conversa.", 3: "O Gabura com o rosto mochi, agora mais gordinho, em dois níveis. O resto já aprovado está listado no fim.", 2: "Só o que faltava: três propostas novas para o Gabura e o Fred cinza com branco. As outras telas já aprovadas estão listadas no fim."}

RAIZ = pathlib.Path(__file__).parent
MARCA = pathlib.Path("/home/claude/marca/Gabura-logo")
FS = RAIZ / "node_modules/@fontsource"


def limpa_svg(caminho):
    s = (MARCA / caminho).read_text(encoding="utf-8")
    s = re.sub(r"<metadata>.*?</metadata>", "", s, flags=re.S)
    s = re.sub(r'\s*xmlns:c2pa="[^"]*"', "", s)
    return s


def uri_svg(s):
    return "data:image/svg+xml;base64," + base64.b64encode(s.encode("utf-8")).decode()


def fonte(familia, arquivo, peso):
    dados = base64.b64encode((FS / arquivo).read_bytes()).decode()
    return f"@font-face{{font-family:'{familia}';font-weight:{peso};font-display:swap;src:url(data:font/woff2;base64,{dados}) format('woff2')}}"


fontes = "\n".join([
    fonte("Baloo 2", "baloo-2/files/baloo-2-latin-700-normal.woff2", 700),
    fonte("Baloo 2", "baloo-2/files/baloo-2-latin-800-normal.woff2", 800),
    fonte("Lilita One", "lilita-one/files/lilita-one-latin-400-normal.woff2", 400),
    fonte("Nunito", "nunito/files/nunito-latin-400-normal.woff2", 400),
    fonte("Nunito", "nunito/files/nunito-latin-700-normal.woff2", 700),
    fonte("Nunito", "nunito/files/nunito-latin-800-normal.woff2", 800),
])

fav = limpa_svg("02-favicon/favicon-escuro.svg")
# Variação B: só a cor do arco muda (regra da marca: nunca redesenhar o símbolo)
fav_aqua = fav.replace("#9fd65c", "#4fd6d0")
marca = {
    "fav": uri_svg(fav),
    "favAqua": uri_svg(fav_aqua),
    "logoEscuro": uri_svg(limpa_svg("01-svg/estatico/gabura-escuro.svg")),
    "logoClaro": uri_svg(limpa_svg("01-svg/estatico/gabura-claro.svg")),
    "intro": uri_svg(limpa_svg("01-svg/animado/gabura-intro-escuro.svg")),
    "astros": uri_svg(limpa_svg("08-kit/fundos/astros-escuro.svg")),
}

# Ícones do kit original: só o miolo do <svg> (o traço é aplicado por quem desenha)
icones = {}
for arq in sorted((MARCA / "08-kit/icones/escuro").glob("*.svg")):
    s = limpa_svg(arq.relative_to(MARCA))
    miolo = re.sub(r"^.*?<svg[^>]*>", "", s, flags=re.S)
    miolo = re.sub(r"</svg>\s*$", "", miolo).strip()
    icones[arq.stem] = miolo

dados = f"const RODADA = {RODADA};\nconst MARCA = {json.dumps(marca)};\nconst ICONES_KIT = {json.dumps(icones, ensure_ascii=False)};"
js = "\n".join((RAIZ / "src" / f).read_text(encoding="utf-8") for f in ["nucleo.js", "personagens.js", "palcos.js", "arena.js", "telas.js", "pagina.js"])
html = (RAIZ / "src/base.html").read_text(encoding="utf-8")
html = html.replace("__FONTES__", fontes).replace("__FAVICON__", marca["fav"]).replace("__DADOS__", dados).replace("__JS__", js).replace("__RODADA__", str(RODADA)).replace("__INTRO__", INTROS[RODADA])
saida = RAIZ / f"dist/proposta_r{RODADA}.html"
saida.parent.mkdir(exist_ok=True)
saida.write_text(html, encoding="utf-8")
print(saida, len(html) // 1024, "KB")
