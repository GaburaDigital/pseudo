// Conteúdo da ajuda do PSEUDO editor (português).
// Os exemplos são escritos em português e traduzidos sozinhos para o idioma do código.
// Formato de cada bloco:
//   "texto"                      parágrafo (`código` vira destaque)
//   { code, title? }             exemplo com botões Experimentar e Copiar
//   { list: [...] }              lista
//   { table: [[...], ...] }      tabela (primeira linha = cabeçalho)
//   { ref: ["math.random", ...]} tabela de funções gerada do motor (nome no idioma atual)
//   { tip: "..." } / { warn: "..." }  caixas de dica e atenção

import {
  JOGO_COBRINHA, JOGO_INVASORES, JOGO_PACMAN, TARTARUGA_ARVORE, TARTARUGA_CORRIDA, TARTARUGA_ESPIRAL,
  TARTARUGA_ESTRELA, TARTARUGA_FLOR, TARTARUGA_POLIGONOS,
} from "./exemplos.js";

export type HelpBlock =
  | string
  | { code: string; title?: string }
  | { list: string[] }
  | { table: string[][] }
  | { ref: string[] }
  | { tip: string }
  | { warn: string };

export interface HelpTopic {
  id: string;
  title: string;
  /** Palavras extras para a busca. */
  keywords?: string;
  body?: HelpBlock[];
  children?: HelpTopic[];
}

/** Descrição curta de cada função pronta: assinatura (em português) e o que faz. */
export const DESC: Record<string, [string, string]> = {
  // globais
  print: ["escreva(valor, ...)", "Mostra um ou mais valores na Saída, separados por tabulação."],
  ask: ["pergunte(pergunta)", "Mostra a pergunta, espera a pessoa responder e devolve o texto digitado."],
  tonumber: ["para_numero(texto)", "Transforma texto em número. Devolve `nulo` se o texto não for um número."],
  tostring: ["para_texto(valor)", "Transforma qualquer valor em texto."],
  typeof: ["tipo_de(valor)", "Diz o tipo do valor: \"number\", \"string\", \"boolean\", \"nil\", \"table\" ou \"function\"."],
  error: ["erro(mensagem)", "Para o programa com uma mensagem sua."],
  assert: ["afirme(condicao, mensagem)", "Para o programa com a mensagem se a condição for falsa."],
  pairs: ["pares(tabela)", "Percorre todos os campos de uma tabela em `para chave, valor em ...`."],
  ipairs: ["ipares(lista)", "Percorre uma lista em ordem (1, 2, 3...) até achar um buraco."],
  next: ["proximo(tabela, chave)", "Próximo par chave/valor da tabela (uso avançado)."],
  pcall: ["tente(funcao, ...)", "Chama a função sem deixar o erro parar o programa. Devolve `verdadeiro` e os resultados, ou `falso` e a mensagem."],
  wait: ["espere(segundos)", "Pausa este roteiro. Sem número, espera só um quadro (1/60 s)."],
  stop_all: ["pare_tudo()", "Para todos os roteiros do programa."],
  stop_script: ["pare_script()", "Para só o roteiro atual."],
  create_clone: ["crie_clone(alvo)", "Cria um clone (em jogos que têm atores)."],
  delete_clone: ["apague_clone()", "Apaga o clone atual."],
  broadcast: ["envie(mensagem)", "Envia uma mensagem: dispara os roteiros `quando mensagem(...)`."],
  broadcast_and_wait: ["envie_e_espere(mensagem)", "Envia a mensagem e espera os roteiros que ela disparou terminarem."],
  // matematica
  "math.random": ["matematica.aleatorio(min, max)", "Número inteiro sorteado entre min e max (incluindo os dois). Sem valores: número quebrado entre 0 e 1."],
  "math.round": ["matematica.arredonde(x)", "Arredonda para o inteiro mais próximo (2.5 vira 3)."],
  "math.floor": ["matematica.piso(x)", "Arredonda para baixo (3.9 vira 3)."],
  "math.ceil": ["matematica.teto(x)", "Arredonda para cima (3.1 vira 4)."],
  "math.abs": ["matematica.abs(x)", "Valor absoluto: tira o sinal de menos."],
  "math.sqrt": ["matematica.raiz(x)", "Raiz quadrada."],
  "math.min": ["matematica.min(a, b, ...)", "O menor dos valores."],
  "math.max": ["matematica.max(a, b, ...)", "O maior dos valores."],
  "math.sin": ["matematica.sen(angulo)", "Seno (ângulo em radianos)."],
  "math.cos": ["matematica.cos(angulo)", "Cosseno (ângulo em radianos)."],
  "math.tan": ["matematica.tan(angulo)", "Tangente (ângulo em radianos)."],
  "math.atan2": ["matematica.atan2(y, x)", "Ângulo (em radianos) do ponto (x, y)."],
  "math.rad": ["matematica.radianos(graus)", "Converte graus em radianos."],
  "math.deg": ["matematica.graus(radianos)", "Converte radianos em graus."],
  "math.clamp": ["matematica.restringir(x, min, max)", "Prende x entre min e max."],
  "math.sign": ["matematica.sinal(x)", "1 se positivo, -1 se negativo, 0 se zero."],
  "math.log": ["matematica.log(x, base)", "Logaritmo (base e se a base não for dada)."],
  "math.pi": ["matematica.pi", "O número pi (3.14159...)."],
  "math.huge": ["matematica.infinito", "Um número maior que qualquer outro."],
  // texto
  "string.len": ["texto.tamanho(t)", "Quantidade de letras (acentos contam como uma letra)."],
  "string.upper": ["texto.maiusculas(t)", "Tudo em MAIÚSCULAS."],
  "string.lower": ["texto.minusculas(t)", "Tudo em minúsculas."],
  "string.sub": ["texto.parte(t, inicio, fim)", "Pedaço do texto. Números negativos contam do fim (-1 = última letra)."],
  "string.find": ["texto.procure(t, busca)", "Posição onde `busca` aparece, ou `nulo`."],
  "string.replace": ["texto.troque(t, de, para)", "Troca todas as ocorrências de um pedaço por outro."],
  "string.split": ["texto.divida(t, separador)", "Quebra o texto em uma lista."],
  "string.rep": ["texto.repita(t, n)", "Repete o texto n vezes."],
  "string.reverse": ["texto.inverta(t)", "Texto de trás para frente."],
  "string.contains": ["texto.contem(t, busca)", "`verdadeiro` se o texto tem aquele pedaço."],
  "string.letter": ["texto.letra(t, n)", "A letra na posição n."],
  "string.trim": ["texto.apare(t)", "Tira espaços do começo e do fim."],
  "string.starts_with": ["texto.comeca_com(t, inicio)", "`verdadeiro` se o texto começa assim."],
  "string.ends_with": ["texto.termina_com(t, fim)", "`verdadeiro` se o texto termina assim."],
  "string.format": ["texto.formate(modelo, ...)", "Monta texto com `%d` (inteiro), `%.2f` (2 casas), `%s` (texto)."],
  "string.byte": ["texto.codigo(t, n)", "Código numérico da letra na posição n."],
  "string.char": ["texto.caractere(codigo, ...)", "Letra a partir do código numérico."],
  // lista
  "table.insert": ["lista.insira(lista, valor) / lista.insira(lista, posicao, valor)", "Coloca um valor no fim (ou na posição indicada)."],
  "table.remove": ["lista.remova(lista, posicao)", "Tira e devolve o item da posição (sem posição: o último)."],
  "table.sort": ["lista.ordene(lista, comparar)", "Ordena a lista. A função comparar(a, b) é opcional."],
  "table.concat": ["lista.junte(lista, separador)", "Junta os itens num texto só."],
  "table.contains": ["lista.contem(lista, valor)", "`verdadeiro` se o valor está na lista."],
  "table.find": ["lista.posicao_de(lista, valor)", "Posição do valor na lista, ou `nulo`."],
  "table.clear": ["lista.limpe(lista)", "Apaga todos os itens."],
  "table.size": ["lista.tamanho(lista)", "Quantidade de itens (igual a `#lista`)."],
  "table.create": ["lista.crie(n, valor)", "Lista com n cópias do valor."],
  "table.unpack": ["lista.desempacote(lista)", "Devolve os itens como valores separados."],
  "table.pick": ["lista.sorteie(lista)", "Um item sorteado da lista."],
  // tempo
  "time.now": ["tempo.agora()", "Segundos desde que o programa começou."],
  "time.timer": ["tempo.cronometro()", "Segundos desde o último `zere_cronometro`."],
  "time.reset_timer": ["tempo.zere_cronometro()", "Zera o cronômetro."],
  "time.date": ["tempo.data_atual()", "Tabela com a data e a hora do aparelho: `ano`, `mes`, `dia`, `hora`, `minuto`, `segundo` e `dia_semana` (1 = domingo)."],
  "time.current": ["tempo.atual(parte)", "Uma parte da data de hoje: `\"ano\"`, `\"mes\"`, `\"dia\"`, `\"hora\"`, `\"minuto\"`, `\"segundo\"` ou `\"dia_semana\"`."],
  // tartaruga (nomes em inglês = nomes do turtle do Python)
  "turtle.forward": ["avance(passos)", "Anda para frente; desenha se a caneta estiver abaixada. (Python: forward)"],
  "turtle.back": ["recue(passos)", "Anda para trás. (Python: back)"],
  "turtle.right": ["direita(graus)", "Gira para a direita (sentido horário). (Python: right)"],
  "turtle.left": ["esquerda(graus)", "Gira para a esquerda (sentido anti-horário). (Python: left)"],
  "turtle.goto": ["va_para(x, y)", "Vai até o ponto. Centro = (0, 0), y cresce para cima. (Python: goto)"],
  "turtle.setx": ["mude_x(x)", "Muda só o x. (Python: setx)"],
  "turtle.sety": ["mude_y(y)", "Muda só o y. (Python: sety)"],
  "turtle.setheading": ["aponte(graus)", "Aponta para uma direção: 0 = direita, 90 = cima, 180 = esquerda, 270 = baixo. (Python: setheading)"],
  "turtle.home": ["origem()", "Volta ao centro, apontando para a direita. (Python: home)"],
  "turtle.circle": ["circulo(raio, extensao, passos)", "Círculo com centro à esquerda da tartaruga. `extensao` em graus desenha um arco; com poucos `passos` vira polígono. (Python: circle)"],
  "turtle.dot": ["ponto(tamanho, cor)", "Bolinha cheia onde a tartaruga está. (Python: dot)"],
  "turtle.stamp": ["carimbe()", "Deixa a forma da tartaruga desenhada na tela. (Python: stamp)"],
  "turtle.speed": ["velocidade(n)", "1 (lenta) a 10 (rápida); 0 desenha na hora. Sem número, diz a velocidade atual. (Python: speed)"],
  "turtle.pensize": ["espessura_caneta(n)", "Grossura do traço (padrão 1). (Python: pensize)"],
  "turtle.pencolor": ["cor_caneta(cor)", "Cor do traço. (Python: pencolor)"],
  "turtle.fillcolor": ["cor_preenchimento(cor)", "Cor do preenchimento. (Python: fillcolor)"],
  "turtle.color": ["cor(caneta, preenchimento)", "Muda as duas cores; com uma só, muda as duas para ela. (Python: color)"],
  "turtle.begin_fill": ["comece_preenchimento()", "Começa a guardar o contorno que será pintado. (Python: begin_fill)"],
  "turtle.end_fill": ["termine_preenchimento()", "Pinta o contorno desenhado desde o começo. (Python: end_fill)"],
  "turtle.penup": ["levante_caneta()", "Anda sem desenhar. (Python: penup)"],
  "turtle.pendown": ["abaixe_caneta()", "Volta a desenhar. (Python: pendown)"],
  "turtle.isdown": ["caneta_abaixada()", "`verdadeiro` se está desenhando. (Python: isdown)"],
  "turtle.hideturtle": ["esconda_tartaruga()", "Esconde a tartaruga (o desenho fica). (Python: hideturtle)"],
  "turtle.showturtle": ["mostre_tartaruga()", "Mostra a tartaruga. (Python: showturtle)"],
  "turtle.isvisible": ["tartaruga_visivel()", "`verdadeiro` se a tartaruga aparece. (Python: isvisible)"],
  "turtle.shape": ["forma(nome)", "\"classica\", \"seta\", \"tartaruga\", \"circulo\", \"quadrado\" ou \"triangulo\". (Python: shape)"],
  "turtle.write": ["escreva_texto(texto, tamanho, alinhamento)", "Escreve na tela onde a tartaruga está. Alinhamento: \"esquerda\", \"centro\" ou \"direita\". (Python: write)"],
  "turtle.xcor": ["tartaruga_x()", "Posição x. (Python: xcor)"],
  "turtle.ycor": ["tartaruga_y()", "Posição y. (Python: ycor)"],
  "turtle.heading": ["direcao()", "Direção atual em graus. (Python: heading)"],
  "turtle.position": ["posicao()", "Devolve x e y: `local x, y = posicao()`. (Python: position)"],
  "turtle.distance": ["distancia(x, y)", "Distância até o ponto. (Python: distance)"],
  "turtle.towards": ["direcao_para(x, y)", "Ângulo para apontar até o ponto. (Python: towards)"],
  "turtle.clear": ["limpe_desenho()", "Apaga os desenhos e mantém a tartaruga onde está. (Python: clear)"],
  "turtle.reset": ["reinicie()", "Apaga os desenhos e volta a tartaruga ao começo. (Python: reset)"],
  "turtle.Turtle": ["nova_tartaruga()", "Cria outra tartaruga; use com dois pontos: `t:avance(50)`. (Python: turtle.Turtle())"],
  "turtle.bgcolor": ["cor_fundo(cor)", "Cor de fundo da tela, sem apagar os desenhos. (Python: bgcolor)"],
  "turtle.key_down": ["tecla_pressionada(nome)", "`verdadeiro` enquanto a tecla está apertada: \"espaco\", \"cima\", \"baixo\", \"esquerda\", \"direita\", letras... (LÖVE: love.keyboard.isDown)"],
  // tela
  "screen.clear": ["tela.limpe(cor)", "Apaga a tela (sem cor: mostra a cor de fundo). Com `desenhar()` a tela já é limpa sozinha a cada quadro. (LÖVE: clear)"],
  "screen.background": ["tela.cor_fundo(cor)", "Define a cor de fundo e limpa a tela."],
  "screen.color": ["tela.cor(cor)", "Cor das próximas formas: nome, \"#hex\" ou r, g, b (0 a 255)."],
  "screen.line_width": ["tela.espessura(n)", "Grossura das linhas e contornos."],
  "screen.rectangle": ["tela.retangulo(x, y, largura, altura, preenchido)", "Retângulo com o canto de cima à esquerda em (x, y). Use `falso` no fim para só o contorno. (LÖVE: rectangle)"],
  "screen.circle": ["tela.circulo(x, y, raio, preenchido)", "Círculo com centro em (x, y)."],
  "screen.ellipse": ["tela.elipse(x, y, raio_x, raio_y, preenchido)", "Elipse com centro em (x, y)."],
  "screen.triangle": ["tela.triangulo(x1, y1, x2, y2, x3, y3, preenchido)", "Triângulo pelos três pontos."],
  "screen.line": ["tela.linha(x1, y1, x2, y2)", "Linha entre dois pontos."],
  "screen.point": ["tela.ponto(x, y)", "Um ponto."],
  "screen.text": ["tela.texto(t, x, y, tamanho)", "Escreve na tela (tamanho padrão 16)."],
  "screen.arc": ["tela.arco(x, y, raio, inicio, fim, preenchido)", "Arco ou fatia (como o Pac-Man), ângulos em graus. (LÖVE: arc)"],
  "screen.polygon": ["tela.poligono({x1, y1, x2, y2, ...}, preenchido)", "Polígono com qualquer número de pontos. (LÖVE: polygon)"],
  "screen.pixels": ["tela.pixels(desenho, x, y, tamanho, paleta)", "Desenha um sprite feito de texto: cada letra é um quadradinho; \".\" é transparente. A paleta diz a cor de cada letra: `{X = \"verde\"}`."],
  "screen.text_width": ["tela.largura_texto(t, tamanho)", "Largura do texto em pontos (para centralizar)."],
  "screen.push": ["tela.empilhe()", "Guarda a posição, giro e escala atuais. (LÖVE: push)"],
  "screen.pop": ["tela.desempilhe()", "Volta ao que foi guardado no último `empilhe`. (LÖVE: pop)"],
  "screen.translate": ["tela.translade(x, y)", "Muda a origem (0, 0) dos próximos desenhos. (LÖVE: translate)"],
  "screen.rotate": ["tela.gire(graus)", "Gira os próximos desenhos em volta da origem. (LÖVE: rotate, que usa radianos)"],
  "screen.scale": ["tela.escale(sx, sy)", "Aumenta ou diminui os próximos desenhos. (LÖVE: scale)"],
  "screen.mouse_x": ["tela.mouse_x()", "Posição x do mouse ou do dedo."],
  "screen.mouse_y": ["tela.mouse_y()", "Posição y do mouse ou do dedo."],
  "screen.mouse_down": ["tela.mouse_pressionado()", "`verdadeiro` enquanto o mouse ou o dedo está apertado."],
  "screen.collide": ["tela.colidiu(x1, y1, largura1, altura1, x2, y2, largura2, altura2)", "`verdadeiro` se os dois retângulos se encostam. Serve para saber se o jogador bateu num obstáculo."],
  "screen.distance": ["tela.distancia(x1, y1, x2, y2)", "Distância entre dois pontos. Serve para saber se duas bolas se tocam."],
  "screen.width": ["tela.largura", "Largura da tela: 480."],
  "screen.height": ["tela.altura", "Altura da tela: 360."],
  // som
  "sound.note": ["som.nota(nota, duracao)", "Toca uma nota e espera: \"do\", \"re#\", \"sol5\" ou um número (60 = dó central)."],
  "sound.rest": ["som.pausa(duracao)", "Silêncio por um tempo (pausa da música)."],
  "sound.frequency": ["som.frequencia(hz, duracao)", "Toca um som com a frequência exata em hertz."],
  "sound.instrument": ["som.instrumento(nome)", "piano, orgao, flauta, violao, baixo, sino, videogame."],
  "sound.effect": ["som.efeito(nome)", "pulo, moeda, explosao, laser, acerto, erro, bip."],
  "sound.volume": ["som.volume(0 a 100)", "Volume geral."],
  "sound.say": ["som.fale(texto)", "Fala o texto em voz alta e espera terminar."],
  "sound.stop": ["som.pare()", "Para todos os sons."],
  // arquivo
  "file.write": ["arquivo.escreva(nome, texto)", "Cria ou substitui um arquivo na pasta do editor."],
  "file.append": ["arquivo.acrescente(nome, texto)", "Coloca texto no fim do arquivo (cria se não existir)."],
  "file.read": ["arquivo.leia(nome)", "Conteúdo do arquivo, ou `nulo` se não existir."],
  "file.lines": ["arquivo.linhas(nome)", "Lista com as linhas do arquivo."],
  "file.exists": ["arquivo.existe(nome)", "`verdadeiro` se o arquivo existe."],
  "file.delete": ["arquivo.apague(nome)", "Apaga o arquivo."],
  "file.list": ["arquivo.liste()", "Lista com os nomes dos arquivos."],
};

export const TOPICS: HelpTopic[] = [
  {
    id: "comece", title: "Comece aqui", keywords: "primeiro programa olá idioma comentário rodar",
    body: [
      "Um programa PSEUDO é uma lista de comandos, executados de cima para baixo. Aperte **Rodar** (ou Ctrl+Enter) para ver o resultado na Saída.",
      { code: `escreva("Olá, mundo!")\nescreva("2 + 3 =", 2 + 3)`, title: "Primeiro programa" },
      "A primeira linha pode dizer o idioma do código. Sem ela, vale o idioma escolhido no topo do editor.",
      { table: [["Idioma", "Primeira linha"], ["Português", "`--!idioma pt`"], ["Inglês", "`--!language en`"], ["Espanhol", "`--!idioma es`"]] },
      "Tudo depois de `--` é comentário: o computador ignora. Para várias linhas, use `--[[ ... ]]`.",
      { code: `-- isto é um comentário\nescreva("oi") -- comentário no fim da linha\n--[[\n  comentário\n  de várias linhas\n]]` },
      { tip: "No código não se usa acento nem ç: escreva `senao`, `funcao`, `posicao`. Se escapar um acento, o editor oferece a correção." },
      { tip: "Coloque o cursor numa palavra e aperte F1 para abrir a ajuda dela." },
    ],
  },
  {
    id: "tipos", title: "Tipos de dados", keywords: "numero texto logico nulo tabela string boolean nil",
    body: [
      "Todo valor tem um tipo. O PSEUDO tem os mesmos tipos do Luau:",
      { table: [
        ["Tipo", "Exemplos", "Para quê"],
        ["número", "`10`, `-3`, `3.14`, `1e6`", "contas, posições, contadores"],
        ["texto", "`\"Olá\"`, `'abc'`, `` `Oi {nome}` ``", "palavras e frases"],
        ["lógico", "`verdadeiro`, `falso`", "respostas de sim ou não"],
        ["nulo", "`nulo`", "\"não tem nada aqui\""],
        ["tabela", "`{1, 2, 3}`, `{nome = \"Fred\"}`", "listas e fichas com campos"],
        ["função", "`funcao(x) retorne x * 2 fim`", "pedaços de código reutilizáveis"],
      ] },
      { code: `escreva(tipo_de(42))\nescreva(tipo_de("oi"))\nescreva(tipo_de(verdadeiro))\nescreva(tipo_de(nulo))\nescreva(tipo_de({1, 2}))` },
      { tip: "`tipo_de` responde com os nomes do Luau (\"number\", \"string\"...), iguais em qualquer idioma." },
    ],
  },
  {
    id: "variaveis", title: "Variáveis e constantes", keywords: "local atribuição declarar guardar valor constante",
    body: [
      "Uma variável é uma caixa com nome onde você guarda um valor. Crie com `local` e mude o valor com `=`.",
      { code: `local pontos = 0\nescreva(pontos)\npontos = pontos + 10\nescreva(pontos)` },
      "Dá para criar várias de uma vez:",
      { code: `local x, y = 10, 20\nx, y = y, x -- troca os valores\nescreva(x, y)` },
      { list: [
        "Nomes usam letras sem acento, números e `_`, e não começam com número: `vidas`, `pontos_total`, `jogador2`.",
        "Maiúsculas contam: `Pontos` e `pontos` são variáveis diferentes.",
        "Sem `local` a variável vira **global** (vale no programa todo). Prefira `local`.",
        "Constantes: o costume é escrever em MAIÚSCULAS e não mudar depois: `local GRAVIDADE = 9.8`.",
      ] },
    ],
  },
  {
    id: "entrada-saida", title: "Entrada e saída", keywords: "escreva pergunte leia print ask mostrar ler teclado formatar",
    body: [
      "**Saída:** `escreva` mostra valores na Saída. Vários valores saem separados por espaço de tabulação.",
      { code: `local nome = "Ana"\nlocal idade = 15\nescreva("Nome:", nome)\nescreva(\`{nome} tem {idade} anos\`)\nescreva(texto.formate("%s tem %d anos", nome, idade))` },
      "O texto entre crases (`` ` ``) aceita valores dentro de chaves: `` `Olá, {nome}!` ``.",
      "**Entrada:** `pergunte` mostra uma pergunta, espera a resposta e devolve sempre um **texto**. Para usar como número, converta com `para_numero`.",
      { code: `local nome = pergunte("Qual é o seu nome?")\nlocal ano = para_numero(pergunte("Em que ano você nasceu?"))\nse ano == nulo entao\n    escreva("Isso não é um número!")\nsenao\n    escreva(\`{nome}, você faz {2026 - ano} anos em 2026.\`)\nfim` },
      { ref: ["print", "ask", "tonumber", "tostring", "string.format"] },
    ],
  },
  {
    id: "expressoes", title: "Expressões", keywords: "operadores contas aritmética relacional lógica precedência",
    children: [
      {
        id: "aritmeticas", title: "Aritméticas", keywords: "soma subtração multiplicação divisão resto potência inteira + - * / // % ^",
        body: [
          { table: [
            ["Operador", "Significado", "Exemplo", "Resultado"],
            ["`+`", "soma", "`7 + 2`", "9"], ["`-`", "subtração", "`7 - 2`", "5"],
            ["`*`", "multiplicação", "`7 * 2`", "14"], ["`/`", "divisão", "`7 / 2`", "3.5"],
            ["`//`", "divisão inteira", "`7 // 2`", "3"], ["`%`", "resto da divisão", "`7 % 2`", "1"],
            ["`^`", "potência", "`7 ^ 2`", "49"], ["`-x`", "troca o sinal", "`-7`", "-7"],
          ] },
          "Ordem das contas: primeiro `^`, depois `*` `/` `//` `%`, depois `+` `-`. Use parênteses para mudar a ordem.",
          { code: `escreva(2 + 3 * 4)\nescreva((2 + 3) * 4)\nescreva(10 % 3, 10 // 3)\nlocal par = 8 % 2 == 0\nescreva("8 é par?", par)` },
        ],
      },
      {
        id: "relacionais", title: "Relacionais (comparações)", keywords: "igual diferente maior menor comparar == ~= < > <= >=",
        body: [
          "Comparações respondem `verdadeiro` ou `falso`.",
          { table: [["Operador", "Significado"], ["`==`", "igual"], ["`~=`", "diferente"], ["`<`", "menor"], ["`>`", "maior"], ["`<=`", "menor ou igual"], ["`>=`", "maior ou igual"]] },
          { code: `local idade = 15\nescreva(idade >= 18)\nescreva(idade == 15)\nescreva("abacate" < "banana")` },
          { warn: "Use `==` (dois iguais) para comparar. Um `=` só serve para guardar valor. Diferente é `~=` (não `!=`)." },
        ],
      },
      {
        id: "logicas", title: "Lógicas (e, ou, nao)", keywords: "e ou nao and or not condição composta",
        body: [
          { table: [["Operador", "Verdadeiro quando..."], ["`a e b`", "os dois são verdadeiros"], ["`a ou b`", "pelo menos um é verdadeiro"], ["`nao a`", "a é falso"]] },
          { code: `local idade, tem_ingresso = 16, verdadeiro\nse idade >= 14 e tem_ingresso entao\n    escreva("Pode entrar!")\nfim\nescreva(nao tem_ingresso)` },
          "Truque útil: `ou` dá um valor padrão quando algo é `nulo`.",
          { code: `local apelido = nulo\nescreva(apelido ou "sem apelido")` },
          { tip: "No espanhol, \"e\" se escreve `y&` e \"ou\" se escreve `o|` (ou `&&` e `||`), para que `y` continue livre como coordenada." },
        ],
      },
      {
        id: "atribuicao", title: "Atribuição e atalhos", keywords: "+= -= *= /= incrementar somar acumular",
        body: [
          "Atalhos para mudar uma variável a partir dela mesma:",
          { table: [["Atalho", "É o mesmo que"], ["`x += 1`", "`x = x + 1`"], ["`x -= 2`", "`x = x - 2`"], ["`x *= 3`", "`x = x * 3`"], ["`x /= 2`", "`x = x / 2`"], ["`t ..= \"!\"`", "`t = t .. \"!\"`"]] },
          { code: `local moedas = 0\nmoedas += 5\nmoedas *= 2\nescreva(moedas)` },
        ],
      },
      {
        id: "expr-texto", title: "Com textos", keywords: ".. juntar concatenar tamanho #",
        body: [
          "`..` junta textos (e números). `#` mede o tamanho em bytes, como no Luau; para contar letras com acento use `texto.tamanho`.",
          { code: `local nome = "Fred"\nescreva("Oi, " .. nome .. "!")\nescreva("Nível " .. 3)\nescreva(#nome, texto.tamanho("ação"))` },
        ],
      },
      {
        id: "condicao-linha", title: "Condição em uma linha", keywords: "se entao senao expressão ternário",
        body: [
          "Escolhe um valor sem precisar de um bloco `se`:",
          { code: `local pontos = 72\nlocal medalha = se pontos >= 90 entao "ouro" senaose pontos >= 70 entao "prata" senao "bronze"\nescreva(medalha)` },
        ],
      },
    ],
  },
  {
    id: "declaracoes", title: "Declarações", keywords: "comandos estruturas controle",
    children: [
      {
        id: "condicoes", title: "Condições (se)", keywords: "se entao senao senaose fim if else decisão desvio",
        body: [
          "`se` executa um bloco só quando a condição é verdadeira. Todo bloco termina com `fim`.",
          { code: `local nota = 7\nse nota >= 6 entao\n    escreva("Aprovado!")\nfim` },
          "`senao` é o caminho contrário; `senaose` testa outra condição.",
          { code: `local temperatura = 31\nse temperatura > 30 entao\n    escreva("Calor!")\nsenaose temperatura < 15 entao\n    escreva("Frio!")\nsenao\n    escreva("Tempo bom.")\nfim` },
          { tip: "Para escolher entre muitos valores, use vários `senaose`. O PSEUDO (como o Luau) não tem `escolha/caso`." },
        ],
      },
      {
        id: "repeticoes", title: "Repetições (laços)", keywords: "laço loop repetir enquanto para repita vezes sempre ate",
        children: [
          {
            id: "enquanto", title: "enquanto", keywords: "while enquanto faca",
            body: [
              "Repete enquanto a condição for verdadeira. Testa **antes** de cada volta.",
              { code: `local contagem = 3\nenquanto contagem > 0 faca\n    escreva(contagem)\n    contagem -= 1\nfim\nescreva("Já!")` },
              { warn: "Se a condição nunca ficar falsa, o laço não para. O PSEUDO pausa o programa e avisa (erro PS-E005)." },
            ],
          },
          {
            id: "para", title: "para (contador)", keywords: "for para contador passo de ate",
            body: [
              "Conta de um número até outro. O terceiro número (opcional) é o passo.",
              { code: `para i = 1, 5 faca\n    escreva("volta", i)\nfim\npara i = 10, 0, -2 faca\n    escreva(i)\nfim` },
            ],
          },
          {
            id: "para-em", title: "para ... em (percorrer)", keywords: "for in percorrer lista tabela pares ipares",
            body: [
              "Passa por todos os itens de uma lista ou tabela.",
              { code: `local frutas = {"maçã", "uva", "pera"}\npara posicao, fruta em frutas faca\n    escreva(posicao, fruta)\nfim\nlocal jogador = {nome = "Fred", vidas = 3}\npara campo, valor em jogador faca\n    escreva(campo, valor)\nfim` },
            ],
          },
          {
            id: "repita-vezes", title: "repita N vezes", keywords: "repeat times vezes scratch",
            body: [
              "Igual ao bloco \"repita 10 vezes\" do Scratch.",
              { code: `repita 3 vezes\n    escreva("hip hip hurra!")\nfim` },
            ],
          },
          {
            id: "repita-ate", title: "repita ... ate", keywords: "repeat until repita ate faca enquanto",
            body: [
              "Executa o bloco e **depois** testa: repete até a condição ficar verdadeira. Roda pelo menos uma vez.",
              { code: `local n = 0\nrepita\n    n += 1\n    escreva(n)\nate n >= 3` },
              "Forma do Scratch (testa **antes**, termina com `fim`):",
              { code: `local x = 0\nrepita ate x >= 3\n    x += 1\nfim\nescreva(x)` },
            ],
          },
          {
            id: "para-sempre", title: "para sempre", keywords: "forever sempre infinito",
            body: [
              "Repete sem parar, como o bloco \"sempre\" do Scratch. Use `espere` dentro, ou `interrompa` para sair.",
              { code: `local i = 0\npara sempre\n    i += 1\n    escreva("passo", i)\n    se i == 3 entao\n        interrompa\n    fim\n    espere(0.5)\nfim` },
            ],
          },
          {
            id: "interrompa", title: "interrompa e continue", keywords: "break continue sair pular",
            body: [
              "`interrompa` sai do laço na hora. `continue` pula para a próxima volta.",
              { code: `para i = 1, 10 faca\n    se i % 2 == 0 entao\n        continue -- pula os pares\n    fim\n    se i > 7 entao\n        interrompa\n    fim\n    escreva(i)\nfim` },
            ],
          },
        ],
      },
      {
        id: "funcoes", title: "Funções", keywords: "funcao function retorne return parâmetro procedimento sub-rotina recursão",
        body: [
          "Uma função é um pedaço de código com nome, que você chama quando quiser. Crie com `local funcao` e devolva resultados com `retorne`.",
          { code: `local funcao dobro(x)\n    retorne x * 2\nfim\nescreva(dobro(21))` },
          "**Parâmetros** são os valores que a função recebe. **Vários retornos** são separados por vírgula:",
          { code: `local funcao divida(a, b)\n    retorne a // b, a % b\nfim\nlocal quociente, resto = divida(17, 5)\nescreva(quociente, resto)` },
          "Uma função sem `retorne` é um procedimento: só faz algo.",
          { code: `local funcao saudar(nome)\n    escreva(\`Olá, {nome}!\`)\nfim\nsaudar("Gojo")\nsaudar("Fred")` },
          "**Recursão:** a função chama ela mesma. Sempre tenha um caso de parada.",
          { code: `local funcao fatorial(n)\n    se n <= 1 entao\n        retorne 1\n    fim\n    retorne n * fatorial(n - 1)\nfim\nescreva(fatorial(6))` },
          "Funções também são valores: dá para guardar numa variável e passar para outra função.",
          { code: `local numeros = {5, 1, 4}\nlista.ordene(numeros, funcao(a, b) retorne a > b fim)\nescreva(lista.junte(numeros, ", "))` },
          "Com `...` a função aceita quantos valores quiser:",
          { code: `local funcao soma(...)\n    local total = 0\n    para _, v em {...} faca\n        total += v\n    fim\n    retorne total\nfim\nescreva(soma(1, 2, 3, 4))` },
        ],
      },
    ],
  },
  {
    id: "tabelas", title: "Listas e tabelas", keywords: "vetor matriz array lista tabela dicionário campos índice",
    body: [
      "Uma **lista** guarda vários valores em ordem. **A primeira posição é 1**, como no Luau.",
      { code: `local notas = {7, 9, 5}\nescreva(notas[1], notas[3])\nescreva("quantidade:", #notas)\nnotas[#notas + 1] = 10 -- coloca no fim\nlista.insira(notas, 8) -- outro jeito\nescreva(lista.junte(notas, " "))` },
      "Uma **tabela com campos** funciona como uma ficha:",
      { code: `local nave = {x = 100, y = 50, nome = "Estrela"}\nnave.x += 10\nnave["cor"] = "azul"\nescreva(nave.nome, nave.x, nave.cor)` },
      "**Matriz** (tabela de tabelas):",
      { code: `local tabuleiro = {\n    {1, 0, 0},\n    {0, 1, 0},\n    {0, 0, 1},\n}\npara linha = 1, 3 faca\n    escreva(lista.junte(tabuleiro[linha], " "))\nfim` },
      "**Métodos:** funções guardadas na tabela, chamadas com `:`. Dentro delas, `self` é a própria tabela.",
      { code: `local robo = {energia = 10}\nfuncao robo:andar(passos)\n    self.energia -= passos\nfim\nrobo:andar(3)\nescreva(robo.energia)` },
      { ref: ["table.insert", "table.remove", "table.sort", "table.concat", "table.contains", "table.find", "table.size", "table.clear", "table.create", "table.unpack", "table.pick"] },
    ],
  },
  {
    id: "eventos", title: "Eventos e roteiros paralelos", keywords: "quando inicio tecla clicado mensagem envie espere scratch bandeira paralelo",
    body: [
      "`quando ... faca` cria um roteiro que roda quando algo acontece, como os blocos de chapéu do Scratch. Vários roteiros rodam **ao mesmo tempo**.",
      { code: `quando inicio faca\n    repita 3 vezes\n        escreva("tique")\n        espere(1)\n    fim\nfim\n\nquando inicio faca\n    espere(0.5)\n    repita 3 vezes\n        escreva("  taque")\n        espere(1)\n    fim\nfim` },
      { table: [
        ["Evento", "Quando roda"],
        ["`quando inicio faca`", "ao apertar Rodar (bandeira verde)"],
        ["`quando tecla(\"espaco\") faca`", "ao apertar a tecla (\"cima\", \"baixo\", \"esquerda\", \"direita\", \"a\"...)"],
        ["`quando clicado faca`", "ao clicar ou tocar na tela"],
        ["`quando mensagem(\"nome\") faca`", "quando alguém faz `envie(\"nome\")`"],
        ["`quando cronometro_maior(5) faca`", "quando o cronômetro passa de 5 segundos"],
        ["`quando quadro faca`", "a cada quadro da tela (para animações e jogos)"],
      ] },
      { code: `quando inicio faca\n    escreva("Aperte espaço (clique na Tela antes)")\n    espere(5)\n    envie("acabou")\nfim\n\nquando tecla("espaco") faca\n    escreva("Pulo!")\nfim\n\nquando mensagem("acabou") faca\n    escreva("Fim do tempo!")\n    pare_tudo()\nfim` },
      { ref: ["wait", "broadcast", "broadcast_and_wait", "stop_all", "stop_script"] },
    ],
  },
  {
    id: "bibliotecas", title: "Bibliotecas", keywords: "funções prontas módulos",
    children: [
      {
        id: "matematica", title: "Matemática", keywords: "matematica math raiz potência arredondar seno",
        body: [
          { code: `escreva(matematica.raiz(81))\nescreva(matematica.arredonde(4.6), matematica.piso(4.6), matematica.teto(4.1))\nescreva(matematica.max(3, 8, 1), matematica.abs(-7))\nlocal hipotenusa = matematica.raiz(3 ^ 2 + 4 ^ 2)\nescreva("hipotenusa:", hipotenusa)` },
          { ref: ["math.random", "math.round", "math.floor", "math.ceil", "math.abs", "math.sqrt", "math.min", "math.max", "math.sin", "math.cos", "math.tan", "math.atan2", "math.rad", "math.deg", "math.clamp", "math.sign", "math.log", "math.pi", "math.huge"] },
        ],
      },
      {
        id: "aleatorios", title: "Números aleatórios", keywords: "sortear sorteio dado aleatorio random acaso",
        body: [
          "`matematica.aleatorio(min, max)` sorteia um número inteiro entre min e max. `lista.sorteie(lista)` sorteia um item.",
          { code: `local dado = matematica.aleatorio(1, 6)\nescreva("Dado:", dado)\nlocal cores = {"vermelho", "verde", "azul"}\nescreva("Cor sorteada:", lista.sorteie(cores))\nescreva("Número quebrado:", matematica.aleatorio())` },
          { code: `-- Jogo de adivinhar\nlocal segredo = matematica.aleatorio(1, 20)\nlocal chute = nulo\nlocal tentativas = 0\nenquanto chute ~= segredo faca\n    chute = para_numero(pergunte("Chute de 1 a 20:"))\n    tentativas += 1\n    se chute == nulo entao\n        escreva("Digite um número!")\n    senaose chute < segredo entao\n        escreva("Mais alto!")\n    senaose chute > segredo entao\n        escreva("Mais baixo!")\n    fim\nfim\nescreva(\`Acertou em {tentativas} tentativas!\`)`, title: "Jogo de adivinhar" },
          { ref: ["math.random", "table.pick"] },
        ],
      },
      {
        id: "textos", title: "Textos", keywords: "texto string maiúsculas parte procurar trocar dividir letra formatar",
        body: [
          "As funções de texto também funcionam como método: `nome:maiusculas()` é o mesmo que `texto.maiusculas(nome)`.",
          { code: `local frase = "Programar é divertido"\nescreva(texto.maiusculas(frase))\nescreva(texto.tamanho(frase))\nescreva(texto.parte(frase, 1, 9))\nescreva(texto.troque(frase, "divertido", "demais"))\nescreva(texto.contem(frase, "divert"))\nlocal palavras = texto.divida(frase, " ")\nescreva(#palavras, palavras[1])\nescreva(frase:minusculas())` },
          { ref: ["string.len", "string.upper", "string.lower", "string.sub", "string.find", "string.replace", "string.split", "string.rep", "string.reverse", "string.contains", "string.letter", "string.trim", "string.starts_with", "string.ends_with", "string.format", "string.byte", "string.char"] },
        ],
      },
      {
        id: "lista-lib", title: "Listas", keywords: "lista table inserir remover ordenar juntar",
        body: [
          { code: `local fila = {"Ana", "Bia"}\nlista.insira(fila, "Caio")\nlista.insira(fila, 1, "Davi")\nescreva(lista.junte(fila, ", "))\nlocal primeiro = lista.remova(fila, 1)\nescreva("atendido:", primeiro)\nlista.ordene(fila)\nescreva(lista.junte(fila, ", "))` },
          { ref: ["table.insert", "table.remove", "table.sort", "table.concat", "table.contains", "table.find", "table.size", "table.clear", "table.create", "table.unpack", "table.pick"] },
        ],
      },
      {
        id: "tempo", title: "Tempo", keywords: "espere cronometro agora tempo esperar segundos",
        body: [
          { code: `tempo.zere_cronometro()\nespere(1.5)\nescreva("Passaram", tempo.cronometro(), "segundos")` },
          { ref: ["wait", "time.now", "time.timer", "time.reset_timer", "time.date", "time.current"] },
        ],
      },
      {
        id: "tartaruga", title: "Desenho com tartaruga", keywords: "tartaruga turtle python desenho avance gire caneta logo preencher circulo poligono",
        body: [
          "A tartaruga do PSEUDO segue o **turtle do Python**: mesmas ideias, mesmas convenções e, em inglês, os mesmos nomes (`forward`, `left`, `penup`, `begin_fill`...). O centro da tela é (0, 0), o y cresce para cima, a tartaruga começa olhando para a direita e a direção 0 é a direita (90 é para cima).",
          { code: `-- Quadrado\nrepita 4 vezes\n    avance(100)\n    esquerda(90)\nfim` },
          "**Caneta:** `levante_caneta`, `abaixe_caneta`, `cor_caneta`, `espessura_caneta`. **Velocidade:** 1 a 10, ou 0 para desenhar na hora.",
          { code: TARTARUGA_ESPIRAL, title: "Espiral colorida" },
          "**Polígonos:** um laço com `avance` e `esquerda(360 / lados)`. O `circulo(raio, extensao, passos)` funciona como no Python: com poucos passos vira polígono.",
          { code: TARTARUGA_POLIGONOS, title: "Polígonos" },
          "**Preencher:** desenhe entre `comece_preenchimento()` e `termine_preenchimento()`. `cor(caneta, preenchimento)` muda as duas cores.",
          { code: TARTARUGA_ESTRELA, title: "Estrela preenchida" },
          "**Recursão** com a tartaruga:",
          { code: TARTARUGA_ARVORE, title: "Árvore fractal" },
          "**Formas, carimbos e texto:** `forma(\"tartaruga\")`, `carimbe()`, `ponto(tamanho)`, `escreva_texto(texto)`.",
          { code: TARTARUGA_FLOR, title: "Flor e carimbos" },
          "**Várias tartarugas:** `nova_tartaruga()` cria outra (como `turtle.Turtle()`). Chame as funções com dois pontos: `t:avance(50)`.",
          { code: TARTARUGA_CORRIDA, title: "Corrida de tartarugas" },
          { table: [
            ["Python (turtle)", "PSEUDO (português)", "PSEUDO (inglês)"],
            ["`forward(50)` / `back(50)`", "`avance(50)` / `recue(50)`", "`forward(50)` / `back(50)`"],
            ["`left(90)` / `right(90)`", "`esquerda(90)` / `direita(90)`", "`left(90)` / `right(90)`"],
            ["`goto(x, y)`, `setx`, `sety`, `home()`", "`va_para(x, y)`, `mude_x`, `mude_y`, `origem()`", "`goto`, `setx`, `sety`, `home`"],
            ["`setheading(90)`, `heading()`", "`aponte(90)`, `direcao()`", "`setheading`, `heading`"],
            ["`penup()`, `pendown()`, `pensize(3)`", "`levante_caneta()`, `abaixe_caneta()`, `espessura_caneta(3)`", "`penup`, `pendown`, `pensize`"],
            ["`color(\"red\", \"yellow\")`, `pencolor`, `fillcolor`", "`cor(\"vermelho\", \"amarelo\")`, `cor_caneta`, `cor_preenchimento`", "`color`, `pencolor`, `fillcolor`"],
            ["`begin_fill()`, `end_fill()`", "`comece_preenchimento()`, `termine_preenchimento()`", "`begin_fill`, `end_fill`"],
            ["`circle(50)`, `circle(50, 180)`, `circle(50, steps=6)`", "`circulo(50)`, `circulo(50, 180)`, `circulo(50, 360, 6)`", "`circle(50, 360, 6)`"],
            ["`dot(10)`, `stamp()`, `write(\"oi\")`", "`ponto(10)`, `carimbe()`, `escreva_texto(\"oi\")`", "`dot`, `stamp`, `write`"],
            ["`shape(\"turtle\")`, `hideturtle()`, `speed(0)`", "`forma(\"tartaruga\")`, `esconda_tartaruga()`, `velocidade(0)`", "`shape`, `hideturtle`, `speed`"],
            ["`t = turtle.Turtle()`, `t.forward(50)`", "`local t = nova_tartaruga()`, `t:avance(50)`", "`local t = Turtle()`, `t:forward(50)`"],
            ["`bgcolor(\"black\")`, `clear()`, `reset()`", "`cor_fundo(\"preto\")`, `limpe_desenho()`, `reinicie()`", "`bgcolor`, `clear`, `reset`"],
          ] },
          { tip: "Diferenças do Python: cores por nome nos três idiomas, \"#ff0000\" ou r, g, b de 0 a 255; a tela tem 480 × 360; `limpe_desenho()` apaga o desenho de todas as tartarugas; teclado e cliques usam `quando tecla(...)`/`ao_apertar_tecla` em vez de `onkey`/`onclick`; não precisa de `done()`." },
          { ref: ["turtle.forward", "turtle.back", "turtle.left", "turtle.right", "turtle.goto", "turtle.setx", "turtle.sety", "turtle.setheading", "turtle.home", "turtle.circle", "turtle.dot", "turtle.stamp", "turtle.write", "turtle.speed", "turtle.penup", "turtle.pendown", "turtle.isdown", "turtle.pensize", "turtle.pencolor", "turtle.fillcolor", "turtle.color", "turtle.begin_fill", "turtle.end_fill", "turtle.shape", "turtle.hideturtle", "turtle.showturtle", "turtle.isvisible", "turtle.xcor", "turtle.ycor", "turtle.heading", "turtle.position", "turtle.distance", "turtle.towards", "turtle.clear", "turtle.reset", "turtle.bgcolor", "turtle.Turtle"] },
        ],
      },
      {
        id: "tela", title: "Tela e jogos (modelo LÖVE)", keywords: "tela desenho canvas retangulo circulo cor jogo animação quadro love atualizar desenhar carregar teclado mouse sprite pixels",
        body: [
          "A tela segue o **modelo do LÖVE** (e do Pygame Zero): você cria funções com nomes combinados e o editor chama cada uma na hora certa. Em inglês os nomes são os do LÖVE.",
          { table: [
            ["LÖVE", "PSEUDO (português)", "Quando é chamada"],
            ["`love.load()`", "`funcao carregar()`", "uma vez, no começo"],
            ["`love.update(dt)`", "`funcao atualizar(dt)`", "a cada quadro, com o tempo do quadro em segundos"],
            ["`love.draw()`", "`funcao desenhar()`", "a cada quadro, com a tela já limpa"],
            ["`love.keypressed(key)`", "`funcao ao_apertar_tecla(tecla)`", "quando uma tecla é apertada"],
            ["`love.keyreleased(key)`", "`funcao ao_soltar_tecla(tecla)`", "quando uma tecla é solta"],
            ["`love.mousepressed(x, y)`", "`funcao ao_clicar(x, y)`", "clique ou toque na tela"],
          ] },
          { code: `local bola = {x = 240, y = 180, vx = 150, vy = 110, raio = 15}\n\nfuncao carregar()\n    tela.cor_fundo("noite")\nfim\n\nfuncao atualizar(dt)\n    bola.x += bola.vx * dt\n    bola.y += bola.vy * dt\n    se bola.x < bola.raio ou bola.x > tela.largura - bola.raio entao bola.vx = -bola.vx fim\n    se bola.y < bola.raio ou bola.y > tela.altura - bola.raio entao bola.vy = -bola.vy fim\nfim\n\nfuncao desenhar()\n    tela.cor("lima")\n    tela.circulo(bola.x, bola.y, bola.raio)\nfim`, title: "Bola quicando" },
          { warn: "As funções `carregar`, `atualizar`, `desenhar`... precisam ser globais (sem `local`), como as do LÖVE." },
          "A tela tem 480 × 360 pontos. Como no LÖVE, o canto de cima à esquerda é (0, 0) e o **y cresce para baixo**.",
          { code: `tela.cor_fundo("noite")\ntela.cor("amarelo")\ntela.circulo(240, 180, 60)\ntela.cor("vermelho")\ntela.retangulo(40, 40, 120, 80)\ntela.retangulo(320, 40, 120, 80, falso)\ntela.cor(80, 200, 255)\ntela.poligono({240, 260, 300, 340, 180, 340})\ntela.cor("branco")\ntela.texto("Olá, tela!", 170, 300, 24)` },
          "**Sprites com texto:** cada letra vira um quadradinho colorido. É assim que os jogos de exemplo desenham naves, aliens e fantasmas.",
          { code: `local ALIEN = {\n    "..X.....X..",\n    "...X...X...",\n    "..XXXXXXX..",\n    ".XX.XXX.XX.",\n    "XXXXXXXXXXX",\n    "X.XXXXXXX.X",\n    "X.X.....X.X",\n    "...XX.XX...",\n}\ntela.cor_fundo("preto")\ntela.cor("lima")\ntela.pixels(ALIEN, 100, 100, 6)\ntela.pixels(ALIEN, 260, 120, 10, {X = "rosa"})`, title: "Sprite de alien" },
          "**Transformações** (como `love.graphics.push/translate/rotate/pop`):",
          { code: `local giro = 0\nfuncao atualizar(dt)\n    giro += 90 * dt\nfim\nfuncao desenhar()\n    tela.empilhe()\n    tela.translade(240, 180)\n    tela.gire(giro)\n    tela.cor("laranja")\n    tela.retangulo(-50, -50, 100, 100)\n    tela.desempilhe()\nfim`, title: "Quadrado girando" },
          "**Teclado e mouse:** `tecla_pressionada(\"esquerda\")` diz se a tecla está apertada agora (como `love.keyboard.isDown`); `ao_apertar_tecla` avisa uma vez por toque. Teclas: \"cima\", \"baixo\", \"esquerda\", \"direita\", \"espaco\", \"enter\", letras e números.",
          { code: `-- Use as setas (clique na Tela antes)\nlocal nave = {x = 240, y = 300}\nlocal estrela = {x = 100, y = 60}\nlocal pontos = 0\n\nfuncao atualizar(dt)\n    se tecla_pressionada("esquerda") entao nave.x -= 200 * dt fim\n    se tecla_pressionada("direita") entao nave.x += 200 * dt fim\n    se tecla_pressionada("cima") entao nave.y -= 200 * dt fim\n    se tecla_pressionada("baixo") entao nave.y += 200 * dt fim\n    se matematica.abs(nave.x - estrela.x) < 25 e matematica.abs(nave.y - estrela.y) < 25 entao\n        pontos += 1\n        som.efeito("moeda")\n        estrela.x = matematica.aleatorio(20, 460)\n        estrela.y = matematica.aleatorio(20, 340)\n    fim\nfim\n\nfuncao desenhar()\n    tela.cor_fundo("noite")\n    tela.cor("amarelo")\n    tela.circulo(estrela.x, estrela.y, 10)\n    tela.cor("lima")\n    tela.triangulo(nave.x, nave.y - 15, nave.x - 12, nave.y + 12, nave.x + 12, nave.y + 12)\n    tela.cor("branco")\n    tela.texto(\`Pontos: {pontos}\`, 10, 10)\nfim`, title: "Pegue as estrelas" },
          { code: `funcao ao_clicar(x, y)\n    tela.cor(matematica.aleatorio(0, 255), 120, 255)\n    tela.circulo(x, y, matematica.aleatorio(5, 30))\nfim\nescreva("Clique ou toque na Tela!")`, title: "Pintar com cliques" },
          "Também existe o jeito do Scratch: `quando quadro faca ... fim` roda a cada quadro e `quando tecla(\"espaco\") faca` a cada toque.",
          { tip: "Diferenças do LÖVE: nomes em português, ângulos em graus (no LÖVE são radianos), cores por nome ou de 0 a 255 (no LÖVE, de 0 a 1), sem imagens e fontes externas (use `tela.pixels` para sprites)." },
          "Cores: `\"preto\"`, `\"branco\"`, `\"vermelho\"`, `\"verde\"`, `\"azul\"`, `\"amarelo\"`, `\"laranja\"`, `\"roxo\"`, `\"rosa\"`, `\"cinza\"`, `\"marrom\"`, `\"ciano\"`, `\"lima\"`, `\"agua\"`, `\"noite\"`, um código `\"#ff8800\"` ou três números de 0 a 255.",
          { ref: ["screen.clear", "screen.background", "screen.color", "screen.line_width", "screen.rectangle", "screen.circle", "screen.ellipse", "screen.arc", "screen.triangle", "screen.polygon", "screen.line", "screen.point", "screen.text", "screen.text_width", "screen.pixels", "screen.push", "screen.pop", "screen.translate", "screen.rotate", "screen.scale", "screen.width", "screen.height", "screen.mouse_x", "screen.mouse_y", "screen.mouse_down", "turtle.key_down", "screen.collide", "screen.distance"] },
        ],
      },
      {
        id: "jogos", title: "Jogos completos", keywords: "jogo snake cobrinha pacman pac-man space invaders invasores modular módulos",
        body: [
          "Três jogos clássicos escritos de forma **modular**: cada parte do jogo é uma tabela com as suas funções (`Cobra.mover`, `Fantasma.escolher`, `Tiros.atualizar`...). O jogo em si só junta as partes em `carregar`, `atualizar`, `desenhar` e `ao_apertar_tecla`.",
          { list: [
            "**Config:** números que dá para mudar para deixar o jogo mais fácil ou mais difícil.",
            "**Módulos:** `local Cobra = {}` e depois `funcao Cobra.mover(c) ... fim`. Cada módulo cuida de uma coisa só.",
            "**Estado:** a tabela `jogo` guarda tudo que muda durante a partida.",
          ] },
          { code: JOGO_COBRINHA, title: "Cobrinha (Snake)" },
          { code: JOGO_INVASORES, title: "Invasores do Espaço (Space Invaders)" },
          { code: JOGO_PACMAN, title: "Pac-Man" },
          { tip: "Desafios: mude a velocidade no `Config`, crie um novo fantasma com outra cor, faça a cobrinha atravessar as paredes, ou dê um escudo à nave." },
        ],
      },
      {
        id: "som", title: "Som e música", keywords: "som música nota instrumento efeito tocar falar voz piano",
        body: [
          "Os sons são criados na hora pelo navegador: não precisa de arquivos e funciona sem internet.",
          { code: `-- Brilha, brilha, estrelinha\nsom.instrumento("piano")\nlocal notas = {"do", "do", "sol", "sol", "la", "la", "sol"}\nlocal tempos = {0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.8}\npara i, n em notas faca\n    som.nota(n, tempos[i])\nfim`, title: "Música" },
          { code: `local funcao acorde(a, b, c)\n    som.nota(a, 0.3)\n    som.nota(b, 0.3)\n    som.nota(c, 0.6)\nfim\nsom.instrumento("videogame")\nacorde("do", "mi", "sol")\nsom.instrumento("sino")\nacorde("fa4", "la4", "do5")`, title: "Instrumentos" },
          { code: `som.efeito("pulo")\nespere(0.5)\nsom.efeito("moeda")\nespere(0.5)\nsom.efeito("explosao")\nespere(1)\nsom.fale("Fim de jogo!")`, title: "Efeitos e voz" },
          "Notas: `do re mi fa sol la si`, com `#` (sustenido) ou `b` (bemol) e a oitava no fim: `\"do#5\"`. Também vale um número: 60 é o dó central.",
          { ref: ["sound.note", "sound.rest", "sound.instrument", "sound.effect", "sound.frequency", "sound.volume", "sound.say", "sound.stop"] },
        ],
      },
      {
        id: "arquivos", title: "Arquivos", keywords: "arquivo ler escrever salvar gravar txt csv pasta",
        body: [
          "Os arquivos ficam numa **pasta do editor**, guardada no navegador. Na aba **Arquivos** você vê a lista, importa arquivos do aparelho e baixa os que o programa criou.",
          { code: `arquivo.escreva("placar.txt", "Ana;30\\n")\narquivo.acrescente("placar.txt", "Bia;45\\n")\npara _, linha em arquivo.linhas("placar.txt") faca\n    local partes = texto.divida(linha, ";")\n    escreva(partes[1], "fez", partes[2], "pontos")\nfim\nescreva("Arquivos:", lista.junte(arquivo.liste(), ", "))` },
          { code: `-- Contador de visitas que lembra entre execuções\nlocal visitas = para_numero(arquivo.leia("visitas.txt") ou "0")\nvisitas += 1\narquivo.escreva("visitas.txt", para_texto(visitas))\nescreva(\`Você já rodou este programa {visitas} vezes.\`)`, title: "Guardar dados" },
          { tip: "Nomes de arquivo: letras sem acento, números, ponto, - e _. Limite total da pasta: 2 MB." },
          { ref: ["file.write", "file.append", "file.read", "file.lines", "file.exists", "file.delete", "file.list"] },
        ],
      },
      {
        id: "utilitarios", title: "Funções auxiliares", keywords: "tipo converter número texto erro afirme tente pcall pares",
        body: [
          { code: `escreva(para_numero("42") + 1)\nescreva(para_texto(3.5) .. "!")\nescreva(tipo_de({}))\nlocal ok, mensagem = tente(funcao()\n    erro("algo deu errado")\nfim)\nescreva("deu certo?", ok)` },
          { ref: ["tonumber", "tostring", "typeof", "error", "assert", "pcall", "pairs", "ipairs", "next"] },
        ],
      },
    ],
  },
  {
    id: "tipos-opcionais", title: "Tipos opcionais", keywords: "anotação tipo numero texto logico estrito strict",
    body: [
      "Você pode dizer o tipo de uma variável ou parâmetro com `:`. Se guardar um valor de outro tipo, o PSEUDO avisa.",
      { code: `local vidas: numero = 3\nlocal nome: texto = "Fred"\nlocal funcao area(largura: numero, altura: numero): numero\n    retorne largura * altura\nfim\nescreva(area(4, 5))` },
      { table: [["PSEUDO", "Luau"], ["`numero`", "`number`"], ["`texto`", "`string`"], ["`logico`", "`boolean`"], ["`nulo`", "`nil`"], ["`qualquer`", "`any`"], ["`{numero}`", "lista de números"], ["`numero?`", "número ou nulo"]] },
    ],
  },
  {
    id: "erros", title: "Erros comuns", keywords: "erro mensagem PS-E problema bug",
    body: [
      "Toda mensagem de erro diz o que aconteceu, por que, como corrigir e o erro equivalente do Luau. Muitas têm botão de correção.",
      { table: [
        ["Código", "Situação", "Exemplo"],
        ["PS-E001", "faltou `fim`", "`se x > 1 entao` sem `fim`"],
        ["PS-E002", "nome que não existe", "`escreva(pontso)`"],
        ["PS-E003", "campo de algo nulo", "`nave.x` com `nave = nulo`"],
        ["PS-E004", "tipos misturados", "`\"5\" + 3`"],
        ["PS-E005", "laço sem fim", "`enquanto verdadeiro faca` sem `espere`"],
        ["PS-E006", "recursão sem parada", "função que só chama ela mesma"],
        ["PS-E007", "acento no código", "`senão`"],
        ["PS-E009", "`!=` no lugar de `~=`", "`se a != b entao`"],
        ["PS-E010", "palavra fora do lugar", "`se x > 1 then` em português"],
        ["PS-E011", "texto sem fechar aspas", "`escreva(\"oi)`"],
        ["PS-E012", "chamar o que não é função", "`x()` com `x = 5`"],
        ["PS-E017", "valor errado numa função pronta", "`matematica.raiz(\"a\")`"],
        ["PS-E021", "função pronta não entendeu o valor", "`som.efeito(\"xyz\")`"],
      ] },
    ],
  },
  {
    id: "luau", title: "Do PSEUDO para o Luau", keywords: "luau roblox exportar converter inglês",
    body: [
      "Todo programa PSEUDO vira Luau: veja a aba **Luau**. O inglês do PSEUDO já é quase Luau puro.",
      { table: [
        ["PSEUDO (pt)", "Luau"],
        ["`se ... entao ... senao ... fim`", "`if ... then ... else ... end`"],
        ["`enquanto ... faca`", "`while ... do`"],
        ["`para i = 1, 10 faca`", "`for i = 1, 10 do`"],
        ["`local funcao f()`", "`local function f()`"],
        ["`retorne`", "`return`"],
        ["`e`, `ou`, `nao`", "`and`, `or`, `not`"],
        ["`verdadeiro`, `falso`, `nulo`", "`true`, `false`, `nil`"],
        ["`escreva`", "`print`"],
        ["`repita 3 vezes ... fim`", "`for _ = 1, 3 do ... end`"],
        ["`quando inicio faca`", "`Pseudo.on(\"start\", function() ... end)`"],
      ] },
      { tip: "Troque o idioma no topo para \"English\" e veja seu programa em inglês: é o melhor treino para chegar ao Luau e ao Roblox." },
    ],
  },
];

/** Palavra (id canônico) → tópico, para a ajuda contextual (F1). */
export const CONTEXT: Record<string, string> = {
  if: "condicoes", then: "condicoes", elseif: "condicoes", else: "condicoes",
  while: "enquanto", do: "enquanto", for: "para", in: "para-em", repeat: "repita-ate", until: "repita-ate",
  break: "interrompa", continue: "interrompa", function: "funcoes", return: "funcoes", local: "variaveis",
  and: "logicas", or: "logicas", not: "logicas", true: "tipos", false: "tipos", nil: "tipos", when: "eventos",
  times: "repita-vezes", forever: "para-sempre",
};

