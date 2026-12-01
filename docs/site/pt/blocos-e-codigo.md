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

## As cores dos blocos

As cores seguem as do Scratch 3, para quem já conhece se sentir em casa:

| Cor | Categoria | Exemplos |
| --- | --- | --- |
| Amarelo | Eventos | `quando inicio faca`, `quando tecla(...)` |
| Laranja-claro | Controle | `repita`, `se`, `espere` |
| Verde | Operadores, Matemática e Texto | contas, comparações, `e`, `ou`, juntar textos |
| Laranja | Variáveis | criar e mudar variáveis |
| Laranja-avermelhado | Listas e tabelas | criar listas, pôr e tirar itens |
| Rosa | Funções | criar e chamar funções |
| Roxo | Entrada e saída | `escreva`, `pergunte` |
| Azul-claro | Sensores e tempo | cronômetro, tecla apertada |
| Verde-água, azul e lilás | Tartaruga, Tela e Som | desenhar, animar, tocar notas |

## Quando usar cada um

- **Blocos** são ótimos para começar: não dá para esquecer um `fim` nem escrever uma palavra errada.
- **Código** é mais rápido para programas maiores e é o que se usa no mundo profissional.
- O caminho recomendado é: monte em blocos, **leia o texto que aparece**, e aos poucos comece a escrever direto.

> [!professor]
> Os [PSEUDO games](jogos-fase-a-fase) seguem esse caminho sozinhos: as primeiras fases são em blocos, depois blocos com o código ao lado, depois completar lacunas no código e, no fim, código puro.
