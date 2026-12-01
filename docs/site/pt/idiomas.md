---
titulo: Três idiomas
grupo: comecar
ordem: 4
resumo: Escreva em português, inglês ou espanhol, e traduza com um toque.
---

Todo programa PSEUDO pode ser escrito em **português**, **inglês** ou **espanhol**. A primeira linha diz qual é o idioma:

| Idioma | Primeira linha | Exemplo |
| --- | --- | --- |
| Português | `--!idioma pt` | `se pontos > 10 entao` |
| Inglês | `--!language en` | `if pontos > 10 then` |
| Espanhol | `--!idioma es` | `si pontos > 10 entonces` |

Se a primeira linha faltar, o editor usa o idioma escolhido no seletor do topo.

## Traduzir um programa

No editor, troque o idioma no seletor do topo: o programa inteiro é traduzido na hora. As **palavras da linguagem** mudam (`se` vira `if`), mas **os nomes que você criou** ficam iguais (uma variável `pontos` continua `pontos`), assim como os textos entre aspas e os comentários.

```pseudo
local pontos = 0
para rodada = 1, 3 faca
  pontos += rodada * 10
fim
se pontos > 50 entao
  escreva("Recorde!")
senao
  escreva("Quase lá.")
fim
```

## Palavras sem acento

As palavras da linguagem **não têm acento nem ç**: `entao`, `senao`, `funcao`, `faca`, `nao`. Assim o programa funciona em qualquer teclado. Os nomes que você cria também precisam ser sem acento (`posicao`, não `posição`). Dentro das aspas, pode usar acento à vontade: `"Posição: 1º lugar"`.

> [!dica]
> Escreveu `então` com acento? O PSEUDO avisa e oferece a correção de um toque.

## Um detalhe do espanhol

Em espanhol, "e" é **y** e "ou" é **o**, letras que muita gente usa como nome de variável (`x`, `y`...). Por isso, no PSEUDO em espanhol, os operadores são escritos **`y&`** e **`o|`**:

```pseudo
local x = 5
se x > 0 e x < 10 entao
  escreva("entre 1 e 9")
fim
```

Veja a aba **ES** deste exemplo.

## E o Luau?

O inglês do PSEUDO é praticamente o **Luau**, a linguagem do Roblox, com alguns atalhos do Scratch (`repeat 3 times`, `forever`, `when start do`). No editor, a aba **Luau** mostra o programa convertido para Luau puro, pronto para copiar. Veja [Exportar para Luau](luau).

Todas as palavras nos três idiomas estão na [referência de palavras](palavras).
