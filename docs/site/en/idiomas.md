---
titulo: Three languages
grupo: comecar
ordem: 4
resumo: Write in Portuguese, English or Spanish, and translate with one tap.
---

Every PSEUDO program can be written in **Portuguese**, **English** or **Spanish**. The first line says which:

| Language | First line | Example |
| --- | --- | --- |
| Portuguese | `--!idioma pt` | `se pontos > 10 entao` |
| English | `--!language en` | `if pontos > 10 then` |
| Spanish | `--!idioma es` | `si pontos > 10 entonces` |

If the first line is missing, the editor uses the language chosen in the selector at the top.

## Translating a program

In the editor, change the language in the selector at the top: the whole program is translated instantly. The **language's words** change (`if` becomes `se`), but **the names you created** stay the same (a variable `score` is still `score`), and so do texts in quotes and comments.

```pseudo
local score = 0
for round = 1, 3 do
  score += round * 10
end
if score > 50 then
  print("High score!")
else
  print("Almost there.")
end
```

## No accents in the code

In Portuguese and Spanish, the language's words are written **without accents**: `entao`, `funcao`, `entonces`, `funcion`. That way programs work on any keyboard. Names you create must also have no accents. Inside quotes, accents are fine: `"Posición: 1º"`.

## A Spanish detail

In Spanish, "and" is **y** and "or" is **o**, letters many people use as variable names (`x`, `y`...). So in Spanish PSEUDO, the operators are written **`y&`** and **`o|`**:

```pseudo
local x = 5
if x > 0 and x < 10 then
  print("between 1 and 9")
end
```

Look at the **ES** tab of this example.

## What about Luau?

English PSEUDO is practically **Luau**, Roblox's language, plus a few Scratch shortcuts (`repeat 3 times`, `forever`, `when start do`). In the editor, the **Luau** tab shows the program converted to plain Luau, ready to copy. See [Export to Luau](luau).

All the words in the three languages are in the [keyword reference](palavras).
