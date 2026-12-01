---
titulo: Tu primer programa
grupo: comecar
ordem: 2
resumo: Escribe, ejecuta y cambia un programa en cinco minutos.
---

Un **programa** es una lista de órdenes para la computadora. Las sigue una por una, de arriba hacia abajo, sin saltarse ninguna (y sin quejarse, que ya es más que mucha gente).

## 1. Abre el editor

Abre el [Editor PSEUDO](@editor). A la izquierda está el **código**; a la derecha, la **Pantalla** (*Tela*) y, debajo, la **Salida** (*Saída*), donde aparecen los mensajes del programa.

> [!atencao]
> Por ahora los botones del editor están en portugués: **Rodar** = Ejecutar, **Parar** = Detener, **Novo** = Nuevo, **Exemplos** = Ejemplos, **Ajuda** = Ayuda. Tu código puede estar en español: elige **Español** en el selector de idioma de arriba.

## 2. Escribe una orden

Borra lo que haya en el editor y escribe:

```pseudo
escribir("¡Hola, mundo!")
```

`escribir` es una **función lista para usar**: muestra en la Salida lo que esté entre paréntesis. El texto va entre comillas para que PSEUDO sepa que es un texto y no una orden.

## 3. Ejecuta

Toca **Ejecutar** (*Rodar*) o presiona **Ctrl + Enter**. La frase aparece en la Salida.

## 4. Cambia y ejecuta otra vez

Ahora un programa con varias órdenes. Fíjate que se ejecutan en el orden en que fueron escritas:

```pseudo
escribir("Cuenta regresiva para el lanzamiento:")
escribir(3)
escribir(2)
escribir(1)
escribir("¡Despegue!")
```

## 5. Conversa con el programa

`preguntar` muestra una pregunta, espera la respuesta y devuelve lo que la persona escribió. Guardamos la respuesta en una **variable** llamada `nombre`:

```pseudo
local nombre = preguntar("¿Cómo te llamas?")
escribir("¡Hola, " .. nombre .. "! Bienvenido a PSEUDO.")
```

Los dos puntos `..` unen textos. Verás más en la lección [Variables](variaveis).

> [!experimente]
> Cambia la pregunta por "¿Cuál es tu comida favorita?" y haz que el programa responda "A mí también me encanta ..." con la respuesta.

> [!dica]
> Si algo sale mal, PSEUDO muestra un mensaje que explica qué pasó, por qué es un error y cómo corregirlo. Equivocarse es parte del trabajo: lee el mensaje con calma. Mira [Cuando hay un error](erros).

> [!professor]
> Antes de ejecutar, pide al grupo que **prediga** qué aparecerá en la Salida. Predecir y después comprobar es una de las mejores formas de aprender a leer código.
