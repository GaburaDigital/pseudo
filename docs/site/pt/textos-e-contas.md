---
titulo: Contas e textos
grupo: alunos
ordem: 2
resumo: Fazer contas, juntar textos e sortear números.
---

## Contas

| Sinal | Conta | Exemplo | Resultado |
| --- | --- | --- | --- |
| `+` | soma | `7 + 3` | `10` |
| `-` | subtração | `7 - 3` | `4` |
| `*` | multiplicação | `7 * 3` | `21` |
| `/` | divisão | `7 / 2` | `3.5` |
| `//` | divisão inteira | `7 // 2` | `3` |
| `%` | resto da divisão | `7 % 2` | `1` |
| `^` | potência | `2 ^ 3` | `8` |

As regras da matemática valem: multiplicação antes de soma. Use parênteses para mudar a ordem.

```pseudo
local preco = 12
local quantidade = 3
local total = preco * quantidade
escreva("Total: " .. total)
escreva("Com desconto: " .. (total - 6))
escreva("Sobra da divisão por 5: " .. total % 5)
```

> [!dica]
> O resto `%` é ótimo para saber se um número é par: `n % 2 == 0`.

## Juntar textos

Os dois pontos `..` juntam textos (e números, que viram texto):

```pseudo
local nome = "Gojo"
local vidas = 7
escreva(nome .. " tem " .. vidas .. " vidas")
```

Existe um jeito mais fácil quando o texto tem muitos pedaços: escreva entre **crases** e coloque os valores entre **chaves**:

```pseudo
local nome = "Gojo"
local vidas = 7
escreva(`{nome} tem {vidas} vidas. Daqui a pouco, {vidas - 1}.`)
```

## Texto e número não se misturam

`"5" + 3` é erro no PSEUDO: um é texto, o outro é número. Para converter:

```pseudo
local digitado = "15"
local numero = para_numero(digitado)
escreva(numero + 5)
escreva(para_texto(20) .. " anos")
```

Isso é importante com `pergunte`, que sempre devolve **texto**:

```pseudo
local idade = para_numero(pergunte("Quantos anos você tem?"))
escreva("Daqui a 10 anos você terá " .. idade + 10)
```

## Funções prontas de matemática e texto

```pseudo
escreva(matematica.aleatorio(1, 6))
escreva(matematica.arredonde(3.7))
escreva(matematica.raiz(81))
escreva(texto.maiusculas("grito"))
escreva(texto.tamanho("coração"))
escreva(texto.troque("bom dia", "dia", "tarde"))
```

`matematica.aleatorio(1, 6)` sorteia um número de 1 a 6, como um dado. Todas as funções estão na [referência de funções](funcoes-prontas).

> [!experimente]
> Faça um programa que sorteia dois dados e escreve a soma. Rode várias vezes.
