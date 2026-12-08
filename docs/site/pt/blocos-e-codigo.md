---
titulo: Blocos e código
grupo: comecar
ordem: 3
resumo: O mesmo programa pode ser montado com peças ou escrito em texto.
---

No PSEUDO, **blocos e código são duas formas de ver o mesmo programa**. O que você monta com peças aparece em texto, e o que você escreve vira peças. Nada se perde no caminho: nem os comentários (eles viram blocos cinzas).

## Trocar entre Texto e Blocos

No editor, acima do código, há o botão **Texto | Blocos**. Monte um programa em blocos, toque em **Texto** e veja o código que ele gera. Depois mude um número no texto e volte para **Blocos**.

```pseudo
local passos = 0
repita 4 vezes
  passos += 10
  escreva("Andei " .. passos .. " passos")
fim
```

Toque em **Ver em blocos** neste exemplo para comparar.

## Números e textos dentro dos blocos

Os espaços brancos dos blocos (onde vai um número ou um texto) funcionam como no Scratch:

- Toque no espaço para digitar outro valor.
- Solte uma variável ou outro bloco redondo **em cima** do espaço: o valor fica guardado por baixo, sem sair do bloco.
- Tire o bloco de cima e o valor antigo volta. O espaço nunca fica vazio.

```pseudo
local raio = 5
escreva(raio * 2)
```

Em **Ver em blocos**, o `2` é um espaço branco e o `raio` é um bloco solto em cima de outro espaço.

## As cores dos blocos

As cores seguem as do Scratch 3, para quem já conhece se sentir em casa:

| Cor | Categoria | Exemplos |
| --- | --- | --- |
| Amarelo | Eventos | `quando inicio faca`, `quando tecla(...)` |
| Laranja-claro | Controle | `repita`, `se`, `espere` |
| Verde | Operadores | seções Contas, Comparações, Lógica, Texto e Matemática |
| Laranja | Variáveis | criar e mudar variáveis |
| Laranja-avermelhado | Listas e tabelas | criar listas, pôr e tirar itens |
| Rosa | Funções | criar e chamar funções |
| Roxo | Entrada e saída | `escreva`, `pergunte` e a seção Arquivos |
| Azul-claro | Sensores e tempo | tecla apertada, mouse, cronômetro, data e hora |
| Verde-água, azul e lilás | Tartaruga, Tela e Som | desenhar, animar, tocar notas |

## Blocos de comando e blocos redondos

- **Blocos de comando** (com encaixe em cima e embaixo) fazem alguma coisa: `avance ( ) passos`, `escreva ( ) no arquivo ( )`.
- **Blocos redondos** (repórteres) devolvem um valor e entram dentro de outros blocos: `posição x`, `conteúdo do arquivo ( )`.
- **Blocos hexagonais** devolvem `verdadeiro` ou `falso` e entram em `se` e `enquanto`: `arquivo ( ) existe?`.

Algumas funções têm os dois jeitos. `velocidade(5)` muda a velocidade (comando, é o que aparece na caixa de blocos) e `velocidade()` lê a velocidade (redondo). Ao converter o texto para blocos, o PSEUDO escolhe o bloco certo para cada uso.

Cada função tem um exemplo na referência: [Tartaruga](ref-tartaruga), [Tela](ref-tela), [Som](ref-som), [Arquivos](ref-arquivos), [Matemática](ref-matematica), [Texto](ref-texto), [Listas](ref-listas) e [Tempo e data](ref-tempo).

## Quando usar cada um

- **Blocos** são ótimos para começar: não dá para esquecer um `fim` nem escrever uma palavra errada.
- **Código** é mais rápido para programas maiores e é o que se usa no mundo profissional.
- O caminho recomendado é: monte em blocos, **leia o texto que aparece**, e aos poucos comece a escrever direto.

> [!professor]
> Os [PSEUDO games](jogos-fase-a-fase) seguem esse caminho sozinhos: as primeiras fases são em blocos, depois blocos com o código ao lado, depois completar lacunas no código e, no fim, código puro.
