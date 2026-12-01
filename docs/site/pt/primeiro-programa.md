---
titulo: Seu primeiro programa
grupo: comecar
ordem: 2
resumo: Escreva, rode e mude um programa em cinco minutos.
---

Um **programa** é uma lista de ordens para o computador. Ele segue as ordens uma de cada vez, de cima para baixo, sem pular nenhuma (e sem reclamar, o que já é mais do que muita gente faz).

## 1. Abra o editor

Abra o [Editor PSEUDO](@editor). Do lado esquerdo fica o **código**; do lado direito, a **Tela** e, embaixo, a **Saída**, onde aparecem as mensagens do programa.

## 2. Escreva uma ordem

Apague o que estiver no editor e escreva:

```pseudo
escreva("Olá, mundo!")
```

`escreva` é uma **função pronta**: ela mostra na Saída o que estiver dentro dos parênteses. O texto vai entre aspas para o PSEUDO saber que é um texto, e não uma ordem.

## 3. Rode

Toque em **Rodar** (ou aperte **Ctrl + Enter**). A frase aparece na Saída.

## 4. Mude e rode de novo

Agora um programa com três ordens. Repare que elas rodam na ordem em que foram escritas:

```pseudo
escreva("Contagem para o lançamento:")
escreva(3)
escreva(2)
escreva(1)
escreva("Decolar!")
```

## 5. Converse com o programa

`pergunte` mostra uma pergunta, espera a pessoa responder e devolve o que ela digitou. Guardamos a resposta numa **variável** chamada `nome`:

```pseudo
local nome = pergunte("Qual é o seu nome?")
escreva("Oi, " .. nome .. "! Bem-vindo ao PSEUDO.")
```

Os dois pontos `..` juntam textos. Você vai ver mais sobre isso na lição [Variáveis](variaveis).

> [!experimente]
> Troque a pergunta por "Qual é a sua comida favorita?" e faça o programa responder "Eu também adoro ..." com a resposta.

> [!dica]
> Se algo der errado, o PSEUDO mostra uma mensagem explicando o que aconteceu, por que é erro e como corrigir. Errar faz parte: leia a mensagem com calma. Veja [Quando dá erro](erros).

> [!professor]
> Antes de rodar, peça para a turma **prever** o que vai aparecer na Saída. Prever e depois conferir é um dos melhores jeitos de aprender a ler código.
