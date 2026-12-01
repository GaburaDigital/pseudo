// pagina.js — monta a página de proposta: itens, escolhas, comentários, tela cheia e relatório.
"use strict";

const CHAVE = "pseudo-games-proposta-r" + RODADA;
const guardado = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } })();
const estado = { escolhas: guardado.escolhas || {}, comentarios: guardado.comentarios || {} };
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem armazenamento: segue só na memória */ } }

const reacoesGrade = (id) => `<div class="reacoes">${REACOES.map(([ex, nome]) => `<figure>${persSVG(id, ex, 132)}<figcaption>${nome}</figcaption></figure>`).join("")}</div>`;

const ITENS_R1 = [
  { secao: "Personagens", id: "pers_fred", titulo: "Fred — Labirinto", tipo: "aprovar", nota: "Hamster em bola, bochechas cheias e dentinhos. As 4 reações usadas nos jogos, mais a pose normal.", html: () => reacoesGrade("fred") },
  { secao: "Personagens", id: "pers_metalgabutron", titulo: "MetalgabuTRON — Nave e anfitrião da estação", tipo: "aprovar", nota: "Monitor de tubo com o rosto em pixel art na tela, etiqueta GBTRN, antena verde e ferro de solda.", html: () => reacoesGrade("metalgabutron") },
  { secao: "Personagens", id: "pers_gojo", titulo: "Gojo — Novelo", tipo: "aprovar", nota: "Fiz cinza rajado com peito branco. Se o Gojo de verdade tem outra cor ou marca, me diga no comentário.", html: () => reacoesGrade("gojo") },
  { secao: "Personagens", id: "pers_gabura", titulo: "Gabura — Banda", tipo: "aprovar", nota: "Cabelo e barba volumosos, óculos, camiseta verde, calça cinza e sandálias. Ajuste tom de pele e cabelo no comentário, se precisar.", html: () => reacoesGrade("gabura") },
  {
    secao: "Personagens", id: "pers_abelha", titulo: "Quem estrela o jogo do para", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Abelha nova (aviadora)", pros: ["Combina direto com flores, néctar e colmeia", "Óculos de aviadora dão um jeito próprio", "Personagem novo para a turma"], html: () => reacoesGrade("abelha") },
      { id: "B", nome: "Morcega", pros: ["Personagem que já existe no Gaburaverso", "Morcegos de verdade polinizam flores (fato para a fase)", "Asas rosa contrastam bem no fundo petróleo"], html: () => reacoesGrade("morcega") },
    ],
  },
  {
    secao: "Personagens", id: "pers_robos", titulo: "Robôs da Arena", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Mini monitores", pros: ["Parecem \"filhotes\" do MetalgabuTRON", "Tela com olhos de pixel", "Simples de animar"], svg: () => moldura("livre", [600, 200, [C.coral, C.aqua, C.lavanda].map((c, i) => `<g transform="translate(${i * 200} 0)">${roboA(c)}</g>`).join("")]) },
      { id: "B", nome: "Tanques-bolha", pros: ["Lê como robô de batalha na hora", "Canhão bem visível mostra o ângulo", "Esteiras deixam claro para onde anda"], svg: () => moldura("livre", [600, 200, [C.coral, C.aqua, C.lavanda].map((c, i) => `<g transform="translate(${i * 200} 0)">${roboB(c)}</g>`).join("")]) },
      { id: "C", nome: "Drones geométricos", pros: ["Facetados como os astros da marca", "Flutuam, então não precisam de rodas", "Visual mais \"sci-fi\""], svg: () => moldura("livre", [600, 200, [C.coral, C.aqua, C.lavanda].map((c, i) => `<g transform="translate(${i * 200} 0)">${roboC(c)}</g>`).join("")]) },
    ],
  },
  {
    secao: "Telas", id: "tela_abertura", titulo: "Abertura (só na primeira visita)", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Logo e Começar", pros: ["O logo animado original no centro", "Só o nome e um botão", "Rodapé diz se já funciona sem internet"], svg: () => moldura("pc", abertura("A")), extra: () => moldura("cel", abertura("A", false)) },
      { id: "B", nome: "MetalgabuTRON recebe", pros: ["Apresenta o anfitrião logo de cara", "Botão Pular durante a animação", "Já prepara a ideia da estação"], svg: () => moldura("pc", abertura("B")), extra: () => moldura("cel", abertura("B", false)) },
    ],
  },
  {
    secao: "Telas", id: "tela_estacao", titulo: "Estação do MetalgabuTRON (mapa dos jogos)", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "B1", nome: "Corredor com 6 portas", pros: ["Portas em violeta (portais) com o personagem dentro", "Estrelas de cada jogo embaixo da porta", "No celular, arrasta para o lado"], svg: () => moldura("pc", estacaoB1()), extra: () => moldura("cel", estacaoB1(false)) },
      { id: "B2", nome: "Estação vista de fora", pros: ["Seis módulos em volta do núcleo com o símbolo", "Mostra a estação inteira de uma vez", "Cabe no celular sem arrastar"], svg: () => moldura("pc", estacaoB2()), extra: () => moldura("cel", estacaoB2(false)) },
    ],
  },
  {
    secao: "Telas", id: "tela_fase_cel", titulo: "Tela de fase — celular em pé", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Palco em cima, blocos embaixo", pros: ["Vê o Fred e o programa ao mesmo tempo", "Gaveta de blocos embaixo, perto do polegar", "Rostinho do Fred reage no canto do palco"], svg: () => moldura("cel", faseCelA()) },
      { id: "B", nome: "Abas Fase | Programa", pros: ["Muito mais espaço para os blocos", "Palco em miniatura sempre à vista", "Botão Rodar redondo, fácil de tocar"], svg: () => moldura("cel", faseCelB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_fase_deitado", titulo: "Tela de fase — celular deitado", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Palco à esquerda", pros: ["Lê como no PC: primeiro o jogo, depois o programa", "Botões embaixo do palco"], svg: () => moldura("deitado", faseDeitadoA()) },
      { id: "B", nome: "Blocos à esquerda", pros: ["Polegar direito perto do Rodar", "Blocos ficam do lado da caixa de blocos"], svg: () => moldura("deitado", faseDeitadoB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_fase_pc", titulo: "Tela de fase — PC", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Palco grande e caixa de blocos aberta", pros: ["Blocos disponíveis sempre à vista", "Bolinhas no topo mostram as 8 fases", "Velocidade num controle deslizante"], svg: () => moldura("pc", fasePCA()) },
      { id: "B", nome: "Objetivo em cima do palco (mostrando o modo código)", pros: ["O objetivo da fase fica escrito", "No código, as palavras liberadas viram atalhos", "Linha que está rodando acende"], svg: () => moldura("pc", fasePCB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_vitoria", titulo: "Vitória", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Painel no centro", pros: ["Fred comemora em cima do painel", "Três ações claras, da mais à menos importante", "\"Ver em código\" ajuda a transição"], svg: () => moldura("cel", vitoriaA()) },
      { id: "B", nome: "Gaveta que sobe", pros: ["O palco continua à vista, com o caminho feito", "Menos interrupção entre fases"], svg: () => moldura("cel", vitoriaB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_dica", titulo: "Dica", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Personagem fala a dica", pros: ["A dica vem com voz e legenda", "O bloco certo pisca na gaveta"], svg: () => moldura("cel", dicaA()) },
      { id: "B", nome: "Cartão de dica", pros: ["Não tampa o palco", "Mostra onde encaixar o bloco (contorno tracejado)"], svg: () => moldura("cel", dicaB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_opcoes", titulo: "Opções", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Uma coluna por grupos", pros: ["Tudo numa tela só, rolando", "Mesmo padrão das opções dos jogos VR"], svg: () => moldura("cel", opcoesA()) },
      { id: "B", nome: "Abas com ícones grandes", pros: ["Alvos maiores no celular", "Botão Ouvir para testar o volume"], svg: () => moldura("cel", opcoesB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_progresso", titulo: "Progresso", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Cartões por jogo", pros: ["As 8 fases de cada jogo de uma vez", "Resumo em 4 números no topo", "Selo aparece quando fecha o jogo"], svg: () => moldura("pc", progressoA()) },
      { id: "B", nome: "Lista que abre", pros: ["Detalhe de cada fase: estrelas, tempo e modo", "Ações do relatório num painel separado"], svg: () => moldura("pc", progressoB()) },
    ],
  },
  {
    secao: "Telas", id: "tela_confirmar", titulo: "Confirmação de apagar", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Padrão Gabura", pros: ["Pergunta, duas linhas do que se perde", "Sim, apagar em Coral; Cancelar em Lima"], svg: () => moldura("livre", confirmacao("A")) },
      { id: "B", nome: "Com o MetalgabuTRON tonto", pros: ["Mesmo texto e botões", "Um toque de humor sem esconder o aviso"], svg: () => moldura("livre", confirmacao("B")) },
    ],
  },
  {
    secao: "Telas", id: "tela_relatorio", titulo: "Relatório em PDF (primeira página)", tipo: "opcoes",
    opcoes: [
      { id: "A", nome: "Fundo escuro", pros: ["Igual à identidade do jogo", "Bom para ver na tela"], svg: () => moldura("a4", relatorio("A")) },
      { id: "B", nome: "Fundo claro", pros: ["Gasta pouca tinta ao imprimir", "Usa o logo versão claro e o Verde Gabura"], svg: () => moldura("a4", relatorio("B")) },
    ],
  },
  {
    secao: "Ícone do app", id: "icone_app", titulo: "Ícone do app (favicon e PWA)", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Símbolo original", pros: ["Arquivo original do pacote, sem mudar nada", "Mesmo ícone do editor e dos apps"], svg: () => moldura("livre", iconeApp("A")) },
      { id: "B", nome: "Arco Aqua (Gaburaverso)", pros: ["Só muda a cor do arco, como a Nave", "Diferencia os jogos das outras ferramentas"], svg: () => moldura("livre", iconeApp("B")) },
      { id: "C", nome: "Original + selo de código", pros: ["Selo Lima com </> a partir de 48 px", "Na aba fica só o símbolo"], svg: () => moldura("livre", iconeApp("C")) },
    ],
  },
  {
    secao: "Palcos e ícones", id: "palcos", titulo: "Palcos dos 6 jogos", tipo: "aprovar", nota: "Como cada jogo aparece na área do palco. Laranja, azul e verde dos blocos seguem as cores do Scratch.",
    html: () => `<div class="grade-palcos">${PALCOS.map(([nome, fn]) => `<div class="quadro">${moldura("livre", [480, 360, fn(480, 360)])}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button><p class="legenda">${esc(nome)}</p></div>`).join("")}</div>`,
  },
  {
    secao: "Palcos e ícones", id: "icones", titulo: "Ícones", tipo: "aprovar", nota: "Os 12 do kit são os arquivos originais. Os novos seguem o mesmo traço de 2 px na grade de 24.",
    html: () => {
      const kit = Object.keys(ICONES_KIT), novos = Object.keys(NOVOS);
      const cel = (n, tag) => `<div class="ic"><span class="ic-desenho">${iconeSVG(n, 32, tag === "kit" ? C.lima : C.aqua)}</span><span class="ic-nome">${n.replace(/_/g, " ")}</span><span class="tag ${tag}">${tag === "kit" ? "original" : "novo"}</span></div>`;
      return `<div class="grade-icones">${kit.map((n) => cel(n, "kit")).join("")}${novos.map((n) => cel(n, "novo")).join("")}</div>`;
    },
  },
];

// Rodada 2: só o que faltava aprovar (Gabura) e o ajuste pedido (Fred cinza com branco)
function comGabura(v, fn) { const antes = GABURA_VARIANTE; GABURA_VARIANTE = v; try { return fn(); } finally { GABURA_VARIANTE = antes; } }
const gaburaOpcao = (v) => () => comGabura(v, () => reacoesGrade("gabura") + `<div class="quadro" style="margin-top:10px">${moldura("livre", [480, 360, palcoBanda(480, 360)])}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button><p class="legenda">Na Banda do Gabura</p></div>`);
const APROVADO_R1 = [
  ["MetalgabuTRON, Gojo, Abelha aviadora", "aprovados"], ["Robôs da Arena", "A — Mini monitores"],
  ["Abertura", "B — MetalgabuTRON recebe"], ["Estação", "B2 — vista de fora"],
  ["Fase no celular em pé / deitado / PC", "A / A / A"], ["Vitória", "A — painel no centro"], ["Dica", "B — cartão"],
  ["Opções", "B — abas com ícones"], ["Progresso", "B — lista que abre"], ["Confirmação", "A — padrão Gabura"],
  ["Relatório PDF", "B — fundo claro"], ["Ícone do app", "C — original + selo de código"], ["Palcos e ícones", "aprovados"],
];
const ITENS_R2 = [
  {
    secao: "Gabura", id: "pers_gabura", titulo: "Gabura — nova proposta", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Rosto mochi", pros: ["Rosto oval achatado, nada de bola", "Óculos redondos e cabelo em cortina, partido no meio", "Barba cheia com bigode macio"], html: gaburaOpcao("A") },
      { id: "B", nome: "Quadradinho de brinquedo", pros: ["Cabeça de cantos arredondados, cara de action figure", "Óculos retangulares", "Mechas longas caindo na frente dos ombros"], html: gaburaOpcao("B") },
      { id: "C", nome: "Facetado", pros: ["Cantos chanfrados, como os astros da marca", "Óculos hexagonais", "Barba em facetas com sombra chapada"], html: gaburaOpcao("C") },
    ],
  },
  { secao: "Ajustes", id: "pers_fred", titulo: "Fred — pelo cinza com branco", tipo: "aprovar", nota: "Corpo e orelhas cinza, rosto e barriga brancos, patinhas rosadas.", html: () => reacoesGrade("fred") + `<div class="quadro" style="margin-top:10px;max-width:520px">${moldura("livre", [480, 360, palcoLabirinto(480, 360)])}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button></div>` },
];
// Rodada 3: Gabura A (rosto mochi) mais gordinho, em dois níveis
function comGordura(nv, fn) { const a = GABURA_GORDURA, v = GABURA_VARIANTE; GABURA_GORDURA = nv; GABURA_VARIANTE = "A"; try { return fn(); } finally { GABURA_GORDURA = a; GABURA_VARIANTE = v; } }
const gordinhoOpcao = (nv) => () => comGordura(nv, () => reacoesGrade("gabura") + `<div class="quadro" style="margin-top:10px">${moldura("livre", [480, 360, palcoBanda(480, 360)])}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button><p class="legenda">Na Banda do Gabura</p></div>`);
const ITENS_R3 = [
  {
    secao: "Gabura", id: "pers_gabura", titulo: "Gabura — rosto mochi, mais gordinho", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A1", nome: "Gordinho", pros: ["Barriga redonda e rosto um pouco mais largo", "Bochechas maiores"], html: gordinhoOpcao(1) },
      { id: "A2", nome: "Bem gordinho", pros: ["Barriga e rosto bem cheios", "Silhueta de \"bolinha\" mais fofa"], html: gordinhoOpcao(2) },
    ],
  },
];
// Rodada 4: Papi substitui o Gabura na Banda (cachorro laranja peludo, olhos arregalados, meio ciborgue)
function comPapi(v, fn) { const a = PAPI_VARIANTE; PAPI_VARIANTE = v; try { return fn(); } finally { PAPI_VARIANTE = a; } }
const crachaPapi = () => `<svg viewBox="0 0 120 120" width="96" height="96"><circle cx="60" cy="60" r="54" fill="#173244" stroke="${C.aqua}" stroke-width="5"/><clipPath id="cr${PAPI_VARIANTE}"><circle cx="60" cy="60" r="51"/></clipPath><g clip-path="url(#cr${PAPI_VARIANTE})"><g transform="translate(-24 4) scale(.84)">${PERS.papi("normal")}</g></g></svg>`;
const papiOpcao = (v) => () => comPapi(v, () => reacoesGrade("papi") + `<div class="quadro" style="margin-top:10px">${moldura("livre", [480, 360, palcoBanda(480, 360, "papi")])}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button><p class="legenda">Na Banda do Papi</p></div><div style="display:flex;align-items:center;gap:12px;margin-top:10px">${crachaPapi()}<span class="nota" style="margin:0">Crachá do personagem na tela da fase</span></div>`);
const ITENS_R4 = [
  {
    secao: "Papi", id: "pers_papi", titulo: "Papi — cachorro laranja, peludo, meio ciborgue", tipo: "opcoes", larga: true,
    opcoes: [
      { id: "A", nome: "Meio rosto de metal", pros: ["Placa de metal num lado da cabeça, com rebites", "Um olho arregalado e um olho biônico que muda com a reação", "Orelha de metal com antena e uma pata mecânica"], html: papiOpcao("A") },
      { id: "B", nome: "Músico biônico", pros: ["Todo peludo, com os dois olhos arregalados", "Fone com equalizador, microfone e coleira de luzes", "Braço biônico segurando a baqueta: combina com a banda"], html: papiOpcao("B") },
      { id: "C", nome: "Corpo de robô", pros: ["Cabeça peluda sobre um chassi de metal com alto-falante", "Braços e pernas mecânicos, gola de pelo no pescoço", "Rabo de cabo com plugue na ponta"], html: papiOpcao("C") },
    ],
  },
  { secao: "Papi", id: "papi_nome", titulo: "Nome do jogo", tipo: "opcoes", opcoes: [
    { id: "1", nome: "Banda do Papi", pros: ["Curto, segue o padrão dos outros jogos"], svg: () => moldura("livre", [320, 120, `<rect width="320" height="120" rx="14" fill="#0f2230"/>` + t(160, 72, "Banda do Papi", { s: 34, f: "Baloo", w: 800, a: "middle" })]) },
    { id: "2", nome: "Papi e a banda das funções", pros: ["Diz o conteúdo (funções) no nome"], svg: () => moldura("livre", [320, 120, `<rect width="320" height="120" rx="14" fill="#0f2230"/>` + t(160, 66, "Papi e a banda", { s: 28, f: "Baloo", w: 800, a: "middle" }) + t(160, 96, "das funções", { s: 20, f: "Baloo", w: 700, a: "middle", c: C.aqua })]) },
  ] },
];
// Rodada 5: só o Papi A com as orelhas mais abertas
const papiAntes = () => { const o = PAPI_ORELHA; PAPI_ORELHA = 14; try { return persSVG("papi", "normal", 260); } finally { PAPI_ORELHA = o; } };
const ITENS_R5 = [
  { secao: "Papi", id: "pers_papi", titulo: "Papi A — orelhas mais abertas", tipo: "aprovar", nota: "Meio rosto de metal, agora com as orelhas viradas para fora.", html: () => comPapi("A", () => `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:10px"><figure style="margin:0;text-align:center"><div class="nota" style="margin:0">Antes</div>${papiAntes()}</figure><figure style="margin:0;text-align:center"><div class="nota" style="margin:0">Agora</div>${persSVG("papi", "normal", 260)}</figure></div>` + papiOpcao("A")()) },
];
// Rodada 6: Arena dos robôs
const cenaArena = (o, w = 480, h = 420) => moldura("livre", [w, h, arenaCena(w, h, o)]);
const quadroCheio = (svg, leg) => `<div class="quadro">${svg}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button>${leg ? `<p class="legenda">${leg}</p>` : ""}</div>`;
const ITENS_R6 = [
  { secao: "Arena", id: "arena_chao", titulo: "A arena (vista de cima)", tipo: "opcoes", larga: true, opcoes: [
    { id: "A", nome: "Quadra de treino", pros: ["Grade discreta: ajuda a estimar distâncias", "A mais limpa para ler os robôs"], html: () => quadroCheio(cenaArena({ estilo: "A" })) },
    { id: "B", nome: "Ringue holográfico", pros: ["Piso de hexágonos e borda Aqua", "Cantos em Lima, cara de videogame"], html: () => quadroCheio(cenaArena({ estilo: "B" })) },
    { id: "C", nome: "Estádio com torcida", pros: ["Mini monitores torcendo em volta", "Mais festa; a quadra continua limpa"], html: () => quadroCheio(cenaArena({ estilo: "C" })) },
  ] },
  { secao: "Arena", id: "arena_itens", titulo: "Itens para estratégias criativas", tipo: "opcoes", larga: true,
    nota: "Ideias para lutas mais divertidas: o escaneamento e as balas não atravessam caixas, e quem pega a bateria recupera energia. Também dá para esconder, emboscar ou correr atrás da bateria.",
    opcoes: [
      { id: "A", nome: "Caixas para se esconder", pros: ["Bloqueiam o escaneamento e os tiros", "Estratégias: emboscada, esconde-esconde"], html: () => quadroCheio(cenaArena({ estilo: "A", itens: "A" }, 420, 380)) },
      { id: "B", nome: "Bateria de energia", pros: ["Aparece de tempos em tempos no mapa", "Estratégia: correr até ela com mover() e x(), y()"], html: () => quadroCheio(cenaArena({ estilo: "A", itens: "B" }, 420, 380)) },
      { id: "C", nome: "Caixas e bateria", pros: ["Mais caminhos para vencer", "As fases ensinam um item de cada vez"], html: () => quadroCheio(cenaArena({ estilo: "A", itens: "AB" }, 420, 380)) },
    ] },
  { secao: "Robôs", id: "arena_advs", titulo: "Adversários: Alvo, Pião, Corredor e Tanque", tipo: "opcoes", larga: true, opcoes: [
    { id: "A", nome: "Cor + acessório", pros: ["Cada um tem uma peça que conta o jeito de lutar", "Fácil de reconhecer de longe na arena"], html: () => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${ADVERSARIOS.map((a) => cartaoRobo(robo(a, "A"), a.nome, a.jeito)).join("")}</div>` },
    { id: "B", nome: "Só cor e rosto", pros: ["Todos com o mesmo corpo do seu robô", "Mais simples e uniforme"], html: () => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${ADVERSARIOS.map((a) => cartaoRobo(robo(a, "B"), a.nome, a.jeito)).join("")}</div>` },
  ] },
  { secao: "Robôs", id: "arena_mk2", titulo: "Chefe: MetalgabuTRON Mk II", tipo: "opcoes", larga: true, opcoes: [
    { id: "A", nome: "Blindado", pros: ["Preto e dourado, rosto vermelho", "Dois canhões nos ombros"], html: () => `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><svg viewBox="-10 0 220 200" width="200" height="190">${mk2("A")}</svg>${["normal", "tonto"].map((e) => `<svg viewBox="-10 0 220 200" width="110" height="105">${mk2("A", e)}</svg>`).join("")}</div>${quadroCheio(cenaArena({ mk: "A" }, 420, 380))}` },
    { id: "B", nome: "De esteira", pros: ["Base larga de tanque", "Parece pesado e imparável"], html: () => `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><svg viewBox="-10 0 220 200" width="200" height="190">${mk2("B")}</svg>${["normal", "tonto"].map((e) => `<svg viewBox="-10 0 220 200" width="110" height="105">${mk2("B", e)}</svg>`).join("")}</div>${quadroCheio(cenaArena({ mk: "B" }, 420, 380))}` },
    { id: "C", nome: "Voador", pros: ["Propulsores e redoma de vidro", "Anda mais rápido que os outros"], html: () => `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><svg viewBox="-10 0 220 200" width="200" height="190">${mk2("C")}</svg>${["normal", "tonto"].map((e) => `<svg viewBox="-10 0 220 200" width="110" height="105">${mk2("C", e)}</svg>`).join("")}</div>${quadroCheio(cenaArena({ mk: "C" }, 420, 380))}` },
  ] },
  { secao: "Ângulos", id: "arena_angulos", titulo: "Ícone de ângulos: o que aparece ao clicar", tipo: "opcoes", larga: true,
    nota: "O ícone fica no canto da arena (embaixo, à direita). 0° = direita, 90° = cima, 180° = esquerda, 270° = baixo.",
    opcoes: [
      { id: "A", nome: "Transferidor no seu robô", pros: ["Círculo de ângulos em volta do robô", "Mostra o ângulo até o adversário escaneado"], html: () => quadroCheio(cenaArena({ ajuda: "A" }, 440, 400)) },
      { id: "B", nome: "Ângulos na arena", pros: ["0°, 90°, 180°, 270° nas bordas e diagonais no centro", "Não cobre os robôs"], html: () => quadroCheio(cenaArena({ ajuda: "B" }, 440, 400)) },
      { id: "C", nome: "Cartão de direções", pros: ["Um cartão no canto com o círculo e exemplos", "A arena fica livre"], html: () => quadroCheio(cenaArena({ ajuda: "C" }, 440, 400)) },
    ] },
];
if (RODADA === 6) APROVADO_R1.unshift(["Robôs", "estilo A — mini monitores"], ["Papi", "A, orelhas abertas — Banda do Papi"]);
if (RODADA === 3) APROVADO_R1.unshift(["Fred cinza com branco", "aprovado"]);
if (RODADA === 5) APROVADO_R1.unshift(["Nome do jogo 5", "Banda do Papi"], ["Gabura", "A2 — rosto mochi, bem gordinho (fica no Gaburaverso; sai da Banda)"], ["Fred cinza com branco", "aprovado"]);
if (RODADA === 4) APROVADO_R1.unshift(["Gabura", "A2 — rosto mochi, bem gordinho (fica no Gaburaverso; sai da Banda)"], ["Fred cinza com branco", "aprovado"]);
const ITENS = RODADA === 6 ? ITENS_R6 : RODADA === 5 ? ITENS_R5 : RODADA === 4 ? ITENS_R4 : RODADA === 3 ? ITENS_R3 : RODADA === 2 ? ITENS_R2 : ITENS_R1;

// ---------- montar ----------
function quadroHTML(svg) { return `<div class="quadro">${svg}<button class="bt ter cheia" data-cheia>${iconeSVG("tela_cheia", 18)}<span>Tela cheia</span></button></div>`; }
function itemHTML(it) {
  const com = esc(estado.comentarios[it.id] || "");
  let corpo = "";
  if (it.tipo === "aprovar") {
    const ok = estado.escolhas[it.id] === "aprovado";
    corpo = `<p class="nota">${esc(it.nota || "")}</p>${it.html()}<div class="acoes"><button class="bt ${ok ? "acao" : "sec"}" data-aprovar="${it.id}">${iconeSVG("check", 18)}<span>${ok ? "Aprovado" : "Aprovar"}</span></button></div>`;
  } else {
    corpo = `<div class="opcoes ${it.larga ? "larga" : ""}">${it.opcoes.map((op) => {
      const esc1 = estado.escolhas[it.id] === op.id;
      const visual = op.html ? `<div class="quadro solto">${op.html()}</div>` : quadroHTML(op.svg()) + (op.extra ? `<div class="mini">${quadroHTML(op.extra())}</div>` : "");
      return `<article class="opcao ${esc1 ? "escolhida" : ""}" data-op="${op.id}"><header><span class="letra">${op.id}</span><h4>${esc(op.nome)}</h4></header>${visual}<ul>${op.pros.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><button class="bt ${esc1 ? "acao" : "sec"}" data-escolher="${it.id}" data-valor="${op.id}">${iconeSVG("check", 18)}<span>${esc1 ? "Escolhida" : "Escolher"}</span></button></article>`;
    }).join("")}</div>`;
  }
  return `<section class="item" id="${it.id}"><h3>${esc(it.titulo)}</h3>${corpo}<label class="comentario"><span>Comentário</span><textarea data-comentario="${it.id}" rows="2" placeholder="O que mudar, juntar ou tirar">${com}</textarea></label></section>`;
}
function montar() {
  const raiz = document.getElementById("itens");
  let secaoAtual = "", html = "";
  ITENS.forEach((it) => {
    if (it.secao !== secaoAtual) { secaoAtual = it.secao; html += `<h2 class="secao" id="s-${secaoAtual.replace(/\W+/g, "-")}">${esc(secaoAtual)}</h2>`; }
    html += itemHTML(it);
  });
  if (RODADA >= 2) html += `<h2 class="secao" id="s-aprovado">Já aprovado</h2><section class="item"><ul class="aprovados">${APROVADO_R1.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join("")}</ul></section>`;
  raiz.innerHTML = html;
  document.getElementById("nav").innerHTML = [...new Set(ITENS.map((i) => i.secao))].map((s) => `<a href="#s-${s.replace(/\W+/g, "-")}">${esc(s)}</a>`).join("") + (RODADA >= 2 ? `<a href="#s-aprovado">Já aprovado</a>` : "") + `<a href="#relatorio">Relatório</a>`;
  atualizarRelatorio();
}
function redesenharItem(id) {
  const it = ITENS.find((i) => i.id === id), el = document.getElementById(id);
  const novo = document.createElement("div"); novo.innerHTML = itemHTML(it);
  el.replaceWith(novo.firstElementChild);
  atualizarRelatorio();
}

// ---------- relatório ----------
function textoRelatorio() {
  const linhas = [`PSEUDO games — proposta de interface, rodada ${RODADA}`, `Data: ${new Date().toLocaleDateString("pt-BR")}`, ""];
  let sec = "";
  ITENS.forEach((it) => {
    if (it.secao !== sec) { sec = it.secao; linhas.push(`[${sec}]`); }
    const v = estado.escolhas[it.id];
    let r;
    if (it.tipo === "aprovar") r = v === "aprovado" ? "aprovado" : "sem resposta";
    else { const op = it.opcoes.find((o) => o.id === v); r = op ? `escolhida ${op.id} (${op.nome})` : "sem escolha"; }
    linhas.push(`- ${it.titulo}: ${r}`);
    const c = (estado.comentarios[it.id] || "").trim();
    if (c) linhas.push(`  Comentário: ${c}`);
  });
  const faltam = ITENS.filter((it) => !estado.escolhas[it.id]).length;
  linhas.push("", faltam ? `Faltam ${faltam} de ${ITENS.length} itens.` : "Todos os itens respondidos.");
  return linhas.join("\n");
}
function atualizarRelatorio() {
  const el = document.getElementById("texto-relatorio");
  if (el) el.textContent = textoRelatorio();
  const feitos = ITENS.filter((it) => estado.escolhas[it.id]).length;
  const p = document.getElementById("contagem");
  if (p) p.textContent = `${feitos} de ${ITENS.length}`;
}
async function copiar() {
  const txt = textoRelatorio(), bt = document.getElementById("bt-copiar");
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    ta.remove();
  }
  bt.querySelector("span").textContent = ok ? "Copiado" : "Selecione o texto e copie";
  setTimeout(() => (bt.querySelector("span").textContent = "Copiar relatório"), 2200);
}

// ---------- tela cheia ----------
let ultimoFoco = null;
function abrirCheia(quadro) {
  const svg = quadro.querySelector("svg.desenho") || quadro.querySelector("svg");
  const tela = document.getElementById("tela-cheia");
  tela.querySelector(".conteudo").innerHTML = svg.outerHTML;
  tela.hidden = false; ultimoFoco = document.activeElement;
  tela.querySelector("[data-fechar]").focus();
  document.body.style.overflow = "hidden";
}
function fecharCheia() {
  const tela = document.getElementById("tela-cheia");
  if (tela.hidden) return;
  tela.hidden = true; tela.querySelector(".conteudo").innerHTML = "";
  document.body.style.overflow = "";
  if (ultimoFoco) ultimoFoco.focus();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.escolher) { const id = b.dataset.escolher; estado.escolhas[id] = estado.escolhas[id] === b.dataset.valor ? undefined : b.dataset.valor; if (!estado.escolhas[id]) delete estado.escolhas[id]; salvar(); redesenharItem(id); }
  else if (b.dataset.aprovar) { const id = b.dataset.aprovar; if (estado.escolhas[id]) delete estado.escolhas[id]; else estado.escolhas[id] = "aprovado"; salvar(); redesenharItem(id); }
  else if (b.hasAttribute("data-cheia")) abrirCheia(b.closest(".quadro"));
  else if (b.hasAttribute("data-fechar")) fecharCheia();
  else if (b.id === "bt-copiar") copiar();
});
document.addEventListener("input", (e) => {
  const ta = e.target.closest("textarea[data-comentario]");
  if (!ta) return;
  estado.comentarios[ta.dataset.comentario] = ta.value; salvar(); atualizarRelatorio();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharCheia(); });
montar();
