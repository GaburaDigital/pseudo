---
titulo: Screen (games)
grupo: referencia
ordem: 2.2
resumo: Draw shapes, read the keyboard and mouse, collision and distance.
---

The Screen is 480 × 360 points. (0, 0) is the **top-left corner** and y grows **downward**. In blocks, it is in the **Screen** category (blue).

## The game: load, update and draw

A game uses three functions with special names, as in the LÖVE engine. In blocks, they are in the **Game** section of the Screen category:

- `load()` runs once, at the start;
- `update(dt)` runs about 60 times per second, to move things (`dt` is the time since the last run, in seconds);
- `draw()` runs right after, to draw everything again.

There are also `keypressed(key)` and `mousepressed(x, y)`, which run when a key is pressed or the screen is clicked.

```pseudo
--!language en
local x = 0

function load()
  screen.background("black")
end

function update(dt)
  x += 120 * dt
  if x > screen.width then x = 0 end
end

function draw()
  screen.color("yellow")
  screen.circle(x, 180, 20)
end

function keypressed(key)
  if key == "space" then x = 0 end
end
```

Each function has a short example. Tap **See as blocks** to see the same program as blocks, or **Open in editor** to run it and change it. The PT, EN and ES tabs show the example in the three languages.

::: exemplos screen
