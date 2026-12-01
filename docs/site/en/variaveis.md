---
titulo: Variables
grupo: alunos
ordem: 1
resumo: Labeled boxes to keep values and use them later.
---

A **variable** is like a box with a label. You put a value inside and later use the label to get the value back.

## Creating a variable

Use `local`, the box's name, `=` and the value:

```pseudo
local name = "Fred"
local age = 2
local hungry = true
print(name, age, hungry)
```

The `=` here is not the "equals" from math: it means **store**. Read `local age = 2` as "create the box `age` and store 2 in it".

## Kinds of values

| Type | Examples | What for |
| --- | --- | --- |
| number | `7`, `3.5`, `-10` | math, positions, points |
| text | `"Hello"`, `"42"` | names, messages (always in quotes) |
| boolean | `true`, `false` | yes-or-no answers |
| nil | `nil` | "nothing here" |

Notice: `42` is a number, but `"42"` is text. You can do math with the first one, not the second.

## Changing the value

Once created, the box can get another value (without `local` again):

```pseudo
local points = 0
points = 10
points = points + 5
points += 5
print("Points: " .. points)
```

`points += 5` is a shortcut for `points = points + 5`. There are also `-=`, `*=` and `/=`.

## Naming rules

- Start with a letter; then you can use letters, digits and `_`: `extra_life`, `level2`.
- **No accents**.
- Case matters: `Points` and `points` are different boxes.
- Do not use the language's words as names (`if`, `end`, `for`...).
- Pick names that say what they hold. `v` says nothing; `speed` says it all.

## Saying the type (optional)

You can write down the variable's type. PSEUDO warns you if, later, someone tries to store another type in it:

```pseudo
local lives: number = 3
local player: string = "Zuzu"
local paused: boolean = false
print(player .. " has " .. lives .. " lives")
```

> [!atencao]
> Using a variable before creating it is an error. Always create it with `local` before using it.

> [!experimente]
> Create the variables `width` and `height` of a rectangle and show its area (`width * height`).

> [!professor]
> The box metaphor works well with real objects: paper boxes with labels, and a student "running" the program out loud, swapping the paper inside at each assignment.
