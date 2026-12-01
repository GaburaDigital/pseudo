---
titulo: Crear extensiones
grupo: tecnicos
ordem: 3
resumo: Dale al estudiante las órdenes de tu juego, en tres idiomas y en bloques.
---

Una **extensión** es la lista de lo que el estudiante puede hacer en tu juego. Una sola declaración da: nombres en los tres idiomas, el texto del bloque, el color de la categoría, el nombre en Luau y la función JavaScript que se ejecuta.

```js
const extensionNave = {
  id: "nave",                                    // se vuelve el módulo Luau "Nave"
  names: { pt: "Nave", en: "Ship", es: "Nave" },  // nombre de la categoría en los bloques
  color: "#4C97FF",
  functions: [
    {
      id: "move",                                 // id canónico (en inglés, sin espacios)
      names: { pt: "mover", en: "move", es: "mover" },
      params: [{ type: "number", default: 10 }],
      block: { pt: "mover {0} passos", en: "move {0} steps", es: "mover {0} pasos" },
      run: ([pasos], ctx) => { nave.x += pasos; },  // ctx.lang = idioma del estudiante
    },
    {
      id: "photo", names: { pt: "tirar_foto", en: "take_photo", es: "tomar_foto" },
      returns: "string",
      run: () => camara.capturar(),  // Promise: el guion del estudiante espera
    },
  ],
  values: [
    { id: "width", names: { pt: "LARGURA", en: "WIDTH", es: "ANCHO" }, value: 480 },
  ],
  events: [
    { id: "hit", names: { pt: "colidiu", en: "hit", es: "choco" } },
  ],
};
const vm = Pseudo.create({ extensions: [extensionNave] });
```

Con eso, el estudiante escribe en cualquiera de los tres idiomas:

```text
--!idioma es
cuando inicio hacer
  repetir 5 veces
    mover(20)
  fin
fin
cuando choco("pared") hacer
  escribir("¡Choqué!")
fin
```

## Reglas importantes

- **Los parámetros** llegan como valores JavaScript: números, textos y booleanos tal cual; `nulo` como `undefined`; tablas como `PTable` (usa `Pseudo.toJS(valor)` para convertirlas en array u objeto).
- **Retorno:** cualquier valor JS. Arrays y objetos se vuelven tablas. `undefined` se vuelve `nulo`.
- **Errores:** si la función lanza una excepción, el programa del estudiante se detiene con el error `PS-E021`, mostrando el nombre de la función y tu mensaje. Escribe el mensaje para el estudiante, en el idioma de `ctx.lang`.
- **Esperar sin congelar:** devuelve `Pseudo.waitFor(segundos, valor)` para que el guion espere (una animación, una nota musical). Una Promise también funciona.
- **Módulos:** `modules: [{ id: "screen", names: {...}, functions: [...] }]` crea órdenes con punto, como `pantalla.rectangulo(...)`.
- **Eventos:** el juego llama a `vm.emit("hit", "pared", 3)`; el primer argumento del `cuando` filtra (`cuando choco("pared")`) y los demás datos llegan al guion.

## Bloques

Los bloques salen de la misma declaración: `block` da el texto, `{0}` marca dónde va cada parámetro y `color` da el color de la categoría. En el editor de bloques (`pseudo-blocos.js`), pasa las mismas extensiones:

```js
const bloques = PseudoBlocos.createBlocksEditor(elemento, { lang: "es", extensions: [extensionNave], dark: true });
bloques.setCode(codigoDelEstudiante);
const { code } = bloques.getCode();
```

> [!dica]
> Elige verbos cortos de acción para las órdenes (`mover`, `girar`, `disparar`) y sustantivos para las lecturas (`energia()`, `x()`). Así lo hacen los PSEUDO games, y los estudiantes lo entienden de inmediato.
