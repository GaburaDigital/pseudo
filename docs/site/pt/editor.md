---
titulo: Como usar o Editor (IDE)
grupo: ferramentas
ordem: 1
resumo: Um tour pelo Editor PSEUDO, botão por botão.
---

O [Editor PSEUDO](@editor) é onde você escreve, roda e corrige programas. Ele funciona no computador e no celular, e guarda o seu programa sozinho no navegador.

::: tela editor

1. **PSEUDO editor**: volta para a página principal do site.
2. **Novo**: começa um programa em branco. Antes, o editor pede confirmação e oferece **Salvar uma cópia antes** (baixa o programa atual como arquivo `.txt`).
3. **Exemplos**: programas prontos para estudar, de "Olá, mundo" a jogos como Cobrinha, Pac-Man e Invasores do Espaço. Abrir um exemplo também pede confirmação, porque troca o programa do editor.
4. **Idioma**: português, inglês ou espanhol. Trocar o idioma **traduz o programa inteiro**.
5. **Configurações**: a **aparência** (Automático, que segue o aparelho, Claro ou Escuro), o **modo super otimizado** para celulares mais fracos (veja [Em aula](em-aula#celulares-mais-fracos)) e os limites de segurança (Aula, Padrão ou Livre). Veja [Quando dá erro](erros#limites-de-seguranca).
6. **Ajuda** (ou **F1** com o cursor numa palavra): explicações com exemplos que dá para experimentar.
7. **Rodar** (ou **Ctrl + Enter**). Ao lado, **Parar** interrompe o programa.
8. **Texto | Blocos**: escreve em código ou monta com blocos. É o mesmo programa nos dois.
9. **Código**: o programa. As cores mostram o tipo de cada palavra (a legenda fica embaixo). Erros aparecem sublinhados.
10. **Painéis**: **Tela** (desenhos e jogos), **Ajuda**, **Arquivos** (o que o programa guardou com `arquivo.escreva`) e **Luau** (o programa convertido para Luau).
11. **Tela**: 480 × 360 pontos, onde a tartaruga desenha e os jogos acontecem. Clique nela para o teclado funcionar.
12. **Saída**: o que o programa escreve com `escreva` e as mensagens de erro, com o botão **Limpar**.

## O modo Blocos

::: tela editor-blocos

1. **Blocos**: liga o modo de blocos (o código continua lá, em **Texto**).
2. **Caixa de blocos**: as categorias, com as cores do Scratch, cada uma dividida em seções (por exemplo, Operadores tem Contas, Comparações, Lógica, Texto e Matemática; Entrada e saída tem a seção Arquivos). Toque numa categoria e arraste o bloco.
3. **Área de montagem**: encaixe os blocos. Para apagar, arraste o bloco de volta para a caixa.
4. **Controles**: desfazer, refazer, aumentar, diminuir e centralizar.

## Atalhos

| Tecla | O que faz |
| --- | --- |
| Ctrl + Enter | Rodar |
| F1 | Ajuda da palavra onde está o cursor |
| Ctrl + Z / Ctrl + Y | Desfazer / refazer |
| Ctrl + Espaço | Sugestões para completar a palavra (Enter aceita) |
| Tab | Aumentar o recuo da linha |

## Abrir exemplos da documentação

Os exemplos desta documentação têm o botão **Abrir no editor**: ele abre o editor já com o código, no idioma da aba escolhida. O programa que estava no editor pode ser recuperado com **Desfazer**.

```pseudo
cor_caneta("verde")
para lado = 1, 5 faca
  avance(100)
  direita(144)
fim
```

## No celular

- Os painéis viram abas: **Código**, **Tela** e **Saída**.
- Quando um programa usa o teclado, aparecem **botões de seta e espaço** embaixo da Tela.
- Para ter o editor como app, toque em **Instalar** na página principal.

> [!dica]
> O editor guarda o programa no navegador deste aparelho. Para levar para outro lugar, copie o código (Ctrl + A, Ctrl + C) ou salve um arquivo de texto.
