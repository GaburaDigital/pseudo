---
titulo: Your first program
grupo: comecar
ordem: 2
resumo: Write, run and change a program in five minutes.
---

A **program** is a list of instructions for the computer. It follows them one at a time, top to bottom, without skipping any (and without complaining, which is more than most people do).

## 1. Open the editor

Open the [PSEUDO Editor](@editor). The **code** is on the left; on the right there is the **Screen** (*Tela*) and, below it, the **Output** (*Saída*), where the program's messages appear.

> [!atencao]
> The editor's buttons are in Portuguese for now: **Rodar** = Run, **Parar** = Stop, **Novo** = New, **Exemplos** = Examples, **Ajuda** = Help. Your code can be in English: choose **English** in the language selector at the top.

## 2. Write an instruction

Erase whatever is in the editor and type:

```pseudo
print("Hello, world!")
```

`print` is a **built-in function**: it shows whatever is inside the parentheses in the Output. The text goes between quotes so PSEUDO knows it is text, not an instruction.

## 3. Run it

Tap **Run** (*Rodar*) or press **Ctrl + Enter**. The sentence shows up in the Output.

## 4. Change it and run again

Now a program with several instructions. Notice they run in the order they were written:

```pseudo
print("Countdown to launch:")
print(3)
print(2)
print(1)
print("Liftoff!")
```

## 5. Talk to the program

`ask` shows a question, waits for the person to answer and gives back what they typed. We keep the answer in a **variable** called `name`:

```pseudo
local name = ask("What is your name?")
print("Hi, " .. name .. "! Welcome to PSEUDO.")
```

The two dots `..` join texts. You will see more in the [Variables](variaveis) lesson.

> [!experimente]
> Change the question to "What is your favorite food?" and make the program answer "I love ... too" with the answer.

> [!dica]
> If something goes wrong, PSEUDO shows a message explaining what happened, why it is an error and how to fix it. Mistakes are part of the job: read the message calmly. See [When there is an error](erros).

> [!professor]
> Before running, ask the class to **predict** what will appear in the Output. Predicting and then checking is one of the best ways to learn to read code.
