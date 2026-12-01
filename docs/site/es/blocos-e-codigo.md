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

## Los colores de los bloques

Los colores siguen los de Scratch 3, para que quien ya lo conoce se sienta en casa:

| Color | Categoría | Ejemplos |
| --- | --- | --- |
| Amarillo | Eventos | `cuando inicio hacer`, `cuando tecla(...)` |
| Naranja claro | Control | `repetir`, `si`, `esperar` |
| Verde | Operadores, Matemáticas y Texto | cuentas, comparaciones, `y&`, `o\|`, unir textos |
| Naranja | Variables | crear y cambiar variables |
| Naranja rojizo | Listas y tablas | crear listas, poner y quitar elementos |
| Rosa | Funciones | crear y llamar funciones |
| Morado | Entrada y salida | `escribir`, `preguntar` |
| Celeste | Sensores y tiempo | cronómetro, tecla presionada |
| Verde agua, azul y lila | Tortuga, Pantalla y Sonido | dibujar, animar, tocar notas |

## Cuándo usar cada uno

- **Los bloques** son ideales para empezar: no puedes olvidar un `fin` ni escribir mal una palabra.
- **El código** es más rápido para programas grandes y es lo que se usa en el mundo profesional.
- El camino recomendado es: arma con bloques, **lee el texto que aparece** y, poco a poco, empieza a escribir directamente.

> [!professor]
> Los [PSEUDO games](jogos-fase-a-fase) siguen este camino solos: las primeras fases son con bloques, después bloques con el código al lado, después completar huecos en el código y, al final, código puro.
