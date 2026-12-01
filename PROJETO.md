# PROJETO

- linha: gaburaverso
- nome: PSEUDO (linguagem, editor, apps e PSEUDO games)
- repositorio: pseudo
- publico: alunos de 11 a 22 anos
- plataforma: web (celular e PC)
- duracao: jogos com 8 fases cada; cerca de 3 a 4 horas nos 6 jogos
- licenca_codigo: MIT
- licenca_arte_marca: reservada (logo, nome Gabura, personagens e arte fora da MIT)
- engine: TypeScript + esbuild (motor PSEUDO próprio, Blockly para os blocos)
- perfil: ver skill da linha gaburaverso
- site: https://gaburadigital.github.io/pseudo/

## Resumo

PSEUDO é uma linguagem de ensino com sintaxe do Luau, escrita em português, inglês ou espanhol,
que vira blocos no estilo do Scratch 3 e exporta para Luau puro. O projeto reúne o editor, o
criador de apps (estilo App Inventor) e os PSEUDO games: 6 minijogos com personagens do
Gaburaverso que levam o aluno dos blocos até o código.

## Decisões registradas

- Os jogos ficam neste repositório (pasta `jogos/`) e no mesmo GitHub Pages.
- Build continua com esbuild, igual ao resto do PSEUDO (exceção aprovada à regra do Vite).
- Falas só na abertura, nas dicas e nas comemorações; legendas sem voz até a dublagem ficar pronta.
- Jogos em português primeiro; inglês e espanhol depois.
- Progresso só no navegador; relatório em PDF com nome e turma opcionais.
- Game design: documento "PSEUDO games — Game design" (Claude Docs).

## Personagens dos jogos (29/11/2026)

- Labirinto: Fred · Nave: MetalgabuTRON · Novelo: Gojo · Abelha: Zuzu
- **Banda do Papi** (jogo 5): Papi, cachorro laranja peludo de olhos arregalados, meio ciborgue
  (versão A aprovada: meio rosto de metal, olho biônico, orelha de metal com antena, pata mecânica).
  Substituiu o Gabura neste jogo; o Gabura continua no final e nos créditos.
- Arena (jogo 6): robôs mini monitores

## Regras do site e da documentação (01/12/2026)

- Página inicial do site (gaburadigital.github.io/pseudo): entrada com portas para **Editor PSEUDO**, **PSEUDO apps**, **PSEUDO games** e **Documentação**.
- A **documentação** é didática, para alunos, professores e profissionais técnicos (aprender programação e embutir o PSEUDO em jogos), nos **3 idiomas** (pt, en, es), pensada para receber mais idiomas no futuro.
- **Toda mudança no projeto atualiza também a documentação do site**, nos 3 idiomas.
- Sem internet: botão "Salvar para jogar sem internet" e instalação como app (PWA); o progresso fica só no aparelho.
- Música: 7 trilhas curtas sintetizadas (estação + uma por jogo).
- Relatório PDF: capa clara (nome e turma opcionais), resumo, selos, desenho do Gojo e uma página por jogo com o código da última fase concluída.
- Logo próprio do PSEUDO (01/12/2026): a **caixa vazia "imaginária"**, um cubo isométrico só de arestas tracejadas (referência do autor). "Pseudo" de pseudo-linguagem: a tradução de código do Blockly com a sintaxe do Luau. **Aprovado (rodada 2):** símbolo tracejado como a referência, cor Aqua (no claro, `#0f7f7a`), nome **PSEUDO** em maiúsculas (Baloo 2 ExtraBold). Selo de cor por ferramenta: editor Lima, apps Aqua, games Lavanda, docs amarelo-claro. O símbolo Gabura fica no rodapé como selo do estúdio; a abertura dos jogos continua com o logo animado do Gabura.
- Idioma do site: seletor pt/en/es no topo de todas as páginas; na primeira visita, segue o idioma do navegador.
- Documentação em três trilhas (Alunos, Professores, Profissionais técnicos) + Referência. Textos em `docs/<idioma>/`; idioma que falta mostra o português com aviso.
- Página "Tecnologias e agradecimentos" tratada com respeito e cuidado (Lua 5.1, Luau, Scratch, TurboWarp, Blockly, CodeMirror, fontes), com ícones originais.
- **Registro de mudanças** na documentação, nos 3 idiomas: toda mudança entra com data, ferramenta e tipo (Novo, Melhoria, Correção).
- Offline: na página principal, botão "Instalar" guarda o site inteiro (todo o material do PSEUDO); nos jogos, "Salvar para jogar sem internet" guarda só os jogos.
- Créditos dos jogos: botão "Ver créditos" no Progresso, sempre disponível (o final também abre sozinho ao completar os 6 jogos).
- Site aprovado (01/12/2026, rodada 2): entrada **C** (o mesmo código em 3 línguas + portas compactas); **Instalar** como botão no topo de todas as páginas; documentação com início em **três trilhas**, lição com **barra lateral e índice**, página de tecnologias aprovada, registro de mudanças em **cartões por data**.
- A documentação também tem **guias das ferramentas**: como usar a IDE (editor PSEUDO), como usar os aplicativos (PSEUDO apps) e como usar os jogos.

## Site e documentação (como funciona, 01/12/2026)

- `npm run site` monta o site em `_site/` (gerador: `site/gerar.mjs`). O GitHub Actions publica a cada push na `main` (`.github/workflows/deploy.yml`).
- Endereços: `/` (entrada; `/en/` e `/es/`), `/editor/`, `/apps/`, `/jogos/`, `/docs/<idioma>/`.
- Textos da documentação: `docs/site/<pt|en|es>/*.md` (cabeçalho com `titulo`, `grupo`, `ordem`, `resumo`). Textos da interface do site: `site/textos.mjs`. Descrições da referência em inglês e espanhol: `site/ref-desc.mjs`.
- **Registro de mudanças:** `docs/site/mudancas.json` (data, tipo novo/melhoria/correcao, produto, texto em pt/en/es). O autor avisa quando uma atualização grande deve entrar no registro.
- Exemplos de código PSEUDO nas páginas são conferidos pelo motor a cada build; os links internos e as âncoras também (`npm run test:site`).
- Fotos das ferramentas nos guias: `node site/capturar-telas.mjs` (refazer quando a interface mudar). Ícones: `node site/gerar-icones.mjs`. QR do README: `node site/gerar-qr.mjs`.
- As interfaces do editor, dos apps e dos jogos ainda estão em português; as páginas em inglês e espanhol avisam e mostram os nomes dos botões em português entre parênteses.

