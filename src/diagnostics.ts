// Mensagens de erro do PSEUDO.
// Toda mensagem tem: piada, o que aconteceu, por que é erro, como corrigir, dica
// e, no fim, o código PSEUDO + o erro equivalente no Luau (sempre em inglês).

import type { Lang } from "./lexicon.js";

export type Tone = "zoeira" | "neutro";

export interface Position { line: number; col: number }
export interface Range { start: Position; end: Position }

export interface Fix {
  /** Rótulo do botão "corrigir". */
  label: string;
  /** Substituições no texto original (posições em índice de caractere). */
  edits: { from: number; to: number; text: string }[];
}

export interface DiagnosticParts {
  joke: string;
  what: string;
  why: string;
  fix: string;
  tip: string;
}

export interface Diagnostic {
  code: string;
  severity: "error" | "warning";
  range: Range;
  /** Índices de caractere no código (para editores). */
  from: number;
  to: number;
  parts: DiagnosticParts;
  luau: string;
  fixes: Fix[];
  /** Mensagem completa já formatada no idioma e tom pedidos. */
  text: string;
}

type Data = Record<string, any>;
type Msg = (d: Data) => DiagnosticParts;

const TYPE_WORDS: Record<Lang, Record<string, string>> = {
  pt: { number: "número", string: "texto", boolean: "lógico", nil: "nulo", table: "tabela", function: "função", thread: "roteiro", userdata: "objeto" },
  en: { number: "number", string: "string", boolean: "boolean", nil: "nil", table: "table", function: "function", thread: "thread", userdata: "userdata" },
  es: { number: "número", string: "texto", boolean: "booleano", nil: "nulo", table: "tabla", function: "función", thread: "hilo", userdata: "objeto" },
};
export function typeWord(t: string, lang: Lang): string {
  return TYPE_WORDS[lang][t] ?? t;
}

const LANG_NAME: Record<Lang, Record<Lang, string>> = {
  pt: { pt: "português", en: "inglês", es: "espanhol" },
  en: { pt: "Portuguese", en: "English", es: "Spanish" },
  es: { pt: "portugués", en: "inglés", es: "español" },
};

// --------------------------------------------------------------------------
// Catálogo. Cada código tem a mensagem nos três idiomas e o equivalente Luau.
// --------------------------------------------------------------------------

interface Entry { luau: (d: Data) => string; pt: Msg; en: Msg; es: Msg }

const C: Record<string, Entry> = {
  "PS-E001": {
    luau: (d) => `SyntaxError · Expected 'end' (to close '${d.openLuau}' at line ${d.openLine}), got ${d.gotLuau}`,
    pt: (d) => ({
      joke: `Opa! Você abriu um \`${d.open}\` na linha ${d.openLine} e foi embora sem fechar a porta.`,
      what: `O programa chegou em ${d.got} e o \`${d.open}\` da linha ${d.openLine} ainda estava aberto.`,
      why: `Todo \`se\`, \`para\`, \`enquanto\`, \`funcao\`, \`repita\` e \`quando\` precisa de um \`${d.end}\`. Sem ele, o PSEUDO não sabe onde o bloco termina.`,
      fix: `Coloque \`${d.end}\` depois da última linha que deve ficar dentro do \`${d.open}\`.`,
      tip: "Mantenha o recuo (os espaços no começo da linha). Ele mostra onde cada bloco começa e termina.",
    }),
    en: (d) => ({
      joke: `Whoops! You opened an \`${d.open}\` on line ${d.openLine} and left without closing the door.`,
      what: `The program reached ${d.got} and the \`${d.open}\` from line ${d.openLine} was still open.`,
      why: `Every \`if\`, \`for\`, \`while\`, \`function\`, \`repeat\` and \`when\` needs an \`${d.end}\`. Without it, PSEUDO can't tell where the block ends.`,
      fix: `Put \`${d.end}\` after the last line that belongs inside the \`${d.open}\`.`,
      tip: "Keep your indentation (the spaces at the start of each line). It shows where each block starts and ends.",
    }),
    es: (d) => ({
      joke: `¡Ups! Abriste un \`${d.open}\` en la línea ${d.openLine} y te fuiste sin cerrar la puerta.`,
      what: `El programa llegó a ${d.got} y el \`${d.open}\` de la línea ${d.openLine} seguía abierto.`,
      why: `Todo \`si\`, \`para\`, \`mientras\`, \`funcion\`, \`repetir\` y \`cuando\` necesita un \`${d.end}\`. Sin él, PSEUDO no sabe dónde termina el bloque.`,
      fix: `Pon \`${d.end}\` después de la última línea que debe quedar dentro del \`${d.open}\`.`,
      tip: "Mantén la sangría (los espacios al inicio de la línea). Muestra dónde empieza y termina cada bloque.",
    }),
  },
  "PS-E002": {
    luau: (d) => `UnknownGlobal (lint) · Unknown global '${d.name}'`,
    pt: (d) => ({
      joke: `Quem é \`${d.name}\`? Nunca vi mais gordo.`,
      what: `Na linha ${d.line} você usou \`${d.name}\`, mas nada com esse nome foi criado antes.`,
      why: "Uma variável precisa existir antes de ser usada: crie com `local` e dê um valor a ela.",
      fix: d.suggestion ? `Você quis dizer \`${d.suggestion}\`?` : `Crie a variável antes, por exemplo: \`local ${d.name} = 0\`.`,
      tip: "Maiúsculas contam: `Pontos` e `pontos` são nomes diferentes.",
    }),
    en: (d) => ({
      joke: `Who is \`${d.name}\`? Never heard of them.`,
      what: `On line ${d.line} you used \`${d.name}\`, but nothing with that name was created before.`,
      why: "A variable must exist before you use it: create it with `local` and give it a value.",
      fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : `Create it first, for example: \`local ${d.name} = 0\`.`,
      tip: "Case matters: `Score` and `score` are different names.",
    }),
    es: (d) => ({
      joke: `¿Quién es \`${d.name}\`? Ni idea.`,
      what: `En la línea ${d.line} usaste \`${d.name}\`, pero nada con ese nombre fue creado antes.`,
      why: "Una variable tiene que existir antes de usarla: créala con `local` y dale un valor.",
      fix: d.suggestion ? `¿Quisiste decir \`${d.suggestion}\`?` : `Créala antes, por ejemplo: \`local ${d.name} = 0\`.`,
      tip: "Las mayúsculas cuentan: `Puntos` y `puntos` son nombres distintos.",
    }),
  },
  "PS-E003": {
    luau: (d) => `attempt to index ${d.type ?? "nil"} with '${d.key}'`,
    pt: (d) => ({
      joke: `Você tentou abrir a gaveta \`${d.expr}.${d.key}\`, mas o armário \`${d.expr}\` nem existe.`,
      what: `Na linha ${d.line}, \`${d.expr}\` vale ${d.type === "nil" ? "`nulo`" : "um valor do tipo " + d.typeW}, então não dá para pegar \`${d.key}\` dentro dele.`,
      why: "Só dá para usar `.campo` ou `[índice]` em tabelas. `nulo` significa \"não tem nada aqui\".",
      fix: `Confira se \`${d.expr}\` recebeu uma tabela antes desta linha (ex.: \`${d.expr} = {}\`).`,
      tip: "Use `escreva(...)` para ver o valor de uma variável antes da linha que dá erro.",
    }),
    en: (d) => ({
      joke: `You tried to open the drawer \`${d.expr}.${d.key}\`, but the cabinet \`${d.expr}\` doesn't even exist.`,
      what: `On line ${d.line}, \`${d.expr}\` is ${d.type === "nil" ? "`nil`" : "a " + d.typeW}, so there is no \`${d.key}\` inside it.`,
      why: "You can only use `.field` or `[index]` on tables. `nil` means \"nothing here\".",
      fix: `Make sure \`${d.expr}\` got a table before this line (e.g. \`${d.expr} = {}\`).`,
      tip: "Use `print(...)` to see a variable's value before the failing line.",
    }),
    es: (d) => ({
      joke: `Intentaste abrir el cajón \`${d.expr}.${d.key}\`, pero el armario \`${d.expr}\` ni existe.`,
      what: `En la línea ${d.line}, \`${d.expr}\` vale ${d.type === "nil" ? "`nulo`" : "un valor " + d.typeW}, así que no hay \`${d.key}\` dentro.`,
      why: "Solo se puede usar `.campo` o `[índice]` en tablas. `nulo` significa \"aquí no hay nada\".",
      fix: `Revisa que \`${d.expr}\` haya recibido una tabla antes de esta línea (ej.: \`${d.expr} = {}\`).`,
      tip: "Usa `escribir(...)` para ver el valor de una variable antes de la línea con error.",
    }),
  },
  "PS-E004": {
    luau: (d) => d.kind === "annotation"
      ? `TypeError · Type '${d.got}' could not be converted into '${d.expected}'`
      : d.kind === "compare"
        ? `attempt to compare ${d.a} ${d.op} ${d.b}`
        : d.kind === "concat"
          ? `attempt to concatenate ${d.a} with ${d.b}`
          : d.kind === "unary"
            ? `attempt to perform arithmetic (unm) on ${d.a}`
            : d.kind === "len" ? `attempt to get length of a ${d.a} value`
              : `attempt to perform arithmetic (${d.opName}) on ${d.a} and ${d.b}`,
    pt: (d) => ({
      joke: d.kind === "annotation" ? `A caixa \`${d.name}\` tem etiqueta de ${d.expectedW}, mas você guardou ${d.gotW} dentro.` : "Tipos misturados, tipo água e óleo: não se misturam.",
      what: d.kind === "annotation"
        ? `Na linha ${d.line}, \`${d.name}\` foi declarada como ${d.expectedW}, mas recebeu um valor do tipo ${d.gotW}.`
        : d.kind === "len" ? `Na linha ${d.line} você pediu o tamanho (\`#\`) de um valor do tipo ${d.aW}.`
          : d.kind === "unary" ? `Na linha ${d.line} você usou \`-\` em um valor do tipo ${d.aW}.`
            : `Na linha ${d.line} você usou \`${d.op}\` entre ${d.aW} e ${d.bW}.`,
      why: d.kind === "concat" ? "O `..` junta textos e números. Outros tipos (tabela, nulo, lógico) precisam virar texto antes."
        : d.kind === "compare" ? "`<`, `>`, `<=` e `>=` só comparam dois números ou dois textos."
          : d.kind === "annotation" ? "A anotação de tipo é uma promessa: a variável só pode guardar aquele tipo."
            : d.kind === "len" ? "O `#` só mede textos e listas."
              : "Contas só funcionam com números. No PSEUDO um texto com número dentro (\"5\") continua sendo texto.",
      fix: d.kind === "concat" ? "Use `para_texto(valor)` para transformar o valor em texto antes de juntar."
        : d.kind === "annotation" ? `Guarde um valor do tipo ${d.expectedW} ou mude a anotação.`
          : "Use `para_numero(valor)` para transformar texto em número antes da conta.",
      tip: "Use `tipo_de(valor)` para descobrir o tipo de qualquer valor (ele responde em inglês, como no Luau: \"number\", \"string\"...).",
    }),
    en: (d) => ({
      joke: d.kind === "annotation" ? `The box \`${d.name}\` is labeled ${d.expectedW}, but you put a ${d.gotW} inside.` : "Mixed types, like oil and water: they don't mix.",
      what: d.kind === "annotation"
        ? `On line ${d.line}, \`${d.name}\` was declared as ${d.expectedW} but got a ${d.gotW}.`
        : d.kind === "len" ? `On line ${d.line} you asked for the length (\`#\`) of a ${d.aW}.`
          : d.kind === "unary" ? `On line ${d.line} you used \`-\` on a ${d.aW}.`
            : `On line ${d.line} you used \`${d.op}\` between a ${d.aW} and a ${d.bW}.`,
      why: d.kind === "concat" ? "`..` joins strings and numbers. Other types (table, nil, boolean) must become a string first."
        : d.kind === "compare" ? "`<`, `>`, `<=` and `>=` only compare two numbers or two strings."
          : d.kind === "annotation" ? "A type annotation is a promise: the variable can only hold that type."
            : d.kind === "len" ? "`#` only measures strings and lists."
              : "Math only works with numbers. In PSEUDO a string holding a number (\"5\") is still a string.",
      fix: d.kind === "concat" ? "Use `tostring(value)` before joining."
        : d.kind === "annotation" ? `Store a ${d.expectedW} or change the annotation.`
          : "Use `tonumber(value)` to turn the string into a number first.",
      tip: "Use `typeof(value)` to find out the type of any value.",
    }),
    es: (d) => ({
      joke: d.kind === "annotation" ? `La caja \`${d.name}\` dice ${d.expectedW}, pero guardaste ${d.gotW} adentro.` : "Tipos mezclados, como agua y aceite: no se mezclan.",
      what: d.kind === "annotation"
        ? `En la línea ${d.line}, \`${d.name}\` fue declarada como ${d.expectedW} pero recibió ${d.gotW}.`
        : d.kind === "len" ? `En la línea ${d.line} pediste el tamaño (\`#\`) de un valor ${d.aW}.`
          : d.kind === "unary" ? `En la línea ${d.line} usaste \`-\` en un valor ${d.aW}.`
            : `En la línea ${d.line} usaste \`${d.op}\` entre ${d.aW} y ${d.bW}.`,
      why: d.kind === "concat" ? "`..` une textos y números. Otros tipos (tabla, nulo, booleano) deben volverse texto antes."
        : d.kind === "compare" ? "`<`, `>`, `<=` y `>=` solo comparan dos números o dos textos."
          : d.kind === "annotation" ? "Una anotación de tipo es una promesa: la variable solo puede guardar ese tipo."
            : d.kind === "len" ? "`#` solo mide textos y listas."
              : "Las cuentas solo funcionan con números. En PSEUDO un texto con un número (\"5\") sigue siendo texto.",
      fix: d.kind === "concat" ? "Usa `a_texto(valor)` antes de unir."
        : d.kind === "annotation" ? `Guarda un valor ${d.expectedW} o cambia la anotación.`
          : "Usa `a_numero(valor)` para convertir el texto en número antes de la cuenta.",
      tip: "Usa `tipo_de(valor)` para descubrir el tipo de cualquier valor.",
    }),
  },
  "PS-E005": {
    luau: () => "Script timeout: exhausted allowed execution time (Roblox)",
    pt: (d) => ({
      joke: `Seu laço deu ${d.count} voltas sem respirar. O MetalgabuTRON ficou tonto @_@`,
      what: `O laço da linha ${d.line} rodou ${d.count} vezes seguidas sem nenhum \`espere\`.`,
      why: "Um laço que nunca para (ou demora demais) trava o jogo. Por isso o PSEUDO pausa o programa.",
      fix: "Confira se a condição do laço um dia fica falsa. Se o laço deve rodar para sempre, coloque `espere()` dentro dele.",
      tip: "`espere()` sem número espera só um quadro: o laço continua rápido, mas a tela consegue respirar.",
    }),
    en: (d) => ({
      joke: `Your loop spun ${d.count} times without breathing. MetalgabuTRON got dizzy @_@`,
      what: `The loop on line ${d.line} ran ${d.count} times in a row without any \`wait\`.`,
      why: "A loop that never stops (or takes too long) freezes the game, so PSEUDO paused the program.",
      fix: "Check that the loop condition eventually becomes false. If the loop should run forever, put `wait()` inside it.",
      tip: "`wait()` with no number waits a single frame: the loop stays fast but the screen can breathe.",
    }),
    es: (d) => ({
      joke: `Tu bucle dio ${d.count} vueltas sin respirar. MetalgabuTRON se mareó @_@`,
      what: `El bucle de la línea ${d.line} corrió ${d.count} veces seguidas sin ningún \`esperar\`.`,
      why: "Un bucle que nunca termina (o tarda demasiado) congela el juego, así que PSEUDO pausó el programa.",
      fix: "Revisa que la condición del bucle llegue a ser falsa. Si debe correr para siempre, pon `esperar()` dentro.",
      tip: "`esperar()` sin número espera un solo cuadro: el bucle sigue rápido, pero la pantalla respira.",
    }),
  },
  "PS-E006": {
    luau: () => "stack overflow",
    pt: (d) => ({
      joke: `A função \`${d.fn}\` chamou ela mesma ${d.depth} vezes. É espelho na frente de espelho.`,
      what: `Na linha ${d.line}, as chamadas de função passaram do limite de ${d.depth}.`,
      why: "Uma função que chama ela mesma (recursão) precisa de um caso de parada, senão nunca termina.",
      fix: "Coloque um `se` no começo da função que `retorne` sem chamar ela de novo quando o trabalho acabar.",
      tip: "Teste a função com números pequenos primeiro.",
    }),
    en: (d) => ({
      joke: `Function \`${d.fn}\` called itself ${d.depth} times. Mirror facing a mirror.`,
      what: `On line ${d.line}, function calls went past the limit of ${d.depth}.`,
      why: "A function that calls itself (recursion) needs a stopping case, or it never ends.",
      fix: "Add an `if` at the start of the function that `return`s without calling itself when the work is done.",
      tip: "Test the function with small numbers first.",
    }),
    es: (d) => ({
      joke: `La función \`${d.fn}\` se llamó a sí misma ${d.depth} veces. Espejo frente a espejo.`,
      what: `En la línea ${d.line}, las llamadas pasaron el límite de ${d.depth}.`,
      why: "Una función que se llama a sí misma (recursión) necesita un caso de parada, si no, nunca termina.",
      fix: "Pon un `si` al inicio de la función que haga `retornar` sin llamarse otra vez cuando el trabajo termine.",
      tip: "Prueba la función primero con números pequeños.",
    }),
  },
  "PS-E007": {
    luau: () => "SyntaxError · Luau names only accept letters without accents (A-Z, a-z), digits and _",
    pt: (d) => ({
      joke: `Aqui é programação, não redação: \`${d.word}\` se escreve \`${d.fixed}\`.`,
      what: `Na linha ${d.line} apareceu \`${d.word}\`, com acento ou ç.`,
      why: "No código (fora das aspas e dos comentários) só valem letras sem acento, números e `_`, igual ao Luau.",
      fix: `Troque por \`${d.fixed}\`.`,
      tip: "Dentro de textos entre aspas o acento é livre: `\"Você venceu!\"` funciona.",
    }),
    en: (d) => ({
      joke: `This is code, not an essay: \`${d.word}\` is written \`${d.fixed}\`.`,
      what: `On line ${d.line} we found \`${d.word}\`, with an accent.`,
      why: "In code (outside quotes and comments) only plain letters, digits and `_` are allowed, like in Luau.",
      fix: `Replace it with \`${d.fixed}\`.`,
      tip: "Accents are fine inside quoted text: `\"Café!\"` works.",
    }),
    es: (d) => ({
      joke: `Esto es programación, no redacción: \`${d.word}\` se escribe \`${d.fixed}\`.`,
      what: `En la línea ${d.line} apareció \`${d.word}\`, con tilde o ñ.`,
      why: "En el código (fuera de comillas y comentarios) solo valen letras sin tilde, números y `_`, como en Luau.",
      fix: `Cámbialo por \`${d.fixed}\`.`,
      tip: "Dentro de textos entre comillas las tildes son libres: `\"¡Ganaste!\"` funciona.",
    }),
  },
  "PS-E008": {
    luau: () => "(PSEUDO only) · in Luau this is `and` / `or`",
    pt: (d) => ({
      joke: `\`${d.word}\` sozinho no meio da condição? No espanhol ele precisa de companhia.`,
      what: `Na linha ${d.line}, \`${d.word}\` aparece entre duas expressões.`,
      why: "No espanhol, `y` e `o` são nomes livres. O \"e\" se escreve `y&` e o \"ou\" se escreve `o|`.",
      fix: `Troque por \`${d.word}${d.word === "y" ? "&" : "|"}\`.`,
      tip: "`&&` e `||` também funcionam.",
    }),
    en: (d) => ({
      joke: `\`${d.word}\` alone in the middle of a condition? In Spanish it needs company.`,
      what: `On line ${d.line}, \`${d.word}\` appears between two expressions.`,
      why: "In Spanish, `y` and `o` are free names. \"and\" is written `y&` and \"or\" is written `o|`.",
      fix: `Replace it with \`${d.word}${d.word === "y" ? "&" : "|"}\`.`,
      tip: "`&&` and `||` also work.",
    }),
    es: (d) => ({
      joke: `¿\`${d.word}\` solito en medio de la condición? Necesita compañía.`,
      what: `En la línea ${d.line}, \`${d.word}\` aparece entre dos expresiones.`,
      why: "En PSEUDO, `y` y `o` son nombres libres (como la coordenada `y`). El \"y\" lógico se escribe `y&` y el \"o\" se escribe `o|`.",
      fix: `¿Quisiste decir \`${d.word}${d.word === "y" ? "&" : "|"}\`?`,
      tip: "`&&` y `||` también funcionan.",
    }),
  },
  "PS-E009": {
    luau: () => "SyntaxError · Unexpected '!' (Luau uses '~=' for 'not equal')",
    pt: (d) => ({
      joke: "`!=` é sotaque de outra linguagem. Aqui o \"diferente\" se escreve `~=`.",
      what: `Na linha ${d.line} apareceu \`!=\`.`,
      why: "O PSEUDO segue o Luau, onde \"diferente de\" é `~=`.",
      fix: "Troque `!=` por `~=`.",
      tip: "Para negar uma condição inteira, use `nao`.",
    }),
    en: (d) => ({
      joke: "`!=` is an accent from another language. Here \"not equal\" is `~=`.",
      what: `On line ${d.line} we found \`!=\`.`,
      why: "PSEUDO follows Luau, where \"not equal\" is `~=`.",
      fix: "Replace `!=` with `~=`.",
      tip: "To negate a whole condition, use `not`.",
    }),
    es: (d) => ({
      joke: "`!=` es acento de otro lenguaje. Aquí \"distinto\" se escribe `~=`.",
      what: `En la línea ${d.line} apareció \`!=\`.`,
      why: "PSEUDO sigue a Luau, donde \"distinto de\" es `~=`.",
      fix: "Cambia `!=` por `~=`.",
      tip: "Para negar una condición entera, usa `no`.",
    }),
  },
  "PS-E010": {
    luau: (d) => `SyntaxError · Expected ${d.expectedLuau}, got ${d.gotLuau}`,
    pt: (d) => ({
      joke: d.other ? `Ei, \`${d.gotRaw}\` é ${LANG_NAME.pt[d.other as Lang]}! Este arquivo está em português.` : "Hmm, essa linha ficou embolada. O PSEUDO se perdeu.",
      what: `Na linha ${d.line} o PSEUDO esperava ${d.expected}, mas encontrou ${d.got}.`,
      why: "Cada comando tem uma ordem certa de palavras, como uma frase.",
      fix: d.other ? `Use \`${d.otherFix}\` no lugar de \`${d.gotRaw}\`.` : `Confira se faltou ${d.expected} antes de ${d.got}.`,
      tip: "Erros assim costumam estar na linha indicada ou logo antes dela.",
    }),
    en: (d) => ({
      joke: d.other ? `Hey, \`${d.gotRaw}\` is ${LANG_NAME.en[d.other as Lang]}! This file is in English.` : "Hmm, this line got tangled. PSEUDO got lost.",
      what: `On line ${d.line} PSEUDO expected ${d.expected} but found ${d.got}.`,
      why: "Each command has a set word order, like a sentence.",
      fix: d.other ? `Use \`${d.otherFix}\` instead of \`${d.gotRaw}\`.` : `Check if ${d.expected} is missing before ${d.got}.`,
      tip: "Errors like this are usually on the reported line or just before it.",
    }),
    es: (d) => ({
      joke: d.other ? `¡Oye, \`${d.gotRaw}\` es ${LANG_NAME.es[d.other as Lang]}! Este archivo está en español.` : "Mmm, esta línea quedó enredada. PSEUDO se perdió.",
      what: `En la línea ${d.line} PSEUDO esperaba ${d.expected}, pero encontró ${d.got}.`,
      why: "Cada comando tiene un orden de palabras, como una frase.",
      fix: d.other ? `Usa \`${d.otherFix}\` en lugar de \`${d.gotRaw}\`.` : `Revisa si falta ${d.expected} antes de ${d.got}.`,
      tip: "Estos errores suelen estar en la línea indicada o justo antes.",
    }),
  },
  "PS-E011": {
    luau: () => "SyntaxError · Malformed string; did you forget to finish it?",
    pt: (d) => ({
      joke: "Você abriu aspas e esqueceu de fechar. O texto fugiu!",
      what: `O texto que começa na linha ${d.line} não termina.`,
      why: "Todo texto começa e termina com o mesmo tipo de aspas: `\"...\"`, `'...'` ou `` `...` ``.",
      fix: "Feche as aspas no fim do texto.",
      tip: "Para um texto com várias linhas, use `[[ ... ]]`.",
    }),
    en: (d) => ({
      joke: "You opened quotes and forgot to close them. The text ran away!",
      what: `The string starting on line ${d.line} never ends.`,
      why: "Every string starts and ends with the same quote: `\"...\"`, `'...'` or `` `...` ``.",
      fix: "Close the quotes at the end of the text.",
      tip: "For multi-line text, use `[[ ... ]]`.",
    }),
    es: (d) => ({
      joke: "Abriste comillas y olvidaste cerrarlas. ¡El texto se escapó!",
      what: `El texto que empieza en la línea ${d.line} no termina.`,
      why: "Todo texto empieza y termina con las mismas comillas: `\"...\"`, `'...'` o `` `...` ``.",
      fix: "Cierra las comillas al final del texto.",
      tip: "Para texto de varias líneas, usa `[[ ... ]]`.",
    }),
  },
  "PS-E012": {
    luau: (d) => `attempt to call a ${d.type} value`,
    pt: (d) => ({
      joke: `Você tentou chamar \`${d.expr}\` como se fosse função, mas é ${d.typeW}. Ele não atende o telefone.`,
      what: `Na linha ${d.line}, \`${d.expr}(...)\` não é uma função: vale ${d.typeW}.`,
      why: "Só funções podem ser chamadas com parênteses.",
      fix: d.suggestion ? `Você quis dizer \`${d.suggestion}\`?` : `Confira o nome e se \`${d.expr}\` foi criado com \`funcao\`.`,
      tip: "Uma variável com o mesmo nome de uma função esconde a função.",
    }),
    en: (d) => ({
      joke: `You tried to call \`${d.expr}\` like a function, but it's a ${d.typeW}. It won't pick up the phone.`,
      what: `On line ${d.line}, \`${d.expr}(...)\` is not a function: it's a ${d.typeW}.`,
      why: "Only functions can be called with parentheses.",
      fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : `Check the name and that \`${d.expr}\` was created with \`function\`.`,
      tip: "A variable with the same name as a function hides the function.",
    }),
    es: (d) => ({
      joke: `Intentaste llamar a \`${d.expr}\` como función, pero es ${d.typeW}. No contesta el teléfono.`,
      what: `En la línea ${d.line}, \`${d.expr}(...)\` no es una función: vale ${d.typeW}.`,
      why: "Solo las funciones se pueden llamar con paréntesis.",
      fix: d.suggestion ? `¿Quisiste decir \`${d.suggestion}\`?` : `Revisa el nombre y que \`${d.expr}\` haya sido creado con \`funcion\`.`,
      tip: "Una variable con el mismo nombre que una función esconde la función.",
    }),
  },
  "PS-E013": {
    luau: (d) => d.zero ? "'for' step is zero" : "invalid 'for' initial value (number expected)",
    pt: (d) => ({
      joke: d.zero ? "Passo zero? Assim o laço anda sem sair do lugar." : "O `para` só sabe contar números.",
      what: d.zero ? `Na linha ${d.line}, o passo do \`para\` é 0.` : `Na linha ${d.line}, o início, o fim ou o passo do \`para\` não é número.`,
      why: "No `para i = inicio, fim, passo` os três valores são números e o passo não pode ser 0.",
      fix: d.zero ? "Use um passo como 1 ou -1." : "Use `para_numero(...)` se o valor vier de um texto.",
      tip: "Para contar de trás para frente: `para i = 10, 1, -1 faca`.",
    }),
    en: (d) => ({
      joke: d.zero ? "Step zero? The loop walks without moving." : "`for` can only count numbers.",
      what: d.zero ? `On line ${d.line}, the \`for\` step is 0.` : `On line ${d.line}, the start, end or step of the \`for\` is not a number.`,
      why: "In `for i = start, finish, step` all three are numbers and the step can't be 0.",
      fix: d.zero ? "Use a step like 1 or -1." : "Use `tonumber(...)` if the value comes from a string.",
      tip: "To count down: `for i = 10, 1, -1 do`.",
    }),
    es: (d) => ({
      joke: d.zero ? "¿Paso cero? Así el bucle camina sin moverse." : "`para` solo sabe contar números.",
      what: d.zero ? `En la línea ${d.line}, el paso del \`para\` es 0.` : `En la línea ${d.line}, el inicio, el fin o el paso del \`para\` no es número.`,
      why: "En `para i = inicio, fin, paso` los tres son números y el paso no puede ser 0.",
      fix: d.zero ? "Usa un paso como 1 o -1." : "Usa `a_numero(...)` si el valor viene de un texto.",
      tip: "Para contar hacia atrás: `para i = 10, 1, -1 hacer`.",
    }),
  },
  "PS-E014": {
    luau: (d) => `not enough memory (PSEUDO limit: ${d.limit} ${d.what})`,
    pt: (d) => ({
      joke: `Calma! Você passou do limite de ${d.limit} ${d.whatW}. O celular agradece.`,
      what: `Na linha ${d.line} o programa tentou passar de ${d.limit} ${d.whatW}.`,
      why: "Os limites protegem o aparelho de travar ou ficar sem memória.",
      fix: "Confira se não há um laço criando coisas sem parar. Se precisar mesmo de mais, mude o modo de limites nas configurações.",
      tip: "Os modos são Aula, Padrão e Livre.",
    }),
    en: (d) => ({
      joke: `Easy there! You went past the limit of ${d.limit} ${d.whatW}. Your phone says thanks.`,
      what: `On line ${d.line} the program tried to go over ${d.limit} ${d.whatW}.`,
      why: "Limits keep the device from freezing or running out of memory.",
      fix: "Check for a loop creating things nonstop. If you really need more, change the limits mode in settings.",
      tip: "The modes are Class, Default and Free.",
    }),
    es: (d) => ({
      joke: `¡Calma! Pasaste el límite de ${d.limit} ${d.whatW}. El celular te lo agradece.`,
      what: `En la línea ${d.line} el programa intentó pasar de ${d.limit} ${d.whatW}.`,
      why: "Los límites protegen al aparato de congelarse o quedarse sin memoria.",
      fix: "Revisa que no haya un bucle creando cosas sin parar. Si de verdad necesitas más, cambia el modo de límites.",
      tip: "Los modos son Clase, Normal y Libre.",
    }),
  },
  "PS-E015": {
    luau: (d) => `${d.message}`,
    pt: (d) => ({ joke: "O próprio programa levantou a mão e disse: deu ruim.", what: `Na linha ${d.line} o programa chamou \`erro\`: ${d.message}`, why: "`erro(...)` para o programa de propósito com uma mensagem.", fix: "Leia a mensagem: ela foi escrita por quem fez o programa.", tip: "Use `erro` para avisar quando algo chegou num estado impossível." }),
    en: (d) => ({ joke: "The program itself raised its hand and said: this went wrong.", what: `On line ${d.line} the program called \`error\`: ${d.message}`, why: "`error(...)` stops the program on purpose with a message.", fix: "Read the message: the program's author wrote it.", tip: "Use `error` to flag impossible situations." }),
    es: (d) => ({ joke: "El propio programa levantó la mano y dijo: salió mal.", what: `En la línea ${d.line} el programa llamó a \`error\`: ${d.message}`, why: "`error(...)` detiene el programa a propósito con un mensaje.", fix: "Lee el mensaje: lo escribió quien hizo el programa.", tip: "Usa `error` para avisar de situaciones imposibles." }),
  },
  "PS-E016": {
    luau: () => "SyntaxError · Assigned expression must be a variable or a field",
    pt: (d) => ({ joke: "Você tentou guardar algo numa coisa que não é gaveta.", what: `Na linha ${d.line}, o lado esquerdo do \`=\` não é uma variável nem um campo.`, why: "Só dá para guardar valores em variáveis (`x = 1`) ou campos (`nave.x = 1`, `lista[2] = 5`).", fix: "Para comparar, use `==` (dois iguais).", tip: "`=` guarda, `==` compara." }),
    en: (d) => ({ joke: "You tried to store something in a thing that isn't a drawer.", what: `On line ${d.line}, the left side of \`=\` is not a variable or a field.`, why: "Values can only be stored in variables (`x = 1`) or fields (`ship.x = 1`, `list[2] = 5`).", fix: "To compare, use `==` (two equals).", tip: "`=` stores, `==` compares." }),
    es: (d) => ({ joke: "Intentaste guardar algo en una cosa que no es cajón.", what: `En la línea ${d.line}, el lado izquierdo del \`=\` no es una variable ni un campo.`, why: "Solo se guardan valores en variables (`x = 1`) o campos (`nave.x = 1`, `lista[2] = 5`).", fix: "Para comparar, usa `==` (dos iguales).", tip: "`=` guarda, `==` compara." }),
  },
  "PS-E017": {
    luau: (d) => `invalid argument #${d.index} to '${d.fnLuau}' (${d.expected} expected, got ${d.got})`,
    pt: (d) => ({ joke: `\`${d.fn}\` pediu ${d.expectedW} e você entregou ${d.gotW}. Pedido errado!`, what: `Na linha ${d.line}, o valor nº ${d.index} de \`${d.fn}\` deveria ser ${d.expectedW}, mas é ${d.gotW}.`, why: "Cada função pronta espera certos tipos de valores.", fix: `Passe ${d.expectedW} como valor nº ${d.index}.`, tip: "No editor, passe o dedo/mouse sobre o nome da função para ver o que ela espera." }),
    en: (d) => ({ joke: `\`${d.fn}\` ordered a ${d.expectedW} and got a ${d.gotW}. Wrong order!`, what: `On line ${d.line}, argument #${d.index} of \`${d.fn}\` should be a ${d.expectedW} but is a ${d.gotW}.`, why: "Each built-in function expects certain types of values.", fix: `Pass a ${d.expectedW} as argument #${d.index}.`, tip: "In the editor, hover the function name to see what it expects." }),
    es: (d) => ({ joke: `\`${d.fn}\` pidió ${d.expectedW} y le diste ${d.gotW}. ¡Pedido equivocado!`, what: `En la línea ${d.line}, el valor nº ${d.index} de \`${d.fn}\` debería ser ${d.expectedW}, pero es ${d.gotW}.`, why: "Cada función lista espera ciertos tipos de valores.", fix: `Pasa ${d.expectedW} como valor nº ${d.index}.`, tip: "En el editor, pasa el dedo/ratón sobre el nombre de la función para ver qué espera." }),
  },
  "PS-E018": {
    luau: (d) => `(PSEUDO only) · unknown event '${d.name}' for Pseudo.on`,
    pt: (d) => ({ joke: `\`quando ${d.name}\`? Esse evento não está na agenda.`, what: `Na linha ${d.line}, \`${d.name}\` não é um evento conhecido.`, why: "Os eventos são os \"chapéus\" do Scratch: `inicio`, `tecla`, `clicado`, `mensagem`, `clone`, `volume_maior`, `cronometro_maior` e os do jogo/app.", fix: d.suggestion ? `Você quis dizer \`${d.suggestion}\`?` : "Escolha um dos eventos da lista.", tip: "Cada jogo ou app pode ter eventos próprios. Veja a lista na documentação dele." }),
    en: (d) => ({ joke: `\`when ${d.name}\`? That event isn't on the schedule.`, what: `On line ${d.line}, \`${d.name}\` is not a known event.`, why: "Events are Scratch's \"hat\" blocks: `start`, `key`, `clicked`, `message`, `clone`, `loudness_above`, `timer_above` and the game/app's own.", fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : "Pick an event from the list.", tip: "Each game or app can have its own events. Check its docs." }),
    es: (d) => ({ joke: `¿\`cuando ${d.name}\`? Ese evento no está en la agenda.`, what: `En la línea ${d.line}, \`${d.name}\` no es un evento conocido.`, why: "Los eventos son los \"sombreros\" de Scratch: `inicio`, `tecla`, `clic`, `mensaje`, `clon`, `volumen_mayor`, `cronometro_mayor` y los del juego/app.", fix: d.suggestion ? `¿Quisiste decir \`${d.suggestion}\`?` : "Elige un evento de la lista.", tip: "Cada juego o app puede tener eventos propios. Mira su documentación." }),
  },
  "PS-E019": {
    luau: (d) => `SyntaxError · Unexpected character '${d.char}'`,
    pt: (d) => ({ joke: `Que símbolo é esse, \`${d.char}\`? Parece hieróglifo.`, what: `Na linha ${d.line} apareceu o caractere \`${d.char}\`, que não faz parte da linguagem.`, why: "Fora de textos e comentários, só valem letras, números e os símbolos da linguagem.", fix: "Apague o caractere ou coloque-o dentro de aspas.", tip: "Copiar código de sites às vezes traz aspas “curvas”. Use aspas retas \"." }),
    en: (d) => ({ joke: `What symbol is \`${d.char}\`? Looks like hieroglyphs.`, what: `On line ${d.line} we found \`${d.char}\`, which isn't part of the language.`, why: "Outside strings and comments, only letters, digits and the language's symbols are allowed.", fix: "Delete it or put it inside quotes.", tip: "Code copied from websites sometimes has “curly” quotes. Use straight quotes \"." }),
    es: (d) => ({ joke: `¿Qué símbolo es \`${d.char}\`? Parece jeroglífico.`, what: `En la línea ${d.line} apareció \`${d.char}\`, que no es parte del lenguaje.`, why: "Fuera de textos y comentarios, solo valen letras, números y los símbolos del lenguaje.", fix: "Bórralo o ponlo entre comillas.", tip: "Copiar código de sitios web a veces trae comillas “curvas”. Usa comillas rectas \"." }),
  },
  "PS-E020": {
    luau: (d) => `SyntaxError · ${d.luauWord} outside a loop`,
    pt: (d) => ({ joke: `\`${d.word}\` fora de um laço? Não tem do que sair!`, what: `Na linha ${d.line}, \`${d.word}\` está fora de qualquer laço.`, why: "`interrompa` e `continue` só funcionam dentro de `para`, `enquanto` ou `repita`.", fix: "Mova a linha para dentro de um laço ou use `retorne` para sair de uma função.", tip: "Recuo ajuda a ver se a linha está dentro do laço." }),
    en: (d) => ({ joke: `\`${d.word}\` outside a loop? There's nothing to leave!`, what: `On line ${d.line}, \`${d.word}\` is outside any loop.`, why: "`break` and `continue` only work inside `for`, `while` or `repeat`.", fix: "Move it inside a loop, or use `return` to leave a function.", tip: "Indentation helps you see whether the line is inside the loop." }),
    es: (d) => ({ joke: `¿\`${d.word}\` fuera de un bucle? ¡No hay de dónde salir!`, what: `En la línea ${d.line}, \`${d.word}\` está fuera de cualquier bucle.`, why: "`interrumpir` y `continuar` solo funcionan dentro de `para`, `mientras` o `repetir`.", fix: "Mueve la línea dentro de un bucle o usa `retornar` para salir de una función.", tip: "La sangría ayuda a ver si la línea está dentro del bucle." }),
  },
  "PS-E021": {
    luau: (d) => `${d.message}`,
    pt: (d) => ({
      joke: `\`${d.fn}\` não entendeu o pedido e devolveu o prato.`,
      what: `Na linha ${d.line}, \`${d.fn}\` reclamou: ${d.message}`,
      why: "Cada função pronta aceita só certos valores (nomes de cores, notas, sons, arquivos...).",
      fix: "Confira o valor que você passou: a mensagem acima diz quais valem.",
      tip: "Com o cursor no nome da função, aperte F1 para ver a ajuda e exemplos.",
    }),
    en: (d) => ({
      joke: `\`${d.fn}\` didn't understand the order and sent it back.`,
      what: `On line ${d.line}, \`${d.fn}\` complained: ${d.message}`,
      why: "Each built-in function only accepts certain values (color names, notes, sounds, files...).",
      fix: "Check the value you passed: the message above says which ones work.",
      tip: "Put the cursor on the function name and press F1 for help and examples.",
    }),
    es: (d) => ({
      joke: `\`${d.fn}\` no entendió el pedido y devolvió el plato.`,
      what: `En la línea ${d.line}, \`${d.fn}\` se quejó: ${d.message}`,
      why: "Cada función lista acepta solo ciertos valores (nombres de colores, notas, sonidos, archivos...).",
      fix: "Revisa el valor que pasaste: el mensaje de arriba dice cuáles valen.",
      tip: "Con el cursor en el nombre de la función, presiona F1 para ver ayuda y ejemplos.",
    }),
  },
};

const HEADINGS: Record<Lang, { what: string; why: string; fix: string; tip: string }> = {
  pt: { what: "O que aconteceu", why: "Por que é um erro", fix: "Como corrigir", tip: "Dica" },
  en: { what: "What happened", why: "Why it's an error", fix: "How to fix", tip: "Tip" },
  es: { what: "Qué pasó", why: "Por qué es un error", fix: "Cómo corregir", tip: "Consejo" },
};

const WHAT_WORDS: Record<string, Record<Lang, string>> = {
  itens: { pt: "itens numa lista", en: "items in a list", es: "elementos en una lista" },
  caracteres: { pt: "caracteres num texto", en: "characters in a string", es: "caracteres en un texto" },
  clones: { pt: "clones", en: "clones", es: "clones" },
};

export interface MakeOpts { lang: Lang; tone: Tone }

/** Cria um diagnóstico completo a partir do código e dos dados. */
export function makeDiagnostic(
  code: string,
  data: Data,
  where: { range: Range; from: number; to: number },
  opts: MakeOpts,
  fixes: Fix[] = [],
  severity: "error" | "warning" = "error",
): Diagnostic {
  const entry = C[code];
  const d: Data = { ...data, line: where.range.start.line };
  // Palavras de tipo traduzidas para as mensagens.
  for (const k of ["a", "b", "expected", "got", "type"]) {
    if (typeof d[k] === "string") d[k + "W"] = typeWord(d[k], opts.lang);
  }
  if (d.what) d.whatW = WHAT_WORDS[d.what]?.[opts.lang] ?? d.what;
  if (code === "PS-E003" && !d.type) { d.type = "nil"; d.typeW = typeWord("nil", opts.lang); }
  const parts = entry[opts.lang](d);
  const luau = entry.luau(d);
  const h = HEADINGS[opts.lang];
  const lines: string[] = [];
  if (opts.tone === "zoeira") lines.push(parts.joke, "");
  lines.push(`${h.what}: ${parts.what}`, "", `${h.why}: ${parts.why}`, "", `${h.fix}: ${parts.fix}`, "", `${h.tip}: ${parts.tip}`, "", `${code} · Luau: ${luau}`);
  return { code, severity, range: where.range, from: where.from, to: where.to, parts, luau, fixes, text: lines.join("\n") };
}

/** Erro lançado pelo leitor e pelo interpretador. Carrega o diagnóstico pronto. */
export class PseudoError extends Error {
  constructor(public diagnostic: Diagnostic) {
    super(diagnostic.text);
  }
}

/** Erro "em espera": o interpretador ainda não sabe a posição; é completado depois. */
export class RawError {
  constructor(public code: string, public data: Data) {}
}
