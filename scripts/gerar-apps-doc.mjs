// Gera docs/APPS.md a partir do catálogo de componentes (rode depois de `npm test`).
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const M = createRequire(import.meta.url)("../node_modules/.cache-apps.cjs");
const L = [];
L.push("# PSEUDO apps", "");
L.push("Montador de apps no estilo do App Inventor: você arruma componentes nas telas e programa cada tela em PSEUDO (texto ou blocos). O app sai como **um único arquivo HTML** que funciona no celular e no computador, sem internet.", "");
L.push("## Como funciona", "");
L.push("- **Telas**: cada tela tem uma árvore de componentes e o seu programa. O app abre na primeira tela.");
L.push("- **Organização**: caixas verticais, horizontais e em grade (como no App Inventor). Tamanhos: `auto`, `cheia` (preenche), pixels (`120`) ou porcentagem (`50%`).");
L.push("- **Programa**: os componentes são objetos com o nome dado no montador.", "");
L.push("```lua", "--!idioma pt", "local n = 0", "", "quando Botao1.clicado faca", "    n += 1", '    Rotulo1.texto = "Cliques: " .. n', "    Desenho1:circulo(40, 40, 10, verdadeiro)", "fim", "```", "");
L.push("- Evento: `quando Componente.evento faca ... fim` (só dispara para aquele componente).");
L.push("- Propriedade: `Componente.propriedade` (ler) e `Componente.propriedade = valor` (mudar). Valores errados viram uma mensagem amigável (PS-E021), sem travar o app.");
L.push("- Ação: `Componente:acao(...)`. Ações que esperam (alerta, perguntar, nota) pausam só aquele roteiro.");
L.push("- Telas: `abrir_tela(\"Tela2\", valor)`, `fechar_tela(resultado)`, `valor_inicial()`; na tela que volta, `quando Tela1.voltou faca` e `Tela1.resultado`.");
L.push("- Os nomes de eventos, propriedades e ações existem em pt, en e es; trocar o idioma do projeto traduz o código de todas as telas.", "");
L.push("## Arquivos", "");
L.push("- **App em HTML**: página única com o runtime (cerca de 180 KB) e o projeto dentro. Imagens e sons vão embutidos.");
L.push("- **Arquivo para IA (.md)**: descreve telas, componentes, programas (PSEUDO e Luau) e traz o projeto em JSON no fim. Dá para importar de volta.");
L.push("- **Projeto (.pseudoapp.json)**: formato `pseudo-app` versão 1.");
L.push("- Os projetos ficam salvos no navegador (IndexedDB).", "");
L.push("## Apps de exemplo", "");
L.push("No montador, botão **Exemplos**. Cada exemplo abre como um projeto novo (o atual continua salvo).", "");
for (const e of M.EXEMPLOS_APPS) L.push(`- **${e.titulo}**: ${e.descricao} Aprende: ${e.aprende}.`);
L.push("");
L.push("## Blocos nos apps", "");
L.push("A caixa de blocos dos apps tem a categoria **Componentes** (para cada componente da tela: eventos, mudar e ler propriedades, ações) e esconde o que não faz sentido num app: `quando clicado` sem componente (é o clique no ator do Scratch), clones e volume do microfone. O código com eles continua valendo. Funcionam nos apps: `quando inicio`, `quando tecla(...)`, `quando mensagem(...)`/`envie`, `espere`, `escreva` (aparece na Saída do montador), `pergunte` (abre uma janelinha), matemática, texto, listas e tempo. Cada bloco da caixa é testado dentro de um app de verdade (`tests/navegador/trechos.mjs`).", "");
L.push("## Avisos de desempenho", "");
L.push(`Nada é bloqueado. O montador avisa quando: uma tela passa de ${M.LIMITES.componentesPorTela} componentes; um temporizador dispara a cada menos de ${M.LIMITES.intervaloMinimo} ms; um recurso passa de ${Math.round(M.LIMITES.recursoBytes / 1024)} KB; os recursos somam mais de ${M.LIMITES.recursosBytes / 1048576} MB. Imagens grandes são diminuídas ao enviar (lado maior até 1280 px).`, "");
L.push("## Componentes", "");
for (const cat of M.CATEGORIAS) {
  const tipos = M.TIPOS.filter((t) => t.categoria === cat.id);
  if (!tipos.length) continue;
  L.push(`### ${cat.names.pt}`, "");
  for (const t of tipos) {
    L.push(`#### ${t.names.pt} (${t.names.en} / ${t.names.es})`, "");
    L.push(t.dica + (t.visivel ? "" : " Não aparece na tela."), "");
    if (t.props.length) {
      L.push("| Propriedade (pt / en / es) | Tipo | Inicial |", "|---|---|---|");
      for (const d of t.props) L.push(`| \`${d.names.pt}\` / \`${d.names.en}\` / \`${d.names.es}\` | ${d.tipo}${d.leitura ? " (só leitura)" : ""}${d.opcoes ? ": " + d.opcoes.map(([v]) => v).join(", ") : ""} | ${d.soPrograma ? "(programa)" : "`" + JSON.stringify(d.padrao) + "`"} |`);
      L.push("");
    }
    if (t.eventos.length) L.push("Eventos: " + t.eventos.map((e) => `\`${M.NOMES_EVENTO[e].pt}\` (${M.DICA_EVENTO[e]})`).join("; "), "");
    if (t.metodos.length) {
      L.push("Ações:", "");
      for (const m of t.metodos) L.push(`- \`${m.names.pt}(${m.args.map((a) => a.pt).join(", ")})\` / \`${m.names.en}\` / \`${m.names.es}\`${m.retorna ? " → devolve valor" : ""}: ${m.dica}`);
      L.push("");
    }
  }
}
L.push("## Câmera, microfone, sensores e placas", "");
L.push("- **Permissões:** câmera, microfone e GPS pedem permissão ao navegador. Só funcionam em página segura: `https://` ou o arquivo HTML aberto no próprio aparelho. Dentro de pré-visualizações embutidas (como o artefato do Claude) o navegador pode bloquear: teste pelo HTML exportado.");
L.push("- **iPhone:** inclinação e bússola pedem permissão no primeiro toque na tela (ou chame `Acelerometro1:pedir_permissao()` num botão). O iPhone não tem Bluetooth nem USB para páginas.");
L.push("- **Mapa:** usa OpenStreetMap (precisa de internet para os mapas; o crédito aparece no canto). O Leaflet só entra no HTML exportado se o app tiver um Mapa.");
L.push("- **Placas:** a conexão troca **linhas de texto**. `Conexao1:enviar(\"LED 1\")` manda `LED 1` + quebra de linha; cada linha que a placa manda dispara `quando Conexao1.recebeu` uma vez, em ordem (nenhuma se perde), com o texto em `Conexao1.ultima_linha`. Conecte dentro de um `quando Botao.clicado` (o navegador exige um toque para abrir a janela de escolha).");
L.push("  - **Arduino (cabo USB):** Chrome ou Edge no computador (e alguns Android). `Serial.begin(9600)` e `Serial.println(...)`; a velocidade tem que ser a mesma de `velocidade_serial`.");
L.push("  - **ESP32 (Bluetooth):** o serviço UART do Bluetooth (Nordic UART, `6E400001-B5A3-F393-E0A9-E50E24DCCA9E`). No Arduino IDE: Exemplos > ESP32 BLE Arduino > BLE_uart.");
L.push("  - **micro:bit (Bluetooth):** no MakeCode, adicione a extensão Bluetooth, use `bluetooth iniciar serviço UART` e `ao receber dados bluetooth (nova linha)`; envie com `bluetooth escrever linha`. Desative o pareamento obrigatório (\"No Pairing Required\") nas configurações do projeto.");
L.push("  - O app descobre sozinho qual característica do Bluetooth recebe e qual envia, por isso funciona com ESP32 e micro:bit (que usam os papéis trocados).");
L.push("- **Projeto Scratch:** exporte no [TurboWarp Packager](https://packager.turbowarp.org/) como **HTML**, envie em Recursos e escolha no componente. O app usa a VM do projeto (`window.vm`): `Scratch1:iniciar()` (bandeira verde), `Scratch1:enviar(\"pular\")` (transmita), `Scratch1:variavel(\"pontos\")`, `Scratch1:mudar_variavel(\"pontos\", 0)`; quando o Scratch transmite uma mensagem, dispara `quando Scratch1.recebeu` com `Scratch1.ultima_mensagem`.", "");
L.push("### Programa do Arduino para o exemplo \"Controle de placa\"", "");
L.push("```cpp", M.SKETCH_ARDUINO.trimEnd(), "```", "");
L.push("## Embutir o runtime", "");
L.push("```html", '<div id="app" style="position:fixed;inset:0"></div>', '<script src="pseudo-apps-runtime.js"></script>', "<script>PseudoApps.rodar(document.getElementById(\"app\"), projeto);</script>", "```", "");
L.push("`PseudoApps.rodar` devolve um `AppRunner` com `parar()`. Para usar componentes em outro host (Godot, Roblox), siga o mesmo modelo: cada componente é um `PObjeto` (propriedades com get/set) e os eventos são `vm.emit(evento, objeto)`.", "");
writeFileSync("docs/APPS.md", L.join("\n"));
console.log("docs/APPS.md", L.length, "linhas");
