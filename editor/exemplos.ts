// Exemplos completos do PSEUDO editor: tartaruga (estilo Python) e jogos (modelo LÖVE).
// Todos são testados em tests/ajuda.mjs (leitura nos 3 idiomas e execução).

export const TARTARUGA_ESPIRAL = `-- Espiral colorida (clássico do turtle do Python)
local cores = {"vermelho", "laranja", "amarelo", "verde", "azul", "roxo"}
cor_fundo("preto")
velocidade(0)
espessura_caneta(2)
para i = 1, 120 faca
    cor_caneta(cores[(i % 6) + 1])
    avance(i * 2.5)
    esquerda(59)
fim
esconda_tartaruga()
`;

export const TARTARUGA_POLIGONOS = `-- Polígonos regulares com uma função
local funcao poligono(lados, tamanho)
    repita lados vezes
        avance(tamanho)
        esquerda(360 / lados)
    fim
fim

forma("tartaruga")
velocidade(6)
levante_caneta()
va_para(-200, -40)
abaixe_caneta()
local cores = {"vermelho", "laranja", "verde", "azul", "roxo"}
para lados = 3, 7 faca
    cor(cores[lados - 2])
    poligono(lados, 40)
    levante_caneta()
    avance(85)
    abaixe_caneta()
fim
-- circulo(raio, extensao, passos): com poucos passos vira polígono, como no Python
levante_caneta()
va_para(0, 60)
abaixe_caneta()
cor("preto")
circulo(50, 360, 6) -- hexágono
`;

export const TARTARUGA_ESTRELA = `-- Estrela preenchida (begin_fill / end_fill)
cor("vermelho", "amarelo") -- caneta vermelha, preenchimento amarelo
espessura_caneta(3)
velocidade(5)
levante_caneta()
va_para(-90, 30)
abaixe_caneta()
comece_preenchimento()
repita 5 vezes
    avance(180)
    direita(144)
fim
termine_preenchimento()
esconda_tartaruga()
`;

export const TARTARUGA_ARVORE = `-- Árvore fractal (recursão)
local funcao galho(tamanho, nivel)
    se nivel == 0 entao
        cor_caneta("verde")
        ponto(6)
        retorne
    fim
    espessura_caneta(nivel)
    cor_caneta(se nivel > 3 entao "marrom" senao "verde")
    avance(tamanho)
    esquerda(25)
    galho(tamanho * 0.7, nivel - 1)
    direita(50)
    galho(tamanho * 0.7, nivel - 1)
    esquerda(25)
    levante_caneta()
    recue(tamanho)
    abaixe_caneta()
fim

velocidade(0)
esconda_tartaruga()
levante_caneta()
va_para(0, -170)
abaixe_caneta()
aponte(90) -- 90 = para cima (como no Python)
galho(90, 7)
`;

export const TARTARUGA_FLOR = `-- Flor de círculos, carimbos e texto
velocidade(0)
cor("roxo", "rosa")
para i = 1, 12 faca
    comece_preenchimento()
    circulo(60, 60)
    esquerda(120)
    circulo(60, 60)
    esquerda(120)
    termine_preenchimento()
    esquerda(30)
fim
cor_caneta("laranja")
ponto(30)
forma("tartaruga")
cor("verde", "lima")
levante_caneta()
va_para(-160, -150)
para i = 1, 5 faca
    carimbe()
    avance(70)
fim
va_para(0, 140)
cor_caneta("preto")
escreva_texto("Flor feita com a tartaruga", 18, "centro")
`;

export const TARTARUGA_CORRIDA = `-- Corrida de tartarugas: várias tartarugas (como turtle.Turtle() no Python)
local cores = {"vermelho", "azul", "verde", "laranja"}
local corredoras = {}

-- linha de chegada
local juiz = nova_tartaruga()
juiz:esconda_tartaruga()
juiz:velocidade(0)
juiz:levante_caneta()
juiz:va_para(180, 120)
juiz:abaixe_caneta()
juiz:aponte(270)
juiz:avance(240)

para i, c em cores faca
    local t = nova_tartaruga()
    t:forma("tartaruga")
    t:cor(c)
    t:velocidade(0)
    t:levante_caneta()
    t:va_para(-200, 90 - (i - 1) * 60)
    t:velocidade(8)
    corredoras[i] = t
fim

local vencedora = nulo
enquanto vencedora == nulo faca
    para i, t em corredoras faca
        t:avance(matematica.aleatorio(5, 25))
        se t:tartaruga_x() >= 180 e vencedora == nulo entao
            vencedora = cores[i]
        fim
    fim
fim
escreva("Venceu a tartaruga", vencedora)
`;

export const JOGO_COBRINHA = `-- COBRINHA (Snake) · use as setas; espaço recomeça
-- Organização: Config, Cobra, Comida e as funções do jogo
-- (carregar, atualizar, desenhar, ao_apertar_tecla), como no LÖVE.

local Config = {
    CELULA = 20,      -- tamanho de cada quadradinho
    COLUNAS = 24,     -- 24 x 20 = 480
    LINHAS = 18,      -- 18 x 20 = 360
    INTERVALO = 0.12, -- segundos entre os passos
}

-- ===== Módulo Cobra =====
local Cobra = {}

funcao Cobra.nova()
    retorne {
        corpo = {{x = 6, y = 9}, {x = 5, y = 9}, {x = 4, y = 9}},
        dx = 1, dy = 0,
        prox_dx = 1, prox_dy = 0,
        crescer = 0,
    }
fim

funcao Cobra.cabeca(c)
    retorne c.corpo[1]
fim

funcao Cobra.virar(c, dx, dy)
    -- não deixa virar para trás de uma vez
    se nao (dx == -c.dx e dy == -c.dy) entao
        c.prox_dx, c.prox_dy = dx, dy
    fim
fim

funcao Cobra.mover(c)
    c.dx, c.dy = c.prox_dx, c.prox_dy
    local cab = Cobra.cabeca(c)
    lista.insira(c.corpo, 1, {x = cab.x + c.dx, y = cab.y + c.dy})
    se c.crescer > 0 entao
        c.crescer -= 1
    senao
        lista.remova(c.corpo) -- tira o último pedaço
    fim
fim

funcao Cobra.ocupa(c, x, y, pular_cabeca)
    para i, parte em c.corpo faca
        se nao (pular_cabeca e i == 1) e parte.x == x e parte.y == y entao
            retorne verdadeiro
        fim
    fim
    retorne falso
fim

funcao Cobra.bateu(c)
    local cab = Cobra.cabeca(c)
    se cab.x < 0 ou cab.y < 0 ou cab.x >= Config.COLUNAS ou cab.y >= Config.LINHAS entao
        retorne verdadeiro
    fim
    retorne Cobra.ocupa(c, cab.x, cab.y, verdadeiro)
fim

funcao Cobra.desenhar(c)
    para i, parte em c.corpo faca
        tela.cor(se i == 1 entao "lima" senao "verde")
        tela.retangulo(parte.x * Config.CELULA + 1, parte.y * Config.CELULA + 1, Config.CELULA - 2, Config.CELULA - 2)
    fim
fim

-- ===== Módulo Comida =====
local Comida = {}

funcao Comida.sortear(cobra)
    repita
        local x = matematica.aleatorio(0, Config.COLUNAS - 1)
        local y = matematica.aleatorio(0, Config.LINHAS - 1)
        se nao Cobra.ocupa(cobra, x, y, falso) entao
            retorne {x = x, y = y}
        fim
    ate falso
fim

funcao Comida.desenhar(f)
    local meio = Config.CELULA / 2
    tela.cor("vermelho")
    tela.circulo(f.x * Config.CELULA + meio, f.y * Config.CELULA + meio, meio - 3)
fim

-- ===== Jogo =====
local jogo = {}

funcao carregar()
    tela.cor_fundo("noite")
    jogo.cobra = Cobra.nova()
    jogo.comida = Comida.sortear(jogo.cobra)
    jogo.pontos = 0
    jogo.relogio = 0
    jogo.acabou = falso
fim

funcao atualizar(dt)
    se jogo.acabou entao retorne fim
    jogo.relogio += dt
    se jogo.relogio < Config.INTERVALO entao retorne fim
    jogo.relogio = 0
    Cobra.mover(jogo.cobra)
    se Cobra.bateu(jogo.cobra) entao
        jogo.acabou = verdadeiro
        som.efeito("explosao")
        retorne
    fim
    local cab = Cobra.cabeca(jogo.cobra)
    se cab.x == jogo.comida.x e cab.y == jogo.comida.y entao
        jogo.pontos += 1
        jogo.cobra.crescer += 2
        som.efeito("moeda")
        jogo.comida = Comida.sortear(jogo.cobra)
    fim
fim

funcao desenhar()
    Comida.desenhar(jogo.comida)
    Cobra.desenhar(jogo.cobra)
    tela.cor("branco")
    tela.texto(\`Pontos: {jogo.pontos}\`, 8, 6, 18)
    se jogo.acabou entao
        local aviso = "Fim de jogo! Espaço recomeça"
        tela.texto(aviso, (tela.largura - tela.largura_texto(aviso, 24)) / 2, 165, 24)
    fim
fim

funcao ao_apertar_tecla(tecla)
    local c = jogo.cobra
    se tecla == "cima" entao
        Cobra.virar(c, 0, -1)
    senaose tecla == "baixo" entao
        Cobra.virar(c, 0, 1)
    senaose tecla == "esquerda" entao
        Cobra.virar(c, -1, 0)
    senaose tecla == "direita" entao
        Cobra.virar(c, 1, 0)
    senaose tecla == "espaco" e jogo.acabou entao
        carregar()
    fim
fim
`;

export const JOGO_INVASORES = `-- INVASORES DO ESPAÇO (Space Invaders) · setas movem, espaço atira
-- Organização: Config, Sprites, Retangulo, Nave, Tiros, Aliens e o jogo.

local Config = {
    LARGURA = 480, ALTURA = 360,
    VEL_NAVE = 220, VEL_TIRO = 380, VEL_TIRO_ALIEN = 170,
    LINHAS = 4, COLUNAS = 8,
}

-- ===== Sprites: desenhos feitos com texto (cada X é um quadradinho) =====
local SPRITE_ALIEN = {
    "..X.....X..",
    "...X...X...",
    "..XXXXXXX..",
    ".XX.XXX.XX.",
    "XXXXXXXXXXX",
    "X.XXXXXXX.X",
    "X.X.....X.X",
    "...XX.XX...",
}
local SPRITE_NAVE = {
    ".....X.....",
    "....XXX....",
    "....XXX....",
    ".XXXXXXXXX.",
    "XXXXXXXXXXX",
    "XXXXXXXXXXX",
}

-- ===== Retangulo: colisão entre caixas {x, y, l, a} =====
local Retangulo = {}

funcao Retangulo.colide(a, b)
    retorne a.x < b.x + b.l e b.x < a.x + a.l e a.y < b.y + b.a e b.y < a.y + a.a
fim

-- ===== Nave =====
local Nave = {}

funcao Nave.nova()
    retorne {x = 224, y = 320, l = 33, a = 18, recarga = 0}
fim

funcao Nave.atualizar(n, dt)
    se tecla_pressionada("esquerda") entao n.x -= Config.VEL_NAVE * dt fim
    se tecla_pressionada("direita") entao n.x += Config.VEL_NAVE * dt fim
    n.x = matematica.restringir(n.x, 0, Config.LARGURA - n.l)
    n.recarga -= dt
fim

funcao Nave.desenhar(n)
    tela.cor("lima")
    tela.pixels(SPRITE_NAVE, n.x, n.y, 3)
fim

-- ===== Tiros =====
local Tiros = {}

funcao Tiros.novo(tiros, x, y, vel)
    lista.insira(tiros, {x = x, y = y, l = 3, a = 10, vel = vel})
fim

funcao Tiros.atualizar(tiros, dt)
    -- de trás para frente, para poder remover sem pular nenhum
    para i = #tiros, 1, -1 faca
        local t = tiros[i]
        t.y += t.vel * dt
        se t.y < -10 ou t.y > Config.ALTURA + 10 entao
            lista.remova(tiros, i)
        fim
    fim
fim

funcao Tiros.desenhar(tiros, cor)
    tela.cor(cor)
    para _, t em tiros faca
        tela.retangulo(t.x, t.y, t.l, t.a)
    fim
fim

-- ===== Aliens =====
local Aliens = {}

funcao Aliens.criar()
    local grupo = {todos = {}, dir = 1, vel = 30}
    para linha = 1, Config.LINHAS faca
        para coluna = 1, Config.COLUNAS faca
            lista.insira(grupo.todos, {x = 30 + (coluna - 1) * 48, y = 40 + (linha - 1) * 34, l = 33, a = 24, linha = linha})
        fim
    fim
    retorne grupo
fim

funcao Aliens.atualizar(g, dt)
    local na_borda = falso
    para _, a em g.todos faca
        a.x += g.dir * g.vel * dt
        se a.x < 5 ou a.x + a.l > Config.LARGURA - 5 entao
            na_borda = verdadeiro
        fim
    fim
    se na_borda entao
        g.dir = -g.dir
        para _, a em g.todos faca
            a.y += 12
            a.x += g.dir * 4
        fim
    fim
fim

funcao Aliens.atirar(g, tiros)
    se #g.todos > 0 entao
        local a = lista.sorteie(g.todos)
        Tiros.novo(tiros, a.x + a.l / 2, a.y + a.a, Config.VEL_TIRO_ALIEN)
    fim
fim

funcao Aliens.desenhar(g)
    local cores = {"rosa", "laranja", "amarelo", "ciano"}
    para _, a em g.todos faca
        tela.cor(cores[a.linha])
        tela.pixels(SPRITE_ALIEN, a.x, a.y, 3)
    fim
fim

-- ===== Jogo =====
local jogo = {}

funcao carregar()
    tela.cor_fundo("preto")
    jogo.nave = Nave.nova()
    jogo.aliens = Aliens.criar()
    jogo.tiros = {}
    jogo.tiros_aliens = {}
    jogo.pontos = 0
    jogo.vidas = 3
    jogo.relogio = 0
    jogo.estado = "jogando"
fim

local funcao verificar_colisoes()
    -- tiros da nave acertando aliens
    para i = #jogo.tiros, 1, -1 faca
        local t = jogo.tiros[i]
        para j = #jogo.aliens.todos, 1, -1 faca
            se Retangulo.colide(t, jogo.aliens.todos[j]) entao
                lista.remova(jogo.aliens.todos, j)
                lista.remova(jogo.tiros, i)
                jogo.pontos += 10
                jogo.aliens.vel += 3 -- quanto menos aliens, mais rápidos
                som.efeito("explosao")
                interrompa
            fim
        fim
    fim
    -- tiros dos aliens acertando a nave
    para i = #jogo.tiros_aliens, 1, -1 faca
        se Retangulo.colide(jogo.tiros_aliens[i], jogo.nave) entao
            lista.remova(jogo.tiros_aliens, i)
            jogo.vidas -= 1
            som.efeito("erro")
        fim
    fim
fim

funcao atualizar(dt)
    se jogo.estado ~= "jogando" entao retorne fim
    Nave.atualizar(jogo.nave, dt)
    Aliens.atualizar(jogo.aliens, dt)
    Tiros.atualizar(jogo.tiros, dt)
    Tiros.atualizar(jogo.tiros_aliens, dt)
    jogo.relogio += dt
    se jogo.relogio > 0.9 entao
        jogo.relogio = 0
        Aliens.atirar(jogo.aliens, jogo.tiros_aliens)
    fim
    verificar_colisoes()
    para _, a em jogo.aliens.todos faca
        se a.y + a.a >= jogo.nave.y entao jogo.vidas = 0 fim
    fim
    se jogo.vidas <= 0 entao
        jogo.estado = "perdeu"
    senaose #jogo.aliens.todos == 0 entao
        jogo.estado = "venceu"
        som.efeito("acerto")
    fim
fim

funcao desenhar()
    Aliens.desenhar(jogo.aliens)
    Nave.desenhar(jogo.nave)
    Tiros.desenhar(jogo.tiros, "branco")
    Tiros.desenhar(jogo.tiros_aliens, "vermelho")
    tela.cor("branco")
    tela.texto(\`Pontos: {jogo.pontos}\`, 8, 6, 16)
    tela.texto(\`Vidas: {jogo.vidas}\`, 400, 6, 16)
    se jogo.estado ~= "jogando" entao
        local aviso = se jogo.estado == "venceu" entao "Você venceu!" senao "Fim de jogo!"
        aviso ..= " Espaço joga de novo"
        tela.texto(aviso, (tela.largura - tela.largura_texto(aviso, 20)) / 2, 170, 20)
    fim
fim

funcao ao_apertar_tecla(tecla)
    se tecla ~= "espaco" entao retorne fim
    se jogo.estado ~= "jogando" entao
        carregar()
    senaose jogo.nave.recarga <= 0 entao
        Tiros.novo(jogo.tiros, jogo.nave.x + 15, jogo.nave.y - 8, -Config.VEL_TIRO)
        jogo.nave.recarga = 0.35
        som.efeito("laser")
    fim
fim
`;

export const JOGO_PACMAN = `-- PAC-MAN (versão para aprender) · use as setas; espaço recomeça
-- Organização: Config, Mapa, Entidade (o que Pac e fantasmas têm em comum),
-- Pac, Fantasma e as funções do jogo, como no LÖVE.

local Config = {
    T = 16,           -- tamanho de cada quadradinho do labirinto
    X0 = 72, Y0 = 22, -- onde o labirinto começa na tela
    VEL_PAC = 6,      -- quadradinhos por segundo
    VEL_FANTASMA = 4.5,
    VEL_ASSUSTADO = 3,
    TEMPO_SUSTO = 6,  -- segundos que os fantasmas ficam azuis
}

-- # parede   . comida   o pílula de poder   P Pac   G fantasma   - porta da casa
local MAPA = {
    "#####################",
    "#.........#.........#",
    "#o###.###.#.###.###o#",
    "#...................#",
    "#.###.#.#####.#.###.#",
    "#.....#...#...#.....#",
    "#####.###.#.###.#####",
    "    #.#.......#.#    ",
    "#####.#.##-##.#.#####",
    "     ...#GGG#...     ",
    "#####.#.#####.#.#####",
    "    #.#.......#.#    ",
    "#####.#.#####.#.#####",
    "#.........#.........#",
    "#.###.###.#.###.###.#",
    "#o..#.....P.....#..o#",
    "###.#.#.#####.#.#.###",
    "#.....#...#...#.....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
}

local SPRITE_FANTASMA = {
    "..XXXX..",
    ".XXXXXX.",
    "XWWXXWWX",
    "XWBXXWBX",
    "XXXXXXXX",
    "XXXXXXXX",
    "XXXXXXXX",
    "X.XX.XX.",
}

-- As chaves são textos com nomes de teclas: assim a tecla apertada já é a direção.
local DIRECOES = {
    ["cima"] = {dx = 0, dy = -1},
    ["baixo"] = {dx = 0, dy = 1},
    ["esquerda"] = {dx = -1, dy = 0},
    ["direita"] = {dx = 1, dy = 0},
}
local OPOSTA = {["cima"] = "baixo", ["baixo"] = "cima", ["esquerda"] = "direita", ["direita"] = "esquerda"}
local ORDEM = {"cima", "esquerda", "baixo", "direita"}

local jogo = {}

-- ===== Mapa =====
local Mapa = {colunas = 21}

funcao Mapa.letra(col, lin)
    se lin < 1 ou lin > #MAPA entao retorne "#" fim
    se col < 1 ou col > Mapa.colunas entao retorne " " fim -- túnel
    retorne texto.letra(MAPA[lin], col)
fim

funcao Mapa.livre(col, lin, fantasma)
    local ch = Mapa.letra(col, lin)
    se ch == "#" entao retorne falso fim
    se ch == "-" entao retorne fantasma fim -- só fantasma passa pela porta
    retorne verdadeiro
fim

funcao Mapa.procurar(letra)
    local achados = {}
    para lin, linha em MAPA faca
        para col = 1, #linha faca
            se texto.letra(linha, col) == letra entao
                lista.insira(achados, {col = col, lin = lin})
            fim
        fim
    fim
    retorne achados
fim

funcao Mapa.paredes()
    -- matriz só com paredes e porta, para desenhar tudo de uma vez com tela.pixels
    local resultado = {}
    para i, linha em MAPA faca
        local s = ""
        para col = 1, #linha faca
            local ch = texto.letra(linha, col)
            s ..= se ch == "#" ou ch == "-" entao ch senao "."
        fim
        resultado[i] = s
    fim
    retorne resultado
fim

-- ===== Entidade: movimento em grade, usado pelo Pac e pelos fantasmas =====
local Entidade = {}

funcao Entidade.nova(col, lin, vel)
    retorne {col = col, lin = lin, col0 = col, lin0 = lin, dir = nulo, prog = 0, vel = vel}
fim

funcao Entidade.posicao(ent)
    local dx, dy = 0, 0
    se ent.dir ~= nulo entao
        dx, dy = DIRECOES[ent.dir].dx, DIRECOES[ent.dir].dy
    fim
    local x = Config.X0 + (ent.col - 1 + dx * ent.prog) * Config.T + Config.T / 2
    local y = Config.Y0 + (ent.lin - 1 + dy * ent.prog) * Config.T + Config.T / 2
    retorne x, y
fim

funcao Entidade.pode_ir(ent, dir, fantasma)
    local d = DIRECOES[dir]
    retorne Mapa.livre(ent.col + d.dx, ent.lin + d.dy, fantasma)
fim

funcao Entidade.dar_volta(ent)
    se ent.col < 1 entao ent.col = Mapa.colunas fim
    se ent.col > Mapa.colunas entao ent.col = 1 fim
fim

-- "escolher(ent)" decide a direção em cada quadradinho; "chegou(ent)" é avisada na chegada
funcao Entidade.andar(ent, dt, escolher, chegou)
    se ent.dir == nulo entao
        ent.dir = escolher(ent)
        se ent.dir == nulo entao retorne fim
    fim
    ent.prog += ent.vel * dt
    enquanto ent.prog >= 1 faca
        local d = DIRECOES[ent.dir]
        ent.col += d.dx
        ent.lin += d.dy
        Entidade.dar_volta(ent)
        ent.prog -= 1
        se chegou ~= nulo entao chegou(ent) fim
        ent.dir = escolher(ent)
        se ent.dir == nulo entao
            ent.prog = 0
            interrompa
        fim
    fim
fim

funcao Entidade.reiniciar(ent)
    ent.col, ent.lin, ent.dir, ent.prog = ent.col0, ent.lin0, nulo, 0
fim

funcao Entidade.distancia(a, b)
    local ax, ay = Entidade.posicao(a)
    local bx, by = Entidade.posicao(b)
    retorne matematica.raiz((ax - bx) ^ 2 + (ay - by) ^ 2)
fim

-- ===== Pac =====
local Pac = {}

funcao Pac.novo()
    local p = Mapa.procurar("P")[1]
    local pac = Entidade.nova(p.col, p.lin, Config.VEL_PAC)
    pac.quer = nulo
    retorne pac
fim

funcao Pac.escolher(pac)
    se pac.quer ~= nulo e Entidade.pode_ir(pac, pac.quer, falso) entao retorne pac.quer fim
    se pac.dir ~= nulo e Entidade.pode_ir(pac, pac.dir, falso) entao retorne pac.dir fim
    retorne nulo
fim

funcao Pac.virar(pac, dir)
    pac.quer = dir
    -- meia-volta acontece na hora, mesmo no meio do caminho
    se pac.dir ~= nulo e OPOSTA[pac.dir] == dir entao
        local d = DIRECOES[pac.dir]
        pac.col += d.dx
        pac.lin += d.dy
        Entidade.dar_volta(pac)
        pac.prog = 1 - pac.prog
        pac.dir = dir
    fim
fim

funcao Pac.desenhar(pac)
    local x, y = Entidade.posicao(pac)
    local boca = matematica.abs(matematica.sen(jogo.tempo * 12)) * 40 + 4
    local giro = 0
    se pac.dir == "baixo" entao giro = 90 senaose pac.dir == "esquerda" entao giro = 180 senaose pac.dir == "cima" entao giro = 270 fim
    tela.cor("amarelo")
    tela.arco(x, y, Config.T / 2 - 1, giro + boca, giro + 360 - boca)
fim

-- ===== Fantasma =====
local Fantasma = {}

funcao Fantasma.novo(col, lin, cor)
    local f = Entidade.nova(col, lin, Config.VEL_FANTASMA)
    f.cor = cor
    retorne f
fim

funcao Fantasma.escolher(f)
    -- dentro da casa: procura a porta
    se Mapa.letra(f.col, f.lin) == "G" ou Mapa.letra(f.col, f.lin) == "-" entao
        se Entidade.pode_ir(f, "cima", verdadeiro) entao retorne "cima" fim
        retorne se f.col < 11 entao "direita" senao "esquerda"
    fim
    local opcoes = {}
    para _, dir em ORDEM faca
        se dir ~= OPOSTA[f.dir ou ""] e Entidade.pode_ir(f, dir, falso) entao
            lista.insira(opcoes, dir)
        fim
    fim
    se #opcoes == 0 entao
        retorne se f.dir ~= nulo entao OPOSTA[f.dir] senao nulo
    fim
    se jogo.susto > 0 ou matematica.aleatorio() < 0.25 entao
        retorne lista.sorteie(opcoes) -- assustado ou distraído: anda ao acaso
    fim
    -- persegue: escolhe a direção que mais aproxima do Pac
    local melhor, menor = opcoes[1], matematica.infinito
    para _, dir em opcoes faca
        local d = DIRECOES[dir]
        local dist = (f.col + d.dx - jogo.pac.col) ^ 2 + (f.lin + d.dy - jogo.pac.lin) ^ 2
        se dist < menor entao
            melhor, menor = dir, dist
        fim
    fim
    retorne melhor
fim

funcao Fantasma.desenhar(f)
    local x, y = Entidade.posicao(f)
    local cor = f.cor
    se jogo.susto > 0 entao
        local pisca = jogo.susto < 2 e matematica.piso(jogo.tempo * 6) % 2 == 0
        cor = se pisca entao "branco" senao "azul"
    fim
    tela.pixels(SPRITE_FANTASMA, x - 8, y - 8, 2, {X = cor, W = "branco", B = "azul"})
fim

-- ===== Jogo =====
local funcao comer(pac)
    local linha = jogo.comida[pac.lin]
    se linha == nulo ou linha[pac.col] == nulo entao retorne fim
    local ch = linha[pac.col]
    linha[pac.col] = nulo
    jogo.restantes -= 1
    se ch == "o" entao
        jogo.pontos += 50
        jogo.susto = Config.TEMPO_SUSTO
        som.efeito("acerto")
    senao
        jogo.pontos += 10
    fim
fim

local funcao perder_vida()
    jogo.vidas -= 1
    som.efeito("erro")
    se jogo.vidas <= 0 entao
        jogo.estado = "perdeu"
        retorne
    fim
    Entidade.reiniciar(jogo.pac)
    para _, f em jogo.fantasmas faca Entidade.reiniciar(f) fim
fim

funcao carregar()
    tela.cor_fundo("preto")
    jogo.paredes = Mapa.paredes()
    jogo.comida = {}
    jogo.restantes = 0
    para lin, linha em MAPA faca
        jogo.comida[lin] = {}
        para col = 1, #linha faca
            local ch = texto.letra(linha, col)
            se ch == "." ou ch == "o" entao
                jogo.comida[lin][col] = ch
                jogo.restantes += 1
            fim
        fim
    fim
    jogo.pac = Pac.novo()
    jogo.fantasmas = {}
    local cores = {"vermelho", "rosa", "ciano"}
    para i, p em Mapa.procurar("G") faca
        lista.insira(jogo.fantasmas, Fantasma.novo(p.col, p.lin, cores[i]))
    fim
    jogo.pontos, jogo.vidas, jogo.susto, jogo.tempo = 0, 3, 0, 0
    jogo.estado = "jogando"
fim

funcao atualizar(dt)
    jogo.tempo += dt
    se jogo.estado ~= "jogando" entao retorne fim
    jogo.susto = matematica.max(0, jogo.susto - dt)
    Entidade.andar(jogo.pac, dt, Pac.escolher, comer)
    para _, f em jogo.fantasmas faca
        f.vel = se jogo.susto > 0 entao Config.VEL_ASSUSTADO senao Config.VEL_FANTASMA
        Entidade.andar(f, dt, Fantasma.escolher)
        se jogo.estado == "jogando" e Entidade.distancia(f, jogo.pac) < Config.T * 0.6 entao
            se jogo.susto > 0 entao
                Entidade.reiniciar(f)
                jogo.pontos += 200
                som.efeito("moeda")
            senao
                perder_vida()
            fim
        fim
    fim
    se jogo.restantes == 0 entao jogo.estado = "venceu" fim
fim

funcao desenhar()
    tela.pixels(jogo.paredes, Config.X0, Config.Y0, Config.T, {["#"] = "azul", ["-"] = "rosa"})
    tela.cor("#ffcf9e")
    para lin, linha em pares(jogo.comida) faca
        para col, ch em pares(linha) faca
            local x = Config.X0 + (col - 1) * Config.T + Config.T / 2
            local y = Config.Y0 + (lin - 1) * Config.T + Config.T / 2
            tela.circulo(x, y, se ch == "o" entao 5 senao 2)
        fim
    fim
    Pac.desenhar(jogo.pac)
    para _, f em jogo.fantasmas faca Fantasma.desenhar(f) fim
    tela.cor("branco")
    tela.texto(\`Pontos: {jogo.pontos}\`, 8, 4, 14)
    tela.texto(\`Vidas: {jogo.vidas}\`, 412, 4, 14)
    se jogo.estado ~= "jogando" entao
        local aviso = se jogo.estado == "venceu" entao "Você venceu!" senao "Fim de jogo!"
        aviso ..= " Espaço recomeça"
        tela.cor("amarelo")
        tela.texto(aviso, (tela.largura - tela.largura_texto(aviso, 20)) / 2, 150, 20)
    fim
fim

funcao ao_apertar_tecla(tecla)
    se DIRECOES[tecla] ~= nulo e jogo.estado == "jogando" entao
        Pac.virar(jogo.pac, tecla)
    senaose tecla == "espaco" e jogo.estado ~= "jogando" entao
        carregar()
    fim
fim
`;

/** Exemplos para o seletor do editor (nome → código com a linha de idioma). */
export const EXEMPLOS: Record<string, string> = {
  "Jogo: Cobrinha (Snake)": JOGO_COBRINHA,
  "Jogo: Pac-Man": JOGO_PACMAN,
  "Jogo: Invasores do Espaço": JOGO_INVASORES,
  "Tartaruga: espiral": TARTARUGA_ESPIRAL,
  "Tartaruga: polígonos": TARTARUGA_POLIGONOS,
  "Tartaruga: estrela preenchida": TARTARUGA_ESTRELA,
  "Tartaruga: árvore fractal": TARTARUGA_ARVORE,
  "Tartaruga: flor e carimbos": TARTARUGA_FLOR,
  "Tartaruga: corrida (várias tartarugas)": TARTARUGA_CORRIDA,
};
