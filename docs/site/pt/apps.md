---
titulo: Como usar o PSEUDO apps
grupo: ferramentas
ordem: 2
resumo: Monte telas com componentes, programe e exporte um app de verdade.
---

O [PSEUDO apps](@apps) é um criador de aplicativos no estilo do App Inventor. Você arruma botões, textos e imagens numa tela de celular e programa o que cada um faz, em código ou em blocos. O app sai como **um único arquivo HTML** que abre em qualquer celular ou computador, mesmo sem internet.

::: tela apps

1. **PSEUDO apps**: volta para a página principal do site.
2. **Nome do app**. Ao lado, o aviso **Salvo** confirma que o projeto foi guardado no navegador.
3. **Tela atual**: um app pode ter várias telas. O **+** cria uma tela nova; a lixeira apaga a tela atual.
4. **Desenho | Programa**: arrumar os componentes ou programar a tela.
5. **Exemplos**: apps prontos para estudar: quiz, instrumentos musicais, calculadora, jogos no estilo Flappy Bird e dinossauro, controle de placa, medidor de barulho e GPS. Ao lado, **Recursos** guarda as imagens e os sons do app.
6. **Projetos**: criar, abrir e importar projetos, trocar o idioma do código, a **aparência** (Automático, Claro ou Escuro) e ligar o **modo super otimizado** para celulares mais fracos.
7. **Exportar**: app em HTML, arquivo para IA ou o projeto.
8. **Rodar**: testa o app no celular desenhado na tela.
9. **Componentes**: toque num componente para colocá-lo na tela (no computador, também dá para arrastar).
10. **O celular**: como o app vai ficar. Toque num componente para escolhê-lo.
11. **Componentes da tela e Propriedades**: a árvore da tela e as propriedades do componente escolhido (texto, cor, tamanho...).

## Programar a tela

::: tela apps-programa

1. **Programa**: abre o programa da tela atual.
2. **Texto | Blocos**: como no editor. Nos blocos, a categoria **Componentes** traz os eventos, propriedades e ações de cada componente da tela.
3. **O programa**: cada componente é um objeto com o nome dado no desenho.
4. **Rodar** para testar.

Um exemplo de programa de tela:

```pseudo sem-conferir sem-editor sem-blocos
local cliques = 0

quando Botao1.clicado faca
  cliques += 1
  Rotulo1.texto = "Cliques: " .. cliques
fim
```

- **Evento:** `quando Componente.evento faca ... fim`.
- **Propriedade:** `Rotulo1.texto` para ler e `Rotulo1.texto = "Oi"` para mudar.
- **Ação:** `Componente:acao(...)`, por exemplo `Aviso1:alerta("Pronto!")`.
- **Telas:** `abrir_tela("Tela2", valor)` abre outra tela; `fechar_tela(resultado)` volta.

Todos os componentes, com propriedades, eventos e ações, estão na [referência de componentes](componentes).

## Exportar

| Formato | Para quê |
| --- | --- |
| **App em HTML** | Um arquivo que abre em qualquer navegador, no celular ou no computador, mesmo sem internet. É o app pronto para compartilhar. |
| **Arquivo para IA (.md)** | Descreve telas, componentes e programas em texto, com o projeto no fim. Dá para importar de volta. |
| **Projeto (.pseudoapp.json)** | Para guardar, mandar para alguém ou abrir em outro aparelho. |

## Câmera, sensores e placas

- Câmera, microfone e localização pedem permissão e só funcionam em página segura (`https://`) ou no arquivo HTML aberto no próprio aparelho.
- O componente **Conexao** conversa com placas como **Arduino** (cabo USB, no Chrome ou Edge do computador), **ESP32** e **micro:bit** (Bluetooth), trocando linhas de texto.
- O componente **ProjetoScratch** roda um projeto do Scratch exportado pelo TurboWarp Packager dentro do app.

> [!professor]
> Um bom projeto final de turma: cada grupo faz uma tela de um quiz sobre outra disciplina, e depois as telas viram um app só.
