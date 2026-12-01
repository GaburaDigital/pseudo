---
titulo: Funções
grupo: alunos
ordem: 5
resumo: Dar nome a um pedaço de programa e usar quantas vezes quiser.
---

Uma **função** é uma receita com nome. Você ensina a receita uma vez e depois só chama pelo nome. É como o refrão de uma música: a letra está escrita uma vez, mas você canta várias.

## Criar e chamar

```pseudo
local funcao refrao()
  escreva("Brilha, brilha, estrelinha")
  escreva("Quero ver você brilhar")
fim

refrao()
escreva("(parte do meio da música)")
refrao()
```

Criar a função **não roda nada**: só ensina a receita. Ela roda quando é **chamada**: `refrao()`.

## Parâmetros: o que vai para dentro

A função pode receber valores, que ficam em variáveis dentro dela:

```pseudo
local funcao parabens(nome, idade)
  escreva(`Parabéns, {nome}! {idade} anos!`)
fim

parabens("Ana", 12)
parabens("Bia", 13)
```

## retorne: o que volta para fora

Com `retorne`, a função devolve um resultado, que pode ir para uma variável ou para uma conta:

```pseudo
local funcao area_retangulo(largura, altura)
  retorne largura * altura
fim

local sala = area_retangulo(5, 4)
local quarto = area_retangulo(3, 3)
escreva("Área total: " .. sala + quarto)
```

## Funções que decidem

Uma função pode ter `se`, repetições, chamar outras funções...

```pseudo
local funcao maior(a, b)
  se a > b entao
    retorne a
  fim
  retorne b
fim

escreva(maior(8, 13))
```

## Com tipos (opcional)

Como nas variáveis, você pode dizer os tipos dos parâmetros e do resultado:

```pseudo
local funcao dobro(n: numero): numero
  retorne n * 2
fim
escreva(dobro(21))
```

## Por que usar funções

- **Não repetir código**: mudou a receita, mudou em todo lugar.
- **Dar nome às ideias**: `desenhar_casa()` é mais fácil de ler que 20 linhas soltas.
- **Dividir um problema grande** em pedaços pequenos.

> [!experimente]
> Crie a função `fahrenheit(celsius)` que devolve `celsius * 9 / 5 + 32` e mostre a temperatura de 0, 25 e 100 graus.

> [!professor]
> A Banda do Papi é inteira sobre funções: o refrão vira função (fase 2), funções com parâmetro tocam cada nota duas vezes (fase 4), uma função que devolve a nota certa (fase 7) e um show com uma função por tecla (fase 8).
