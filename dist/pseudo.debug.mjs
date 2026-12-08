// runtime/pseudo_runtime.luau
var pseudo_runtime_default = '--!nonstrict\n-- pseudo_runtime.luau\n-- Fun\xE7\xF5es de apoio para o Luau gerado pelo PSEUDO (licen\xE7a MIT).\n--\n-- Funciona em tr\xEAs modos, escolhidos sozinhos:\n--   "roblox": usa task.spawn / task.wait do Roblox.\n--   "host":   o anfitri\xE3o (ex.: Godot) chama Pseudo.step(dt) a cada quadro.\n--   "loop":   Luau puro (linha de comando). Pseudo.run() roda tudo at\xE9 o fim,\n--             com rel\xF3gio simulado (as esperas n\xE3o demoram de verdade).\n--\n-- Para trocar o comportamento numa plataforma nova, preencha Pseudo.adapter\n-- antes do c\xF3digo do aluno rodar (veja a documenta\xE7\xE3o de integra\xE7\xE3o).\n\nlocal Pseudo = {}\nPseudo.adapter = {} -- print, ask, clone, deleteClone, now\n\nlocal isRoblox = typeof(task) == "table" and typeof(task.wait) == "function" and typeof(task.spawn) == "function"\nPseudo.mode = if isRoblox then "roblox" else "loop"\n\n-- ---------------------------------------------------------------\n-- Rel\xF3gio e roteiros (corrotinas)\n-- ---------------------------------------------------------------\nlocal clock = 0\nlocal timerStart = 0\nlocal threads = {} -- { co, wake, join, handler }\nlocal handlers = {} -- { event, arg, fn, running }\nlocal STOP = "__pseudo_stop__"\n\nlocal function now()\n	if Pseudo.mode == "roblox" then\n		return os.clock()\n	end\n	return clock\nend\n\nlocal function spawnThread(fn, ...)\n	local co = coroutine.create(fn)\n	local th = { co = co, wake = 0, args = table.pack(...), started = false }\n	if Pseudo.mode == "roblox" then\n		task.spawn(co, ...)\n		th.started = true\n	end\n	table.insert(threads, th)\n	return th\nend\n\nlocal function isDone(th)\n	return coroutine.status(th.co) == "dead"\nend\n\nfunction Pseudo.wait(seconds: number?)\n	local s = seconds or 0\n	if Pseudo.mode == "roblox" then\n		return task.wait(s)\n	end\n	if coroutine.isyieldable() then\n		coroutine.yield("wait", s)\n	else\n		clock += s -- fora de um roteiro: s\xF3 avan\xE7a o rel\xF3gio\n	end\n	return s\nend\n\n-- Registra um evento: Pseudo.on("start", fn) / Pseudo.on("key", "space", fn)\nfunction Pseudo.on(event: string, ...)\n	local args = table.pack(...)\n	local fn = args[args.n]\n	local arg = if args.n > 1 then args[1] else nil\n	table.insert(handlers, { event = event, arg = arg, fn = fn })\nend\n\n-- Dispara um evento (o anfitri\xE3o chama para teclas, cliques e eventos do jogo).\nfunction Pseudo.emit(event: string, ...)\n	local payload = table.pack(...)\n	local started = {}\n	for _, h in handlers do\n		if h.event == event and (h.arg == nil or h.arg == payload[1] or h.arg == "any") then\n			if h.running and not isDone(h.running) then\n				if event ~= "message" then\n					continue\n				end\n				h.running.dead = true\n			end\n			local th = spawnThread(h.fn, table.unpack(payload, 1, payload.n))\n			h.running = th\n			table.insert(started, th)\n		end\n	end\n	return started\nend\n\nfunction Pseudo.broadcast(name: string)\n	return Pseudo.emit("message", name)\nend\n\nfunction Pseudo.broadcastAndWait(name: string)\n	local started = Pseudo.emit("message", name)\n	while true do\n		local all = true\n		for _, th in started do\n			if not isDone(th) and not th.dead then\n				all = false\n			end\n		end\n		if all then\n			break\n		end\n		Pseudo.wait()\n	end\nend\n\nfunction Pseudo.stopAll()\n	for _, th in threads do\n		th.dead = true\n	end\n	if coroutine.isyieldable() then\n		coroutine.yield(STOP)\n	end\nend\n\nfunction Pseudo.stopScript()\n	if coroutine.isyieldable() then\n		coroutine.yield(STOP)\n	end\nend\n\nfunction Pseudo.timer()\n	return now() - timerStart\nend\n\nfunction Pseudo.resetTimer()\n	timerStart = now()\nend\n\n-- Um passo do agendador (modo "host" e "loop").\nfunction Pseudo.step(dt: number?)\n	clock += dt or 0\n	local i = 1\n	while i <= #threads do\n		local th = threads[i]\n		if th.dead or isDone(th) then\n			table.remove(threads, i)\n			continue\n		end\n		if clock >= th.wake then\n			local ok, kind, value\n			if not th.started then\n				th.started = true\n				ok, kind, value = coroutine.resume(th.co, table.unpack(th.args, 1, th.args.n))\n			else\n				ok, kind, value = coroutine.resume(th.co)\n			end\n			if not ok then\n				error(kind, 0)\n			elseif kind == STOP then\n				th.dead = true\n			elseif kind == "wait" then\n				th.wake = clock + (value or 0)\n			end\n		end\n		i += 1\n	end\nend\n\n-- Come\xE7a o programa: dispara "start" e, no modo "loop", roda at\xE9 o fim.\nfunction Pseudo.run()\n	Pseudo.emit("start")\n	if Pseudo.mode ~= "loop" then\n		return\n	end\n	local guard = 0\n	while #threads > 0 and guard < 1e6 do\n		Pseudo.step(0)\n		-- Avan\xE7a o rel\xF3gio at\xE9 o pr\xF3ximo roteiro acordar.\n		local nextWake = math.huge\n		for _, th in threads do\n			if not th.dead and not isDone(th) and th.wake < nextWake then\n				nextWake = th.wake\n			end\n		end\n		if nextWake ~= math.huge and nextWake > clock then\n			clock = nextWake\n		elseif nextWake == clock then\n			clock += 1 / 60\n		end\n		guard += 1\n	end\nend\n\n-- ---------------------------------------------------------------\n-- Fun\xE7\xF5es prontas\n-- ---------------------------------------------------------------\nfunction Pseudo.ask(prompt: string): string\n	if Pseudo.adapter.ask then\n		return Pseudo.adapter.ask(prompt)\n	end\n	print(prompt)\n	return ""\nend\n\nfunction Pseudo.clone(target)\n	if Pseudo.adapter.clone then\n		local id = Pseudo.adapter.clone(target)\n		for _, h in handlers do\n			if h.event == "clone" then\n				spawnThread(h.fn, id)\n			end\n		end\n		return id\n	end\n	error("This app has no sprites to clone.")\nend\n\nfunction Pseudo.deleteClone()\n	if Pseudo.adapter.deleteClone then\n		Pseudo.adapter.deleteClone()\n	end\n	Pseudo.stopScript()\nend\n\n-- Textos com acentos: posi\xE7\xF5es contam letras (n\xE3o bytes).\nlocal function chars(s: string): { string }\n	local out = {}\n	for _, c in utf8.codes(s) do\n		table.insert(out, utf8.char(c))\n	end\n	return out\nend\n\nlocal function rel(i: number, len: number): number\n	if i < 0 then\n		return math.max(len + i + 1, 1)\n	end\n	return if i == 0 then 1 else i\nend\n\nfunction Pseudo.textSub(s: string, i: number?, j: number?): string\n	local c = chars(s)\n	local a = rel(i or 1, #c)\n	local b = j or -1\n	if b < 0 then\n		b = #c + b + 1\n	end\n	b = math.min(b, #c)\n	return table.concat(c, "", a, b)\nend\n\nfunction Pseudo.textFind(s: string, p: string, init: number?): (number?, number?)\n	local c = chars(s)\n	local startChar = rel(init or 1, #c)\n	local bytePos = utf8.offset(s, startChar) or (#s + 1)\n	local a = string.find(s, p, bytePos, true)\n	if not a then\n		return nil\n	end\n	local at = utf8.len(string.sub(s, 1, a - 1)) + 1\n	return at, at + (utf8.len(p) or #p) - 1\nend\n\nfunction Pseudo.textReplace(s: string, from: string, to: string): string\n	if from == "" then\n		return s\n	end\n	local out, i = {}, 1\n	while true do\n		local a, b = string.find(s, from, i, true)\n		if not a then\n			break\n		end\n		table.insert(out, string.sub(s, i, a - 1))\n		table.insert(out, to)\n		i = b + 1\n	end\n	table.insert(out, string.sub(s, i))\n	return table.concat(out)\nend\n\nfunction Pseudo.textReverse(s: string): string\n	local c = chars(s)\n	local out = {}\n	for i = #c, 1, -1 do\n		table.insert(out, c[i])\n	end\n	return table.concat(out)\nend\n\nfunction Pseudo.textContains(s: string, p: string): boolean\n	return string.find(s, p, 1, true) ~= nil\nend\n\nfunction Pseudo.textLetter(s: string, i: number): string\n	local c = chars(s)\n	return c[rel(i, #c)] or ""\nend\n\nfunction Pseudo.textTrim(s: string): string\n	return (string.gsub(s, "^%s*(.-)%s*$", "%1"))\nend\n\nfunction Pseudo.textStartsWith(s: string, p: string): boolean\n	return string.sub(s, 1, #p) == p\nend\n\nfunction Pseudo.textEndsWith(s: string, p: string): boolean\n	return p == "" or string.sub(s, -#p) == p\nend\n\n-- Mai\xFAsculas/min\xFAsculas que entendem acentos (string.upper do Luau s\xF3 troca A-Z).\nlocal LOWER = "\xE0\xE1\xE2\xE3\xE4\xE5\xE7\xE8\xE9\xEA\xEB\xEC\xED\xEE\xEF\xF1\xF2\xF3\xF4\xF5\xF6\xF9\xFA\xFB\xFC\xFD"\nlocal UPPER = "\xC0\xC1\xC2\xC3\xC4\xC5\xC7\xC8\xC9\xCA\xCB\xCC\xCD\xCE\xCF\xD1\xD2\xD3\xD4\xD5\xD6\xD9\xDA\xDB\xDC\xDD"\nlocal toUpper, toLower = {}, {}\ndo\n	local lo, up = chars(LOWER), chars(UPPER)\n	for i = 1, #lo do\n		toUpper[lo[i]] = up[i]\n		toLower[up[i]] = lo[i]\n	end\nend\n\nfunction Pseudo.textUpper(s: string): string\n	local out = {}\n	for _, c in chars(s) do\n		table.insert(out, toUpper[c] or string.upper(c))\n	end\n	return table.concat(out)\nend\n\nfunction Pseudo.textLower(s: string): string\n	local out = {}\n	for _, c in chars(s) do\n		table.insert(out, toLower[c] or string.lower(c))\n	end\n	return table.concat(out)\nend\n\nfunction Pseudo.pick(t: { any }): any\n	if #t == 0 then\n		return nil\n	end\n	return t[math.random(1, #t)]\nend\n\n-- Data e hora do aparelho (tempo.data_atual / tempo.atual)\nfunction Pseudo.date()\n	local d = os.date("*t")\n	return { year = d.year, month = d.month, day = d.day, hour = d.hour, minute = d.min, second = d.sec, weekday = d.wday }\nend\n\nfunction Pseudo.current(part: string): number\n	local v = Pseudo.date()[part]\n	if v == nil then error("atual: parte da data desconhecida: " .. tostring(part)) end\n	return v\nend\n\nPseudo.time = { now = os.clock, timer = Pseudo.timer, resetTimer = Pseudo.resetTimer, date = Pseudo.date, current = Pseudo.current }\n\nreturn Pseudo\n';

// src/diagnostics.ts
var TYPE_WORDS = {
  pt: { number: "n\xFAmero", string: "texto", boolean: "l\xF3gico", nil: "nulo", table: "tabela", function: "fun\xE7\xE3o", thread: "roteiro", userdata: "objeto" },
  en: { number: "number", string: "string", boolean: "boolean", nil: "nil", table: "table", function: "function", thread: "thread", userdata: "userdata" },
  es: { number: "n\xFAmero", string: "texto", boolean: "booleano", nil: "nulo", table: "tabla", function: "funci\xF3n", thread: "hilo", userdata: "objeto" }
};
function typeWord(t, lang) {
  return TYPE_WORDS[lang][t] ?? t;
}
var LANG_NAME = {
  pt: { pt: "portugu\xEAs", en: "ingl\xEAs", es: "espanhol" },
  en: { pt: "Portuguese", en: "English", es: "Spanish" },
  es: { pt: "portugu\xE9s", en: "ingl\xE9s", es: "espa\xF1ol" }
};
var C = {
  "PS-E001": {
    luau: (d) => `SyntaxError \xB7 Expected 'end' (to close '${d.openLuau}' at line ${d.openLine}), got ${d.gotLuau}`,
    pt: (d) => ({
      joke: `Opa! Voc\xEA abriu um \`${d.open}\` na linha ${d.openLine} e foi embora sem fechar a porta.`,
      what: `O programa chegou em ${d.got} e o \`${d.open}\` da linha ${d.openLine} ainda estava aberto.`,
      why: `Todo \`se\`, \`para\`, \`enquanto\`, \`funcao\`, \`repita\` e \`quando\` precisa de um \`${d.end}\`. Sem ele, o PSEUDO n\xE3o sabe onde o bloco termina.`,
      fix: `Coloque \`${d.end}\` depois da \xFAltima linha que deve ficar dentro do \`${d.open}\`.`,
      tip: "Mantenha o recuo (os espa\xE7os no come\xE7o da linha). Ele mostra onde cada bloco come\xE7a e termina."
    }),
    en: (d) => ({
      joke: `Whoops! You opened an \`${d.open}\` on line ${d.openLine} and left without closing the door.`,
      what: `The program reached ${d.got} and the \`${d.open}\` from line ${d.openLine} was still open.`,
      why: `Every \`if\`, \`for\`, \`while\`, \`function\`, \`repeat\` and \`when\` needs an \`${d.end}\`. Without it, PSEUDO can't tell where the block ends.`,
      fix: `Put \`${d.end}\` after the last line that belongs inside the \`${d.open}\`.`,
      tip: "Keep your indentation (the spaces at the start of each line). It shows where each block starts and ends."
    }),
    es: (d) => ({
      joke: `\xA1Ups! Abriste un \`${d.open}\` en la l\xEDnea ${d.openLine} y te fuiste sin cerrar la puerta.`,
      what: `El programa lleg\xF3 a ${d.got} y el \`${d.open}\` de la l\xEDnea ${d.openLine} segu\xEDa abierto.`,
      why: `Todo \`si\`, \`para\`, \`mientras\`, \`funcion\`, \`repetir\` y \`cuando\` necesita un \`${d.end}\`. Sin \xE9l, PSEUDO no sabe d\xF3nde termina el bloque.`,
      fix: `Pon \`${d.end}\` despu\xE9s de la \xFAltima l\xEDnea que debe quedar dentro del \`${d.open}\`.`,
      tip: "Mant\xE9n la sangr\xEDa (los espacios al inicio de la l\xEDnea). Muestra d\xF3nde empieza y termina cada bloque."
    })
  },
  "PS-E002": {
    luau: (d) => `UnknownGlobal (lint) \xB7 Unknown global '${d.name}'`,
    pt: (d) => ({
      joke: `Quem \xE9 \`${d.name}\`? Nunca vi mais gordo.`,
      what: `Na linha ${d.line} voc\xEA usou \`${d.name}\`, mas nada com esse nome foi criado antes.`,
      why: "Uma vari\xE1vel precisa existir antes de ser usada: crie com `local` e d\xEA um valor a ela.",
      fix: d.suggestion ? `Voc\xEA quis dizer \`${d.suggestion}\`?` : `Crie a vari\xE1vel antes, por exemplo: \`local ${d.name} = 0\`.`,
      tip: "Mai\xFAsculas contam: `Pontos` e `pontos` s\xE3o nomes diferentes."
    }),
    en: (d) => ({
      joke: `Who is \`${d.name}\`? Never heard of them.`,
      what: `On line ${d.line} you used \`${d.name}\`, but nothing with that name was created before.`,
      why: "A variable must exist before you use it: create it with `local` and give it a value.",
      fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : `Create it first, for example: \`local ${d.name} = 0\`.`,
      tip: "Case matters: `Score` and `score` are different names."
    }),
    es: (d) => ({
      joke: `\xBFQui\xE9n es \`${d.name}\`? Ni idea.`,
      what: `En la l\xEDnea ${d.line} usaste \`${d.name}\`, pero nada con ese nombre fue creado antes.`,
      why: "Una variable tiene que existir antes de usarla: cr\xE9ala con `local` y dale un valor.",
      fix: d.suggestion ? `\xBFQuisiste decir \`${d.suggestion}\`?` : `Cr\xE9ala antes, por ejemplo: \`local ${d.name} = 0\`.`,
      tip: "Las may\xFAsculas cuentan: `Puntos` y `puntos` son nombres distintos."
    })
  },
  "PS-E003": {
    luau: (d) => `attempt to index ${d.type ?? "nil"} with '${d.key}'`,
    pt: (d) => ({
      joke: `Voc\xEA tentou abrir a gaveta \`${d.expr}.${d.key}\`, mas o arm\xE1rio \`${d.expr}\` nem existe.`,
      what: `Na linha ${d.line}, \`${d.expr}\` vale ${d.type === "nil" ? "`nulo`" : "um valor do tipo " + d.typeW}, ent\xE3o n\xE3o d\xE1 para pegar \`${d.key}\` dentro dele.`,
      why: 'S\xF3 d\xE1 para usar `.campo` ou `[\xEDndice]` em tabelas. `nulo` significa "n\xE3o tem nada aqui".',
      fix: `Confira se \`${d.expr}\` recebeu uma tabela antes desta linha (ex.: \`${d.expr} = {}\`).`,
      tip: "Use `escreva(...)` para ver o valor de uma vari\xE1vel antes da linha que d\xE1 erro."
    }),
    en: (d) => ({
      joke: `You tried to open the drawer \`${d.expr}.${d.key}\`, but the cabinet \`${d.expr}\` doesn't even exist.`,
      what: `On line ${d.line}, \`${d.expr}\` is ${d.type === "nil" ? "`nil`" : "a " + d.typeW}, so there is no \`${d.key}\` inside it.`,
      why: 'You can only use `.field` or `[index]` on tables. `nil` means "nothing here".',
      fix: `Make sure \`${d.expr}\` got a table before this line (e.g. \`${d.expr} = {}\`).`,
      tip: "Use `print(...)` to see a variable's value before the failing line."
    }),
    es: (d) => ({
      joke: `Intentaste abrir el caj\xF3n \`${d.expr}.${d.key}\`, pero el armario \`${d.expr}\` ni existe.`,
      what: `En la l\xEDnea ${d.line}, \`${d.expr}\` vale ${d.type === "nil" ? "`nulo`" : "un valor " + d.typeW}, as\xED que no hay \`${d.key}\` dentro.`,
      why: 'Solo se puede usar `.campo` o `[\xEDndice]` en tablas. `nulo` significa "aqu\xED no hay nada".',
      fix: `Revisa que \`${d.expr}\` haya recibido una tabla antes de esta l\xEDnea (ej.: \`${d.expr} = {}\`).`,
      tip: "Usa `escribir(...)` para ver el valor de una variable antes de la l\xEDnea con error."
    })
  },
  "PS-E004": {
    luau: (d) => d.kind === "annotation" ? `TypeError \xB7 Type '${d.got}' could not be converted into '${d.expected}'` : d.kind === "compare" ? `attempt to compare ${d.a} ${d.op} ${d.b}` : d.kind === "concat" ? `attempt to concatenate ${d.a} with ${d.b}` : d.kind === "unary" ? `attempt to perform arithmetic (unm) on ${d.a}` : d.kind === "len" ? `attempt to get length of a ${d.a} value` : `attempt to perform arithmetic (${d.opName}) on ${d.a} and ${d.b}`,
    pt: (d) => ({
      joke: d.kind === "annotation" ? `A caixa \`${d.name}\` tem etiqueta de ${d.expectedW}, mas voc\xEA guardou ${d.gotW} dentro.` : "Tipos misturados, tipo \xE1gua e \xF3leo: n\xE3o se misturam.",
      what: d.kind === "annotation" ? `Na linha ${d.line}, \`${d.name}\` foi declarada como ${d.expectedW}, mas recebeu um valor do tipo ${d.gotW}.` : d.kind === "len" ? `Na linha ${d.line} voc\xEA pediu o tamanho (\`#\`) de um valor do tipo ${d.aW}.` : d.kind === "unary" ? `Na linha ${d.line} voc\xEA usou \`-\` em um valor do tipo ${d.aW}.` : `Na linha ${d.line} voc\xEA usou \`${d.op}\` entre ${d.aW} e ${d.bW}.`,
      why: d.kind === "concat" ? "O `..` junta textos e n\xFAmeros. Outros tipos (tabela, nulo, l\xF3gico) precisam virar texto antes." : d.kind === "compare" ? "`<`, `>`, `<=` e `>=` s\xF3 comparam dois n\xFAmeros ou dois textos." : d.kind === "annotation" ? "A anota\xE7\xE3o de tipo \xE9 uma promessa: a vari\xE1vel s\xF3 pode guardar aquele tipo." : d.kind === "len" ? "O `#` s\xF3 mede textos e listas." : 'Contas s\xF3 funcionam com n\xFAmeros. No PSEUDO um texto com n\xFAmero dentro ("5") continua sendo texto.',
      fix: d.kind === "concat" ? "Use `para_texto(valor)` para transformar o valor em texto antes de juntar." : d.kind === "annotation" ? `Guarde um valor do tipo ${d.expectedW} ou mude a anota\xE7\xE3o.` : "Use `para_numero(valor)` para transformar texto em n\xFAmero antes da conta.",
      tip: 'Use `tipo_de(valor)` para descobrir o tipo de qualquer valor (ele responde em ingl\xEAs, como no Luau: "number", "string"...).'
    }),
    en: (d) => ({
      joke: d.kind === "annotation" ? `The box \`${d.name}\` is labeled ${d.expectedW}, but you put a ${d.gotW} inside.` : "Mixed types, like oil and water: they don't mix.",
      what: d.kind === "annotation" ? `On line ${d.line}, \`${d.name}\` was declared as ${d.expectedW} but got a ${d.gotW}.` : d.kind === "len" ? `On line ${d.line} you asked for the length (\`#\`) of a ${d.aW}.` : d.kind === "unary" ? `On line ${d.line} you used \`-\` on a ${d.aW}.` : `On line ${d.line} you used \`${d.op}\` between a ${d.aW} and a ${d.bW}.`,
      why: d.kind === "concat" ? "`..` joins strings and numbers. Other types (table, nil, boolean) must become a string first." : d.kind === "compare" ? "`<`, `>`, `<=` and `>=` only compare two numbers or two strings." : d.kind === "annotation" ? "A type annotation is a promise: the variable can only hold that type." : d.kind === "len" ? "`#` only measures strings and lists." : 'Math only works with numbers. In PSEUDO a string holding a number ("5") is still a string.',
      fix: d.kind === "concat" ? "Use `tostring(value)` before joining." : d.kind === "annotation" ? `Store a ${d.expectedW} or change the annotation.` : "Use `tonumber(value)` to turn the string into a number first.",
      tip: "Use `typeof(value)` to find out the type of any value."
    }),
    es: (d) => ({
      joke: d.kind === "annotation" ? `La caja \`${d.name}\` dice ${d.expectedW}, pero guardaste ${d.gotW} adentro.` : "Tipos mezclados, como agua y aceite: no se mezclan.",
      what: d.kind === "annotation" ? `En la l\xEDnea ${d.line}, \`${d.name}\` fue declarada como ${d.expectedW} pero recibi\xF3 ${d.gotW}.` : d.kind === "len" ? `En la l\xEDnea ${d.line} pediste el tama\xF1o (\`#\`) de un valor ${d.aW}.` : d.kind === "unary" ? `En la l\xEDnea ${d.line} usaste \`-\` en un valor ${d.aW}.` : `En la l\xEDnea ${d.line} usaste \`${d.op}\` entre ${d.aW} y ${d.bW}.`,
      why: d.kind === "concat" ? "`..` une textos y n\xFAmeros. Otros tipos (tabla, nulo, booleano) deben volverse texto antes." : d.kind === "compare" ? "`<`, `>`, `<=` y `>=` solo comparan dos n\xFAmeros o dos textos." : d.kind === "annotation" ? "Una anotaci\xF3n de tipo es una promesa: la variable solo puede guardar ese tipo." : d.kind === "len" ? "`#` solo mide textos y listas." : 'Las cuentas solo funcionan con n\xFAmeros. En PSEUDO un texto con un n\xFAmero ("5") sigue siendo texto.',
      fix: d.kind === "concat" ? "Usa `a_texto(valor)` antes de unir." : d.kind === "annotation" ? `Guarda un valor ${d.expectedW} o cambia la anotaci\xF3n.` : "Usa `a_numero(valor)` para convertir el texto en n\xFAmero antes de la cuenta.",
      tip: "Usa `tipo_de(valor)` para descubrir el tipo de cualquier valor."
    })
  },
  "PS-E005": {
    luau: () => "Script timeout: exhausted allowed execution time (Roblox)",
    pt: (d) => ({
      joke: `Seu la\xE7o deu ${d.count} voltas sem respirar. O MetalgabuTRON ficou tonto @_@`,
      what: `O la\xE7o da linha ${d.line} rodou ${d.count} vezes seguidas sem nenhum \`espere\`.`,
      why: "Um la\xE7o que nunca para (ou demora demais) trava o jogo. Por isso o PSEUDO pausa o programa.",
      fix: "Confira se a condi\xE7\xE3o do la\xE7o um dia fica falsa. Se o la\xE7o deve rodar para sempre, coloque `espere()` dentro dele.",
      tip: "`espere()` sem n\xFAmero espera s\xF3 um quadro: o la\xE7o continua r\xE1pido, mas a tela consegue respirar."
    }),
    en: (d) => ({
      joke: `Your loop spun ${d.count} times without breathing. MetalgabuTRON got dizzy @_@`,
      what: `The loop on line ${d.line} ran ${d.count} times in a row without any \`wait\`.`,
      why: "A loop that never stops (or takes too long) freezes the game, so PSEUDO paused the program.",
      fix: "Check that the loop condition eventually becomes false. If the loop should run forever, put `wait()` inside it.",
      tip: "`wait()` with no number waits a single frame: the loop stays fast but the screen can breathe."
    }),
    es: (d) => ({
      joke: `Tu bucle dio ${d.count} vueltas sin respirar. MetalgabuTRON se mare\xF3 @_@`,
      what: `El bucle de la l\xEDnea ${d.line} corri\xF3 ${d.count} veces seguidas sin ning\xFAn \`esperar\`.`,
      why: "Un bucle que nunca termina (o tarda demasiado) congela el juego, as\xED que PSEUDO paus\xF3 el programa.",
      fix: "Revisa que la condici\xF3n del bucle llegue a ser falsa. Si debe correr para siempre, pon `esperar()` dentro.",
      tip: "`esperar()` sin n\xFAmero espera un solo cuadro: el bucle sigue r\xE1pido, pero la pantalla respira."
    })
  },
  "PS-E006": {
    luau: () => "stack overflow",
    pt: (d) => ({
      joke: `A fun\xE7\xE3o \`${d.fn}\` chamou ela mesma ${d.depth} vezes. \xC9 espelho na frente de espelho.`,
      what: `Na linha ${d.line}, as chamadas de fun\xE7\xE3o passaram do limite de ${d.depth}.`,
      why: "Uma fun\xE7\xE3o que chama ela mesma (recurs\xE3o) precisa de um caso de parada, sen\xE3o nunca termina.",
      fix: "Coloque um `se` no come\xE7o da fun\xE7\xE3o que `retorne` sem chamar ela de novo quando o trabalho acabar.",
      tip: "Teste a fun\xE7\xE3o com n\xFAmeros pequenos primeiro."
    }),
    en: (d) => ({
      joke: `Function \`${d.fn}\` called itself ${d.depth} times. Mirror facing a mirror.`,
      what: `On line ${d.line}, function calls went past the limit of ${d.depth}.`,
      why: "A function that calls itself (recursion) needs a stopping case, or it never ends.",
      fix: "Add an `if` at the start of the function that `return`s without calling itself when the work is done.",
      tip: "Test the function with small numbers first."
    }),
    es: (d) => ({
      joke: `La funci\xF3n \`${d.fn}\` se llam\xF3 a s\xED misma ${d.depth} veces. Espejo frente a espejo.`,
      what: `En la l\xEDnea ${d.line}, las llamadas pasaron el l\xEDmite de ${d.depth}.`,
      why: "Una funci\xF3n que se llama a s\xED misma (recursi\xF3n) necesita un caso de parada, si no, nunca termina.",
      fix: "Pon un `si` al inicio de la funci\xF3n que haga `retornar` sin llamarse otra vez cuando el trabajo termine.",
      tip: "Prueba la funci\xF3n primero con n\xFAmeros peque\xF1os."
    })
  },
  "PS-E007": {
    luau: () => "SyntaxError \xB7 Luau names only accept letters without accents (A-Z, a-z), digits and _",
    pt: (d) => ({
      joke: `Aqui \xE9 programa\xE7\xE3o, n\xE3o reda\xE7\xE3o: \`${d.word}\` se escreve \`${d.fixed}\`.`,
      what: `Na linha ${d.line} apareceu \`${d.word}\`, com acento ou \xE7.`,
      why: "No c\xF3digo (fora das aspas e dos coment\xE1rios) s\xF3 valem letras sem acento, n\xFAmeros e `_`, igual ao Luau.",
      fix: `Troque por \`${d.fixed}\`.`,
      tip: 'Dentro de textos entre aspas o acento \xE9 livre: `"Voc\xEA venceu!"` funciona.'
    }),
    en: (d) => ({
      joke: `This is code, not an essay: \`${d.word}\` is written \`${d.fixed}\`.`,
      what: `On line ${d.line} we found \`${d.word}\`, with an accent.`,
      why: "In code (outside quotes and comments) only plain letters, digits and `_` are allowed, like in Luau.",
      fix: `Replace it with \`${d.fixed}\`.`,
      tip: 'Accents are fine inside quoted text: `"Caf\xE9!"` works.'
    }),
    es: (d) => ({
      joke: `Esto es programaci\xF3n, no redacci\xF3n: \`${d.word}\` se escribe \`${d.fixed}\`.`,
      what: `En la l\xEDnea ${d.line} apareci\xF3 \`${d.word}\`, con tilde o \xF1.`,
      why: "En el c\xF3digo (fuera de comillas y comentarios) solo valen letras sin tilde, n\xFAmeros y `_`, como en Luau.",
      fix: `C\xE1mbialo por \`${d.fixed}\`.`,
      tip: 'Dentro de textos entre comillas las tildes son libres: `"\xA1Ganaste!"` funciona.'
    })
  },
  "PS-E008": {
    luau: () => "(PSEUDO only) \xB7 in Luau this is `and` / `or`",
    pt: (d) => ({
      joke: `\`${d.word}\` sozinho no meio da condi\xE7\xE3o? No espanhol ele precisa de companhia.`,
      what: `Na linha ${d.line}, \`${d.word}\` aparece entre duas express\xF5es.`,
      why: 'No espanhol, `y` e `o` s\xE3o nomes livres. O "e" se escreve `y&` e o "ou" se escreve `o|`.',
      fix: `Troque por \`${d.word}${d.word === "y" ? "&" : "|"}\`.`,
      tip: "`&&` e `||` tamb\xE9m funcionam."
    }),
    en: (d) => ({
      joke: `\`${d.word}\` alone in the middle of a condition? In Spanish it needs company.`,
      what: `On line ${d.line}, \`${d.word}\` appears between two expressions.`,
      why: 'In Spanish, `y` and `o` are free names. "and" is written `y&` and "or" is written `o|`.',
      fix: `Replace it with \`${d.word}${d.word === "y" ? "&" : "|"}\`.`,
      tip: "`&&` and `||` also work."
    }),
    es: (d) => ({
      joke: `\xBF\`${d.word}\` solito en medio de la condici\xF3n? Necesita compa\xF1\xEDa.`,
      what: `En la l\xEDnea ${d.line}, \`${d.word}\` aparece entre dos expresiones.`,
      why: 'En PSEUDO, `y` y `o` son nombres libres (como la coordenada `y`). El "y" l\xF3gico se escribe `y&` y el "o" se escribe `o|`.',
      fix: `\xBFQuisiste decir \`${d.word}${d.word === "y" ? "&" : "|"}\`?`,
      tip: "`&&` y `||` tambi\xE9n funcionan."
    })
  },
  "PS-E009": {
    luau: () => "SyntaxError \xB7 Unexpected '!' (Luau uses '~=' for 'not equal')",
    pt: (d) => ({
      joke: '`!=` \xE9 sotaque de outra linguagem. Aqui o "diferente" se escreve `~=`.',
      what: `Na linha ${d.line} apareceu \`!=\`.`,
      why: 'O PSEUDO segue o Luau, onde "diferente de" \xE9 `~=`.',
      fix: "Troque `!=` por `~=`.",
      tip: "Para negar uma condi\xE7\xE3o inteira, use `nao`."
    }),
    en: (d) => ({
      joke: '`!=` is an accent from another language. Here "not equal" is `~=`.',
      what: `On line ${d.line} we found \`!=\`.`,
      why: 'PSEUDO follows Luau, where "not equal" is `~=`.',
      fix: "Replace `!=` with `~=`.",
      tip: "To negate a whole condition, use `not`."
    }),
    es: (d) => ({
      joke: '`!=` es acento de otro lenguaje. Aqu\xED "distinto" se escribe `~=`.',
      what: `En la l\xEDnea ${d.line} apareci\xF3 \`!=\`.`,
      why: 'PSEUDO sigue a Luau, donde "distinto de" es `~=`.',
      fix: "Cambia `!=` por `~=`.",
      tip: "Para negar una condici\xF3n entera, usa `no`."
    })
  },
  "PS-E010": {
    luau: (d) => `SyntaxError \xB7 Expected ${d.expectedLuau}, got ${d.gotLuau}`,
    pt: (d) => ({
      joke: d.other ? `Ei, \`${d.gotRaw}\` \xE9 ${LANG_NAME.pt[d.other]}! Este arquivo est\xE1 em portugu\xEAs.` : "Hmm, essa linha ficou embolada. O PSEUDO se perdeu.",
      what: `Na linha ${d.line} o PSEUDO esperava ${d.expected}, mas encontrou ${d.got}.`,
      why: "Cada comando tem uma ordem certa de palavras, como uma frase.",
      fix: d.other ? `Use \`${d.otherFix}\` no lugar de \`${d.gotRaw}\`.` : `Confira se faltou ${d.expected} antes de ${d.got}.`,
      tip: "Erros assim costumam estar na linha indicada ou logo antes dela."
    }),
    en: (d) => ({
      joke: d.other ? `Hey, \`${d.gotRaw}\` is ${LANG_NAME.en[d.other]}! This file is in English.` : "Hmm, this line got tangled. PSEUDO got lost.",
      what: `On line ${d.line} PSEUDO expected ${d.expected} but found ${d.got}.`,
      why: "Each command has a set word order, like a sentence.",
      fix: d.other ? `Use \`${d.otherFix}\` instead of \`${d.gotRaw}\`.` : `Check if ${d.expected} is missing before ${d.got}.`,
      tip: "Errors like this are usually on the reported line or just before it."
    }),
    es: (d) => ({
      joke: d.other ? `\xA1Oye, \`${d.gotRaw}\` es ${LANG_NAME.es[d.other]}! Este archivo est\xE1 en espa\xF1ol.` : "Mmm, esta l\xEDnea qued\xF3 enredada. PSEUDO se perdi\xF3.",
      what: `En la l\xEDnea ${d.line} PSEUDO esperaba ${d.expected}, pero encontr\xF3 ${d.got}.`,
      why: "Cada comando tiene un orden de palabras, como una frase.",
      fix: d.other ? `Usa \`${d.otherFix}\` en lugar de \`${d.gotRaw}\`.` : `Revisa si falta ${d.expected} antes de ${d.got}.`,
      tip: "Estos errores suelen estar en la l\xEDnea indicada o justo antes."
    })
  },
  "PS-E011": {
    luau: () => "SyntaxError \xB7 Malformed string; did you forget to finish it?",
    pt: (d) => ({
      joke: "Voc\xEA abriu aspas e esqueceu de fechar. O texto fugiu!",
      what: `O texto que come\xE7a na linha ${d.line} n\xE3o termina.`,
      why: "Todo texto come\xE7a e termina com o mesmo tipo de aspas: `\"...\"`, `'...'` ou `` `...` ``.",
      fix: "Feche as aspas no fim do texto.",
      tip: "Para um texto com v\xE1rias linhas, use `[[ ... ]]`."
    }),
    en: (d) => ({
      joke: "You opened quotes and forgot to close them. The text ran away!",
      what: `The string starting on line ${d.line} never ends.`,
      why: "Every string starts and ends with the same quote: `\"...\"`, `'...'` or `` `...` ``.",
      fix: "Close the quotes at the end of the text.",
      tip: "For multi-line text, use `[[ ... ]]`."
    }),
    es: (d) => ({
      joke: "Abriste comillas y olvidaste cerrarlas. \xA1El texto se escap\xF3!",
      what: `El texto que empieza en la l\xEDnea ${d.line} no termina.`,
      why: "Todo texto empieza y termina con las mismas comillas: `\"...\"`, `'...'` o `` `...` ``.",
      fix: "Cierra las comillas al final del texto.",
      tip: "Para texto de varias l\xEDneas, usa `[[ ... ]]`."
    })
  },
  "PS-E012": {
    luau: (d) => `attempt to call a ${d.type} value`,
    pt: (d) => ({
      joke: `Voc\xEA tentou chamar \`${d.expr}\` como se fosse fun\xE7\xE3o, mas \xE9 ${d.typeW}. Ele n\xE3o atende o telefone.`,
      what: `Na linha ${d.line}, \`${d.expr}(...)\` n\xE3o \xE9 uma fun\xE7\xE3o: vale ${d.typeW}.`,
      why: "S\xF3 fun\xE7\xF5es podem ser chamadas com par\xEAnteses.",
      fix: d.suggestion ? `Voc\xEA quis dizer \`${d.suggestion}\`?` : `Confira o nome e se \`${d.expr}\` foi criado com \`funcao\`.`,
      tip: "Uma vari\xE1vel com o mesmo nome de uma fun\xE7\xE3o esconde a fun\xE7\xE3o."
    }),
    en: (d) => ({
      joke: `You tried to call \`${d.expr}\` like a function, but it's a ${d.typeW}. It won't pick up the phone.`,
      what: `On line ${d.line}, \`${d.expr}(...)\` is not a function: it's a ${d.typeW}.`,
      why: "Only functions can be called with parentheses.",
      fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : `Check the name and that \`${d.expr}\` was created with \`function\`.`,
      tip: "A variable with the same name as a function hides the function."
    }),
    es: (d) => ({
      joke: `Intentaste llamar a \`${d.expr}\` como funci\xF3n, pero es ${d.typeW}. No contesta el tel\xE9fono.`,
      what: `En la l\xEDnea ${d.line}, \`${d.expr}(...)\` no es una funci\xF3n: vale ${d.typeW}.`,
      why: "Solo las funciones se pueden llamar con par\xE9ntesis.",
      fix: d.suggestion ? `\xBFQuisiste decir \`${d.suggestion}\`?` : `Revisa el nombre y que \`${d.expr}\` haya sido creado con \`funcion\`.`,
      tip: "Una variable con el mismo nombre que una funci\xF3n esconde la funci\xF3n."
    })
  },
  "PS-E013": {
    luau: (d) => d.zero ? "'for' step is zero" : "invalid 'for' initial value (number expected)",
    pt: (d) => ({
      joke: d.zero ? "Passo zero? Assim o la\xE7o anda sem sair do lugar." : "O `para` s\xF3 sabe contar n\xFAmeros.",
      what: d.zero ? `Na linha ${d.line}, o passo do \`para\` \xE9 0.` : `Na linha ${d.line}, o in\xEDcio, o fim ou o passo do \`para\` n\xE3o \xE9 n\xFAmero.`,
      why: "No `para i = inicio, fim, passo` os tr\xEAs valores s\xE3o n\xFAmeros e o passo n\xE3o pode ser 0.",
      fix: d.zero ? "Use um passo como 1 ou -1." : "Use `para_numero(...)` se o valor vier de um texto.",
      tip: "Para contar de tr\xE1s para frente: `para i = 10, 1, -1 faca`."
    }),
    en: (d) => ({
      joke: d.zero ? "Step zero? The loop walks without moving." : "`for` can only count numbers.",
      what: d.zero ? `On line ${d.line}, the \`for\` step is 0.` : `On line ${d.line}, the start, end or step of the \`for\` is not a number.`,
      why: "In `for i = start, finish, step` all three are numbers and the step can't be 0.",
      fix: d.zero ? "Use a step like 1 or -1." : "Use `tonumber(...)` if the value comes from a string.",
      tip: "To count down: `for i = 10, 1, -1 do`."
    }),
    es: (d) => ({
      joke: d.zero ? "\xBFPaso cero? As\xED el bucle camina sin moverse." : "`para` solo sabe contar n\xFAmeros.",
      what: d.zero ? `En la l\xEDnea ${d.line}, el paso del \`para\` es 0.` : `En la l\xEDnea ${d.line}, el inicio, el fin o el paso del \`para\` no es n\xFAmero.`,
      why: "En `para i = inicio, fin, paso` los tres son n\xFAmeros y el paso no puede ser 0.",
      fix: d.zero ? "Usa un paso como 1 o -1." : "Usa `a_numero(...)` si el valor viene de un texto.",
      tip: "Para contar hacia atr\xE1s: `para i = 10, 1, -1 hacer`."
    })
  },
  "PS-E014": {
    luau: (d) => `not enough memory (PSEUDO limit: ${d.limit} ${d.what})`,
    pt: (d) => ({
      joke: `Calma! Voc\xEA passou do limite de ${d.limit} ${d.whatW}. O celular agradece.`,
      what: `Na linha ${d.line} o programa tentou passar de ${d.limit} ${d.whatW}.`,
      why: "Os limites protegem o aparelho de travar ou ficar sem mem\xF3ria.",
      fix: "Confira se n\xE3o h\xE1 um la\xE7o criando coisas sem parar. Se precisar mesmo de mais, mude o modo de limites nas configura\xE7\xF5es.",
      tip: "Os modos s\xE3o Aula, Padr\xE3o e Livre."
    }),
    en: (d) => ({
      joke: `Easy there! You went past the limit of ${d.limit} ${d.whatW}. Your phone says thanks.`,
      what: `On line ${d.line} the program tried to go over ${d.limit} ${d.whatW}.`,
      why: "Limits keep the device from freezing or running out of memory.",
      fix: "Check for a loop creating things nonstop. If you really need more, change the limits mode in settings.",
      tip: "The modes are Class, Default and Free."
    }),
    es: (d) => ({
      joke: `\xA1Calma! Pasaste el l\xEDmite de ${d.limit} ${d.whatW}. El celular te lo agradece.`,
      what: `En la l\xEDnea ${d.line} el programa intent\xF3 pasar de ${d.limit} ${d.whatW}.`,
      why: "Los l\xEDmites protegen al aparato de congelarse o quedarse sin memoria.",
      fix: "Revisa que no haya un bucle creando cosas sin parar. Si de verdad necesitas m\xE1s, cambia el modo de l\xEDmites.",
      tip: "Los modos son Clase, Normal y Libre."
    })
  },
  "PS-E015": {
    luau: (d) => `${d.message}`,
    pt: (d) => ({ joke: "O pr\xF3prio programa levantou a m\xE3o e disse: deu ruim.", what: `Na linha ${d.line} o programa chamou \`erro\`: ${d.message}`, why: "`erro(...)` para o programa de prop\xF3sito com uma mensagem.", fix: "Leia a mensagem: ela foi escrita por quem fez o programa.", tip: "Use `erro` para avisar quando algo chegou num estado imposs\xEDvel." }),
    en: (d) => ({ joke: "The program itself raised its hand and said: this went wrong.", what: `On line ${d.line} the program called \`error\`: ${d.message}`, why: "`error(...)` stops the program on purpose with a message.", fix: "Read the message: the program's author wrote it.", tip: "Use `error` to flag impossible situations." }),
    es: (d) => ({ joke: "El propio programa levant\xF3 la mano y dijo: sali\xF3 mal.", what: `En la l\xEDnea ${d.line} el programa llam\xF3 a \`error\`: ${d.message}`, why: "`error(...)` detiene el programa a prop\xF3sito con un mensaje.", fix: "Lee el mensaje: lo escribi\xF3 quien hizo el programa.", tip: "Usa `error` para avisar de situaciones imposibles." })
  },
  "PS-E016": {
    luau: () => "SyntaxError \xB7 Assigned expression must be a variable or a field",
    pt: (d) => ({ joke: "Voc\xEA tentou guardar algo numa coisa que n\xE3o \xE9 gaveta.", what: `Na linha ${d.line}, o lado esquerdo do \`=\` n\xE3o \xE9 uma vari\xE1vel nem um campo.`, why: "S\xF3 d\xE1 para guardar valores em vari\xE1veis (`x = 1`) ou campos (`nave.x = 1`, `lista[2] = 5`).", fix: "Para comparar, use `==` (dois iguais).", tip: "`=` guarda, `==` compara." }),
    en: (d) => ({ joke: "You tried to store something in a thing that isn't a drawer.", what: `On line ${d.line}, the left side of \`=\` is not a variable or a field.`, why: "Values can only be stored in variables (`x = 1`) or fields (`ship.x = 1`, `list[2] = 5`).", fix: "To compare, use `==` (two equals).", tip: "`=` stores, `==` compares." }),
    es: (d) => ({ joke: "Intentaste guardar algo en una cosa que no es caj\xF3n.", what: `En la l\xEDnea ${d.line}, el lado izquierdo del \`=\` no es una variable ni un campo.`, why: "Solo se guardan valores en variables (`x = 1`) o campos (`nave.x = 1`, `lista[2] = 5`).", fix: "Para comparar, usa `==` (dos iguales).", tip: "`=` guarda, `==` compara." })
  },
  "PS-E017": {
    luau: (d) => `invalid argument #${d.index} to '${d.fnLuau}' (${d.expected} expected, got ${d.got})`,
    pt: (d) => ({ joke: `\`${d.fn}\` pediu ${d.expectedW} e voc\xEA entregou ${d.gotW}. Pedido errado!`, what: `Na linha ${d.line}, o valor n\xBA ${d.index} de \`${d.fn}\` deveria ser ${d.expectedW}, mas \xE9 ${d.gotW}.`, why: "Cada fun\xE7\xE3o pronta espera certos tipos de valores.", fix: `Passe ${d.expectedW} como valor n\xBA ${d.index}.`, tip: "No editor, passe o dedo/mouse sobre o nome da fun\xE7\xE3o para ver o que ela espera." }),
    en: (d) => ({ joke: `\`${d.fn}\` ordered a ${d.expectedW} and got a ${d.gotW}. Wrong order!`, what: `On line ${d.line}, argument #${d.index} of \`${d.fn}\` should be a ${d.expectedW} but is a ${d.gotW}.`, why: "Each built-in function expects certain types of values.", fix: `Pass a ${d.expectedW} as argument #${d.index}.`, tip: "In the editor, hover the function name to see what it expects." }),
    es: (d) => ({ joke: `\`${d.fn}\` pidi\xF3 ${d.expectedW} y le diste ${d.gotW}. \xA1Pedido equivocado!`, what: `En la l\xEDnea ${d.line}, el valor n\xBA ${d.index} de \`${d.fn}\` deber\xEDa ser ${d.expectedW}, pero es ${d.gotW}.`, why: "Cada funci\xF3n lista espera ciertos tipos de valores.", fix: `Pasa ${d.expectedW} como valor n\xBA ${d.index}.`, tip: "En el editor, pasa el dedo/rat\xF3n sobre el nombre de la funci\xF3n para ver qu\xE9 espera." })
  },
  "PS-E018": {
    luau: (d) => `(PSEUDO only) \xB7 unknown event '${d.name}' for Pseudo.on`,
    pt: (d) => ({ joke: `\`quando ${d.name}\`? Esse evento n\xE3o est\xE1 na agenda.`, what: `Na linha ${d.line}, \`${d.name}\` n\xE3o \xE9 um evento conhecido.`, why: 'Os eventos s\xE3o os "chap\xE9us" do Scratch: `inicio`, `tecla`, `clicado`, `mensagem`, `clone`, `volume_maior`, `cronometro_maior` e os do jogo/app.', fix: d.suggestion ? `Voc\xEA quis dizer \`${d.suggestion}\`?` : "Escolha um dos eventos da lista.", tip: "Cada jogo ou app pode ter eventos pr\xF3prios. Veja a lista na documenta\xE7\xE3o dele." }),
    en: (d) => ({ joke: `\`when ${d.name}\`? That event isn't on the schedule.`, what: `On line ${d.line}, \`${d.name}\` is not a known event.`, why: "Events are Scratch's \"hat\" blocks: `start`, `key`, `clicked`, `message`, `clone`, `loudness_above`, `timer_above` and the game/app's own.", fix: d.suggestion ? `Did you mean \`${d.suggestion}\`?` : "Pick an event from the list.", tip: "Each game or app can have its own events. Check its docs." }),
    es: (d) => ({ joke: `\xBF\`cuando ${d.name}\`? Ese evento no est\xE1 en la agenda.`, what: `En la l\xEDnea ${d.line}, \`${d.name}\` no es un evento conocido.`, why: 'Los eventos son los "sombreros" de Scratch: `inicio`, `tecla`, `clic`, `mensaje`, `clon`, `volumen_mayor`, `cronometro_mayor` y los del juego/app.', fix: d.suggestion ? `\xBFQuisiste decir \`${d.suggestion}\`?` : "Elige un evento de la lista.", tip: "Cada juego o app puede tener eventos propios. Mira su documentaci\xF3n." })
  },
  "PS-E019": {
    luau: (d) => `SyntaxError \xB7 Unexpected character '${d.char}'`,
    pt: (d) => ({ joke: `Que s\xEDmbolo \xE9 esse, \`${d.char}\`? Parece hier\xF3glifo.`, what: `Na linha ${d.line} apareceu o caractere \`${d.char}\`, que n\xE3o faz parte da linguagem.`, why: "Fora de textos e coment\xE1rios, s\xF3 valem letras, n\xFAmeros e os s\xEDmbolos da linguagem.", fix: "Apague o caractere ou coloque-o dentro de aspas.", tip: 'Copiar c\xF3digo de sites \xE0s vezes traz aspas \u201Ccurvas\u201D. Use aspas retas ".' }),
    en: (d) => ({ joke: `What symbol is \`${d.char}\`? Looks like hieroglyphs.`, what: `On line ${d.line} we found \`${d.char}\`, which isn't part of the language.`, why: "Outside strings and comments, only letters, digits and the language's symbols are allowed.", fix: "Delete it or put it inside quotes.", tip: 'Code copied from websites sometimes has \u201Ccurly\u201D quotes. Use straight quotes ".' }),
    es: (d) => ({ joke: `\xBFQu\xE9 s\xEDmbolo es \`${d.char}\`? Parece jerogl\xEDfico.`, what: `En la l\xEDnea ${d.line} apareci\xF3 \`${d.char}\`, que no es parte del lenguaje.`, why: "Fuera de textos y comentarios, solo valen letras, n\xFAmeros y los s\xEDmbolos del lenguaje.", fix: "B\xF3rralo o ponlo entre comillas.", tip: 'Copiar c\xF3digo de sitios web a veces trae comillas \u201Ccurvas\u201D. Usa comillas rectas ".' })
  },
  "PS-E020": {
    luau: (d) => `SyntaxError \xB7 ${d.luauWord} outside a loop`,
    pt: (d) => ({ joke: `\`${d.word}\` fora de um la\xE7o? N\xE3o tem do que sair!`, what: `Na linha ${d.line}, \`${d.word}\` est\xE1 fora de qualquer la\xE7o.`, why: "`interrompa` e `continue` s\xF3 funcionam dentro de `para`, `enquanto` ou `repita`.", fix: "Mova a linha para dentro de um la\xE7o ou use `retorne` para sair de uma fun\xE7\xE3o.", tip: "Recuo ajuda a ver se a linha est\xE1 dentro do la\xE7o." }),
    en: (d) => ({ joke: `\`${d.word}\` outside a loop? There's nothing to leave!`, what: `On line ${d.line}, \`${d.word}\` is outside any loop.`, why: "`break` and `continue` only work inside `for`, `while` or `repeat`.", fix: "Move it inside a loop, or use `return` to leave a function.", tip: "Indentation helps you see whether the line is inside the loop." }),
    es: (d) => ({ joke: `\xBF\`${d.word}\` fuera de un bucle? \xA1No hay de d\xF3nde salir!`, what: `En la l\xEDnea ${d.line}, \`${d.word}\` est\xE1 fuera de cualquier bucle.`, why: "`interrumpir` y `continuar` solo funcionan dentro de `para`, `mientras` o `repetir`.", fix: "Mueve la l\xEDnea dentro de un bucle o usa `retornar` para salir de una funci\xF3n.", tip: "La sangr\xEDa ayuda a ver si la l\xEDnea est\xE1 dentro del bucle." })
  },
  "PS-E021": {
    luau: (d) => `${d.message}`,
    pt: (d) => ({
      joke: `\`${d.fn}\` n\xE3o entendeu o pedido e devolveu o prato.`,
      what: `Na linha ${d.line}, \`${d.fn}\` reclamou: ${d.message}`,
      why: "Cada fun\xE7\xE3o pronta aceita s\xF3 certos valores (nomes de cores, notas, sons, arquivos...).",
      fix: "Confira o valor que voc\xEA passou: a mensagem acima diz quais valem.",
      tip: "Com o cursor no nome da fun\xE7\xE3o, aperte F1 para ver a ajuda e exemplos."
    }),
    en: (d) => ({
      joke: `\`${d.fn}\` didn't understand the order and sent it back.`,
      what: `On line ${d.line}, \`${d.fn}\` complained: ${d.message}`,
      why: "Each built-in function only accepts certain values (color names, notes, sounds, files...).",
      fix: "Check the value you passed: the message above says which ones work.",
      tip: "Put the cursor on the function name and press F1 for help and examples."
    }),
    es: (d) => ({
      joke: `\`${d.fn}\` no entendi\xF3 el pedido y devolvi\xF3 el plato.`,
      what: `En la l\xEDnea ${d.line}, \`${d.fn}\` se quej\xF3: ${d.message}`,
      why: "Cada funci\xF3n lista acepta solo ciertos valores (nombres de colores, notas, sonidos, archivos...).",
      fix: "Revisa el valor que pasaste: el mensaje de arriba dice cu\xE1les valen.",
      tip: "Con el cursor en el nombre de la funci\xF3n, presiona F1 para ver ayuda y ejemplos."
    })
  }
};
var HEADINGS = {
  pt: { what: "O que aconteceu", why: "Por que \xE9 um erro", fix: "Como corrigir", tip: "Dica" },
  en: { what: "What happened", why: "Why it's an error", fix: "How to fix", tip: "Tip" },
  es: { what: "Qu\xE9 pas\xF3", why: "Por qu\xE9 es un error", fix: "C\xF3mo corregir", tip: "Consejo" }
};
var WHAT_WORDS = {
  itens: { pt: "itens numa lista", en: "items in a list", es: "elementos en una lista" },
  caracteres: { pt: "caracteres num texto", en: "characters in a string", es: "caracteres en un texto" },
  clones: { pt: "clones", en: "clones", es: "clones" }
};
function makeDiagnostic(code, data, where, opts, fixes = [], severity = "error") {
  const entry = C[code];
  const d = { ...data, line: where.range.start.line };
  for (const k of ["a", "b", "expected", "got", "type"]) {
    if (typeof d[k] === "string") d[k + "W"] = typeWord(d[k], opts.lang);
  }
  if (d.what) d.whatW = WHAT_WORDS[d.what]?.[opts.lang] ?? d.what;
  if (code === "PS-E003" && !d.type) {
    d.type = "nil";
    d.typeW = typeWord("nil", opts.lang);
  }
  const parts = entry[opts.lang](d);
  const luau = entry.luau(d);
  const h = HEADINGS[opts.lang];
  const lines = [];
  if (opts.tone === "zoeira") lines.push(parts.joke, "");
  lines.push(`${h.what}: ${parts.what}`, "", `${h.why}: ${parts.why}`, "", `${h.fix}: ${parts.fix}`, "", `${h.tip}: ${parts.tip}`, "", `${code} \xB7 Luau: ${luau}`);
  return { code, severity, range: where.range, from: where.from, to: where.to, parts, luau, fixes, text: lines.join("\n") };
}
var PseudoError = class extends Error {
  constructor(diagnostic) {
    super(diagnostic.text);
    this.diagnostic = diagnostic;
  }
};
var RawError = class {
  constructor(code, data) {
    this.code = code;
    this.data = data;
  }
};

// src/lexicon.ts
var LANGS = ["pt", "en", "es"];
var KEYWORDS = {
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
  when: { pt: "quando", en: "when", es: "cuando" }
};
var CONTEXTUAL = {
  times: { pt: "vezes", en: "times", es: "veces" },
  // repita 10 vezes
  forever: { pt: "sempre", en: "forever", es: "siempre" },
  // para sempre / forever
  type: { pt: "tipo", en: "type", es: "tipo" },
  export: { pt: "exporte", en: "export", es: "exportar" }
};
var LUAU_RESERVED = /* @__PURE__ */ new Set([
  "and",
  "break",
  "do",
  "else",
  "elseif",
  "end",
  "false",
  "for",
  "function",
  "if",
  "in",
  "local",
  "nil",
  "not",
  "or",
  "repeat",
  "return",
  "then",
  "true",
  "until",
  "while"
]);
var TYPES = {
  number: { pt: "numero", en: "number", es: "numero" },
  string: { pt: "texto", en: "string", es: "texto" },
  boolean: { pt: "logico", en: "boolean", es: "booleano" },
  nil: { pt: "nulo", en: "nil", es: "nulo" },
  any: { pt: "qualquer", en: "any", es: "cualquiera" },
  table: { pt: "tabela", en: "table", es: "tabla" }
};
var EVENTS = {
  start: { pt: "inicio", en: "start", es: "inicio" },
  key: { pt: "tecla", en: "key", es: "tecla" },
  clicked: { pt: "clicado", en: "clicked", es: "clic" },
  message: { pt: "mensagem", en: "message", es: "mensaje" },
  clone: { pt: "clone", en: "clone", es: "clon" },
  loudness_above: { pt: "volume_maior", en: "loudness_above", es: "volumen_mayor" },
  timer_above: { pt: "cronometro_maior", en: "timer_above", es: "cronometro_mayor" }
};
var KEYS = {
  space: { pt: "espaco", en: "space", es: "espacio" },
  up: { pt: "cima", en: "up", es: "arriba" },
  down: { pt: "baixo", en: "down", es: "abajo" },
  left: { pt: "esquerda", en: "left", es: "izquierda" },
  right: { pt: "direita", en: "right", es: "derecha" },
  enter: { pt: "enter", en: "enter", es: "enter" },
  any: { pt: "qualquer", en: "any", es: "cualquiera" }
};
var DATE_FIELDS = {
  year: { pt: "ano", en: "year", es: "anio" },
  month: { pt: "mes", en: "month", es: "mes" },
  day: { pt: "dia", en: "day", es: "dia" },
  hour: { pt: "hora", en: "hour", es: "hora" },
  minute: { pt: "minuto", en: "minute", es: "minuto" },
  second: { pt: "segundo", en: "second", es: "segundo" },
  weekday: { pt: "dia_semana", en: "weekday", es: "dia_semana" }
};
var LANG_DIRECTIVE = {
  pt: "--!idioma pt",
  en: "--!language en",
  es: "--!idioma es"
};
var STRICT_DIRECTIVE = {
  pt: "--!estrito",
  en: "--!strict",
  es: "--!estricto"
};
function reverse(table) {
  const out = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
  for (const [id, names] of Object.entries(table)) {
    for (const lang of LANGS) out[lang].set(names[lang], id);
  }
  return out;
}
var KEYWORD_BY_WORD = reverse(KEYWORDS);
var CONTEXTUAL_BY_WORD = reverse(CONTEXTUAL);
var TYPE_BY_WORD = reverse(TYPES);
var EVENT_BY_WORD = reverse(EVENTS);
var KEY_BY_WORD = reverse(KEYS);
var DATE_FIELD_BY_WORD = reverse(DATE_FIELDS);
function keywordInOtherLang(word, lang) {
  for (const other of LANGS) {
    if (other === lang) continue;
    const id = KEYWORD_BY_WORD[other].get(word);
    if (id && KEYWORDS[id][lang] !== word) return { lang: other, id };
  }
  return null;
}
function stripAccents(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}
function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const d = Array.from({ length: n + 1 }, (_, j) => j);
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
function closest(word, candidates) {
  let best = null, bestD = Infinity;
  const limit = word.length <= 3 ? 1 : 2;
  for (const c of candidates) {
    const dd = editDistance(word.toLowerCase(), c.toLowerCase());
    if (dd < bestD && dd <= limit) {
      best = c;
      bestD = dd;
    }
  }
  return best;
}

// src/lexer.ts
var Recover = class {
  constructor(from, to) {
    this.from = from;
    this.to = to;
  }
};
var OPS3 = ["...", "//=", "..="];
var OPS2 = ["==", "~=", "<=", ">=", "//", "..", "::", "->", "+=", "-=", "*=", "/=", "%=", "^="];
var OPS1 = "+-*/%^#<>=(){}[];:,.?|&";
var SourceMap = class {
  constructor(src) {
    this.src = src;
    this.lineStarts = [0];
    for (let i = 0; i < src.length; i++) if (src[i] === "\n") this.lineStarts.push(i + 1);
  }
  pos(offset) {
    let lo = 0, hi = this.lineStarts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if (this.lineStarts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, col: offset - this.lineStarts[lo] + 1 };
  }
  range(from, to) {
    return { start: this.pos(from), end: this.pos(to) };
  }
};
function detectLang(src) {
  const m = /^\s*--!\s*(idioma|language|lenguaje|lingua)\s+(pt|en|es)\b/im.exec(src.slice(0, 400));
  return m ? m[2] : null;
}
function detectStrict(src) {
  return /^\s*--!\s*(estrito|strict|estricto)\b/im.test(src.slice(0, 400));
}
var isDigit = (c) => c >= "0" && c <= "9";
var isIdStart = (c) => c >= "a" && c <= "z" || c >= "A" && c <= "Z" || c === "_";
var isId = (c) => isIdStart(c) || isDigit(c);
var isUniLetter = (c) => c > "\x7F" && /\p{L}|\p{M}/u.test(c);
var Lexer = class {
  constructor(src, map, opts, start = 0, end = src.length) {
    this.src = src;
    this.map = map;
    this.opts = opts;
    this.end = end;
    this.tokens = [];
    this.comments = [];
    this.nl = true;
    this.lastCodeLine = 0;
    this.tolerant = false;
    this.i = start;
  }
  get lang() {
    return this.opts.lang;
  }
  fail(code, data, from, to, fixes = []) {
    if (this.tolerant) throw new Recover(from, Math.max(to, from + 1));
    throw new PseudoError(makeDiagnostic(code, data, { range: this.map.range(from, to), from, to }, this.opts, fixes));
  }
  run() {
    while (true) {
      let t;
      try {
        t = this.next();
      } catch (e) {
        if (!(e instanceof Recover)) throw e;
        const to = Math.min(Math.max(e.to, this.i, e.from + 1), this.end);
        this.i = to;
        t = { type: "error", value: "", raw: this.src.slice(e.from, to), from: e.from, to, nl: false };
      }
      this.tokens.push(t);
      if (t.type === "eof") break;
    }
    return this.tokens;
  }
  push(type, value, from, extra = {}) {
    const t = { type, value, raw: this.src.slice(from, this.i), from, to: this.i, nl: this.nl, ...extra };
    this.nl = false;
    this.lastCodeLine = this.map.pos(this.i).line;
    return t;
  }
  next() {
    const s = this.src;
    while (this.i < this.end) {
      const c2 = s[this.i];
      if (c2 === "\n") {
        this.nl = true;
        this.i++;
        continue;
      }
      if (c2 === " " || c2 === "	" || c2 === "\r" || c2 === "\f" || c2 === "\v" || c2 === "\uFEFF") {
        this.i++;
        continue;
      }
      if (c2 === "-" && s[this.i + 1] === "-") {
        this.readComment();
        continue;
      }
      break;
    }
    const from = this.i;
    if (this.i >= this.end) return this.push("eof", "", from);
    const c = s[this.i];
    if (isIdStart(c) || isUniLetter(c)) {
      let j = this.i;
      let accented = false;
      while (j < this.end && (isId(s[j]) || isUniLetter(s[j]))) {
        if (s[j] > "\x7F") accented = true;
        j++;
      }
      const word = s.slice(this.i, j);
      if (accented) {
        const fixed = stripAccents(word).replace(/[^A-Za-z0-9_]/g, "_");
        this.fail("PS-E007", { word, fixed }, this.i, j, [{ label: fixed, edits: [{ from: this.i, to: j, text: fixed }] }]);
      }
      this.i = j;
      if (this.lang === "es" && (word === "y" || word === "o")) {
        const sym = word === "y" ? "&" : "|";
        if (s[this.i] === sym) {
          this.i++;
          if (s[this.i] === sym) this.i++;
          return this.push("keyword", word === "y" ? "and" : "or", from);
        }
      }
      const kw = KEYWORD_BY_WORD[this.lang].get(word);
      if (kw) return this.push("keyword", kw, from);
      return this.push("name", word, from);
    }
    if (isDigit(c) || c === "." && isDigit(s[this.i + 1] ?? "")) return this.readNumber(from);
    if (c === '"' || c === "'") return this.readString(from, c);
    if (c === "`") return this.readInterp(from);
    if (c === "[" && (s[this.i + 1] === "[" || s[this.i + 1] === "=")) {
      const lvl = this.longBracketLevel(this.i);
      if (lvl >= 0) {
        const text = this.readLong(lvl, from);
        return this.push("string", text.replace(/^\r?\n/, ""), from);
      }
    }
    if (c === "!" && s[this.i + 1] === "=") {
      this.fail("PS-E009", {}, this.i, this.i + 2, [{ label: "~=", edits: [{ from: this.i, to: this.i + 2, text: "~=" }] }]);
    }
    if (c === "&" && s[this.i + 1] === "&" || c === "|" && s[this.i + 1] === "|") {
      const id = c === "&" ? "and" : "or";
      if (this.lang === "es") {
        this.i += 2;
        return this.push("keyword", id, from);
      }
      const fixed = KEYWORDS[id][this.lang];
      this.fail("PS-E010", {
        expected: this.lang === "pt" ? "uma express\xE3o" : "an expression",
        expectedLuau: "expression",
        got: `\`${c + c}\``,
        gotLuau: `'${c + c}'`,
        gotRaw: c + c,
        other: "es",
        otherFix: fixed
      }, this.i, this.i + 2, [{ label: fixed, edits: [{ from: this.i, to: this.i + 2, text: fixed }] }]);
    }
    for (const op of OPS3) if (s.startsWith(op, this.i)) {
      this.i += 3;
      return this.push("op", op, from);
    }
    for (const op of OPS2) if (s.startsWith(op, this.i)) {
      this.i += 2;
      return this.push("op", op, from);
    }
    if (OPS1.includes(c)) {
      this.i++;
      return this.push("op", c, from);
    }
    this.fail("PS-E019", { char: c }, this.i, this.i + 1);
  }
  readComment() {
    const s = this.src;
    const from = this.i;
    const line = this.map.pos(from).line;
    const ownLine = this.lastCodeLine !== line;
    this.i += 2;
    if (s[this.i] === "[") {
      const lvl = this.longBracketLevel(this.i);
      if (lvl >= 0) {
        const text2 = this.readLong(lvl, from);
        this.comments.push({ text: text2, block: true, from, to: this.i, line, ownLine });
        return;
      }
    }
    let j = this.i;
    while (j < this.end && s[j] !== "\n") j++;
    const text = s.slice(this.i, j).replace(/\r$/, "");
    this.i = j;
    if (text.startsWith("!")) return;
    this.comments.push({ text, block: false, from, to: j, line, ownLine });
  }
  longBracketLevel(at) {
    const s = this.src;
    if (s[at] !== "[") return -1;
    let j = at + 1, lvl = 0;
    while (s[j] === "=") {
      lvl++;
      j++;
    }
    return s[j] === "[" ? lvl : -1;
  }
  readLong(lvl, from) {
    const s = this.src;
    const openLen = lvl + 2;
    const start = this.i + openLen;
    const close = "]" + "=".repeat(lvl) + "]";
    const endIdx = s.indexOf(close, start);
    if (endIdx < 0 || endIdx >= this.end) this.fail("PS-E011", {}, from, this.end);
    this.i = endIdx + close.length;
    for (let k = start; k < endIdx; k++) if (s[k] === "\n") this.nl = true;
    return s.slice(start, endIdx);
  }
  readNumber(from) {
    const s = this.src;
    let j = this.i;
    let text;
    if (s[j] === "0" && (s[j + 1] === "x" || s[j + 1] === "X")) {
      j += 2;
      while (j < this.end && /[0-9a-fA-F_]/.test(s[j])) j++;
      text = s.slice(this.i, j);
      this.i = j;
      return this.push("number", text, from, { num: parseInt(text.slice(2).replace(/_/g, ""), 16) });
    }
    if (s[j] === "0" && (s[j + 1] === "b" || s[j + 1] === "B")) {
      j += 2;
      while (j < this.end && /[01_]/.test(s[j])) j++;
      text = s.slice(this.i, j);
      this.i = j;
      return this.push("number", text, from, { num: parseInt(text.slice(2).replace(/_/g, ""), 2) });
    }
    while (j < this.end && (isDigit(s[j]) || s[j] === "_")) j++;
    if (s[j] === "." && s[j + 1] !== ".") {
      j++;
      while (j < this.end && (isDigit(s[j]) || s[j] === "_")) j++;
    }
    if (s[j] === "e" || s[j] === "E") {
      let k = j + 1;
      if (s[k] === "+" || s[k] === "-") k++;
      if (isDigit(s[k] ?? "")) {
        j = k;
        while (j < this.end && isDigit(s[j])) j++;
      }
    }
    text = s.slice(this.i, j);
    this.i = j;
    return this.push("number", text, from, { num: Number(text.replace(/_/g, "")) });
  }
  readEscape() {
    const s = this.src;
    const c = s[this.i++];
    switch (c) {
      case "n":
        return "\n";
      case "t":
        return "	";
      case "r":
        return "\r";
      case "a":
        return "\x07";
      case "b":
        return "\b";
      case "f":
        return "\f";
      case "v":
        return "\v";
      case "\\":
        return "\\";
      case '"':
        return '"';
      case "'":
        return "'";
      case "`":
        return "`";
      case "{":
        return "{";
      case "}":
        return "}";
      case "\n":
        return "\n";
      case "z":
        while (this.i < this.end && /\s/.test(s[this.i])) this.i++;
        return "";
      case "x": {
        const h = s.substr(this.i, 2);
        this.i += 2;
        return String.fromCharCode(parseInt(h, 16));
      }
      case "u": {
        if (s[this.i] === "{") {
          const close = s.indexOf("}", this.i);
          const cp = parseInt(s.slice(this.i + 1, close), 16);
          this.i = close + 1;
          return String.fromCodePoint(cp);
        }
        return "u";
      }
      default:
        if (isDigit(c)) {
          let digits = c;
          while (digits.length < 3 && isDigit(s[this.i] ?? "")) digits += s[this.i++];
          return String.fromCharCode(Number(digits));
        }
        return c;
    }
  }
  readString(from, q) {
    const s = this.src;
    this.i++;
    let out = "";
    while (true) {
      if (this.i >= this.end || s[this.i] === "\n") this.fail("PS-E011", {}, from, this.i);
      const c = s[this.i];
      if (c === q) {
        this.i++;
        break;
      }
      if (c === "\\") {
        this.i++;
        out += this.readEscape();
        continue;
      }
      out += c;
      this.i++;
    }
    return this.push("string", out, from);
  }
  /** `texto {expr} texto`: guarda pedaços de texto e o intervalo de cada expressão. */
  readInterp(from) {
    const s = this.src;
    this.i++;
    const parts = [];
    let buf = "";
    while (true) {
      if (this.i >= this.end) this.fail("PS-E011", {}, from, this.i);
      const c = s[this.i];
      if (c === "`") {
        this.i++;
        break;
      }
      if (c === "\\") {
        this.i++;
        buf += this.readEscape();
        continue;
      }
      if (c === "{") {
        if (buf) {
          parts.push({ text: buf });
          buf = "";
        }
        let depth = 1, j = this.i + 1;
        while (j < this.end && depth > 0) {
          if (s[j] === "{") depth++;
          else if (s[j] === "}") depth--;
          else if (s[j] === '"' || s[j] === "'") {
            const q = s[j];
            j++;
            while (j < this.end && s[j] !== q) {
              if (s[j] === "\\") j++;
              j++;
            }
          }
          if (depth > 0) j++;
        }
        if (depth > 0) this.fail("PS-E011", {}, from, this.end);
        parts.push({ from: this.i + 1, to: j });
        this.i = j + 1;
        continue;
      }
      buf += c;
      this.i++;
    }
    if (buf || parts.length === 0) parts.push({ text: buf });
    return this.push("interp", "", from, { parts });
  }
};

// src/parser.ts
var WAIT_WORD = { pt: "espere", en: "wait", es: "esperar" };
var BINARY = {
  or: [1, 1],
  and: [2, 2],
  "<": [3, 3],
  ">": [3, 3],
  "<=": [3, 3],
  ">=": [3, 3],
  "==": [3, 3],
  "~=": [3, 3],
  "..": [5, 4],
  "+": [6, 6],
  "-": [6, 6],
  "*": [7, 7],
  "/": [7, 7],
  "//": [7, 7],
  "%": [7, 7],
  "^": [10, 9]
};
var UNARY_PRIORITY = 8;
var COMPOUND = /* @__PURE__ */ new Set(["+=", "-=", "*=", "/=", "//=", "%=", "^=", "..="]);
var MSG_EXPR = { pt: "uma express\xE3o (valor)", en: "an expression (value)", es: "una expresi\xF3n (valor)" };
var MSG_NAME = { pt: "um nome", en: "a name", es: "un nombre" };
var MSG_EOF = { pt: "o fim do c\xF3digo", en: "the end of the code", es: "el final del c\xF3digo" };
var MSG_STMT = { pt: "um comando", en: "a statement", es: "un comando" };
var MSG_TYPE = { pt: "um tipo", en: "a type", es: "un tipo" };
var Parser = class _Parser {
  constructor(src, map, opts, tokens, comments, extraEvents = /* @__PURE__ */ new Map()) {
    this.src = src;
    this.map = map;
    this.extraEvents = extraEvents;
    this.p = 0;
    this.ci = 0;
    this.loopDepth = 0;
    this.lastEndLine = 0;
    this.opts = opts;
    this.tokens = tokens;
    this.comments = comments;
  }
  get lang() {
    return this.opts.lang;
  }
  get t() {
    return this.tokens[this.p];
  }
  peek(n = 1) {
    return this.tokens[Math.min(this.p + n, this.tokens.length - 1)];
  }
  advance() {
    const t = this.tokens[this.p];
    if (t.type !== "eof") this.p++;
    return t;
  }
  line(offset) {
    return this.map.pos(offset).line;
  }
  isKw(id, t = this.t) {
    return t.type === "keyword" && t.value === id;
  }
  isOp(op, t = this.t) {
    return t.type === "op" && t.value === op;
  }
  word(id) {
    return KEYWORDS[id][this.lang];
  }
  // ---------- erros ----------
  describe(t) {
    if (t.type === "eof") return { got: MSG_EOF[this.lang], gotLuau: "<eof>" };
    if (t.type === "string" || t.type === "interp") return { got: `\`${t.raw}\``, gotLuau: "string" };
    return { got: `\`${t.raw}\``, gotLuau: `'${t.type === "keyword" ? t.value : t.raw}'` };
  }
  fail(code, data, from, to, fixes = []) {
    throw new PseudoError(makeDiagnostic(code, data, { range: this.map.range(from, to), from, to }, this.opts, fixes));
  }
  failExpected(expected, expectedLuau, t = this.t, fixWord) {
    const d = { expected, expectedLuau, ...this.describe(t), gotRaw: t.raw };
    const fixes = [];
    if (t.type === "name") {
      const other = keywordInOtherLang(t.raw, this.lang);
      if (other) {
        d.other = other.lang;
        d.otherFix = KEYWORDS[other.id][this.lang];
        fixes.push({ label: d.otherFix, edits: [{ from: t.from, to: t.to, text: d.otherFix }] });
      }
    }
    if (fixWord && !fixes.length) fixes.push({ label: fixWord, edits: [{ from: t.from, to: t.from, text: fixWord + " " }] });
    this.fail("PS-E010", d, t.from, Math.max(t.to, t.from + 1), fixes);
  }
  expectKw(id, opener) {
    if (this.isKw(id)) return this.advance();
    if (this.t.type === "eof" && opener && id === "end") {
      const openLine = this.line(opener.tok.from);
      this.fail("PS-E001", {
        open: opener.tok.raw,
        openLuau: opener.id,
        openLine,
        end: this.word("end"),
        got: MSG_EOF[this.lang],
        gotLuau: "<eof>"
      }, opener.tok.from, opener.tok.to, [{ label: this.word("end"), edits: [{ from: this.src.length, to: this.src.length, text: "\n" + this.word("end") }] }]);
    }
    this.failExpected(`\`${this.word(id)}\``, `'${id}'`, this.t, this.word(id));
  }
  expectOp(op) {
    if (this.isOp(op)) return this.advance();
    this.failExpected(`\`${op}\``, `'${op}'`);
  }
  expectName() {
    if (this.t.type === "name") return this.advance();
    this.failExpected(MSG_NAME[this.lang], "identifier");
  }
  // ---------- comentários ----------
  takeLeading(before) {
    const out = [];
    while (this.ci < this.comments.length && this.comments[this.ci].from < before) out.push(this.comments[this.ci++]);
    return out;
  }
  takeTrailing(stmtEnd) {
    const c = this.comments[this.ci];
    if (c && !c.ownLine && this.line(c.from) === this.line(stmtEnd)) {
      this.ci++;
      return c;
    }
    return void 0;
  }
  // ---------- programa ----------
  parseChunk(strict) {
    const header = [];
    const block = this.parseBlock(() => this.t.type === "eof");
    if (this.t.type !== "eof") this.failExpected(MSG_STMT[this.lang], "statement");
    return { block, lang: this.lang, strict, comments: header };
  }
  blockEnds() {
    const t = this.t;
    return t.type === "eof" || t.type === "keyword" && (t.value === "end" || t.value === "else" || t.value === "elseif" || t.value === "until");
  }
  parseBlock(stop = () => this.blockEnds()) {
    const body = [];
    let prevEnd = this.lastEndLine;
    while (!stop() && !this.blockEnds()) {
      if (this.isOp(";")) {
        this.advance();
        continue;
      }
      const startTok = this.t;
      const leading = this.takeLeading(startTok.from);
      const firstLine = leading.length ? leading[0].line : this.line(startTok.from);
      const stmt = this.parseStatement();
      if (leading.length) stmt.leading = leading;
      if (prevEnd > 0 && firstLine - prevEnd > 1) stmt.blank = true;
      while (this.isOp(";")) this.advance();
      const tr = this.takeTrailing(stmt.to);
      if (tr) stmt.trailing = tr;
      body.push(stmt);
      prevEnd = this.line(Math.max(stmt.from, stmt.to - 1));
      this.lastEndLine = prevEnd;
      if (stmt.kind === "Return" && !this.blockEnds() && !stop()) {
        this.failExpected(`\`${this.word("end")}\``, "'end'");
      }
    }
    const endComments = this.takeLeading(this.t.type === "eof" ? Infinity : this.t.from);
    return { body, endComments };
  }
  node(from, obj) {
    const prev = this.tokens[this.p - 1];
    return { ...obj, from, to: prev ? prev.to : from };
  }
  // ---------- comandos ----------
  parseStatement() {
    const t = this.t;
    if (t.type === "keyword") {
      switch (t.value) {
        case "if":
          return this.parseIf();
        case "while":
          return this.parseWhile();
        case "do": {
          this.advance();
          const body = this.parseBlock();
          this.expectKw("end", { id: "do", tok: t });
          return this.node(t.from, { kind: "Do", body });
        }
        case "for":
          return this.parseFor();
        case "repeat":
          return this.parseRepeat();
        case "function":
          return this.parseFunctionDecl();
        case "local":
          return this.parseLocal();
        case "return":
          return this.parseReturn();
        case "break":
        case "continue": {
          this.advance();
          if (this.loopDepth === 0) this.fail("PS-E020", { word: t.raw, luauWord: t.value }, t.from, t.to);
          return this.node(t.from, { kind: t.value === "break" ? "Break" : "Continue" });
        }
        case "when":
          return this.parseWhen();
      }
    }
    if (t.type === "name") {
      if (t.value === CONTEXTUAL.export[this.lang] && this.peek().type === "name" && this.peek().value === CONTEXTUAL.type[this.lang]) {
        this.advance();
        return this.parseTypeAlias(true, t.from);
      }
      if (t.value === CONTEXTUAL.type[this.lang] && this.peek().type === "name" && (this.isOp("=", this.peek(2)) || this.isOp("<", this.peek(2)))) {
        return this.parseTypeAlias(false, t.from);
      }
      if (this.lang === "en" && t.value === "forever" && (this.peek().nl || this.peek().type === "keyword")) {
        this.advance();
        return this.loopBody(t, (body) => this.node(t.from, { kind: "Forever", body }), "forever");
      }
      if (t.value === WAIT_WORD[this.lang] && this.isKw("until", this.peek())) {
        this.advance();
        this.advance();
        const cond = this.parseExpr();
        return this.node(t.from, { kind: "WaitUntil", cond });
      }
    }
    return this.parseExprStatement();
  }
  loopBody(opener, make, openerId) {
    this.loopDepth++;
    const body = this.parseBlock();
    this.loopDepth--;
    this.expectKw("end", { id: openerId, tok: opener });
    return make(body);
  }
  parseIf() {
    const start = this.advance();
    const clauses = [];
    const cond = this.parseExpr();
    this.expectKw("then");
    clauses.push({ cond, body: this.parseBlock() });
    let elseBlock;
    while (this.isKw("elseif")) {
      this.advance();
      const c = this.parseExpr();
      this.expectKw("then");
      clauses.push({ cond: c, body: this.parseBlock() });
    }
    if (this.isKw("else")) {
      this.advance();
      elseBlock = this.parseBlock();
    }
    this.expectKw("end", { id: "if", tok: start });
    return this.node(start.from, { kind: "If", clauses, else: elseBlock });
  }
  parseWhile() {
    const start = this.advance();
    const cond = this.parseExpr();
    this.expectKw("do");
    return this.loopBody(start, (body) => this.node(start.from, { kind: "While", cond, body }), "while");
  }
  parseFor() {
    const start = this.advance();
    if (this.lang !== "en" && this.t.type === "name" && this.t.value === CONTEXTUAL.forever[this.lang]) {
      const nx = this.peek();
      if (!(this.isOp("=", nx) || this.isOp(",", nx) || this.isOp(":", nx) || this.isKw("in", nx))) {
        this.advance();
        if (this.isKw("do")) this.advance();
        return this.loopBody(start, (body) => this.node(start.from, { kind: "Forever", body }), "for");
      }
    }
    const first = this.parseParam();
    if (this.isOp("=")) {
      this.advance();
      const s = this.parseExpr();
      this.expectOp(",");
      const e = this.parseExpr();
      let step;
      if (this.isOp(",")) {
        this.advance();
        step = this.parseExpr();
      }
      this.expectKw("do");
      return this.loopBody(start, (body) => this.node(start.from, { kind: "NumericFor", var: first, start: s, end: e, step, body }), "for");
    }
    const vars = [first];
    while (this.isOp(",")) {
      this.advance();
      vars.push(this.parseParam());
    }
    this.expectKw("in");
    const exprs = this.parseExprList();
    this.expectKw("do");
    return this.loopBody(start, (body) => this.node(start.from, { kind: "GenericFor", vars, exprs, body }), "for");
  }
  parseRepeat() {
    const start = this.advance();
    if (this.isKw("until") && !this.t.nl) {
      this.advance();
      const cond2 = this.parseExpr();
      if (this.isKw("do")) this.advance();
      return this.loopBody(start, (body2) => this.node(start.from, { kind: "RepeatUntilScratch", cond: cond2, body: body2 }), "repeat");
    }
    const save = this.p, saveCi = this.ci;
    try {
      const count = this.parseExpr();
      if (this.t.type === "name" && this.t.value === CONTEXTUAL.times[this.lang]) {
        this.advance();
        if (this.isKw("do")) this.advance();
        return this.loopBody(start, (body2) => this.node(start.from, { kind: "RepeatTimes", count, body: body2 }), "repeat");
      }
    } catch (e) {
      if (!(e instanceof PseudoError)) throw e;
    }
    this.p = save;
    this.ci = saveCi;
    this.loopDepth++;
    const body = this.parseBlock();
    this.loopDepth--;
    if (!this.isKw("until")) {
      if (this.t.type === "eof") {
        this.fail("PS-E001", {
          open: start.raw,
          openLuau: "repeat",
          openLine: this.line(start.from),
          end: this.word("until"),
          got: MSG_EOF[this.lang],
          gotLuau: "<eof>"
        }, start.from, start.to);
      }
      this.expectKw("until");
    }
    this.advance();
    const cond = this.parseExpr();
    return this.node(start.from, { kind: "Repeat", body, cond });
  }
  parseWhen() {
    const start = this.advance();
    let nameTok = this.expectName();
    let alvo;
    if (this.isOp(".")) {
      this.advance();
      alvo = { kind: "Name", name: nameTok.value, from: nameTok.from, to: nameTok.to };
      nameTok = this.expectName();
    }
    const event = EVENT_BY_WORD[this.lang].get(nameTok.value) ?? this.extraEvents.get(nameTok.value);
    if (!event) {
      const known = [...EVENT_BY_WORD[this.lang].keys(), ...this.extraEvents.keys()];
      const suggestion = closest(nameTok.value, known);
      this.fail(
        "PS-E018",
        { name: nameTok.value, suggestion },
        nameTok.from,
        nameTok.to,
        suggestion ? [{ label: suggestion, edits: [{ from: nameTok.from, to: nameTok.to, text: suggestion }] }] : []
      );
    }
    let args = alvo ? [alvo] : [];
    if (!alvo && this.isOp("(")) {
      this.advance();
      if (!this.isOp(")")) args = this.parseExprList();
      this.expectOp(")");
    }
    this.expectKw("do");
    const saveLoop = this.loopDepth;
    this.loopDepth = 0;
    const body = this.parseBlock();
    this.loopDepth = saveLoop;
    this.expectKw("end", { id: "when", tok: start });
    return this.node(start.from, { kind: "When", event, eventWord: nameTok.value, eventFrom: nameTok.from, args, body, ...alvo ? { target: true } : {} });
  }
  parseFuncBody(start, name) {
    this.expectOp("(");
    const params = [];
    let vararg = false;
    if (!this.isOp(")")) {
      while (true) {
        if (this.isOp("...")) {
          this.advance();
          vararg = true;
          if (this.isOp(":")) {
            this.advance();
            this.parseType();
          }
          break;
        }
        params.push(this.parseParam());
        if (!this.isOp(",")) break;
        this.advance();
      }
    }
    this.expectOp(")");
    let ret;
    if (this.isOp(":")) {
      this.advance();
      ret = this.parseType();
    }
    const saveLoop = this.loopDepth;
    this.loopDepth = 0;
    const body = this.parseBlock();
    this.loopDepth = saveLoop;
    this.expectKw("end", { id: "function", tok: start });
    return this.node(start.from, { kind: "Function", params, vararg, ret, body, name });
  }
  parseFunctionDecl() {
    const start = this.advance();
    const n = this.expectName();
    let target = { kind: "Name", name: n.value, from: n.from, to: n.to };
    let method;
    let full = n.value;
    while (this.isOp(".")) {
      this.advance();
      const m = this.expectName();
      target = { kind: "Member", obj: target, name: m.value, nameFrom: m.from, from: target.from, to: m.to };
      full += "." + m.value;
    }
    if (this.isOp(":")) {
      this.advance();
      method = this.expectName().value;
      full += ":" + method;
    }
    const func = this.parseFuncBody(start, full);
    return this.node(start.from, { kind: "FunctionDecl", target, method, func });
  }
  parseLocal() {
    const start = this.advance();
    if (this.isKw("function")) {
      const fnTok = this.advance();
      const n = this.expectName();
      const func = this.parseFuncBody(fnTok, n.value);
      return this.node(start.from, { kind: "LocalFunction", name: n.value, nameFrom: n.from, func });
    }
    const names = [this.parseParam()];
    while (this.isOp(",")) {
      this.advance();
      names.push(this.parseParam());
    }
    let values = [];
    if (this.isOp("=")) {
      this.advance();
      values = this.parseExprList();
    }
    return this.node(start.from, { kind: "Local", names, values });
  }
  parseParam() {
    const n = this.expectName();
    let type;
    if (this.isOp(":")) {
      this.advance();
      type = this.parseType();
    }
    return { name: n.value, type, from: n.from, to: this.tokens[this.p - 1].to };
  }
  parseReturn() {
    const start = this.advance();
    let values = [];
    if (!this.blockEnds() && !this.isOp(";")) values = this.parseExprList();
    return this.node(start.from, { kind: "Return", values });
  }
  parseTypeAlias(exported, from) {
    this.advance();
    const name = this.expectName().value;
    const generics = [];
    if (this.isOp("<")) {
      this.advance();
      while (true) {
        generics.push(this.expectName().value);
        if (!this.isOp(",")) break;
        this.advance();
      }
      this.expectOp(">");
    }
    this.expectOp("=");
    const type = this.parseType();
    return this.node(from, { kind: "TypeAlias", exported, name, generics, type });
  }
  parseExprStatement() {
    const start = this.t;
    if (start.type !== "name" && !this.isOp("(")) {
      if ((start.type === "number" || start.type === "string") && this.isOp("=", this.peek())) this.fail("PS-E016", {}, start.from, start.to);
      this.failExpected(MSG_STMT[this.lang], "statement");
    }
    const e = this.parseSuffixed();
    if (this.isOp("=") || this.isOp(",")) {
      const targets = [e];
      while (this.isOp(",")) {
        this.advance();
        targets.push(this.parseSuffixed());
      }
      for (const tg of targets) this.checkAssignable(tg);
      this.expectOp("=");
      const values = this.parseExprList();
      return this.node(start.from, { kind: "Assign", targets, values });
    }
    if (this.t.type === "op" && COMPOUND.has(this.t.value)) {
      const op = this.advance().value;
      this.checkAssignable(e);
      const value = this.parseExpr();
      return this.node(start.from, { kind: "Compound", op, target: e, value });
    }
    if (e.kind === "Call" || e.kind === "Method") return this.node(start.from, { kind: "CallStat", call: e });
    if (this.isOp("==")) this.fail("PS-E016", {}, e.from, this.t.to);
    this.checkSpanishOperator(e);
    this.failExpected(`\`=\``, "'='", this.t);
  }
  checkAssignable(e) {
    if (e.kind !== "Name" && e.kind !== "Index" && e.kind !== "Member") this.fail("PS-E016", {}, e.from, e.to);
  }
  // ---------- expressões ----------
  parseExprList() {
    const list = [this.parseExpr()];
    while (this.isOp(",")) {
      this.advance();
      list.push(this.parseExpr());
    }
    return list;
  }
  binaryOp(t) {
    if (t.type === "keyword" && (t.value === "and" || t.value === "or")) return t.value;
    if (t.type === "op" && BINARY[t.value] && t.value !== "and") return t.value;
    return null;
  }
  startsExpr(t) {
    if (t.type === "name" || t.type === "number" || t.type === "string" || t.type === "interp") return true;
    if (t.type === "keyword") return ["nil", "true", "false", "not", "function", "if"].includes(t.value);
    return t.type === "op" && ["(", "{", "-", "#", "..."].includes(t.value);
  }
  checkSpanishOperator(_left) {
    const t = this.t;
    if (this.lang !== "es" || t.type !== "name" || t.value !== "y" && t.value !== "o" || t.nl) return;
    const nx = this.peek();
    if (this.isOp("=", nx) || this.isOp(",", nx) || !this.startsExpr(nx)) return;
    const sym = t.value === "y" ? "&" : "|";
    this.fail("PS-E008", { word: t.value }, t.from, t.to, [{ label: t.value + sym, edits: [{ from: t.to, to: t.to, text: sym }] }]);
  }
  parseExpr(limit = 0) {
    let left;
    const t = this.t;
    if (this.isKw("not") || this.isOp("-") || this.isOp("#")) {
      this.advance();
      const arg = this.parseExpr(UNARY_PRIORITY);
      left = { kind: "Unary", op: t.type === "keyword" ? "not" : t.value, arg, from: t.from, to: arg.to };
    } else {
      left = this.parseSimple();
    }
    while (true) {
      const op = this.binaryOp(this.t);
      if (!op) {
        this.checkSpanishOperator(left);
        break;
      }
      const [lp, rp] = BINARY[op];
      if (lp <= limit) break;
      this.advance();
      const right = this.parseExpr(rp);
      left = { kind: "Binary", op, left, right, from: left.from, to: right.to };
    }
    if (limit === 0 && this.isOp("::")) {
      this.advance();
      const type = this.parseType();
      left = { kind: "Cast", expr: left, type, from: left.from, to: type.to };
    }
    return left;
  }
  parseSimple() {
    const t = this.t;
    switch (t.type) {
      case "number":
        this.advance();
        return { kind: "Number", value: t.num, raw: t.raw, from: t.from, to: t.to };
      case "string":
        this.advance();
        return { kind: "String", value: t.value, raw: t.raw, from: t.from, to: t.to };
      case "interp":
        this.advance();
        return this.parseInterp(t);
      case "keyword":
        if (t.value === "nil") {
          this.advance();
          return { kind: "Nil", from: t.from, to: t.to };
        }
        if (t.value === "true" || t.value === "false") {
          this.advance();
          return { kind: "Bool", value: t.value === "true", from: t.from, to: t.to };
        }
        if (t.value === "function") {
          this.advance();
          return this.parseFuncBody(t);
        }
        if (t.value === "if") return this.parseIfExpr();
        break;
      case "op":
        if (t.value === "...") {
          this.advance();
          return { kind: "Vararg", from: t.from, to: t.to };
        }
        if (t.value === "{") return this.parseTable();
        break;
    }
    return this.parseSuffixed();
  }
  parseIfExpr() {
    const start = this.advance();
    const cond = this.parseExpr();
    this.expectKw("then");
    const then = this.parseExpr();
    const elseifs = [];
    while (this.isKw("elseif")) {
      this.advance();
      const c = this.parseExpr();
      this.expectKw("then");
      elseifs.push({ cond: c, value: this.parseExpr() });
    }
    this.expectKw("else");
    const els = this.parseExpr();
    return { kind: "IfExpr", cond, then, elseifs, else: els, from: start.from, to: els.to };
  }
  parseInterp(t) {
    const parts = [];
    for (const part of t.parts) {
      if (part.text !== void 0) {
        parts.push(part.text);
        continue;
      }
      const lx = new Lexer(this.src, this.map, this.opts, part.from, part.to);
      const toks = lx.run();
      const sub = new _Parser(this.src, this.map, this.opts, toks, [], this.extraEvents);
      const e = sub.parseExpr();
      if (sub.t.type !== "eof") sub.failExpected("`}`", "'}'");
      parts.push(e);
    }
    return { kind: "Interp", parts, from: t.from, to: t.to };
  }
  parsePrimary() {
    const t = this.t;
    if (t.type === "name") {
      this.advance();
      return { kind: "Name", name: t.value, from: t.from, to: t.to };
    }
    if (this.isOp("(")) {
      this.advance();
      const expr = this.parseExpr();
      const close = this.expectOp(")");
      return { kind: "Paren", expr, from: t.from, to: close.to };
    }
    this.failExpected(MSG_EXPR[this.lang], "expression");
  }
  parseSuffixed() {
    let e = this.parsePrimary();
    while (true) {
      const t = this.t;
      if (this.isOp(".")) {
        this.advance();
        const n = this.t;
        if (n.type !== "name" && n.type !== "keyword") this.failExpected(MSG_NAME[this.lang], "identifier");
        this.advance();
        e = { kind: "Member", obj: e, name: n.raw, nameFrom: n.from, from: e.from, to: n.to };
      } else if (this.isOp("[")) {
        this.advance();
        const key = this.parseExpr();
        const close = this.expectOp("]");
        e = { kind: "Index", obj: e, key, from: e.from, to: close.to };
      } else if (this.isOp(":") && (this.peek().type === "name" || this.peek().type === "keyword") && this.isCallStart(this.peek(2))) {
        this.advance();
        const n = this.advance();
        const args = this.parseArgs();
        e = { kind: "Method", obj: e, name: n.raw, nameFrom: n.from, args, from: e.from, to: this.tokens[this.p - 1].to };
      } else if (this.isOp("(") && !t.nl || t.type === "string" || this.isOp("{")) {
        const args = this.parseArgs();
        e = { kind: "Call", fn: e, args, from: e.from, to: this.tokens[this.p - 1].to };
      } else break;
    }
    return e;
  }
  isCallStart(t) {
    return this.isOp("(", t) || this.isOp("{", t) || t.type === "string";
  }
  parseArgs() {
    const t = this.t;
    if (t.type === "string") {
      this.advance();
      return [{ kind: "String", value: t.value, raw: t.raw, from: t.from, to: t.to }];
    }
    if (this.isOp("{")) return [this.parseTable()];
    this.expectOp("(");
    if (this.isOp(")")) {
      this.advance();
      return [];
    }
    const args = this.parseExprList();
    this.expectOp(")");
    return args;
  }
  parseTable() {
    const start = this.expectOp("{");
    const fields = [];
    while (!this.isOp("}")) {
      if (this.isOp("[")) {
        this.advance();
        const key = this.parseExpr();
        this.expectOp("]");
        this.expectOp("=");
        fields.push({ kind: "keyed", key, value: this.parseExpr() });
      } else if ((this.t.type === "name" || this.t.type === "keyword") && this.isOp("=", this.peek()) && !this.isOp("==", this.peek())) {
        const n = this.advance();
        this.advance();
        fields.push({ kind: "named", name: n.raw, value: this.parseExpr() });
      } else {
        fields.push({ kind: "item", value: this.parseExpr() });
      }
      if (this.isOp(",") || this.isOp(";")) {
        this.advance();
        continue;
      }
      break;
    }
    const close = this.expectOp("}");
    return { kind: "Table", fields, from: start.from, to: close.to };
  }
  // ---------- tipos ----------
  parseType() {
    const first = this.parseSimpleType();
    if (this.isOp("|")) {
      const types = [first];
      while (this.isOp("|")) {
        this.advance();
        types.push(this.parseSimpleType());
      }
      return { kind: "TUnion", types, from: first.from, to: types[types.length - 1].to };
    }
    return first;
  }
  parseSimpleType() {
    const t = this.t;
    let ty;
    if (t.type === "name" || t.type === "keyword" && t.value === "nil") {
      this.advance();
      const word = t.raw;
      const prim = TYPE_BY_WORD[this.lang].get(word);
      let name = prim ?? word;
      let builtin = !!prim;
      while (this.isOp(".")) {
        this.advance();
        name += "." + this.expectName().value;
        builtin = false;
      }
      let generics;
      if (this.isOp("<")) {
        this.advance();
        generics = [this.parseType()];
        while (this.isOp(",")) {
          this.advance();
          generics.push(this.parseType());
        }
        this.expectOp(">");
      }
      ty = { kind: "TName", name, builtin, generics, from: t.from, to: this.tokens[this.p - 1].to };
    } else if (t.type === "string") {
      this.advance();
      ty = { kind: "TString", value: t.value, from: t.from, to: t.to };
    } else if (this.isOp("{")) {
      this.advance();
      if (this.isOp("}")) {
        this.advance();
        ty = { kind: "TTable", props: [], from: t.from, to: this.tokens[this.p - 1].to };
      } else if (this.isOp("[")) {
        this.advance();
        const key = this.parseType();
        this.expectOp("]");
        this.expectOp(":");
        const value = this.parseType();
        if (this.isOp(",")) this.advance();
        this.expectOp("}");
        ty = { kind: "TTable", props: [], indexer: { key, value }, from: t.from, to: this.tokens[this.p - 1].to };
      } else if ((this.t.type === "name" || this.t.type === "keyword") && this.isOp(":", this.peek())) {
        const props = [];
        while (!this.isOp("}")) {
          const n = this.advance();
          this.expectOp(":");
          props.push({ name: n.raw, type: this.parseType() });
          if (this.isOp(",") || this.isOp(";")) this.advance();
          else break;
        }
        this.expectOp("}");
        ty = { kind: "TTable", props, from: t.from, to: this.tokens[this.p - 1].to };
      } else {
        const item = this.parseType();
        this.expectOp("}");
        ty = { kind: "TArray", item, from: t.from, to: this.tokens[this.p - 1].to };
      }
    } else if (this.isOp("(")) {
      this.advance();
      const params = [];
      if (!this.isOp(")")) {
        params.push(this.parseType());
        while (this.isOp(",")) {
          this.advance();
          params.push(this.parseType());
        }
      }
      this.expectOp(")");
      if (this.isOp("->")) {
        this.advance();
        const ret = this.parseType();
        ty = { kind: "TFunction", params, ret, from: t.from, to: ret.to };
      } else {
        ty = { kind: "TParen", inner: params[0], from: t.from, to: this.tokens[this.p - 1].to };
      }
    } else {
      this.failExpected(MSG_TYPE[this.lang], "type");
    }
    while (this.isOp("?")) {
      const q = this.advance();
      ty = { kind: "TOptional", inner: ty, from: ty.from, to: q.to };
    }
    return ty;
  }
};
function parse(src, options = {}) {
  const lang = detectLang(src) ?? options.lang ?? "pt";
  const opts = { lang, tone: options.tone ?? "zoeira" };
  const map = new SourceMap(src);
  const lx = new Lexer(src, map, opts);
  const tokens = lx.run();
  const parser = new Parser(src, map, opts, tokens, lx.comments, options.extraEvents);
  const chunk = parser.parseChunk(detectStrict(src));
  return { chunk, map, comments: lx.comments, lang };
}

// src/printer.ts
var LUAU_GLOBALS = /* @__PURE__ */ new Set([
  "Pseudo",
  "print",
  "math",
  "string",
  "table",
  "utf8",
  "os",
  "task",
  "typeof",
  "type",
  "tostring",
  "tonumber",
  "error",
  "assert",
  "pairs",
  "ipairs",
  "next",
  "pcall",
  "select",
  "require",
  "coroutine",
  "bit32",
  "buffer"
]);
var WAIT_WORD2 = { pt: "espere", en: "wait", es: "esperar" };
var Printer = class {
  constructor(reg, info, o) {
    this.reg = reg;
    this.info = info;
    this.o = o;
    this.out = [];
    this.ind = 0;
    // ------------------------------------------------------------
    /** Variáveis que guardam tempo.data_atual(): os campos delas (ano, mes...) são traduzidos. */
    this.datas = /* @__PURE__ */ new Set();
    this.indent = o.indent ?? "    ";
  }
  get luau() {
    return this.o.target === "luau";
  }
  kw(id) {
    return this.luau ? id : KEYWORDS[id][this.o.lang];
  }
  /** Nome escrito pelo aluno, renomeado se virar palavra reservada no destino. */
  name(n) {
    if (this.luau) return LUAU_RESERVED.has(n) || LUAU_GLOBALS.has(n) ? n + "_" : n;
    const isKw = Object.values(KEYWORDS).some((k) => k[this.o.lang] === n);
    const isBuiltin = this.o.lang !== this.o.sourceLang && this.reg.globalByWord[this.o.lang].has(n);
    return isKw || isBuiltin ? n + "_" : n;
  }
  line(text) {
    this.out.push(this.indent.repeat(this.ind) + text);
  }
  comment(c) {
    return c.block ? `--[[${c.text}]]` : `--${c.text}`;
  }
  ehData(e) {
    while (e.kind === "Paren") e = e.expr;
    return e.kind === "Call" && this.builtinDef(e.fn)?.id === "time.date";
  }
  /** Procura `local d = tempo.data_atual()` (e `d = ...`) em todo o programa. */
  acharDatas(no) {
    if (!no || typeof no !== "object") return;
    if (Array.isArray(no)) {
      for (const x of no) this.acharDatas(x);
      return;
    }
    if (no.kind === "Local") no.names.forEach((n, i) => {
      if (no.values[i] && this.ehData(no.values[i])) this.datas.add(n.name);
    });
    if (no.kind === "Assign") no.targets.forEach((t, i) => {
      if (t.kind === "Name" && !t.builtin && no.values[i] && this.ehData(no.values[i])) this.datas.add(t.name);
    });
    for (const k in no) if (k !== "from" && k !== "to") {
      const v = no[k];
      if (v && typeof v === "object") this.acharDatas(v);
    }
  }
  print(chunk) {
    this.acharDatas(chunk.block);
    const body = [];
    this.out = body;
    this.block(chunk.block, false);
    const head = [];
    if (this.luau) {
      if (chunk.strict) head.push("--!strict");
      const text = body.join("\n");
      if (/\bPseudo\./.test(text)) {
        head.push(`local Pseudo = require("./pseudo_runtime")`);
        body.push("", "Pseudo.run()");
      }
    } else if (this.o.directive !== false) {
      head.push(LANG_DIRECTIVE[this.o.lang]);
      if (chunk.strict) head.push(STRICT_DIRECTIVE[this.o.lang]);
    }
    const sep = this.luau && head.length && body.length && body[0] !== "" ? [""] : [];
    const all = [...head, ...sep, ...body];
    return all.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
  }
  block(b, indent = true) {
    if (indent) this.ind++;
    b.body.forEach((s, i) => {
      if (s.blank && i > 0) this.out.push("");
      for (const c of s.leading ?? []) this.line(this.comment(c));
      const start = this.out.length;
      this.stmt(s);
      if (s.trailing) this.out[start] += " " + this.comment(s.trailing);
    });
    for (const c of b.endComments) this.line(this.comment(c));
    if (indent) this.ind--;
  }
  /** Abre um bloco: imprime a linha, o corpo e o fim. */
  wrap(head, body, end = this.kw("end")) {
    this.line(head);
    this.block(body);
    this.line(end);
  }
  stmt(s) {
    const k = (id) => this.kw(id);
    switch (s.kind) {
      case "Local": {
        const names = s.names.map((p) => this.param(p)).join(", ");
        this.line(s.values.length ? `${k("local")} ${names} = ${this.exprs(s.values)}` : `${k("local")} ${names}`);
        return;
      }
      case "LocalFunction":
        this.funcStmt(`${k("local")} ${k("function")} ${this.name(s.name)}`, s.func);
        return;
      case "FunctionDecl": {
        let target = this.expr(s.target);
        if (s.method) target += ":" + s.method;
        this.funcStmt(`${k("function")} ${target}`, s.func);
        return;
      }
      case "Assign":
        this.line(`${this.exprs(s.targets)} = ${this.exprs(s.values)}`);
        return;
      case "Compound":
        this.line(`${this.expr(s.target)} ${s.op} ${this.expr(s.value)}`);
        return;
      case "CallStat":
        this.line(this.expr(s.call));
        return;
      case "Do":
        this.wrap(k("do"), s.body);
        return;
      case "While":
        this.wrap(`${k("while")} ${this.expr(s.cond)} ${k("do")}`, s.body);
        return;
      case "Repeat":
        this.line(k("repeat"));
        this.block(s.body);
        this.line(`${k("until")} ${this.expr(s.cond)}`);
        return;
      case "If": {
        s.clauses.forEach((c, i) => {
          this.line(`${i === 0 ? k("if") : k("elseif")} ${this.expr(c.cond)} ${k("then")}`);
          this.block(c.body);
        });
        if (s.else) {
          this.line(k("else"));
          this.block(s.else);
        }
        this.line(k("end"));
        return;
      }
      case "NumericFor": {
        const step = s.step ? `, ${this.expr(s.step)}` : "";
        this.wrap(`${k("for")} ${this.param(s.var)} = ${this.expr(s.start)}, ${this.expr(s.end)}${step} ${k("do")}`, s.body);
        return;
      }
      case "GenericFor":
        this.wrap(`${k("for")} ${s.vars.map((p) => this.param(p)).join(", ")} ${k("in")} ${this.exprs(s.exprs)} ${k("do")}`, s.body);
        return;
      case "Return":
        this.line(s.values.length ? `${k("return")} ${this.exprs(s.values)}` : k("return"));
        return;
      case "Break":
        this.line(k("break"));
        return;
      case "Continue":
        this.line(k("continue"));
        return;
      case "RepeatTimes":
        if (this.luau) this.wrap(`for _ = 1, ${this.expr(s.count)} do`, s.body);
        else this.wrap(`${k("repeat")} ${this.expr(s.count)} ${CONTEXTUAL.times[this.o.lang]}`, s.body);
        return;
      case "Forever":
        if (this.luau) this.wrap("while true do", s.body);
        else if (this.o.lang === "en") this.wrap("forever", s.body);
        else this.wrap(`${k("for")} ${CONTEXTUAL.forever[this.o.lang]}`, s.body);
        return;
      case "WaitUntil":
        if (this.luau) this.line(`repeat ${this.o.roblox ? "task.wait()" : "Pseudo.wait()"} until ${this.expr(s.cond)}`);
        else this.line(`${WAIT_WORD2[this.o.lang]} ${k("until")} ${this.expr(s.cond)}`);
        return;
      case "RepeatUntilScratch":
        if (this.luau) this.wrap(`while not (${this.expr(s.cond)}) do`, s.body);
        else this.wrap(`${k("repeat")} ${k("until")} ${this.expr(s.cond)}`, s.body);
        return;
      case "When": {
        const args = s.args.map((a) => this.eventArg(s.event, a));
        if (this.luau) {
          const ev = this.reg.events.get(s.event);
          const name = ev?.luau ?? s.event;
          this.line(`Pseudo.on(${JSON.stringify(name)}, ${args.length ? args.join(", ") + ", " : ""}function(...)`);
          this.block(s.body);
          this.line("end)");
        } else {
          const ev = this.reg.events.get(s.event);
          const word = ev ? ev.names[this.o.lang] : s.eventWord;
          if (s.target) this.wrap(`${k("when")} ${args[0]}.${word} ${k("do")}`, s.body);
          else this.wrap(`${k("when")} ${word}${args.length ? `(${args.join(", ")})` : ""} ${k("do")}`, s.body);
        }
        return;
      }
      case "TypeAlias": {
        const gen = s.generics.length ? `<${s.generics.join(", ")}>` : "";
        const typeKw = this.luau ? "type" : CONTEXTUAL.type[this.o.lang];
        const exp = s.exported ? this.luau ? "export " : CONTEXTUAL.export[this.o.lang] + " " : "";
        this.line(`${exp}${typeKw} ${s.name}${gen} = ${this.type(s.type)}`);
        return;
      }
    }
  }
  /** Nome de tecla traduzido em tecla("espaco") / Pseudo.on("key", "space", ...). */
  eventArg(event, a) {
    if (event === "key" && a.kind === "String") {
      const id = KEY_BY_WORD[this.o.sourceLang].get(a.value.toLowerCase());
      if (id) return JSON.stringify(this.luau ? id : KEYS[id][this.o.lang]);
    }
    return this.expr(a);
  }
  funcStmt(head, f) {
    this.line(`${head}(${this.params(f)})${f.ret ? ": " + this.type(f.ret) : ""}`);
    this.block(f.body);
    this.line(this.kw("end"));
  }
  params(f) {
    const ps = f.params.map((p) => this.param(p));
    if (f.vararg) ps.push("...");
    return ps.join(", ");
  }
  param(p) {
    return this.name(p.name) + (p.type ? ": " + this.type(p.type) : "");
  }
  // ------------------------------------------------------------
  type(t) {
    switch (t.kind) {
      case "TName": {
        const base = t.builtin ? this.luau ? t.name : TYPES[t.name][this.o.lang] : t.name;
        return base + (t.generics ? `<${t.generics.map((g) => this.type(g)).join(", ")}>` : "");
      }
      case "TOptional":
        return this.type(t.inner) + "?";
      case "TArray":
        return `{${this.type(t.item)}}`;
      case "TTable":
        if (t.indexer) return `{[${this.type(t.indexer.key)}]: ${this.type(t.indexer.value)}}`;
        return `{ ${t.props.map((p) => `${p.name}: ${this.type(p.type)}`).join(", ")} }`;
      case "TFunction":
        return `(${t.params.map((p) => this.type(p)).join(", ")}) -> ${this.type(t.ret)}`;
      case "TUnion":
        return t.types.map((x) => this.type(x)).join(" | ");
      case "TString":
        return JSON.stringify(t.value);
      case "TParen":
        return `(${this.type(t.inner)})`;
    }
  }
  // ------------------------------------------------------------
  exprs(list) {
    return list.map((e) => this.expr(e)).join(", ");
  }
  luauForm(form, args) {
    return typeof form === "string" ? `${form}(${args.join(", ")})` : form(args);
  }
  builtinDef(e) {
    const id = e.kind === "Name" ? e.builtin : e.kind === "Member" ? e.builtin : void 0;
    if (!id) return void 0;
    const d = this.reg.def(id);
    return d && d.kind === "fn" ? d : void 0;
  }
  builtinName(id) {
    const d = this.reg.def(id);
    if (!this.luau) {
      if (id.includes(".") && this.reg.members.has(id)) {
        const mod = id.slice(0, id.indexOf("."));
        const md = this.reg.def(mod);
        return `${md.names[this.o.lang]}.${d.names[this.o.lang]}`;
      }
      return d.names[this.o.lang];
    }
    if (d.kind === "module" || d.kind === "const") return d.luau;
    const form = this.o.roblox && d.luauRoblox ? d.luauRoblox : d.luau;
    if (typeof form === "string") return form;
    return `(function(a, b, c) return ${form(["a", "b", "c"])} end)`;
  }
  expr(e) {
    switch (e.kind) {
      case "Nil":
        return this.kw("nil");
      case "Bool":
        return this.kw(e.value ? "true" : "false");
      case "Number":
        return e.raw;
      case "String": {
        const key = KEY_BY_WORD[this.o.sourceLang].get(e.value);
        if (key && key !== "any") {
          const word = this.luau ? key : KEYS[key][this.o.lang];
          if (word !== e.value) return JSON.stringify(word);
        }
        return e.raw;
      }
      case "Vararg":
        return "...";
      case "Name":
        return e.builtin ? this.builtinName(e.builtin) : this.name(e.name);
      case "Member": {
        if (e.builtin) return this.builtinName(e.builtin);
        const obj = this.expr(e.obj);
        if (e.obj.kind === "Name" && e.obj.builtin) {
          const pid = this.reg.propByWord[this.o.sourceLang].get(e.name);
          if (pid) return `${obj}.${this.luau ? pid : this.reg.props.get(pid)[this.o.lang]}`;
        }
        if (this.ehData(e.obj) || e.obj.kind === "Name" && !e.obj.builtin && this.datas.has(e.obj.name)) {
          const id = DATE_FIELD_BY_WORD[this.o.sourceLang].get(e.name);
          if (id) return `${obj}.${this.luau ? id : DATE_FIELDS[id][this.o.lang]}`;
        }
        if (this.luau && LUAU_RESERVED.has(e.name)) return `${obj}[${JSON.stringify(e.name)}]`;
        return `${obj}.${e.name}`;
      }
      case "Index":
        return `${this.expr(e.obj)}[${this.expr(e.key)}]`;
      case "Call": {
        const args = e.args.map((a) => this.expr(a));
        const def = this.builtinDef(e.fn);
        if (def?.id === "time.current" && e.args[0]?.kind === "String") {
          const id = DATE_FIELD_BY_WORD[this.o.sourceLang].get(e.args[0].value);
          if (id) args[0] = JSON.stringify(this.luau ? id : DATE_FIELDS[id][this.o.lang]);
        }
        if (def && this.luau) {
          return this.luauForm(this.o.roblox && def.luauRoblox ? def.luauRoblox : def.luau, args);
        }
        return `${this.expr(e.fn)}(${args.join(", ")})`;
      }
      case "Method": {
        const args = e.args.map((a) => this.expr(a));
        const sid = !this.info.userMethods.has(e.name) ? this.reg.stringMethodByWord[this.o.sourceLang].get(e.name) : void 0;
        const obj = this.expr(e.obj);
        if (sid) {
          const def = this.reg.def(sid);
          if (this.luau) return this.luauForm(def.luau, [obj, ...args]);
          return `${obj}:${def.names[this.o.lang]}(${args.join(", ")})`;
        }
        const mid = !this.info.userMethods.has(e.name) ? this.reg.methodByWord[this.o.sourceLang].get(e.name) : void 0;
        if (mid) {
          const n = this.reg.methods.get(mid);
          return `${obj}:${this.luau ? n.en : n[this.o.lang]}(${args.join(", ")})`;
        }
        if (this.luau && LUAU_RESERVED.has(e.name)) return `${obj}[${JSON.stringify(e.name)}](${[obj, ...args].join(", ")})`;
        return `${obj}:${e.name}(${args.join(", ")})`;
      }
      case "Function": {
        const saved = this.out;
        const savedInd = this.ind;
        this.out = [];
        this.ind = savedInd;
        this.block(e.body);
        const body = this.out;
        this.out = saved;
        this.ind = savedInd;
        const head = `${this.kw("function")}(${this.params(e)})${e.ret ? ": " + this.type(e.ret) : ""}`;
        if (body.length === 0) return `${head} ${this.kw("end")}`;
        return [head, ...body, this.indent.repeat(savedInd) + this.kw("end")].join("\n");
      }
      case "Table": {
        if (e.fields.length === 0) return "{}";
        const parts = e.fields.map((f) => {
          if (f.kind === "item") return this.expr(f.value);
          if (f.kind === "named") {
            const key = this.luau && LUAU_RESERVED.has(f.name) ? `[${JSON.stringify(f.name)}]` : f.name;
            return `${key} = ${this.expr(f.value)}`;
          }
          return `[${this.expr(f.key)}] = ${this.expr(f.value)}`;
        });
        const oneLine = `{${parts.join(", ")}}`;
        if (oneLine.length <= 72 && !oneLine.includes("\n")) return oneLine;
        const pad = this.indent.repeat(this.ind + 1);
        return `{
${parts.map((p) => pad + p.replace(/\n/g, "\n" + this.indent) + ",").join("\n")}
${this.indent.repeat(this.ind)}}`;
      }
      case "Binary": {
        const op = e.op === "and" || e.op === "or" ? this.kw(e.op) : e.op;
        return `${this.expr(e.left)} ${op} ${this.expr(e.right)}`;
      }
      case "Unary":
        if (e.op === "not") return `${this.kw("not")} ${this.expr(e.arg)}`;
        return e.op + this.expr(e.arg);
      case "Paren":
        return `(${this.expr(e.expr)})`;
      case "Cast":
        return `${this.expr(e.expr)} :: ${this.type(e.type)}`;
      case "IfExpr": {
        let s = `${this.kw("if")} ${this.expr(e.cond)} ${this.kw("then")} ${this.expr(e.then)}`;
        for (const x of e.elseifs) s += ` ${this.kw("elseif")} ${this.expr(x.cond)} ${this.kw("then")} ${this.expr(x.value)}`;
        return s + ` ${this.kw("else")} ${this.expr(e.else)}`;
      }
      case "Interp": {
        let s = "`";
        for (const p of e.parts) {
          if (typeof p === "string") s += p.replace(/[\\`{}]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
          else s += `{${this.expr(p)}}`;
        }
        return s + "`";
      }
    }
  }
};

// src/values.ts
var ACTIVE = { maxItems: 1e5, maxString: 1e6 };
var MARCA_TABELA = /* @__PURE__ */ Symbol.for("pseudo.PTable");
var MARCA_NATIVA = /* @__PURE__ */ Symbol.for("pseudo.NativeFunction");
var PTable = class _PTable {
  constructor() {
    this.arr = [];
    this.hash = /* @__PURE__ */ new Map();
  }
  get [MARCA_TABELA]() {
    return true;
  }
  get length() {
    return this.arr.length;
  }
  get(k) {
    if (typeof k === "number") {
      if (Number.isInteger(k) && k >= 1 && k <= this.arr.length) return this.arr[k - 1];
      if (Object.is(k, -0)) k = 0;
    }
    return this.hash.get(k);
  }
  set(k, v) {
    if (k === void 0) throw new RawError("PS-E003", { expr: "?", key: "nulo", type: "nil" });
    if (typeof k === "number") {
      if (Number.isNaN(k)) throw new RawError("PS-E003", { expr: "?", key: "NaN", type: "nil" });
      if (Object.is(k, -0)) k = 0;
      if (Number.isInteger(k) && k >= 1) {
        const n = this.arr.length;
        if (k <= n) {
          if (v === void 0 && k === n) {
            this.arr.pop();
            while (this.arr.length && this.arr[this.arr.length - 1] === void 0) this.arr.pop();
          } else this.arr[k - 1] = v;
          return;
        }
        if (k === n + 1 && v !== void 0) {
          this.checkSize();
          this.arr.push(v);
          this.hash.delete(k);
          let next = k + 1;
          while (this.hash.has(next)) {
            this.arr.push(this.hash.get(next));
            this.hash.delete(next);
            next++;
          }
          return;
        }
      }
    }
    if (v === void 0) {
      this.hash.delete(k);
      return;
    }
    if (!this.hash.has(k)) this.checkSize();
    this.hash.set(k, v);
  }
  checkSize() {
    if (this.arr.length + this.hash.size >= ACTIVE.maxItems) {
      throw new RawError("PS-E014", { limit: ACTIVE.maxItems, what: "itens" });
    }
  }
  /** Pares chave/valor na ordem: lista e depois dicionário. */
  *entries() {
    for (let i = 0; i < this.arr.length; i++) if (this.arr[i] !== void 0) yield [i + 1, this.arr[i]];
    for (const [k, v] of this.hash) yield [k, v];
  }
  /** Próximo par depois de `key` (para pares/next). */
  next(key) {
    let i = 0;
    if (key !== void 0) {
      if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.arr.length) i = key;
      else {
        const keys = [...this.hash.keys()];
        const idx = keys.indexOf(key);
        if (idx < 0) return void 0;
        const k = keys[idx + 1];
        return k === void 0 ? void 0 : [k, this.hash.get(k)];
      }
    }
    for (; i < this.arr.length; i++) if (this.arr[i] !== void 0) return [i + 1, this.arr[i]];
    const first = this.hash.keys().next();
    return first.done ? void 0 : [first.value, this.hash.get(first.value)];
  }
  static fromArray(items) {
    const t = new _PTable();
    for (const v of items) t.arr.push(v);
    return t;
  }
};
var PFunction = class {
  constructor(node, scope, name) {
    this.node = node;
    this.scope = scope;
    this.name = name;
  }
};
var Multi = class {
  constructor(values) {
    this.values = values;
  }
};
var NativeFunction = class {
  constructor(id, impl, yields, names) {
    this.id = id;
    this.impl = impl;
    this.yields = yields;
    this.names = names;
  }
  get [MARCA_NATIVA]() {
    return true;
  }
};
function typeOf(v) {
  if (v === void 0) return "nil";
  if (typeof v === "boolean") return "boolean";
  if (typeof v === "number") return "number";
  if (typeof v === "string") return "string";
  if (v instanceof PTable) return "table";
  return "function";
}
function fmtNumber(n) {
  if (Number.isNaN(n)) return "nan";
  if (n === Infinity) return "inf";
  if (n === -Infinity) return "-inf";
  if (Object.is(n, -0)) return "-0";
  if (Number.isInteger(n) && Math.abs(n) < 1e16) return String(n);
  let s = String(n);
  if (/e/.test(s)) s = s.replace(/e([+-])(\d)$/, "e$10$2");
  return s;
}
var ids = /* @__PURE__ */ new WeakMap();
var nextId = 1;
function addr(o) {
  let id = ids.get(o);
  if (!id) {
    id = "0x" + (268435456 + nextId++ * 40).toString(16).padStart(16, "0");
    ids.set(o, id);
  }
  return id;
}
function tostr(v) {
  switch (typeof v) {
    case "undefined":
      return "nil";
    case "boolean":
      return v ? "true" : "false";
    case "number":
      return fmtNumber(v);
    case "string":
      return v;
  }
  if (v instanceof PTable) return v.label ?? "table: " + addr(v);
  if (v instanceof NativeFunction) return "function: builtin: " + v.id;
  return "function: " + addr(v);
}
function truthy(v) {
  return v !== void 0 && v !== false;
}
function utf8Len(s) {
  let n = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0);
    n += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
  }
  return n;
}

// src/registry.ts
function waitFor(seconds, value) {
  return { __pseudoWait: seconds, value };
}
function argErr(ctx, index, expected, got, fnLuau = "") {
  throw new RawError("PS-E017", { fn: ctx.displayName, fnLuau: fnLuau || ctx.displayName, index, expected, got: typeOf(got) });
}
var num = (a, i, ctx) => typeof a[i] === "number" ? a[i] : argErr(ctx, i + 1, "number", a[i]);
var optNum = (a, i, ctx, d) => a[i] === void 0 ? d : num(a, i, ctx);
var str = (a, i, ctx) => {
  const v = a[i];
  if (typeof v === "string") return v;
  if (typeof v === "number") return fmtNumber(v);
  return argErr(ctx, i + 1, "string", v);
};
var tbl = (a, i, ctx) => a[i] instanceof PTable ? a[i] : argErr(ctx, i + 1, "table", a[i]);
var chars = (s) => Array.from(s);
var checkStr = (s) => {
  if (s.length > ACTIVE.maxString) throw new RawError("PS-E014", { limit: ACTIVE.maxString, what: "caracteres" });
  return s;
};
function relIndex(i, len) {
  if (i < 0) return Math.max(len + i, 0);
  return i === 0 ? 0 : i - 1;
}
function toNumber(v, base) {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return void 0;
  const s = v.trim();
  if (base !== void 0 && base !== 10) {
    if (!/^[0-9a-zA-Z]+$/.test(s)) return void 0;
    const n = parseInt(s, base);
    return Number.isNaN(n) ? void 0 : n;
  }
  if (/^[-+]?0[xX][0-9a-fA-F]+$/.test(s)) return parseInt(s, 16);
  if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s)) return Number(s);
  if (/^[-+]?(inf|nan)$/i.test(s)) return void 0;
  return void 0;
}
function luauRound(n) {
  return n < 0 ? -Math.round(-n) : Math.round(n);
}
function format(fmt, args, ctx) {
  let i = 0;
  return fmt.replace(/%([-0 +#]*)(\d*)(?:\.(\d+))?([diouxXeEfgGqs%])/g, (_m, flags, width, prec, conv) => {
    if (conv === "%") return "%";
    const v = args[i++];
    let out;
    switch (conv) {
      case "d":
      case "i":
      case "u":
        out = String(Math.trunc(num([v], 0, ctx)));
        break;
      case "o":
        out = Math.trunc(num([v], 0, ctx)).toString(8);
        break;
      case "x":
        out = Math.trunc(num([v], 0, ctx)).toString(16);
        break;
      case "X":
        out = Math.trunc(num([v], 0, ctx)).toString(16).toUpperCase();
        break;
      case "f":
        out = num([v], 0, ctx).toFixed(prec ? Number(prec) : 6);
        break;
      case "e":
      case "E":
        out = num([v], 0, ctx).toExponential(prec ? Number(prec) : 6);
        if (conv === "E") out = out.toUpperCase();
        break;
      case "g":
      case "G":
        out = fmtNumber(Number(num([v], 0, ctx).toPrecision(prec ? Number(prec) : 6)));
        break;
      case "q":
        out = JSON.stringify(tostr(v));
        break;
      default:
        out = tostr(v);
        if (prec) out = out.slice(0, Number(prec));
    }
    if (flags.includes("+") && typeof v === "number" && v >= 0 && conv !== "s") out = "+" + out;
    const w = Number(width || 0);
    if (out.length < w) out = flags.includes("-") ? out.padEnd(w) : out.padStart(w, flags.includes("0") && conv !== "s" ? "0" : " ");
    return out;
  });
}
var N = (pt, en, es) => ({ pt, en, es });
function partesDaData() {
  const d = /* @__PURE__ */ new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), weekday: d.getDay() + 1 };
}
function parteDaData(v) {
  if (typeof v !== "string") return void 0;
  const w = stripAccents(v.trim().toLowerCase()).replace(/\s+/g, "_");
  for (const l of LANGS) {
    const id = DATE_FIELD_BY_WORD[l].get(w);
    if (id) return id;
  }
  return void 0;
}
var fn = (id, names, luau, impl, extra = {}) => ({ kind: "fn", id, names, luau, impl, ...extra });
var genFn = (id, names, luau, impl, extra = {}) => ({ kind: "fn", id, names, luau, impl, yields: true, ...extra });
var NEXT = new NativeFunction("next", (a, ctx) => {
  const t = tbl(a, 0, ctx);
  const r = t.next(a[1]);
  return r ? new Multi(r) : void 0;
}, false, N("proximo", "next", "siguiente"));
var INEXT = new NativeFunction("inext", (a) => {
  const t = a[0];
  const i = a[1] + 1;
  const v = t.get(i);
  return v === void 0 ? void 0 : new Multi([i, v]);
}, false, N("ipares", "ipairs", "ipares"));
var STDLIB = [
  // ---- globais ----
  fn("print", N("escreva", "print", "escribir"), "print", (a, ctx) => {
    ctx.vm.print(a.map(tostr).join("	"));
    return void 0;
  }, { params: [{ type: "any" }], block: N("escreva {0}", "print {0}", "escribir {0}") }),
  genFn("ask", N("pergunte", "ask", "preguntar"), "Pseudo.ask", function* (a, ctx) {
    const answer = yield { t: "ask", prompt: a[0] === void 0 ? "" : tostr(a[0]) };
    return answer ?? "";
  }, { params: [{ type: "string" }], returns: "string", block: N("pergunte {0} e espere", "ask {0} and wait", "preguntar {0} y esperar") }),
  fn("tonumber", N("para_numero", "tonumber", "a_numero"), "tonumber", (a) => toNumber(a[0], a[1]), { params: [{ type: "any" }], returns: "number" }),
  fn("tostring", N("para_texto", "tostring", "a_texto"), "tostring", (a) => tostr(a[0]), { params: [{ type: "any" }], returns: "string" }),
  // tipo_de devolve sempre o nome do Luau ("number", "string"...), igual nos três idiomas,
  // para que um programa traduzido continue funcionando (ex.: tipo_de(x) == "number").
  fn("typeof", N("tipo_de", "typeof", "tipo_de"), "typeof", (a) => typeOf(a[0]), { params: [{ type: "any" }], returns: "string" }),
  fn("error", N("erro", "error", "error"), "error", (a) => {
    throw new RawError("PS-E015", { message: tostr(a[0]) });
  }),
  fn("assert", N("afirme", "assert", "afirmar"), "assert", (a) => {
    if (a[0] === void 0 || a[0] === false) throw new RawError("PS-E015", { message: a[1] === void 0 ? "assertion failed!" : tostr(a[1]) });
    return new Multi(a);
  }),
  fn("pairs", N("pares", "pairs", "pares"), "pairs", (a, ctx) => new Multi([NEXT, tbl(a, 0, ctx), void 0])),
  fn("ipairs", N("ipares", "ipairs", "ipares"), "ipairs", (a, ctx) => new Multi([INEXT, tbl(a, 0, ctx), 0])),
  fn("next", N("proximo", "next", "siguiente"), "next", (a, ctx) => NEXT.impl(a, ctx)),
  genFn("pcall", N("tente", "pcall", "intentar"), "pcall", function* (a, ctx) {
    try {
      const r = yield* ctx.vm.callValue(a[0], a.slice(1), ctx.displayName);
      return new Multi([true, ...r]);
    } catch (e) {
      if (e && e.diagnostic) return new Multi([false, e.diagnostic.parts.what]);
      throw e;
    }
  }),
  genFn("wait", N("espere", "wait", "esperar"), "Pseudo.wait", function* (a, ctx) {
    const s = optNum(a, 0, ctx, 0);
    yield s > 0 ? { t: "wait", s } : { t: "frame" };
    return void 0;
  }, { luauRoblox: "task.wait", params: [{ type: "number", optional: true, default: 1 }], block: N("espere {0} seg", "wait {0} seconds", "esperar {0} seg") }),
  fn("stop_all", N("pare_tudo", "stop_all", "parar_todo"), "Pseudo.stopAll", (_a, ctx) => {
    ctx.vm.stopAll();
    return void 0;
  }, { block: N("pare tudo", "stop all", "parar todo") }),
  fn("stop_script", N("pare_script", "stop_script", "parar_script"), "Pseudo.stopScript", (_a, ctx) => {
    ctx.vm.stopScript();
    return void 0;
  }, { block: N("pare este script", "stop this script", "parar este programa") }),
  genFn("create_clone", N("crie_clone", "create_clone", "crear_clon"), "Pseudo.clone", function* (a, ctx) {
    return yield* ctx.vm.createClone(a[0]);
  }, { params: [{ type: "any", optional: true }], block: N("crie clone de {0}", "create clone of {0}", "crear clon de {0}") }),
  fn("delete_clone", N("apague_clone", "delete_clone", "borrar_clon"), "Pseudo.deleteClone", (_a, ctx) => {
    ctx.vm.deleteClone();
    return void 0;
  }, { block: N("apague este clone", "delete this clone", "borrar este clon") }),
  fn(
    "broadcast",
    N("envie", "broadcast", "enviar"),
    "Pseudo.broadcast",
    (a, ctx) => {
      ctx.vm.broadcast(str(a, 0, ctx));
      return void 0;
    },
    { params: [{ type: "string" }], block: N("envie {0}", "broadcast {0}", "enviar {0}") }
  ),
  genFn("broadcast_and_wait", N("envie_e_espere", "broadcast_and_wait", "enviar_y_esperar"), "Pseudo.broadcastAndWait", function* (a, ctx) {
    const threads = ctx.vm.broadcast(str(a, 0, ctx));
    if (threads.length) yield { t: "join", threads };
    return void 0;
  }, { params: [{ type: "string" }], block: N("envie {0} e espere", "broadcast {0} and wait", "enviar {0} y esperar") }),
  // ---- matematica ----
  {
    kind: "module",
    id: "math",
    names: N("matematica", "math", "matematica"),
    luau: "math",
    members: [
      fn("math.random", N("aleatorio", "random", "aleatorio"), "math.random", (a, ctx) => {
        if (a.length === 0 || a[0] === void 0) return Math.random();
        let lo = 1, hi = num(a, 0, ctx);
        if (a[1] !== void 0) {
          lo = hi;
          hi = num(a, 1, ctx);
        }
        lo = Math.floor(lo);
        hi = Math.floor(hi);
        if (hi < lo) [lo, hi] = [hi, lo];
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }, { params: [{ type: "number", default: 1 }, { type: "number", default: 10 }], returns: "number", block: N("n\xFAmero aleat\xF3rio entre {0} e {1}", "pick random {0} to {1}", "n\xFAmero al azar entre {0} y {1}") }),
      fn("math.round", N("arredonde", "round", "redondear"), "math.round", (a, ctx) => luauRound(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.floor", N("piso", "floor", "piso"), "math.floor", (a, ctx) => Math.floor(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.ceil", N("teto", "ceil", "techo"), "math.ceil", (a, ctx) => Math.ceil(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.abs", N("abs", "abs", "abs"), "math.abs", (a, ctx) => Math.abs(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.sqrt", N("raiz", "sqrt", "raiz"), "math.sqrt", (a, ctx) => Math.sqrt(num(a, 0, ctx)), { params: [{ type: "number" }], returns: "number" }),
      fn("math.min", N("min", "min", "min"), "math.min", (a, ctx) => Math.min(...a.map((_, i) => num(a, i, ctx))), { returns: "number" }),
      fn("math.max", N("max", "max", "max"), "math.max", (a, ctx) => Math.max(...a.map((_, i) => num(a, i, ctx))), { returns: "number" }),
      fn("math.sin", N("sen", "sin", "sen"), "math.sin", (a, ctx) => Math.sin(num(a, 0, ctx)), { returns: "number" }),
      fn("math.cos", N("cos", "cos", "cos"), "math.cos", (a, ctx) => Math.cos(num(a, 0, ctx)), { returns: "number" }),
      fn("math.tan", N("tan", "tan", "tan"), "math.tan", (a, ctx) => Math.tan(num(a, 0, ctx)), { returns: "number" }),
      fn("math.atan2", N("atan2", "atan2", "atan2"), "math.atan2", (a, ctx) => Math.atan2(num(a, 0, ctx), num(a, 1, ctx)), { returns: "number" }),
      fn("math.rad", N("radianos", "rad", "radianes"), "math.rad", (a, ctx) => num(a, 0, ctx) * Math.PI / 180, { returns: "number" }),
      fn("math.deg", N("graus", "deg", "grados"), "math.deg", (a, ctx) => num(a, 0, ctx) * 180 / Math.PI, { returns: "number" }),
      fn("math.clamp", N("restringir", "clamp", "limitar"), "math.clamp", (a, ctx) => Math.min(Math.max(num(a, 0, ctx), num(a, 1, ctx)), num(a, 2, ctx)), { returns: "number" }),
      fn("math.sign", N("sinal", "sign", "signo"), "math.sign", (a, ctx) => Math.sign(num(a, 0, ctx)), { returns: "number" }),
      fn("math.log", N("log", "log", "log"), "math.log", (a, ctx) => a[1] === void 0 ? Math.log(num(a, 0, ctx)) : Math.log(num(a, 0, ctx)) / Math.log(num(a, 1, ctx)), { returns: "number" }),
      { kind: "const", id: "math.pi", names: N("pi", "pi", "pi"), luau: "math.pi", value: Math.PI },
      { kind: "const", id: "math.huge", names: N("infinito", "huge", "infinito"), luau: "math.huge", value: Infinity }
    ]
  },
  // ---- texto ----
  {
    kind: "module",
    id: "string",
    names: N("texto", "string", "texto"),
    luau: "string",
    members: [
      fn("string.len", N("tamanho", "len", "longitud"), "utf8.len", (a, ctx) => chars(str(a, 0, ctx)).length, { stringMethod: true, returns: "number" }),
      fn("string.upper", N("maiusculas", "upper", "mayusculas"), "Pseudo.textUpper", (a, ctx) => str(a, 0, ctx).toUpperCase(), { stringMethod: true, returns: "string" }),
      fn("string.lower", N("minusculas", "lower", "minusculas"), "Pseudo.textLower", (a, ctx) => str(a, 0, ctx).toLowerCase(), { stringMethod: true, returns: "string" }),
      fn("string.sub", N("parte", "sub", "parte"), "Pseudo.textSub", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const i = relIndex(optNum(a, 1, ctx, 1), c.length);
        const jRaw = optNum(a, 2, ctx, -1);
        const j = jRaw < 0 ? c.length + jRaw + 1 : Math.min(jRaw, c.length);
        return c.slice(i, j).join("");
      }, { stringMethod: true, returns: "string" }),
      fn("string.find", N("procure", "find", "buscar"), "Pseudo.textFind", (a, ctx) => {
        const s = str(a, 0, ctx), p = str(a, 1, ctx);
        const c = chars(s);
        const startChar = relIndex(optNum(a, 2, ctx, 1), c.length);
        const prefix = c.slice(0, startChar).join("");
        const idx = s.indexOf(p, prefix.length);
        if (idx < 0) return void 0;
        const at = chars(s.slice(0, idx)).length + 1;
        return new Multi([at, at + chars(p).length - 1]);
      }, { stringMethod: true, returns: "number" }),
      fn("string.replace", N("troque", "replace", "reemplazar"), "Pseudo.textReplace", (a, ctx) => checkStr(str(a, 0, ctx).split(str(a, 1, ctx)).join(str(a, 2, ctx))), { stringMethod: true, returns: "string" }),
      fn("string.split", N("divida", "split", "dividir"), "string.split", (a, ctx) => {
        const s = str(a, 0, ctx);
        const sep = a[1] === void 0 ? "," : str(a, 1, ctx);
        return PTable.fromArray(sep === "" ? chars(s) : s.split(sep));
      }, { stringMethod: true, returns: "table" }),
      fn("string.rep", N("repita", "rep", "repetir"), "string.rep", (a, ctx) => {
        const s = str(a, 0, ctx), n = Math.max(0, Math.floor(num(a, 1, ctx)));
        if (s.length * n > ACTIVE.maxString) throw new RawError("PS-E014", { limit: ACTIVE.maxString, what: "caracteres" });
        return s.repeat(n);
      }, { stringMethod: true, returns: "string" }),
      fn("string.reverse", N("inverta", "reverse", "invertir"), "Pseudo.textReverse", (a, ctx) => chars(str(a, 0, ctx)).reverse().join(""), { stringMethod: true, returns: "string" }),
      fn("string.contains", N("contem", "contains", "contiene"), "Pseudo.textContains", (a, ctx) => str(a, 0, ctx).includes(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.letter", N("letra", "letter", "letra"), "Pseudo.textLetter", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const i = num(a, 1, ctx);
        return c[relIndex(i, c.length)] ?? "";
      }, { stringMethod: true, returns: "string", block: N("letra {1} de {0}", "letter {1} of {0}", "letra {1} de {0}") }),
      fn("string.trim", N("apare", "trim", "recortar"), "Pseudo.textTrim", (a, ctx) => str(a, 0, ctx).trim(), { stringMethod: true, returns: "string" }),
      fn("string.starts_with", N("comeca_com", "starts_with", "empieza_con"), "Pseudo.textStartsWith", (a, ctx) => str(a, 0, ctx).startsWith(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.ends_with", N("termina_com", "ends_with", "termina_con"), "Pseudo.textEndsWith", (a, ctx) => str(a, 0, ctx).endsWith(str(a, 1, ctx)), { stringMethod: true, returns: "boolean" }),
      fn("string.format", N("formate", "format", "formatear"), "string.format", (a, ctx) => checkStr(format(str(a, 0, ctx), a.slice(1), ctx)), { stringMethod: true, returns: "string" }),
      fn("string.byte", N("codigo", "byte", "codigo"), "string.byte", (a, ctx) => {
        const c = chars(str(a, 0, ctx));
        const ch = c[relIndex(optNum(a, 1, ctx, 1), c.length)];
        return ch === void 0 ? void 0 : ch.codePointAt(0);
      }, { stringMethod: true, returns: "number" }),
      fn("string.char", N("caractere", "char", "caracter"), "utf8.char", (a, ctx) => String.fromCodePoint(...a.map((_, i) => num(a, i, ctx))), { returns: "string" })
    ]
  },
  // ---- lista ----
  {
    kind: "module",
    id: "table",
    names: N("lista", "table", "lista"),
    luau: "table",
    members: [
      fn("table.insert", N("insira", "insert", "insertar"), "table.insert", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        if (a.length >= 3) {
          const pos = num(a, 1, ctx);
          const n = t.length;
          for (let i = n; i >= pos; i--) t.set(i + 1, t.get(i));
          t.set(pos, a[2]);
        } else t.set(t.length + 1, a[1]);
        return void 0;
      }, { params: [{ type: "table" }, { type: "any" }], block: N("insira {1} em {0}", "insert {1} into {0}", "insertar {1} en {0}") }),
      fn("table.remove", N("remova", "remove", "quitar"), "table.remove", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const n = t.length;
        if (n === 0) return void 0;
        const pos = optNum(a, 1, ctx, n);
        const v = t.get(pos);
        for (let i = pos; i < n; i++) t.set(i, t.get(i + 1));
        t.set(n, void 0);
        return v;
      }, { params: [{ type: "table" }, { type: "number", optional: true }] }),
      genFn("table.sort", N("ordene", "sort", "ordenar"), "table.sort", function* (a, ctx) {
        const t = tbl(a, 0, ctx);
        const cmp = a[1];
        const items = t.arr.slice();
        const less = function* (x, y) {
          if (cmp !== void 0) {
            const r = yield* ctx.vm.callValue(cmp, [x, y], ctx.displayName);
            return r[0] !== void 0 && r[0] !== false;
          }
          if (typeof x === "number" && typeof y === "number") return x < y;
          if (typeof x === "string" && typeof y === "string") return x < y;
          throw new RawError("PS-E004", { kind: "compare", op: "<", a: typeOf(x), b: typeOf(y) });
        };
        const sort = function* (arr) {
          if (arr.length <= 1) return arr;
          const mid = arr.length >> 1;
          const l = yield* sort(arr.slice(0, mid));
          const r = yield* sort(arr.slice(mid));
          const out = [];
          let i = 0, j = 0;
          while (i < l.length && j < r.length) {
            if (yield* less(r[j], l[i])) out.push(r[j++]);
            else out.push(l[i++]);
          }
          return out.concat(l.slice(i), r.slice(j));
        };
        t.arr = yield* sort(items);
        return void 0;
      }),
      fn("table.concat", N("junte", "concat", "unir"), "table.concat", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const sep = a[1] === void 0 ? "" : str(a, 1, ctx);
        return checkStr(t.arr.map((v) => typeof v === "number" ? fmtNumber(v) : typeof v === "string" ? v : argErr(ctx, 1, "string", v)).join(sep));
      }, { returns: "string" }),
      fn("table.contains", N("contem", "contains", "contiene"), (x) => `(table.find(${x[0]}, ${x[1]}) ~= nil)`, (a, ctx) => {
        const t = tbl(a, 0, ctx);
        for (const [, v] of t.entries()) if (v === a[1]) return true;
        return false;
      }, { returns: "boolean", block: N("{0} cont\xE9m {1}?", "{0} contains {1}?", "\xBF{0} contiene {1}?") }),
      fn("table.find", N("posicao_de", "find", "posicion_de"), "table.find", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const idx = t.arr.indexOf(a[1], optNum(a, 2, ctx, 1) - 1);
        return idx < 0 ? void 0 : idx + 1;
      }, { returns: "number" }),
      fn("table.clear", N("limpe", "clear", "limpiar"), "table.clear", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        t.arr = [];
        t.hash.clear();
        return void 0;
      }),
      fn("table.size", N("tamanho", "size", "longitud"), (x) => `#${x[0]}`, (a, ctx) => tbl(a, 0, ctx).length, { returns: "number" }),
      fn("table.create", N("crie", "create", "crear"), "table.create", (a, ctx) => {
        const n = Math.floor(num(a, 0, ctx));
        if (n > ACTIVE.maxItems) throw new RawError("PS-E014", { limit: ACTIVE.maxItems, what: "itens" });
        return a[1] === void 0 ? new PTable() : PTable.fromArray(new Array(n).fill(a[1]));
      }, { returns: "table" }),
      fn("table.unpack", N("desempacote", "unpack", "desempacar"), "table.unpack", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        const i = optNum(a, 1, ctx, 1), j = optNum(a, 2, ctx, t.length);
        const out = [];
        for (let k = i; k <= j; k++) out.push(t.get(k));
        return new Multi(out);
      }),
      fn("table.pick", N("sorteie", "pick", "elegir"), "Pseudo.pick", (a, ctx) => {
        const t = tbl(a, 0, ctx);
        return t.length ? t.get(1 + Math.floor(Math.random() * t.length)) : void 0;
      }, { returns: "any", block: N("item aleat\xF3rio de {0}", "random item of {0}", "elemento al azar de {0}") })
    ]
  },
  // ---- tempo ----
  {
    kind: "module",
    id: "time",
    names: N("tempo", "time", "tiempo"),
    luau: "Pseudo.time",
    members: [
      fn("time.now", N("agora", "now", "ahora"), "os.clock", (_a, ctx) => ctx.vm.now(), { returns: "number" }),
      fn("time.timer", N("cronometro", "timer", "cronometro"), "Pseudo.timer", (_a, ctx) => ctx.vm.timer(), { returns: "number", block: N("cron\xF4metro", "timer", "cron\xF3metro") }),
      fn("time.reset_timer", N("zere_cronometro", "reset_timer", "reiniciar_cronometro"), "Pseudo.resetTimer", (_a, ctx) => {
        ctx.vm.resetTimer();
        return void 0;
      }, { block: N("zere o cron\xF4metro", "reset timer", "reiniciar cron\xF3metro") }),
      // Data e hora do aparelho. A tabela usa os nomes do idioma do programa (ano, mes, dia...).
      fn("time.date", N("data_atual", "current_date", "fecha_actual"), "Pseudo.date", (_a, ctx) => {
        const t = new PTable();
        const agora = partesDaData();
        for (const k of Object.keys(DATE_FIELDS)) t.set(DATE_FIELDS[k][ctx.lang], agora[k]);
        return t;
      }, { returns: "table", block: N("data atual", "current date", "fecha actual") }),
      // Uma parte da data: atual("ano"), atual("hora")... (como o "atual (ano)" do Scratch)
      fn("time.current", N("atual", "current", "actual"), "Pseudo.current", (a, ctx) => {
        const k = parteDaData(a[0]);
        if (!k) throw new RawError("PS-E021", { fn: ctx.displayName, message: {
          pt: `"${String(a[0])}" n\xE3o \xE9 uma parte da data. Use: ${Object.values(DATE_FIELDS).map((x) => x.pt).join(", ")}.`,
          en: `"${String(a[0])}" is not a part of the date. Use: ${Object.values(DATE_FIELDS).map((x) => x.en).join(", ")}.`,
          es: `"${String(a[0])}" no es una parte de la fecha. Usa: ${Object.values(DATE_FIELDS).map((x) => x.es).join(", ")}.`
        }[ctx.lang] });
        return partesDaData()[k];
      }, { returns: "number", params: [{ type: "string" }] })
    ]
  }
];
var Registry = class {
  constructor(extensions = []) {
    this.globals = /* @__PURE__ */ new Map();
    this.members = /* @__PURE__ */ new Map();
    this.globalByWord = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
    this.memberByWord = /* @__PURE__ */ new Map();
    this.stringMethodByWord = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
    this.methodByWord = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
    this.methods = /* @__PURE__ */ new Map();
    this.propByWord = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
    this.props = /* @__PURE__ */ new Map();
    this.events = /* @__PURE__ */ new Map();
    this.eventByWord = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
    this.extensions = [];
    /** Cor e nome de categoria de cada função de extensão (para os blocos). */
    this.extCategory = /* @__PURE__ */ new Map();
    /** Valor em tempo de execução de um id canônico (função, módulo ou constante). */
    this.cache = /* @__PURE__ */ new Map();
    for (const d of STDLIB) this.add(d);
    for (const [id, names] of Object.entries(EVENTS)) this.addEvent({ id, names });
    for (const ext of extensions) this.addExtension(ext);
  }
  add(def) {
    this.globals.set(def.id, def);
    for (const lang of LANGS) this.globalByWord[lang].set(def.names[lang], def.id);
    if (def.kind === "module") {
      const idx = { pt: /* @__PURE__ */ new Map(), en: /* @__PURE__ */ new Map(), es: /* @__PURE__ */ new Map() };
      for (const m of def.members) {
        this.members.set(m.id, m);
        for (const lang of LANGS) {
          idx[lang].set(m.names[lang], m.id);
          if (m.kind === "fn" && m.stringMethod) this.stringMethodByWord[lang].set(m.names[lang], m.id);
        }
      }
      this.memberByWord.set(def.id, idx);
    }
  }
  addEvent(ev) {
    this.events.set(ev.id, ev);
    for (const lang of LANGS) this.eventByWord[lang].set(ev.names[lang], ev.id);
  }
  addExtension(ext) {
    this.extensions.push(ext);
    const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const modName = cap(ext.id);
    const wrap = (f) => envolver(f.run);
    for (const f of ext.functions ?? []) {
      const id = `${ext.id}.${f.id}`;
      this.add({
        kind: "fn",
        id,
        names: f.names,
        luau: f.luau ?? `${modName}.${f.id}`,
        params: f.params,
        returns: f.returns,
        impl: wrap(f),
        yields: true,
        block: f.block,
        category: ext.id
      });
      this.extCategory.set(id, { ext });
    }
    for (const v of ext.values ?? []) {
      this.add({ kind: "const", id: `${ext.id}.${v.id}`, names: v.names, luau: v.luau ?? `${modName}.${v.id}`, value: toValue(v.value) });
    }
    for (const m of ext.modules ?? []) {
      const luauMod = m.luau ?? cap(m.id);
      const members = [];
      for (const f of m.functions ?? []) {
        members.push({
          kind: "fn",
          id: `${m.id}.${f.id}`,
          names: f.names,
          luau: f.luau ?? `${luauMod}.${f.id}`,
          params: f.params,
          returns: f.returns,
          impl: wrap(f),
          yields: true,
          block: f.block,
          category: ext.id
        });
      }
      for (const v of m.values ?? []) {
        members.push({ kind: "const", id: `${m.id}.${v.id}`, names: v.names, luau: v.luau ?? `${luauMod}.${v.id}`, value: toValue(v.value) });
      }
      this.add({ kind: "module", id: m.id, names: m.names, luau: luauMod, members });
      for (const mem of members) this.extCategory.set(mem.id, { ext });
    }
    for (const ev of ext.events ?? []) this.addEvent(ev);
    for (const pr of ext.properties ?? []) {
      this.props.set(pr.id, pr.names);
      for (const lang of LANGS) this.propByWord[lang].set(pr.names[lang], pr.id);
    }
    for (const m of ext.methods ?? []) {
      this.methods.set(m.id, m.names);
      for (const lang of LANGS) this.methodByWord[lang].set(m.names[lang], m.id);
    }
  }
  value(id, lang) {
    const key = lang + ":" + id;
    if (this.cache.has(key)) return this.cache.get(key);
    const def = this.globals.get(id) ?? this.members.get(id);
    let v;
    if (!def) v = void 0;
    else if (def.kind === "fn") v = new NativeFunction(def.id, def.impl, !!def.yields, def.names);
    else if (def.kind === "const") v = def.value;
    else {
      const t = new PTable();
      t.label = `${def.names[lang]} (${def.luau})`;
      for (const m of def.members) t.set(m.names[lang], this.value(m.id, lang));
      v = t;
    }
    this.cache.set(key, v);
    return v;
  }
  def(id) {
    return this.globals.get(id) ?? this.members.get(id);
  }
};
function envolver(run) {
  return function* (args, ctx) {
    let r;
    try {
      r = run(args, ctx);
    } catch (e) {
      if (e instanceof RawError) throw e;
      throw new RawError("PS-E021", { fn: ctx.displayName, message: String(e?.message ?? e) });
    }
    if (r && typeof r.then === "function") {
      const res = yield { t: "promise", p: r.then((v) => ({ ok: v }), (e) => ({ erro: e })) };
      if (res && "erro" in res) {
        const e = res.erro;
        if (e instanceof RawError) throw e;
        throw new RawError("PS-E021", { fn: ctx.displayName, message: String(e?.message ?? e) });
      }
      r = res?.ok;
    }
    if (r && typeof r === "object" && "__pseudoWait" in r) {
      const s = Number(r.__pseudoWait) || 0;
      yield s > 0 ? { t: "wait", s } : { t: "frame" };
      r = r.value;
    }
    if (r instanceof Multi) return r;
    return toValue(r);
  };
}
function toValue(v) {
  if (v === null || v === void 0) return void 0;
  if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") return v;
  if (v instanceof PTable || v instanceof PFunction || v instanceof NativeFunction) return v;
  if (typeof v === "object" && (v[/* @__PURE__ */ Symbol.for("pseudo.PTable")] === true || v[/* @__PURE__ */ Symbol.for("pseudo.NativeFunction")] === true)) return v;
  if (Array.isArray(v)) return PTable.fromArray(v.map(toValue));
  if (typeof v === "object") {
    const t = new PTable();
    for (const [k, val] of Object.entries(v)) t.set(k, toValue(val));
    return t;
  }
  return void 0;
}
function toJS(v) {
  if (!(v instanceof PTable)) return v;
  if (v.hash.size === 0) return v.arr.map(toJS);
  const o = {};
  for (const [k, val] of v.entries()) o[String(k)] = toJS(val);
  return o;
}

// src/resolver.ts
var Scope = class {
  constructor(parent) {
    this.parent = parent;
    this.names = /* @__PURE__ */ new Set();
  }
  has(n) {
    return this.names.has(n) || !!this.parent?.has(n);
  }
  all(out = /* @__PURE__ */ new Set()) {
    for (const n of this.names) out.add(n);
    this.parent?.all(out);
    return out;
  }
};
function resolve(chunk, reg, map, opts) {
  const lang = chunk.lang;
  const info = { userGlobals: /* @__PURE__ */ new Set(), userMethods: /* @__PURE__ */ new Set(), usedBuiltins: /* @__PURE__ */ new Set() };
  const collectBlock = (b) => b.body.forEach(collectStmt);
  const collectExpr = (e) => {
    if (!e) return;
    switch (e.kind) {
      case "Function":
        collectBlock(e.body);
        break;
      case "Table":
        for (const f of e.fields) {
          if (f.kind === "named" && f.value.kind === "Function") info.userMethods.add(f.name);
          collectExpr(f.value);
          if (f.kind === "keyed") collectExpr(f.key);
        }
        break;
      case "Call":
        collectExpr(e.fn);
        e.args.forEach(collectExpr);
        break;
      case "Method":
        collectExpr(e.obj);
        e.args.forEach(collectExpr);
        break;
      case "Binary":
        collectExpr(e.left);
        collectExpr(e.right);
        break;
      case "Unary":
        collectExpr(e.arg);
        break;
      case "Paren":
        collectExpr(e.expr);
        break;
      case "Index":
        collectExpr(e.obj);
        collectExpr(e.key);
        break;
      case "Member":
        collectExpr(e.obj);
        break;
      case "IfExpr":
        collectExpr(e.cond);
        collectExpr(e.then);
        e.elseifs.forEach((x) => {
          collectExpr(x.cond);
          collectExpr(x.value);
        });
        collectExpr(e.else);
        break;
      case "Interp":
        e.parts.forEach((p) => typeof p !== "string" && collectExpr(p));
        break;
      case "Cast":
        collectExpr(e.expr);
        break;
    }
  };
  const collectStmt = (s) => {
    switch (s.kind) {
      case "Assign":
        for (const t of s.targets) {
          if (t.kind === "Name") info.userGlobals.add(t.name);
          if (t.kind === "Member") info.userMethods.add(t.name);
        }
        s.values.forEach(collectExpr);
        break;
      case "FunctionDecl":
        if (s.target.kind === "Name" && !s.method) info.userGlobals.add(s.target.name);
        if (s.method) info.userMethods.add(s.method);
        else if (s.target.kind === "Member") info.userMethods.add(s.target.name);
        collectBlock(s.func.body);
        break;
      case "Local":
        s.values.forEach(collectExpr);
        break;
      case "LocalFunction":
        collectBlock(s.func.body);
        break;
      case "Compound":
        collectExpr(s.value);
        break;
      case "CallStat":
        collectExpr(s.call);
        break;
      case "If":
        s.clauses.forEach((c) => {
          collectExpr(c.cond);
          collectBlock(c.body);
        });
        if (s.else) collectBlock(s.else);
        break;
      case "Do":
      case "Forever":
        collectBlock(s.body);
        break;
      case "While":
      case "RepeatUntilScratch":
        collectExpr(s.cond);
        collectBlock(s.body);
        break;
      case "Repeat":
        collectBlock(s.body);
        collectExpr(s.cond);
        break;
      case "RepeatTimes":
        collectExpr(s.count);
        collectBlock(s.body);
        break;
      case "NumericFor":
        collectBlock(s.body);
        break;
      case "GenericFor":
        s.exprs.forEach(collectExpr);
        collectBlock(s.body);
        break;
      case "When":
        s.args.forEach(collectExpr);
        collectBlock(s.body);
        break;
      case "Return":
        s.values.forEach(collectExpr);
        break;
      case "WaitUntil":
        collectExpr(s.cond);
        break;
    }
  };
  collectBlock(chunk.block);
  const fail = (code, data, from, to, fix) => {
    throw new PseudoError(makeDiagnostic(
      code,
      data,
      { range: map.range(from, to), from, to },
      opts,
      fix ? [{ label: fix, edits: [{ from, to, text: fix }] }] : []
    ));
  };
  const block = (b, scope) => {
    const inner = new Scope(scope);
    for (const s of b.body) stmt(s, inner);
  };
  const funcBody = (f, scope, self = false) => {
    const fs = new Scope(scope);
    if (self) fs.names.add("self");
    for (const p of f.params) fs.names.add(p.name);
    block(f.body, fs);
  };
  const readName = (e, scope) => {
    if (scope.has(e.name) || info.userGlobals.has(e.name)) return;
    if (e.name === "self") return;
    const id = reg.globalByWord[lang].get(e.name);
    if (id) {
      e.builtin = id;
      info.usedBuiltins.add(id);
      return;
    }
    const candidates = /* @__PURE__ */ new Set([...scope.all(), ...info.userGlobals, ...reg.globalByWord[lang].keys()]);
    const suggestion = closest(e.name, candidates);
    fail("PS-E002", { name: e.name, suggestion }, e.from, e.to, suggestion ?? void 0);
  };
  const expr = (e, scope) => {
    if (!e) return;
    switch (e.kind) {
      case "Name":
        readName(e, scope);
        break;
      case "Member": {
        expr(e.obj, scope);
        if (e.obj.kind === "Name" && e.obj.builtin) {
          const idx = reg.memberByWord.get(e.obj.builtin);
          if (idx) {
            const id = idx[lang].get(e.name);
            if (id) {
              e.builtin = id;
              info.usedBuiltins.add(id);
            } else {
              const suggestion = closest(e.name, idx[lang].keys());
              fail(
                "PS-E002",
                { name: `${e.obj.name}.${e.name}`, suggestion: suggestion ? `${e.obj.name}.${suggestion}` : null },
                e.nameFrom,
                e.to,
                suggestion ?? void 0
              );
            }
          }
        }
        break;
      }
      case "Index":
        expr(e.obj, scope);
        expr(e.key, scope);
        break;
      case "Call":
        expr(e.fn, scope);
        e.args.forEach((a) => expr(a, scope));
        break;
      case "Method":
        expr(e.obj, scope);
        e.args.forEach((a) => expr(a, scope));
        {
          const sid = reg.stringMethodByWord[lang].get(e.name);
          if (sid) info.usedBuiltins.add(sid);
        }
        break;
      case "Function":
        funcBody(e, scope);
        break;
      case "Table":
        for (const f of e.fields) {
          if (f.kind === "keyed") expr(f.key, scope);
          expr(f.value, scope);
        }
        break;
      case "Binary":
        expr(e.left, scope);
        expr(e.right, scope);
        break;
      case "Unary":
        expr(e.arg, scope);
        break;
      case "Paren":
        expr(e.expr, scope);
        break;
      case "Cast":
        expr(e.expr, scope);
        break;
      case "IfExpr":
        expr(e.cond, scope);
        expr(e.then, scope);
        e.elseifs.forEach((x) => {
          expr(x.cond, scope);
          expr(x.value, scope);
        });
        expr(e.else, scope);
        break;
      case "Interp":
        e.parts.forEach((p) => typeof p !== "string" && expr(p, scope));
        break;
    }
  };
  const target = (t, scope) => {
    if (t.kind === "Name") return;
    expr(t, scope);
  };
  const stmt = (s, scope) => {
    switch (s.kind) {
      case "Local":
        s.values.forEach((v) => expr(v, scope));
        for (const n of s.names) scope.names.add(n.name);
        break;
      case "LocalFunction":
        scope.names.add(s.name);
        funcBody(s.func, scope);
        break;
      case "FunctionDecl":
        if (s.target.kind !== "Name") expr(s.target.obj, scope);
        funcBody(s.func, scope, !!s.method);
        break;
      case "Assign":
        s.values.forEach((v) => expr(v, scope));
        s.targets.forEach((t) => target(t, scope));
        break;
      case "Compound":
        expr(s.target, scope);
        expr(s.value, scope);
        break;
      case "CallStat":
        expr(s.call, scope);
        break;
      case "Do":
      case "Forever":
        block(s.body, scope);
        break;
      case "While":
      case "RepeatUntilScratch":
        expr(s.cond, scope);
        block(s.body, scope);
        break;
      case "Repeat": {
        const inner = new Scope(scope);
        for (const x of s.body.body) stmt(x, inner);
        expr(s.cond, inner);
        break;
      }
      case "If":
        for (const c of s.clauses) {
          expr(c.cond, scope);
          block(c.body, scope);
        }
        if (s.else) block(s.else, scope);
        break;
      case "NumericFor": {
        expr(s.start, scope);
        expr(s.end, scope);
        expr(s.step, scope);
        const fs = new Scope(scope);
        fs.names.add(s.var.name);
        block(s.body, fs);
        break;
      }
      case "GenericFor": {
        s.exprs.forEach((x) => expr(x, scope));
        const fs = new Scope(scope);
        s.vars.forEach((v) => fs.names.add(v.name));
        block(s.body, fs);
        break;
      }
      case "RepeatTimes":
        expr(s.count, scope);
        block(s.body, scope);
        break;
      case "WaitUntil":
        expr(s.cond, scope);
        break;
      case "When":
        s.args.forEach((a) => expr(a, scope));
        block(s.body, scope);
        break;
      case "Return":
        s.values.forEach((v) => expr(v, scope));
        break;
    }
  };
  block(chunk.block, new Scope());
  return info;
}

// src/interpreter.ts
var LIMITS = {
  aula: { loop: 1e5, depth: 100, items: 1e4, string: 1e5, clones: 100 },
  padrao: { loop: 1e6, depth: 200, items: 1e5, string: 1e6, clones: 300 },
  livre: { loop: Infinity, depth: 1e3, items: 1e6, string: 1e7, clones: 1e3 }
};
var LIMIT_ALIASES = { class: "aula", clase: "aula", default: "padrao", normal: "padrao", free: "livre", libre: "livre" };
var MODE_ORDER = ["aula", "padrao", "livre"];
var Env = class {
  constructor(parent) {
    this.parent = parent;
    this.vars = /* @__PURE__ */ new Map();
  }
  lookup(name) {
    let e = this;
    while (e) {
      const r = e.vars.get(name);
      if (r) return r;
      e = e.parent;
    }
    return void 0;
  }
  getVarargs() {
    let e = this;
    while (e) {
      if (e.varargs) return e.varargs;
      e = e.parent;
    }
    return [];
  }
  define(name, v) {
    this.vars.set(name, { v });
  }
};
var BREAK = { s: "break" };
var CONTINUE = { s: "continue" };
var SLICE = { t: "slice" };
var StopThread = class {
};
var _Thread = class _Thread {
  constructor(gen, handler, main = false) {
    this.gen = gen;
    this.handler = handler;
    this.main = main;
    this.id = _Thread.nextId++;
    this.done = false;
    this.wakeAt = 0;
    this.frameStamp = -1;
    this.waitingPromise = false;
    this.loop = 0;
    this.depth = 0;
  }
};
_Thread.nextId = 1;
var Thread = _Thread;
var VM = class {
  constructor(opts = {}) {
    this.src = "";
    this.diagnostics = [];
    this.globals = /* @__PURE__ */ new Map();
    this.threads = [];
    this.handlers = [];
    this.time = 0;
    this.frame = 0;
    this.steps = 0;
    this.timerStart = 0;
    this.startFired = false;
    this.rr = 0;
    this.clones = 0;
    this.pure = /* @__PURE__ */ new WeakMap();
    this.registry = new Registry(opts.extensions ?? []);
    this.lang = opts.lang ?? "pt";
    this.tone = opts.tone ?? "zoeira";
    this.host = opts.host ?? {};
    this.stepsPerFrame = opts.stepsPerFrame ?? 2e4;
    this.stopOnError = opts.stopOnError ?? true;
    const max = normalizeMode(opts.maxLimits ?? "livre");
    let mode = normalizeMode(opts.limits ?? "padrao");
    if (MODE_ORDER.indexOf(mode) > MODE_ORDER.indexOf(max)) mode = max;
    this.limitMode = mode;
    this.limits = LIMITS[mode];
    this.keyNames = KEY_BY_WORD[this.lang];
  }
  get opts() {
    return { lang: this.lang, tone: this.tone };
  }
  /** Lê e confere o código. Devolve os erros encontrados (vazio = tudo certo). */
  load(code) {
    this.reset();
    this.src = code;
    this.diagnostics = [];
    this.chunk = void 0;
    try {
      const r = parse(code, { lang: this.lang, tone: this.tone, extraEvents: this.registry.eventByWord[this.langOf(code)] });
      this.lang = r.lang;
      this.keyNames = KEY_BY_WORD[this.lang];
      this.map = r.map;
      resolve(r.chunk, this.registry, r.map, this.opts);
      this.chunk = r.chunk;
    } catch (e) {
      if (e instanceof PseudoError) this.diagnostics.push(e.diagnostic);
      else throw e;
    }
    return this.diagnostics;
  }
  langOf(code) {
    const m = /^\s*--!\s*(idioma|language|lenguaje|lingua)\s+(pt|en|es)\b/im.exec(code.slice(0, 400));
    return m ? m[2] : this.lang;
  }
  /** Começa a executar (como clicar na bandeira verde). */
  start() {
    if (!this.chunk) return;
    this.reset();
    const env = new Env();
    const main = new Thread(this.execBlock(this.chunk.block, env, true), void 0, true);
    this.mainThread = main;
    this.threads.push(main);
  }
  /** Para tudo. */
  stop() {
    for (const t of this.threads) t.done = true;
    this.threads = [];
  }
  reset() {
    this.stop();
    this.handlers = [];
    this.globals = /* @__PURE__ */ new Map();
    this.time = 0;
    this.frame = 0;
    this.timerStart = 0;
    this.startFired = false;
    this.mainThread = void 0;
    this.clones = 0;
    this.rr = 0;
  }
  /** O programa principal (fora dos eventos) já terminou? */
  get mainDone() {
    return !!this.mainThread?.done;
  }
  /** Algum roteiro ainda está rodando ou esperando? */
  get running() {
    return this.threads.some((t) => !t.done);
  }
  /** Avança um quadro. Chame no loop do jogo com o tempo do quadro em segundos. */
  step(dt = 1 / 60) {
    ACTIVE.maxItems = this.limits.items;
    ACTIVE.maxString = this.limits.string;
    this.frame++;
    this.time += dt;
    this.steps = 0;
    this.checkThresholdEvents();
    const list = this.threads;
    const n = list.length;
    for (let k = 0; k < n && this.threads === list; k++) {
      const th = list[(this.rr + k) % n];
      if (th.done || !this.ready(th)) continue;
      this.resume(th);
      if (this.steps >= this.stepsPerFrame) {
        this.rr = (this.rr + k + 1) % Math.max(1, n);
        break;
      }
    }
    const before = this.threads.length;
    this.threads = this.threads.filter((t) => !t.done);
    if (before > 0 && this.threads.length === 0) this.host.finish?.();
  }
  /** Roda até terminar (útil em testes e no terminal). Tempo simulado. */
  runToEnd(maxSeconds = 30, dt = 1 / 60) {
    let guard = Math.ceil(maxSeconds / dt);
    while (this.running && guard-- > 0) this.step(dt);
  }
  /**
   * Chama uma função global do aluno (ex.: "desenhar", "update") num roteiro novo.
   * Devolve o roteiro, ou undefined se a função não existe. Usado para o modelo
   * carregar / atualizar / desenhar (estilo LÖVE e Pygame Zero).
   */
  callGlobal(name, ...args) {
    const fn2 = this.globals.get(name);
    if (!(fn2 instanceof PFunction)) return void 0;
    const values = args.map(toValue);
    const self = this;
    const th = new Thread((function* () {
      yield* self.callValue(fn2, values, fn2.name);
    })());
    this.threads.push(th);
    return th;
  }
  /** O aluno criou uma função global com algum destes nomes? */
  hasGlobalFunction(...names) {
    for (const n of names) if (this.globals.get(n) instanceof PFunction) return n;
    return void 0;
  }
  /** Dispara um evento do jogo (tecla, clique, mensagem ou evento de extensão). */
  emit(event, ...payload) {
    const started = [];
    const values = payload.map(toValue);
    for (const h of this.handlers) {
      if (h.event !== event) continue;
      if (!this.matches(h, values)) continue;
      if (h.running && !h.running.done) {
        if (event !== "message") continue;
        h.running.done = true;
      }
      started.push(this.spawn(h, values));
    }
    return started;
  }
  matches(h, payload) {
    if (h.args.length === 0) return true;
    const want = h.args[0];
    const got = payload[0];
    if (h.event === "key") {
      const w = typeof want === "string" ? this.keyNames.get(want.toLowerCase()) ?? want.toLowerCase() : want;
      return w === "any" || w === got;
    }
    return want === got || typeof want === "string" && typeof got === "string" && want.toLowerCase() === got.toLowerCase();
  }
  spawn(h, payload = [], cloneId) {
    const env = new Env(h.env);
    env.varargs = payload;
    const th = new Thread(this.runHandler(h, env), h);
    th.cloneId = cloneId;
    h.running = th;
    this.threads.push(th);
    return th;
  }
  *runHandler(h, env) {
    yield* this.execBlock(h.node.body, env);
  }
  checkThresholdEvents() {
    for (const h of this.handlers) {
      if (h.event !== "timer_above" && h.event !== "loudness_above") continue;
      const limit = typeof h.args[0] === "number" ? h.args[0] : 0;
      const value = h.event === "timer_above" ? this.timer() : this.host.loudness?.() ?? 0;
      const above = value > limit;
      if (above && !h.above && !(h.running && !h.running.done)) this.spawn(h);
      h.above = above;
    }
  }
  ready(th) {
    if (th.waitingPromise) return false;
    if (th.joinOn) {
      if (th.joinOn.every((t) => t.done)) {
        th.joinOn = void 0;
        return true;
      }
      return false;
    }
    if (th.frameStamp >= 0) return this.frame > th.frameStamp;
    return this.time >= th.wakeAt;
  }
  resume(th) {
    this.current = th;
    let value = th.resumeValue;
    th.resumeValue = void 0;
    th.frameStamp = -1;
    try {
      while (true) {
        const r = th.gen.next(value);
        value = void 0;
        if (r.done) {
          th.done = true;
          break;
        }
        const y = r.value;
        if (y === SLICE) return;
        th.loop = 0;
        if (y.t === "wait") {
          th.wakeAt = this.time + y.s;
          break;
        }
        if (y.t === "frame") {
          th.frameStamp = this.frame;
          break;
        }
        if (y.t === "join") {
          th.joinOn = y.threads;
          break;
        }
        if (y.t === "ask" || y.t === "promise") {
          const p = y.t === "ask" ? this.host.ask ? this.host.ask(y.prompt) : "" : y.p;
          if (p && typeof p.then === "function") {
            th.waitingPromise = true;
            p.then(
              (v) => {
                th.waitingPromise = false;
                th.resumeValue = v;
              },
              (err) => {
                th.waitingPromise = false;
                th.done = true;
                this.report(new RawError("PS-E015", { message: String(err) }), void 0);
              }
            );
            break;
          }
          value = p;
          continue;
        }
      }
    } catch (e) {
      th.done = true;
      if (e instanceof StopThread) {
      } else if (e instanceof PseudoError) this.fail(e.diagnostic);
      else if (e instanceof RawError) this.report(e, void 0);
      else throw e;
    } finally {
      this.current = void 0;
    }
    if (th.main && !this.startFired) {
      this.startFired = true;
      this.emit("start");
    }
  }
  fail(d) {
    this.diagnostics.push(d);
    this.host.error?.(d);
    if (this.stopOnError) this.stop();
  }
  report(e, node) {
    const from = node?.from ?? 0, to = node?.to ?? 0;
    this.fail(makeDiagnostic(e.code, e.data, { range: this.map.range(from, to), from, to }, this.opts));
  }
  // ------------------------------------------------------------------
  // Serviços usados pela biblioteca padrão
  // ------------------------------------------------------------------
  print(text) {
    if (this.host.print) this.host.print(text);
    else console.log(text);
  }
  now() {
    return this.time;
  }
  timer() {
    return this.time - this.timerStart;
  }
  resetTimer() {
    this.timerStart = this.time;
  }
  stopAll() {
    this.stop();
    throw new StopThread();
  }
  stopScript() {
    throw new StopThread();
  }
  broadcast(name) {
    return this.emit("message", name);
  }
  *createClone(target) {
    if (!this.host.clone) throw new RawError("PS-E015", { message: this.lang === "pt" ? "Este app n\xE3o tem atores para clonar." : this.lang === "es" ? "Esta app no tiene actores para clonar." : "This app has no sprites to clone." });
    if (this.clones >= this.limits.clones) throw new RawError("PS-E014", { limit: this.limits.clones, what: "clones" });
    let id = this.host.clone(target === void 0 ? this.current?.cloneId : target);
    if (id && typeof id.then === "function") id = yield { t: "promise", p: id };
    if (id === void 0) return void 0;
    this.clones++;
    for (const h of this.handlers) if (h.event === "clone") this.spawn(h, [], id);
    return toValue(id);
  }
  deleteClone() {
    const id = this.current?.cloneId;
    if (id === void 0) return;
    this.host.deleteClone?.(id);
    this.clones--;
    for (const t of this.threads) if (t.cloneId === id) t.done = true;
    throw new StopThread();
  }
  // ------------------------------------------------------------------
  // Erros
  // ------------------------------------------------------------------
  err(node, code, data) {
    return new PseudoError(makeDiagnostic(code, data, { range: this.map.range(node.from, node.to), from: node.from, to: node.to }, this.opts));
  }
  text(node) {
    const s = this.src.slice(node.from, node.to).replace(/\s+/g, " ");
    return s.length > 40 ? s.slice(0, 37) + "..." : s;
  }
  // ------------------------------------------------------------------
  // Comandos
  // ------------------------------------------------------------------
  *execBlock(b, parent, reuse = false) {
    const env = reuse ? parent : new Env(parent);
    for (const s of b.body) {
      const sig = yield* this.exec(s, env);
      if (sig) return sig;
    }
    return void 0;
  }
  tick() {
    return ++this.steps >= this.stepsPerFrame;
  }
  loopTick(node) {
    const th = this.current;
    if (++th.loop > this.limits.loop) throw this.err({ from: node.from, to: node.from + 1 }, "PS-E005", { count: this.limits.loop.toLocaleString("pt-BR") });
  }
  *exec(s, env) {
    if (this.tick()) yield SLICE;
    switch (s.kind) {
      case "Local": {
        const vals = yield* this.evalList(s.values, env);
        s.names.forEach((n, i) => {
          const v = vals[i];
          if (n.type) this.checkAnnotation(v, n.type, n.name, n);
          env.define(n.name, v);
        });
        return;
      }
      case "LocalFunction": {
        const ref = { v: void 0 };
        env.vars.set(s.name, ref);
        ref.v = new PFunction(s.func, env, s.name);
        return;
      }
      case "FunctionDecl": {
        if (s.method) {
          const obj = yield* this.eval(s.target, env);
          if (!(obj instanceof PTable)) throw this.err(s.target, "PS-E003", { expr: this.text(s.target), key: s.method, type: typeOf(obj) });
          obj.set(s.method, new PFunction(s.func, env, s.func.name ?? s.method));
          return;
        }
        yield* this.assign(s.target, new PFunction(s.func, env, s.func.name ?? "?"), env);
        return;
      }
      case "Assign": {
        const vals = yield* this.evalList(s.values, env);
        for (let i = 0; i < s.targets.length; i++) yield* this.assign(s.targets[i], vals[i], env);
        return;
      }
      case "Compound": {
        const op = s.op.slice(0, -1);
        const t = s.target;
        if (t.kind === "Name") {
          const cur = yield* this.eval(t, env);
          const rhs = yield* this.eval(s.value, env);
          yield* this.assign(t, this.binop(op, cur, rhs, s), env);
        } else {
          const obj = yield* this.eval(t.obj, env);
          const key = t.kind === "Member" ? t.name : yield* this.eval(t.key, env);
          if (!(obj instanceof PTable)) throw this.err(t.obj, "PS-E003", { expr: this.text(t.obj), key: tostr(key), type: typeOf(obj) });
          const rhs = yield* this.eval(s.value, env);
          obj.set(key, this.binop(op, obj.get(key), rhs, s));
        }
        return;
      }
      case "CallStat":
        yield* this.evalMulti(s.call, env);
        return;
      case "Do":
        return yield* this.execBlock(s.body, env);
      case "While":
        while (truthy(yield* this.eval(s.cond, env))) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "Repeat":
        while (true) {
          this.loopTick(s);
          const inner = new Env(env);
          let sig;
          for (const st of s.body.body) {
            sig = yield* this.exec(st, inner);
            if (sig) break;
          }
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
          if (truthy(yield* this.eval(s.cond, inner))) break;
        }
        return;
      case "If":
        for (const c of s.clauses) {
          if (truthy(yield* this.eval(c.cond, env))) return yield* this.execBlock(c.body, env);
        }
        if (s.else) return yield* this.execBlock(s.else, env);
        return;
      case "NumericFor": {
        const a = yield* this.eval(s.start, env);
        const b = yield* this.eval(s.end, env);
        const c = s.step ? yield* this.eval(s.step, env) : 1;
        if (typeof a !== "number" || typeof b !== "number" || typeof c !== "number") throw this.err(s, "PS-E013", { zero: false });
        if (c === 0) throw this.err(s.step, "PS-E013", { zero: true });
        for (let i = a; c > 0 ? i <= b : i >= b; i += c) {
          this.loopTick(s);
          const inner = new Env(env);
          inner.define(s.var.name, i);
          const sig = yield* this.execBlock(s.body, inner, true);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      }
      case "GenericFor":
        return yield* this.execGenericFor(s, env);
      case "Return": {
        const values = yield* this.evalList(s.values, env);
        return { s: "return", values };
      }
      case "Break":
        return BREAK;
      case "Continue":
        return CONTINUE;
      case "RepeatTimes": {
        const n = yield* this.eval(s.count, env);
        if (typeof n !== "number") throw this.err(s.count, "PS-E013", { zero: false });
        for (let i = 1; i <= n; i++) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      }
      case "Forever":
        while (true) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "RepeatUntilScratch":
        while (!truthy(yield* this.eval(s.cond, env))) {
          this.loopTick(s);
          const sig = yield* this.execBlock(s.body, env);
          if (sig === BREAK) break;
          if (sig && sig !== CONTINUE) return sig;
        }
        return;
      case "WaitUntil":
        while (!truthy(yield* this.eval(s.cond, env))) {
          yield { t: "frame" };
        }
        return;
      case "When": {
        const args = [];
        for (const a of s.args) args.push(yield* this.eval(a, env));
        this.handlers.push({ event: s.event, args, node: s, env });
        return;
      }
      case "TypeAlias":
        return;
    }
  }
  *execGenericFor(s, env) {
    const vals = yield* this.evalList(s.exprs, env);
    const first = vals[0];
    const run = function* (k, v) {
      this.loopTick(s);
      const inner = new Env(env);
      inner.define(s.vars[0].name, k);
      if (s.vars[1]) inner.define(s.vars[1].name, v);
      return yield* this.execBlock(s.body, inner, true);
    };
    if (first instanceof PTable) {
      const snapshot = [...first.entries()];
      for (const [k, v] of snapshot) {
        const sig = yield* run.call(this, k, v);
        if (sig === BREAK) break;
        if (sig && sig !== CONTINUE) return sig;
      }
      return;
    }
    if (!(first instanceof PFunction) && !(first instanceof NativeFunction)) {
      throw this.err(s.exprs[0], "PS-E012", { expr: this.text(s.exprs[0]), type: typeOf(first) });
    }
    let control = vals[2];
    while (true) {
      const r = yield* this.callValue(first, [vals[1], control], void 0, s.exprs[0]);
      if (r[0] === void 0) break;
      control = r[0];
      this.loopTick(s);
      const inner = new Env(env);
      s.vars.forEach((p, i) => inner.define(p.name, r[i]));
      const sig = yield* this.execBlock(s.body, inner, true);
      if (sig === BREAK) break;
      if (sig && sig !== CONTINUE) return sig;
    }
    return;
  }
  *assign(t, v, env) {
    if (t.kind === "Name") {
      const ref = env.lookup(t.name);
      if (ref) ref.v = v;
      else this.globals.set(t.name, v);
      return;
    }
    if (t.kind === "Member" || t.kind === "Index") {
      const obj = yield* this.eval(t.obj, env);
      const key = t.kind === "Member" ? t.name : yield* this.eval(t.key, env);
      if (!(obj instanceof PTable)) throw this.err(t.obj, "PS-E003", { expr: this.text(t.obj), key: tostr(key), type: typeOf(obj) });
      try {
        obj.set(key, v);
      } catch (e) {
        if (e instanceof RawError) throw this.err(t, e.code, e.data);
        throw e;
      }
      return;
    }
    throw this.err(t, "PS-E016", {});
  }
  // ------------------------------------------------------------------
  // Expressões
  // ------------------------------------------------------------------
  isPure(e) {
    let p = this.pure.get(e);
    if (p !== void 0) return p;
    switch (e.kind) {
      case "Call":
      case "Method":
        p = false;
        break;
      case "Binary":
        p = this.isPure(e.left) && this.isPure(e.right);
        break;
      case "Unary":
        p = this.isPure(e.arg);
        break;
      case "Paren":
      case "Cast":
        p = this.isPure(e.expr);
        break;
      case "Index":
        p = this.isPure(e.obj) && this.isPure(e.key);
        break;
      case "Member":
        p = this.isPure(e.obj);
        break;
      case "Table":
        p = e.fields.every((f) => this.isPure(f.value) && (f.kind !== "keyed" || this.isPure(f.key)));
        break;
      case "Interp":
        p = e.parts.every((x) => typeof x === "string" || this.isPure(x));
        break;
      case "IfExpr":
        p = this.isPure(e.cond) && this.isPure(e.then) && this.isPure(e.else) && e.elseifs.every((x) => this.isPure(x.cond) && this.isPure(x.value));
        break;
      default:
        p = true;
    }
    this.pure.set(e, p);
    return p;
  }
  /** Avalia uma expressão (um valor). */
  *eval(e, env) {
    if (this.isPure(e)) return this.ev(e, env);
    switch (e.kind) {
      case "Call":
      case "Method":
        return (yield* this.evalMulti(e, env))[0];
      case "Paren":
      case "Cast":
        return yield* this.eval(e.expr, env);
      case "Binary": {
        const a = yield* this.eval(e.left, env);
        if (e.op === "and") return truthy(a) ? yield* this.eval(e.right, env) : a;
        if (e.op === "or") return truthy(a) ? a : yield* this.eval(e.right, env);
        const b = yield* this.eval(e.right, env);
        return this.binop(e.op, a, b, e);
      }
      case "Unary":
        return this.unop(e.op, yield* this.eval(e.arg, env), e);
      case "Index": {
        const obj = yield* this.eval(e.obj, env);
        return this.index(obj, yield* this.eval(e.key, env), e);
      }
      case "Member":
        return this.member(e, yield* this.eval(e.obj, env));
      case "Table": {
        const t = new PTable();
        for (let i = 0; i < e.fields.length; i++) {
          const f = e.fields[i];
          if (f.kind === "item") {
            if (i === e.fields.length - 1 && (f.value.kind === "Call" || f.value.kind === "Method" || f.value.kind === "Vararg")) {
              for (const v of yield* this.evalMulti(f.value, env)) t.set(t.length + 1, v);
            } else t.set(t.length + 1, yield* this.eval(f.value, env));
          } else if (f.kind === "named") t.set(f.name, yield* this.eval(f.value, env));
          else t.set(yield* this.eval(f.key, env), yield* this.eval(f.value, env));
        }
        return t;
      }
      case "Interp": {
        let out = "";
        for (const p of e.parts) out += typeof p === "string" ? p : tostr(yield* this.eval(p, env));
        return this.checkStr(out, e);
      }
      case "IfExpr": {
        if (truthy(yield* this.eval(e.cond, env))) return yield* this.eval(e.then, env);
        for (const x of e.elseifs) if (truthy(yield* this.eval(x.cond, env))) return yield* this.eval(x.value, env);
        return yield* this.eval(e.else, env);
      }
    }
    return this.ev(e, env);
  }
  /** Avaliação direta (sem chamadas de função: não precisa pausar). */
  ev(e, env) {
    switch (e.kind) {
      case "Nil":
        return void 0;
      case "Bool":
        return e.value;
      case "Number":
        return e.value;
      case "String":
        return e.value;
      case "Vararg":
        return env.getVarargs()[0];
      case "Name": {
        if (e.builtin) return this.registry.value(e.builtin, this.lang);
        const ref = env.lookup(e.name);
        if (ref) return ref.v;
        return this.globals.get(e.name);
      }
      case "Member":
        return this.member(e, this.ev(e.obj, env));
      case "Index":
        return this.index(this.ev(e.obj, env), this.ev(e.key, env), e);
      case "Paren":
      case "Cast":
        return this.ev(e.expr, env);
      case "Binary": {
        const a = this.ev(e.left, env);
        if (e.op === "and") return truthy(a) ? this.ev(e.right, env) : a;
        if (e.op === "or") return truthy(a) ? a : this.ev(e.right, env);
        return this.binop(e.op, a, this.ev(e.right, env), e);
      }
      case "Unary":
        return this.unop(e.op, this.ev(e.arg, env), e);
      case "Function":
        return new PFunction(e, env, e.name ?? "?");
      case "Table": {
        const t = new PTable();
        try {
          for (let i = 0; i < e.fields.length; i++) {
            const f = e.fields[i];
            if (f.kind === "item") {
              if (i === e.fields.length - 1 && f.value.kind === "Vararg") for (const v of env.getVarargs()) t.set(t.length + 1, v);
              else t.set(t.length + 1, this.ev(f.value, env));
            } else if (f.kind === "named") t.set(f.name, this.ev(f.value, env));
            else t.set(this.ev(f.key, env), this.ev(f.value, env));
          }
        } catch (err) {
          if (err instanceof RawError) throw this.err(e, err.code, err.data);
          throw err;
        }
        return t;
      }
      case "Interp": {
        let out = "";
        for (const p of e.parts) out += typeof p === "string" ? p : tostr(this.ev(p, env));
        return this.checkStr(out, e);
      }
      case "IfExpr": {
        if (truthy(this.ev(e.cond, env))) return this.ev(e.then, env);
        for (const x of e.elseifs) if (truthy(this.ev(x.cond, env))) return this.ev(x.value, env);
        return this.ev(e.else, env);
      }
    }
    throw new Error("express\xE3o inesperada: " + e.kind);
  }
  member(e, obj) {
    if (e.builtin) return this.registry.value(e.builtin, this.lang);
    return this.index(obj, e.name, e, e.obj);
  }
  index(obj, key, node, objNode) {
    if (obj instanceof PTable) return obj.get(key);
    if (typeof obj === "string" && typeof key === "string") {
      const id = this.registry.stringMethodByWord[this.lang].get(key);
      if (id) return this.registry.value(id, this.lang);
    }
    const on = objNode ?? node.obj ?? node;
    throw this.err(node, "PS-E003", { expr: this.text(on), key: tostr(key), type: typeOf(obj) });
  }
  checkStr(s, node) {
    if (s.length > this.limits.string) throw this.err(node, "PS-E014", { limit: this.limits.string, what: "caracteres" });
    return s;
  }
  binop(op, a, b, node) {
    switch (op) {
      case "==":
        return a === b;
      case "~=":
        return a !== b;
      case "..": {
        if ((typeof a === "string" || typeof a === "number") && (typeof b === "string" || typeof b === "number")) {
          return this.checkStr((typeof a === "number" ? fmtNumber(a) : a) + (typeof b === "number" ? fmtNumber(b) : b), node);
        }
        throw this.err(node, "PS-E004", { kind: "concat", op, a: typeOf(a), b: typeOf(b) });
      }
      case "<":
      case ">":
      case "<=":
      case ">=": {
        if (typeof a === "number" && typeof b === "number" || typeof a === "string" && typeof b === "string") {
          switch (op) {
            case "<":
              return a < b;
            case ">":
              return a > b;
            case "<=":
              return a <= b;
            default:
              return a >= b;
          }
        }
        throw this.err(node, "PS-E004", { kind: "compare", op, a: typeOf(a), b: typeOf(b) });
      }
    }
    if (typeof a === "number" && typeof b === "number") {
      switch (op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "//":
          return Math.floor(a / b);
        case "%":
          return b === 0 ? NaN : a - Math.floor(a / b) * b;
        case "^":
          return Math.pow(a, b);
      }
    }
    const names = { "+": "add", "-": "sub", "*": "mul", "/": "div", "//": "idiv", "%": "mod", "^": "pow" };
    throw this.err(node, "PS-E004", { kind: "arith", op, opName: names[op] ?? op, a: typeOf(a), b: typeOf(b) });
  }
  unop(op, v, node) {
    if (op === "not") return !truthy(v);
    if (op === "-") {
      if (typeof v === "number") return -v;
      throw this.err(node, "PS-E004", { kind: "unary", a: typeOf(v) });
    }
    if (typeof v === "string") return utf8Len(v);
    if (v instanceof PTable) return v.length;
    throw this.err(node, "PS-E004", { kind: "len", a: typeOf(v) });
  }
  /** Avalia uma lista de expressões; a última pode trazer vários valores. */
  *evalList(exprs, env) {
    const out = [];
    for (let i = 0; i < exprs.length; i++) {
      const e = exprs[i];
      if (i === exprs.length - 1 && (e.kind === "Call" || e.kind === "Method" || e.kind === "Vararg")) out.push(...yield* this.evalMulti(e, env));
      else out.push(yield* this.eval(e, env));
    }
    return out;
  }
  *evalMulti(e, env) {
    if (e.kind === "Vararg") return env.getVarargs().slice();
    if (e.kind === "Call") {
      const fn2 = yield* this.eval(e.fn, env);
      const args = yield* this.evalList(e.args, env);
      return yield* this.callValue(fn2, args, this.text(e.fn), e);
    }
    if (e.kind === "Method") {
      const obj = yield* this.eval(e.obj, env);
      const args = yield* this.evalList(e.args, env);
      let fn2;
      if (typeof obj === "string") {
        const id = this.registry.stringMethodByWord[this.lang].get(e.name);
        fn2 = id ? this.registry.value(id, this.lang) : void 0;
      } else if (obj instanceof PTable) fn2 = obj.get(e.name);
      else throw this.err(e.obj, "PS-E003", { expr: this.text(e.obj), key: e.name, type: typeOf(obj) });
      return yield* this.callValue(fn2, [obj, ...args], `${this.text(e.obj)}:${e.name}`, e);
    }
    return [yield* this.eval(e, env)];
  }
  /** Chama uma função PSEUDO ou pronta. Devolve todos os valores de retorno. */
  *callValue(fn2, args, display, node) {
    const at = node ?? { from: 0, to: 0 };
    if (fn2 instanceof PFunction) {
      const th = this.current;
      if (++th.depth > this.limits.depth) {
        th.depth = 0;
        throw this.err(at, "PS-E006", { fn: fn2.name, depth: this.limits.depth });
      }
      try {
        const env = new Env(fn2.scope);
        const f = fn2.node;
        const off = f.name && f.name.includes(":") ? 1 : 0;
        if (off) env.define("self", args[0]);
        f.params.forEach((p, i) => {
          const v = args[i + off];
          if (p.type) this.checkAnnotation(v, p.type, p.name, p);
          env.define(p.name, v);
        });
        if (f.vararg) env.varargs = args.slice(f.params.length + off);
        const sig = yield* this.execBlock(f.body, env, true);
        if (sig && sig.s === "return") return sig.values;
        return [];
      } finally {
        th.depth--;
      }
    }
    if (fn2 instanceof NativeFunction) {
      const ctx = { lang: this.lang, displayName: display ?? fn2.names[this.lang], vm: this, node };
      try {
        let r;
        if (fn2.yields) r = yield* fn2.impl(args, ctx);
        else r = fn2.impl(args, ctx);
        if (r instanceof Multi) return r.values;
        return [r];
      } catch (e) {
        if (e instanceof RawError) throw this.err(at, e.code, e.data);
        throw e;
      }
    }
    const suggestion = null;
    throw this.err(at, "PS-E012", { expr: display ?? "?", type: typeOf(fn2), suggestion });
  }
  // ------------------------------------------------------------------
  // Tipos (checagem simples em tempo de execução)
  // ------------------------------------------------------------------
  checkAnnotation(v, t, name, node) {
    if (this.matchesType(v, t)) return;
    throw this.err(node, "PS-E004", { kind: "annotation", name, expected: this.typeLabel(t), got: typeOf(v) });
  }
  typeLabel(t) {
    if (t.kind === "TName") return t.name;
    if (t.kind === "TOptional") return this.typeLabel(t.inner) + "?";
    if (t.kind === "TArray" || t.kind === "TTable") return "table";
    if (t.kind === "TFunction") return "function";
    return "?";
  }
  matchesType(v, t) {
    switch (t.kind) {
      case "TName":
        if (!t.builtin) return true;
        if (t.name === "any") return true;
        if (t.name === "nil") return v === void 0;
        return typeOf(v) === t.name;
      case "TOptional":
        return v === void 0 || this.matchesType(v, t.inner);
      case "TArray":
      case "TTable":
        return v instanceof PTable;
      case "TFunction":
        return v instanceof PFunction || v instanceof NativeFunction;
      case "TUnion":
        return t.types.some((x) => this.matchesType(v, x));
      case "TString":
        return v === t.value;
      case "TParen":
        return this.matchesType(v, t.inner);
    }
  }
};
function normalizeMode(m) {
  if (m === "aula" || m === "padrao" || m === "livre") return m;
  return LIMIT_ALIASES[m] ?? "padrao";
}

// src/highlight.ts
var OPERATORS = /* @__PURE__ */ new Set(["+", "-", "*", "/", "//", "%", "^", "#", "==", "~=", "<", ">", "<=", ">=", "=", "..", "+=", "-=", "*=", "/=", "//=", "%=", "^=", "..=", "->", "::", "?", "|", "&"]);
var LITERALS = /* @__PURE__ */ new Set(["true", "false", "nil"]);
var OPERATOR_WORDS = /* @__PURE__ */ new Set(["and", "or", "not"]);
var regCache = /* @__PURE__ */ new Map();
function registryFor(extensions) {
  if (extensions && extensions.length) return new Registry(extensions);
  let r = regCache.get("");
  if (!r) {
    r = new Registry();
    regCache.set("", r);
  }
  return r;
}
function highlight(code, o = {}) {
  const lang = detectLang(code) ?? o.lang ?? "pt";
  const reg = registryFor(o.extensions);
  const map = new SourceMap(code);
  const opts = { lang, tone: "zoeira" };
  const out = /* @__PURE__ */ new Map();
  const put = (from, to, cls) => {
    if (to > from) out.set(from, { from, to, cls });
  };
  const lexOne = (start, end) => {
    const lx = new Lexer(code, map, opts, start, end);
    lx.tolerant = true;
    const toks = lx.run();
    for (const c of lx.comments) put(c.from, c.to, "comment");
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      switch (t.type) {
        case "keyword":
          put(t.from, t.to, LITERALS.has(t.value) ? "literal" : OPERATOR_WORDS.has(t.value) ? "keyword" : "keyword");
          break;
        case "number":
          put(t.from, t.to, "number");
          break;
        case "string":
          put(t.from, t.to, "string");
          break;
        case "interp": {
          let pos = t.from;
          for (const p of t.parts ?? []) {
            if (p.from !== void 0) {
              put(pos, p.from, "string");
              lexOne(p.from, p.to);
              pos = p.to;
            }
          }
          put(pos, t.to, "string");
          break;
        }
        case "op":
          put(t.from, t.to, OPERATORS.has(t.value) ? "operator" : "punct");
          break;
        case "error":
          put(t.from, t.to, "error");
          break;
        case "name": {
          const next = toks[i + 1];
          const prev = toks[i - 1];
          const afterDot = prev && prev.type === "op" && (prev.value === "." || prev.value === ":");
          if (t.value === CONTEXTUAL.times[lang] || t.value === CONTEXTUAL.forever[lang]) {
            const isKw = t.value === CONTEXTUAL.forever[lang] ? prev?.type === "keyword" && prev.value === "for" || lang === "en" && (!prev || t.nl) : true;
            if (isKw && !afterDot) {
              put(t.from, t.to, "keyword");
              break;
            }
          }
          if (!afterDot && reg.globalByWord[lang].has(t.value)) {
            const def = reg.globals.get(reg.globalByWord[lang].get(t.value));
            put(t.from, t.to, def?.kind === "module" ? "module" : "builtin");
            break;
          }
          const callNext = next && next.type === "op" && (next.value === "(" || next.value === "{") || next?.type === "string";
          if (prev?.type === "op" && prev.value === ":" && !callNext && TYPE_BY_WORD[lang].has(t.value)) {
            put(t.from, t.to, "type");
            break;
          }
          if (prev?.type === "keyword" && prev.value === "when") {
            put(t.from, t.to, reg.eventByWord[lang].has(t.value) ? "event" : "variable");
            break;
          }
          if (afterDot) {
            const owner = toks[i - 2];
            const modId = owner?.type === "name" ? reg.globalByWord[lang].get(owner.value) : void 0;
            if (modId && reg.memberByWord.get(modId)?.[lang].has(t.value)) {
              put(t.from, t.to, "builtin");
              break;
            }
            if (prev.value === ":" && (reg.stringMethodByWord[lang].has(t.value) || reg.methodByWord[lang].has(t.value))) {
              put(t.from, t.to, "builtin");
              break;
            }
            put(t.from, t.to, callNext ? "function" : "property");
            break;
          }
          put(t.from, t.to, next && next.type === "op" && next.value === "(" ? "function" : "variable");
          break;
        }
      }
    }
  };
  lexOne(0, code.length);
  const dir = /^[ \t]*--!.*$/gm;
  let m;
  while (m = dir.exec(code)) put(m.index, m.index + m[0].length, "directive");
  try {
    const r = parse(code, { lang, tone: "zoeira", extraEvents: reg.eventByWord[lang] });
    resolve(r.chunk, reg, r.map, opts);
    const name = (from, len, cls) => put(from, from + len, cls);
    const typeNode = (t) => {
      if (!t) return;
      switch (t.kind) {
        case "TName":
          put(t.from, t.from + t.name.length, "type");
          t.generics?.forEach(typeNode);
          break;
        case "TOptional":
          typeNode(t.inner);
          break;
        case "TArray":
          typeNode(t.item);
          break;
        case "TTable":
          t.props.forEach((p) => typeNode(p.type));
          if (t.indexer) {
            typeNode(t.indexer.key);
            typeNode(t.indexer.value);
          }
          break;
        case "TFunction":
          t.params.forEach(typeNode);
          typeNode(t.ret);
          break;
        case "TUnion":
          t.types.forEach(typeNode);
          break;
        case "TParen":
          typeNode(t.inner);
          break;
      }
    };
    const param = (p, cls = "definition") => {
      name(p.from, p.name.length, cls);
      typeNode(p.type);
    };
    const isFnValue = (e) => e?.kind === "Function";
    const visit = (n, calleeOf) => {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) {
        n.forEach((x) => visit(x));
        return;
      }
      switch (n.kind) {
        case "Name":
          if (n.builtin) {
            const d = reg.def(n.builtin);
            name(n.from, n.name.length, d?.kind === "module" ? "module" : "builtin");
          } else name(n.from, n.name.length, calleeOf ? "function" : "variable");
          return;
        case "Member":
          visit(n.obj);
          if (n.builtin) name(n.nameFrom, n.name.length, "builtin");
          else name(n.nameFrom, n.name.length, calleeOf ? "function" : "property");
          return;
        case "Call":
          visit(n.fn, n);
          visit(n.args);
          return;
        case "Method":
          visit(n.obj);
          name(n.nameFrom, n.name.length, reg.stringMethodByWord[lang].has(n.name) || reg.methodByWord[lang].has(n.name) ? "builtin" : "function");
          visit(n.args);
          return;
        case "Local":
          n.names.forEach((p, i) => param(p, isFnValue(n.values[i]) ? "function" : "definition"));
          visit(n.values);
          return;
        case "LocalFunction":
          name(n.nameFrom, n.name.length, "function");
          visit(n.func);
          return;
        case "FunctionDecl":
          if (n.target.kind === "Name") name(n.target.from, n.target.name.length, "function");
          else visit(n.target, n);
          visit(n.func);
          return;
        case "Function":
          n.params.forEach((p) => param(p));
          typeNode(n.ret);
          visit(n.body);
          return;
        case "NumericFor":
          param(n.var);
          visit([n.start, n.end, n.step, n.body]);
          return;
        case "GenericFor":
          n.vars.forEach((p) => param(p));
          visit([n.exprs, n.body]);
          return;
        case "When":
          name(n.eventFrom, n.eventWord.length, "event");
          visit([n.args, n.body]);
          return;
        case "Cast":
          visit(n.expr);
          typeNode(n.type);
          return;
        case "TypeAlias":
          typeNode(n.type);
          return;
      }
      for (const k of Object.keys(n)) {
        if (k === "leading" || k === "trailing" || k === "endComments") continue;
        const v = n[k];
        if (v && typeof v === "object") visit(v);
      }
    };
    visit(r.chunk.block);
  } catch (e) {
    if (!(e instanceof PseudoError)) throw e;
  }
  return [...out.values()].sort((a, b) => a.from - b.from);
}
function completionWords(lang, extensions) {
  const reg = registryFor(extensions);
  const words = [];
  for (const [id, n] of Object.entries(KEYWORDS)) words.push({ label: n[lang], type: LITERALS.has(id) ? "constant" : "keyword", detail: id });
  for (const n of Object.values(CONTEXTUAL)) words.push({ label: n[lang], type: "keyword" });
  for (const d of reg.globals.values()) {
    if (d.kind === "module") words.push({ label: d.names[lang], type: "module", detail: d.luau, members: d.members.map((m) => m.names[lang]) });
    else words.push({ label: d.names[lang], type: d.kind === "fn" ? "function" : "constant", detail: typeof d.luau === "string" ? d.luau : void 0 });
  }
  for (const ev of reg.events.values()) words.push({ label: ev.names[lang], type: "event", detail: ev.id });
  return words;
}

// src/objeto.ts
var PObjeto = class extends PTable {
  constructor(label, nomeParaErro = label) {
    super();
    this.nomeParaErro = nomeParaErro;
    /** Propriedades e métodos por qualquer nome aceito (pt, en, es). */
    this.props = /* @__PURE__ */ new Map();
    this.metodos = /* @__PURE__ */ new Map();
    this.label = label;
  }
  get(k) {
    if (typeof k === "string") {
      const p = this.props.get(k);
      if (p) {
        try {
          return p.get ? p.get() : void 0;
        } catch (e) {
          throw this.erro(k, e);
        }
      }
      const m = this.metodos.get(k);
      if (m !== void 0) return m;
    }
    return super.get(k);
  }
  /** Erro do host vira erro amigável do programa (PS-E021), sem derrubar o app. */
  erro(k, e) {
    if (e instanceof RawError) return e;
    return new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: String(e?.message ?? e) });
  }
  set(k, v) {
    if (typeof k === "string") {
      const p = this.props.get(k);
      if (p) {
        if (!p.set) throw new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: `a propriedade \`${k}\` \xE9 s\xF3 de leitura.` });
        try {
          p.set(v);
        } catch (e) {
          throw this.erro(k, e);
        }
        return;
      }
      if (this.metodos.has(k)) throw new RawError("PS-E021", { fn: `${this.nomeParaErro}.${k}`, message: `\`${k}\` \xE9 uma a\xE7\xE3o (use ${this.nomeParaErro}:${k}(...)), n\xE3o d\xE1 para trocar.` });
    }
    super.set(k, v);
  }
};
function metodo(nome, run) {
  return new NativeFunction(nome, envolver((args, ctx) => run(args.slice(1), ctx)), true, { pt: nome, en: nome, es: nome });
}

// src/index.ts
var VERSION = "0.4.0";
function analyze(code, o = {}) {
  const reg = new Registry(o.extensions ?? []);
  const lang = detectLang(code) ?? o.lang ?? "pt";
  try {
    const r = parse(code, { lang, tone: o.tone ?? "zoeira", extraEvents: reg.eventByWord[lang] });
    const info = resolve(r.chunk, reg, r.map, { lang: r.lang, tone: o.tone ?? "zoeira" });
    return { ok: true, value: { chunk: r.chunk, info, reg, lang: r.lang }, diagnostics: [] };
  } catch (e) {
    if (e instanceof PseudoError) return { ok: false, diagnostics: [e.diagnostic] };
    throw e;
  }
}
function check(code, o = {}) {
  return analyze(code, o).diagnostics;
}
function parse2(code, o = {}) {
  const r = analyze(code, o);
  return { ok: r.ok, value: r.value?.chunk, diagnostics: r.diagnostics };
}
function translate(code, to, o = {}) {
  const r = analyze(code, o);
  if (!r.ok || !r.value) return { ok: false, diagnostics: r.diagnostics };
  const p = new Printer(r.value.reg, r.value.info, { target: "pseudo", lang: to, sourceLang: r.value.lang });
  return { ok: true, value: p.print(r.value.chunk), diagnostics: [] };
}
function format2(code, o = {}) {
  const lang = detectLang(code) ?? o.lang ?? "pt";
  return translate(code, lang, o);
}
function toLuau(code, o = {}) {
  const r = analyze(code, o);
  if (!r.ok || !r.value) return { ok: false, diagnostics: r.diagnostics };
  const p = new Printer(r.value.reg, r.value.info, { target: "luau", lang: "en", sourceLang: r.value.lang, roblox: o.target === "roblox" });
  return { ok: true, value: p.print(r.value.chunk), diagnostics: [] };
}
function create(o = {}) {
  return new VM(o);
}
function catalog(o = {}) {
  const reg = new Registry(o.extensions ?? []);
  return {
    globals: [...reg.globals.values()],
    events: [...reg.events.values()]
  };
}
var RUNTIME_LUAU = pseudo_runtime_default;
var Pseudo = {
  VERSION,
  check,
  parse: parse2,
  translate,
  format: format2,
  toLuau,
  create,
  catalog,
  detectLang,
  RUNTIME_LUAU,
  LIMITS,
  LANGS,
  toJS,
  toValue,
  waitFor,
  highlight,
  completionWords,
  PObjeto,
  metodo,
  PTable,
  NativeFunction,
  Multi
};
var index_default = Pseudo;
export {
  CONTEXTUAL,
  EVENTS,
  KEYS,
  KEYWORDS,
  LANGS,
  LIMITS,
  Multi,
  NativeFunction,
  PObjeto,
  PTable,
  Pseudo,
  PseudoError,
  RUNTIME_LUAU,
  RawError,
  STDLIB,
  TYPES,
  VERSION,
  VM,
  catalog,
  check,
  completionWords,
  create,
  index_default as default,
  detectLang,
  envolver,
  format2 as format,
  highlight,
  metodo,
  parse2 as parse,
  stripAccents,
  toJS,
  toLuau,
  toValue,
  tostr,
  translate,
  typeOf,
  waitFor
};
