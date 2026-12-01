# build.py — página de proposta do logo do PSEUDO e do site (arquivo único, sem nada de fora).
# Reaproveita a base, os desenhos e o mecanismo de escolhas da proposta de interface dos jogos.
import pathlib, sys, importlib.util

RAIZ = pathlib.Path(__file__).parent
BASE = RAIZ.parent / "proposta_interface"
RODADA = int(sys.argv[1]) if len(sys.argv) > 1 else 2
INTRO = {2: "Rodada 2: o logo agora segue a sua referência, a caixa vazia “imaginária” de arestas tracejadas. Escolha o símbolo, a cor e como escrever o nome; toda a página (entrada, ferramentas e documentação) se redesenha com a sua escolha. O resto do site continua para escolher. No fim, copie o relatório e cole na conversa.", 1: "O PSEUDO ganha um logo próprio: um cubo pontilhado no estilo do Gaburaverso. Escolha o símbolo e o anel; toda a página se redesenha com a sua escolha. Depois escolha a entrada do site, a instalação e o jeito da documentação. No fim, copie o relatório e cole na conversa."}[RODADA]

# fontes e marca original: reaproveita o build da proposta dos jogos
spec = importlib.util.spec_from_file_location("bp", BASE / "build.py")
src = (BASE / "build.py").read_text(encoding="utf-8")
src = src[: src.index("dados = f\"const RODADA")]  # só a parte que prepara fontes, marca e ícones
ns = {"__file__": str(BASE / "build.py")}
exec(compile(src.replace("int(sys.argv[1]) if len(sys.argv) > 1 else 2", "1").replace('RAIZ / "node_modules/@fontsource"', 'pathlib.Path("/home/claude/pseudo/node_modules/@fontsource")'), "bp", "exec"), ns)
import json
dados = f"const RODADA = {RODADA};\nconst MARCA = {json.dumps(ns['marca'])};\nconst ICONES_KIT = {json.dumps(ns['icones'], ensure_ascii=False)};"

pagina = (BASE / "src/pagina.js").read_text(encoding="utf-8")
cabeca = pagina[: pagina.index("const reacoesGrade")].replace('"pseudo-games-proposta-r"', '"pseudo-site-proposta-r"')
corpo = pagina[pagina.index("function quadroHTML"):]
corpo = corpo.replace("RODADA >= 2", "APROVADO_R1.length").replace("PSEUDO games — proposta de interface, rodada", "PSEUDO — proposta do logo e do site, rodada")
antigo = "salvar(); redesenharItem(id); }\n  else if (b.dataset.aprovar)"
assert antigo in corpo
corpo = corpo.replace(antigo, "salvar(); if (DEPENDEM_DO_LOGO.includes(id)) { const y = scrollY; montar(); scrollTo(0, y); } else redesenharItem(id); }\n  else if (b.dataset.aprovar)")
nucleo = (BASE / "src/nucleo.js").read_text(encoding="utf-8").replace('"gaburadigital.github.io/pseudo/jogos"', "URL_MOLDURA")
js = "\n".join([nucleo, (RAIZ / "src/site.js").read_text(encoding="utf-8"), cabeca, corpo])

css = """
.tamanhos{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;margin-top:10px}
.tam{margin:0;display:flex;flex-direction:column;align-items:center;gap:4px}
.tam figcaption{font:700 12px 'Baloo 2';color:var(--lavanda)}
.chip{display:grid;place-items:center;min-width:76px;min-height:76px;border-radius:12px;background:#081219}
.chip.claro{background:var(--luar)}
.chip svg{display:block}
.acende{animation:acende 4.2s ease-out infinite both;transform-box:fill-box;transform-origin:center}
@keyframes acende{0%{opacity:0;transform:scale(.2)}12%{opacity:1;transform:scale(1.25)}18%{transform:scale(1)}90%{opacity:1}100%{opacity:1}}
.pisca{animation:pisca 1.1s steps(1) infinite}
.marcha{animation:marcha 1.6s linear infinite}
@keyframes marcha{from{stroke-dashoffset:0}to{stroke-dashoffset:calc(var(--p) * -1)}}
.pulsa-pt{animation:pulsapt 1.8s ease-in-out infinite}
@keyframes pulsapt{50%{opacity:.35}}
@keyframes pisca{50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){.acende,.pisca,.marcha,.pulsa-pt{animation:none}}
"""
html = (BASE / "src/base.html").read_text(encoding="utf-8")
html = html.replace("PSEUDO games — proposta de interface (rodada __RODADA__)", "PSEUDO — proposta do logo e do site (rodada __RODADA__)")
html = html.replace("<h1>PSEUDO games · proposta de interface</h1>", "<h1>PSEUDO · logo e site</h1>")
html = html.replace("</style>", css + "</style>")
html = html.replace("__FONTES__", ns["fontes"]).replace("__FAVICON__", ns["marca"]["fav"]).replace("__DADOS__", dados).replace("__JS__", js).replace("__RODADA__", str(RODADA)).replace("__INTRO__", INTRO)
saida = RAIZ / f"dist/proposta_site_r{RODADA}.html"
saida.parent.mkdir(exist_ok=True)
saida.write_text(html, encoding="utf-8")
print(saida, len(html) // 1024, "KB")
