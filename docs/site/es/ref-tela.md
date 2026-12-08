---
titulo: Pantalla (juegos)
grupo: referencia
ordem: 2.2
resumo: Dibujar formas, leer el teclado y el ratón, colisión y distancia.
---

La Pantalla tiene 480 × 360 puntos. El (0, 0) es la **esquina de arriba a la izquierda** y la y crece **hacia abajo**. En bloques, está en la categoría **Pantalla** (azul).

## El juego: cargar, actualizar y dibujar

Un juego usa tres funciones con nombres especiales, como en el motor LÖVE. En bloques, están en la sección **Juego** de la categoría Pantalla:

- `cargar()` se ejecuta una vez, al principio;
- `actualizar(dt)` se ejecuta unas 60 veces por segundo, para mover las cosas (`dt` es el tiempo desde la última vez, en segundos);
- `dibujar()` se ejecuta justo después, para dibujar todo de nuevo.

También existen `al_presionar_tecla(tecla)` y `al_hacer_clic(x, y)`, que se ejecutan cuando se presiona una tecla o se hace clic en la pantalla.

```pseudo
--!idioma es
local x = 0

funcion cargar()
  pantalla.color_fondo("negro")
fin

funcion actualizar(dt)
  x += 120 * dt
  si x > pantalla.ancho entonces x = 0 fin
fin

funcion dibujar()
  pantalla.color("amarillo")
  pantalla.circulo(x, 180, 20)
fin

funcion al_presionar_tecla(tecla)
  si tecla == "espacio" entonces x = 0 fin
fin
```

Cada función tiene un ejemplo corto. Toca **Ver en bloques** para ver el mismo programa en bloques, o **Abrir en el editor** para ejecutarlo y cambiarlo. Las pestañas PT, EN y ES muestran el ejemplo en los tres idiomas.

::: exemplos screen
