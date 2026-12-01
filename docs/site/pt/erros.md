---
titulo: Quando dá erro
grupo: alunos
ordem: 9
resumo: Como ler as mensagens de erro e corrigir o programa.
---

Todo mundo que programa erra, todo dia. O que muda com a experiência é a rapidez para **achar e corrigir**. O PSEUDO ajuda com mensagens que explicam o problema.

## As partes de uma mensagem

Quando algo dá errado, aparece uma caixa com:

1. **Uma piada curta**, para lembrar que errar é normal.
2. **O que aconteceu**: em qual linha e o que o PSEUDO esperava encontrar.
3. **Por que é erro**: a regra que foi quebrada.
4. **Como corrigir**: o que fazer.
5. **Uma dica** para não errar de novo.
6. **O erro equivalente no Luau**, em inglês, para quem quer conhecer o mundo profissional.

O trecho com problema fica sublinhado no código. Muitas vezes aparece também um botão de **correção de um toque** (por exemplo, trocar `então` por `entao`).

## Erros comuns

| Mensagem fala de | Provável causa | Como resolver |
| --- | --- | --- |
| faltou `fim` | Abriu `se`, `para`, `repita` ou `funcao` e não fechou. | Cada bloco precisa do seu `fim`. O recuo ajuda a ver qual ficou aberto. |
| nome que não existe | Usou uma variável antes de criar, ou escreveu o nome diferente. | Crie com `local` antes; confira maiúsculas e minúsculas. |
| tipos misturados | Conta entre texto e número, como `"5" + 3`. | Converta com `para_numero` ou `para_texto`. |
| acento ou ç no código | `então`, `função`, `posição` fora das aspas. | Escreva sem acento. Dentro das aspas pode. |
| `!=` | Usou o "diferente" de outras linguagens. | No PSEUDO é `~=`. |
| texto sem fechar aspas | Esqueceu a `"` do fim. | Feche as aspas na mesma linha. |
| laço longo demais | Uma repetição sem fim e sem `espere`. | Confira a condição de parada ou coloque `espere`. |

## Como caçar um erro

1. **Leia a mensagem inteira** e vá até a linha indicada (o erro costuma estar nela ou logo antes).
2. **Diga o programa em voz alta**, uma linha por vez, como se você fosse o computador.
3. **Coloque `escreva`** em pontos do programa para ver o valor das variáveis.
4. **Mude uma coisa de cada vez** e rode de novo.

```pseudo
local total = 0
para i = 1, 3 faca
  total += i * 10
  escreva("volta " .. i .. ", total = " .. total)
fim
```

## Limites de segurança

Para o aparelho não travar, o editor tem três modos de limite (no botão de configurações):

| Modo | Voltas sem `espere` | Para quem |
| --- | --- | --- |
| Aula | 100 mil | turmas iniciantes: o erro aparece rápido |
| Padrão | 1 milhão | o normal |
| Livre | sem limite (só o botão Parar) | programas pesados |

> [!professor]
> Transforme o erro em aula: mostre um programa com um erro de propósito e peça para a turma ler a mensagem e propor a correção antes de rodar de novo.
