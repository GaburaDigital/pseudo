---
titulo: Integrar PSEUDO
grupo: tecnicos
ordem: 1
resumo: Pon un lenguaje sencillo y seguro dentro de tu juego o app web.
---

El motor de PSEUDO es un intérprete en JavaScript, pequeño (unos 130 KB) y **seguro**: el código del estudiante nunca se convierte en `eval`, no ve la página, la red ni los archivos, y solo hace lo que tú permitas. Se ejecuta en porciones por cuadro, así que el juego nunca se congela.

## Archivos

| Archivo | Para qué |
| --- | --- |
| `pseudo.js` | Script clásico: crea `window.Pseudo`. |
| `pseudo.mjs` | Módulo ES: `import { Pseudo } from "./pseudo.mjs"`. |
| `pseudo.debug.mjs` | El mismo código, legible (para estudiar o depurar). |
| `pseudo-editor.js` | Editor de código (CodeMirror 6) + motor + tortuga, pantalla, sonido y archivos. |
| `pseudo_runtime.luau` | Apoyo para el Luau exportado. |

Están en la carpeta `dist/` del repositorio [gaburadigital/pseudo](https://github.com/gaburadigital/pseudo) y se pueden cargar desde jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/gaburadigital/pseudo@main/dist/pseudo.js"></script>
```

## En 30 segundos

```html
<script src="pseudo.js"></script>
<script>
  const vm = Pseudo.create({
    lang: "es",                    // idioma cuando el código no tiene --!idioma
    limits: "aula",                // aula (clase) | padrao (normal) | livre (libre)
    extensions: [miExtension],     // lo que el estudiante puede hacer en tu juego
    host: { print: (t) => console.log(t), error: (d) => mostrar(d.text) },
  });
  const errores = vm.load(codigoDelEstudiante);   // [] = sin errores
  if (!errores.length) vm.start();
  function cuadro(dt) { vm.step(dt); }             // llámalo en el bucle del juego (dt en segundos)
</script>
```

## El bucle del juego

```js
let ultimo = performance.now();
function bucle(t) {
  const dt = Math.min(0.1, (t - ultimo) / 1000);
  ultimo = t;
  if (vm.running) vm.step(dt);   // una porción del código del estudiante
  actualizarFisica(dt);          // tu juego
  dibujar();                     // tu juego
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
```

- **2D (canvas):** mira `exemplos/jogo-canvas.html` en el repositorio.
- **3D (three.js, WebXR):** igual; llama a `vm.step(dt)` dentro de `renderer.setAnimationLoop`.
- **Teclas:** `vm.emit("key", "space")`. Nombres: `space`, `up`, `down`, `left`, `right`, `enter`, letras y dígitos.
- **Clic en un objeto:** `vm.emit("clicked", "puerta")`. El estudiante escribe `cuando clic("puerta") hacer`.

## Seguridad

- El estudiante solo puede llamar a la biblioteca estándar y a las extensiones que registraste. **Todo lo que la extensión hace, el estudiante lo puede hacer**: no expongas funciones peligrosas (por ejemplo, `fetch` con una dirección libre).
- Para mostrar textos del estudiante, usa `textContent`, nunca `innerHTML`.
- Los límites protegen contra bucles sin fin y exceso de memoria:

| Límite | aula | padrao | livre |
| --- | --- | --- | --- |
| Vueltas de bucle sin `esperar` | 100 000 | 1 000 000 | sin límite |
| Profundidad de llamadas | 100 | 200 | 1 000 |
| Elementos en una tabla | 10 000 | 100 000 | 1 000 000 |
| Caracteres en un texto | 100 000 | 1 000 000 | 10 000 000 |
| Clones | 100 | 300 | 1 000 |

Usa `maxLimits: "aula"` para que el usuario no pueda elegir un modo más suelto.

> [!sabia]
> Los PSEUDO games están hechos exactamente así: cada juego es una extensión (mover, escanear, disparar...) y el motor ejecuta el programa del estudiante en porciones, dentro del bucle del juego.

Próximos pasos: la [API completa](api), cómo crear [extensiones](extensoes) y cómo [exportar a Luau](luau).
