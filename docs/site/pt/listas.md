---
titulo: Listas e tabelas
grupo: alunos
ordem: 6
resumo: Guardar vários valores numa variável só.
---

Quando você tem muitos valores parecidos (as notas da turma, os itens de uma mochila, as flores de um jardim), em vez de muitas variáveis, use uma **lista**.

## Criar uma lista

Os itens vão entre chaves, separados por vírgula:

```pseudo
local mochila = {"caderno", "lápis", "lanche"}
escreva(mochila[1])
escreva(mochila[3])
escreva("Itens: " .. #mochila)
```

- `mochila[1]` é o **primeiro** item. No PSEUDO (e no Luau), as listas começam no **1**, não no 0.
- `#mochila` diz quantos itens a lista tem.

## Pôr e tirar itens

```pseudo
local fila = {"Ana", "Bia"}
lista.insira(fila, "Caio")
lista.insira(fila, 1, "Davi")
local primeiro = lista.remova(fila, 1)
escreva(primeiro .. " foi atendido.")
escreva("Na fila: " .. lista.junte(fila, ", "))
```

| Função | O que faz |
| --- | --- |
| `lista.insira(l, valor)` | Coloca no fim. |
| `lista.insira(l, posicao, valor)` | Coloca na posição. |
| `lista.remova(l, posicao)` | Tira e devolve o item (sem posição: o último). |
| `lista.ordene(l)` | Põe em ordem. |
| `lista.junte(l, ", ")` | Junta tudo num texto. |
| `lista.contem(l, valor)` | Diz se o valor está na lista. |
| `lista.sorteie(l)` | Um item sorteado. |

## Percorrer a lista

Para passar por todos os itens, use `para` com `ipares`. A cada volta, `i` é a posição e `fruta` é o item:

```pseudo
local frutas = {"maçã", "banana", "uva"}
para i, fruta em ipares(frutas) faca
  escreva(i .. ". " .. fruta)
fim
```

Também dá para usar um `para` comum com `#`:

```pseudo
local notas = {7, 9, 6, 10}
local soma = 0
para i = 1, #notas faca
  soma += notas[i]
fim
escreva("Média: " .. soma / #notas)
```

## Tabelas com nomes (fichas)

Uma tabela também pode guardar valores com **nome** em vez de posição, como uma ficha:

```pseudo
local personagem = {nome = "Papi", especie = "cachorro", energia = 100}
personagem.energia -= 30
escreva(personagem.nome .. " está com " .. personagem.energia .. " de energia")
```

Para passar por todos os campos, use `pares`:

```pseudo
local precos = {pao = 1, leite = 5, queijo = 12}
para produto, preco em pares(precos) faca
  escreva(produto .. ": R$ " .. preco)
fim
```

## Lista de listas

Um tabuleiro é uma lista de linhas, e cada linha é uma lista:

```pseudo
local tabuleiro = {
  {"X", "O", "X"},
  {" ", "X", "O"},
  {"O", " ", "X"},
}
escreva("Centro: " .. tabuleiro[2][2])
```

> [!experimente]
> Faça uma lista de 5 nomes e use `lista.sorteie` para escolher quem apresenta o trabalho.

> [!professor]
> A Abelha do para usa listas a partir da fase 7 ("Lista do jardineiro") e soma valores na fase 8, que mede o néctar de 6 flores.
