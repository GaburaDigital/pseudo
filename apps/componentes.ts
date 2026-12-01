// Catálogo de componentes do PSEUDO apps (parte 5a).
//
// Cada tipo diz: nomes nos três idiomas, propriedades (com tipo e valor inicial),
// eventos, ações (métodos) e como se desenha na página. O mesmo código desenha o app
// no montador e no HTML exportado.

import type { Lang } from "../src/lexicon.js";

export type N3 = Record<Lang, string>;
const N = (pt: string, en: string, es: string): N3 => ({ pt, en, es });

export type TipoProp = "texto" | "textoLongo" | "numero" | "booleano" | "cor" | "escolha" | "imagem" | "som" | "video" | "scratch" | "lista" | "tamanho";

export interface PropDef {
  id: string;
  names: N3;
  tipo: TipoProp;
  padrao: any;
  /** Para "escolha": [valor, nomes]. */
  opcoes?: [string, N3][];
  /** Só o programa vê (não aparece no painel de propriedades). */
  soPrograma?: boolean;
  /** O programa não pode mudar. */
  leitura?: boolean;
  min?: number;
  max?: number;
  dica?: string;
}

export interface MetodoDef {
  id: string;
  names: N3;
  /** Nomes dos argumentos (para os blocos e a ajuda). */
  args: N3[];
  /** Devolve um valor (vira bloco redondo). */
  retorna?: boolean;
  dica: string;
}

export type Categoria = "interface" | "organizacao" | "midia" | "desenho" | "mapas" | "sensores" | "conexao" | "armazenamento";

export interface TipoDef {
  id: string;
  names: N3;
  /** Nome inicial dos componentes deste tipo (Botao1, Botao2...). */
  prefixo: N3;
  dica: string;
  categoria: Categoria;
  /** Caminho SVG (grade de 24, traço 2). */
  icone: string;
  visivel: boolean;
  container?: boolean;
  props: PropDef[];
  eventos: string[];
  metodos: MetodoDef[];
  /** Aviso de memória/bateria mostrado no montador. */
  aviso?: string;
}

export const CATEGORIAS: { id: Categoria; names: N3 }[] = [
  { id: "interface", names: N("Interface", "User interface", "Interfaz") },
  { id: "organizacao", names: N("Organização", "Layout", "Organización") },
  { id: "midia", names: N("Mídia", "Media", "Medios") },
  { id: "desenho", names: N("Desenho", "Drawing", "Dibujo") },
  { id: "mapas", names: N("Mapas", "Maps", "Mapas") },
  { id: "sensores", names: N("Sensores e tempo", "Sensors & time", "Sensores y tiempo") },
  { id: "conexao", names: N("Conexões", "Connectivity", "Conexiones") },
  { id: "armazenamento", names: N("Guardar dados", "Storage", "Guardar datos") },
];

// ------------------------------------------------------------
// Eventos dos componentes (quando Botao1.clicado faca)
// ------------------------------------------------------------
export const EVENTOS_APP = [
  { id: "changed", names: N("mudou", "changed", "cambio") },
  { id: "touched", names: N("tocado", "touched", "tocado") },
  { id: "dragged", names: N("arrastado", "dragged", "arrastrado") },
  { id: "timer", names: N("tique", "tick", "tic") },
  { id: "selected", names: N("escolhido", "selected", "elegido") },
  { id: "pressed", names: N("pressionado", "pressed", "presionado") },
  { id: "released", names: N("solto", "released", "soltado") },
  { id: "long_click", names: N("segurado", "long_clicked", "mantenido") },
  { id: "returned", names: N("voltou", "returned", "volvio") },
  { id: "finished", names: N("terminou", "finished", "termino") },
  { id: "shaken", names: N("chacoalhado", "shaken", "agitado") },
  { id: "loud", names: N("barulho", "loud", "ruido") },
  { id: "received", names: N("recebeu", "received", "recibio") },
  { id: "connected", names: N("conectou", "connected", "conecto") },
  { id: "disconnected", names: N("desconectou", "disconnected", "desconecto") },
];
/** "clicado" já existe no PSEUDO (Scratch); os componentes usam o mesmo. */
export const NOMES_EVENTO: Record<string, N3> = {
  clicked: N("clicado", "clicked", "clic"),
  ...Object.fromEntries(EVENTOS_APP.map((e) => [e.id, e.names])),
};
export const DICA_EVENTO: Record<string, string> = {
  clicked: "Quando o componente é tocado ou clicado.",
  changed: "Quando o valor muda (texto digitado, chave ligada, deslizador movido).",
  touched: "Quando a área de desenho é tocada. Use toque_x e toque_y.",
  dragged: "Quando o dedo ou o mouse arrasta na área de desenho. Use toque_x, toque_y, anterior_x e anterior_y.",
  timer: "A cada intervalo do temporizador.",
  selected: "Quando um item da lista é escolhido. Use escolhido e indice.",
  pressed: "Quando o botão começa a ser apertado.",
  released: "Quando o botão é solto.",
  long_click: "Quando o botão fica apertado por um tempo.",
  returned: "Quando outra tela fecha e volta para esta. Use resultado.",
  finished: "Quando o som ou o vídeo termina de tocar.",
  shaken: "Quando o celular é chacoalhado.",
  loud: "Quando o som do microfone passa do limite.",
  received: "Quando chega uma mensagem (da placa ou do projeto Scratch). Veja ultima_linha ou ultima_mensagem.",
  connected: "Quando a conexão com a placa fica pronta.",
  disconnected: "Quando a placa desconecta.",
};

// ------------------------------------------------------------
// Propriedades comuns
// ------------------------------------------------------------
const ALIN_H: [string, N3][] = [["esquerda", N("esquerda", "left", "izquierda")], ["centro", N("centro", "center", "centro")], ["direita", N("direita", "right", "derecha")]];
const ALIN_V: [string, N3][] = [["topo", N("topo", "top", "arriba")], ["centro", N("centro", "center", "centro")], ["baixo", N("baixo", "bottom", "abajo")]];

const P = {
  visivel: (): PropDef => ({ id: "visible", names: N("visivel", "visible", "visible"), tipo: "booleano", padrao: true }),
  ativo: (): PropDef => ({ id: "enabled", names: N("ativo", "enabled", "activo"), tipo: "booleano", padrao: true }),
  largura: (p = "auto"): PropDef => ({ id: "width", names: N("largura", "width", "ancho"), tipo: "tamanho", padrao: p }),
  altura: (p = "auto"): PropDef => ({ id: "height", names: N("altura", "height", "alto"), tipo: "tamanho", padrao: p }),
  texto: (p = ""): PropDef => ({ id: "text", names: N("texto", "text", "texto"), tipo: "texto", padrao: p }),
  corFundo: (p = ""): PropDef => ({ id: "background", names: N("cor_fundo", "background_color", "color_fondo"), tipo: "cor", padrao: p }),
  corTexto: (p = ""): PropDef => ({ id: "text_color", names: N("cor_texto", "text_color", "color_texto"), tipo: "cor", padrao: p }),
  fonte: (p = 16): PropDef => ({ id: "font_size", names: N("tamanho_fonte", "font_size", "tamano_fuente"), tipo: "numero", padrao: p, min: 8, max: 96 }),
  negrito: (): PropDef => ({ id: "bold", names: N("negrito", "bold", "negrita"), tipo: "booleano", padrao: false }),
  alinH: (p = "esquerda"): PropDef => ({ id: "align_h", names: N("alinhamento_h", "align_h", "alineacion_h"), tipo: "escolha", padrao: p, opcoes: ALIN_H }),
  alinV: (p = "topo"): PropDef => ({ id: "align_v", names: N("alinhamento_v", "align_v", "alineacion_v"), tipo: "escolha", padrao: p, opcoes: ALIN_V }),
  espaco: (p = 8): PropDef => ({ id: "gap", names: N("espaco", "gap", "espacio"), tipo: "numero", padrao: p, min: 0, max: 64 }),
  raio: (p = 0): PropDef => ({ id: "radius", names: N("arredondamento", "corner_radius", "redondeo"), tipo: "numero", padrao: p, min: 0, max: 60 }),
  corBorda: (p = ""): PropDef => ({ id: "border_color", names: N("cor_borda", "border_color", "color_borde"), tipo: "cor", padrao: p }),
  margem: (p = 0): PropDef => ({ id: "padding", names: N("margem", "padding", "margen"), tipo: "numero", padrao: p, min: 0, max: 64 }),
};

const M = (id: string, names: N3, args: N3[], dica: string, retorna = false): MetodoDef => ({ id, names, args, dica, retorna });
const A = {
  texto: N("texto", "text", "texto"), x: N("x", "x", "x"), y: N("y", "y", "y"), raio: N("raio", "radius", "radio"),
  largura: N("largura", "width", "ancho"), altura: N("altura", "height", "alto"), chave: N("chave", "key", "clave"), valor: N("valor", "value", "valor"),
  nota: N("nota", "note", "nota"), duracao: N("duracao", "duration", "duracion"), pergunta: N("pergunta", "question", "pregunta"),
  op1: N("opcao1", "option1", "opcion1"), op2: N("opcao2", "option2", "opcion2"), preenchido: N("preenchido", "filled", "relleno"),
};

// ------------------------------------------------------------
// Ícones dos botões (SVG, traço 2, grade de 24)
// ------------------------------------------------------------
export const ICONES: Record<string, [N3, string]> = {
  nenhum: [N("nenhum", "none", "ninguno"), ""],
  play: [N("play", "play", "play"), "M7 4v16l13-8z"],
  pausa: [N("pausa", "pause", "pausa"), "M7 4h3v16H7zM14 4h3v16h-3z"],
  parar: [N("parar", "stop", "detener"), "M6 6h12v12H6z"],
  mais: [N("mais", "plus", "mas"), "M12 5v14M5 12h14"],
  menos: [N("menos", "minus", "menos"), "M5 12h14"],
  certo: [N("certo", "check", "correcto"), "M5 12l5 5L20 7"],
  errado: [N("errado", "close", "incorrecto"), "M6 6l12 12M18 6 6 18"],
  esquerda: [N("esquerda", "left", "izquierda"), "M15 5l-7 7 7 7"],
  direita: [N("direita", "right", "derecha"), "M9 5l7 7-7 7"],
  cima: [N("cima", "up", "arriba"), "M5 15l7-7 7 7"],
  baixo: [N("baixo", "down", "abajo"), "M5 9l7 7 7-7"],
  coracao: [N("coracao", "heart", "corazon"), "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"],
  estrela: [N("estrela", "star", "estrella"), "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"],
  casa: [N("casa", "home", "casa"), "M3 11l9-8 9 8M5 9v11h14V9"],
  som: [N("som", "sound", "sonido"), "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7"],
  musica: [N("musica", "music", "musica"), "M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"],
  camera: [N("camera", "camera", "camara"), "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"],
  engrenagem: [N("engrenagem", "gear", "engranaje"), "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.3-1.3.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L6 7.3 4 7l-1 3 2 1v2l-2 1 1 3 2-.3 1.3 1.3-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.3-1.3 2 .3 1-3-2-1z"],
  lixeira: [N("lixeira", "trash", "papelera"), "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"],
  raio: [N("raio", "bolt", "rayo"), "M13 2 4 14h7l-1 8 9-12h-7z"],
};
const ICONES_OPCOES: [string, N3][] = Object.entries(ICONES).map(([k, [n]]) => [k, n]);

// ------------------------------------------------------------
// Tipos
// ------------------------------------------------------------
export const TIPOS: TipoDef[] = [
  {
    id: "Screen", names: N("Tela", "Screen", "Pantalla"), prefixo: N("Tela", "Screen", "Pantalla"), categoria: "organizacao", visivel: true, container: true,
    dica: "A tela do app. Cada tela tem o seu programa.",
    icone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
    props: [
      { id: "title", names: N("titulo", "title", "titulo"), tipo: "texto", padrao: "" },
      P.corFundo("#ffffff"), P.alinH("esquerda"), P.alinV("topo"), P.espaco(8), P.margem(12),
      { id: "scroll", names: N("rolagem", "scroll", "desplazamiento"), tipo: "booleano", padrao: true },
      { id: "background_image", names: N("imagem_fundo", "background_image", "imagen_fondo"), tipo: "imagem", padrao: "" },
      { id: "result", names: N("resultado", "result", "resultado"), tipo: "texto", padrao: "", soPrograma: true, leitura: true },
    ],
    eventos: ["returned"], metodos: [],
  },
  {
    id: "VerticalArrangement", names: N("OrganizacaoVertical", "VerticalArrangement", "OrganizacionVertical"), prefixo: N("Vertical", "Vertical", "Vertical"),
    categoria: "organizacao", visivel: true, container: true, dica: "Coloca os componentes um embaixo do outro.",
    icone: "M5 3h14v5H5zM5 10h14v4H5zM5 16h14v5H5z",
    props: [P.alinH(), P.alinV(), P.espaco(), P.margem(), P.corFundo(), P.raio(), P.corBorda(), P.largura("cheia"), P.altura(), P.visivel()],
    eventos: [], metodos: [],
  },
  {
    id: "HorizontalArrangement", names: N("OrganizacaoHorizontal", "HorizontalArrangement", "OrganizacionHorizontal"), prefixo: N("Horizontal", "Horizontal", "Horizontal"),
    categoria: "organizacao", visivel: true, container: true, dica: "Coloca os componentes lado a lado.",
    icone: "M3 5h5v14H3zM10 5h4v14h-4zM16 5h5v14h-5z",
    props: [P.alinH(), P.alinV("centro"), P.espaco(), P.margem(), P.corFundo(), P.raio(), P.corBorda(), P.largura("cheia"), P.altura(), P.visivel()],
    eventos: [], metodos: [],
  },
  {
    id: "TableArrangement", names: N("Grade", "TableArrangement", "Cuadricula"), prefixo: N("Grade", "Table", "Cuadricula"),
    categoria: "organizacao", visivel: true, container: true, dica: "Coloca os componentes em linhas e colunas.",
    icone: "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z",
    props: [{ id: "columns", names: N("colunas", "columns", "columnas"), tipo: "numero", padrao: 2, min: 1, max: 8 }, P.espaco(), P.margem(), P.corFundo(), P.raio(), P.corBorda(), P.largura("cheia"), P.visivel()],
    eventos: [], metodos: [],
  },
  {
    id: "Button", names: N("Botao", "Button", "Boton"), prefixo: N("Botao", "Button", "Boton"), categoria: "interface", visivel: true,
    dica: "Um botão para tocar. Use quando Botao1.clicado faca.",
    icone: "M4 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM8 12h8",
    props: [
      P.texto("Botão"), P.corFundo("#4c5bd4"), P.corTexto("#ffffff"), P.fonte(16), P.negrito(),
      { id: "shape", names: N("forma", "shape", "forma"), tipo: "escolha", padrao: "arredondado", opcoes: [["arredondado", N("arredondado", "rounded", "redondeado")], ["retangular", N("retangular", "rectangular", "rectangular")], ["pilula", N("pilula", "pill", "pildora")], ["circulo", N("circulo", "circle", "circulo")]] },
      { id: "style", names: N("estilo", "style", "estilo"), tipo: "escolha", padrao: "preenchido", opcoes: [["preenchido", N("preenchido", "filled", "relleno")], ["contorno", N("contorno", "outline", "contorno")], ["texto", N("texto", "text", "texto")], ["elevado", N("elevado", "raised", "elevado")]] },
      { id: "icon", names: N("icone", "icon", "icono"), tipo: "escolha", padrao: "nenhum", opcoes: ICONES_OPCOES },
      { id: "picture", names: N("imagem", "picture", "imagen"), tipo: "imagem", padrao: "" },
      P.ativo(), P.visivel(), P.largura(), P.altura(),
    ],
    eventos: ["clicked", "pressed", "released", "long_click"], metodos: [],
  },
  {
    id: "Label", names: N("Rotulo", "Label", "Etiqueta"), prefixo: N("Rotulo", "Label", "Etiqueta"), categoria: "interface", visivel: true,
    dica: "Mostra um texto na tela.",
    icone: "M4 7V5h16v2M12 5v14M9 19h6",
    props: [P.texto("Texto"), P.corTexto("#1b1e29"), P.fonte(16), P.negrito(),
      { id: "italic", names: N("italico", "italic", "cursiva"), tipo: "booleano", padrao: false },
      { id: "text_align", names: N("alinhamento", "text_align", "alineacion"), tipo: "escolha", padrao: "esquerda", opcoes: ALIN_H },
      P.corFundo(), P.raio(), P.margem(), P.visivel(), P.largura(), P.altura()],
    eventos: ["clicked"], metodos: [],
  },
  {
    id: "TextBox", names: N("CaixaTexto", "TextBox", "CajaTexto"), prefixo: N("CaixaTexto", "TextBox", "CajaTexto"), categoria: "interface", visivel: true,
    dica: "Um campo para a pessoa digitar.",
    icone: "M3 6h18v12H3zM7 10v4",
    props: [P.texto(""), { id: "hint", names: N("dica", "hint", "pista"), tipo: "texto", padrao: "Digite aqui" },
      { id: "numbers_only", names: N("so_numeros", "numbers_only", "solo_numeros"), tipo: "booleano", padrao: false },
      { id: "multiline", names: N("varias_linhas", "multiline", "varias_lineas"), tipo: "booleano", padrao: false },
      { id: "password", names: N("senha", "password", "contrasena"), tipo: "booleano", padrao: false },
      P.fonte(16), P.ativo(), P.visivel(), P.largura("cheia"), P.altura()],
    eventos: ["changed"],
    metodos: [M("focus", N("focar", "focus", "enfocar"), [], "Coloca o cursor no campo."), M("hide_keyboard", N("esconder_teclado", "hide_keyboard", "ocultar_teclado"), [], "Fecha o teclado do celular.")],
  },
  {
    id: "Switch", names: N("Interruptor", "Switch", "Interruptor"), prefixo: N("Interruptor", "Switch", "Interruptor"), categoria: "interface", visivel: true,
    dica: "Liga e desliga (chave ou caixa de marcar).",
    icone: "M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7zM16 12h.01",
    props: [P.texto("Ligar"), { id: "on", names: N("ligado", "on", "encendido"), tipo: "booleano", padrao: false },
      { id: "style", names: N("estilo", "style", "estilo"), tipo: "escolha", padrao: "chave", opcoes: [["chave", N("chave", "switch", "interruptor")], ["caixa", N("caixa", "checkbox", "casilla")], ["botao", N("botao", "toggle_button", "boton")]] },
      { id: "on_color", names: N("cor_ligado", "on_color", "color_encendido"), tipo: "cor", padrao: "#4c5bd4" },
      { id: "size", names: N("tamanho", "size", "tamano"), tipo: "escolha", padrao: "medio", opcoes: [["pequeno", N("pequeno", "small", "pequeno")], ["medio", N("medio", "medium", "mediano")], ["grande", N("grande", "large", "grande")]] },
      { id: "text_side", names: N("lado_texto", "text_side", "lado_texto"), tipo: "escolha", padrao: "direita", opcoes: [["direita", N("direita", "right", "derecha")], ["esquerda", N("esquerda", "left", "izquierda")]] },
      P.corTexto("#1b1e29"), P.fonte(16), P.ativo(), P.visivel(), P.largura()],
    eventos: ["changed"], metodos: [],
  },
  {
    id: "Slider", names: N("Deslizador", "Slider", "Deslizador"), prefixo: N("Deslizador", "Slider", "Deslizador"), categoria: "interface", visivel: true,
    dica: "Escolhe um número arrastando.",
    icone: "M3 12h18M9 8v8",
    props: [{ id: "min", names: N("minimo", "min", "minimo"), tipo: "numero", padrao: 0 }, { id: "max", names: N("maximo", "max", "maximo"), tipo: "numero", padrao: 100 },
      { id: "value", names: N("valor", "value", "valor"), tipo: "numero", padrao: 50 }, { id: "step", names: N("passo", "step", "paso"), tipo: "numero", padrao: 1 },
      { id: "orientation", names: N("orientacao", "orientation", "orientacion"), tipo: "escolha", padrao: "horizontal", opcoes: [["horizontal", N("horizontal", "horizontal", "horizontal")], ["vertical", N("vertical", "vertical", "vertical")]] },
      { id: "color", names: N("cor", "color", "color"), tipo: "cor", padrao: "#4c5bd4" },
      P.ativo(), P.visivel(), P.largura("cheia"), P.altura()],
    eventos: ["changed"], metodos: [],
  },
  {
    id: "ListView", names: N("Lista", "ListView", "ListaVista"), prefixo: N("Lista", "List", "Lista"), categoria: "interface", visivel: true,
    dica: "Mostra uma lista para escolher um item.",
    icone: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    props: [{ id: "items", names: N("itens", "items", "elementos"), tipo: "lista", padrao: ["Item 1", "Item 2", "Item 3"] },
      { id: "selection", names: N("escolhido", "selection", "elegido"), tipo: "texto", padrao: "", soPrograma: true },
      { id: "index", names: N("indice", "index", "indice"), tipo: "numero", padrao: 0, soPrograma: true },
      { id: "filter", names: N("busca", "filter", "busqueda"), tipo: "booleano", padrao: false },
      P.corTexto("#1b1e29"), P.fonte(16), P.visivel(), P.largura("cheia"), P.altura()],
    eventos: ["selected"], metodos: [],
  },
  {
    id: "Image", names: N("Imagem", "Image", "Imagen"), prefixo: N("Imagem", "Image", "Imagen"), categoria: "midia", visivel: true,
    dica: "Mostra uma imagem (envie em Recursos).",
    icone: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01",
    props: [{ id: "picture", names: N("imagem", "picture", "imagen"), tipo: "imagem", padrao: "" },
      { id: "rotation", names: N("rotacao", "rotation", "rotacion"), tipo: "numero", padrao: 0 },
      P.raio(),
      P.visivel(), P.largura("120"), P.altura("120")],
    eventos: ["clicked"], metodos: [],
  },
  {
    id: "Sound", names: N("Som", "Sound", "Sonido"), prefixo: N("Som", "Sound", "Sonido"), categoria: "midia", visivel: false,
    dica: "Toca sons enviados em Recursos ou notas musicais.",
    icone: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
    props: [{ id: "source", names: N("fonte", "source", "fuente"), tipo: "som", padrao: "" }, { id: "volume", names: N("volume", "volume", "volumen"), tipo: "numero", padrao: 80, min: 0, max: 100 },
      { id: "instrument", names: N("instrumento", "instrument", "instrumento"), tipo: "escolha", padrao: "piano", opcoes: [["piano", N("piano", "piano", "piano")], ["flauta", N("flauta", "flute", "flauta")], ["guitarra", N("guitarra", "guitar", "guitarra")], ["8bit", N("8bit", "8bit", "8bit")]] }],
    eventos: ["finished"],
    metodos: [M("play", N("tocar", "play", "tocar"), [], "Toca o som da fonte."), M("stop", N("parar", "stop", "detener"), [], "Para o som."),
      M("pause", N("pausar", "pause", "pausar"), [], "Pausa o som."), M("note", N("nota", "note", "nota"), [A.nota, A.duracao], "Toca uma nota (ex.: \"do4\", 0.5) e espera ela terminar."),
      M("vibrate", N("vibrar", "vibrate", "vibrar"), [A.duracao], "Vibra o celular (em segundos), se ele deixar.")],
  },
  {
    id: "Canvas", names: N("Desenho", "Canvas", "Lienzo"), prefixo: N("Desenho", "Canvas", "Lienzo"), categoria: "desenho", visivel: true,
    dica: "Área para desenhar com o dedo ou com código. (0, 0) é o canto de cima à esquerda.",
    icone: "M3 3h18v18H3zM7 15l3-3 2 2 5-5",
    props: [P.corFundo("#ffffff"), { id: "paint_color", names: N("cor_pincel", "paint_color", "color_pincel"), tipo: "cor", padrao: "#1b1e29" },
      { id: "line_width", names: N("espessura", "line_width", "grosor"), tipo: "numero", padrao: 4, min: 1, max: 60 },
      { id: "background_image", names: N("imagem_fundo", "background_image", "imagen_fondo"), tipo: "imagem", padrao: "" },
      P.fonte(18), P.largura("cheia"), P.altura("260"), P.visivel(),
      { id: "touch_x", names: N("toque_x", "touch_x", "toque_x"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true },
      { id: "touch_y", names: N("toque_y", "touch_y", "toque_y"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true },
      { id: "prev_x", names: N("anterior_x", "prev_x", "anterior_x"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true },
      { id: "prev_y", names: N("anterior_y", "prev_y", "anterior_y"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true },
      { id: "canvas_width", names: N("largura_px", "width_px", "ancho_px"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true },
      { id: "canvas_height", names: N("altura_px", "height_px", "alto_px"), tipo: "numero", padrao: 0, soPrograma: true, leitura: true }],
    eventos: ["touched", "dragged", "released"],
    metodos: [
      M("clear", N("limpar", "clear", "limpiar"), [], "Apaga tudo."),
      M("line", N("linha", "line", "linea"), [A.x, A.y, N("x2", "x2", "x2"), N("y2", "y2", "y2")], "Linha de (x, y) até (x2, y2)."),
      M("circle", N("circulo", "circle", "circulo"), [A.x, A.y, A.raio, A.preenchido], "Círculo com centro em (x, y). Último valor: verdadeiro para pintar por dentro."),
      M("rect", N("retangulo", "rect", "rectangulo"), [A.x, A.y, A.largura, A.altura, A.preenchido], "Retângulo a partir do canto (x, y)."),
      M("dot", N("ponto", "dot", "punto"), [A.x, A.y], "Um ponto do tamanho da espessura."),
      M("text", N("escrever", "write", "escribir"), [A.texto, A.x, A.y], "Escreve um texto na posição."),
    ],
  },
  {
    id: "Clock", names: N("Temporizador", "Clock", "Temporizador"), prefixo: N("Temporizador", "Clock", "Temporizador"), categoria: "sensores", visivel: false,
    dica: "Dispara o evento tique a cada intervalo (em milissegundos).",
    icone: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    props: [{ id: "interval", names: N("intervalo", "interval", "intervalo"), tipo: "numero", padrao: 1000, min: 16 },
      { id: "on", names: N("ligado", "on", "encendido"), tipo: "booleano", padrao: true },
      { id: "repeat", names: N("repetir", "repeat", "repetir"), tipo: "booleano", padrao: true }],
    eventos: ["timer"], metodos: [],
  },
  {
    id: "Notifier", names: N("Aviso", "Notifier", "Aviso"), prefixo: N("Aviso", "Notifier", "Aviso"), categoria: "interface", visivel: false,
    dica: "Mostra mensagens rápidas, alertas e perguntas.",
    icone: "M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0",
    props: [],
    eventos: [],
    metodos: [
      M("show", N("mostrar", "show", "mostrar"), [A.texto], "Mensagem rápida que some sozinha."),
      M("alert", N("alerta", "alert", "alerta"), [A.texto], "Janela com OK. O programa espera a pessoa tocar em OK."),
      M("choose", N("perguntar", "choose", "preguntar"), [A.pergunta, A.op1, A.op2], "Pergunta com dois botões. Devolve o texto do botão escolhido.", true),
      M("ask_text", N("pedir_texto", "ask_text", "pedir_texto"), [A.pergunta], "Pede um texto e devolve o que a pessoa digitou.", true),
    ],
  },
  {
    id: "TinyDB", names: N("BancoLocal", "TinyDB", "BancoLocal"), prefixo: N("Banco", "TinyDB", "Banco"), categoria: "armazenamento", visivel: false,
    dica: "Guarda dados no aparelho (continuam lá quando o app abre de novo).",
    icone: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    props: [{ id: "namespace", names: N("gaveta", "namespace", "cajon"), tipo: "texto", padrao: "dados" }],
    eventos: [],
    metodos: [
      M("store", N("guardar", "store", "guardar"), [A.chave, A.valor], "Guarda um valor (texto, número, verdadeiro/falso ou lista)."),
      M("get", N("pegar", "get", "obtener"), [A.chave, N("padrao", "default", "predeterminado")], "Devolve o valor guardado (ou o padrão).", true),
      M("remove", N("apagar", "remove", "borrar"), [A.chave], "Apaga um valor."),
      M("clear_all", N("apagar_tudo", "clear_all", "borrar_todo"), [], "Apaga tudo desta gaveta."),
      M("keys", N("chaves", "keys", "claves"), [], "Lista das chaves guardadas.", true),
    ],
  },
];

export const TIPO = new Map(TIPOS.map((t) => [t.id, t]));


// ============================================================
// Parte 5b: câmera, vídeo, mapa, sensores, conexão com placas, Scratch
// ============================================================
const LIGADO = (p = true): PropDef => ({ id: "on", names: N("ligado", "on", "encendido"), tipo: "booleano", padrao: p });
const LEITURA = (id: string, names: N3, padrao: any = 0): PropDef => ({ id, names, tipo: "numero", padrao, soPrograma: true, leitura: true });
const CAMERA_OPCOES: [string, N3][] = [["traseira", N("traseira", "back", "trasera")], ["frontal", N("frontal", "front", "frontal")]];

TIPOS.push(
  {
    id: "Camera", names: N("Camera", "Camera", "Camara"), prefixo: N("Camera", "Camera", "Camara"), categoria: "midia", visivel: true,
    dica: "Mostra a câmera do aparelho e tira fotos. A foto pode ir para uma Imagem: Imagem1.imagem = Camera1:foto().",
    icone: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
    aviso: "A câmera gasta bateria e pede permissão. Só funciona em página segura (https ou arquivo aberto no aparelho).",
    props: [
      { id: "facing", names: N("camera", "facing", "camara"), tipo: "escolha", padrao: "traseira", opcoes: CAMERA_OPCOES },
      { id: "mirror", names: N("espelhar", "mirror", "espejo"), tipo: "booleano", padrao: false },
      LIGADO(true), P.raio(12), P.largura("cheia"), P.altura("240"), P.visivel(),
    ],
    eventos: ["clicked"],
    metodos: [
      M("photo", N("foto", "photo", "foto"), [], "Tira uma foto e devolve a imagem (use em Imagem1.imagem).", true),
      M("switch", N("trocar", "switch", "cambiar"), [], "Troca entre a câmera da frente e a de trás."),
    ],
  },
  {
    id: "VideoPlayer", names: N("Video", "VideoPlayer", "Video"), prefixo: N("Video", "Video", "Video"), categoria: "midia", visivel: true,
    dica: "Toca vídeos enviados em Recursos e grava clipes curtos com a câmera.",
    icone: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
    aviso: "Vídeos são pesados: prefira clipes curtos (poucos segundos) e pequenos.",
    props: [
      { id: "source", names: N("fonte", "source", "fuente"), tipo: "video", padrao: "" },
      { id: "controls", names: N("controles", "controls", "controles"), tipo: "booleano", padrao: true },
      { id: "repeat", names: N("repetir", "repeat", "repetir"), tipo: "booleano", padrao: false },
      { id: "muted", names: N("mudo", "muted", "silencio"), tipo: "booleano", padrao: false },
      { id: "volume", names: N("volume", "volume", "volumen"), tipo: "numero", padrao: 80, min: 0, max: 100 },
      { id: "max_seconds", names: N("duracao_maxima", "max_seconds", "duracion_maxima"), tipo: "numero", padrao: 10, min: 1, max: 60 },
      { id: "facing", names: N("camera", "facing", "camara"), tipo: "escolha", padrao: "traseira", opcoes: CAMERA_OPCOES },
      { id: "recording", names: N("gravando", "recording", "grabando"), tipo: "booleano", padrao: false, soPrograma: true, leitura: true },
      P.raio(12), P.largura("cheia"), P.altura("240"), P.visivel(),
    ],
    eventos: ["finished"],
    metodos: [
      M("play", N("tocar", "play", "tocar"), [], "Toca o vídeo."), M("pause", N("pausar", "pause", "pausar"), [], "Pausa."),
      M("stop", N("parar", "stop", "detener"), [], "Para e volta ao começo."),
      M("record", N("gravar", "record", "grabar"), [N("segundos", "seconds", "segundos")], "Grava um clipe com a câmera (até duracao_maxima segundos) e espera terminar. Depois o vídeo gravado fica na fonte."),
      M("stop_recording", N("parar_gravacao", "stop_recording", "detener_grabacion"), [], "Termina a gravação antes do tempo."),
    ],
  },
  {
    id: "Map", names: N("Mapa", "Map", "Mapa"), prefixo: N("Mapa", "Map", "Mapa"), categoria: "mapas", visivel: true,
    dica: "Mapa do OpenStreetMap com marcadores. Precisa de internet para carregar o mapa.",
    icone: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
    aviso: "O mapa só aparece com internet (o resto do app funciona sem).",
    props: [
      { id: "latitude", names: N("latitude", "latitude", "latitud"), tipo: "numero", padrao: -3.7319 },
      { id: "longitude", names: N("longitude", "longitude", "longitud"), tipo: "numero", padrao: -38.5267 },
      { id: "zoom", names: N("zoom", "zoom", "zoom"), tipo: "numero", padrao: 13, min: 1, max: 19 },
      LEITURA("touch_lat", N("toque_lat", "touch_lat", "toque_lat")),
      LEITURA("touch_lon", N("toque_lon", "touch_lon", "toque_lon")),
      { id: "selection", names: N("escolhido", "selection", "elegido"), tipo: "texto", padrao: "", soPrograma: true },
      P.raio(12), P.largura("cheia"), P.altura("300"), P.visivel(),
    ],
    eventos: ["touched", "selected"],
    metodos: [
      M("center", N("centralizar", "center", "centrar"), [N("latitude", "latitude", "latitud"), N("longitude", "longitude", "longitud"), N("zoom", "zoom", "zoom")], "Mostra esse ponto no meio do mapa (zoom é opcional)."),
      M("marker", N("marcador", "marker", "marcador"), [N("latitude", "latitude", "latitud"), N("longitude", "longitude", "longitud"), N("texto", "text", "texto"), N("cor", "color", "color")], "Coloca um marcador. Tocar nele dispara escolhido (Mapa1.escolhido é o texto)."),
      M("clear_markers", N("limpar_marcadores", "clear_markers", "limpiar_marcadores"), [], "Tira todos os marcadores."),
      M("line", N("linha", "line", "linea"), [N("lat1", "lat1", "lat1"), N("lon1", "lon1", "lon1"), N("lat2", "lat2", "lat2"), N("lon2", "lon2", "lon2")], "Desenha uma linha entre dois pontos (ex.: um caminho)."),
      M("distance", N("distancia", "distance", "distancia"), [N("lat1", "lat1", "lat1"), N("lon1", "lon1", "lon1"), N("lat2", "lat2", "lat2"), N("lon2", "lon2", "lon2")], "Distância em metros entre dois pontos.", true),
    ],
  },
  {
    id: "Accelerometer", names: N("Acelerometro", "Accelerometer", "Acelerometro"), prefixo: N("Acelerometro", "Accelerometer", "Acelerometro"), categoria: "sensores", visivel: false,
    dica: "Mede a inclinação e o movimento do celular. Bom para jogos de inclinar e para \"chacoalhe para sortear\".",
    icone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM2 8l2 2-2 2M22 8l-2 2 2 2",
    props: [
      LEITURA("x", N("x", "x", "x")), LEITURA("y", N("y", "y", "y")), LEITURA("z", N("z", "z", "z")),
      LEITURA("tilt_forward", N("inclinacao_frente", "tilt_forward", "inclinacion_frente")),
      LEITURA("tilt_side", N("inclinacao_lado", "tilt_side", "inclinacion_lado")),
      { id: "sensitivity", names: N("sensibilidade", "sensitivity", "sensibilidad"), tipo: "numero", padrao: 15, min: 5, max: 40 },
      LIGADO(true),
    ],
    eventos: ["changed", "shaken"],
    metodos: [M("request_permission", N("pedir_permissao", "request_permission", "pedir_permiso"), [], "No iPhone, pede permissão para os sensores (chame num toque de botão).")],
  },
  {
    id: "LocationSensor", names: N("Localizacao", "LocationSensor", "Ubicacion"), prefixo: N("Localizacao", "Location", "Ubicacion"), categoria: "sensores", visivel: false,
    dica: "Posição do aparelho pelo GPS. Combina com o Mapa.",
    icone: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    aviso: "O GPS gasta bateria e pede permissão.",
    props: [
      { ...LEITURA("latitude", N("latitude", "latitude", "latitud")) }, { ...LEITURA("longitude", N("longitude", "longitude", "longitud")) },
      LEITURA("accuracy", N("precisao", "accuracy", "precision")), LEITURA("altitude", N("altitude", "altitude", "altitud")),
      LEITURA("speed", N("velocidade", "speed", "velocidad")),
      { id: "has_position", names: N("tem_posicao", "has_position", "tiene_posicion"), tipo: "booleano", padrao: false, soPrograma: true, leitura: true },
      LIGADO(true),
    ],
    eventos: ["changed"], metodos: [],
  },
  {
    id: "SoundSensor", names: N("Microfone", "SoundSensor", "Microfono"), prefixo: N("Microfone", "Microphone", "Microfono"), categoria: "sensores", visivel: false,
    dica: "Mede o volume do som (0 a 100). Medidor de barulho, jogos de gritar...",
    icone: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
    aviso: "O microfone pede permissão e fica ouvindo enquanto o app está aberto.",
    props: [
      LEITURA("level", N("nivel", "level", "nivel")),
      { id: "threshold", names: N("limite", "threshold", "umbral"), tipo: "numero", padrao: 60, min: 1, max: 100 },
      LIGADO(true),
    ],
    eventos: ["changed", "loud"], metodos: [],
  },
  {
    id: "Compass", names: N("Bussola", "Compass", "Brujula"), prefixo: N("Bussola", "Compass", "Brujula"), categoria: "sensores", visivel: false,
    dica: "Direção para onde o celular aponta, em graus (0 = norte, 90 = leste). Nem todo aparelho tem.",
    icone: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
    props: [LEITURA("heading", N("direcao", "heading", "direccion")), { id: "available", names: N("disponivel", "available", "disponible"), tipo: "booleano", padrao: false, soPrograma: true, leitura: true }, LIGADO(true)],
    eventos: ["changed"],
    metodos: [M("request_permission", N("pedir_permissao", "request_permission", "pedir_permiso"), [], "No iPhone, pede permissão para a bússola (chame num toque de botão).")],
  },
  {
    id: "Connection", names: N("Conexao", "Connection", "Conexion"), prefixo: N("Conexao", "Connection", "Conexion"), categoria: "conexao", visivel: false,
    dica: "Conversa com Arduino (cabo USB), ESP32 ou micro:bit (Bluetooth) trocando linhas de texto.",
    icone: "M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5",
    aviso: "Precisa do Chrome ou Edge. USB: computador ou Android. Bluetooth: Android e computador (não funciona no iPhone). Conecte a partir de um toque em botão.",
    props: [
      { id: "board", names: N("placa", "board", "placa"), tipo: "escolha", padrao: "arduino", opcoes: [["arduino", N("arduino", "arduino", "arduino")], ["esp32", N("esp32", "esp32", "esp32")], ["microbit", N("microbit", "microbit", "microbit")]] },
      { id: "baud", names: N("velocidade_serial", "baud_rate", "velocidad_serial"), tipo: "numero", padrao: 9600 },
      { id: "connected", names: N("conectado", "connected", "conectado"), tipo: "booleano", padrao: false, soPrograma: true, leitura: true },
      { id: "last_line", names: N("ultima_linha", "last_line", "ultima_linea"), tipo: "texto", padrao: "", soPrograma: true, leitura: true },
    ],
    eventos: ["received", "connected", "disconnected"],
    metodos: [
      M("connect", N("conectar", "connect", "conectar"), [], "Abre a janela do navegador para escolher a placa. Chame dentro de quando Botao1.clicado."),
      M("disconnect", N("desconectar", "disconnect", "desconectar"), [], "Desconecta."),
      M("send", N("enviar", "send", "enviar"), [N("texto", "text", "texto")], "Envia uma linha de texto para a placa (com quebra de linha no fim)."),
    ],
  },
  {
    id: "ScratchProject", names: N("ProjetoScratch", "ScratchProject", "ProyectoScratch"), prefixo: N("Scratch", "Scratch", "Scratch"), categoria: "midia", visivel: true,
    dica: "Roda um projeto do Scratch/TurboWarp exportado pelo TurboWarp Packager (arquivo .html). O app pode enviar mensagens e ler/mudar variáveis.",
    icone: "M12 3c3 0 5 2 5 4.5 2 .5 4 2.3 4 5A6.5 6.5 0 0 1 14.5 19h-5A6.5 6.5 0 0 1 3 12.5C3 9.8 5 8 7 7.5 7 5 9 3 12 3z",
    aviso: "Projetos do Packager costumam ter de 2 a 5 MB: o app exportado fica pesado.",
    props: [
      { id: "file", names: N("arquivo", "file", "archivo"), tipo: "scratch", padrao: "" },
      { id: "last_message", names: N("ultima_mensagem", "last_message", "ultimo_mensaje"), tipo: "texto", padrao: "", soPrograma: true, leitura: true },
      P.raio(12), P.largura("cheia"), P.altura("300"), P.visivel(),
    ],
    eventos: ["received"],
    metodos: [
      M("start", N("iniciar", "start", "iniciar"), [], "Aperta a bandeira verde."),
      M("stop", N("parar", "stop", "detener"), [], "Para o projeto."),
      M("broadcast", N("enviar", "send", "enviar"), [N("mensagem", "message", "mensaje")], "Envia uma mensagem (transmita) para o projeto Scratch."),
      M("get_var", N("variavel", "variable", "variable"), [N("nome", "name", "nombre")], "Valor de uma variável do Scratch.", true),
      M("set_var", N("mudar_variavel", "set_variable", "cambiar_variable"), [N("nome", "name", "nombre"), N("valor", "value", "valor")], "Muda uma variável do Scratch."),
    ],
  },
);
for (const t of TIPOS.slice(-9)) TIPO.set(t.id, t);

/** Avisos do montador (memória, bateria, tamanho). Não impedem nada. */
export const LIMITES = {
  componentesPorTela: 120,
  recursosBytes: 3 * 1024 * 1024,
  recursoBytes: 800 * 1024,
  intervaloMinimo: 25,
};
