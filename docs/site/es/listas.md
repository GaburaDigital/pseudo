---
titulo: Listas y tablas
grupo: alunos
ordem: 6
resumo: Guardar muchos valores en una sola variable.
---

Cuando tienes muchos valores parecidos (las notas del grupo, las cosas de una mochila, las flores de un jardín), en lugar de muchas variables, usa una **lista**.

## Crear una lista

Los elementos van entre llaves, separados por comas:

```pseudo
local mochila = {"cuaderno", "lápiz", "merienda"}
escribir(mochila[1])
escribir(mochila[3])
escribir("Elementos: " .. #mochila)
```

- `mochila[1]` es el **primer** elemento. En PSEUDO (y en Luau), las listas empiezan en **1**, no en 0.
- `#mochila` dice cuántos elementos tiene la lista.

## Poner y quitar elementos

```pseudo
local fila = {"Ana", "Bia"}
lista.insertar(fila, "Caio")
lista.insertar(fila, 1, "Davi")
local primero = lista.quitar(fila, 1)
escribir(primero .. " ya fue atendido.")
escribir("En la fila: " .. lista.unir(fila, ", "))
```

| Función | Qué hace |
| --- | --- |
| `lista.insertar(l, valor)` | Pone al final. |
| `lista.insertar(l, posicion, valor)` | Pone en la posición. |
| `lista.quitar(l, posicion)` | Quita y devuelve el elemento (sin posición: el último). |
| `lista.ordenar(l)` | Ordena. |
| `lista.unir(l, ", ")` | Une todo en un texto. |
| `lista.contiene(l, valor)` | Dice si el valor está en la lista. |
| `lista.elegir(l)` | Un elemento al azar. |

## Recorrer la lista

Para pasar por todos los elementos, usa `para` con `ipares`. En cada vuelta, `i` es la posición y `fruta` es el elemento:

```pseudo
local frutas = {"manzana", "plátano", "uva"}
para i, fruta en ipares(frutas) hacer
  escribir(i .. ". " .. fruta)
fin
```

También puedes usar un `para` común con `#`:

```pseudo
local notas = {7, 9, 6, 10}
local suma = 0
para i = 1, #notas hacer
  suma += notas[i]
fin
escribir("Promedio: " .. suma / #notas)
```

## Tablas con nombres (fichas)

Una tabla también puede guardar valores con **nombre** en lugar de posición, como una ficha:

```pseudo
local personaje = {nombre = "Papi", especie = "perro", energia = 100}
personaje.energia -= 30
escribir(personaje.nombre .. " tiene " .. personaje.energia .. " de energía")
```

Para recorrer todos los campos, usa `pares`:

```pseudo
local precios = {pan = 1, leche = 5, queso = 12}
para producto, precio en pares(precios) hacer
  escribir(producto .. ": $" .. precio)
fin
```

## Lista de listas

Un tablero es una lista de filas, y cada fila es una lista:

```pseudo
local tablero = {
  {"X", "O", "X"},
  {" ", "X", "O"},
  {"O", " ", "X"},
}
escribir("Centro: " .. tablero[2][2])
```

> [!experimente]
> Haz una lista de 5 nombres y usa `lista.elegir` para decidir quién presenta el trabajo.

> [!professor]
> La Abeja del para usa listas desde la fase 7 ("La lista del jardinero") y suma valores en la fase 8, que mide el néctar de 6 flores.
