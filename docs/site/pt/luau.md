---
titulo: Exportar para Luau
grupo: tecnicos
ordem: 4
resumo: Todo programa PSEUDO vira Luau legível, para o Roblox ou para o seu motor.
---

O inglês do PSEUDO já é quase Luau. Ao exportar, o motor gera **Luau puro e legível**, em qualquer idioma de origem. No editor, a aba **Luau** mostra o resultado ao vivo, com a opção **Portátil** ou **Roblox**.

```pseudo
local pontos = 0
quando tecla("espaco") faca
  pontos += 1
  escreva(`Pontos: {pontos}`)
fim
```

No código, use `Pseudo.toLuau(codigo, { target: "portable" })` ou `{ target: "roblox" }`.

## O runtime

Quando o programa usa eventos, esperas ou funções de texto com acento, a primeira linha do Luau é `local Pseudo = require("./pseudo_runtime")` e a última é `Pseudo.run()`. Copie o arquivo `pseudo_runtime.luau` para a mesma pasta. Ele escolhe o modo sozinho:

| Modo | Quando | Como funciona |
| --- | --- | --- |
| `roblox` | existe `task.wait` | Usa `task.spawn` e `task.wait`. |
| `loop` | Luau puro (linha de comando) | `Pseudo.run()` roda tudo com relógio simulado. |
| `host` | você define `Pseudo.mode = "host"` | O seu motor chama `Pseudo.step(dt)` a cada quadro e `Pseudo.emit("key", "space")`. |

Para outra plataforma (por exemplo, a Godot com uma extensão Luau), preencha `Pseudo.adapter` (`ask`, `clone`, `deleteClone`) e use o modo `host`.

## Diferenças conhecidas

- No PSEUDO, `"5" + 3` é erro (para ensinar tipos). O Luau converte o texto para número.
- `#texto` conta bytes nos dois, como no Luau. Para contar letras com acento, use `texto.tamanho`.
- `tipo_de(x)` devolve os nomes do Luau (`"number"`, `"string"`...) em qualquer idioma.

> [!sabia]
> Os testes do projeto rodam o Luau gerado no **Luau oficial** e comparam a saída com a do interpretador do PSEUDO, programa por programa.
