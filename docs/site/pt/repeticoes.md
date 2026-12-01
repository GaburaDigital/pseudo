---
titulo: Repetições
grupo: alunos
ordem: 4
resumo: Repetir ordens sem copiar e colar, com repita, para e enquanto.
---

Computador não cansa. Se você precisa fazer algo 100 vezes, não escreva 100 linhas: use uma **repetição** (também chamada de **laço**).

## repita N vezes

O jeito mais simples, igual ao bloco do Scratch:

```pseudo
repita 3 vezes
  escreva("Hip, hip, hurra!")
fim
```

## para: contando as voltas

Quando você precisa saber **em qual volta está**, use `para`. A variável `i` vai de 1 até 5:

```pseudo
para i = 1, 5 faca
  escreva("Volta número " .. i)
fim
```

Um terceiro número diz o tamanho do passo. Dá até para contar para trás:

```pseudo
para i = 10, 0, -2 faca
  escreva(i)
fim
escreva("Fogo!")
```

## enquanto: repetir enquanto for verdade

`enquanto` repete enquanto a condição for verdadeira. Use quando você **não sabe** quantas voltas serão:

```pseudo
local dinheiro = 100
local dias = 0
enquanto dinheiro > 0 faca
  dinheiro -= 15
  dias += 1
fim
escreva("O dinheiro acabou em " .. dias .. " dias.")
```

## repita ate: repetir até ficar verdade

É o contrário do `enquanto`: repete **até** a condição ficar verdadeira, e sempre roda pelo menos uma vez.

```pseudo
local dado = 0
local jogadas = 0
repita
  dado = matematica.aleatorio(1, 6)
  jogadas += 1
ate dado == 6
escreva("Saiu 6 depois de " .. jogadas .. " jogadas.")
```

## para sempre

Em jogos e animações, às vezes algo precisa repetir sem parar. Use `para sempre` com um `espere` dentro, para o programa respirar:

```pseudo
local segundos = 0
para sempre faca
  espere(1)
  segundos += 1
  escreva(segundos .. " s")
fim
```

O botão **Parar** do editor interrompe o programa.

## interrompa e continue

- `interrompa` sai da repetição na hora.
- `continue` pula para a próxima volta.

```pseudo
para i = 1, 10 faca
  se i % 2 == 0 entao continue fim
  se i > 7 entao interrompa fim
  escreva(i)
fim
```

## Repetição dentro de repetição

Um laço pode ficar dentro de outro. Para cada volta de fora, o de dentro dá todas as suas voltas:

```pseudo
para linha = 1, 3 faca
  local fileira = ""
  para coluna = 1, 4 faca
    fileira = fileira .. "* "
  fim
  escreva(fileira)
fim
```

> [!atencao]
> Um laço que nunca termina e não tem `espere` pode travar a página. O PSEUDO protege você: depois de muitas voltas sem pausa, ele para o programa e explica o que aconteceu. Veja os limites em [Quando dá erro](erros).

> [!professor]
> O Novelo do Gojo é todo sobre repetição: polígonos com `repita`, laços dentro de laços na flor de quadrados (fase 7) e um desenho livre no fim. A Abelha do para treina o `para` com contador, passo e contagem regressiva.
