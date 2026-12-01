---
titulo: API
grupo: tecnicos
ordem: 2
resumo: Funciones del motor, la máquina virtual y los ganchos del anfitrión.
---

## Funciones del motor

| Función | Qué hace |
| --- | --- |
| `Pseudo.create(opciones)` | Crea una máquina virtual (`VM`). |
| `Pseudo.check(codigo, {lang})` | Revisa sin ejecutar. Devuelve la lista de diagnósticos. |
| `Pseudo.parse(codigo)` | Devuelve el árbol (AST). Es la base de los bloques. |
| `Pseudo.translate(codigo, "en")` | Traduce a `pt`, `en` o `es`, manteniendo los nombres del estudiante y los comentarios. |
| `Pseudo.format(codigo)` | Arregla la sangría, en el mismo idioma. |
| `Pseudo.toLuau(codigo, {target})` | Genera Luau. `target: "portable"` (por defecto) o `"roblox"`. |
| `Pseudo.catalog({extensions})` | Lista funciones, módulos y eventos (para autocompletar y bloques). |
| `Pseudo.detectLang(codigo)` | Lee la línea `--!idioma`. |
| `Pseudo.highlight(codigo, {lang})` | Fragmentos con la clase de cada uno (`keyword`, `string`, `builtin`...). Funciona incluso con errores. |
| `Pseudo.completionWords(lang)` | Palabras para autocompletar en el idioma. |
| `Pseudo.RUNTIME_LUAU` | El texto de `pseudo_runtime.luau`. |

Las funciones que leen código devuelven `{ ok, value, diagnostics }`, salvo `check`, que devuelve solo la lista.

## Máquina virtual

| Miembro | Qué hace |
| --- | --- |
| `vm.load(codigo)` | Lee y revisa. Devuelve la lista de diagnósticos. |
| `vm.start()` | Ejecuta el programa principal y dispara el evento `start`. |
| `vm.step(dt)` | Avanza un cuadro (como máximo `stepsPerFrame` órdenes) y devuelve el control. |
| `vm.emit(evento, ...datos)` | Dispara un evento: `"key"`, `"clicked"`, `"message"` o uno de tu extensión. |
| `vm.stop()` | Detiene todo. |
| `vm.running` | `true` mientras algún guion se ejecuta o espera. |
| `vm.runToEnd(segundos)` | Ejecuta todo con tiempo simulado (pruebas, línea de comandos). |
| `vm.diagnostics` | Errores de lectura y de ejecución. |

## Opciones de `create`

| Opción | Por defecto | Descripción |
| --- | --- | --- |
| `lang` | `"pt"` | Idioma cuando el código no tiene `--!idioma`. |
| `tone` | `"zoeira"` | `"neutro"` quita los chistes de los mensajes de error. |
| `limits` | `"padrao"` | Modo de límites elegido. |
| `maxLimits` | `"livre"` | Techo que el usuario no puede pasar. |
| `extensions` | `[]` | Extensiones de tu juego o app. |
| `host` | `{}` | Ganchos del anfitrión (abajo). |
| `stepsPerFrame` | `20000` | Órdenes por cuadro. Menos deja la pantalla más fluida en el celular. |
| `stopOnError` | `true` | Detener todo en el primer error. |

## Ganchos del anfitrión

```js
host: {
  print(texto) {},                        // escribir / print
  ask(pregunta) { return "respuesta" },    // preguntar / ask; puede devolver una Promise
  error(diagnostico) {},                  // error que detuvo el programa
  clone(objetivo) { return idDelClon },   // crear_clon
  deleteClone(id) {},                     // borrar_clon
  loudness() { return 0 },                // volumen del micrófono, de 0 a 100
  finish() {},                            // todos los guiones terminaron
}
```

## Diagnósticos

```ts
{
  code: "PS-E001",                       // código estable
  severity: "error",
  range: { start: { line, col }, end: { line, col } },
  from, to,                              // posiciones en el texto
  parts: { joke, what, why, fix, tip },  // partes del mensaje, en el idioma del código
  luau: "SyntaxError · Expected 'end' ...", // error equivalente en Luau
  fixes: [{ label, edits: [{ from, to, text }] }], // correcciones de un clic
  text: "mensaje completo",
}
```

Algunos códigos: `PS-E001` falta `fin`; `PS-E002` nombre que no existe; `PS-E004` tipos mezclados; `PS-E005` bucle demasiado largo; `PS-E007` tilde en el código; `PS-E008` `y`/`o` usados como operador en español; `PS-E009` `!=` en lugar de `~=`; `PS-E010` error de sintaxis; `PS-E021` una función rechazó el valor.

## Editor de código

```html
<script src="pseudo-editor.js"></script>
<div id="ed" style="height:400px"></div>
<script>
  const ed = PseudoEditor.create(document.getElementById("ed"), {
    doc: 'escribir("Hola")', lang: "es", extensions: [miExtension],
    onChange: (codigo) => {},
  });
  ed.getValue(); ed.setValue("..."); ed.setOptions({ lang: "en" });
</script>
```

Los colores vienen de variables CSS (`--pz-keyword`, `--pz-string`, `--pz-builtin`...). El editor trae tema claro y oscuro.

Para tortuga, pantalla, sonido y archivos en tu proyecto, crea `new PseudoEditor.IdeLibs({ canvas, overlay })` y pasa `libs.extensions` a la VM. La guía completa (en portugués) está en `docs/INTEGRACAO.md` del repositorio.
