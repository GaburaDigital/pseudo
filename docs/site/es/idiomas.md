---
titulo: Tres idiomas
grupo: comecar
ordem: 4
resumo: Escribe en portugués, inglés o español, y traduce con un toque.
---

Todo programa PSEUDO se puede escribir en **portugués**, **inglés** o **español**. La primera línea dice el idioma:

| Idioma | Primera línea | Ejemplo |
| --- | --- | --- |
| Portugués | `--!idioma pt` | `se puntos > 10 entao` |
| Inglés | `--!language en` | `if puntos > 10 then` |
| Español | `--!idioma es` | `si puntos > 10 entonces` |

Si falta la primera línea, el editor usa el idioma elegido en el selector de arriba.

## Traducir un programa

En el editor, cambia el idioma en el selector de arriba: todo el programa se traduce al instante. Las **palabras del lenguaje** cambian (`si` pasa a ser `if`), pero **los nombres que tú creaste** quedan iguales (una variable `puntos` sigue siendo `puntos`), igual que los textos entre comillas y los comentarios.

```pseudo
local puntos = 0
para ronda = 1, 3 hacer
  puntos += ronda * 10
fin
si puntos > 50 entonces
  escribir("¡Récord!")
sino
  escribir("Casi.")
fin
```

## Palabras sin tilde

Las palabras del lenguaje **no llevan tilde**: `funcion`, `sinosi`. Así el programa funciona con cualquier teclado. Los nombres que tú creas también deben ir sin tilde ni ñ (`posicion`, `anio`). Dentro de las comillas puedes usar tildes sin problema: `"Posición: 1.º lugar"`.

> [!dica]
> ¿Escribiste `función` con tilde? PSEUDO te avisa y ofrece la corrección con un toque.

## Un detalle del español

En español, "y" y "o" son letras que mucha gente usa como nombres de variable (`x`, `y`...). Por eso, en el PSEUDO en español, los operadores se escriben **`y&`** y **`o|`**:

```pseudo
local x = 5
si x > 0 y& x < 10 entonces
  escribir("entre 1 y 9")
fin
```

## ¿Y Luau?

El inglés de PSEUDO es prácticamente **Luau**, el lenguaje de Roblox, con algunos atajos de Scratch (`repeat 3 times`, `forever`, `when start do`). En el editor, la pestaña **Luau** muestra el programa convertido a Luau puro, listo para copiar. Mira [Exportar a Luau](luau).

Todas las palabras en los tres idiomas están en la [referencia de palabras](palavras).
