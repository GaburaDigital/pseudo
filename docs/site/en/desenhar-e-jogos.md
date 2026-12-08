---
titulo: Drawing and making games
grupo: alunos
ordem: 8
resumo: The drawing turtle and the screen that redraws every frame.
---

The editor has a **Screen** of 480 × 360 points. There are two ways to draw on it.

## The turtle

The **turtle** is a pen that walks and turns. It starts in the center, facing right. It is the same as Python's `turtle`.

```pseudo
pencolor("blue")
repeat 4 times
  forward(100)
  right(90)
end
```

For a polygon with N sides, turn `360 / N` degrees at each side:

```pseudo
local sides = 6
pencolor("orange")
pensize(3)
repeat sides times
  forward(80)
  right(360 / sides)
end
```

| Function | What it does |
| --- | --- |
| `forward(steps)` / `back(steps)` | Walks forward or backward. |
| `right(degrees)` / `left(degrees)` | Turns. |
| `penup()` / `pendown()` | Stops drawing / draws again. |
| `pencolor(color)` | Changes the color: `"red"`, `"blue"`, `"#ff8800"`... |
| `circle(radius)` | Draws a circle. |
| `speed(0)` | Draws instantly, with no animation. |

## Drawing with loops inside loops

```pseudo
speed(0)
for i = 1, 12 do
  pencolor(if i % 2 == 0 then "purple" else "green")
  repeat 4 times
    forward(90)
    right(90)
  end
  right(30)
end
```

## The game screen

For games, PSEUDO uses the same model as **LÖVE**, a real game engine. You write three functions with special names:

- `load()` runs once, at the start;
- `update(dt)` runs about 60 times per second, to move things (`dt` is the time since the last call);
- `draw()` runs right after, to draw everything again.

```pseudo
local x = 240
local y = 180

function update(dt)
  if key_down("left") then x -= 200 * dt end
  if key_down("right") then x += 200 * dt end
  if key_down("up") then y -= 200 * dt end
  if key_down("down") then y += 200 * dt end
end

function draw()
  screen.background("black")
  screen.color("yellow")
  screen.circle(x, y, 20)
  screen.color("white")
  screen.text("Use the arrow keys", 10, 20)
end
```

On the game screen, (0, 0) is the **top-left corner** and y grows **downward**. Click the Screen before using the arrows.

## Sound

```pseudo
sound.instrument("flute")
for _, note in ipairs({"do", "re", "mi", "fa", "sol"}) do
  sound.note(note, 0.3)
end
sound.effect("coin")
```

> [!dica]
> In the editor, the **Examples** button has complete games to study: Snake, Pac-Man and Space Invaders. Open one, run it and then change something.

## Collision

To know whether the player touched an obstacle, use `screen.collided` with the two rectangles (x, y, width and height of each). For circles, compare the `screen.distance` between the centers with the sum of the radii.

```pseudo
--!language en
local x = 20

function update(dt)
  if key_down("right") then x += 150 * dt end
end

function draw()
  screen.clear()
  screen.color("blue")
  screen.rectangle(x, 160, 40, 40)
  screen.color("red")
  screen.rectangle(300, 140, 60, 80)
  if screen.collided(x, 160, 40, 40, 300, 140, 60, 80) then
    screen.text("Hit!", 200, 40, 32)
  end
end
```

Every function has an example in the reference: [Turtle](ref-tartaruga), [Screen](ref-tela) and [Sound](ref-som).
