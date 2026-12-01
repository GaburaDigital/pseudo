---
titulo: Decisões
grupo: alunos
ordem: 3
resumo: Fazer o programa escolher o que fazer com se, senao e senaose.
---

Até aqui, o programa fazia sempre a mesma coisa. Com `se`, ele passa a **decidir**.

## se ... entao ... fim

```pseudo
local temperatura = 31
se temperatura > 30 entao
  escreva("Que calor! Bebe água.")
fim
escreva("Fim da previsão.")
```

Se a condição for verdadeira, o que está entre `entao` e `fim` roda. Se for falsa, o programa pula essa parte.

## senao: o outro caminho

```pseudo
local senha = "abacaxi"
se senha == "abacaxi" entao
  escreva("Pode entrar.")
senao
  escreva("Senha errada.")
fim
```

## senaose: vários caminhos

```pseudo
local nota = 7
se nota >= 9 entao
  escreva("Excelente!")
senaose nota >= 6 entao
  escreva("Passou!")
senaose nota >= 4 entao
  escreva("Recuperação.")
senao
  escreva("Vamos estudar juntos.")
fim
```

O PSEUDO testa de cima para baixo e para no **primeiro** caminho verdadeiro.

## Comparações

| Sinal | Pergunta | Exemplo verdadeiro |
| --- | --- | --- |
| `==` | é igual? | `3 == 3` |
| `~=` | é diferente? | `3 ~= 4` |
| `>` / `<` | maior? menor? | `5 > 2` |
| `>=` / `<=` | maior ou igual? menor ou igual? | `5 >= 5` |

> [!atencao]
> Para comparar use **dois** iguais: `==`. Um só (`=`) é para guardar valor numa variável. E "diferente" é `~=` (como no Luau), não `!=`.

## e, ou, nao

```pseudo
local idade = 14
local tem_autorizacao = verdadeiro
se idade >= 12 e tem_autorizacao entao
  escreva("Pode ir à excursão.")
fim
se idade < 6 ou idade > 65 entao
  escreva("Meia-entrada.")
fim
se nao tem_autorizacao entao
  escreva("Traga a autorização.")
fim
```

- `e`: as duas condições precisam ser verdadeiras.
- `ou`: basta uma.
- `nao`: inverte (verdadeiro vira falso).

## Decisão numa linha só

Para escolher entre dois valores, `se` também funciona dentro de uma conta:

```pseudo
local n = 7
local tipo = se n % 2 == 0 entao "par" senao "ímpar"
escreva(n .. " é " .. tipo)
```

> [!experimente]
> Faça um jogo de adivinhar: sorteie um número de 1 a 10 com `matematica.aleatorio`, pergunte um palpite e diga "acertou", "é maior" ou "é menor".

> [!professor]
> O Labirinto do Fred (fases 6 a 8) e a Nave do MetalgabuTRON (fases 6 a 8) usam `se` para reagir a um mundo que muda a cada vez: um ótimo motivo para mostrar por que decisões existem.
