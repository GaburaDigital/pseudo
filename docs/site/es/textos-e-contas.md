---
titulo: Cuentas y textos
grupo: alunos
ordem: 2
resumo: Hacer cuentas, unir textos y sortear números.
---

## Cuentas

| Signo | Operación | Ejemplo | Resultado |
| --- | --- | --- | --- |
| `+` | suma | `7 + 3` | `10` |
| `-` | resta | `7 - 3` | `4` |
| `*` | multiplicación | `7 * 3` | `21` |
| `/` | división | `7 / 2` | `3.5` |
| `//` | división entera | `7 // 2` | `3` |
| `%` | resto de la división | `7 % 2` | `1` |
| `^` | potencia | `2 ^ 3` | `8` |

Valen las reglas de las matemáticas: la multiplicación va antes que la suma. Usa paréntesis para cambiar el orden.

```pseudo
local precio = 12
local cantidad = 3
local total = precio * cantidad
escribir("Total: " .. total)
escribir("Con descuento: " .. (total - 6))
escribir("Resto al dividir por 5: " .. total % 5)
```

> [!dica]
> El resto `%` sirve para saber si un número es par: `n % 2 == 0`.

## Unir textos

Los dos puntos `..` unen textos (y números, que se convierten en texto):

```pseudo
local nombre = "Gojo"
local vidas = 7
escribir(nombre .. " tiene " .. vidas .. " vidas")
```

Hay una forma más fácil cuando el texto tiene muchas partes: escríbelo entre **acentos graves** y pon los valores entre **llaves**:

```pseudo
local nombre = "Gojo"
local vidas = 7
escribir(`{nombre} tiene {vidas} vidas. Dentro de poco, {vidas - 1}.`)
```

## Texto y número no se mezclan

`"5" + 3` es un error en PSEUDO: uno es texto y el otro, número. Para convertir:

```pseudo
local escrito = "15"
local numero = a_numero(escrito)
escribir(numero + 5)
escribir(a_texto(20) .. " años")
```

Esto es importante con `preguntar`, que siempre devuelve **texto**:

```pseudo
local edad = a_numero(preguntar("¿Cuántos años tienes?"))
escribir("Dentro de 10 años tendrás " .. edad + 10)
```

## Funciones de matemáticas y texto

```pseudo
escribir(matematica.aleatorio(1, 6))
escribir(matematica.redondear(3.7))
escribir(matematica.raiz(81))
escribir(texto.mayusculas("grito"))
escribir(texto.longitud("corazón"))
escribir(texto.reemplazar("buenos días", "días", "tardes"))
```

`matematica.aleatorio(1, 6)` sortea un número del 1 al 6, como un dado. Todas las funciones están en la [referencia de funciones](funcoes-prontas).

> [!experimente]
> Haz un programa que tire dos dados y escriba la suma. Ejecútalo varias veces.
