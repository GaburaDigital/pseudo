---
titulo: Dibujar y hacer juegos
grupo: alunos
ordem: 8
resumo: La tortuga dibujante y la pantalla que se redibuja en cada cuadro.
---

El editor tiene una **Pantalla** de 480 × 360 puntos. Hay dos maneras de dibujar en ella.

## La tortuga

La **tortuga** es un lápiz que camina y gira. Empieza en el centro, mirando a la derecha. Es igual al `turtle` de Python.

```pseudo
color_lapiz("azul")
repetir 4 veces
  avanzar(100)
  derecha(90)
fin
```

Para un polígono de N lados, gira `360 / N` grados en cada lado:

```pseudo
local lados = 6
color_lapiz("naranja")
grosor_lapiz(3)
repetir lados veces
  avanzar(80)
  derecha(360 / lados)
fin
```

| Función | Qué hace |
| --- | --- |
| `avanzar(pasos)` / `retroceder(pasos)` | Camina hacia adelante o hacia atrás. |
| `derecha(grados)` / `izquierda(grados)` | Gira. |
| `levantar_lapiz()` / `bajar_lapiz()` | Deja de dibujar / vuelve a dibujar. |
| `color_lapiz(color)` | Cambia el color: `"rojo"`, `"azul"`, `"#ff8800"`... |
| `circulo(radio)` | Dibuja un círculo. |
| `velocidad(0)` | Dibuja al instante, sin animación. |

## Dibujos con repetición dentro de repetición

```pseudo
velocidad(0)
para i = 1, 12 hacer
  color_lapiz(si i % 2 == 0 entonces "morado" sino "verde")
  repetir 4 veces
    avanzar(90)
    derecha(90)
  fin
  derecha(30)
fin
```

## La pantalla de juego

Para juegos, PSEUDO usa el mismo modelo que **LÖVE**, un motor de juegos de verdad. Escribes tres funciones con nombres especiales:

- `cargar()` se ejecuta una vez, al principio;
- `actualizar(dt)` se ejecuta unas 60 veces por segundo, para mover las cosas (`dt` es el tiempo desde la última vez);
- `dibujar()` se ejecuta justo después, para dibujar todo de nuevo.

```pseudo
local x = 240
local y = 180

funcion actualizar(dt)
  si tecla_presionada("izquierda") entonces x -= 200 * dt fin
  si tecla_presionada("derecha") entonces x += 200 * dt fin
  si tecla_presionada("arriba") entonces y -= 200 * dt fin
  si tecla_presionada("abajo") entonces y += 200 * dt fin
fin

funcion dibujar()
  pantalla.color_fondo("negro")
  pantalla.color("amarillo")
  pantalla.circulo(x, y, 20)
  pantalla.color("blanco")
  pantalla.texto("Usa las flechas", 10, 20)
fin
```

En la pantalla de juego, (0, 0) es la **esquina de arriba a la izquierda** y la y crece **hacia abajo**. Haz clic en la Pantalla antes de usar las flechas.

## Sonido

```pseudo
sonido.instrumento("flauta")
para _, nota en ipares({"do", "re", "mi", "fa", "sol"}) hacer
  sonido.nota(nota, 0.3)
fin
sonido.efecto("moneda")
```

> [!dica]
> En el editor, el botón **Ejemplos** (*Exemplos*) tiene juegos completos para estudiar: la Serpiente, Pac-Man e Invasores del Espacio. Abre uno, ejecútalo y después cambia algo.

## Colisión

Para saber si el jugador tocó un obstáculo, usa `pantalla.colisiono` con los dos rectángulos (x, y, ancho y alto de cada uno). Para círculos, compara la `pantalla.distancia` entre los centros con la suma de los radios.

```pseudo
--!idioma es
local x = 20

funcion actualizar(dt)
  si tecla_presionada("derecha") entonces x += 150 * dt fin
fin

funcion dibujar()
  pantalla.limpiar()
  pantalla.color("azul")
  pantalla.rectangulo(x, 160, 40, 40)
  pantalla.color("rojo")
  pantalla.rectangulo(300, 140, 60, 80)
  si pantalla.colisiono(x, 160, 40, 40, 300, 140, 60, 80) entonces
    pantalla.texto("¡Chocó!", 190, 40, 32)
  fin
fin
```

Cada función tiene un ejemplo en la referencia: [Tortuga](ref-tartaruga), [Pantalla](ref-tela) y [Sonido](ref-som).
