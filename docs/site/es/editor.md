---
titulo: Cómo usar el Editor (IDE)
grupo: ferramentas
ordem: 1
resumo: Un recorrido por el Editor PSEUDO, botón por botón.
---

El [Editor PSEUDO](@editor) es donde escribes, ejecutas y corriges programas. Funciona en la computadora y en el celular, y guarda tu programa solo, en el navegador.

> [!atencao]
> Por ahora la interfaz del editor está en portugués; los nombres originales van entre paréntesis. Tu código puede estar en español: elige **Español** en el selector de idioma.

::: tela editor

1. **PSEUDO editor**: vuelve a la página principal del sitio.
2. **Nuevo** (*Novo*): empieza un programa en blanco. Antes, el editor pide confirmación y ofrece **Guardar una copia antes** (*Salvar uma cópia antes*), que descarga el programa actual como archivo `.txt`.
3. **Ejemplos** (*Exemplos*): programas listos para estudiar, desde "Hola, mundo" hasta juegos como la Serpiente, Pac-Man e Invasores del Espacio. Abrir un ejemplo también pide confirmación, porque cambia el programa del editor.
4. **Idioma**: portugués, inglés o español. Cambiar el idioma **traduce todo el programa**.
5. **Configuración**: la **apariencia** (Automático, que sigue al dispositivo, Claro u Oscuro), el **modo súper optimizado** para celulares más débiles (mira [En clase](em-aula#celulares-mas-debiles)) y los límites de seguridad (Clase, Normal o Libre). Mira [Cuando hay un error](erros#limites-de-seguridad).
6. **Ayuda** (*Ajuda*, o **F1** con el cursor sobre una palabra): explicaciones con ejemplos para probar.
7. **Ejecutar** (*Rodar*, o **Ctrl + Enter**). Al lado, **Detener** (*Parar*) interrumpe el programa.
8. **Texto | Bloques** (*Texto | Blocos*): escribe código o arma con bloques. Es el mismo programa en los dos.
9. **Código**: el programa. Los colores muestran el tipo de cada palabra (la leyenda está abajo). Los errores aparecen subrayados.
10. **Paneles**: **Pantalla** (*Tela*: dibujos y juegos), **Ayuda**, **Archivos** (*Arquivos*: lo que el programa guardó con `archivo.escribir`) y **Luau** (el programa convertido a Luau).
11. **Pantalla**: 480 × 360 puntos, donde dibuja la tortuga y pasan los juegos. Haz clic en ella para que funcione el teclado.
12. **Salida** (*Saída*): lo que el programa escribe con `escribir` y los mensajes de error, con el botón **Limpiar**.

## El modo Bloques

::: tela editor-blocos

1. **Bloques**: activa el modo de bloques (el código sigue ahí, en **Texto**).
2. **Caja de bloques**: las categorías, con los colores de Scratch, cada una dividida en secciones (por ejemplo, Operadores tiene Cuentas, Comparaciones, Lógica, Texto y Matemáticas; Entrada y salida tiene la sección Archivos). Toca una categoría y arrastra el bloque.
3. **Área de armado**: encaja los bloques. Para borrar uno, arrástralo de vuelta a la caja.
4. **Controles**: deshacer, rehacer, acercar, alejar y centrar.

## Atajos

| Tecla | Qué hace |
| --- | --- |
| Ctrl + Enter | Ejecutar |
| F1 | Ayuda de la palabra donde está el cursor |
| Ctrl + Z / Ctrl + Y | Deshacer / rehacer |
| Ctrl + Espacio | Sugerencias para completar la palabra (Enter acepta) |
| Tab | Aumentar la sangría de la línea |

## Abrir ejemplos de la documentación

Los ejemplos de esta documentación tienen el botón **Abrir en el editor**: abre el editor con el código, en el idioma de la pestaña elegida. El programa que estaba en el editor se recupera con **Deshacer**.

```pseudo
color_lapiz("verde")
para lado = 1, 5 hacer
  avanzar(100)
  derecha(144)
fin
```

## En el celular

- Los paneles se vuelven pestañas: **Código**, **Pantalla** y **Salida**.
- Cuando un programa usa el teclado, aparecen **botones de flechas y espacio** debajo de la Pantalla.
- Para tener el editor como app, toca **Instalar** en la página principal.

> [!dica]
> El editor guarda el programa en el navegador de este dispositivo. Para llevarlo a otro lugar, copia el código (Ctrl + A, Ctrl + C) o guarda un archivo de texto.
