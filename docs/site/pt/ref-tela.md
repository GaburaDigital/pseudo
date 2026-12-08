---
titulo: Tela (jogos)
grupo: referencia
ordem: 2.2
resumo: Desenhar formas, ler o teclado e o mouse, colisão e distância.
---

A Tela tem 480 × 360 pontos. O (0, 0) é o **canto de cima à esquerda** e o y cresce para **baixo**. Nos blocos, fica na categoria **Tela** (azul).

## O jogo: carregar, atualizar e desenhar

Um jogo usa três funções com nomes especiais, como no motor LÖVE. Nos blocos, elas ficam na seção **Jogo** da categoria Tela:

- `carregar()` roda uma vez, no começo;
- `atualizar(dt)` roda cerca de 60 vezes por segundo, para mexer nas coisas (`dt` é o tempo desde a última vez, em segundos);
- `desenhar()` roda logo depois, para desenhar tudo de novo.

Também existem `ao_apertar_tecla(tecla)` e `ao_clicar(x, y)`, que rodam quando uma tecla é apertada ou a tela é clicada.

```pseudo
local x = 0

funcao carregar()
  tela.cor_fundo("preto")
fim

funcao atualizar(dt)
  x += 120 * dt
  se x > tela.largura entao x = 0 fim
fim

funcao desenhar()
  tela.cor("amarelo")
  tela.circulo(x, 180, 20)
fim

funcao ao_apertar_tecla(tecla)
  se tecla == "espaco" entao x = 0 fim
fim
```

Cada função tem um exemplo curto. Toque em **Ver em blocos** para ver o mesmo programa em blocos, ou em **Abrir no editor** para rodar e mudar. As abas PT, EN e ES mostram o exemplo nos três idiomas.

::: exemplos screen
