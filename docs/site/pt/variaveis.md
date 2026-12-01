---
titulo: Variáveis
grupo: alunos
ordem: 1
resumo: Caixinhas com nome para guardar valores e usar depois.
---

Uma **variável** é como uma caixinha com uma etiqueta. Você guarda um valor dentro dela e, depois, usa a etiqueta para pegar o valor de volta.

## Criar uma variável

Use `local`, o nome da caixinha, `=` e o valor:

```pseudo
local nome = "Fred"
local idade = 2
local tem_fome = verdadeiro
escreva(nome, idade, tem_fome)
```

O `=` aqui não é "igual" da matemática: ele quer dizer **guarde**. Leia `local idade = 2` como "crie a caixinha `idade` e guarde 2 nela".

## Os tipos de valor

| Tipo | Exemplos | Para quê |
| --- | --- | --- |
| número | `7`, `3.5`, `-10` | contas, posições, pontos |
| texto | `"Olá"`, `"42"` | nomes, mensagens (sempre entre aspas) |
| lógico | `verdadeiro`, `falso` | respostas de sim ou não |
| nulo | `nulo` | "não tem nada aqui" |

Repare: `42` é número, mas `"42"` é texto. Dá para fazer conta com o primeiro, não com o segundo.

## Mudar o valor

Depois de criada, a caixinha pode receber outro valor (sem `local` de novo):

```pseudo
local pontos = 0
pontos = 10
pontos = pontos + 5
pontos += 5
escreva("Pontos: " .. pontos)
```

`pontos += 5` é um atalho para `pontos = pontos + 5`. Também existem `-=`, `*=` e `/=`.

## Regras para os nomes

- Comece com uma letra; depois pode usar letras, números e `_`: `vida_extra`, `fase2`.
- **Sem acento e sem ç**: `posicao`, `coracoes`.
- Maiúsculas contam: `Pontos` e `pontos` são caixinhas diferentes.
- Não use palavras da linguagem como nome (`se`, `fim`, `para`...).
- Escolha nomes que digam o que guardam. `v` não diz nada; `velocidade` diz tudo.

## Dizer o tipo (opcional)

Você pode anotar o tipo da variável. O PSEUDO avisa se, mais tarde, alguém tentar guardar outro tipo nela:

```pseudo
local vidas: numero = 3
local jogador: texto = "Zuzu"
local pausado: logico = falso
escreva(jogador .. " tem " .. vidas .. " vidas")
```

> [!atencao]
> Usar uma variável antes de criá-la dá erro: "Quem é `nome`? Nunca vi mais gordo." Crie sempre com `local` antes de usar.

> [!experimente]
> Crie as variáveis `largura` e `altura` de um retângulo e mostre a área (`largura * altura`).

> [!professor]
> A metáfora da caixinha funciona bem com objetos de verdade: caixas de papel com etiquetas, e um aluno "executando" o programa em voz alta, trocando o papel de dentro a cada atribuição.
