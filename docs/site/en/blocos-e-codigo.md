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

## Numbers and texts inside blocks

The white slots in blocks (where a number or a text goes) work like in Scratch:

- Tap the slot to type another value.
- Drop a variable or another round block **on top of** the slot: the value is kept underneath and does not leave the block.
- Take the block away and the old value comes back. The slot is never empty.

```pseudo
local radius = 5
print(radius * 2)
```

In **See as blocks**, the `2` is a white slot and `radius` is a block dropped on top of another slot.

## Block colors

The colors follow Scratch 3, so people who know it feel at home:

| Color | Category | Examples |
| --- | --- | --- |
| Yellow | Events | `when start do`, `when key(...)` |
| Light orange | Control | `repeat`, `if`, `wait` |
| Green | Operators | Arithmetic, Comparisons, Logic, Text and Math sections |
| Orange | Variables | creating and changing variables |
| Red-orange | Lists & tables | creating lists, adding and removing items |
| Pink | Functions | creating and calling functions |
| Purple | Input & output | `print`, `ask` and the Files section |
| Light blue | Sensing & time | key pressed, mouse, timer, date and time |
| Teal, blue and lilac | Turtle, Screen and Sound | drawing, animation, playing notes |

## Command blocks and round blocks

- **Command blocks** (with a notch on top and a bump below) do something: `forward ( ) steps`, `write ( ) to file ( )`.
- **Round blocks** (reporters) give back a value and go inside other blocks: `x position`, `contents of file ( )`.
- **Hexagonal blocks** give back `true` or `false` and go in `if` and `while`: `file ( ) exists?`.

Some functions work both ways. `speed(5)` changes the speed (a command, which is what the toolbox shows) and `speed()` reads the speed (round). When converting text to blocks, PSEUDO picks the right block for each use.

Every function has an example in the reference: [Turtle](ref-tartaruga), [Screen](ref-tela), [Sound](ref-som), [Files](ref-arquivos), [Math](ref-matematica), [Text](ref-texto), [Lists](ref-listas) and [Time and date](ref-tempo).

## When to use each

- **Blocks** are great to start with: you cannot forget an `end` or misspell a word.
- **Code** is faster for bigger programs and is what professionals use.
- The recommended path is: build with blocks, **read the text that appears**, and little by little start typing directly.

> [!professor]
> The [PSEUDO games](jogos-fase-a-fase) follow this path by themselves: early levels use blocks, then blocks with the code beside them, then filling in blanks in code and, at the end, plain code.
