# Como embutir o PSEUDO num jogo ou app

Guia para pessoas e agentes de IA. Tudo aqui vale para a versão 0.2 do motor.

## Resumo em 30 segundos

```html
<script src="pseudo.js"></script>          <!-- cria window.Pseudo -->
<script>
  const vm = Pseudo.create({
    lang: "pt",                 // idioma quando o código não tem --!idioma
    limits: "aula",             // aula | padrao | livre
    extensions: [minhaExtensao],// o que o aluno pode fazer no seu jogo
    host: { print: (t) => console.log(t), error: (d) => mostrar(d.text) },
  });
  const erros = vm.load(codigoDoAluno);   // [] = sem erros
  if (!erros.length) vm.start();
  function quadro(dt) { vm.step(dt); }      // chame no loop do jogo (dt em segundos)
</script>
```

Ou como módulo: `import { Pseudo } from "./pseudo.mjs"`.

## Arquivos

| Arquivo | Para quê |
| --- | --- |
| `dist/pseudo.js` | Script clássico, cria `window.Pseudo`. Use em páginas HTML simples. |
| `dist/pseudo.mjs` | Módulo ES (`import`). Use com bundlers ou `<script type="module">`. |
| `dist/pseudo.debug.mjs` | Mesmo código, legível (para estudar ou depurar). |
| `dist/pseudo_runtime.luau` | Apoio para o Luau exportado (eventos, esperas, textos com acento). |
| `dist/pseudo-editor.js` | Editor de código (CodeMirror 6) + motor. Cria `window.PseudoEditor` e `window.Pseudo`. |
| `dist/pseudo-editor.mjs` | O mesmo editor como módulo ES. |

## API

| Função | O que faz |
| --- | --- |
| `Pseudo.create(opcoes)` | Cria uma máquina virtual (`VM`). |
| `Pseudo.check(codigo, {lang})` | Confere sem executar. Devolve `Diagnostic[]`. |
| `Pseudo.parse(codigo)` | Devolve a árvore (AST). Base dos blocos. |
| `Pseudo.translate(codigo, "en")` | Traduz para `pt`, `en` ou `es`. Mantém nomes do aluno e comentários. |
| `Pseudo.format(codigo)` | Arruma o recuo no mesmo idioma. |
| `Pseudo.toLuau(codigo, {target})` | Gera Luau. `target: "portable"` (padrão) ou `"roblox"`. |
| `Pseudo.catalog({extensions})` | Lista funções, módulos e eventos (para autocompletar e blocos). |
| `Pseudo.detectLang(codigo)` | Lê a linha `--!idioma`. |
| `Pseudo.highlight(codigo, {lang})` | Lista de trechos com a classe de cada um (`keyword`, `literal`, `number`, `string`, `comment`, `directive`, `operator`, `punct`, `variable`, `definition`, `function`, `builtin`, `module`, `event`, `type`, `property`, `error`). Funciona mesmo com erro no código. |
| `Pseudo.completionWords(lang)` | Palavras para autocompletar no idioma. |
| `Pseudo.RUNTIME_LUAU` | Texto do `pseudo_runtime.luau`. |

Todas as funções que leem código devolvem `{ ok, value, diagnostics }`, exceto `check` (devolve só a lista).

### Máquina virtual (`VM`)

| Membro | O que faz |
| --- | --- |
| `vm.load(codigo)` | Lê e confere. Devolve `Diagnostic[]`. |
| `vm.start()` | Roda o programa principal e depois dispara o evento `start` (bandeira verde). |
| `vm.step(dt)` | Avança um quadro. Roda no máximo `stepsPerFrame` comandos (padrão 20 000) e devolve o controle. |
| `vm.emit(evento, ...dados)` | Dispara um evento: `"key"`, `"clicked"`, `"message"` ou um evento da sua extensão. |
| `vm.stop()` | Para tudo. |
| `vm.running` | `true` enquanto algum roteiro roda ou espera. |
| `vm.runToEnd(segundos)` | Roda tudo com tempo simulado (testes, linha de comando). |
| `vm.diagnostics` | Erros de leitura e de execução. |

### Opções de `create`

| Opção | Padrão | Descrição |
| --- | --- | --- |
| `lang` | `"pt"` | Idioma quando o código não tem `--!idioma`. |
| `tone` | `"zoeira"` | `"neutro"` tira as piadas das mensagens de erro. |
| `limits` | `"padrao"` | Modo de limites escolhido pelo usuário. |
| `maxLimits` | `"livre"` | Teto que o usuário não pode passar (ex.: jogo escolar trava em `"aula"`). |
| `extensions` | `[]` | Extensões do seu jogo/app. |
| `host` | `{}` | Ganchos: `print`, `ask`, `error`, `clone`, `deleteClone`, `loudness`, `finish`. |
| `stepsPerFrame` | `20000` | Comandos por quadro. Menor = tela mais fluida no celular. |
| `stopOnError` | `true` | Parar tudo no primeiro erro. |

### Ganchos do anfitrião (`host`)

```js
host: {
  print(texto) {},                    // escreva / print
  ask(pergunta) { return "resposta" }, // pergunte / ask; pode devolver Promise<string>
  error(diagnostico) {},              // erro que parou o programa
  clone(alvo) { return idDoClone },   // crie_clone; undefined = não suportado
  deleteClone(id) {},                 // apague_clone
  loudness() { return 0 },            // volume do microfone 0..100 (evento volume_maior)
  finish() {},                        // todos os roteiros terminaram
}
```

## Editor de código

```html
<script src="pseudo-editor.js"></script>
<div id="ed" style="height:400px"></div>
<script>
  const ed = PseudoEditor.create(document.getElementById("ed"), {
    doc: "escreva(\"Olá\")",
    lang: "pt",
    extensions: [minhaExtensao],          // as funções do jogo também ganham cor e autocompletar
    onChange: (codigo) => {},
  });
  ed.getValue(); ed.setValue("..."); ed.setOptions({ lang: "en" });
</script>
```

As cores vêm de variáveis CSS (`--pz-keyword`, `--pz-variable`, `--pz-function`, `--pz-builtin`, `--pz-number`, `--pz-string`, `--pz-literal`, `--pz-type`, `--pz-event`, `--pz-comment`, `--pz-error`, `--pz-bg`...). O editor já traz um tema claro e um escuro (segue o sistema); a página pode sobrescrever qualquer variável.

## Bibliotecas do editor: tartaruga, tela, som e arquivo

O `pseudo-editor.js` traz quatro bibliotecas prontas, feitas como extensões comuns (qualquer jogo ou app pode usar):

| Biblioteca | Modelo | Exemplos (pt) |
| --- | --- | --- |
| Tartaruga | **turtle do Python**: mesmas convenções; em inglês, os mesmos nomes (`forward`, `left`, `penup`, `begin_fill`, `circle`, `Turtle()`...) | `avance(50)`, `esquerda(90)`, `circulo(50, 360, 6)`, `comece_preenchimento()`, `local t = nova_tartaruga()` + `t:avance(50)` |
| Tela | **LÖVE / Pygame Zero**: funções `carregar`, `atualizar(dt)`, `desenhar`, `ao_apertar_tecla`, `ao_soltar_tecla`, `ao_clicar` (em inglês: `load`, `update`, `draw`, `keypressed`, `keyreleased`, `mousepressed`) | `tela.retangulo`, `tela.arco`, `tela.poligono`, `tela.pixels` (sprites de texto), `tela.empilhe/translade/gire/desempilhe`, `tecla_pressionada("cima")` |
| Som | Web Audio sintetizado (sem arquivos, offline) | `som.nota("do", 0.5)`, `som.instrumento("piano")`, `som.efeito("moeda")`, `som.fale("oi")` |
| Arquivo | Pasta virtual no `localStorage` (2 MB) | `arquivo.escreva("a.txt", t)`, `arquivo.leia`, `arquivo.linhas`, `arquivo.liste` |

Coordenadas: a tartaruga usa (0, 0) no centro e y para cima (como o Python); a tela usa (0, 0) no canto de cima e y para baixo (como o LÖVE). Tamanho: 480 × 360.

```js
const libs = new PseudoEditor.IdeLibs({ canvas: camadaDesenho, overlay: camadaTartaruga, background: elementoDeFundo });
libs.reset();                                   // a cada execução
const vm = Pseudo.create({ extensions: libs.extensions, host: { print } });
vm.load(codigo); vm.start();
libs.synth.unlock();                            // dentro de um clique (regra dos navegadores para som)
function quadro(dt) {
  if (libs.isActive(vm)) libs.tick(vm, dt);     // animações + carregar/atualizar/desenhar + vm.step
}
addEventListener("keydown", (e) => libs.keyDown(vm, "left"));   // nomes: space, up, down, left, right, enter, letras
addEventListener("keyup", (e) => libs.keyUp(vm, "left"));
tela.onpointerdown = (e) => libs.mouseDown(vm, x, y);           // coordenadas da tela (0..480, 0..360)
```

`libs.tick` limpa a tela antes de `desenhar()` (como o LÖVE), chama `atualizar(dt)` e `desenhar()` só quando a chamada anterior terminou, e entrega as teclas ao aluno no idioma do programa (`"cima"`, `"up"`, `"arriba"`).

Fidelidade, conferida por testes:

- **Tartaruga × Python:** `tests/ajuda.mjs` compara posições e direções com valores calculados pelas fórmulas do `turtle` do CPython (inclusive `circle` com `extent` e `steps`). Diferenças: cores por nome nos três idiomas, `"#hex"` ou 0–255; `clear()` apaga o desenho de todas as tartarugas; eventos usam `quando tecla(...)`/`ao_apertar_tecla` em vez de `onkey`/`onclick`; não existem `onscreenclick`, `ontimer`, `tracer`, `undo`, `clearstamp`, `shapesize` nem formas personalizadas.
- **Tela × LÖVE:** o modelo de programa é o mesmo (callbacks, `isDown`, desenho imediato, pilha de transformações). Diferenças: nomes em português/espanhol, ângulos em graus, cores 0–255, sem imagens, fontes, shaders, física ou áudio de arquivos. O código não roda no LÖVE sem tradução.

## Painel de ajuda

```js
const ajuda = PseudoEditor.createHelp(elemento, {
  getLang: () => "pt",
  extensions: libs.extensions,
  onTry: (codigo) => { editor.setValue(codigo); rodar(); },   // botão "Experimentar"
});
ajuda.open("repeticoes");            // abre um tópico
ajuda.openForWord("para", "pt");     // ajuda contextual (F1)
```

O conteúdo fica em `editor/ajuda-conteudo.ts`: tópicos em árvore, exemplos em português (traduzidos sozinhos para o idioma do código) e a descrição de cada função pronta. O teste `tests/ajuda.mjs` roda todos os exemplos nos três idiomas.

## Extensões

Uma extensão é a lista do que o aluno pode fazer no seu jogo. Uma única declaração dá:
nomes nos três idiomas, texto do bloco, cor da categoria, nome em Luau e a função JavaScript.

```js
const naveExtensao = {
  id: "nave",                                   // vira o módulo Luau "Nave"
  names: { pt: "Nave", en: "Ship", es: "Nave" }, // nome da categoria nos blocos
  color: "#4C97FF",
  functions: [
    {
      id: "move",                                // id canônico (inglês, sem espaços)
      names: { pt: "mover", en: "move", es: "mover" },
      params: [{ type: "number", default: 10 }],
      block: { pt: "mover {0} passos", en: "move {0} steps", es: "mover {0} pasos" },
      run: ([passos], ctx) => { nave.x += passos; },   // ctx.lang = idioma do aluno
      // luau: "Nave.move"                       // opcional; padrão: Nave.<id>
    },
    {
      id: "photo", names: { pt: "tirar_foto", en: "take_photo", es: "tomar_foto" },
      returns: "string",
      run: () => camera.capturar(),   // Promise: o roteiro do aluno espera terminar
    },
  ],
  values: [
    { id: "width", names: { pt: "LARGURA", en: "WIDTH", es: "ANCHO" }, value: 480 },
  ],
  events: [
    { id: "hit", names: { pt: "colidiu", en: "hit", es: "choco" } },
  ],
};
```

- **Parâmetros recebidos:** valores PSEUDO. Números, textos e lógicos chegam como em JS; `nulo` chega como `undefined`; tabelas chegam como `PTable` (use `Pseudo.toJS(valor)` para virar array/objeto).
- **Retorno:** qualquer valor JS. Arrays e objetos viram tabelas automaticamente. `undefined`/`null` vira `nulo`.
- **Erros:** se a função lançar uma exceção JS, o programa do aluno para com o erro PS-E021, que mostra o nome da função e a mensagem da exceção. Escreva a mensagem para o aluno, no idioma de `ctx.lang`.
- **Esperar sem travar:** devolva `Pseudo.waitFor(segundos, valor)` para o roteiro do aluno esperar (ex.: animação, nota musical). Uma Promise também funciona.
- **Módulos:** `modules: [{ id: "screen", names: { pt: "tela", en: "screen", es: "pantalla" }, functions: [...], values: [...] }]` cria `tela.retangulo(...)`. O id do módulo precisa ser único.
- **Eventos da extensão:** o jogo chama `vm.emit("hit", "parede", 3)`. O aluno escreve `quando colidiu("parede") faca ... fim`. O primeiro argumento do `quando` filtra; os dados chegam em `...`.

## Laço do jogo

```js
let ultimo = performance.now();
function loop(t) {
  const dt = Math.min(0.1, (t - ultimo) / 1000);
  ultimo = t;
  if (vm.running) vm.step(dt);   // uma fatia do código do aluno
  atualizarFisica(dt);           // seu jogo
  desenhar();                    // seu jogo
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

- **2D (canvas):** veja `exemplos/jogo-canvas.html`.
- **3D (three.js / WebXR):** igual. Chame `vm.step(dt)` dentro de `renderer.setAnimationLoop`. As funções da extensão mexem em `object3D.position`, `rotation` etc.
- **Teclas:** `vm.emit("key", "space")`. Nomes: `space`, `up`, `down`, `left`, `right`, `enter`, letras e dígitos.
- **Clique/toque num objeto:** `vm.emit("clicked", idDoObjeto)`. O aluno usa `quando clicado faca` (todos) ou `quando clicado("porta") faca` (só aquele).

## Segurança

- O código do aluno roda num interpretador próprio. Nunca vira JavaScript com `eval` e não enxerga `window`, `document`, rede ou arquivos.
- Ele só chama o que está na biblioteca padrão e nas extensões que você registrou. **Tudo o que a extensão faz, o aluno pode fazer:** não exponha funções perigosas (ex.: `fetch` com URL livre).
- Ao mostrar textos do aluno na tela, use `textContent`, nunca `innerHTML`.
- Limites por modo:

| Limite | aula | padrao | livre |
| --- | --- | --- | --- |
| Voltas de laço sem `espere` | 100 000 | 1 000 000 | sem limite |
| Profundidade de chamadas | 100 | 200 | 1 000 |
| Itens numa tabela | 10 000 | 100 000 | 1 000 000 |
| Caracteres num texto | 100 000 | 1 000 000 | 10 000 000 |
| Clones | 100 | 300 | 1 000 |

## Erros (`Diagnostic`)

```ts
{
  code: "PS-E001",                 // código estável (veja a lista abaixo)
  severity: "error",
  range: { start: { line, col }, end: { line, col } },
  from, to,                        // posições no texto (para editores)
  parts: { joke, what, why, fix, tip },  // partes da mensagem, no idioma do código
  luau: "SyntaxError · Expected 'end' ...", // erro equivalente no Luau (inglês)
  fixes: [{ label, edits: [{ from, to, text }] }], // correções de um clique
  text: "mensagem completa formatada",
}
```

| Código | Situação |
| --- | --- |
| PS-E001 | Faltou `fim` |
| PS-E002 | Nome que não existe |
| PS-E003 | Usar `.campo` em algo que não é tabela (ex.: `nulo`) |
| PS-E004 | Tipos misturados (conta, comparação, `..`, anotação) |
| PS-E005 | Laço longo demais sem `espere` |
| PS-E006 | Recursão sem fim |
| PS-E007 | Acento ou ç no código |
| PS-E008 | `y`/`o` usado como operador no espanhol |
| PS-E009 | `!=` em vez de `~=` |
| PS-E010 | Erro de sintaxe (com dica se a palavra é de outro idioma) |
| PS-E011 | Texto sem fechar aspas |
| PS-E012 | Chamar algo que não é função |
| PS-E013 | `para` com valores inválidos |
| PS-E014 | Limite de memória (tabela, texto, clones) |
| PS-E015 | `erro(...)` chamado pelo programa |
| PS-E016 | Atribuição inválida |
| PS-E017 | Argumento de tipo errado numa função pronta |
| PS-E018 | Evento desconhecido em `quando` |
| PS-E019 | Caractere estranho |
| PS-E020 | `interrompa`/`continue` fora de laço |
| PS-E021 | Uma função pronta ou de extensão recusou o valor (a exceção JS da extensão vira esta mensagem) |

## Luau exportado

`Pseudo.toLuau(codigo)` gera Luau legível. Quando o programa usa eventos, esperas ou funções de texto com acento, a primeira linha é `local Pseudo = require("./pseudo_runtime")` e a última é `Pseudo.run()`. Copie `pseudo_runtime.luau` para a mesma pasta.

O runtime escolhe o modo sozinho:

| Modo | Quando | Como funciona |
| --- | --- | --- |
| `roblox` | existe `task.wait` | Usa `task.spawn`/`task.wait`. |
| `loop` | Luau puro (linha de comando) | `Pseudo.run()` roda tudo com relógio simulado. |
| `host` | você define `Pseudo.mode = "host"` | Seu motor chama `Pseudo.step(dt)` a cada quadro e `Pseudo.emit("key", "space")` para eventos. |

Para uma plataforma nova (ex.: Godot com uma extensão Luau), preencha `Pseudo.adapter` (`ask`, `clone`, `deleteClone`) e use o modo `host`.

Diferenças conhecidas entre o interpretador e o Luau:

- No PSEUDO, `"5" + 3` é erro (PS-E004). O Luau converte o texto para número.
- `#texto` conta bytes nos dois (como o Luau). Para contar letras com acento, use `texto.tamanho`.
- `tipo_de(x)` devolve os nomes do Luau (`"number"`, `"string"`...) em qualquer idioma.

## Testes

```
npm install
npm run build
npm test        # se o Luau oficial estiver instalado (LUAU_BIN), também compara com ele
```
