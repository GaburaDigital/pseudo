// Léxico do PSEUDO: palavras-chave, tipos, eventos e nomes de teclas nos três idiomas.
// O "id canônico" de cada palavra é o nome dela no Luau (ou um nome em inglês, quando
// a palavra só existe no PSEUDO). Tudo que traduz código passa por aqui.

export type Lang = "pt" | "en" | "es";
export const LANGS: Lang[] = ["pt", "en", "es"];

/** Palavras-chave reservadas. Chave = id canônico (Luau). */
export const KEYWORDS: Record<string, Record<Lang, string>> = {
  if: { pt: "se", en: "if", es: "si" },
  then: { pt: "entao", en: "then", es: "entonces" },
  elseif: { pt: "senaose", en: "elseif", es: "sinosi" },
  else: { pt: "senao", en: "else", es: "sino" },
  end: { pt: "fim", en: "end", es: "fin" },
  while: { pt: "enquanto", en: "while", es: "mientras" },
  do: { pt: "faca", en: "do", es: "hacer" },
  for: { pt: "para", en: "for", es: "para" },
  in: { pt: "em", en: "in", es: "en" },
  repeat: { pt: "repita", en: "repeat", es: "repetir" },
  until: { pt: "ate", en: "until", es: "hasta" },
  break: { pt: "interrompa", en: "break", es: "interrumpir" },
  continue: { pt: "continue", en: "continue", es: "continuar" },
  function: { pt: "funcao", en: "function", es: "funcion" },
  return: { pt: "retorne", en: "return", es: "retornar" },
  local: { pt: "local", en: "local", es: "local" },
  and: { pt: "e", en: "and", es: "y&" },
  or: { pt: "ou", en: "or", es: "o|" },
  not: { pt: "nao", en: "not", es: "no" },
  true: { pt: "verdadeiro", en: "true", es: "verdadero" },
  false: { pt: "falso", en: "false", es: "falso" },
  nil: { pt: "nulo", en: "nil", es: "nulo" },
  when: { pt: "quando", en: "when", es: "cuando" },
};

/** Palavras contextuais (só têm sentido em certos lugares; fora deles são nomes comuns). */
export const CONTEXTUAL: Record<string, Record<Lang, string>> = {
  times: { pt: "vezes", en: "times", es: "veces" }, // repita 10 vezes
  forever: { pt: "sempre", en: "forever", es: "siempre" }, // para sempre / forever
  type: { pt: "tipo", en: "type", es: "tipo" },
  export: { pt: "exporte", en: "export", es: "exportar" },
};

/** Palavras reservadas do Luau (para renomear nomes do aluno na exportação). */
export const LUAU_RESERVED = new Set([
  "and", "break", "do", "else", "elseif", "end", "false", "for", "function", "if", "in",
  "local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while",
]);

/** Tipos primitivos. */
export const TYPES: Record<string, Record<Lang, string>> = {
  number: { pt: "numero", en: "number", es: "numero" },
  string: { pt: "texto", en: "string", es: "texto" },
  boolean: { pt: "logico", en: "boolean", es: "booleano" },
  nil: { pt: "nulo", en: "nil", es: "nulo" },
  any: { pt: "qualquer", en: "any", es: "cualquiera" },
  table: { pt: "tabela", en: "table", es: "tabla" },
};

/** Eventos de "quando ... faca". Chave = id canônico usado no runtime e no Luau. */
export const EVENTS: Record<string, Record<Lang, string>> = {
  start: { pt: "inicio", en: "start", es: "inicio" },
  key: { pt: "tecla", en: "key", es: "tecla" },
  clicked: { pt: "clicado", en: "clicked", es: "clic" },
  message: { pt: "mensagem", en: "message", es: "mensaje" },
  clone: { pt: "clone", en: "clone", es: "clon" },
  loudness_above: { pt: "volume_maior", en: "loudness_above", es: "volumen_mayor" },
  timer_above: { pt: "cronometro_maior", en: "timer_above", es: "cronometro_mayor" },
};

/** Nomes de teclas aceitos em tecla("..."). Letras e dígitos valem como estão. */
export const KEYS: Record<string, Record<Lang, string>> = {
  space: { pt: "espaco", en: "space", es: "espacio" },
  up: { pt: "cima", en: "up", es: "arriba" },
  down: { pt: "baixo", en: "down", es: "abajo" },
  left: { pt: "esquerda", en: "left", es: "izquierda" },
  right: { pt: "direita", en: "right", es: "derecha" },
  enter: { pt: "enter", en: "enter", es: "enter" },
  any: { pt: "qualquer", en: "any", es: "cualquiera" },
};

/**
 * Campos da tabela de tempo.data_atual() e opções de tempo.atual("...").
 * Os nomes seguem o idioma do programa e são traduzidos junto com ele.
 */
export const DATE_FIELDS: Record<string, Record<Lang, string>> = {
  year: { pt: "ano", en: "year", es: "anio" },
  month: { pt: "mes", en: "month", es: "mes" },
  day: { pt: "dia", en: "day", es: "dia" },
  hour: { pt: "hora", en: "hour", es: "hora" },
  minute: { pt: "minuto", en: "minute", es: "minuto" },
  second: { pt: "segundo", en: "second", es: "segundo" },
  weekday: { pt: "dia_semana", en: "weekday", es: "dia_semana" },
};

/** Diretiva de idioma na primeira linha: --!idioma pt / --!language en. */
export const LANG_DIRECTIVE: Record<Lang, string> = {
  pt: "--!idioma pt",
  en: "--!language en",
  es: "--!idioma es",
};
export const STRICT_DIRECTIVE: Record<Lang, string> = {
  pt: "--!estrito",
  en: "--!strict",
  es: "--!estricto",
};

// ---------- índices reversos (palavra escrita -> id canônico) ----------

function reverse(table: Record<string, Record<Lang, string>>): Record<Lang, Map<string, string>> {
  const out = { pt: new Map(), en: new Map(), es: new Map() } as Record<Lang, Map<string, string>>;
  for (const [id, names] of Object.entries(table)) {
    for (const lang of LANGS) out[lang].set(names[lang], id);
  }
  return out;
}

export const KEYWORD_BY_WORD = reverse(KEYWORDS);
export const CONTEXTUAL_BY_WORD = reverse(CONTEXTUAL);
export const TYPE_BY_WORD = reverse(TYPES);
export const EVENT_BY_WORD = reverse(EVENTS);
export const KEY_BY_WORD = reverse(KEYS);
export const DATE_FIELD_BY_WORD = reverse(DATE_FIELDS);

/** Se a palavra é palavra-chave em OUTRO idioma, diz qual (para dicas de erro). */
export function keywordInOtherLang(word: string, lang: Lang): { lang: Lang; id: string } | null {
  for (const other of LANGS) {
    if (other === lang) continue;
    const id = KEYWORD_BY_WORD[other].get(word);
    if (id && KEYWORDS[id][lang] !== word) return { lang: other, id };
  }
  return null;
}

/** Troca letras acentuadas pela forma sem acento (regra da especificação). */
export function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Distância de edição (para "você quis dizer ...?"). */
export function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const d: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[n];
}

export function closest(word: string, candidates: Iterable<string>): string | null {
  let best: string | null = null, bestD = Infinity;
  const limit = word.length <= 3 ? 1 : 2;
  for (const c of candidates) {
    const dd = editDistance(word.toLowerCase(), c.toLowerCase());
    if (dd < bestD && dd <= limit) { best = c; bestD = dd; }
  }
  return best;
}
