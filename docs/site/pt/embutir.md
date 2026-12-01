---
titulo: Embutir o PSEUDO
grupo: tecnicos
ordem: 1
resumo: Coloque uma linguagem simples e segura dentro do seu jogo ou app web.
---

O motor do PSEUDO é um interpretador em JavaScript, pequeno (cerca de 130 KB) e **seguro**: o código do aluno nunca vira `eval`, não enxerga a página, a rede ou os arquivos, e só faz o que você permitir. Ele roda em fatias por quadro, então o jogo nunca trava.

## Arquivos

| Arquivo | Para quê |
| --- | --- |
| `pseudo.js` | Script clássico: cria `window.Pseudo`. |
| `pseudo.mjs` | Módulo ES: `import { Pseudo } from "./pseudo.mjs"`. |
| `pseudo.debug.mjs` | O mesmo código, legível (para estudar ou depurar). |
| `pseudo-editor.js` | Editor de código (CodeMirror 6) + motor + tartaruga, tela, som e arquivos. |
| `pseudo_runtime.luau` | Apoio para o Luau exportado. |

Eles estão na pasta `dist/` do repositório [gaburadigital/pseudo](https://github.com/gaburadigital/pseudo) e podem ser usados pelo jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/gaburadigital/pseudo@main/dist/pseudo.js"></script>
```

## Em 30 segundos

```html
<script src="pseudo.js"></script>
<script>
  const vm = Pseudo.create({
    lang: "pt",                  // idioma quando o código não tem --!idioma
    limits: "aula",              // aula | padrao | livre
    extensions: [minhaExtensao], // o que o aluno pode fazer no seu jogo
    host: { print: (t) => console.log(t), error: (d) => mostrar(d.text) },
  });
  const erros = vm.load(codigoDoAluno);   // [] = sem erros
  if (!erros.length) vm.start();
  function quadro(dt) { vm.step(dt); }      // chame no loop do jogo (dt em segundos)
</script>
```

## O laço do jogo

```js
let ultimo = performance.now();
function loop(t) {
  const dt = Math.min(0.1, (t - ultimo) / 1000);
  ultimo = t;
  if (vm.running) vm.step(dt);   // uma fatia do código do aluno
  atualizarFisica(dt);           // o seu jogo
  desenhar();                    // o seu jogo
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

- **2D (canvas):** veja `exemplos/jogo-canvas.html` no repositório.
- **3D (three.js, WebXR):** igual; chame `vm.step(dt)` dentro de `renderer.setAnimationLoop`.
- **Teclas:** `vm.emit("key", "space")`. Nomes: `space`, `up`, `down`, `left`, `right`, `enter`, letras e dígitos.
- **Clique num objeto:** `vm.emit("clicked", "porta")`. O aluno escreve `quando clicado("porta") faca`.

## Segurança

- O aluno só chama a biblioteca padrão e as extensões que você registrou. **Tudo o que a extensão faz, o aluno pode fazer**: não exponha funções perigosas (por exemplo, `fetch` com endereço livre).
- Para mostrar textos do aluno, use `textContent`, nunca `innerHTML`.
- Os limites protegem contra laços sem fim e memória demais:

| Limite | aula | padrao | livre |
| --- | --- | --- | --- |
| Voltas de laço sem `espere` | 100 000 | 1 000 000 | sem limite |
| Profundidade de chamadas | 100 | 200 | 1 000 |
| Itens numa tabela | 10 000 | 100 000 | 1 000 000 |
| Caracteres num texto | 100 000 | 1 000 000 | 10 000 000 |
| Clones | 100 | 300 | 1 000 |

Use `maxLimits: "aula"` para que o usuário não possa escolher um modo mais solto.

> [!sabia]
> Os PSEUDO games são feitos exatamente assim: cada jogo é uma extensão (mover, escanear, atirar...) e o motor roda o programa do aluno em fatias, dentro do laço do jogo.

Próximos passos: a [API completa](api), como criar [extensões](extensoes) e como [exportar para Luau](luau).
