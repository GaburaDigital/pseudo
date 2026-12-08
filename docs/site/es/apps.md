---
titulo: Cómo usar PSEUDO apps
grupo: ferramentas
ordem: 2
resumo: Arma pantallas con componentes, prográmalas y exporta una app de verdad.
---

[PSEUDO apps](@apps) es un creador de aplicaciones al estilo de App Inventor. Colocas botones, textos e imágenes en una pantalla de celular y programas qué hace cada uno, en código o en bloques. La app sale como **un único archivo HTML** que abre en cualquier celular o computadora, incluso sin internet.

> [!atencao]
> Por ahora la interfaz está en portugués; los nombres originales van entre paréntesis. En **Proyectos** puedes poner el código en español.

::: tela apps

1. **PSEUDO apps**: vuelve a la página principal del sitio.
2. **Nombre de la app**. Al lado, **Guardado** (*Salvo*) confirma que el proyecto se guardó en el navegador.
3. **Pantalla actual**: una app puede tener varias pantallas. El **+** crea una nueva; la papelera borra la actual.
4. **Diseño | Programa** (*Desenho | Programa*): colocar los componentes o programar la pantalla.
5. **Ejemplos**: apps listas para estudiar: un quiz, instrumentos musicales, una calculadora, juegos al estilo Flappy Bird y del dinosaurio, control de placas, un medidor de ruido y GPS. Al lado, **Recursos** guarda las imágenes y los sonidos de la app.
6. **Proyectos**: crear, abrir e importar proyectos, cambiar el idioma del código y la **apariencia** (Automático, Claro u Oscuro), y activar el **modo súper optimizado** para celulares más débiles.
7. **Exportar** (*Exportar*): app en HTML, archivo para IA o el proyecto.
8. **Ejecutar** (*Rodar*): prueba la app en el celular dibujado en la pantalla.
9. **Componentes** (*Componentes*): toca un componente para ponerlo en la pantalla (en la computadora también puedes arrastrarlo).
10. **El celular**: cómo va a quedar la app. Toca un componente para elegirlo.
11. **Componentes de la pantalla y Propiedades**: el árbol de la pantalla y las propiedades del componente elegido (texto, color, tamaño...).

## Programar la pantalla

::: tela apps-programa

1. **Programa**: abre el programa de la pantalla actual.
2. **Texto | Bloques**: como en el editor. En los bloques, la categoría **Componentes** trae los eventos, propiedades y acciones de cada componente de la pantalla.
3. **El programa**: cada componente es un objeto con el nombre que tiene en el diseño.
4. **Ejecutar** para probar.

Un ejemplo de programa de pantalla:

```pseudo sem-conferir sem-editor sem-blocos
local clics = 0

cuando Boton1.clic hacer
  clics += 1
  Etiqueta1.texto = "Clics: " .. clics
fin
```

- **Evento:** `cuando Componente.evento hacer ... fin`.
- **Propiedad:** `Etiqueta1.texto` para leer y `Etiqueta1.texto = "Hola"` para cambiar.
- **Acción:** `Componente:accion(...)`.
- **Pantallas:** se abre otra pantalla y se vuelve con un resultado (mira la referencia).

Todos los componentes, con propiedades, eventos y acciones, están en la [referencia de componentes](componentes).

## Exportar

| Formato | Para qué |
| --- | --- |
| **App en HTML** | Un archivo que abre en cualquier navegador, en el celular o en la computadora, incluso sin internet. Es la app lista para compartir. |
| **Archivo para IA (.md)** | Describe pantallas, componentes y programas en texto, con el proyecto al final. Se puede volver a importar. |
| **Proyecto (.pseudoapp.json)** | Para guardar, mandar a alguien o abrir en otro dispositivo. |

## Cámara, sensores y placas

- La cámara, el micrófono y la ubicación piden permiso y solo funcionan en una página segura (`https://`) o en el archivo HTML abierto en el propio dispositivo.
- El componente **Conexión** se comunica con placas como **Arduino** (cable USB, en Chrome o Edge de la computadora), **ESP32** y **micro:bit** (Bluetooth), intercambiando líneas de texto.
- El componente **ProyectoScratch** ejecuta dentro de la app un proyecto de Scratch exportado con el TurboWarp Packager.

> [!professor]
> Un buen proyecto final de grupo: cada equipo hace una pantalla de un quiz sobre otra materia, y después las pantallas se unen en una sola app.
