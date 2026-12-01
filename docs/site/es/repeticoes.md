---
titulo: Repeticiones
grupo: alunos
ordem: 4
resumo: Repetir órdenes sin copiar y pegar, con repetir, para y mientras.
---

La computadora no se cansa. Si necesitas hacer algo 100 veces, no escribas 100 líneas: usa una **repetición** (también llamada **bucle** o **ciclo**).

## repetir N veces

La forma más sencilla, igual que el bloque de Scratch:

```pseudo
repetir 3 veces
  escribir("¡Hip, hip, hurra!")
fin
```

## para: contando las vueltas

Cuando necesitas saber **en qué vuelta estás**, usa `para`. La variable `i` va del 1 al 5:

```pseudo
para i = 1, 5 hacer
  escribir("Vuelta número " .. i)
fin
```

Un tercer número indica el tamaño del paso. Incluso puedes contar hacia atrás:

```pseudo
para i = 10, 0, -2 hacer
  escribir(i)
fin
escribir("¡Fuego!")
```

## mientras: repetir mientras sea verdad

`mientras` repite mientras la condición sea verdadera. Úsalo cuando **no sabes** cuántas vueltas habrá:

```pseudo
local dinero = 100
local dias = 0
mientras dinero > 0 hacer
  dinero -= 15
  dias += 1
fin
escribir("El dinero se acabó en " .. dias .. " días.")
```

## repetir hasta: repetir hasta que sea verdad

Es lo contrario de `mientras`: repite **hasta** que la condición sea verdadera y siempre se ejecuta al menos una vez.

```pseudo
local dado = 0
local tiradas = 0
repetir
  dado = matematica.aleatorio(1, 6)
  tiradas += 1
hasta dado == 6
escribir("Salió 6 después de " .. tiradas .. " tiradas.")
```

## para siempre

En juegos y animaciones, a veces algo tiene que repetirse sin parar. Usa `para siempre` con un `esperar` adentro, para que el programa respire:

```pseudo
local segundos = 0
para siempre
  esperar(1)
  segundos += 1
  escribir(segundos .. " s")
fin
```

El botón **Detener** (*Parar*) del editor interrumpe el programa.

## interrumpir y continuar

- `interrumpir` sale de la repetición en ese momento.
- `continuar` salta a la siguiente vuelta.

```pseudo
para i = 1, 10 hacer
  si i % 2 == 0 entonces continuar fin
  si i > 7 entonces interrumpir fin
  escribir(i)
fin
```

## Repetición dentro de repetición

Un bucle puede estar dentro de otro. Por cada vuelta del de afuera, el de adentro da todas sus vueltas:

```pseudo
para fila = 1, 3 hacer
  local linea = ""
  para columna = 1, 4 hacer
    linea = linea .. "* "
  fin
  escribir(linea)
fin
```

> [!atencao]
> Un bucle que nunca termina y no tiene `esperar` podría congelar la página. PSEUDO te protege: después de muchas vueltas sin pausa, detiene el programa y explica qué pasó. Mira los límites en [Cuando hay un error](erros).

> [!professor]
> El Ovillo de Gojo trata de repeticiones: polígonos con `repetir`, bucles dentro de bucles en la flor de cuadrados (fase 7) y un dibujo libre al final. La Abeja del para entrena el `para` con contadores, pasos y cuenta regresiva.
