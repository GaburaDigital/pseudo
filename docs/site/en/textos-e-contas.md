---
titulo: Math and text
grupo: alunos
ordem: 2
resumo: Doing math, joining text and rolling random numbers.
---

## Math

| Sign | Operation | Example | Result |
| --- | --- | --- | --- |
| `+` | addition | `7 + 3` | `10` |
| `-` | subtraction | `7 - 3` | `4` |
| `*` | multiplication | `7 * 3` | `21` |
| `/` | division | `7 / 2` | `3.5` |
| `//` | integer division | `7 // 2` | `3` |
| `%` | remainder | `7 % 2` | `1` |
| `^` | power | `2 ^ 3` | `8` |

Math rules apply: multiplication before addition. Use parentheses to change the order.

```pseudo
local price = 12
local quantity = 3
local total = price * quantity
print("Total: " .. total)
print("With discount: " .. (total - 6))
print("Remainder after dividing by 5: " .. total % 5)
```

> [!dica]
> The remainder `%` is great for checking whether a number is even: `n % 2 == 0`.

## Joining text

The two dots `..` join texts (and numbers, which become text):

```pseudo
local name = "Gojo"
local lives = 7
print(name .. " has " .. lives .. " lives")
```

There is an easier way when the text has many pieces: write it between **backticks** and put the values in **braces**:

```pseudo
local name = "Gojo"
local lives = 7
print(`{name} has {lives} lives. Soon, {lives - 1}.`)
```

## Text and numbers do not mix

`"5" + 3` is an error in PSEUDO: one is text, the other a number. To convert:

```pseudo
local typed = "15"
local value = tonumber(typed)
print(value + 5)
print(tostring(20) .. " years")
```

This matters with `ask`, which always gives back **text**:

```pseudo
local age = tonumber(ask("How old are you?"))
print("In 10 years you will be " .. age + 10)
```

## Built-in math and text functions

```pseudo
print(math.random(1, 6))
print(math.round(3.7))
print(math.sqrt(81))
print(string.upper("shout"))
print(string.len("heart"))
print(string.replace("good morning", "morning", "night"))
```

`math.random(1, 6)` picks a number from 1 to 6, like a die. All functions are in the [function reference](funcoes-prontas).

> [!experimente]
> Write a program that rolls two dice and prints the sum. Run it several times.
