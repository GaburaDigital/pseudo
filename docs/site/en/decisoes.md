---
titulo: Decisions
grupo: alunos
ordem: 3
resumo: Let the program choose what to do with if, else and elseif.
---

So far, the program always did the same thing. With `if`, it starts to **decide**.

## if ... then ... end

```pseudo
local temperature = 31
if temperature > 30 then
  print("So hot! Drink some water.")
end
print("End of forecast.")
```

If the condition is true, what is between `then` and `end` runs. If it is false, the program skips that part.

## else: the other path

```pseudo
local password = "pineapple"
if password == "pineapple" then
  print("Come in.")
else
  print("Wrong password.")
end
```

## elseif: many paths

```pseudo
local grade = 7
if grade >= 9 then
  print("Excellent!")
elseif grade >= 6 then
  print("Passed!")
elseif grade >= 4 then
  print("Make-up test.")
else
  print("Let's study together.")
end
```

PSEUDO tests from top to bottom and stops at the **first** true path.

## Comparisons

| Sign | Question | True example |
| --- | --- | --- |
| `==` | equal? | `3 == 3` |
| `~=` | different? | `3 ~= 4` |
| `>` / `<` | greater? less? | `5 > 2` |
| `>=` / `<=` | greater or equal? less or equal? | `5 >= 5` |

> [!atencao]
> To compare, use **two** equals signs: `==`. A single one (`=`) stores a value in a variable. And "different" is `~=` (as in Luau), not `!=`.

## and, or, not

```pseudo
local age = 14
local has_permission = true
if age >= 12 and has_permission then
  print("You can go on the field trip.")
end
if age < 6 or age > 65 then
  print("Half price.")
end
if not has_permission then
  print("Bring the permission slip.")
end
```

- `and`: both conditions must be true.
- `or`: one is enough.
- `not`: flips it (true becomes false).

## A decision in one line

To choose between two values, `if` also works inside an expression:

```pseudo
local n = 7
local kind = if n % 2 == 0 then "even" else "odd"
print(n .. " is " .. kind)
```

> [!experimente]
> Make a guessing game: pick a number from 1 to 10 with `math.random`, ask for a guess and say "correct", "it is higher" or "it is lower".

> [!professor]
> Fred's Maze (levels 6 to 8) and MetalgabuTRON's Ship (levels 6 to 8) use `if` to react to a world that changes every time: a great reason to show why decisions exist.
