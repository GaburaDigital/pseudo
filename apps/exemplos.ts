// Apps de exemplo do PSEUDO apps. Cada um vira um projeto novo ao ser aberto.
// O código é escrito em português e traduzido na hora se o projeto estiver em en/es.

import PseudoAPI, { type Lang } from "../src/index.js";
import { TIPO } from "./componentes.js";
import { novoId, propsIniciais, type Componente, type Projeto, type TelaApp } from "./modelo.js";
import { extensaoParaChecar } from "./executar.js";

// ------------------------------------------------------------
// Ajudantes para montar projetos em poucas linhas
// ------------------------------------------------------------
function c(tipo: string, nome: string, props: Record<string, any> = {}, filhos?: Componente[]): Componente {
  const def = TIPO.get(tipo)!;
  const x: Componente = { id: novoId(), tipo, nome, props: { ...propsIniciais(def), ...props } };
  if (def.container) x.filhos = filhos ?? [];
  return x;
}
function tela(nome: string, props: Record<string, any>, filhos: Componente[], codigo: string): TelaApp {
  return { id: novoId(), nome, raiz: c("Screen", nome, { title: nome, ...props }, filhos), codigo, modo: "blocos" };
}
function projeto(nome: string, descricao: string, telas: TelaApp[], lang: Lang): Projeto {
  const p: Projeto = { formato: "pseudo-app", versao: 1, id: novoId(), nome, idioma: "pt", descricao, telas, recursos: [], criado: Date.now(), alterado: Date.now() };
  if (lang !== "pt") {
    for (const t of p.telas) {
      const r = PseudoAPI.translate(t.codigo, lang, { extensions: [extensaoParaChecar(t, "pt")] });
      if (r.ok && r.value) t.codigo = r.value;
    }
    p.idioma = lang;
  }
  return p;
}

// cores Gaburaverso
const NOITE = "#0c1a24", LIMA = "#8fd651", AQUA = "#4fd6d0", VIOLETA = "#7b4fd6", LUAR = "#f6f3fa", CORAL = "#ff7a6b";

// ------------------------------------------------------------
// 1. Quiz de eletrônica (duas telas, lista de perguntas, banco local)
// ------------------------------------------------------------
function quiz(lang: Lang): Projeto {
  const inicio = tela("Inicio", { background: NOITE, align_h: "centro", align_v: "centro", gap: 18, padding: 24 }, [
    c("Label", "Titulo", { text: "Quiz de Eletrônica", text_color: LIMA, font_size: 30, bold: true, text_align: "centro" }),
    c("Label", "Subtitulo", { text: "10 perguntas sobre circuitos.\nQuantas você acerta?", text_color: AQUA, font_size: 17, text_align: "centro" }),
    c("Button", "BotaoComecar", { text: "Começar", background: LIMA, text_color: NOITE, font_size: 20, bold: true, shape: "pilula", style: "elevado", icon: "play", width: "220" }),
    c("Label", "Recorde", { text: "Recorde: 0", text_color: "#c9b6ff", font_size: 15, text_align: "centro" }),
    c("TinyDB", "Banco", { namespace: "quiz" }),
    c("Notifier", "Aviso"),
  ], `--!idioma pt
-- Tela inicial: mostra o recorde e abre as perguntas.

quando inicio faca
    Recorde.texto = "Recorde: " .. Banco:pegar("recorde", 0) .. " de 10"
fim

quando BotaoComecar.clicado faca
    abrir_tela("Perguntas")
fim

-- Quando a tela de perguntas fecha, ela devolve os pontos em Inicio.resultado
quando Inicio.voltou faca
    local pontos = para_numero(Inicio.resultado) ou 0
    se pontos > Banco:pegar("recorde", 0) entao
        Banco:guardar("recorde", pontos)
        Aviso:alerta("Novo recorde: " .. pontos .. "!")
    fim
    Recorde.texto = "Recorde: " .. Banco:pegar("recorde", 0) .. " de 10"
fim
`);
  const opcao = (n: number) => c("Button", "Opcao" + n, { text: "Opção " + n, background: AQUA, text_color: NOITE, font_size: 17, width: "cheia", style: "elevado" });
  const perguntas = tela("Perguntas", { background: NOITE, gap: 12, padding: 18 }, [
    c("HorizontalArrangement", "Topo", { align_v: "centro" }, [
      c("Label", "Progresso", { text: "Pergunta 1 de 10", text_color: "#c9b6ff", font_size: 14, width: "cheia" }),
      c("Label", "Pontos", { text: "Pontos: 0", text_color: LIMA, font_size: 14, bold: true }),
    ]),
    c("Label", "Pergunta", { text: "Pergunta", text_color: LUAR, font_size: 22, bold: true, padding: 8 }),
    c("VerticalArrangement", "Opcoes", { gap: 10 }, [opcao(1), opcao(2), opcao(3), opcao(4)]),
    c("Sound", "Som1", { instrument: "8bit", volume: 60 }),
    c("Notifier", "Aviso1"),
  ], `--!idioma pt
-- Cada pergunta: {texto, {4 opções}, número da opção certa}
local perguntas = {
    {"Qual componente limita a corrente que passa por um LED?", {"Resistor", "Capacitor", "Diodo", "Botão"}, 1},
    {"Qual é a unidade da resistência elétrica?", {"Volt", "Ohm", "Ampère", "Watt"}, 2},
    {"Pela Lei de Ohm, a tensão (V) é igual a:", {"R ÷ I", "I ÷ R", "R × I", "R + I"}, 3},
    {"No LED, a perna mais comprida é o:", {"Cátodo (−)", "Ânodo (+)", "Terra", "Emissor"}, 2},
    {"Qual componente armazena carga elétrica?", {"Resistor", "LDR", "Potenciômetro", "Capacitor"}, 4},
    {"Um resistor com as faixas marrom, preto e vermelho vale:", {"1 kΩ", "100 Ω", "10 kΩ", "12 Ω"}, 1},
    {"Num circuito em série, a corrente é:", {"Dividida entre os ramos", "Zero no último componente", "A mesma em todos os componentes", "Maior no primeiro componente"}, 3},
    {"O LDR muda a sua resistência conforme:", {"A temperatura", "A luz", "O som", "A umidade"}, 2},
    {"A potência elétrica (P) é calculada por:", {"V ÷ I", "R × R", "I ÷ V", "V × I"}, 4},
    {"No Arduino Uno, qual destes pinos faz PWM (analogWrite)?", {"9", "2", "4", "7"}, 1},
}
local atual = 1
local pontos = 0
local botoes = {Opcao1, Opcao2, Opcao3, Opcao4}

-- Mostra a pergunta atual nos rótulos e botões
local funcao mostrar()
    local p = perguntas[atual]
    Progresso.texto = \`Pergunta {atual} de {#perguntas}\`
    Pergunta.texto = p[1]
    para i = 1, 4 faca
        botoes[i].texto = p[2][i]
    fim
fim

local funcao responder(escolha)
    local p = perguntas[atual]
    se escolha == p[3] entao
        pontos += 1
        Aviso1:mostrar("Certo!")
        Som1:nota("do5", 0.15)
    senao
        Aviso1:mostrar("Era: " .. p[2][p[3]])
        Som1:nota("do3", 0.3)
    fim
    Pontos.texto = "Pontos: " .. pontos
    atual += 1
    se atual > #perguntas entao
        Aviso1:alerta(\`Fim! Você acertou {pontos} de {#perguntas}.\`)
        fechar_tela(pontos)
    senao
        mostrar()
    fim
fim

quando inicio faca
    mostrar()
fim

quando Opcao1.clicado faca
    responder(1)
fim

quando Opcao2.clicado faca
    responder(2)
fim

quando Opcao3.clicado faca
    responder(3)
fim

quando Opcao4.clicado faca
    responder(4)
fim
`);
  return projeto("Quiz de Eletrônica", "Quiz com 10 perguntas de eletrônica básica. Mostra acertos, guarda o recorde no aparelho e usa duas telas.", [inicio, perguntas], lang);
}

// ------------------------------------------------------------
// 2. Instrumentos (botões que tocam notas; escolher instrumento; tocar música)
// ------------------------------------------------------------
function instrumentos(lang: Lang): Projeto {
  const notas: [string, string, string][] = [["NotaDo", "Dó", "#e53935"], ["NotaRe", "Ré", "#fb8c00"], ["NotaMi", "Mi", "#fdd835"], ["NotaFa", "Fá", "#43a047"],
    ["NotaSol", "Sol", "#00acc1"], ["NotaLa", "Lá", "#1e88e5"], ["NotaSi", "Si", "#8e24aa"], ["NotaDo2", "Dó", "#e53935"]];
  const teclas = notas.map(([nome, txt, cor]) => c("Button", nome, { text: txt, background: cor, text_color: "#ffffff", font_size: 22, bold: true, width: "cheia", height: "90", style: "elevado" }));
  const inst = (nome: string, txt: string, icone: string) => c("Button", nome, { text: txt, icon: icone, background: VIOLETA, style: "contorno", shape: "pilula", font_size: 15 });
  const t = tela("Tela1", { background: LUAR, gap: 14, padding: 16 }, [
    c("Label", "Titulo", { text: "Toque as notas", font_size: 26, bold: true, text_color: NOITE }),
    c("HorizontalArrangement", "Instrumentos", { gap: 8 }, [inst("Piano", "Piano", "musica"), inst("Flauta", "Flauta", "som"), inst("Videogame", "8 bits", "raio")]),
    c("Label", "Atual", { text: "Instrumento: piano", text_color: "#5d6275", font_size: 14 }),
    c("TableArrangement", "Teclado", { columns: 4, gap: 10 }, teclas),
    c("Button", "Musica", { text: "Tocar Brilha, brilha, estrelinha", icon: "play", background: LIMA, text_color: NOITE, width: "cheia", shape: "pilula", bold: true }),
    c("Slider", "Volume", { min: 0, max: 100, value: 80, color: VIOLETA }),
    c("Sound", "Som1", { instrument: "piano" }),
  ], `--!idioma pt
-- Cada botão toca uma nota. As notas são "do", "re", "mi"... com o número da oitava.

local funcao tocar(nota)
    Som1:nota(nota, 0.35)
fim

quando NotaDo.clicado faca
    tocar("do4")
fim

quando NotaRe.clicado faca
    tocar("re4")
fim

quando NotaMi.clicado faca
    tocar("mi4")
fim

quando NotaFa.clicado faca
    tocar("fa4")
fim

quando NotaSol.clicado faca
    tocar("sol4")
fim

quando NotaLa.clicado faca
    tocar("la4")
fim

quando NotaSi.clicado faca
    tocar("si4")
fim

quando NotaDo2.clicado faca
    tocar("do5")
fim

-- Trocar o instrumento
local funcao escolher(nome)
    Som1.instrumento = nome
    Atual.texto = "Instrumento: " .. nome
fim

quando Piano.clicado faca
    escolher("piano")
fim

quando Flauta.clicado faca
    escolher("flauta")
fim

quando Videogame.clicado faca
    escolher("8bit")
fim

quando Volume.mudou faca
    Som1.volume = Volume.valor
fim

-- Uma música é uma lista de notas e de tempos
quando Musica.clicado faca
    local notas = {"do4", "do4", "sol4", "sol4", "la4", "la4", "sol4", "fa4", "fa4", "mi4", "mi4", "re4", "re4", "do4"}
    local tempos = {0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.8, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.8}
    para i, nota em notas faca
        Som1:nota(nota, tempos[i])
    fim
fim
`);
  return projeto("Instrumentos", "Teclado de 8 notas com escolha de instrumento, volume e uma música pronta.", [t], lang);
}

// ------------------------------------------------------------
// 3. Calculadora (grade de botões, funções, texto e números)
// ------------------------------------------------------------
function calculadora(lang: Lang): Projeto {
  const tecla = (nome: string, txt: string, tipo: "num" | "op" | "fn" | "igual") => c("Button", nome, {
    text: txt, width: "cheia", height: "64", font_size: 24, shape: "arredondado",
    background: tipo === "num" ? "#2c3040" : tipo === "op" ? VIOLETA : tipo === "igual" ? LIMA : "#4a5068",
    text_color: tipo === "igual" ? NOITE : "#ffffff", bold: tipo !== "num",
  });
  const linhas: [string, string, "num" | "op" | "fn" | "igual"][] = [
    ["Limpar", "C", "fn"], ["Apagar", "⌫", "fn"], ["Sinal", "±", "fn"], ["Dividir", "÷", "op"],
    ["B7", "7", "num"], ["B8", "8", "num"], ["B9", "9", "num"], ["Multiplicar", "×", "op"],
    ["B4", "4", "num"], ["B5", "5", "num"], ["B6", "6", "num"], ["Subtrair", "−", "op"],
    ["B1", "1", "num"], ["B2", "2", "num"], ["B3", "3", "num"], ["Somar", "+", "op"],
    ["B0", "0", "num"], ["Ponto", ",", "num"], ["Porcento", "%", "fn"], ["Igual", "=", "igual"],
  ];
  const t = tela("Tela1", { background: "#161925", gap: 12, padding: 16, align_v: "baixo" }, [
    c("Label", "Conta", { text: "", text_color: "#9aa0b5", font_size: 18, text_align: "direita", width: "cheia" }),
    c("Label", "Visor", { text: "0", text_color: "#ffffff", font_size: 46, bold: true, text_align: "direita", width: "cheia", background: "#1f2333", radius: 14, padding: 14 }),
    c("TableArrangement", "Teclado", { columns: 4, gap: 10 }, linhas.map(([n, txt, tp]) => tecla(n, txt, tp))),
  ], `--!idioma pt
-- Calculadora: o visor guarda o número como texto; a conta é feita com números.

local visor = "0"
local anterior = 0
local operacao = ""
local novoNumero = verdadeiro

local funcao mostrar()
    Visor.texto = texto.troque(visor, ".", ",")
fim

local funcao digito(d)
    se novoNumero entao
        visor = d
        novoNumero = falso
    senaose visor == "0" e d ~= "." entao
        visor = d
    senaose d == "." e texto.contem(visor, ".") entao
        retorne
    senao
        visor = visor .. d
    fim
    mostrar()
fim

local funcao fazerConta(a, op, b)
    se op == "+" entao
        retorne a + b
    senaose op == "-" entao
        retorne a - b
    senaose op == "*" entao
        retorne a * b
    senaose op == "/" entao
        se b == 0 entao
            retorne nulo
        fim
        retorne a / b
    fim
    retorne b
fim

local funcao resultado()
    local r = fazerConta(anterior, operacao, para_numero(visor))
    se r == nulo entao
        visor = "Erro"
    senao
        -- arredonda para não mostrar 0.30000000000000004
        r = matematica.arredonde(r * 1000000000) / 1000000000
        visor = para_texto(r)
    fim
    operacao = ""
    novoNumero = verdadeiro
    mostrar()
fim

local funcao operador(op, simbolo)
    se operacao ~= "" e nao novoNumero entao
        resultado()
    fim
    anterior = para_numero(visor) ou 0
    operacao = op
    novoNumero = verdadeiro
    Conta.texto = texto.troque(visor, ".", ",") .. " " .. simbolo
fim

quando B0.clicado faca
    digito("0")
fim
quando B1.clicado faca
    digito("1")
fim
quando B2.clicado faca
    digito("2")
fim
quando B3.clicado faca
    digito("3")
fim
quando B4.clicado faca
    digito("4")
fim
quando B5.clicado faca
    digito("5")
fim
quando B6.clicado faca
    digito("6")
fim
quando B7.clicado faca
    digito("7")
fim
quando B8.clicado faca
    digito("8")
fim
quando B9.clicado faca
    digito("9")
fim
quando Ponto.clicado faca
    digito(".")
fim

quando Somar.clicado faca
    operador("+", "+")
fim
quando Subtrair.clicado faca
    operador("-", "−")
fim
quando Multiplicar.clicado faca
    operador("*", "×")
fim
quando Dividir.clicado faca
    operador("/", "÷")
fim

quando Igual.clicado faca
    se operacao ~= "" entao
        Conta.texto = Conta.texto .. " " .. texto.troque(visor, ".", ",") .. " ="
        resultado()
    fim
fim

quando Limpar.clicado faca
    visor = "0"
    anterior = 0
    operacao = ""
    novoNumero = verdadeiro
    Conta.texto = ""
    mostrar()
fim

quando Apagar.clicado faca
    se novoNumero ou texto.tamanho(visor) <= 1 entao
        visor = "0"
    senao
        visor = texto.parte(visor, 1, texto.tamanho(visor) - 1)
    fim
    mostrar()
fim

quando Sinal.clicado faca
    local n = para_numero(visor)
    se n ~= nulo e n ~= 0 entao
        visor = para_texto(-n)
        mostrar()
    fim
fim

quando Porcento.clicado faca
    local n = para_numero(visor)
    se n ~= nulo entao
        visor = para_texto(n / 100)
        mostrar()
    fim
fim
`);
  return projeto("Calculadora", "Calculadora com as quatro operações, porcentagem, troca de sinal e apagar. Mostra a conta em cima do visor.", [t], lang);
}

// ------------------------------------------------------------
// 4. Voa, voa (estilo Flappy Bird): desenho + temporizador + toque
// ------------------------------------------------------------
function voador(lang: Lang): Projeto {
  const t = tela("Tela1", { background: "#70c5ce", padding: 0, gap: 0, scroll: false }, [
    c("Canvas", "Jogo", { background: "#70c5ce", width: "cheia", height: "cheia" }),
    c("Clock", "Relogio", { interval: 30 }),
    c("Sound", "Som1", { instrument: "8bit", volume: 50 }),
    c("TinyDB", "Banco", { namespace: "voador" }),
  ], `--!idioma pt
-- Toque (ou aperte espaço) para o passarinho voar. Passe entre os canos!
-- Tudo é desenhado no Desenho "Jogo" a cada tique do Relogio (30 ms).

local L = 0
local A = 0
local passaro = {x = 80, y = 200, vy = 0}
local canos = {}
local pontos = 0
local recorde = Banco:pegar("recorde", 0)
local estado = "pronto"
local proximoCano = 0

local funcao reiniciar()
    passaro.y = A / 2
    passaro.vy = 0
    canos = {}
    pontos = 0
    proximoCano = 0
fim

local funcao novoCano()
    local vao = 160
    local topo = matematica.aleatorio(50, A - 80 - vao)
    lista.insira(canos, {x = L, topo = topo, vao = vao, passou = falso})
fim

local funcao desenhar()
    Jogo:limpar()
    -- canos
    Jogo.cor_pincel = "#3cb043"
    para _, c em canos faca
        Jogo:retangulo(c.x, 0, 56, c.topo, verdadeiro)
        Jogo:retangulo(c.x, c.topo + c.vao, 56, A - c.topo - c.vao, verdadeiro)
    fim
    -- chão
    Jogo.cor_pincel = "#ded895"
    Jogo:retangulo(0, A - 20, L, 20, verdadeiro)
    -- passarinho
    Jogo.cor_pincel = "amarelo"
    Jogo:circulo(passaro.x, passaro.y, 15, verdadeiro)
    Jogo.cor_pincel = "branco"
    Jogo:circulo(passaro.x + 6, passaro.y - 5, 5, verdadeiro)
    Jogo.cor_pincel = "preto"
    Jogo:circulo(passaro.x + 8, passaro.y - 5, 2, verdadeiro)
    Jogo.cor_pincel = "laranja"
    Jogo:retangulo(passaro.x + 12, passaro.y, 9, 5, verdadeiro)
    -- textos
    Jogo.cor_pincel = "branco"
    Jogo.tamanho_fonte = 36
    Jogo:escrever(para_texto(pontos), L / 2 - 10, 24)
    Jogo.tamanho_fonte = 20
    se estado == "pronto" entao
        Jogo:escrever("Toque para voar", L / 2 - 75, A / 2 - 70)
    senaose estado == "fim" entao
        Jogo:escrever("Fim de jogo! Recorde: " .. recorde, L / 2 - 115, A / 2 - 70)
        Jogo:escrever("Toque para jogar de novo", L / 2 - 120, A / 2 - 40)
    fim
fim

local funcao perder()
    estado = "fim"
    se pontos > recorde entao
        recorde = pontos
        Banco:guardar("recorde", recorde)
    fim
    envie("bateu")
fim

quando inicio faca
    L = Jogo.largura_px
    A = Jogo.altura_px
    reiniciar()
    desenhar()
fim

quando Relogio.tique faca
    L = Jogo.largura_px
    A = Jogo.altura_px
    se estado == "jogando" entao
        -- gravidade
        passaro.vy += 0.6
        passaro.y += passaro.vy
        -- canos novos de tempos em tempos
        proximoCano -= 1
        se proximoCano <= 0 entao
            novoCano()
            proximoCano = 75
        fim
        para i = #canos, 1, -1 faca
            local c = canos[i]
            c.x -= 3
            se nao c.passou e c.x + 56 < passaro.x entao
                c.passou = verdadeiro
                pontos += 1
                envie("ponto")
            fim
            -- bateu no cano?
            se passaro.x + 13 > c.x e passaro.x - 13 < c.x + 56 entao
                se passaro.y - 13 < c.topo ou passaro.y + 13 > c.topo + c.vao entao
                    perder()
                fim
            fim
            se c.x < -60 entao
                lista.remova(canos, i)
            fim
        fim
        se passaro.y > A - 35 ou passaro.y < 0 entao
            perder()
        fim
    fim
    desenhar()
fim

local funcao voar()
    se estado ~= "jogando" entao
        reiniciar()
        estado = "jogando"
    fim
    passaro.vy = -9
fim

quando Jogo.tocado faca
    voar()
fim

quando tecla("espaco") faca
    voar()
fim

-- Sons em roteiros separados, para o jogo não esperar a nota acabar
quando mensagem("ponto") faca
    Som1:nota("do6", 0.08)
fim

quando mensagem("bateu") faca
    Som1:nota("do3", 0.4)
fim
`);
  return projeto("Voa, voa", "Jogo no estilo Flappy Bird: toque para voar e passe entre os canos. Usa Desenho, Temporizador, listas e mensagens.", [t], lang);
}

// ------------------------------------------------------------
// 5. Dino corredor (estilo T-rex do Google)
// ------------------------------------------------------------
function dino(lang: Lang): Projeto {
  const t = tela("Tela1", { background: "#ffffff", padding: 12, gap: 10, align_v: "centro" }, [
    c("Label", "Placar", { text: "Pontos: 0   Recorde: 0", font_size: 18, bold: true, text_color: "#535353", text_align: "direita", width: "cheia" }),
    c("Canvas", "Jogo", { background: "#ffffff", width: "cheia", height: "220", line_width: 2 }),
    c("Label", "Dica", { text: "Toque no jogo ou aperte espaço para pular.", font_size: 14, text_color: "#7a7a7a", text_align: "centro", width: "cheia" }),
    c("Clock", "Relogio", { interval: 30 }),
    c("Sound", "Som1", { instrument: "8bit", volume: 40 }),
    c("TinyDB", "Banco", { namespace: "dino" }),
  ], `--!idioma pt
-- Pule os cactos! A velocidade aumenta com o tempo.

local L = 0
local A = 0
local chao = 0
local dino = {x = 40, y = 0, vy = 0, pulando = falso}
local cactos = {}
local velocidade = 6
local pontos = 0
local recorde = Banco:pegar("recorde", 0)
local estado = "pronto"
local passo = 0
local proximo = 0

local funcao medir()
    L = Jogo.largura_px
    A = Jogo.altura_px
    chao = A - 30
fim

local funcao reiniciar()
    dino.y = chao
    dino.vy = 0
    dino.pulando = falso
    cactos = {}
    velocidade = 6
    pontos = 0
    proximo = 40
fim

-- O dinossauro é feito de retângulos (como pixel art)
local funcao desenharDino()
    local x = dino.x
    local y = dino.y
    Jogo.cor_pincel = "#535353"
    Jogo:retangulo(x + 18, y - 46, 22, 16, verdadeiro)
    Jogo:retangulo(x, y - 32, 30, 20, verdadeiro)
    Jogo:retangulo(x - 8, y - 30, 8, 6, verdadeiro)
    Jogo:retangulo(x + 28, y - 26, 8, 4, verdadeiro)
    -- pernas alternando enquanto corre
    se dino.pulando ou passo < 5 entao
        Jogo:retangulo(x + 4, y - 12, 6, 12, verdadeiro)
        Jogo:retangulo(x + 18, y - 12, 6, 8, verdadeiro)
    senao
        Jogo:retangulo(x + 4, y - 12, 6, 8, verdadeiro)
        Jogo:retangulo(x + 18, y - 12, 6, 12, verdadeiro)
    fim
    Jogo.cor_pincel = "branco"
    Jogo:retangulo(x + 30, y - 42, 4, 4, verdadeiro)
fim

local funcao desenhar()
    Jogo:limpar()
    Jogo.cor_pincel = "#535353"
    Jogo:linha(0, chao, L, chao)
    para _, c em cactos faca
        Jogo:retangulo(c.x, chao - c.altura, c.largura, c.altura, verdadeiro)
        Jogo:retangulo(c.x - 6, chao - c.altura + 10, 6, 12, verdadeiro)
        Jogo:retangulo(c.x + c.largura, chao - c.altura + 6, 6, 12, verdadeiro)
    fim
    desenharDino()
    se estado == "pronto" entao
        Jogo.tamanho_fonte = 18
        Jogo:escrever("Toque para começar", L / 2 - 80, 40)
    senaose estado == "fim" entao
        Jogo.tamanho_fonte = 22
        Jogo:escrever("FIM DE JOGO", L / 2 - 70, 40)
    fim
    Placar.texto = \`Pontos: {pontos}   Recorde: {recorde}\`
fim

local funcao pular()
    se estado ~= "jogando" entao
        medir()
        reiniciar()
        estado = "jogando"
        retorne
    fim
    se nao dino.pulando entao
        dino.vy = -13
        dino.pulando = verdadeiro
        envie("pulo")
    fim
fim

quando inicio faca
    medir()
    reiniciar()
    desenhar()
fim

quando Relogio.tique faca
    medir()
    se estado == "jogando" entao
        passo = (passo + 1) % 10
        pontos += 1
        se pontos % 300 == 0 entao
            velocidade += 1
        fim
        -- pulo com gravidade
        se dino.pulando entao
            dino.vy += 0.9
            dino.y += dino.vy
            se dino.y >= chao entao
                dino.y = chao
                dino.pulando = falso
            fim
        fim
        -- cactos
        proximo -= 1
        se proximo <= 0 entao
            lista.insira(cactos, {x = L + 10, largura = matematica.aleatorio(12, 22), altura = matematica.aleatorio(28, 48)})
            proximo = matematica.aleatorio(45, 90)
        fim
        para i = #cactos, 1, -1 faca
            local c = cactos[i]
            c.x -= velocidade
            -- encostou no dinossauro?
            se c.x < dino.x + 34 e c.x + c.largura > dino.x e dino.y > chao - c.altura + 4 entao
                estado = "fim"
                se pontos > recorde entao
                    recorde = pontos
                    Banco:guardar("recorde", recorde)
                fim
                envie("bateu")
            fim
            se c.x < -40 entao
                lista.remova(cactos, i)
            fim
        fim
    fim
    desenhar()
fim

quando Jogo.tocado faca
    pular()
fim

quando tecla("espaco") faca
    pular()
fim

quando tecla("cima") faca
    pular()
fim

quando mensagem("pulo") faca
    Som1:nota("sol5", 0.06)
fim

quando mensagem("bateu") faca
    Som1:nota("do3", 0.3)
fim
`);
  return projeto("Dino corredor", "Jogo no estilo do dinossauro do Google sem internet: pule os cactos, a velocidade aumenta e o recorde fica guardado.", [t], lang);
}


// ------------------------------------------------------------
// 6. Controle de placa (Arduino por USB, ESP32 ou micro:bit por Bluetooth)
// ------------------------------------------------------------
export const SKETCH_ARDUINO = `// PSEUDO apps: Controle de placa (Arduino Uno)
// LED no pino 9 com resistor de 220 ohms; potenciômetro (ou LDR com divisor) no A0.
void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd == "LED 1") digitalWrite(9, HIGH);
    else if (cmd == "LED 0") digitalWrite(9, LOW);
    else if (cmd.startsWith("BRILHO ")) analogWrite(9, cmd.substring(7).toInt());
  }
  static unsigned long antes = 0;
  if (millis() - antes > 300) {
    antes = millis();
    Serial.println(analogRead(A0));
  }
}
`;

function placa(lang: Lang): Projeto {
  const bt = (nome: string, txt: string, icone: string) => c("Button", nome, { text: txt, icon: icone, style: "contorno", background: AQUA, shape: "pilula", font_size: 14, width: "cheia" });
  const t = tela("Tela1", { background: NOITE, gap: 12, padding: 16 }, [
    c("Label", "Titulo", { text: "Controle de placa", text_color: LIMA, font_size: 24, bold: true }),
    c("HorizontalArrangement", "Placas", { gap: 8 }, [bt("Usb", "Arduino USB", "raio"), bt("Esp32", "ESP32", "som"), bt("Microbit", "micro:bit", "estrela")]),
    c("Label", "Estado", { text: "Desconectado", text_color: "#c9b6ff", font_size: 15 }),
    c("HorizontalArrangement", "Led", { gap: 10 }, [
      c("Button", "Ligar", { text: "Ligar LED", background: LIMA, text_color: NOITE, bold: true, width: "cheia", style: "elevado" }),
      c("Button", "Desligar", { text: "Desligar", background: "#4a5068", width: "cheia", style: "elevado" }),
    ]),
    c("Label", "RotuloBrilho", { text: "Brilho do LED", text_color: LUAR, font_size: 14 }),
    c("Slider", "Brilho", { min: 0, max: 255, value: 128, color: LIMA }),
    c("Label", "Leitura", { text: "Sensor: --", text_color: AQUA, font_size: 22, bold: true }),
    c("Canvas", "Grafico", { background: "#13263a", height: "150", paint_color: LIMA, line_width: 3, radius: 12 }),
    c("Connection", "Conexao1", { board: "arduino", baud: 9600 }),
    c("Notifier", "Aviso1"),
  ], `--!idioma pt
-- Conversa com a placa por linhas de texto.
-- A placa recebe: "LED 1", "LED 0" e "BRILHO 0..255".
-- A placa manda: um número por linha (a leitura do sensor, de 0 a 1023).

local leituras = {}

local funcao conectar(qual)
    Conexao1.placa = qual
    Estado.texto = "Escolha a placa na janela..."
    Conexao1:conectar()
fim

quando Usb.clicado faca
    conectar("arduino")
fim

quando Esp32.clicado faca
    conectar("esp32")
fim

quando Microbit.clicado faca
    conectar("microbit")
fim

quando Conexao1.conectou faca
    Estado.texto = "Conectado: " .. Conexao1.placa
fim

quando Conexao1.desconectou faca
    Estado.texto = "Desconectado"
fim

local funcao mandar(texto)
    se Conexao1.conectado entao
        Conexao1:enviar(texto)
    senao
        Aviso1:mostrar("Conecte a placa primeiro")
    fim
fim

quando Ligar.clicado faca
    mandar("LED 1")
fim

quando Desligar.clicado faca
    mandar("LED 0")
fim

quando Brilho.mudou faca
    mandar("BRILHO " .. Brilho.valor)
fim

-- Desenha as últimas leituras como um gráfico de linha
local funcao desenharGrafico()
    local L = Grafico.largura_px
    local A = Grafico.altura_px
    Grafico:limpar()
    para i = 2, #leituras faca
        local x1 = (i - 2) * L / 49
        local x2 = (i - 1) * L / 49
        local y1 = A - leituras[i - 1] * A / 1023
        local y2 = A - leituras[i] * A / 1023
        Grafico:linha(x1, y1, x2, y2)
    fim
fim

quando Conexao1.recebeu faca
    local valor = para_numero(Conexao1.ultima_linha)
    se valor ~= nulo entao
        Leitura.texto = "Sensor: " .. valor
        lista.insira(leituras, valor)
        se #leituras > 50 entao
            lista.remova(leituras, 1)
        fim
        desenharGrafico()
    fim
fim
`);
  return projeto("Controle de placa", "Liga e desliga um LED, controla o brilho e mostra o sensor em gráfico. Funciona com Arduino (cabo USB), ESP32 ou micro:bit (Bluetooth). Programa do Arduino Uno:\n\n" + SKETCH_ARDUINO, [t], lang);
}

// ------------------------------------------------------------
// 7. Medidor de barulho (microfone)
// ------------------------------------------------------------
function barulho(lang: Lang): Projeto {
  const t = tela("Tela1", { background: LUAR, gap: 14, padding: 18, align_h: "centro" }, [
    c("Label", "Titulo", { text: "Medidor de barulho", font_size: 26, bold: true, text_color: NOITE }),
    c("Label", "Nivel", { text: "0", font_size: 64, bold: true, text_color: NOITE, text_align: "centro" }),
    c("Canvas", "Barra", { height: "60", background: "#e3e5ee", radius: 30 }),
    c("Label", "Dica", { text: "Limite do alerta", font_size: 14, text_color: "#5d6275" }),
    c("Slider", "Limite", { min: 10, max: 100, value: 70, color: CORAL }),
    c("Label", "Alertas", { text: "Alertas: 0", font_size: 16, text_color: NOITE }),
    c("SoundSensor", "Microfone1", { threshold: 70 }),
    c("Notifier", "Aviso1"),
  ], `--!idioma pt
-- O microfone mede o som de 0 a 100. A barra muda de cor com o barulho.
local alertas = 0

quando Microfone1.mudou faca
    local n = Microfone1.nivel
    Nivel.texto = para_texto(n)
    Barra:limpar()
    se n < 40 entao
        Barra.cor_pincel = "verde"
    senaose n < Limite.valor entao
        Barra.cor_pincel = "laranja"
    senao
        Barra.cor_pincel = "vermelho"
    fim
    Barra:retangulo(0, 0, Barra.largura_px * n / 100, Barra.altura_px, verdadeiro)
fim

quando Limite.mudou faca
    Microfone1.limite = Limite.valor
fim

quando Microfone1.barulho faca
    alertas += 1
    Alertas.texto = "Alertas: " .. alertas
    Aviso1:mostrar("Silêncio, por favor!")
fim
`);
  return projeto("Medidor de barulho", "Mede o volume do som com o microfone, mostra uma barra colorida e avisa quando passa do limite.", [t], lang);
}

// ------------------------------------------------------------
// 8. Onde estou? (GPS + mapa)
// ------------------------------------------------------------
function ondeEstou(lang: Lang): Projeto {
  const t = tela("Tela1", { background: LUAR, gap: 10, padding: 12 }, [
    c("Label", "Coordenadas", { text: "Procurando o GPS...", font_size: 15, text_color: NOITE }),
    c("Map", "Mapa1", { height: "cheia", zoom: 16 }),
    c("HorizontalArrangement", "Botoes", { gap: 8 }, [
      c("Button", "Marcar", { text: "Marcar aqui", icon: "estrela", background: VIOLETA, width: "cheia", shape: "pilula" }),
      c("Button", "Centralizar", { text: "Onde estou", icon: "casa", background: AQUA, text_color: NOITE, width: "cheia", shape: "pilula" }),
    ]),
    c("Label", "Distancia", { text: "Marque um ponto para medir a distância.", font_size: 14, text_color: "#5d6275" }),
    c("LocationSensor", "Localizacao1"),
  ], `--!idioma pt
-- Mostra onde você está, marca lugares e mede a distância até o primeiro ponto marcado.
local primeiro = nulo
local pontos = 0

quando Localizacao1.mudou faca
    Coordenadas.texto = \`Lat {matematica.arredonde(Localizacao1.latitude * 10000) / 10000}, Lon {matematica.arredonde(Localizacao1.longitude * 10000) / 10000} (±{Localizacao1.precisao} m)\`
    se pontos == 0 entao
        Mapa1:centralizar(Localizacao1.latitude, Localizacao1.longitude)
    fim
    se primeiro ~= nulo entao
        local d = Mapa1:distancia(primeiro.lat, primeiro.lon, Localizacao1.latitude, Localizacao1.longitude)
        Distancia.texto = "Distância do ponto 1: " .. matematica.arredonde(d) .. " m"
    fim
fim

quando Marcar.clicado faca
    se nao Localizacao1.tem_posicao entao
        Distancia.texto = "Ainda sem GPS..."
        retorne
    fim
    pontos += 1
    Mapa1:marcador(Localizacao1.latitude, Localizacao1.longitude, "Ponto " .. pontos, "roxo")
    se primeiro == nulo entao
        primeiro = {lat = Localizacao1.latitude, lon = Localizacao1.longitude}
    fim
fim

quando Centralizar.clicado faca
    se Localizacao1.tem_posicao entao
        Mapa1:centralizar(Localizacao1.latitude, Localizacao1.longitude, 17)
    fim
fim

quando Mapa1.escolhido faca
    Distancia.texto = "Você tocou em: " .. Mapa1.escolhido
fim
`);
  return projeto("Onde estou?", "Usa o GPS para mostrar sua posição no mapa, marcar lugares e medir a distância até o primeiro ponto.", [t], lang);
}

// ------------------------------------------------------------
export interface ExemploApp {
  id: string;
  titulo: string;
  descricao: string;
  aprende: string;
  icone: string;
  cor: string;
  criar: (lang: Lang) => Projeto;
}

export const EXEMPLOS_APPS: ExemploApp[] = [
  { id: "quiz", titulo: "Quiz de Eletrônica", descricao: "10 perguntas sobre circuitos, com pontos e recorde.", aprende: "Duas telas, listas, funções, banco local", icone: "M13 2 4 14h7l-1 8 9-12h-7z", cor: "#2f8a2a", criar: quiz },
  { id: "instrumentos", titulo: "Instrumentos", descricao: "Teclado de notas, troca de instrumento e uma música.", aprende: "Som, grade, deslizador, laço em lista", icone: "M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", cor: "#7b4fd6", criar: instrumentos },
  { id: "calculadora", titulo: "Calculadora", descricao: "Quatro operações, porcentagem e apagar.", aprende: "Grade de botões, texto e números, funções", icone: "M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2", cor: "#4c5bd4", criar: calculadora },
  { id: "voador", titulo: "Voa, voa", descricao: "Jogo estilo Flappy Bird: toque para voar entre os canos.", aprende: "Desenho, temporizador, gravidade, mensagens", icone: "M3 12c4-6 10-6 14 0M17 12l4-2v4zM8 11h.01", cor: "#00acc1", criar: voador },
  { id: "placa", titulo: "Controle de placa", descricao: "LED, brilho e gráfico do sensor com Arduino, ESP32 ou micro:bit.", aprende: "Conexão USB/Bluetooth, gráfico, mensagens de texto", icone: "M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5", cor: "#2f8a2a", criar: placa },
  { id: "barulho", titulo: "Medidor de barulho", descricao: "Mede o volume do som e avisa quando passa do limite.", aprende: "Microfone, desenho, deslizador", icone: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", cor: "#ff7a6b", criar: barulho },
  { id: "onde", titulo: "Onde estou?", descricao: "GPS no mapa, marcar lugares e medir distâncias.", aprende: "Localização, mapa, marcadores", icone: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", cor: "#4c5bd4", criar: ondeEstou },
  { id: "dino", titulo: "Dino corredor", descricao: "Jogo estilo dinossauro do Google: pule os cactos.", aprende: "Desenho, colisão, pixel art, teclado", icone: "M4 20h16M8 20v-5h6l3-3V6h-5v4H8", cor: "#535353", criar: dino },
];
