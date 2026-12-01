---
titulo: API
grupo: tecnicos
ordem: 2
resumo: Funções do motor, da máquina virtual e os ganchos do anfitrião.
---

## Funções do motor

| Função | O que faz |
| --- | --- |
| `Pseudo.create(opcoes)` | Cria uma máquina virtual (`VM`). |
| `Pseudo.check(codigo, {lang})` | Confere sem executar. Devolve a lista de diagnósticos. |
| `Pseudo.parse(codigo)` | Devolve a árvore (AST). É a base dos blocos. |
| `Pseudo.translate(codigo, "en")` | Traduz para `pt`, `en` ou `es`, mantendo nomes do aluno e comentários. |
| `Pseudo.format(codigo)` | Arruma o recuo, no mesmo idioma. |
| `Pseudo.toLuau(codigo, {target})` | Gera Luau. `target: "portable"` (padrão) ou `"roblox"`. |
| `Pseudo.catalog({extensions})` | Lista funções, módulos e eventos (para autocompletar e blocos). |
| `Pseudo.detectLang(codigo)` | Lê a linha `--!idioma`. |
| `Pseudo.highlight(codigo, {lang})` | Trechos com a classe de cada um (`keyword`, `string`, `builtin`...). Funciona mesmo com erro. |
| `Pseudo.completionWords(lang)` | Palavras para autocompletar no idioma. |
| `Pseudo.RUNTIME_LUAU` | Texto do `pseudo_runtime.luau`. |

As funções que leem código devolvem `{ ok, value, diagnostics }`, menos `check`, que devolve só a lista.

## Máquina virtual

| Membro | O que faz |
| --- | --- |
| `vm.load(codigo)` | Lê e confere. Devolve a lista de diagnósticos. |
| `vm.start()` | Roda o programa principal e dispara o evento `start`. |
| `vm.step(dt)` | Avança um quadro (no máximo `stepsPerFrame` comandos) e devolve o controle. |
| `vm.emit(evento, ...dados)` | Dispara um evento: `"key"`, `"clicked"`, `"message"` ou um da sua extensão. |
| `vm.stop()` | Para tudo. |
| `vm.running` | `true` enquanto algum roteiro roda ou espera. |
| `vm.runToEnd(segundos)` | Roda tudo com tempo simulado (testes, linha de comando). |
| `vm.diagnostics` | Erros de leitura e de execução. |

## Opções de `create`

| Opção | Padrão | Descrição |
| --- | --- | --- |
| `lang` | `"pt"` | Idioma quando o código não tem `--!idioma`. |
| `tone` | `"zoeira"` | `"neutro"` tira as piadas das mensagens de erro. |
| `limits` | `"padrao"` | Modo de limites escolhido. |
| `maxLimits` | `"livre"` | Teto que o usuário não pode passar. |
| `extensions` | `[]` | Extensões do seu jogo ou app. |
| `host` | `{}` | Ganchos do anfitrião (abaixo). |
| `stepsPerFrame` | `20000` | Comandos por quadro. Menor deixa a tela mais fluida no celular. |
| `stopOnError` | `true` | Parar tudo no primeiro erro. |

## Ganchos do anfitrião

```js
host: {
  print(texto) {},                     // escreva / print
  ask(pergunta) { return "resposta" },  // pergunte / ask; pode devolver uma Promise
  error(diagnostico) {},               // erro que parou o programa
  clone(alvo) { return idDoClone },    // crie_clone
  deleteClone(id) {},                  // apague_clone
  loudness() { return 0 },             // volume do microfone, 0 a 100
  finish() {},                         // todos os roteiros terminaram
}
```

## Diagnósticos

```ts
{
  code: "PS-E001",                       // código estável
  severity: "error",
  range: { start: { line, col }, end: { line, col } },
  from, to,                              // posições no texto
  parts: { joke, what, why, fix, tip },  // partes da mensagem, no idioma do código
  luau: "SyntaxError · Expected 'end' ...", // erro equivalente no Luau
  fixes: [{ label, edits: [{ from, to, text }] }], // correções de um clique
  text: "mensagem completa",
}
```

Alguns códigos: `PS-E001` faltou `fim`; `PS-E002` nome que não existe; `PS-E004` tipos misturados; `PS-E005` laço longo demais; `PS-E007` acento no código; `PS-E009` `!=` em vez de `~=`; `PS-E010` erro de sintaxe; `PS-E021` uma função recusou o valor.

## Editor de código

```html
<script src="pseudo-editor.js"></script>
<div id="ed" style="height:400px"></div>
<script>
  const ed = PseudoEditor.create(document.getElementById("ed"), {
    doc: 'escreva("Olá")', lang: "pt", extensions: [minhaExtensao],
    onChange: (codigo) => {},
  });
  ed.getValue(); ed.setValue("..."); ed.setOptions({ lang: "en" });
</script>
```

As cores vêm de variáveis CSS (`--pz-keyword`, `--pz-string`, `--pz-builtin`...). O editor traz tema claro e escuro.

Para tartaruga, tela, som e arquivos no seu projeto, crie `new PseudoEditor.IdeLibs({ canvas, overlay })` e passe `libs.extensions` para a VM. O guia completo está em `docs/INTEGRACAO.md` no repositório.
