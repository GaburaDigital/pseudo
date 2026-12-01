---
titulo: Functions
grupo: alunos
ordem: 5
resumo: Give a name to a piece of program and use it as many times as you want.
---

A **function** is a recipe with a name. You teach the recipe once and then just call it by name. It is like a song's chorus: the lyrics are written once, but you sing them many times.

## Creating and calling

```pseudo
local function chorus()
  print("Twinkle, twinkle, little star")
  print("How I wonder what you are")
end

chorus()
print("(middle of the song)")
chorus()
```

Creating the function **does not run anything**: it only teaches the recipe. It runs when it is **called**: `chorus()`.

## Parameters: what goes in

A function can receive values, which become variables inside it:

```pseudo
local function birthday(name, age)
  print(`Happy birthday, {name}! {age} years old!`)
end

birthday("Ana", 12)
birthday("Bia", 13)
```

## return: what comes out

With `return`, the function gives back a result, which can go into a variable or an expression:

```pseudo
local function rectangle_area(width, height)
  return width * height
end

local living_room = rectangle_area(5, 4)
local bedroom = rectangle_area(3, 3)
print("Total area: " .. living_room + bedroom)
```

## Functions that decide

A function can contain `if`, loops, calls to other functions...

```pseudo
local function bigger(a, b)
  if a > b then
    return a
  end
  return b
end

print(bigger(8, 13))
```

## With types (optional)

As with variables, you can state the types of the parameters and the result:

```pseudo
local function double(n: number): number
  return n * 2
end
print(double(21))
```

## Why use functions

- **No repeated code**: change the recipe once, it changes everywhere.
- **Names for ideas**: `draw_house()` is easier to read than 20 loose lines.
- **Split a big problem** into small pieces.

> [!experimente]
> Create the function `fahrenheit(celsius)` that returns `celsius * 9 / 5 + 32` and show the temperature for 0, 25 and 100 degrees.

> [!professor]
> Papi's Band is all about functions: the chorus becomes a function (level 2), functions with a parameter play each note twice (level 4), a function that returns the right note (level 7) and a show with one function per key (level 8).
