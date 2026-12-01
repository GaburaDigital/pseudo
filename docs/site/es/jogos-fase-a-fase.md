---
titulo: Los 6 juegos, fase por fase
grupo: professores
ordem: 2
resumo: Qué enseña cada juego, sus 8 fases y cómo funcionan las estrellas.
---

Los **PSEUDO games** son seis juegos de ocho fases cada uno. Llevan al estudiante de los bloques al código, siempre con un personaje del Gaburaverso pidiendo ayuda. Por ahora los juegos están en portugués; los nombres originales van entre paréntesis.

## Los modos de las fases

| Modo | Cómo es |
| --- | --- |
| Libre | El estudiante elige entre bloques y código. |
| Bloques | Solo bloques, con la caja de bloques de esa fase. |
| Bloques con código | Bloques, con el código apareciendo al lado mientras arma. |
| Huecos | El código está casi listo; el estudiante cambia cada `___` por la parte correcta. |
| Código | Solo texto. Los bloques de la fase aparecen como atajos de palabras. |

## Las estrellas

Cada fase vale hasta **3 estrellas**:

1. una por **completar** la fase;
2. una por usar **como máximo** la cantidad de bloques (u órdenes) pedida;
3. una por completarla **sin pistas**.

Se guarda la mejor marca de cada fase. Las estrellas muestran caminos, no son una nota: un estudiante con 1 estrella en todas las fases llegó al final de todo.

## Laberinto de Fred (*Labirinto do Fred*): secuencia, repetición y decisión

El hámster Fred tiene que llegar a la semilla de girasol.

| Fase | Desafío |
| --- | --- |
| 1 | Recta de 2 casillas |
| 2 | Recta y una curva |
| 3 | Escalera en zigzag |
| 4 | Pasillo largo (como máximo 2 bloques: pide repetición) |
| 5 | Alrededor de la caja (como máximo 4 bloques) |
| 6 | Camino en espiral (`repetir hasta` y `si`) |
| 7 | Bifurcaciones, sin entrar en los callejones |
| 8 | Laberinto que cambia cada vez: un programa que siempre llega |

## Nave de MetalgabuTRON (*Nave do MetalgabuTRON*): coordenadas y variables

La nave se mueve en un plano con x e y.

| Fase | Desafío |
| --- | --- |
| 1 | Primera coordenada: ir a (3, 2) |
| 2 | Cuadrantes: dos piezas |
| 3 | Paso a paso, sin chocar con los asteroides |
| 4 | De vuelta al hangar, que cambia de lugar |
| 5 | Piezas en fila (como máximo 5 bloques) |
| 6 | Asteroide sorpresa, distinto cada vez |
| 7 | Tanque pequeño: cargar combustible solo cuando está bajo |
| 8 | Campo de asteroides que cambia cada vez |

## Ovillo de Gojo (*Novelo do Gojo*): repetición y ángulos

El gato Gojo dibuja con el hilo del ovillo, como la tortuga.

| Fase | Desafío |
| --- | --- |
| 1 | Línea y curva |
| 2 | Cuadrado (como máximo 3 bloques) |
| 3 | Hexágono con `repetir` |
| 4 | Escalera (como máximo 5 bloques) |
| 5 | Línea punteada |
| 6 | Estrella de 5 puntas sin levantar el lápiz |
| 7 | Flor de 8 cuadrados girados (repetición dentro de repetición) |
| 8 | Dibujo libre con un `repetir` dentro de otro |

## Abeja del para (*Abelha do para*): el bucle `para`, contadores y listas

La abeja Zuzu recoge néctar de flores numeradas.

| Fase | Desafío |
| --- | --- |
| 1 | Tres flores |
| 2 | Jardín largo: 8 flores con como máximo 3 bloques |
| 3 | Cada flor tiene `i` gotas |
| 4 | Solo las flores pares |
| 5 | Cuenta regresiva, de la 5 a la 1 |
| 6 | Cantero: 3 filas y 4 columnas (bucle dentro de bucle) |
| 7 | La lista del jardinero: seguir una lista |
| 8 | Total de la colmena: medir y sumar |

## Banda de Papi (*Banda do Papi*): funciones

Papi, el perro cíborg, toca canciones conocidas. Las notas aparecen como colores y números.

| Fase | Modo | Desafío |
| --- | --- | --- |
| 1 | Bloques | Estrellita (comienzo) |
| 2 | Bloques | El estribillo de Frère Jacques se vuelve función |
| 3 | Bloques | El ritmo de Papi en la batería |
| 4 | Bloques con código | Función con parámetro: cada nota dos veces |
| 5 | Bloques con código | Función con dos parámetros |
| 6 | Huecos | Oda a la Alegría: completar las notas |
| 7 | Código | Función que devuelve un valor (`retornar`) |
| 8 | Código | El show: una función por tecla, del 1 al 4 |

## Arena de los robots (*Arena dos robôs*): todo junto

El estudiante programa un robot que escanea, apunta, camina y dispara. Los ángulos siguen las matemáticas: 0° es a la derecha y 90° es hacia arriba (hay una tarjeta de direcciones en la esquina de la arena).

| Fase | Modo | Desafío |
| --- | --- | --- |
| 1 | Bloques | Blanco quieto |
| 2 | Bloques | Blanco escondido: usar el radar |
| 3 | Bloques con código | Blanco que se mueve |
| 4 | Bloques con código | Patrulla por las esquinas con `x()` e `y()` |
| 5 | Huecos | Esquivar |
| 6 | Código | Batería y cajas |
| 7 | Código | Dos rivales a la vez |
| 8 | Código | Jefe: MetalgabuTRON Mk II |

Después de la fase 8, el **Duelo** enfrenta dos robots programados por estudiantes: cada uno guarda su robot en un archivo y abre el del compañero.

> [!dica]
> Al completar los seis juegos aparece una escena final con créditos animados. El botón **Ver créditos** del Progreso la muestra en cualquier momento.
