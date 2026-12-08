---
titulo: Desenhar e fazer jogos
grupo: alunos
ordem: 8
resumo: A tartaruga desenhista e a tela que se redesenha a cada quadro.
---

O editor tem uma **Tela** de 480 × 360 pontos. Dá para desenhar nela de dois jeitos.

## A tartaruga

A **tartaruga** é uma caneta que anda e gira. Ela começa no centro, olhando para a direita. É igual ao `turtle` do Python.

```pseudo
cor_caneta("azul")
repita 4 vezes
  avance(100)
  direita(90)
fim
```

Para um polígono de N lados, gire `360 / N` graus a cada lado:

```pseudo
local lados = 6
cor_caneta("laranja")
espessura_caneta(3)
repita lados vezes
  avance(80)
  direita(360 / lados)
fim
```

| Função | O que faz |
| --- | --- |
| `avance(passos)` / `recue(passos)` | Anda para frente ou para trás. |
| `direita(graus)` / `esquerda(graus)` | Gira. |
| `levante_caneta()` / `abaixe_caneta()` | Para de desenhar / volta a desenhar. |
| `cor_caneta(cor)` | Muda a cor: `"vermelho"`, `"azul"`, `"#ff8800"`... |
| `circulo(raio)` | Desenha um círculo. |
| `velocidade(0)` | Desenha na hora, sem animação. |

## Desenho com repetição dentro de repetição

```pseudo
velocidade(0)
para i = 1, 12 faca
  cor_caneta(se i % 2 == 0 entao "roxo" senao "verde")
  repita 4 vezes
    avance(90)
    direita(90)
  fim
  direita(30)
fim
```

## A tela de jogo

Para jogos, o PSEUDO usa o mesmo modelo do **LÖVE**, um motor de jogos de verdade. Você escreve três funções com nomes especiais:

- `carregar()` roda uma vez, no começo;
- `atualizar(dt)` roda cerca de 60 vezes por segundo, para mexer nas coisas (`dt` é o tempo desde a última vez);
- `desenhar()` roda logo depois, para desenhar tudo de novo.

```pseudo
local x = 240
local y = 180

funcao atualizar(dt)
  se tecla_pressionada("esquerda") entao x -= 200 * dt fim
  se tecla_pressionada("direita") entao x += 200 * dt fim
  se tecla_pressionada("cima") entao y -= 200 * dt fim
  se tecla_pressionada("baixo") entao y += 200 * dt fim
fim

funcao desenhar()
  tela.cor_fundo("preto")
  tela.cor("amarelo")
  tela.circulo(x, y, 20)
  tela.cor("branco")
  tela.texto("Use as setas", 10, 20)
fim
```

Na tela de jogo, (0, 0) é o **canto de cima à esquerda** e o y cresce para **baixo**. Clique na Tela antes de usar as setas.

## Som

```pseudo
som.instrumento("flauta")
para _, nota em ipares({"do", "re", "mi", "fa", "sol"}) faca
  som.nota(nota, 0.3)
fim
som.efeito("moeda")
```

> [!dica]
> No editor, o botão **Exemplos** tem jogos completos para estudar: Cobrinha, Pac-Man e Invasores do Espaço. Abra, rode e depois mude alguma coisa.

## Colisão

Para saber se o jogador encostou num obstáculo, use `tela.colidiu` com os dois retângulos (x, y, largura e altura de cada um). Para círculos, compare a `tela.distancia` entre os centros com a soma dos raios.

```pseudo
local x = 20

funcao atualizar(dt)
  se tecla_pressionada("direita") entao x += 150 * dt fim
fim

funcao desenhar()
  tela.limpe()
  tela.cor("azul")
  tela.retangulo(x, 160, 40, 40)
  tela.cor("vermelho")
  tela.retangulo(300, 140, 60, 80)
  se tela.colidiu(x, 160, 40, 40, 300, 140, 60, 80) entao
    tela.texto("Bateu!", 190, 40, 32)
  fim
fim
```

Cada função tem um exemplo na referência: [Tartaruga](ref-tartaruga), [Tela](ref-tela) e [Som](ref-som).
