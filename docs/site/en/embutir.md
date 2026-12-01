---
titulo: Embedding PSEUDO
grupo: tecnicos
ordem: 1
resumo: Put a simple, safe language inside your web game or app.
---

The PSEUDO engine is a JavaScript interpreter, small (about 130 KB) and **safe**: the student's code never becomes `eval`, cannot see the page, the network or files, and only does what you allow. It runs in slices per frame, so your game never freezes.

## Files

| File | What for |
| --- | --- |
| `pseudo.js` | Classic script: creates `window.Pseudo`. |
| `pseudo.mjs` | ES module: `import { Pseudo } from "./pseudo.mjs"`. |
| `pseudo.debug.mjs` | Same code, readable (to study or debug). |
| `pseudo-editor.js` | Code editor (CodeMirror 6) + engine + turtle, screen, sound and files. |
| `pseudo_runtime.luau` | Support for exported Luau. |

They are in the `dist/` folder of the [gaburadigital/pseudo](https://github.com/gaburadigital/pseudo) repository and can be loaded from jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/gaburadigital/pseudo@main/dist/pseudo.js"></script>
```

## In 30 seconds

```html
<script src="pseudo.js"></script>
<script>
  const vm = Pseudo.create({
    lang: "en",                  // language when the code has no --!language line
    limits: "aula",              // aula (class) | padrao (default) | livre (free)
    extensions: [myExtension],   // what the student can do in your game
    host: { print: (t) => console.log(t), error: (d) => show(d.text) },
  });
  const errors = vm.load(studentCode);   // [] = no errors
  if (!errors.length) vm.start();
  function frame(dt) { vm.step(dt); }    // call it in your game loop (dt in seconds)
</script>
```

## The game loop

```js
let last = performance.now();
function loop(t) {
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (vm.running) vm.step(dt);   // a slice of the student's code
  updatePhysics(dt);             // your game
  render();                      // your game
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

- **2D (canvas):** see `exemplos/jogo-canvas.html` in the repository.
- **3D (three.js, WebXR):** same thing; call `vm.step(dt)` inside `renderer.setAnimationLoop`.
- **Keys:** `vm.emit("key", "space")`. Names: `space`, `up`, `down`, `left`, `right`, `enter`, letters and digits.
- **Clicking an object:** `vm.emit("clicked", "door")`. The student writes `when clicked("door") do`.

## Safety

- Students can only call the standard library and the extensions you registered. **Anything the extension can do, the student can do**: do not expose dangerous functions (for example, `fetch` with a free URL).
- To display students' text, use `textContent`, never `innerHTML`.
- Limits protect against endless loops and too much memory:

| Limit | aula | padrao | livre |
| --- | --- | --- | --- |
| Loop rounds without `wait` | 100,000 | 1,000,000 | no limit |
| Call depth | 100 | 200 | 1,000 |
| Items in a table | 10,000 | 100,000 | 1,000,000 |
| Characters in a text | 100,000 | 1,000,000 | 10,000,000 |
| Clones | 100 | 300 | 1,000 |

Use `maxLimits: "aula"` so users cannot pick a looser mode.

> [!sabia]
> The PSEUDO games are built exactly like this: each game is an extension (move, scan, shoot...) and the engine runs the student's program in slices, inside the game loop.

Next steps: the [full API](api), how to create [extensions](extensoes) and how to [export to Luau](luau).
