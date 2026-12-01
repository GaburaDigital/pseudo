---
titulo: Eventos
grupo: alunos
ordem: 7
resumo: Fazer o programa reagir a teclas, cliques e mensagens.
---

Um **evento** é algo que acontece: uma tecla apertada, um clique, uma mensagem. Com `quando ... faca`, você diz o que fazer quando o evento acontecer, como os blocos amarelos do Scratch.

## quando inicio

Roda quando o programa começa (a "bandeira verde" do Scratch):

```pseudo
quando inicio faca
  escreva("Começou!")
fim
```

## quando tecla

```pseudo
quando tecla("espaco") faca
  escreva("Pulo!")
fim

quando tecla("cima") faca
  escreva("Subindo")
fim
```

Nomes das teclas: `"espaco"`, `"cima"`, `"baixo"`, `"esquerda"`, `"direita"`, `"enter"`, letras (`"a"`) e números (`"7"`). No editor, clique na **Tela** antes, para ela receber o teclado. No celular, aparecem botões de seta na tela.

## quando clicado

Roda quando alguém clica (ou toca) na Tela:

```pseudo
local cliques = 0
quando clicado faca
  cliques += 1
  escreva("Cliques: " .. cliques)
fim
```

## Mensagens entre partes do programa

`envie` manda uma mensagem; `quando mensagem(...)` reage a ela. É o "transmita" do Scratch:

```pseudo
quando inicio faca
  escreva("Preparar...")
  espere(1)
  envie("largada")
fim

quando mensagem("largada") faca
  escreva("Corredor 1 saiu!")
fim

quando mensagem("largada") faca
  escreva("Corredor 2 saiu!")
fim
```

`envie_e_espere` faz o mesmo, mas espera todos os que receberam a mensagem terminarem.

## Vários roteiros ao mesmo tempo

Cada `quando` é um **roteiro** separado, e eles andam juntos. Por isso o `espere` é importante: ele pausa só aquele roteiro e deixa os outros andarem.

```pseudo
quando inicio faca
  repita 3 vezes
    escreva("tic")
    espere(1)
  fim
fim

quando inicio faca
  espere(0.5)
  repita 3 vezes
    escreva("tac")
    espere(1)
  fim
fim
```

> [!dica]
> Outros eventos: `quando cronometro_maior(10) faca` (passou do tempo) e `quando volume_maior(50) faca` (som alto no microfone). Veja a [referência de eventos](palavras#eventos).

> [!professor]
> A Arena dos robôs junta tudo: o robô de cada aluno reage ao que o radar encontra, e o duelo final coloca dois programas de alunos um contra o outro.
