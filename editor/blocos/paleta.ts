// Textos dos blocos das funções prontas (estilo Scratch) e valores de exemplo da paleta.
//
// Cada função tem um bloco próprio com uma frase ("escreva {1} no arquivo {0}"),
// onde {0}, {1}... são os encaixes, na ordem dos argumentos do código.
// Uma função pode ter frases diferentes para quantidades diferentes de argumentos
// (ex.: "velocidade {0}" muda a velocidade; "velocidade" lê a velocidade).

import type { Lang } from "../../src/lexicon.js";

export type Frase = Record<Lang, string>;
const F = (pt: string, en: string, es: string): Frase => ({ pt, en, es });

export const MODELOS: Record<string, Frase | Frase[]> = {
  // ---------- tartaruga ----------
  "turtle.forward": F("avance {0} passos", "forward {0} steps", "avanzar {0} pasos"),
  "turtle.back": F("recue {0} passos", "back {0} steps", "retroceder {0} pasos"),
  "turtle.right": F("gire {0} graus à direita", "turn right {0} degrees", "girar {0} grados a la derecha"),
  "turtle.left": F("gire {0} graus à esquerda", "turn left {0} degrees", "girar {0} grados a la izquierda"),
  "turtle.goto": F("vá para x: {0} y: {1}", "go to x: {0} y: {1}", "ir a x: {0} y: {1}"),
  "turtle.setx": F("mude x para {0}", "set x to {0}", "cambiar x a {0}"),
  "turtle.sety": F("mude y para {0}", "set y to {0}", "cambiar y a {0}"),
  "turtle.setheading": F("aponte para {0} graus", "point in direction {0}", "apuntar a {0} grados"),
  "turtle.home": F("volte à origem", "go home", "volver al origen"),
  "turtle.circle": [
    F("círculo de raio {0}", "circle radius {0}", "círculo de radio {0}"),
    F("arco de raio {0} e {1} graus", "arc radius {0} extent {1} degrees", "arco de radio {0} y {1} grados"),
  ],
  "turtle.dot": [
    F("ponto", "dot", "punto"),
    F("ponto de tamanho {0}", "dot size {0}", "punto de tamaño {0}"),
    F("ponto de tamanho {0} cor {1}", "dot size {0} color {1}", "punto de tamaño {0} color {1}"),
  ],
  "turtle.stamp": F("carimbe", "stamp", "sellar"),
  "turtle.speed": [
    F("velocidade", "speed", "velocidad"),
    F("mude a velocidade para {0}", "set speed to {0}", "cambiar la velocidad a {0}"),
  ],
  "turtle.pensize": [
    F("espessura da caneta", "pen size", "grosor del lápiz"),
    F("mude a espessura da caneta para {0}", "set pen size to {0}", "cambiar el grosor del lápiz a {0}"),
  ],
  "turtle.pencolor": F("mude a cor da caneta para {0}", "set pen color to {0}", "cambiar el color del lápiz a {0}"),
  "turtle.fillcolor": F("mude a cor de preenchimento para {0}", "set fill color to {0}", "cambiar el color de relleno a {0}"),
  "turtle.color": [
    F("mude as cores para {0}", "set colors to {0}", "cambiar los colores a {0}"),
    F("mude as cores: caneta {0} preenchimento {1}", "set colors: pen {0} fill {1}", "cambiar colores: lápiz {0} relleno {1}"),
  ],
  "turtle.begin_fill": F("comece a preencher", "begin fill", "comenzar relleno"),
  "turtle.end_fill": F("termine de preencher", "end fill", "terminar relleno"),
  "turtle.penup": F("levante a caneta", "pen up", "levantar lápiz"),
  "turtle.pendown": F("abaixe a caneta", "pen down", "bajar lápiz"),
  "turtle.isdown": F("caneta abaixada?", "pen down?", "¿lápiz abajo?"),
  "turtle.hideturtle": F("esconda a tartaruga", "hide turtle", "esconder tortuga"),
  "turtle.showturtle": F("mostre a tartaruga", "show turtle", "mostrar tortuga"),
  "turtle.isvisible": F("tartaruga visível?", "turtle visible?", "¿tortuga visible?"),
  "turtle.shape": [
    F("forma da tartaruga", "turtle shape", "forma de la tortuga"),
    F("mude a forma para {0}", "set shape to {0}", "cambiar la forma a {0}"),
  ],
  "turtle.write": [
    F("escreva na tela {0}", "write {0}", "escribir en pantalla {0}"),
    F("escreva na tela {0} tamanho {1}", "write {0} size {1}", "escribir en pantalla {0} tamaño {1}"),
    F("escreva na tela {0} tamanho {1} alinhado à {2}", "write {0} size {1} align {2}", "escribir en pantalla {0} tamaño {1} alineado a la {2}"),
  ],
  "turtle.xcor": F("posição x", "x position", "posición x"),
  "turtle.ycor": F("posição y", "y position", "posición y"),
  "turtle.heading": F("direção", "direction", "dirección"),
  "turtle.distance": F("distância até x: {0} y: {1}", "distance to x: {0} y: {1}", "distancia hasta x: {0} y: {1}"),
  "turtle.towards": F("direção para x: {0} y: {1}", "direction to x: {0} y: {1}", "dirección hacia x: {0} y: {1}"),
  "turtle.clear": F("limpe o desenho", "clear drawing", "limpiar dibujo"),
  "turtle.reset": F("reinicie a tartaruga", "reset turtle", "reiniciar tortuga"),
  "turtle.Turtle": F("nova tartaruga", "new turtle", "nueva tortuga"),
  "turtle.bgcolor": F("mude o fundo para {0}", "set background to {0}", "cambiar el fondo a {0}"),
  "turtle.key_down": F("tecla {0} pressionada?", "key {0} pressed?", "¿tecla {0} presionada?"),

  // ---------- tela (jogos) ----------
  "screen.clear": [
    F("limpe a tela", "clear screen", "limpiar pantalla"),
    F("pinte a tela toda de {0}", "fill screen with {0}", "pintar toda la pantalla de {0}"),
  ],
  "screen.background": F("mude o fundo da tela para {0}", "set screen background to {0}", "cambiar el fondo de la pantalla a {0}"),
  "screen.color": F("use a cor {0}", "use color {0}", "usar el color {0}"),
  "screen.line_width": F("mude a espessura da linha para {0}", "set line width to {0}", "cambiar el grosor de línea a {0}"),
  "screen.rectangle": [
    F("retângulo x: {0} y: {1} largura: {2} altura: {3}", "rectangle x: {0} y: {1} width: {2} height: {3}", "rectángulo x: {0} y: {1} ancho: {2} alto: {3}"),
    F("retângulo x: {0} y: {1} largura: {2} altura: {3} cheio: {4}", "rectangle x: {0} y: {1} width: {2} height: {3} filled: {4}", "rectángulo x: {0} y: {1} ancho: {2} alto: {3} relleno: {4}"),
  ],
  "screen.circle": [
    F("círculo x: {0} y: {1} raio: {2}", "circle x: {0} y: {1} radius: {2}", "círculo x: {0} y: {1} radio: {2}"),
    F("círculo x: {0} y: {1} raio: {2} cheio: {3}", "circle x: {0} y: {1} radius: {2} filled: {3}", "círculo x: {0} y: {1} radio: {2} relleno: {3}"),
  ],
  "screen.ellipse": [
    F("elipse x: {0} y: {1} raio x: {2} raio y: {3}", "ellipse x: {0} y: {1} radius x: {2} radius y: {3}", "elipse x: {0} y: {1} radio x: {2} radio y: {3}"),
    F("elipse x: {0} y: {1} raio x: {2} raio y: {3} cheia: {4}", "ellipse x: {0} y: {1} radius x: {2} radius y: {3} filled: {4}", "elipse x: {0} y: {1} radio x: {2} radio y: {3} rellena: {4}"),
  ],
  "screen.arc": [
    F("arco x: {0} y: {1} raio: {2} de {3} até {4} graus", "arc x: {0} y: {1} radius: {2} from {3} to {4} degrees", "arco x: {0} y: {1} radio: {2} de {3} a {4} grados"),
    F("arco x: {0} y: {1} raio: {2} de {3} até {4} graus cheio: {5}", "arc x: {0} y: {1} radius: {2} from {3} to {4} degrees filled: {5}", "arco x: {0} y: {1} radio: {2} de {3} a {4} grados relleno: {5}"),
  ],
  "screen.triangle": [
    F("triângulo ({0}, {1}) ({2}, {3}) ({4}, {5})", "triangle ({0}, {1}) ({2}, {3}) ({4}, {5})", "triángulo ({0}, {1}) ({2}, {3}) ({4}, {5})"),
    F("triângulo ({0}, {1}) ({2}, {3}) ({4}, {5}) cheio: {6}", "triangle ({0}, {1}) ({2}, {3}) ({4}, {5}) filled: {6}", "triángulo ({0}, {1}) ({2}, {3}) ({4}, {5}) relleno: {6}"),
  ],
  "screen.polygon": [
    F("polígono com os pontos {0}", "polygon with points {0}", "polígono con los puntos {0}"),
    F("polígono com os pontos {0} cheio: {1}", "polygon with points {0} filled: {1}", "polígono con los puntos {0} relleno: {1}"),
  ],
  "screen.line": F("linha de x: {0} y: {1} até x: {2} y: {3}", "line from x: {0} y: {1} to x: {2} y: {3}", "línea de x: {0} y: {1} a x: {2} y: {3}"),
  "screen.point": F("ponto x: {0} y: {1}", "point x: {0} y: {1}", "punto x: {0} y: {1}"),
  "screen.text": [
    F("texto {0} em x: {1} y: {2}", "text {0} at x: {1} y: {2}", "texto {0} en x: {1} y: {2}"),
    F("texto {0} em x: {1} y: {2} tamanho {3}", "text {0} at x: {1} y: {2} size {3}", "texto {0} en x: {1} y: {2} tamaño {3}"),
  ],
  "screen.text_width": [
    F("largura do texto {0}", "width of text {0}", "ancho del texto {0}"),
    F("largura do texto {0} tamanho {1}", "width of text {0} size {1}", "ancho del texto {0} tamaño {1}"),
  ],
  "screen.pixels": [
    F("desenho de pixels {0} em x: {1} y: {2}", "pixel art {0} at x: {1} y: {2}", "dibujo de píxeles {0} en x: {1} y: {2}"),
    F("desenho de pixels {0} em x: {1} y: {2} tamanho {3}", "pixel art {0} at x: {1} y: {2} size {3}", "dibujo de píxeles {0} en x: {1} y: {2} tamaño {3}"),
    F("desenho de pixels {0} em x: {1} y: {2} tamanho {3} cores {4}", "pixel art {0} at x: {1} y: {2} size {3} colors {4}", "dibujo de píxeles {0} en x: {1} y: {2} tamaño {3} colores {4}"),
  ],
  "screen.push": F("guarde a posição do desenho", "save drawing position", "guardar la posición del dibujo"),
  "screen.pop": F("volte à posição guardada", "restore drawing position", "volver a la posición guardada"),
  "screen.translate": F("mova o desenho x: {0} y: {1}", "move drawing x: {0} y: {1}", "mover el dibujo x: {0} y: {1}"),
  "screen.rotate": F("gire o desenho {0} graus", "rotate drawing {0} degrees", "girar el dibujo {0} grados"),
  "screen.scale": [
    F("aumente o desenho {0} vezes", "scale drawing by {0}", "escalar el dibujo {0} veces"),
    F("aumente o desenho x: {0} y: {1} vezes", "scale drawing x: {0} y: {1}", "escalar el dibujo x: {0} y: {1} veces"),
  ],
  "screen.mouse_x": F("mouse x", "mouse x", "ratón x"),
  "screen.mouse_y": F("mouse y", "mouse y", "ratón y"),
  "screen.mouse_down": F("mouse apertado?", "mouse down?", "¿ratón presionado?"),
  "screen.collide": F(
    "retângulo x: {0} y: {1} largura: {2} altura: {3}\ntoca o retângulo x: {4} y: {5} largura: {6} altura: {7}?",
    "rectangle x: {0} y: {1} width: {2} height: {3}\ntouches rectangle x: {4} y: {5} width: {6} height: {7}?",
    "¿rectángulo x: {0} y: {1} ancho: {2} alto: {3}\ntoca el rectángulo x: {4} y: {5} ancho: {6} alto: {7}?"),
  "screen.distance": F("distância de x: {0} y: {1} até x: {2} y: {3}", "distance from x: {0} y: {1} to x: {2} y: {3}", "distancia de x: {0} y: {1} a x: {2} y: {3}"),

  // ---------- som ----------
  "sound.note": [
    F("toque a nota {0}", "play note {0}", "tocar la nota {0}"),
    F("toque a nota {0} por {1} seg", "play note {0} for {1} secs", "tocar la nota {0} por {1} seg"),
  ],
  "sound.rest": [
    F("pausa", "rest", "silencio"),
    F("pausa de {0} seg", "rest for {0} secs", "silencio de {0} seg"),
  ],
  "sound.frequency": [
    F("toque a frequência {0} Hz", "play frequency {0} Hz", "tocar la frecuencia {0} Hz"),
    F("toque a frequência {0} Hz por {1} seg", "play frequency {0} Hz for {1} secs", "tocar la frecuencia {0} Hz por {1} seg"),
  ],
  "sound.instrument": F("use o instrumento {0}", "set instrument to {0}", "usar el instrumento {0}"),
  "sound.effect": F("toque o efeito {0}", "play effect {0}", "tocar el efecto {0}"),
  "sound.volume": F("mude o volume para {0} %", "set volume to {0} %", "cambiar el volumen a {0} %"),
  "sound.say": F("fale {0}", "say {0}", "decir {0}"),
  "sound.stop": F("pare todos os sons", "stop all sounds", "detener todos los sonidos"),

  // ---------- arquivos ----------
  "file.write": F("escreva {1} no arquivo {0}", "write {1} to file {0}", "escribir {1} en el archivo {0}"),
  "file.append": F("acrescente {1} ao arquivo {0}", "append {1} to file {0}", "agregar {1} al archivo {0}"),
  "file.read": F("conteúdo do arquivo {0}", "contents of file {0}", "contenido del archivo {0}"),
  "file.lines": F("linhas do arquivo {0}", "lines of file {0}", "líneas del archivo {0}"),
  "file.exists": F("arquivo {0} existe?", "file {0} exists?", "¿existe el archivo {0}?"),
  "file.delete": F("apague o arquivo {0}", "delete file {0}", "borrar el archivo {0}"),
  "file.list": F("lista de arquivos", "list of files", "lista de archivos"),

  // ---------- tempo ----------
  "time.now": F("segundos desde o início", "seconds since start", "segundos desde el inicio"),
  "time.date": F("data atual", "current date", "fecha actual"),

  // ---------- controle ----------
  "create_clone": [F("crie um clone", "create a clone", "crear un clon"), F("crie clone de {0}", "create clone of {0}", "crear clon de {0}")],
  "error": F("pare com o erro {0}", "stop with error {0}", "parar con el error {0}"),
  "assert": [
    F("confira se {0}", "check that {0}", "comprobar que {0}"),
    F("confira se {0} senão erro {1}", "check that {0} else error {1}", "comprobar que {0} si no error {1}"),
  ],

  // ---------- texto ----------
  "string.len": F("tamanho de {0}", "length of {0}", "longitud de {0}"),
  "string.upper": F("{0} em maiúsculas", "{0} in uppercase", "{0} en mayúsculas"),
  "string.lower": F("{0} em minúsculas", "{0} in lowercase", "{0} en minúsculas"),
  "string.sub": [
    F("parte de {0} a partir de {1}", "part of {0} from {1}", "parte de {0} desde {1}"),
    F("parte de {0} de {1} até {2}", "part of {0} from {1} to {2}", "parte de {0} de {1} a {2}"),
  ],
  "string.find": F("posição de {1} em {0}", "position of {1} in {0}", "posición de {1} en {0}"),
  "string.replace": F("troque {1} por {2} em {0}", "replace {1} with {2} in {0}", "reemplazar {1} por {2} en {0}"),
  "string.split": F("divida {0} em cada {1}", "split {0} at each {1}", "dividir {0} en cada {1}"),
  "string.rep": F("repita {0} {1} vezes", "repeat {0} {1} times", "repetir {0} {1} veces"),
  "string.reverse": F("{0} ao contrário", "{0} reversed", "{0} al revés"),
  "string.contains": F("{0} contém {1}?", "{0} contains {1}?", "¿{0} contiene {1}?"),
  "string.trim": F("{0} sem espaços nas pontas", "{0} without spaces at the ends", "{0} sin espacios en los extremos"),
  "string.starts_with": F("{0} começa com {1}?", "{0} starts with {1}?", "¿{0} empieza con {1}?"),
  "string.ends_with": F("{0} termina com {1}?", "{0} ends with {1}?", "¿{0} termina con {1}?"),
  "string.format": F("formate {1} como {0}", "format {1} as {0}", "formatear {1} como {0}"),
  "string.byte": [
    F("código de {0}", "code of {0}", "código de {0}"),
    F("código da letra {1} de {0}", "code of letter {1} of {0}", "código de la letra {1} de {0}"),
  ],
  "string.char": F("letra do código {0}", "character of code {0}", "carácter del código {0}"),
  "tostring": F("{0} como texto", "{0} as text", "{0} como texto"),
  "tonumber": F("{0} como número", "{0} as number", "{0} como número"),
  "typeof": F("tipo de {0}", "type of {0}", "tipo de {0}"),

  // ---------- matemática ----------
  "math.min": F("menor entre {0} e {1}", "smaller of {0} and {1}", "menor entre {0} y {1}"),
  "math.max": F("maior entre {0} e {1}", "larger of {0} and {1}", "mayor entre {0} y {1}"),
  "math.clamp": F("{0} limitado entre {1} e {2}", "{0} limited between {1} and {2}", "{0} limitado entre {1} y {2}"),
  "math.atan2": F("ângulo do ponto y: {0} x: {1}", "angle of point y: {0} x: {1}", "ángulo del punto y: {0} x: {1}"),

  // ---------- listas ----------
  "table.insert": [
    F("insira {1} em {0}", "insert {1} into {0}", "insertar {1} en {0}"),
    F("insira {2} na posição {1} de {0}", "insert {2} at position {1} of {0}", "insertar {2} en la posición {1} de {0}"),
  ],
  "table.remove": [
    F("remova o último item de {0}", "remove last item of {0}", "quitar el último elemento de {0}"),
    F("remova o item {1} de {0}", "remove item {1} of {0}", "quitar el elemento {1} de {0}"),
  ],
  "table.sort": F("ordene {0}", "sort {0}", "ordenar {0}"),
  "table.concat": [
    F("junte os itens de {0}", "join items of {0}", "unir los elementos de {0}"),
    F("junte os itens de {0} com {1}", "join items of {0} with {1}", "unir los elementos de {0} con {1}"),
  ],
  "table.find": F("posição de {1} na lista {0}", "position of {1} in list {0}", "posición de {1} en la lista {0}"),
  "table.clear": F("esvazie a lista {0}", "clear list {0}", "vaciar la lista {0}"),
  "table.size": F("tamanho da lista {0}", "length of list {0}", "longitud de la lista {0}"),
  "table.create": F("lista com {0} itens iguais a {1}", "list of {0} items equal to {1}", "lista de {0} elementos iguales a {1}"),
};

/** Funções de matemática de um número: ficam num bloco só com menu, "[arredonde ▾] de ( )". */
export const MATEMATICA_MENU = ["math.round", "math.floor", "math.ceil", "math.abs", "math.sqrt", "math.sin", "math.cos", "math.tan", "math.rad", "math.deg", "math.sign", "math.log"];
export const DE: Frase = F("de", "of", "de");

/** Texto do bloco com n encaixes (ou o primeiro, se n não for dado). */
export function fraseDe(id: string, lang: Lang, n?: number): string | undefined {
  const m = MODELOS[id];
  if (!m) return undefined;
  const lista = Array.isArray(m) ? m : [m];
  if (n === undefined) return lista[0][lang];
  return lista.find((f) => encaixes(f[lang]) === n)?.[lang];
}
export const encaixes = (frase: string) => new Set(frase.match(/\{\d\}/g) ?? []).size;

// ------------------------------------------------------------
// Valores de exemplo dos encaixes, na paleta
// ------------------------------------------------------------
/** Variável (bloco laranja) como valor de exemplo: uma lista, um desenho... */
export interface Var { v: Frase }
/** Condição (encaixe hexagonal, sem valor por baixo). */
export const COND = null;
export type Arg = number | string | Frase | Var | null;

const V = (pt: string, en: string, es: string): Var => ({ v: F(pt, en, es) });
const COR = (pt: string, en: string, es: string) => F(pt, en, es);
const LISTA = V("numeros", "numbers", "numeros");
const ARQ = F("notas.txt", "notes.txt", "notas.txt");

export const ARGS: Record<string, Arg[]> = {
  print: [F("Olá!", "Hello!", "¡Hola!")],
  ask: [F("Qual é o seu nome?", "What is your name?", "¿Cómo te llamas?")],
  wait: [1],
  create_clone: [],
  broadcast: [F("mensagem1", "message1", "mensaje1")],
  broadcast_and_wait: [F("mensagem1", "message1", "mensaje1")],
  error: [F("Algo deu errado", "Something went wrong", "Algo salió mal")],
  assert: [COND, F("Algo deu errado", "Something went wrong", "Algo salió mal")],
  "turtle.forward": [100], "turtle.back": [100], "turtle.right": [90], "turtle.left": [90],
  "turtle.goto": [0, 0], "turtle.setx": [0], "turtle.sety": [0], "turtle.setheading": [90],
  "turtle.circle": [50], "turtle.dot": [10], "turtle.speed": [5], "turtle.pensize": [3],
  "turtle.pencolor": [COR("azul", "blue", "azul")], "turtle.fillcolor": [COR("amarelo", "yellow", "amarillo")],
  "turtle.color": [COR("vermelho", "red", "rojo"), COR("amarelo", "yellow", "amarillo")],
  "turtle.shape": [F("tartaruga", "turtle", "tortuga")],
  "turtle.write": [F("Olá!", "Hello!", "¡Hola!")],
  "turtle.distance": [0, 0], "turtle.towards": [0, 0],
  "turtle.bgcolor": [COR("preto", "black", "negro")],
  "turtle.key_down": [F("espaco", "space", "espacio")],
  "screen.background": [COR("preto", "black", "negro")],
  "screen.color": [COR("amarelo", "yellow", "amarillo")],
  "screen.line_width": [3],
  "screen.rectangle": [20, 20, 100, 50],
  "screen.circle": [240, 180, 30],
  "screen.ellipse": [240, 180, 60, 30],
  "screen.arc": [240, 180, 50, 0, 180],
  "screen.triangle": [240, 100, 180, 220, 300, 220],
  "screen.polygon": [V("pontos", "points", "puntos")],
  "screen.line": [0, 0, 480, 360],
  "screen.point": [240, 180],
  "screen.text": [F("Pontos: 0", "Score: 0", "Puntos: 0"), 10, 10],
  "screen.text_width": [F("Olá!", "Hello!", "¡Hola!")],
  "screen.pixels": [V("desenho", "drawing", "dibujo"), 100, 100, 8],
  "screen.translate": [240, 180], "screen.rotate": [45], "screen.scale": [2],
  "screen.collide": [10, 10, 40, 40, 30, 30, 40, 40],
  "screen.distance": [0, 0, 30, 40],
  "sound.note": [F("do", "C", "do"), 0.5],
  "sound.rest": [0.5],
  "sound.frequency": [440, 0.5],
  "sound.instrument": [F("piano", "piano", "piano")],
  "sound.effect": [F("moeda", "coin", "moneda")],
  "sound.volume": [80],
  "sound.say": [F("Olá!", "Hello!", "¡Hola!")],
  "file.write": [ARQ, F("Olá!", "Hello!", "¡Hola!")],
  "file.append": [ARQ, F("mais uma linha\n", "one more line\n", "una línea más\n")],
  "file.read": [ARQ], "file.lines": [ARQ], "file.exists": [ARQ], "file.delete": [ARQ],
  "string.len": ["PSEUDO"], "string.upper": [F("olá", "hello", "hola")], "string.lower": ["PSEUDO"],
  "string.sub": ["PSEUDO", 1, 3], "string.find": ["PSEUDO", "U"],
  "string.replace": ["banana", "a", "o"], "string.split": [F("a,b,c", "a,b,c", "a,b,c"), ","],
  "string.rep": ["ha", 3], "string.reverse": [F("roma", "stressed", "roma")],
  "string.contains": ["PSEUDO", "EU"], "string.letter": ["PSEUDO", 1], "string.trim": ["  PSEUDO  "],
  "string.starts_with": ["PSEUDO", "PS"], "string.ends_with": ["PSEUDO", "DO"],
  "string.format": ["%.2f", 3.14159], "string.byte": ["A"], "string.char": [65],
  tostring: [10], tonumber: ["42"], typeof: [10],
  "math.random": [1, 10], "math.round": [3.7], "math.min": [3, 8], "math.max": [3, 8],
  "math.clamp": [15, 0, 10], "math.atan2": [1, 1],
  "table.insert": [LISTA, 40], "table.remove": [LISTA], "table.sort": [LISTA],
  "table.concat": [LISTA, ", "], "table.contains": [LISTA, 20], "table.find": [LISTA, 20],
  "table.clear": [LISTA], "table.size": [LISTA], "table.create": [5, 0], "table.pick": [LISTA],
};

/** Que campo fica por baixo do encaixe i (para o código convertido em blocos). */
export function tipoArg(id: string, i: number): "num" | "txt" | "cond" | false | undefined {
  const a = ARGS[id]?.[i];
  if (a === undefined) return undefined;
  if (a === null) return "cond";
  if (typeof a === "number") return "num";
  if (typeof a === "string" || "pt" in (a as any)) return "txt";
  return false;
}
