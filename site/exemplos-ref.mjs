// Um exemplo curto para cada função das bibliotecas, mostrado nas páginas de referência
// (::: exemplos <grupo>). Escritos em português: o gerador traduz para o idioma da página
// e confere cada um com o motor. Os testes também rodam todos eles nos três idiomas.

export const GRUPOS_REF = {
  turtle: [
    ["Movimento", "Motion", "Movimiento", ["turtle.forward", "turtle.back", "turtle.right", "turtle.left", "turtle.goto", "turtle.setx", "turtle.sety", "turtle.setheading", "turtle.home"]],
    ["Caneta", "Pen", "Lápiz", ["turtle.pendown", "turtle.penup", "turtle.pencolor", "turtle.pensize", "turtle.fillcolor", "turtle.begin_fill", "turtle.end_fill", "turtle.color"]],
    ["Desenho", "Drawing", "Dibujo", ["turtle.circle", "turtle.dot", "turtle.stamp", "turtle.write", "turtle.bgcolor", "turtle.clear", "turtle.reset"]],
    ["Aparência", "Looks", "Apariencia", ["turtle.showturtle", "turtle.hideturtle", "turtle.shape", "turtle.speed"]],
    ["Valores", "Values", "Valores", ["turtle.xcor", "turtle.ycor", "turtle.position", "turtle.heading", "turtle.distance", "turtle.towards", "turtle.isdown", "turtle.isvisible"]],
    ["Várias tartarugas e teclado", "Several turtles and keyboard", "Varias tortugas y teclado", ["turtle.Turtle", "turtle.key_down"]],
  ],
  screen: [
    ["Formas", "Shapes", "Formas", ["screen.rectangle", "screen.circle", "screen.ellipse", "screen.triangle", "screen.line", "screen.point", "screen.arc", "screen.polygon", "screen.text", "screen.text_width", "screen.pixels"]],
    ["Cores", "Colors", "Colores", ["screen.background", "screen.color", "screen.line_width", "screen.clear"]],
    ["Tamanho da tela", "Screen size", "Tamaño de la pantalla", ["screen.width", "screen.height"]],
    ["Teclado e mouse", "Keyboard and mouse", "Teclado y ratón", ["turtle.key_down", "screen.mouse_x", "screen.mouse_y", "screen.mouse_down"]],
    ["Colisão e distância", "Collision and distance", "Colisión y distancia", ["screen.collide", "screen.distance"]],
    ["Mover e girar o desenho", "Move and rotate the drawing", "Mover y girar el dibujo", ["screen.translate", "screen.rotate", "screen.scale", "screen.push", "screen.pop"]],
  ],
  sound: [
    ["Tocar", "Play", "Tocar", ["sound.note", "sound.rest", "sound.frequency", "sound.effect", "sound.say"]],
    ["Ajustes", "Settings", "Ajustes", ["sound.instrument", "sound.volume", "sound.stop"]],
  ],
  file: [
    ["Escrever", "Write", "Escribir", ["file.write", "file.append", "file.delete"]],
    ["Ler", "Read", "Leer", ["file.read", "file.lines", "file.exists", "file.list"]],
  ],
  math: [
    ["Sorteio e arredondamento", "Random and rounding", "Azar y redondeo", ["math.random", "math.round", "math.floor", "math.ceil", "math.abs", "math.sign"]],
    ["Maior, menor e limites", "Largest, smallest and limits", "Mayor, menor y límites", ["math.min", "math.max", "math.clamp", "math.huge"]],
    ["Raiz, potência e logaritmo", "Root, power and logarithm", "Raíz, potencia y logaritmo", ["math.sqrt", "math.log"]],
    ["Ângulos", "Angles", "Ángulos", ["math.pi", "math.rad", "math.deg", "math.sin", "math.cos", "math.tan", "math.atan2"]],
  ],
  text: [
    ["Medir e pegar partes", "Measure and take parts", "Medir y tomar partes", ["string.len", "string.letter", "string.sub", "string.find"]],
    ["Perguntar", "Ask", "Preguntar", ["string.contains", "string.starts_with", "string.ends_with"]],
    ["Transformar", "Transform", "Transformar", ["string.upper", "string.lower", "string.replace", "string.split", "string.rep", "string.reverse", "string.trim", "string.format"]],
    ["Letras e códigos", "Letters and codes", "Letras y códigos", ["string.byte", "string.char"]],
    ["Converter", "Convert", "Convertir", ["tostring", "tonumber", "typeof"]],
  ],
  lists: [
    ["Criar e percorrer", "Create and go through", "Crear y recorrer", ["table.create", "ipairs", "pairs"]],
    ["Mudar", "Change", "Cambiar", ["table.insert", "table.remove", "table.sort", "table.clear"]],
    ["Consultar", "Read", "Consultar", ["table.size", "table.contains", "table.find", "table.pick", "table.concat", "table.unpack"]],
  ],
  time: [
    ["Esperar e medir o tempo", "Wait and measure time", "Esperar y medir el tiempo", ["wait", "time.timer", "time.reset_timer", "time.now"]],
    ["Data e hora", "Date and time", "Fecha y hora", ["time.date", "time.current"]],
  ],
};

export const EXEMPLOS_REF = {
  // ---------- tartaruga ----------
  "turtle.forward": `avance(100)`,
  "turtle.back": `avance(100)
recue(50)`,
  "turtle.right": `repita 4 vezes
  avance(80)
  direita(90)
fim`,
  "turtle.left": `repita 3 vezes
  avance(100)
  esquerda(120)
fim`,
  "turtle.goto": `va_para(100, 50)
va_para(-100, 50)
va_para(0, 0)`,
  "turtle.setx": `mude_x(150)`,
  "turtle.sety": `mude_y(-100)`,
  "turtle.setheading": `aponte(90) -- 90 graus é para cima
avance(100)`,
  "turtle.home": `avance(120)
direita(45)
origem()`,
  "turtle.circle": `circulo(60)
circulo(30, 180) -- só meio círculo`,
  "turtle.dot": `ponto(20)
avance(50)
ponto(30, "vermelho")`,
  "turtle.stamp": `repita 6 vezes
  carimbe()
  avance(40)
fim`,
  "turtle.speed": `velocidade(0) -- 0 desenha na hora, sem animação
repita 36 vezes
  avance(100)
  recue(100)
  direita(10)
fim
escreva("velocidade:", velocidade())`,
  "turtle.pensize": `espessura_caneta(8)
avance(100)
escreva("espessura:", espessura_caneta())`,
  "turtle.pencolor": `cor_caneta("vermelho")
avance(100)
cor_caneta("#00aaff")
avance(100)`,
  "turtle.fillcolor": `cor_preenchimento("amarelo")
comece_preenchimento()
circulo(50)
termine_preenchimento()`,
  "turtle.begin_fill": `cor_preenchimento("verde")
comece_preenchimento()
repita 3 vezes
  avance(100)
  esquerda(120)
fim
termine_preenchimento()`,
  "turtle.end_fill": `cor_preenchimento("laranja")
comece_preenchimento()
repita 5 vezes
  avance(100)
  direita(144)
fim
termine_preenchimento()`,
  "turtle.color": `cor("azul", "ciano") -- caneta azul, preenchimento ciano
comece_preenchimento()
repita 4 vezes
  avance(80)
  direita(90)
fim
termine_preenchimento()`,
  "turtle.penup": `avance(50)
levante_caneta()
avance(30)
abaixe_caneta()
avance(50)`,
  "turtle.pendown": `-- uma linha tracejada
repita 5 vezes
  abaixe_caneta()
  avance(20)
  levante_caneta()
  avance(15)
fim`,
  "turtle.isdown": `levante_caneta()
escreva(caneta_abaixada())
abaixe_caneta()
escreva(caneta_abaixada())`,
  "turtle.hideturtle": `circulo(50)
esconda_tartaruga()`,
  "turtle.showturtle": `esconda_tartaruga()
avance(100)
mostre_tartaruga()`,
  "turtle.isvisible": `esconda_tartaruga()
escreva(tartaruga_visivel())`,
  "turtle.shape": `forma("tartaruga")
avance(100)
escreva(forma())`,
  "turtle.write": `levante_caneta()
va_para(-80, 0)
escreva_texto("Olá, PSEUDO!", 24)`,
  "turtle.xcor": `avance(75)
escreva(tartaruga_x())`,
  "turtle.ycor": `esquerda(90)
avance(40)
escreva(tartaruga_y())`,
  "turtle.position": `va_para(30, 40)
local x, y = posicao()
escreva(x, y)`,
  "turtle.heading": `esquerda(30)
escreva(direcao())`,
  "turtle.distance": `avance(30)
esquerda(90)
avance(40)
escreva(distancia(0, 0))`,
  "turtle.towards": `aponte(direcao_para(100, 100))
avance(141)`,
  "turtle.clear": `circulo(50)
espere(1)
limpe_desenho()`,
  "turtle.reset": `cor_caneta("vermelho")
avance(100)
espere(1)
reinicie()`,
  "turtle.Turtle": `local ana = nova_tartaruga()
local beto = nova_tartaruga()
ana:cor_caneta("vermelho")
beto:cor_caneta("azul")
beto:direita(90)
ana:avance(100)
beto:avance(100)`,
  "turtle.bgcolor": `cor_fundo("preto")
cor_caneta("amarelo")
circulo(40)`,
  "turtle.key_down": `funcao atualizar(dt)
  se tecla_pressionada("direita") entao avance(3) fim
  se tecla_pressionada("esquerda") entao esquerda(5) fim
fim`,

  // ---------- tela ----------
  "screen.rectangle": `tela.cor("azul")
tela.retangulo(40, 40, 200, 100)
tela.retangulo(260, 40, 150, 100, falso) -- falso: só o contorno`,
  "screen.circle": `tela.cor("laranja")
tela.circulo(240, 180, 80)
tela.cor("preto")
tela.circulo(240, 180, 80, falso)`,
  "screen.ellipse": `tela.cor("verde")
tela.elipse(240, 180, 150, 60)`,
  "screen.arc": `tela.cor("amarelo")
tela.arco(240, 180, 80, 30, 330) -- um Pac-Man`,
  "screen.triangle": `tela.cor("roxo")
tela.triangulo(240, 60, 140, 280, 340, 280)`,
  "screen.polygon": `local estrela = {240, 60, 270, 150, 360, 150, 285, 200, 315, 290, 240, 235, 165, 290, 195, 200, 120, 150, 210, 150}
tela.cor("amarelo")
tela.poligono(estrela)`,
  "screen.line": `para x = 0, 480, 40 faca
  tela.linha(x, 0, 480 - x, 360)
fim`,
  "screen.point": `para i = 1, 300 faca
  tela.ponto(matematica.aleatorio(0, 480), matematica.aleatorio(0, 360))
fim`,
  "screen.text": `tela.cor("preto")
tela.texto("Pontos: 10", 10, 10)
tela.texto("FIM DE JOGO", 110, 160, 40)`,
  "screen.text_width": `local frase = "No meio da tela"
local largura = tela.largura_texto(frase, 24)
tela.texto(frase, (tela.largura - largura) / 2, 170, 24)`,
  "screen.pixels": `local coracao = {
  ".##.##.",
  "#######",
  "#######",
  ".#####.",
  "..###..",
  "...#...",
}
tela.pixels(coracao, 200, 140, 10, {["#"] = "vermelho"})`,
  "screen.background": `tela.cor_fundo("preto")
tela.cor("branco")
tela.texto("Noite", 210, 170)`,
  "screen.color": `tela.cor("vermelho")
tela.retangulo(40, 40, 100, 100)
tela.cor("#2b8a3e")
tela.retangulo(160, 40, 100, 100)`,
  "screen.line_width": `tela.espessura(8)
tela.linha(40, 40, 440, 320)`,
  "screen.clear": `tela.circulo(240, 180, 50)
espere(1)
tela.limpe("amarelo") -- pinta a tela toda de amarelo`,
  "screen.width": `tela.cor("azul")
tela.circulo(tela.largura / 2, tela.altura / 2, 30)`,
  "screen.height": `tela.cor("verde")
tela.retangulo(0, tela.altura - 40, tela.largura, 40) -- o chão`,
  "screen.mouse_x": `funcao desenhar()
  tela.limpe()
  tela.circulo(tela.mouse_x(), tela.mouse_y(), 15)
fim`,
  "screen.mouse_y": `funcao desenhar()
  tela.limpe()
  tela.linha(0, tela.mouse_y(), 480, tela.mouse_y())
fim`,
  "screen.mouse_down": `funcao desenhar()
  se tela.mouse_pressionado() entao
    tela.cor("vermelho")
    tela.circulo(tela.mouse_x(), tela.mouse_y(), 5)
  fim
fim`,
  "screen.collide": `local x = 20

funcao atualizar(dt)
  x += 100 * dt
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
fim`,
  "screen.distance": `funcao desenhar()
  tela.limpe()
  local d = tela.distancia(240, 180, tela.mouse_x(), tela.mouse_y())
  se d < 50 entao tela.cor("verde") senao tela.cor("cinza") fim
  tela.circulo(240, 180, 50)
  tela.texto("distância: " .. matematica.arredonde(d), 10, 10)
fim`,
  "screen.translate": `tela.translade(240, 180) -- agora o (0, 0) é o meio da tela
tela.circulo(0, 0, 40)`,
  "screen.rotate": `tela.translade(240, 180)
para i = 1, 12 faca
  tela.gire(30)
  tela.linha(0, 0, 120, 0)
fim`,
  "screen.scale": `tela.escale(3)
tela.texto("Grande!", 10, 10)`,
  "screen.push": `tela.empilhe()
tela.translade(240, 180)
tela.gire(45)
tela.retangulo(-40, -40, 80, 80)
tela.desempilhe()
tela.retangulo(10, 10, 30, 30) -- este não gira`,
  "screen.pop": `para i = 0, 5 faca
  tela.empilhe()
  tela.translade(60 + i * 70, 180)
  tela.gire(i * 15)
  tela.retangulo(-20, -20, 40, 40)
  tela.desempilhe()
fim`,

  // ---------- som ----------
  "sound.note": `som.nota("do", 0.5)
som.nota("mi", 0.5)
som.nota("sol", 1)`,
  "sound.rest": `som.nota("do", 0.3)
som.pausa(0.5)
som.nota("do", 0.3)`,
  "sound.frequency": `para f = 200, 800, 100 faca
  som.frequencia(f, 0.1)
fim`,
  "sound.effect": `som.efeito("moeda")
espere(0.5)
som.efeito("pulo")`,
  "sound.say": `som.fale("Olá! Eu sou o PSEUDO.")`,
  "sound.instrument": `som.instrumento("flauta")
som.nota("la", 0.5)
som.instrumento("sino")
som.nota("la", 0.5)`,
  "sound.volume": `som.volume(30)
som.nota("do", 0.5)
som.volume(100)
som.nota("do", 0.5)`,
  "sound.stop": `quando inicio faca
  som.nota("do", 3)
fim

quando tecla("espaco") faca
  som.pare()
fim`,

  // ---------- arquivos ----------
  "file.write": `arquivo.escreva("recado.txt", "Olá, arquivo!")
escreva(arquivo.leia("recado.txt"))`,
  "file.append": `arquivo.escreva("compras.txt", "pão\\n")
arquivo.acrescente("compras.txt", "leite\\n")
escreva(arquivo.leia("compras.txt"))`,
  "file.delete": `arquivo.escreva("rascunho.txt", "apagar depois")
arquivo.apague("rascunho.txt")
escreva(arquivo.existe("rascunho.txt"))`,
  "file.read": `arquivo.escreva("nome.txt", "Ana")
local nome = arquivo.leia("nome.txt")
escreva("Oi, " .. nome)`,
  "file.lines": `arquivo.escreva("notas.txt", "8\\n7\\n10\\n")
local soma = 0
para _, linha em ipares(arquivo.linhas("notas.txt")) faca
  soma += para_numero(linha)
fim
escreva("soma:", soma)`,
  "file.exists": `se arquivo.existe("recorde.txt") entao
  escreva("Recorde:", arquivo.leia("recorde.txt"))
senao
  escreva("Ainda não tem recorde.")
  arquivo.escreva("recorde.txt", "0")
fim`,
  "file.list": `arquivo.escreva("a.txt", "1")
arquivo.escreva("b.txt", "2")
para _, nome em ipares(arquivo.liste()) faca
  escreva(nome)
fim`,

  // ---------- matemática ----------
  "math.random": `local dado = matematica.aleatorio(1, 6)
escreva("Tirei", dado)`,
  "math.round": `escreva(matematica.arredonde(3.5), matematica.arredonde(2.4))`,
  "math.floor": `escreva(matematica.piso(7.9))`,
  "math.ceil": `escreva(matematica.teto(7.1))`,
  "math.abs": `escreva(matematica.abs(-5))`,
  "math.sign": `escreva(matematica.sinal(-8), matematica.sinal(0), matematica.sinal(3))`,
  "math.min": `escreva(matematica.min(4, 9, 2))`,
  "math.max": `escreva(matematica.max(4, 9, 2))`,
  "math.clamp": `local vida = matematica.restringir(120, 0, 100)
escreva(vida)`,
  "math.huge": `local menor = matematica.infinito
para _, n em ipares({7, 3, 9}) faca
  se n < menor entao menor = n fim
fim
escreva(menor)`,
  "math.sqrt": `escreva(matematica.raiz(81))`,
  "math.log": `escreva(matematica.log(100, 10))`,
  "math.pi": `local raio = 5
escreva("área:", matematica.pi * raio ^ 2)`,
  "math.rad": `escreva(matematica.radianos(180))`,
  "math.deg": `escreva(matematica.graus(matematica.pi))`,
  "math.sin": `escreva(matematica.sen(matematica.radianos(30)))`,
  "math.cos": `escreva(matematica.cos(0))`,
  "math.tan": `escreva(matematica.tan(matematica.radianos(45)))`,
  "math.atan2": `local angulo = matematica.graus(matematica.atan2(1, 1))
escreva(angulo)`,

  // ---------- texto ----------
  "string.len": `escreva(texto.tamanho("PSEUDO"))`,
  "string.letter": `escreva(texto.letra("PSEUDO", 1), texto.letra("PSEUDO", -1))`,
  "string.sub": `escreva(texto.parte("computador", 1, 4))
escreva(texto.parte("computador", 5))`,
  "string.find": `local comeco, termino = texto.procure("bom dia", "dia")
escreva(comeco, termino)`,
  "string.contains": `escreva(texto.contem("programação", "grama"))`,
  "string.starts_with": `escreva(texto.comeca_com("PSEUDO", "PS"))`,
  "string.ends_with": `local foto = "praia.png"
escreva(texto.termina_com(foto, ".png"))`,
  "string.upper": `escreva(texto.maiusculas("olá"))
local nome = "ana"
escreva(nome:maiusculas()) -- o mesmo, com dois pontos`,
  "string.lower": `escreva(texto.minusculas("GRITO"))`,
  "string.replace": `escreva(texto.troque("Olá, mundo", "mundo", "turma"))`,
  "string.split": `local frutas = texto.divida("maçã,banana,uva", ",")
para i, fruta em ipares(frutas) faca
  escreva(i, fruta)
fim`,
  "string.rep": `escreva(texto.repita("ha", 3))`,
  "string.reverse": `escreva(texto.inverta("roma"))`,
  "string.trim": `escreva("[" .. texto.apare("   oi   ") .. "]")`,
  "string.format": `escreva(texto.formate("%.2f", 3.14159))
escreva(texto.formate("%d pontos", 42))`,
  "string.byte": `escreva(texto.codigo("A"))`,
  "string.char": `escreva(texto.caractere(79, 105))`,
  "tostring": `local idade = 12
escreva("Tenho " .. para_texto(idade) .. " anos")`,
  "tonumber": `local resposta = "42"
escreva(para_numero(resposta) + 1)`,
  "typeof": `escreva(tipo_de(10), tipo_de("oi"), tipo_de({}))`,

  // ---------- listas ----------
  "table.create": `local zeros = lista.crie(5, 0)
escreva(lista.junte(zeros, ", "))`,
  "ipairs": `para i, nome em ipares({"Ana", "Beto", "Caio"}) faca
  escreva(i, nome)
fim`,
  "pairs": `local idades = {ana = 12, beto = 13}
para nome, idade em pares(idades) faca
  escreva(nome, idade)
fim`,
  "table.insert": `local frutas = {"maçã"}
lista.insira(frutas, "uva")
lista.insira(frutas, 1, "pera") -- na posição 1
escreva(lista.junte(frutas, ", "))`,
  "table.remove": `local fila = {"Ana", "Beto", "Caio"}
local primeiro = lista.remova(fila, 1)
escreva(primeiro, #fila)`,
  "table.sort": `local notas = {7, 10, 3, 8}
lista.ordene(notas)
escreva(lista.junte(notas, " "))`,
  "table.clear": `local pontos = {10, 20, 30}
lista.limpe(pontos)
escreva(#pontos)`,
  "table.size": `escreva(lista.tamanho({10, 20, 30}))`,
  "table.contains": `local cores = {"azul", "verde"}
escreva(lista.contem(cores, "verde"))`,
  "table.find": `escreva(lista.posicao_de({"a", "b", "c"}, "c"))`,
  "table.pick": `local premios = {"bola", "livro", "jogo"}
escreva("Você ganhou:", lista.sorteie(premios))`,
  "table.concat": `escreva(lista.junte({"a", "b", "c"}, "-"))`,
  "table.unpack": `local a, b = lista.desempacote({1, 2})
escreva(a + b)`,

  // ---------- tempo ----------
  "wait": `escreva("3")
espere(1)
escreva("2")
espere(1)
escreva("1")`,
  "time.timer": `tempo.zere_cronometro()
espere(2)
escreva(matematica.arredonde(tempo.cronometro()))`,
  "time.reset_timer": `quando tecla("espaco") faca
  escreva("Tempo:", tempo.cronometro())
  tempo.zere_cronometro()
fim`,
  "time.now": `espere(0.5)
escreva(tempo.agora())`,
  "time.date": `local hoje = tempo.data_atual()
escreva(hoje.dia .. "/" .. hoje.mes .. "/" .. hoje.ano)
escreva("Agora são", hoje.hora, "horas")`,
  "time.current": `se tempo.atual("hora") < 12 entao
  escreva("Bom dia!")
senao
  escreva("Boa tarde!")
fim`,
};
