---
titulo: When there is an error
grupo: alunos
ordem: 9
resumo: How to read error messages and fix your program.
---

Everyone who codes makes mistakes, every day. What changes with experience is how fast you **find and fix** them. PSEUDO helps with messages that explain the problem.

## Parts of a message

When something goes wrong, a box appears with:

1. **A short joke**, to remind you mistakes are normal.
2. **What happened**: on which line and what PSEUDO expected to find.
3. **Why it is an error**: the rule that was broken.
4. **How to fix it**: what to do.
5. **A tip** so it does not happen again.
6. **The equivalent Luau error**, for those curious about the professional world.

The problem spot is underlined in the code. Often there is also a **one-tap fix** button.

## Common errors

| The message talks about | Likely cause | How to solve |
| --- | --- | --- |
| missing `end` | You opened `if`, `for`, `repeat` or `function` and did not close it. | Each block needs its own `end`. Indentation helps you see which one is open. |
| a name that does not exist | You used a variable before creating it, or spelled it differently. | Create it with `local` first; check upper and lower case. |
| mixed types | Math between text and a number, like `"5" + 3`. | Convert with `tonumber` or `tostring`. |
| `!=` | You used the "not equal" from other languages. | In PSEUDO it is `~=`. |
| unclosed text | You forgot the closing `"`. | Close the quotes on the same line. |
| loop too long | A loop with no end and no `wait`. | Check the stop condition or add a `wait`. |

## How to hunt a bug

1. **Read the whole message** and go to the line it points to (the error is usually on it or just before).
2. **Say the program out loud**, one line at a time, as if you were the computer.
3. **Add `print`** in a few places to see the variables' values.
4. **Change one thing at a time** and run again.

```pseudo
local total = 0
for i = 1, 3 do
  total += i * 10
  print("round " .. i .. ", total = " .. total)
end
```

## Safety limits

So the device does not freeze, the editor has three limit modes (in the settings button):

| Mode | Rounds without `wait` | For whom |
| --- | --- | --- |
| Class | 100 thousand | beginner classes: the error shows up quickly |
| Default | 1 million | normal use |
| Free | no limit (only the Stop button) | heavy programs |

> [!professor]
> Turn errors into a lesson: show a program with a deliberate mistake and ask the class to read the message and suggest a fix before running again.
