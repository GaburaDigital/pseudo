---
titulo: Lists and tables
grupo: alunos
ordem: 6
resumo: Keep many values in a single variable.
---

When you have many similar values (the class's grades, the items in a backpack, the flowers in a garden), instead of many variables, use a **list**.

## Creating a list

Items go between braces, separated by commas:

```pseudo
local backpack = {"notebook", "pencil", "snack"}
print(backpack[1])
print(backpack[3])
print("Items: " .. #backpack)
```

- `backpack[1]` is the **first** item. In PSEUDO (and in Luau), lists start at **1**, not 0.
- `#backpack` tells how many items the list has.

## Adding and removing items

```pseudo
local queue = {"Ana", "Bia"}
table.insert(queue, "Caio")
table.insert(queue, 1, "Davi")
local first = table.remove(queue, 1)
print(first .. " was served.")
print("In line: " .. table.concat(queue, ", "))
```

| Function | What it does |
| --- | --- |
| `table.insert(l, value)` | Adds at the end. |
| `table.insert(l, position, value)` | Adds at the position. |
| `table.remove(l, position)` | Removes and returns the item (no position: the last one). |
| `table.sort(l)` | Puts it in order. |
| `table.concat(l, ", ")` | Joins everything into one text. |
| `table.contains(l, value)` | Says whether the value is in the list. |
| `table.pick(l)` | A random item. |

## Going through the list

To visit every item, use `for` with `ipairs`. In each round, `i` is the position and `fruit` is the item:

```pseudo
local fruits = {"apple", "banana", "grape"}
for i, fruit in ipairs(fruits) do
  print(i .. ". " .. fruit)
end
```

You can also use a regular `for` with `#`:

```pseudo
local grades = {7, 9, 6, 10}
local sum = 0
for i = 1, #grades do
  sum += grades[i]
end
print("Average: " .. sum / #grades)
```

## Tables with names (records)

A table can also keep values by **name** instead of position, like a record card:

```pseudo
local character = {name = "Papi", species = "dog", energy = 100}
character.energy -= 30
print(character.name .. " has " .. character.energy .. " energy")
```

To visit every field, use `pairs`:

```pseudo
local prices = {bread = 1, milk = 5, cheese = 12}
for product, price in pairs(prices) do
  print(product .. ": $" .. price)
end
```

## A list of lists

A board is a list of rows, and each row is a list:

```pseudo
local board = {
  {"X", "O", "X"},
  {" ", "X", "O"},
  {"O", " ", "X"},
}
print("Center: " .. board[2][2])
```

> [!experimente]
> Make a list of 5 names and use `table.pick` to choose who presents the project.

> [!professor]
> The Bee's For Loop uses lists from level 7 on ("The gardener's list") and adds values up in level 8, which measures the nectar of 6 flowers.
