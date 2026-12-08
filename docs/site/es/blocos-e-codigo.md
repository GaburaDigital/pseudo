---
titulo: Bloques y código
grupo: comecar
ordem: 3
resumo: El mismo programa se puede armar con piezas o escribir como texto.
---

En PSEUDO, **los bloques y el código son dos formas de ver el mismo programa**. Lo que armas con piezas aparece en texto, y lo que escribes se convierte en piezas. No se pierde nada en el camino, ni siquiera los comentarios (se vuelven bloques grises).

## Cambiar entre Texto y Bloques

En el editor, arriba del código, está el interruptor **Texto | Bloques** (*Texto | Blocos*). Arma un programa con bloques, toca **Texto** y mira el código que genera. Después cambia un número en el texto y vuelve a **Bloques**.

```pseudo
local pasos = 0
repetir 4 veces
  pasos += 10
  escribir("Caminé " .. pasos .. " pasos")
fin
```

Toca **Ver en bloques** en este ejemplo para comparar.

## Números y textos dentro de los bloques

Los espacios blancos de los bloques (donde va un número o un texto) funcionan como en Scratch:

- Toca el espacio para escribir otro valor.
- Suelta una variable u otro bloque redondo **encima** del espacio: el valor queda guardado debajo, sin salir del bloque.
- Quita el bloque de encima y el valor anterior vuelve. El espacio nunca queda vacío.

```pseudo
local radio = 5
escribir(radio * 2)
```

En **Ver en bloques**, el `2` es un espacio blanco y `radio` es un bloque suelto encima de otro espacio.

## Los colores de los bloques

Los colores siguen los de Scratch 3, para que quien ya lo conoce se sienta en casa:

| Color | Categoría | Ejemplos |
| --- | --- | --- |
| Amarillo | Eventos | `cuando inicio hacer`, `cuando tecla(...)` |
| Naranja claro | Control | `repetir`, `si`, `esperar` |
| Verde | Operadores | secciones Cuentas, Comparaciones, Lógica, Texto y Matemáticas |
| Naranja | Variables | crear y cambiar variables |
| Naranja rojizo | Listas y tablas | crear listas, poner y quitar elementos |
| Rosa | Funciones | crear y llamar funciones |
| Morado | Entrada y salida | `escribir`, `preguntar` y la sección Archivos |
| Celeste | Sensores y tiempo | tecla presionada, ratón, cronómetro, fecha y hora |
| Verde agua, azul y lila | Tortuga, Pantalla y Sonido | dibujar, animar, tocar notas |

## Bloques de comando y bloques redondos

- **Bloques de comando** (con encaje arriba y abajo) hacen algo: `avanzar ( ) pasos`, `escribir ( ) en el archivo ( )`.
- **Bloques redondos** (reporteros) devuelven un valor y van dentro de otros bloques: `posición x`, `contenido del archivo ( )`.
- **Bloques hexagonales** devuelven `verdadero` o `falso` y van en `si` y `mientras`: `¿existe el archivo ( )?`.

Algunas funciones tienen las dos formas. `velocidad(5)` cambia la velocidad (comando, es lo que aparece en la caja de bloques) y `velocidad()` lee la velocidad (redondo). Al convertir el texto a bloques, PSEUDO elige el bloque correcto para cada uso.

Cada función tiene un ejemplo en la referencia: [Tortuga](ref-tartaruga), [Pantalla](ref-tela), [Sonido](ref-som), [Archivos](ref-arquivos), [Matemáticas](ref-matematica), [Texto](ref-texto), [Listas](ref-listas) y [Tiempo y fecha](ref-tempo).

## Cuándo usar cada uno

- **Los bloques** son ideales para empezar: no puedes olvidar un `fin` ni escribir mal una palabra.
- **El código** es más rápido para programas grandes y es lo que se usa en el mundo profesional.
- El camino recomendado es: arma con bloques, **lee el texto que aparece** y, poco a poco, empieza a escribir directamente.

> [!professor]
> Los [PSEUDO games](jogos-fase-a-fase) siguen este camino solos: las primeras fases son con bloques, después bloques con el código al lado, después completar huecos en el código y, al final, código puro.
