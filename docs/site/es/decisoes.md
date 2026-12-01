---
titulo: Decisiones
grupo: alunos
ordem: 3
resumo: Haz que el programa elija qué hacer con si, sino y sinosi.
---

Hasta ahora, el programa hacía siempre lo mismo. Con `si`, empieza a **decidir**.

## si ... entonces ... fin

```pseudo
local temperatura = 31
si temperatura > 30 entonces
  escribir("¡Qué calor! Toma agua.")
fin
escribir("Fin del pronóstico.")
```

Si la condición es verdadera, se ejecuta lo que está entre `entonces` y `fin`. Si es falsa, el programa salta esa parte.

## sino: el otro camino

```pseudo
local clave = "piña"
si clave == "piña" entonces
  escribir("Puedes entrar.")
sino
  escribir("Clave incorrecta.")
fin
```

## sinosi: varios caminos

```pseudo
local nota = 7
si nota >= 9 entonces
  escribir("¡Excelente!")
sinosi nota >= 6 entonces
  escribir("¡Aprobado!")
sinosi nota >= 4 entonces
  escribir("Recuperación.")
sino
  escribir("Vamos a estudiar juntos.")
fin
```

PSEUDO prueba de arriba hacia abajo y se detiene en el **primer** camino verdadero.

## Comparaciones

| Signo | Pregunta | Ejemplo verdadero |
| --- | --- | --- |
| `==` | ¿es igual? | `3 == 3` |
| `~=` | ¿es distinto? | `3 ~= 4` |
| `>` / `<` | ¿mayor? ¿menor? | `5 > 2` |
| `>=` / `<=` | ¿mayor o igual? ¿menor o igual? | `5 >= 5` |

> [!atencao]
> Para comparar usa **dos** iguales: `==`. Uno solo (`=`) sirve para guardar un valor en una variable. Y "distinto" es `~=` (como en Luau), no `!=`.

## y&, o|, no

```pseudo
local edad = 14
local tiene_permiso = verdadero
si edad >= 12 y& tiene_permiso entonces
  escribir("Puedes ir a la excursión.")
fin
si edad < 6 o| edad > 65 entonces
  escribir("Media entrada.")
fin
si no tiene_permiso entonces
  escribir("Trae el permiso.")
fin
```

- `y&`: las dos condiciones tienen que ser verdaderas.
- `o|`: basta con una.
- `no`: invierte (verdadero pasa a ser falso).

## Una decisión en una sola línea

Para elegir entre dos valores, `si` también funciona dentro de una cuenta:

```pseudo
local n = 7
local tipo = si n % 2 == 0 entonces "par" sino "impar"
escribir(n .. " es " .. tipo)
```

> [!experimente]
> Haz un juego de adivinar: sortea un número del 1 al 10 con `matematica.aleatorio`, pide un intento y responde "acertaste", "es mayor" o "es menor".

> [!professor]
> El Laberinto de Fred (fases 6 a 8) y la Nave de MetalgabuTRON (fases 6 a 8) usan `si` para reaccionar a un mundo que cambia cada vez: un gran motivo para mostrar por qué existen las decisiones.
