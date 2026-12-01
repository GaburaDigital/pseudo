---
titulo: Blocks and code
grupo: comecar
ordem: 3
resumo: The same program can be built from pieces or typed as text.
---

In PSEUDO, **blocks and code are two views of the same program**. What you build with pieces shows up as text, and what you type becomes pieces. Nothing gets lost along the way, not even comments (they become gray blocks).

## Switching between Text and Blocks

In the editor, above the code, there is a **Text | Blocks** switch. Build a program with blocks, tap **Text** and look at the code it generates. Then change a number in the text and go back to **Blocks**.

```pseudo
local steps = 0
repeat 4 times
  steps += 10
  print("I walked " .. steps .. " steps")
end
```

Tap **See as blocks** on this example to compare.

## Block colors

The colors follow Scratch 3, so people who know it feel at home:

| Color | Category | Examples |
| --- | --- | --- |
| Yellow | Events | `when start do`, `when key(...)` |
| Light orange | Control | `repeat`, `if`, `wait` |
| Green | Operators, Math and Text | math, comparisons, `and`, `or`, joining text |
| Orange | Variables | creating and changing variables |
| Red-orange | Lists & tables | creating lists, adding and removing items |
| Pink | Functions | creating and calling functions |
| Purple | Input & output | `print`, `ask` |
| Light blue | Sensing & time | timer, key pressed |
| Teal, blue and lilac | Turtle, Screen and Sound | drawing, animation, playing notes |

## When to use each

- **Blocks** are great to start with: you cannot forget an `end` or misspell a word.
- **Code** is faster for bigger programs and is what professionals use.
- The recommended path is: build with blocks, **read the text that appears**, and little by little start typing directly.

> [!professor]
> The [PSEUDO games](jogos-fase-a-fase) follow this path by themselves: early levels use blocks, then blocks with the code beside them, then filling in blanks in code and, at the end, plain code.
