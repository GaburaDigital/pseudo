---
titulo: Funciones
grupo: alunos
ordem: 5
resumo: Dale un nombre a un pedazo de programa y úsalo cuantas veces quieras.
---

Una **función** es una receta con nombre. Enseñas la receta una vez y después solo la llamas por su nombre. Es como el estribillo de una canción: la letra está escrita una vez, pero la cantas muchas veces.

## Crear y llamar

```pseudo
local funcion estribillo()
  escribir("Estrellita, ¿dónde estás?")
  escribir("Me pregunto qué serás")
fin

estribillo()
escribir("(parte del medio de la canción)")
estribillo()
```

Crear la función **no ejecuta nada**: solo enseña la receta. Se ejecuta cuando se **llama**: `estribillo()`.

## Parámetros: lo que entra

La función puede recibir valores, que quedan en variables dentro de ella:

```pseudo
local funcion felicidades(nombre, edad)
  escribir(`¡Feliz cumpleaños, {nombre}! ¡{edad} años!`)
fin

felicidades("Ana", 12)
felicidades("Bia", 13)
```

## retornar: lo que sale

Con `retornar`, la función devuelve un resultado, que puede ir a una variable o a una cuenta:

```pseudo
local funcion area_rectangulo(ancho, alto)
  retornar ancho * alto
fin

local sala = area_rectangulo(5, 4)
local cuarto = area_rectangulo(3, 3)
escribir("Área total: " .. sala + cuarto)
```

## Funciones que deciden

Una función puede tener `si`, repeticiones, llamar a otras funciones...

```pseudo
local funcion mayor(a, b)
  si a > b entonces
    retornar a
  fin
  retornar b
fin

escribir(mayor(8, 13))
```

## Con tipos (opcional)

Como en las variables, puedes indicar los tipos de los parámetros y del resultado:

```pseudo
local funcion doble(n: numero): numero
  retornar n * 2
fin
escribir(doble(21))
```

## Por qué usar funciones

- **No repetir código**: cambias la receta y cambia en todas partes.
- **Dar nombre a las ideas**: `dibujar_casa()` se lee mejor que 20 líneas sueltas.
- **Dividir un problema grande** en partes pequeñas.

> [!experimente]
> Crea la función `fahrenheit(celsius)` que devuelva `celsius * 9 / 5 + 32` y muestra la temperatura de 0, 25 y 100 grados.

> [!professor]
> La Banda de Papi trata de funciones: el estribillo se vuelve función (fase 2), funciones con parámetro tocan cada nota dos veces (fase 4), una función que devuelve la nota correcta (fase 7) y un show con una función por tecla (fase 8).
