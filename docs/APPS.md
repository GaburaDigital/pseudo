# PSEUDO apps

Montador de apps no estilo do App Inventor: você arruma componentes nas telas e programa cada tela em PSEUDO (texto ou blocos). O app sai como **um único arquivo HTML** que funciona no celular e no computador, sem internet.

## Como funciona

- **Telas**: cada tela tem uma árvore de componentes e o seu programa. O app abre na primeira tela.
- **Organização**: caixas verticais, horizontais e em grade (como no App Inventor). Tamanhos: `auto`, `cheia` (preenche), pixels (`120`) ou porcentagem (`50%`).
- **Programa**: os componentes são objetos com o nome dado no montador.

```lua
--!idioma pt
local n = 0

quando Botao1.clicado faca
    n += 1
    Rotulo1.texto = "Cliques: " .. n
    Desenho1:circulo(40, 40, 10, verdadeiro)
fim
```

- Evento: `quando Componente.evento faca ... fim` (só dispara para aquele componente).
- Propriedade: `Componente.propriedade` (ler) e `Componente.propriedade = valor` (mudar). Valores errados viram uma mensagem amigável (PS-E021), sem travar o app.
- Ação: `Componente:acao(...)`. Ações que esperam (alerta, perguntar, nota) pausam só aquele roteiro.
- Telas: `abrir_tela("Tela2", valor)`, `fechar_tela(resultado)`, `valor_inicial()`; na tela que volta, `quando Tela1.voltou faca` e `Tela1.resultado`.
- Os nomes de eventos, propriedades e ações existem em pt, en e es; trocar o idioma do projeto traduz o código de todas as telas.

## Arquivos

- **App em HTML**: página única com o runtime (cerca de 180 KB) e o projeto dentro. Imagens e sons vão embutidos.
- **Arquivo para IA (.md)**: descreve telas, componentes, programas (PSEUDO e Luau) e traz o projeto em JSON no fim. Dá para importar de volta.
- **Projeto (.pseudoapp.json)**: formato `pseudo-app` versão 1.
- Os projetos ficam salvos no navegador (IndexedDB).

## Apps de exemplo

No montador, botão **Exemplos**. Cada exemplo abre como um projeto novo (o atual continua salvo).

- **Quiz de Eletrônica**: 10 perguntas sobre circuitos, com pontos e recorde. Aprende: Duas telas, listas, funções, banco local.
- **Instrumentos**: Teclado de notas, troca de instrumento e uma música. Aprende: Som, grade, deslizador, laço em lista.
- **Calculadora**: Quatro operações, porcentagem e apagar. Aprende: Grade de botões, texto e números, funções.
- **Voa, voa**: Jogo estilo Flappy Bird: toque para voar entre os canos. Aprende: Desenho, temporizador, gravidade, mensagens.
- **Controle de placa**: LED, brilho e gráfico do sensor com Arduino, ESP32 ou micro:bit. Aprende: Conexão USB/Bluetooth, gráfico, mensagens de texto.
- **Medidor de barulho**: Mede o volume do som e avisa quando passa do limite. Aprende: Microfone, desenho, deslizador.
- **Onde estou?**: GPS no mapa, marcar lugares e medir distâncias. Aprende: Localização, mapa, marcadores.
- **Dino corredor**: Jogo estilo dinossauro do Google: pule os cactos. Aprende: Desenho, colisão, pixel art, teclado.

## Blocos nos apps

A caixa de blocos dos apps tem a categoria **Componentes** (para cada componente da tela: eventos, mudar e ler propriedades, ações) e esconde o que não faz sentido num app: `quando clicado` sem componente (é o clique no ator do Scratch), clones e volume do microfone. O código com eles continua valendo. Funcionam nos apps: `quando inicio`, `quando tecla(...)`, `quando mensagem(...)`/`envie`, `espere`, `escreva` (aparece na Saída do montador), `pergunte` (abre uma janelinha), matemática, texto, listas e tempo. Cada bloco da caixa é testado dentro de um app de verdade (`tests/navegador/trechos.mjs`).

## Avisos de desempenho

Nada é bloqueado. O montador avisa quando: uma tela passa de 120 componentes; um temporizador dispara a cada menos de 25 ms; um recurso passa de 800 KB; os recursos somam mais de 3 MB. Imagens grandes são diminuídas ao enviar (lado maior até 1280 px).

## Componentes

### Interface

#### Botao (Button / Boton)

Um botão para tocar. Use quando Botao1.clicado faca.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `texto` / `text` / `texto` | texto | `"Botão"` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `"#4c5bd4"` |
| `cor_texto` / `text_color` / `color_texto` | cor | `"#ffffff"` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `16` |
| `negrito` / `bold` / `negrita` | booleano | `false` |
| `forma` / `shape` / `forma` | escolha: arredondado, retangular, pilula, circulo | `"arredondado"` |
| `estilo` / `style` / `estilo` | escolha: preenchido, contorno, texto, elevado | `"preenchido"` |
| `icone` / `icon` / `icono` | escolha: nenhum, play, pausa, parar, mais, menos, certo, errado, esquerda, direita, cima, baixo, coracao, estrela, casa, som, musica, camera, engrenagem, lixeira, raio | `"nenhum"` |
| `imagem` / `picture` / `imagen` | imagem | `""` |
| `ativo` / `enabled` / `activo` | booleano | `true` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"auto"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |

Eventos: `clicado` (Quando o componente é tocado ou clicado.); `pressionado` (Quando o botão começa a ser apertado.); `solto` (Quando o botão é solto.); `segurado` (Quando o botão fica apertado por um tempo.)

#### Rotulo (Label / Etiqueta)

Mostra um texto na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `texto` / `text` / `texto` | texto | `"Texto"` |
| `cor_texto` / `text_color` / `color_texto` | cor | `"#1b1e29"` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `16` |
| `negrito` / `bold` / `negrita` | booleano | `false` |
| `italico` / `italic` / `cursiva` | booleano | `false` |
| `alinhamento` / `text_align` / `alineacion` | escolha: esquerda, centro, direita | `"esquerda"` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `""` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `0` |
| `margem` / `padding` / `margen` | numero | `0` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"auto"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |

Eventos: `clicado` (Quando o componente é tocado ou clicado.)

#### CaixaTexto (TextBox / CajaTexto)

Um campo para a pessoa digitar.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `texto` / `text` / `texto` | texto | `""` |
| `dica` / `hint` / `pista` | texto | `"Digite aqui"` |
| `so_numeros` / `numbers_only` / `solo_numeros` | booleano | `false` |
| `varias_linhas` / `multiline` / `varias_lineas` | booleano | `false` |
| `senha` / `password` / `contrasena` | booleano | `false` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `16` |
| `ativo` / `enabled` / `activo` | booleano | `true` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).)

Ações:

- `focar()` / `focus` / `enfocar`: Coloca o cursor no campo.
- `esconder_teclado()` / `hide_keyboard` / `ocultar_teclado`: Fecha o teclado do celular.

#### Interruptor (Switch / Interruptor)

Liga e desliga (chave ou caixa de marcar).

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `texto` / `text` / `texto` | texto | `"Ligar"` |
| `ligado` / `on` / `encendido` | booleano | `false` |
| `estilo` / `style` / `estilo` | escolha: chave, caixa, botao | `"chave"` |
| `cor_ligado` / `on_color` / `color_encendido` | cor | `"#4c5bd4"` |
| `tamanho` / `size` / `tamano` | escolha: pequeno, medio, grande | `"medio"` |
| `lado_texto` / `text_side` / `lado_texto` | escolha: direita, esquerda | `"direita"` |
| `cor_texto` / `text_color` / `color_texto` | cor | `"#1b1e29"` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `16` |
| `ativo` / `enabled` / `activo` | booleano | `true` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"auto"` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).)

#### Deslizador (Slider / Deslizador)

Escolhe um número arrastando.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `minimo` / `min` / `minimo` | numero | `0` |
| `maximo` / `max` / `maximo` | numero | `100` |
| `valor` / `value` / `valor` | numero | `50` |
| `passo` / `step` / `paso` | numero | `1` |
| `orientacao` / `orientation` / `orientacion` | escolha: horizontal, vertical | `"horizontal"` |
| `cor` / `color` / `color` | cor | `"#4c5bd4"` |
| `ativo` / `enabled` / `activo` | booleano | `true` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).)

#### Lista (ListView / ListaVista)

Mostra uma lista para escolher um item.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `itens` / `items` / `elementos` | lista | `["Item 1","Item 2","Item 3"]` |
| `escolhido` / `selection` / `elegido` | texto | (programa) |
| `indice` / `index` / `indice` | numero | (programa) |
| `busca` / `filter` / `busqueda` | booleano | `false` |
| `cor_texto` / `text_color` / `color_texto` | cor | `"#1b1e29"` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `16` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |

Eventos: `escolhido` (Quando um item da lista é escolhido. Use escolhido e indice.)

#### Aviso (Notifier / Aviso)

Mostra mensagens rápidas, alertas e perguntas. Não aparece na tela.

Ações:

- `mostrar(texto)` / `show` / `mostrar`: Mensagem rápida que some sozinha.
- `alerta(texto)` / `alert` / `alerta`: Janela com OK. O programa espera a pessoa tocar em OK.
- `perguntar(pergunta, opcao1, opcao2)` / `choose` / `preguntar` → devolve valor: Pergunta com dois botões. Devolve o texto do botão escolhido.
- `pedir_texto(pergunta)` / `ask_text` / `pedir_texto` → devolve valor: Pede um texto e devolve o que a pessoa digitou.

### Organização

#### Tela (Screen / Pantalla)

A tela do app. Cada tela tem o seu programa.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `titulo` / `title` / `titulo` | texto | `""` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `"#ffffff"` |
| `alinhamento_h` / `align_h` / `alineacion_h` | escolha: esquerda, centro, direita | `"esquerda"` |
| `alinhamento_v` / `align_v` / `alineacion_v` | escolha: topo, centro, baixo | `"topo"` |
| `espaco` / `gap` / `espacio` | numero | `8` |
| `margem` / `padding` / `margen` | numero | `12` |
| `rolagem` / `scroll` / `desplazamiento` | booleano | `true` |
| `imagem_fundo` / `background_image` / `imagen_fondo` | imagem | `""` |
| `resultado` / `result` / `resultado` | texto (só leitura) | (programa) |

Eventos: `voltou` (Quando outra tela fecha e volta para esta. Use resultado.)

#### OrganizacaoVertical (VerticalArrangement / OrganizacionVertical)

Coloca os componentes um embaixo do outro.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `alinhamento_h` / `align_h` / `alineacion_h` | escolha: esquerda, centro, direita | `"esquerda"` |
| `alinhamento_v` / `align_v` / `alineacion_v` | escolha: topo, centro, baixo | `"topo"` |
| `espaco` / `gap` / `espacio` | numero | `8` |
| `margem` / `padding` / `margen` | numero | `0` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `""` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `0` |
| `cor_borda` / `border_color` / `color_borde` | cor | `""` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

#### OrganizacaoHorizontal (HorizontalArrangement / OrganizacionHorizontal)

Coloca os componentes lado a lado.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `alinhamento_h` / `align_h` / `alineacion_h` | escolha: esquerda, centro, direita | `"esquerda"` |
| `alinhamento_v` / `align_v` / `alineacion_v` | escolha: topo, centro, baixo | `"centro"` |
| `espaco` / `gap` / `espacio` | numero | `8` |
| `margem` / `padding` / `margen` | numero | `0` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `""` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `0` |
| `cor_borda` / `border_color` / `color_borde` | cor | `""` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"auto"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

#### Grade (TableArrangement / Cuadricula)

Coloca os componentes em linhas e colunas.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `colunas` / `columns` / `columnas` | numero | `2` |
| `espaco` / `gap` / `espacio` | numero | `8` |
| `margem` / `padding` / `margen` | numero | `0` |
| `cor_fundo` / `background_color` / `color_fondo` | cor | `""` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `0` |
| `cor_borda` / `border_color` / `color_borde` | cor | `""` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

### Mídia

#### Imagem (Image / Imagen)

Mostra uma imagem (envie em Recursos).

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `imagem` / `picture` / `imagen` | imagem | `""` |
| `rotacao` / `rotation` / `rotacion` | numero | `0` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `0` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `largura` / `width` / `ancho` | tamanho | `"120"` |
| `altura` / `height` / `alto` | tamanho | `"120"` |

Eventos: `clicado` (Quando o componente é tocado ou clicado.)

#### Som (Sound / Sonido)

Toca sons enviados em Recursos ou notas musicais. Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `fonte` / `source` / `fuente` | som | `""` |
| `volume` / `volume` / `volumen` | numero | `80` |
| `instrumento` / `instrument` / `instrumento` | escolha: piano, flauta, guitarra, 8bit | `"piano"` |

Eventos: `terminou` (Quando o som ou o vídeo termina de tocar.)

Ações:

- `tocar()` / `play` / `tocar`: Toca o som da fonte.
- `parar()` / `stop` / `detener`: Para o som.
- `pausar()` / `pause` / `pausar`: Pausa o som.
- `nota(nota, duracao)` / `note` / `nota`: Toca uma nota (ex.: "do4", 0.5) e espera ela terminar.
- `vibrar(duracao)` / `vibrate` / `vibrar`: Vibra o celular (em segundos), se ele deixar.

#### Camera (Camera / Camara)

Mostra a câmera do aparelho e tira fotos. A foto pode ir para uma Imagem: Imagem1.imagem = Camera1:foto().

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `camera` / `facing` / `camara` | escolha: traseira, frontal | `"traseira"` |
| `espelhar` / `mirror` / `espejo` | booleano | `false` |
| `ligado` / `on` / `encendido` | booleano | `true` |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `12` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"240"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

Eventos: `clicado` (Quando o componente é tocado ou clicado.)

Ações:

- `foto()` / `photo` / `foto` → devolve valor: Tira uma foto e devolve a imagem (use em Imagem1.imagem).
- `trocar()` / `switch` / `cambiar`: Troca entre a câmera da frente e a de trás.

#### Video (VideoPlayer / Video)

Toca vídeos enviados em Recursos e grava clipes curtos com a câmera.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `fonte` / `source` / `fuente` | video | `""` |
| `controles` / `controls` / `controles` | booleano | `true` |
| `repetir` / `repeat` / `repetir` | booleano | `false` |
| `mudo` / `muted` / `silencio` | booleano | `false` |
| `volume` / `volume` / `volumen` | numero | `80` |
| `duracao_maxima` / `max_seconds` / `duracion_maxima` | numero | `10` |
| `camera` / `facing` / `camara` | escolha: traseira, frontal | `"traseira"` |
| `gravando` / `recording` / `grabando` | booleano (só leitura) | (programa) |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `12` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"240"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

Eventos: `terminou` (Quando o som ou o vídeo termina de tocar.)

Ações:

- `tocar()` / `play` / `tocar`: Toca o vídeo.
- `pausar()` / `pause` / `pausar`: Pausa.
- `parar()` / `stop` / `detener`: Para e volta ao começo.
- `gravar(segundos)` / `record` / `grabar`: Grava um clipe com a câmera (até duracao_maxima segundos) e espera terminar. Depois o vídeo gravado fica na fonte.
- `parar_gravacao()` / `stop_recording` / `detener_grabacion`: Termina a gravação antes do tempo.

#### ProjetoScratch (ScratchProject / ProyectoScratch)

Roda um projeto do Scratch/TurboWarp exportado pelo TurboWarp Packager (arquivo .html). O app pode enviar mensagens e ler/mudar variáveis.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `arquivo` / `file` / `archivo` | scratch | `""` |
| `ultima_mensagem` / `last_message` / `ultimo_mensaje` | texto (só leitura) | (programa) |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `12` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"300"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

Eventos: `recebeu` (Quando chega uma mensagem (da placa ou do projeto Scratch). Veja ultima_linha ou ultima_mensagem.)

Ações:

- `iniciar()` / `start` / `iniciar`: Aperta a bandeira verde.
- `parar()` / `stop` / `detener`: Para o projeto.
- `enviar(mensagem)` / `send` / `enviar`: Envia uma mensagem (transmita) para o projeto Scratch.
- `variavel(nome)` / `variable` / `variable` → devolve valor: Valor de uma variável do Scratch.
- `mudar_variavel(nome, valor)` / `set_variable` / `cambiar_variable`: Muda uma variável do Scratch.

### Desenho

#### Desenho (Canvas / Lienzo)

Área para desenhar com o dedo ou com código. (0, 0) é o canto de cima à esquerda.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `cor_fundo` / `background_color` / `color_fondo` | cor | `"#ffffff"` |
| `cor_pincel` / `paint_color` / `color_pincel` | cor | `"#1b1e29"` |
| `espessura` / `line_width` / `grosor` | numero | `4` |
| `imagem_fundo` / `background_image` / `imagen_fondo` | imagem | `""` |
| `tamanho_fonte` / `font_size` / `tamano_fuente` | numero | `18` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"260"` |
| `visivel` / `visible` / `visible` | booleano | `true` |
| `toque_x` / `touch_x` / `toque_x` | numero (só leitura) | (programa) |
| `toque_y` / `touch_y` / `toque_y` | numero (só leitura) | (programa) |
| `anterior_x` / `prev_x` / `anterior_x` | numero (só leitura) | (programa) |
| `anterior_y` / `prev_y` / `anterior_y` | numero (só leitura) | (programa) |
| `largura_px` / `width_px` / `ancho_px` | numero (só leitura) | (programa) |
| `altura_px` / `height_px` / `alto_px` | numero (só leitura) | (programa) |

Eventos: `tocado` (Quando a área de desenho é tocada. Use toque_x e toque_y.); `arrastado` (Quando o dedo ou o mouse arrasta na área de desenho. Use toque_x, toque_y, anterior_x e anterior_y.); `solto` (Quando o botão é solto.)

Ações:

- `limpar()` / `clear` / `limpiar`: Apaga tudo.
- `linha(x, y, x2, y2)` / `line` / `linea`: Linha de (x, y) até (x2, y2).
- `circulo(x, y, raio, preenchido)` / `circle` / `circulo`: Círculo com centro em (x, y). Último valor: verdadeiro para pintar por dentro.
- `retangulo(x, y, largura, altura, preenchido)` / `rect` / `rectangulo`: Retângulo a partir do canto (x, y).
- `ponto(x, y)` / `dot` / `punto`: Um ponto do tamanho da espessura.
- `escrever(texto, x, y)` / `write` / `escribir`: Escreve um texto na posição.

### Mapas

#### Mapa (Map / Mapa)

Mapa do OpenStreetMap com marcadores. Precisa de internet para carregar o mapa.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `latitude` / `latitude` / `latitud` | numero | `-3.7319` |
| `longitude` / `longitude` / `longitud` | numero | `-38.5267` |
| `zoom` / `zoom` / `zoom` | numero | `13` |
| `toque_lat` / `touch_lat` / `toque_lat` | numero (só leitura) | (programa) |
| `toque_lon` / `touch_lon` / `toque_lon` | numero (só leitura) | (programa) |
| `escolhido` / `selection` / `elegido` | texto | (programa) |
| `arredondamento` / `corner_radius` / `redondeo` | numero | `12` |
| `largura` / `width` / `ancho` | tamanho | `"cheia"` |
| `altura` / `height` / `alto` | tamanho | `"300"` |
| `visivel` / `visible` / `visible` | booleano | `true` |

Eventos: `tocado` (Quando a área de desenho é tocada. Use toque_x e toque_y.); `escolhido` (Quando um item da lista é escolhido. Use escolhido e indice.)

Ações:

- `centralizar(latitude, longitude, zoom)` / `center` / `centrar`: Mostra esse ponto no meio do mapa (zoom é opcional).
- `marcador(latitude, longitude, texto, cor)` / `marker` / `marcador`: Coloca um marcador. Tocar nele dispara escolhido (Mapa1.escolhido é o texto).
- `limpar_marcadores()` / `clear_markers` / `limpiar_marcadores`: Tira todos os marcadores.
- `linha(lat1, lon1, lat2, lon2)` / `line` / `linea`: Desenha uma linha entre dois pontos (ex.: um caminho).
- `distancia(lat1, lon1, lat2, lon2)` / `distance` / `distancia` → devolve valor: Distância em metros entre dois pontos.

### Sensores e tempo

#### Temporizador (Clock / Temporizador)

Dispara o evento tique a cada intervalo (em milissegundos). Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `intervalo` / `interval` / `intervalo` | numero | `1000` |
| `ligado` / `on` / `encendido` | booleano | `true` |
| `repetir` / `repeat` / `repetir` | booleano | `true` |

Eventos: `tique` (A cada intervalo do temporizador.)

#### Acelerometro (Accelerometer / Acelerometro)

Mede a inclinação e o movimento do celular. Bom para jogos de inclinar e para "chacoalhe para sortear". Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `x` / `x` / `x` | numero (só leitura) | (programa) |
| `y` / `y` / `y` | numero (só leitura) | (programa) |
| `z` / `z` / `z` | numero (só leitura) | (programa) |
| `inclinacao_frente` / `tilt_forward` / `inclinacion_frente` | numero (só leitura) | (programa) |
| `inclinacao_lado` / `tilt_side` / `inclinacion_lado` | numero (só leitura) | (programa) |
| `sensibilidade` / `sensitivity` / `sensibilidad` | numero | `15` |
| `ligado` / `on` / `encendido` | booleano | `true` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).); `chacoalhado` (Quando o celular é chacoalhado.)

Ações:

- `pedir_permissao()` / `request_permission` / `pedir_permiso`: No iPhone, pede permissão para os sensores (chame num toque de botão).

#### Localizacao (LocationSensor / Ubicacion)

Posição do aparelho pelo GPS. Combina com o Mapa. Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `latitude` / `latitude` / `latitud` | numero (só leitura) | (programa) |
| `longitude` / `longitude` / `longitud` | numero (só leitura) | (programa) |
| `precisao` / `accuracy` / `precision` | numero (só leitura) | (programa) |
| `altitude` / `altitude` / `altitud` | numero (só leitura) | (programa) |
| `velocidade` / `speed` / `velocidad` | numero (só leitura) | (programa) |
| `tem_posicao` / `has_position` / `tiene_posicion` | booleano (só leitura) | (programa) |
| `ligado` / `on` / `encendido` | booleano | `true` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).)

#### Microfone (SoundSensor / Microfono)

Mede o volume do som (0 a 100). Medidor de barulho, jogos de gritar... Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `nivel` / `level` / `nivel` | numero (só leitura) | (programa) |
| `limite` / `threshold` / `umbral` | numero | `60` |
| `ligado` / `on` / `encendido` | booleano | `true` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).); `barulho` (Quando o som do microfone passa do limite.)

#### Bussola (Compass / Brujula)

Direção para onde o celular aponta, em graus (0 = norte, 90 = leste). Nem todo aparelho tem. Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `direcao` / `heading` / `direccion` | numero (só leitura) | (programa) |
| `disponivel` / `available` / `disponible` | booleano (só leitura) | (programa) |
| `ligado` / `on` / `encendido` | booleano | `true` |

Eventos: `mudou` (Quando o valor muda (texto digitado, chave ligada, deslizador movido).)

Ações:

- `pedir_permissao()` / `request_permission` / `pedir_permiso`: No iPhone, pede permissão para a bússola (chame num toque de botão).

### Conexões

#### Conexao (Connection / Conexion)

Conversa com Arduino (cabo USB), ESP32 ou micro:bit (Bluetooth) trocando linhas de texto. Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `placa` / `board` / `placa` | escolha: arduino, esp32, microbit | `"arduino"` |
| `velocidade_serial` / `baud_rate` / `velocidad_serial` | numero | `9600` |
| `conectado` / `connected` / `conectado` | booleano (só leitura) | (programa) |
| `ultima_linha` / `last_line` / `ultima_linea` | texto (só leitura) | (programa) |

Eventos: `recebeu` (Quando chega uma mensagem (da placa ou do projeto Scratch). Veja ultima_linha ou ultima_mensagem.); `conectou` (Quando a conexão com a placa fica pronta.); `desconectou` (Quando a placa desconecta.)

Ações:

- `conectar()` / `connect` / `conectar`: Abre a janela do navegador para escolher a placa. Chame dentro de quando Botao1.clicado.
- `desconectar()` / `disconnect` / `desconectar`: Desconecta.
- `enviar(texto)` / `send` / `enviar`: Envia uma linha de texto para a placa (com quebra de linha no fim).

### Guardar dados

#### BancoLocal (TinyDB / BancoLocal)

Guarda dados no aparelho (continuam lá quando o app abre de novo). Não aparece na tela.

| Propriedade (pt / en / es) | Tipo | Inicial |
|---|---|---|
| `gaveta` / `namespace` / `cajon` | texto | `"dados"` |

Ações:

- `guardar(chave, valor)` / `store` / `guardar`: Guarda um valor (texto, número, verdadeiro/falso ou lista).
- `pegar(chave, padrao)` / `get` / `obtener` → devolve valor: Devolve o valor guardado (ou o padrão).
- `apagar(chave)` / `remove` / `borrar`: Apaga um valor.
- `apagar_tudo()` / `clear_all` / `borrar_todo`: Apaga tudo desta gaveta.
- `chaves()` / `keys` / `claves` → devolve valor: Lista das chaves guardadas.

## Câmera, microfone, sensores e placas

- **Permissões:** câmera, microfone e GPS pedem permissão ao navegador. Só funcionam em página segura: `https://` ou o arquivo HTML aberto no próprio aparelho. Dentro de pré-visualizações embutidas (como o artefato do Claude) o navegador pode bloquear: teste pelo HTML exportado.
- **iPhone:** inclinação e bússola pedem permissão no primeiro toque na tela (ou chame `Acelerometro1:pedir_permissao()` num botão). O iPhone não tem Bluetooth nem USB para páginas.
- **Mapa:** usa OpenStreetMap (precisa de internet para os mapas; o crédito aparece no canto). O Leaflet só entra no HTML exportado se o app tiver um Mapa.
- **Placas:** a conexão troca **linhas de texto**. `Conexao1:enviar("LED 1")` manda `LED 1` + quebra de linha; cada linha que a placa manda dispara `quando Conexao1.recebeu` uma vez, em ordem (nenhuma se perde), com o texto em `Conexao1.ultima_linha`. Conecte dentro de um `quando Botao.clicado` (o navegador exige um toque para abrir a janela de escolha).
  - **Arduino (cabo USB):** Chrome ou Edge no computador (e alguns Android). `Serial.begin(9600)` e `Serial.println(...)`; a velocidade tem que ser a mesma de `velocidade_serial`.
  - **ESP32 (Bluetooth):** o serviço UART do Bluetooth (Nordic UART, `6E400001-B5A3-F393-E0A9-E50E24DCCA9E`). No Arduino IDE: Exemplos > ESP32 BLE Arduino > BLE_uart.
  - **micro:bit (Bluetooth):** no MakeCode, adicione a extensão Bluetooth, use `bluetooth iniciar serviço UART` e `ao receber dados bluetooth (nova linha)`; envie com `bluetooth escrever linha`. Desative o pareamento obrigatório ("No Pairing Required") nas configurações do projeto.
  - O app descobre sozinho qual característica do Bluetooth recebe e qual envia, por isso funciona com ESP32 e micro:bit (que usam os papéis trocados).
- **Projeto Scratch:** exporte no [TurboWarp Packager](https://packager.turbowarp.org/) como **HTML**, envie em Recursos e escolha no componente. O app usa a VM do projeto (`window.vm`): `Scratch1:iniciar()` (bandeira verde), `Scratch1:enviar("pular")` (transmita), `Scratch1:variavel("pontos")`, `Scratch1:mudar_variavel("pontos", 0)`; quando o Scratch transmite uma mensagem, dispara `quando Scratch1.recebeu` com `Scratch1.ultima_mensagem`.

### Programa do Arduino para o exemplo "Controle de placa"

```cpp
// PSEUDO apps: Controle de placa (Arduino Uno)
// LED no pino 9 com resistor de 220 ohms; potenciômetro (ou LDR com divisor) no A0.
void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd == "LED 1") digitalWrite(9, HIGH);
    else if (cmd == "LED 0") digitalWrite(9, LOW);
    else if (cmd.startsWith("BRILHO ")) analogWrite(9, cmd.substring(7).toInt());
  }
  static unsigned long antes = 0;
  if (millis() - antes > 300) {
    antes = millis();
    Serial.println(analogRead(A0));
  }
}
```

## Embutir o runtime

```html
<div id="app" style="position:fixed;inset:0"></div>
<script src="pseudo-apps-runtime.js"></script>
<script>PseudoApps.rodar(document.getElementById("app"), projeto);</script>
```

`PseudoApps.rodar` devolve um `AppRunner` com `parar()`. Para usar componentes em outro host (Godot, Roblox), siga o mesmo modelo: cada componente é um `PObjeto` (propriedades com get/set) e os eventos são `vm.emit(evento, objeto)`.
