---
titulo: Using the Editor (IDE)
grupo: ferramentas
ordem: 1
resumo: A tour of the PSEUDO Editor, button by button.
---

The [PSEUDO Editor](@editor) is where you write, run and fix programs. It works on computers and phones, and saves your program in the browser automatically.

> [!atencao]
> The editor's interface is in Portuguese for now; the Portuguese labels are in parentheses below. Your code can be in English: choose **English** in the language selector.

::: tela editor

1. **PSEUDO editor**: goes back to the site's home page.
2. **New** (*Novo*): starts a blank program. First the editor asks for confirmation and offers **Save a copy first** (*Salvar uma cópia antes*), which downloads the current program as a `.txt` file.
3. **Examples** (*Exemplos*): ready-made programs to study, from "Hello, world" to games like Snake, Pac-Man and Space Invaders. Opening an example also asks for confirmation, because it replaces the program in the editor.
4. **Language**: Portuguese, English or Spanish. Changing the language **translates the whole program**.
5. **Settings**: the **appearance** (Automatic, which follows the device, Light or Dark), the **super optimized mode** for weaker phones (see [In class](em-aula#weaker-phones)) and the safety limits (Class, Default or Free). See [When there is an error](erros#safety-limits).
6. **Help** (*Ajuda*, or **F1** with the cursor on a word): explanations with examples you can try.
7. **Run** (*Rodar*, or **Ctrl + Enter**). Next to it, **Stop** (*Parar*) interrupts the program.
8. **Text | Blocks** (*Texto | Blocos*): type code or build with blocks. It is the same program in both.
9. **Code**: the program. Colors show the kind of each word (the legend is at the bottom). Errors are underlined.
10. **Panels**: **Screen** (*Tela*: drawings and games), **Help**, **Files** (*Arquivos*: what the program saved with `file.write`) and **Luau** (the program converted to Luau).
11. **Screen**: 480 × 360 points, where the turtle draws and games happen. Click it so the keyboard works.
12. **Output** (*Saída*): what the program writes with `print` and error messages, with a **Clear** button.

## Blocks mode

::: tela editor-blocos

1. **Blocks**: turns on blocks mode (the code is still there, under **Text**).
2. **Block toolbox**: the categories, with Scratch's colors, each split into sections (for example, Operators has Arithmetic, Comparisons, Logic, Text and Math; Input & output has the Files section). Tap a category and drag a block.
3. **Workspace**: snap the blocks together. To delete one, drag it back to the toolbox.
4. **Controls**: undo, redo, zoom in, zoom out and center.

## Shortcuts

| Key | What it does |
| --- | --- |
| Ctrl + Enter | Run |
| F1 | Help for the word under the cursor |
| Ctrl + Z / Ctrl + Y | Undo / redo |
| Ctrl + Space | Suggestions to complete the word (Enter accepts) |
| Tab | Indent the line |

## Opening examples from the docs

Examples in these docs have an **Open in the editor** button: it opens the editor with the code, in the language of the chosen tab. The program that was in the editor can be recovered with **Undo**.

```pseudo
pencolor("green")
for side = 1, 5 do
  forward(100)
  right(144)
end
```

## On phones

- The panels become tabs: **Code**, **Screen** and **Output**.
- When a program uses the keyboard, **arrow and space buttons** appear below the Screen.
- To have the editor as an app, tap **Install** on the home page.

> [!dica]
> The editor keeps the program in this device's browser. To take it elsewhere, copy the code (Ctrl + A, Ctrl + C) or save a text file.
