---
titulo: Exportar a Luau
grupo: tecnicos
ordem: 4
resumo: Todo programa PSEUDO se convierte en Luau legible, para Roblox o tu propio motor.
---

El inglés de PSEUDO ya es casi Luau. Al exportar, el motor genera **Luau puro y legible**, desde cualquier idioma de origen. En el editor, la pestaña **Luau** muestra el resultado en vivo, con la opción **Portátil** o **Roblox**.

```pseudo
local puntos = 0
cuando tecla("espacio") hacer
  puntos += 1
  escribir(`Puntos: {puntos}`)
fin
```

En código, usa `Pseudo.toLuau(codigo, { target: "portable" })` o `{ target: "roblox" }`.

## El runtime

Cuando el programa usa eventos, esperas o funciones de texto con tildes, la primera línea del Luau es `local Pseudo = require("./pseudo_runtime")` y la última es `Pseudo.run()`. Copia el archivo `pseudo_runtime.luau` en la misma carpeta. Elige el modo solo:

| Modo | Cuándo | Cómo funciona |
| --- | --- | --- |
| `roblox` | existe `task.wait` | Usa `task.spawn` y `task.wait`. |
| `loop` | Luau puro (línea de comandos) | `Pseudo.run()` ejecuta todo con un reloj simulado. |
| `host` | defines `Pseudo.mode = "host"` | Tu motor llama a `Pseudo.step(dt)` en cada cuadro y a `Pseudo.emit("key", "space")`. |

Para otra plataforma (por ejemplo, Godot con una extensión de Luau), completa `Pseudo.adapter` (`ask`, `clone`, `deleteClone`) y usa el modo `host`.

## Diferencias conocidas

- En PSEUDO, `"5" + 3` es un error (para enseñar tipos). Luau convierte el texto en número.
- `#texto` cuenta bytes en los dos, como en Luau. Para contar letras con tilde, usa `texto.longitud`.
- `tipo_de(x)` devuelve los nombres de Luau (`"number"`, `"string"`...) en cualquier idioma.

> [!sabia]
> Las pruebas del proyecto ejecutan el Luau generado en el **Luau oficial** y comparan la salida con la del intérprete de PSEUDO, programa por programa.
