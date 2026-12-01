---
titulo: Criar extensões
grupo: tecnicos
ordem: 3
resumo: Dê ao aluno os comandos do seu jogo, nos três idiomas e em blocos.
---

Uma **extensão** é a lista do que o aluno pode fazer no seu jogo. Uma única declaração dá: nomes nos três idiomas, o texto do bloco, a cor da categoria, o nome em Luau e a função JavaScript que executa.

```js
const naveExtensao = {
  id: "nave",                                    // vira o módulo Luau "Nave"
  names: { pt: "Nave", en: "Ship", es: "Nave" },  // nome da categoria nos blocos
  color: "#4C97FF",
  functions: [
    {
      id: "move",                                 // id canônico (inglês, sem espaços)
      names: { pt: "mover", en: "move", es: "mover" },
      params: [{ type: "number", default: 10 }],
      block: { pt: "mover {0} passos", en: "move {0} steps", es: "mover {0} pasos" },
      run: ([passos], ctx) => { nave.x += passos; },  // ctx.lang = idioma do aluno
    },
    {
      id: "photo", names: { pt: "tirar_foto", en: "take_photo", es: "tomar_foto" },
      returns: "string",
      run: () => camera.capturar(),  // Promise: o roteiro do aluno espera terminar
    },
  ],
  values: [
    { id: "width", names: { pt: "LARGURA", en: "WIDTH", es: "ANCHO" }, value: 480 },
  ],
  events: [
    { id: "hit", names: { pt: "colidiu", en: "hit", es: "choco" } },
  ],
};
const vm = Pseudo.create({ extensions: [naveExtensao] });
```

Com isso, o aluno escreve em qualquer um dos três idiomas:

```text
--!idioma pt
quando inicio faca
  repita 5 vezes
    mover(20)
  fim
fim
quando colidiu("parede") faca
  escreva("Bati!")
fim
```

## Regras importantes

- **Parâmetros** chegam como valores JavaScript: números, textos e lógicos como estão; `nulo` como `undefined`; tabelas como `PTable` (use `Pseudo.toJS(valor)` para virar array ou objeto).
- **Retorno:** qualquer valor JS. Arrays e objetos viram tabelas. `undefined` vira `nulo`.
- **Erros:** se a função lançar uma exceção, o programa do aluno para com o erro `PS-E021`, mostrando o nome da função e a sua mensagem. Escreva a mensagem para o aluno, no idioma de `ctx.lang`.
- **Esperar sem travar:** devolva `Pseudo.waitFor(segundos, valor)` para o roteiro esperar (uma animação, uma nota musical). Uma Promise também funciona.
- **Módulos:** `modules: [{ id: "screen", names: {...}, functions: [...] }]` cria comandos com ponto, como `tela.retangulo(...)`.
- **Eventos:** o jogo chama `vm.emit("hit", "parede", 3)`; o primeiro argumento do `quando` filtra (`quando colidiu("parede")`) e os outros dados chegam ao roteiro.

## Blocos

Os blocos são gerados da mesma declaração: o campo `block` dá o texto, `{0}` marca onde entra cada parâmetro e `color` dá a cor da categoria. No editor de blocos (`pseudo-blocos.js`), passe as mesmas extensões:

```js
const blocos = PseudoBlocos.createBlocksEditor(elemento, { lang: "pt", extensions: [naveExtensao], dark: true });
blocos.setCode(codigoDoAluno);
const { code } = blocos.getCode();
```

> [!dica]
> Escolha nomes curtos e verbos de ação para os comandos (`mover`, `girar`, `atirar`) e substantivos para as leituras (`energia()`, `x()`). É assim nos PSEUDO games, e os alunos entendem de primeira.
