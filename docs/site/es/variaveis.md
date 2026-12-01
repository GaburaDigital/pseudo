---
titulo: Variables
grupo: alunos
ordem: 1
resumo: Cajitas con nombre para guardar valores y usarlos después.
---

Una **variable** es como una cajita con una etiqueta. Guardas un valor adentro y, después, usas la etiqueta para recuperar el valor.

## Crear una variable

Usa `local`, el nombre de la cajita, `=` y el valor:

```pseudo
local nombre = "Fred"
local edad = 2
local tiene_hambre = verdadero
escribir(nombre, edad, tiene_hambre)
```

El `=` aquí no es el "igual" de las matemáticas: significa **guarda**. Lee `local edad = 2` como "crea la cajita `edad` y guarda 2 en ella".

## Los tipos de valor

| Tipo | Ejemplos | Para qué |
| --- | --- | --- |
| número | `7`, `3.5`, `-10` | cuentas, posiciones, puntos |
| texto | `"Hola"`, `"42"` | nombres, mensajes (siempre entre comillas) |
| booleano | `verdadero`, `falso` | respuestas de sí o no |
| nulo | `nulo` | "aquí no hay nada" |

Fíjate: `42` es un número, pero `"42"` es un texto. Con el primero puedes hacer cuentas; con el segundo, no.

## Cambiar el valor

Una vez creada, la cajita puede recibir otro valor (sin `local` otra vez):

```pseudo
local puntos = 0
puntos = 10
puntos = puntos + 5
puntos += 5
escribir("Puntos: " .. puntos)
```

`puntos += 5` es un atajo para `puntos = puntos + 5`. También existen `-=`, `*=` y `/=`.

## Reglas para los nombres

- Empieza con una letra; después puedes usar letras, números y `_`: `vida_extra`, `nivel2`.
- **Sin tildes ni ñ**: `posicion`, `companero`.
- Las mayúsculas importan: `Puntos` y `puntos` son cajitas distintas.
- No uses palabras del lenguaje como nombre (`si`, `fin`, `para`...).
- Elige nombres que digan qué guardan. `v` no dice nada; `velocidad` lo dice todo.

## Decir el tipo (opcional)

Puedes anotar el tipo de la variable. PSEUDO avisa si, más tarde, alguien intenta guardar otro tipo en ella:

```pseudo
local vidas: numero = 3
local jugador: texto = "Zuzu"
local en_pausa: booleano = falso
escribir(jugador .. " tiene " .. vidas .. " vidas")
```

> [!atencao]
> Usar una variable antes de crearla es un error. Créala siempre con `local` antes de usarla.

> [!experimente]
> Crea las variables `ancho` y `alto` de un rectángulo y muestra el área (`ancho * alto`).

> [!professor]
> La metáfora de la cajita funciona bien con objetos reales: cajas de papel con etiquetas y un estudiante que "ejecuta" el programa en voz alta, cambiando el papel de adentro en cada asignación.
