---
titulo: Cuando hay un error
grupo: alunos
ordem: 9
resumo: Cómo leer los mensajes de error y corregir el programa.
---

Todo el que programa se equivoca, todos los días. Lo que cambia con la experiencia es la rapidez para **encontrar y corregir**. PSEUDO ayuda con mensajes que explican el problema.

## Las partes de un mensaje

Cuando algo sale mal, aparece un cuadro con:

1. **Un chiste corto**, para recordar que equivocarse es normal.
2. **Qué pasó**: en qué línea y qué esperaba encontrar PSEUDO.
3. **Por qué es un error**: la regla que se rompió.
4. **Cómo corregirlo**: qué hacer.
5. **Un consejo** para no volver a equivocarse.
6. **El error equivalente en Luau**, en inglés, para quien quiera conocer el mundo profesional.

La parte con el problema queda subrayada en el código. Muchas veces aparece también un botón de **corrección con un toque** (por ejemplo, cambiar `función` por `funcion`).

## Errores comunes

| El mensaje habla de | Causa probable | Cómo resolverlo |
| --- | --- | --- |
| falta `fin` | Abriste `si`, `para`, `repetir` o `funcion` y no lo cerraste. | Cada bloque necesita su `fin`. La sangría ayuda a ver cuál quedó abierto. |
| un nombre que no existe | Usaste una variable antes de crearla o la escribiste distinta. | Créala con `local` antes; revisa mayúsculas y minúsculas. |
| tipos mezclados | Cuenta entre texto y número, como `"5" + 3`. | Convierte con `a_numero` o `a_texto`. |
| tilde o ñ en el código | `función`, `posición` fuera de las comillas. | Escribe sin tilde. Dentro de las comillas sí se puede. |
| `y` / `o` como operador | Escribiste `si a y b`. | En español se escribe `y&` y `o\|`. |
| `!=` | Usaste el "distinto" de otros lenguajes. | En PSEUDO es `~=`. |
| bucle demasiado largo | Una repetición sin fin y sin `esperar`. | Revisa la condición de salida o pon un `esperar`. |

## Cómo cazar un error

1. **Lee el mensaje completo** y ve a la línea indicada (el error suele estar en ella o justo antes).
2. **Di el programa en voz alta**, una línea por vez, como si fueras la computadora.
3. **Pon `escribir`** en algunos lugares del programa para ver el valor de las variables.
4. **Cambia una cosa por vez** y vuelve a ejecutar.

```pseudo
local total = 0
para i = 1, 3 hacer
  total += i * 10
  escribir("vuelta " .. i .. ", total = " .. total)
fin
```

## Límites de seguridad

Para que el dispositivo no se congele, el editor tiene tres modos de límite (en el botón de configuración):

| Modo | Vueltas sin `esperar` | Para quién |
| --- | --- | --- |
| Clase (*Aula*) | 100 mil | grupos principiantes: el error aparece rápido |
| Normal (*Padrão*) | 1 millón | el uso normal |
| Libre (*Livre*) | sin límite (solo el botón Detener) | programas pesados |

> [!professor]
> Convierte el error en una clase: muestra un programa con un error a propósito y pide al grupo que lea el mensaje y proponga la corrección antes de ejecutar de nuevo.
