<p align="center"><img src="site/icones/simbolo.svg" width="96" alt="PSEUDO"></p>

# PSEUDO

**Site: [gaburadigital.github.io/pseudo](https://gaburadigital.github.io/pseudo/)**

<img src="docs/qrcode.png" width="150" align="right" alt="QR code do site do PSEUDO">

- **Editor:** [gaburadigital.github.io/pseudo/editor](https://gaburadigital.github.io/pseudo/editor/)
- **PSEUDO apps:** [gaburadigital.github.io/pseudo/apps](https://gaburadigital.github.io/pseudo/apps/)
- **PSEUDO games:** [gaburadigital.github.io/pseudo/jogos](https://gaburadigital.github.io/pseudo/jogos/)
- **Documentação** (português, English, español): [gaburadigital.github.io/pseudo/docs](https://gaburadigital.github.io/pseudo/docs/)

O QR code serve para abrir o site no celular (no Meta Quest, use um app leitor de QR ou digite o endereço). Na primeira visita, toque em **Instalar** no topo da página: o PSEUDO vira um app e funciona **sem internet**. Nos jogos, **Salvar para jogar sem internet** guarda só os jogos.

<br clear="right">

Linguagem de programação para ensino, com a sintaxe do [Luau](https://luau.org/), escrita em **português, inglês ou espanhol**. Serve de ponte entre os blocos do Scratch e o código de verdade: todo programa PSEUDO vira blocos e vira Luau puro com um clique.

```
--!idioma pt
local mel: numero = 0

local funcao coletar(flor: numero): numero
    retorne flor * 2
fim

quando inicio faca
    para flor = 1, 5 faca
        mel += coletar(flor)
        se mel > 10 entao
            escreva(`Colmeia cheia: {mel} potes!`)
        senao
            escreva("Ainda pouco mel...")
        fim
        espere(0.5)
    fim
fim
```

**Estado:** linguagem 0.4.0, editor com código e blocos, PSEUDO apps, os 6 PSEUDO games e o site com documentação nos três idiomas.

## O que já funciona

- **Três idiomas:** `--!idioma pt`, `--!language en` ou `--!idioma es` no topo. `Pseudo.translate` traduz o programa inteiro, mantendo os nomes criados pelo aluno e os comentários.
- **Sintaxe Luau:** `local`, funções, tabelas, laços, `continue`, `+=`, texto com `{valor}`, condição em uma linha, tipos opcionais (`local x: numero = 5`), métodos com `:`.
- **Blocos do Scratch em texto:** `repita 10 vezes`, `para sempre`, `espere ate`, `repita ate`, eventos `quando ... faca` (bandeira, tecla, clique, mensagem, clone, cronômetro, volume), `envie`, `envie_e_espere`, clones.
- **Erros que ensinam:** piada, o que aconteceu, por que é erro, como corrigir, dica e o erro equivalente do Luau. Muitos têm correção de um clique (ex.: `senão` vira `senao`).
- **Seguro para embutir:** interpretador próprio (sem `eval`), roda em fatias por quadro, limites Aula/Padrão/Livre.
- **Exporta Luau:** portátil (com `pseudo_runtime.luau`) ou estilo Roblox. Os testes rodam o Luau gerado no Luau oficial e comparam com o interpretador.

## Experimente

Abra o [editor no site](https://gaburadigital.github.io/pseudo/editor/) ou o arquivo `dist/teste.html` no navegador (funciona offline, no celular e no computador). O editor tem cores por tipo de palavra, autocompletar, recuo automático, erros sublinhados com correção de um clique e:

- **Ajuda** (botão ou F1 na palavra): tópicos no estilo do Portugol Studio, com exemplos que se traduzem sozinhos e o botão Experimentar.
- **Tartaruga** igual ao `turtle` do Python (preenchimento, `circulo`, polígonos, formas, carimbos, várias tartarugas).
- **Tela no modelo do LÖVE:** `carregar`, `atualizar(dt)`, `desenhar`, `ao_apertar_tecla`; formas, sprites de texto, transformações, teclado e mouse. Exemplos completos: Cobrinha (Snake), Pac-Man e Invasores do Espaço.
- **Som:** notas, instrumentos, efeitos e voz, gerados na hora (sem arquivos).
- **Arquivos:** pasta virtual para o programa ler e escrever, com importar e baixar.
- **Blocos:** botão Texto | Blocos. Blocos com o visual do Scratch 3, que usam as mesmas palavras do código e vão e voltam sem perder nada (comentários viram blocos cinzas `--`).

## PSEUDO apps

Abra `dist/apps.html`: monte telas com componentes (botão, rótulo, caixa de texto, interruptor, deslizador, lista, imagem, som, desenho, temporizador, aviso, banco local), programe cada tela em texto ou blocos (`quando Botao1.clicado faca`, `Rotulo1.texto = "Oi"`) e exporte um app em HTML de página única, um arquivo para IA (.md com o projeto em JSON) ou o projeto. Veja [docs/APPS.md](docs/APPS.md).

## Usar num projeto

```html
<script src="dist/pseudo.js"></script>
<script>
  const vm = Pseudo.create({ host: { print: (t) => console.log(t) } });
  vm.load('escreva("Olá!")');
  vm.start();
  vm.runToEnd();
</script>
```

Para jogos (2D ou 3D), registre uma **extensão** com as ações do seu jogo e chame `vm.step(dt)` no loop. Veja:

- [`docs/INTEGRACAO.md`](docs/INTEGRACAO.md): guia completo de incorporação (API, extensões, segurança, Luau).
- [`docs/REFERENCIA.md`](docs/REFERENCIA.md): todas as palavras-chave, funções e eventos nos três idiomas (gerado do motor).
- [`exemplos/jogo-canvas.html`](exemplos/jogo-canvas.html): jogo 2D mínimo com extensão.
- [`llms.txt`](llms.txt): ponto de entrada para agentes de IA.

## Desenvolvimento

```
npm install
npm run build     # gera dist/ (motor, editor, apps e jogos)
npm test          # testes; com LUAU_BIN apontando para o Luau oficial, compara as saídas
npm run site      # monta o site completo em _site/ (entrada, ferramentas e documentação)
npm run test:site # monta e testa o site no navegador (Playwright)
npm run docs      # regenera docs/REFERENCIA.md
```

Para ver o site localmente: `npm run site` e depois `python3 -m http.server -d _site 8080` (abra `http://localhost:8080`). Para testar no celular ou no Quest, use a depuração remota (`chrome://inspect` com o aparelho no USB).

### Publicação

A cada push na `main`, o GitHub Actions (`.github/workflows/deploy.yml`) roda o build, os testes e publica o `_site/` no GitHub Pages. No GitHub: **Settings → Pages → Source: GitHub Actions**.

### Documentação do site

Os textos ficam em `docs/site/<idioma>/*.md` (pt, en, es) e o registro de mudanças em `docs/site/mudancas.json`. **Toda mudança no projeto atualiza também a documentação, nos três idiomas.** Para um idioma novo: crie `docs/site/<idioma>/`, acrescente os textos da interface em `site/textos.mjs` e o código em `IDIOMAS`; páginas ainda sem tradução aparecem em português, com um aviso. Os exemplos de código PSEUDO da documentação são conferidos pelo motor a cada build: um exemplo com erro impede a publicação.

Estrutura:

| Pasta | Conteúdo |
| --- | --- |
| `src/` | Motor em TypeScript (léxico, leitor, resolvedor, interpretador, impressora, mensagens de erro, destaque) |
| `editor/` | Editor de código (CodeMirror 6) com o destaque do PSEUDO |
| `runtime/` | `pseudo_runtime.luau`, apoio para o Luau exportado |
| `tests/` | Testes e programas de exemplo nos três idiomas |
| `playground/` | Fonte do editor e do PSEUDO apps |
| `jogos/` | PSEUDO games |
| `site/` | Gerador do site (entrada, documentação, instalação sem internet, ícones) |
| `exemplos/` | Exemplos de incorporação |
| `docs/` | Documentação (`docs/site/` = textos do site nos três idiomas) |
| `dist/` | Arquivos prontos para usar (versionados de propósito, para o CDN do jsDelivr) |

## English

PSEUDO is a teaching language with Luau syntax that can be written in Portuguese, English or Spanish. The English flavor is plain Luau plus Scratch-style shortcuts (`repeat 10 times`, `forever`, `when start do`). It ships as a small sandboxed JavaScript interpreter for browser games and apps and exports readable Luau. Full documentation in English: [gaburadigital.github.io/pseudo/docs/en](https://gaburadigital.github.io/pseudo/docs/en/). See also `llms.txt`.

## Español

PSEUDO es un lenguaje para enseñar programación con la sintaxis de Luau, escrito en portugués, inglés o español (`si ... entonces ... fin`, `y&` / `o|` para "y" / "o"). Funciona dentro de juegos y apps en el navegador y se convierte en Luau puro. Documentación completa en español: [gaburadigital.github.io/pseudo/docs/es](https://gaburadigital.github.io/pseudo/docs/es/).

## Licença

O **código** deste projeto está sob a licença MIT (veja `LICENSE`).

O nome **Gabura**, o logo do Gabura Digital, o logo do PSEUDO, os personagens e a arte dos jogos da linha Gaburaverso **não** estão incluídos na licença MIT: são de uso reservado do Gabura Digital. Você pode estudar e reutilizar o código, mas não use a marca nem os personagens em outros projetos sem autorização.

Feito por Gabura Digital.
