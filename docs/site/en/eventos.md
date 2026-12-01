---
titulo: Events
grupo: alunos
ordem: 7
resumo: Make the program react to keys, clicks and messages.
---

An **event** is something that happens: a key press, a click, a message. With `when ... do`, you say what to do when the event happens, like Scratch's yellow blocks.

## when start

Runs when the program starts (Scratch's "green flag"):

```pseudo
when start do
  print("Started!")
end
```

## when key

```pseudo
when key("space") do
  print("Jump!")
end

when key("up") do
  print("Going up")
end
```

Key names: `"space"`, `"up"`, `"down"`, `"left"`, `"right"`, `"enter"`, letters (`"a"`) and digits (`"7"`). In the editor, click the **Screen** first so it gets the keyboard. On phones, arrow buttons appear on screen.

## when clicked

Runs when someone clicks (or taps) the Screen:

```pseudo
local clicks = 0
when clicked do
  clicks += 1
  print("Clicks: " .. clicks)
end
```

## Messages between parts of the program

`broadcast` sends a message; `when message(...)` reacts to it. It is Scratch's "broadcast":

```pseudo
when start do
  print("Ready...")
  wait(1)
  broadcast("go")
end

when message("go") do
  print("Runner 1 is off!")
end

when message("go") do
  print("Runner 2 is off!")
end
```

`broadcast_and_wait` does the same, but waits for everyone who got the message to finish.

## Many scripts at the same time

Each `when` is a separate **script**, and they run together. That is why `wait` matters: it pauses only that script and lets the others run.

```pseudo
when start do
  repeat 3 times
    print("tick")
    wait(1)
  end
end

when start do
  wait(0.5)
  repeat 3 times
    print("tock")
    wait(1)
  end
end
```

> [!dica]
> Other events: `when timer_above(10) do` (time has passed) and `when loudness_above(50) do` (loud sound on the microphone). See the [event reference](palavras#events).

> [!professor]
> The Robot Arena brings it all together: each student's robot reacts to what its radar finds, and the final duel puts two students' programs against each other.
