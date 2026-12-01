---
titulo: Eventos
grupo: alunos
ordem: 7
resumo: Haz que el programa reaccione a teclas, clics y mensajes.
---

Un **evento** es algo que pasa: una tecla presionada, un clic, un mensaje. Con `cuando ... hacer`, dices qué hacer cuando ocurre el evento, como los bloques amarillos de Scratch.

## cuando inicio

Se ejecuta cuando empieza el programa (la "bandera verde" de Scratch):

```pseudo
cuando inicio hacer
  escribir("¡Empezó!")
fin
```

## cuando tecla

```pseudo
cuando tecla("espacio") hacer
  escribir("¡Salto!")
fin

cuando tecla("arriba") hacer
  escribir("Subiendo")
fin
```

Nombres de las teclas: `"espacio"`, `"arriba"`, `"abajo"`, `"izquierda"`, `"derecha"`, `"enter"`, letras (`"a"`) y números (`"7"`). En el editor, haz clic en la **Pantalla** antes, para que reciba el teclado. En el celular aparecen botones de flechas en la pantalla.

## cuando clic

Se ejecuta cuando alguien hace clic (o toca) la Pantalla:

```pseudo
local clics = 0
cuando clic hacer
  clics += 1
  escribir("Clics: " .. clics)
fin
```

## Mensajes entre partes del programa

`enviar` manda un mensaje; `cuando mensaje(...)` reacciona a él. Es el "enviar mensaje" de Scratch:

```pseudo
cuando inicio hacer
  escribir("Preparados...")
  esperar(1)
  enviar("largada")
fin

cuando mensaje("largada") hacer
  escribir("¡Salió el corredor 1!")
fin

cuando mensaje("largada") hacer
  escribir("¡Salió el corredor 2!")
fin
```

`enviar_y_esperar` hace lo mismo, pero espera a que terminen todos los que recibieron el mensaje.

## Varios guiones al mismo tiempo

Cada `cuando` es un **guion** separado, y todos avanzan juntos. Por eso `esperar` es importante: pausa solo ese guion y deja avanzar a los demás.

```pseudo
cuando inicio hacer
  repetir 3 veces
    escribir("tic")
    esperar(1)
  fin
fin

cuando inicio hacer
  esperar(0.5)
  repetir 3 veces
    escribir("tac")
    esperar(1)
  fin
fin
```

> [!dica]
> Otros eventos: `cuando cronometro_mayor(10) hacer` (pasó el tiempo) y `cuando volumen_mayor(50) hacer` (sonido fuerte en el micrófono). Mira la [referencia de eventos](palavras#eventos).

> [!professor]
> La Arena de los robots junta todo: el robot de cada estudiante reacciona a lo que encuentra su radar, y el duelo final enfrenta los programas de dos estudiantes.
