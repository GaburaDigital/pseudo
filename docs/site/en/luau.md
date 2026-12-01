---
titulo: Export to Luau
grupo: tecnicos
ordem: 4
resumo: Every PSEUDO program becomes readable Luau, for Roblox or your own engine.
---

English PSEUDO is already almost Luau. When exporting, the engine generates **plain, readable Luau** from any source language. In the editor, the **Luau** tab shows the result live, with the **Portable** (*Portátil*) or **Roblox** option.

```pseudo
local points = 0
when key("space") do
  points += 1
  print(`Points: {points}`)
end
```

In code, use `Pseudo.toLuau(code, { target: "portable" })` or `{ target: "roblox" }`.

## The runtime

When the program uses events, waits or text functions with accents, the first line of the Luau is `local Pseudo = require("./pseudo_runtime")` and the last one is `Pseudo.run()`. Copy `pseudo_runtime.luau` to the same folder. It picks its mode on its own:

| Mode | When | How it works |
| --- | --- | --- |
| `roblox` | `task.wait` exists | Uses `task.spawn` and `task.wait`. |
| `loop` | plain Luau (command line) | `Pseudo.run()` runs everything with a simulated clock. |
| `host` | you set `Pseudo.mode = "host"` | Your engine calls `Pseudo.step(dt)` every frame and `Pseudo.emit("key", "space")`. |

For another platform (for example, Godot with a Luau extension), fill in `Pseudo.adapter` (`ask`, `clone`, `deleteClone`) and use `host` mode.

## Known differences

- In PSEUDO, `"5" + 3` is an error (to teach types). Luau converts the text to a number.
- `#text` counts bytes in both, as in Luau. To count accented letters, use `string.len`.
- `typeof(x)` returns Luau's names (`"number"`, `"string"`...) in any language.

> [!sabia]
> The project's tests run the generated Luau on the **official Luau** and compare the output with PSEUDO's interpreter, program by program.
