---
titulo: Using PSEUDO apps
grupo: ferramentas
ordem: 2
resumo: Build screens with components, program them and export a real app.
---

[PSEUDO apps](@apps) is an app builder in the style of App Inventor. You arrange buttons, labels and images on a phone screen and program what each one does, as code or blocks. The app comes out as **a single HTML file** that opens on any phone or computer, even offline.

> [!atencao]
> The builder's interface is in Portuguese for now; the Portuguese labels are in parentheses. In **Projects**, you can set the code language to English.

::: tela apps

1. **PSEUDO apps**: goes back to the site's home page.
2. **App name**. Next to it, **Saved** (*Salvo*) confirms the project was stored in the browser.
3. **Current screen**: an app can have several screens. **+** creates a new screen; the trash can deletes the current one.
4. **Design | Program** (*Desenho | Programa*): arrange the components or program the screen.
5. **Examples**: ready apps to study: a quiz, musical instruments, a calculator, Flappy Bird and dinosaur style games, a board controller, a noise meter and GPS. Next to it, **Assets** (*Recursos*) holds the app's images and sounds.
6. **Projects**: create, open and import projects, change the code language and the **appearance** (Automatic, Light or Dark), and turn on the **super optimized mode** for weaker phones.
7. **Export** (*Exportar*): HTML app, file for AI or the project.
8. **Run** (*Rodar*): tests the app on the phone drawn on screen.
9. **Components** (*Componentes*): tap a component to place it on the screen (on a computer, you can also drag it).
10. **The phone**: how the app will look. Tap a component to select it.
11. **Screen components and Properties**: the screen's tree and the selected component's properties (text, color, size...).

## Programming a screen

::: tela apps-programa

1. **Program** (*Programa*): opens the current screen's program.
2. **Text | Blocks**: as in the editor. In blocks, the **Components** category has the events, properties and actions of each component on the screen.
3. **The program**: each component is an object with the name it has in the design.
4. **Run** to test it.

An example screen program:

```pseudo sem-conferir sem-editor sem-blocos
local clicks = 0

when Button1.clicked do
  clicks += 1
  Label1.text = "Clicks: " .. clicks
end
```

- **Event:** `when Component.event do ... end`.
- **Property:** `Label1.text` to read and `Label1.text = "Hi"` to change.
- **Action:** `Component:action(...)`.
- **Screens:** `open_screen("Screen2", value)` opens another screen; `close_screen(result)` goes back.

All components, with properties, events and actions, are in the [component reference](componentes).

## Exporting

| Format | What for |
| --- | --- |
| **HTML app** | A file that opens in any browser, on phones or computers, even offline. It is the finished app to share. |
| **File for AI (.md)** | Describes screens, components and programs as text, with the project at the end. It can be imported back. |
| **Project (.pseudoapp.json)** | To keep, send to someone or open on another device. |

## Camera, sensors and boards

- Camera, microphone and location ask for permission and only work on a secure page (`https://`) or in the HTML file opened on the device itself.
- The **Connection** component talks to boards like **Arduino** (USB cable, in Chrome or Edge on a computer), **ESP32** and **micro:bit** (Bluetooth), exchanging lines of text.
- The **ScratchProject** component runs a Scratch project exported by the TurboWarp Packager inside the app.

> [!professor]
> A good final class project: each group makes one screen of a quiz about another subject, and then the screens become a single app.
