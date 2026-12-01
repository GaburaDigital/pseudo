---
titulo: API
grupo: tecnicos
ordem: 2
resumo: Engine functions, the virtual machine and host hooks.
---

## Engine functions

| Function | What it does |
| --- | --- |
| `Pseudo.create(options)` | Creates a virtual machine (`VM`). |
| `Pseudo.check(code, {lang})` | Checks without running. Returns the list of diagnostics. |
| `Pseudo.parse(code)` | Returns the tree (AST). It is the basis for blocks. |
| `Pseudo.translate(code, "es")` | Translates to `pt`, `en` or `es`, keeping the student's names and comments. |
| `Pseudo.format(code)` | Fixes indentation, in the same language. |
| `Pseudo.toLuau(code, {target})` | Generates Luau. `target: "portable"` (default) or `"roblox"`. |
| `Pseudo.catalog({extensions})` | Lists functions, modules and events (for autocomplete and blocks). |
| `Pseudo.detectLang(code)` | Reads the `--!language` line. |
| `Pseudo.highlight(code, {lang})` | Spans with the class of each one (`keyword`, `string`, `builtin`...). Works even with errors. |
| `Pseudo.completionWords(lang)` | Words for autocomplete in that language. |
| `Pseudo.RUNTIME_LUAU` | The text of `pseudo_runtime.luau`. |

Functions that read code return `{ ok, value, diagnostics }`, except `check`, which returns only the list.

## Virtual machine

| Member | What it does |
| --- | --- |
| `vm.load(code)` | Reads and checks. Returns the list of diagnostics. |
| `vm.start()` | Runs the main program and fires the `start` event. |
| `vm.step(dt)` | Advances one frame (at most `stepsPerFrame` commands) and returns control. |
| `vm.emit(event, ...data)` | Fires an event: `"key"`, `"clicked"`, `"message"` or one from your extension. |
| `vm.stop()` | Stops everything. |
| `vm.running` | `true` while any script is running or waiting. |
| `vm.runToEnd(seconds)` | Runs everything with simulated time (tests, command line). |
| `vm.diagnostics` | Read and run-time errors. |

## `create` options

| Option | Default | Description |
| --- | --- | --- |
| `lang` | `"pt"` | Language when the code has no language line. |
| `tone` | `"zoeira"` | `"neutro"` removes the jokes from error messages. |
| `limits` | `"padrao"` | Chosen limit mode. |
| `maxLimits` | `"livre"` | A ceiling users cannot go past. |
| `extensions` | `[]` | Your game's or app's extensions. |
| `host` | `{}` | Host hooks (below). |
| `stepsPerFrame` | `20000` | Commands per frame. Lower keeps the screen smoother on phones. |
| `stopOnError` | `true` | Stop everything on the first error. |

## Host hooks

```js
host: {
  print(text) {},                      // print
  ask(question) { return "answer" },    // ask; may return a Promise
  error(diagnostic) {},                // error that stopped the program
  clone(target) { return cloneId },    // create_clone
  deleteClone(id) {},                  // delete_clone
  loudness() { return 0 },             // microphone volume, 0 to 100
  finish() {},                         // all scripts finished
}
```

## Diagnostics

```ts
{
  code: "PS-E001",                       // stable code
  severity: "error",
  range: { start: { line, col }, end: { line, col } },
  from, to,                              // positions in the text
  parts: { joke, what, why, fix, tip },  // message parts, in the code's language
  luau: "SyntaxError · Expected 'end' ...", // equivalent Luau error
  fixes: [{ label, edits: [{ from, to, text }] }], // one-click fixes
  text: "full message",
}
```

Some codes: `PS-E001` missing `end`; `PS-E002` unknown name; `PS-E004` mixed types; `PS-E005` loop too long; `PS-E007` accent in the code; `PS-E009` `!=` instead of `~=`; `PS-E010` syntax error; `PS-E021` a function refused the value.

## Code editor

```html
<script src="pseudo-editor.js"></script>
<div id="ed" style="height:400px"></div>
<script>
  const ed = PseudoEditor.create(document.getElementById("ed"), {
    doc: 'print("Hello")', lang: "en", extensions: [myExtension],
    onChange: (code) => {},
  });
  ed.getValue(); ed.setValue("..."); ed.setOptions({ lang: "es" });
</script>
```

Colors come from CSS variables (`--pz-keyword`, `--pz-string`, `--pz-builtin`...). The editor ships light and dark themes.

For turtle, screen, sound and files in your project, create `new PseudoEditor.IdeLibs({ canvas, overlay })` and pass `libs.extensions` to the VM. The complete guide (in Portuguese) is `docs/INTEGRACAO.md` in the repository.
