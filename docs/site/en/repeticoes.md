---
titulo: Loops
grupo: alunos
ordem: 4
resumo: Repeat instructions without copying and pasting, with repeat, for and while.
---

Computers do not get tired. If you need to do something 100 times, do not write 100 lines: use a **loop**.

## repeat N times

The simplest way, just like the Scratch block:

```pseudo
repeat 3 times
  print("Hip, hip, hooray!")
end
```

## for: counting the rounds

When you need to know **which round you are on**, use `for`. The variable `i` goes from 1 to 5:

```pseudo
for i = 1, 5 do
  print("Round number " .. i)
end
```

A third number sets the step. You can even count backwards:

```pseudo
for i = 10, 0, -2 do
  print(i)
end
print("Fire!")
```

## while: repeat while it is true

`while` repeats as long as the condition is true. Use it when you **do not know** how many rounds there will be:

```pseudo
local money = 100
local days = 0
while money > 0 do
  money -= 15
  days += 1
end
print("The money ran out in " .. days .. " days.")
```

## repeat until: repeat until it becomes true

It is the opposite of `while`: it repeats **until** the condition becomes true, and always runs at least once.

```pseudo
local die = 0
local rolls = 0
repeat
  die = math.random(1, 6)
  rolls += 1
until die == 6
print("Got a 6 after " .. rolls .. " rolls.")
```

## forever

In games and animations, sometimes something needs to repeat nonstop. Use `forever` with a `wait` inside, so the program can breathe:

```pseudo
local seconds = 0
forever
  wait(1)
  seconds += 1
  print(seconds .. " s")
end
```

The editor's **Stop** button interrupts the program.

## break and continue

- `break` leaves the loop right away.
- `continue` skips to the next round.

```pseudo
for i = 1, 10 do
  if i % 2 == 0 then continue end
  if i > 7 then break end
  print(i)
end
```

## Loops inside loops

A loop can be inside another. For each outer round, the inner loop does all its rounds:

```pseudo
for row = 1, 3 do
  local line = ""
  for column = 1, 4 do
    line = line .. "* "
  end
  print(line)
end
```

> [!atencao]
> A loop that never ends and has no `wait` could freeze the page. PSEUDO protects you: after too many rounds without a pause, it stops the program and explains what happened. See the limits in [When there is an error](erros).

> [!professor]
> Gojo's Yarn is all about loops: polygons with `repeat`, nested loops in the square flower (level 7) and free drawing at the end. The Bee's For Loop trains `for` with counters, steps and countdowns.
