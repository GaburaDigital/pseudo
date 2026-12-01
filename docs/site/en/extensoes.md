---
titulo: Creating extensions
grupo: tecnicos
ordem: 3
resumo: Give students your game's commands, in three languages and as blocks.
---

An **extension** is the list of things a student can do in your game. A single declaration gives: names in three languages, the block text, the category color, the Luau name and the JavaScript function that runs.

```js
const shipExtension = {
  id: "ship",                                    // becomes the Luau module "Ship"
  names: { pt: "Nave", en: "Ship", es: "Nave" },  // category name in blocks
  color: "#4C97FF",
  functions: [
    {
      id: "move",                                 // canonical id (English, no spaces)
      names: { pt: "mover", en: "move", es: "mover" },
      params: [{ type: "number", default: 10 }],
      block: { pt: "mover {0} passos", en: "move {0} steps", es: "mover {0} pasos" },
      run: ([steps], ctx) => { ship.x += steps; },  // ctx.lang = the student's language
    },
    {
      id: "photo", names: { pt: "tirar_foto", en: "take_photo", es: "tomar_foto" },
      returns: "string",
      run: () => camera.capture(),  // Promise: the student's script waits for it
    },
  ],
  values: [
    { id: "width", names: { pt: "LARGURA", en: "WIDTH", es: "ANCHO" }, value: 480 },
  ],
  events: [
    { id: "hit", names: { pt: "colidiu", en: "hit", es: "choco" } },
  ],
};
const vm = Pseudo.create({ extensions: [shipExtension] });
```

With that, students can write in any of the three languages:

```text
--!language en
when start do
  repeat 5 times
    move(20)
  end
end
when hit("wall") do
  print("Ouch!")
end
```

## Important rules

- **Parameters** arrive as JavaScript values: numbers, strings and booleans as they are; `nil` as `undefined`; tables as `PTable` (use `Pseudo.toJS(value)` to get an array or object).
- **Return:** any JS value. Arrays and objects become tables. `undefined` becomes `nil`.
- **Errors:** if the function throws, the student's program stops with error `PS-E021`, showing the function name and your message. Write the message for the student, in the language of `ctx.lang`.
- **Waiting without freezing:** return `Pseudo.waitFor(seconds, value)` so the script waits (an animation, a musical note). A Promise works too.
- **Modules:** `modules: [{ id: "screen", names: {...}, functions: [...] }]` creates dotted commands like `screen.rectangle(...)`.
- **Events:** the game calls `vm.emit("hit", "wall", 3)`; the first argument of `when` filters (`when hit("wall")`) and the other data reach the script.

## Blocks

Blocks are generated from the same declaration: `block` gives the text, `{0}` marks where each parameter goes and `color` gives the category color. In the blocks editor (`pseudo-blocos.js`), pass the same extensions:

```js
const blocks = PseudoBlocos.createBlocksEditor(element, { lang: "en", extensions: [shipExtension], dark: true });
blocks.setCode(studentCode);
const { code } = blocks.getCode();
```

> [!dica]
> Pick short action verbs for commands (`move`, `turn`, `shoot`) and nouns for readings (`energy()`, `x()`). That is how the PSEUDO games do it, and students get it right away.
