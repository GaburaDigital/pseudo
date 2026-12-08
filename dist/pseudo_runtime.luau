--!nonstrict
-- pseudo_runtime.luau
-- Funções de apoio para o Luau gerado pelo PSEUDO (licença MIT).
--
-- Funciona em três modos, escolhidos sozinhos:
--   "roblox": usa task.spawn / task.wait do Roblox.
--   "host":   o anfitrião (ex.: Godot) chama Pseudo.step(dt) a cada quadro.
--   "loop":   Luau puro (linha de comando). Pseudo.run() roda tudo até o fim,
--             com relógio simulado (as esperas não demoram de verdade).
--
-- Para trocar o comportamento numa plataforma nova, preencha Pseudo.adapter
-- antes do código do aluno rodar (veja a documentação de integração).

local Pseudo = {}
Pseudo.adapter = {} -- print, ask, clone, deleteClone, now

local isRoblox = typeof(task) == "table" and typeof(task.wait) == "function" and typeof(task.spawn) == "function"
Pseudo.mode = if isRoblox then "roblox" else "loop"

-- ---------------------------------------------------------------
-- Relógio e roteiros (corrotinas)
-- ---------------------------------------------------------------
local clock = 0
local timerStart = 0
local threads = {} -- { co, wake, join, handler }
local handlers = {} -- { event, arg, fn, running }
local STOP = "__pseudo_stop__"

local function now()
	if Pseudo.mode == "roblox" then
		return os.clock()
	end
	return clock
end

local function spawnThread(fn, ...)
	local co = coroutine.create(fn)
	local th = { co = co, wake = 0, args = table.pack(...), started = false }
	if Pseudo.mode == "roblox" then
		task.spawn(co, ...)
		th.started = true
	end
	table.insert(threads, th)
	return th
end

local function isDone(th)
	return coroutine.status(th.co) == "dead"
end

function Pseudo.wait(seconds: number?)
	local s = seconds or 0
	if Pseudo.mode == "roblox" then
		return task.wait(s)
	end
	if coroutine.isyieldable() then
		coroutine.yield("wait", s)
	else
		clock += s -- fora de um roteiro: só avança o relógio
	end
	return s
end

-- Registra um evento: Pseudo.on("start", fn) / Pseudo.on("key", "space", fn)
function Pseudo.on(event: string, ...)
	local args = table.pack(...)
	local fn = args[args.n]
	local arg = if args.n > 1 then args[1] else nil
	table.insert(handlers, { event = event, arg = arg, fn = fn })
end

-- Dispara um evento (o anfitrião chama para teclas, cliques e eventos do jogo).
function Pseudo.emit(event: string, ...)
	local payload = table.pack(...)
	local started = {}
	for _, h in handlers do
		if h.event == event and (h.arg == nil or h.arg == payload[1] or h.arg == "any") then
			if h.running and not isDone(h.running) then
				if event ~= "message" then
					continue
				end
				h.running.dead = true
			end
			local th = spawnThread(h.fn, table.unpack(payload, 1, payload.n))
			h.running = th
			table.insert(started, th)
		end
	end
	return started
end

function Pseudo.broadcast(name: string)
	return Pseudo.emit("message", name)
end

function Pseudo.broadcastAndWait(name: string)
	local started = Pseudo.emit("message", name)
	while true do
		local all = true
		for _, th in started do
			if not isDone(th) and not th.dead then
				all = false
			end
		end
		if all then
			break
		end
		Pseudo.wait()
	end
end

function Pseudo.stopAll()
	for _, th in threads do
		th.dead = true
	end
	if coroutine.isyieldable() then
		coroutine.yield(STOP)
	end
end

function Pseudo.stopScript()
	if coroutine.isyieldable() then
		coroutine.yield(STOP)
	end
end

function Pseudo.timer()
	return now() - timerStart
end

function Pseudo.resetTimer()
	timerStart = now()
end

-- Um passo do agendador (modo "host" e "loop").
function Pseudo.step(dt: number?)
	clock += dt or 0
	local i = 1
	while i <= #threads do
		local th = threads[i]
		if th.dead or isDone(th) then
			table.remove(threads, i)
			continue
		end
		if clock >= th.wake then
			local ok, kind, value
			if not th.started then
				th.started = true
				ok, kind, value = coroutine.resume(th.co, table.unpack(th.args, 1, th.args.n))
			else
				ok, kind, value = coroutine.resume(th.co)
			end
			if not ok then
				error(kind, 0)
			elseif kind == STOP then
				th.dead = true
			elseif kind == "wait" then
				th.wake = clock + (value or 0)
			end
		end
		i += 1
	end
end

-- Começa o programa: dispara "start" e, no modo "loop", roda até o fim.
function Pseudo.run()
	Pseudo.emit("start")
	if Pseudo.mode ~= "loop" then
		return
	end
	local guard = 0
	while #threads > 0 and guard < 1e6 do
		Pseudo.step(0)
		-- Avança o relógio até o próximo roteiro acordar.
		local nextWake = math.huge
		for _, th in threads do
			if not th.dead and not isDone(th) and th.wake < nextWake then
				nextWake = th.wake
			end
		end
		if nextWake ~= math.huge and nextWake > clock then
			clock = nextWake
		elseif nextWake == clock then
			clock += 1 / 60
		end
		guard += 1
	end
end

-- ---------------------------------------------------------------
-- Funções prontas
-- ---------------------------------------------------------------
function Pseudo.ask(prompt: string): string
	if Pseudo.adapter.ask then
		return Pseudo.adapter.ask(prompt)
	end
	print(prompt)
	return ""
end

function Pseudo.clone(target)
	if Pseudo.adapter.clone then
		local id = Pseudo.adapter.clone(target)
		for _, h in handlers do
			if h.event == "clone" then
				spawnThread(h.fn, id)
			end
		end
		return id
	end
	error("This app has no sprites to clone.")
end

function Pseudo.deleteClone()
	if Pseudo.adapter.deleteClone then
		Pseudo.adapter.deleteClone()
	end
	Pseudo.stopScript()
end

-- Textos com acentos: posições contam letras (não bytes).
local function chars(s: string): { string }
	local out = {}
	for _, c in utf8.codes(s) do
		table.insert(out, utf8.char(c))
	end
	return out
end

local function rel(i: number, len: number): number
	if i < 0 then
		return math.max(len + i + 1, 1)
	end
	return if i == 0 then 1 else i
end

function Pseudo.textSub(s: string, i: number?, j: number?): string
	local c = chars(s)
	local a = rel(i or 1, #c)
	local b = j or -1
	if b < 0 then
		b = #c + b + 1
	end
	b = math.min(b, #c)
	return table.concat(c, "", a, b)
end

function Pseudo.textFind(s: string, p: string, init: number?): (number?, number?)
	local c = chars(s)
	local startChar = rel(init or 1, #c)
	local bytePos = utf8.offset(s, startChar) or (#s + 1)
	local a = string.find(s, p, bytePos, true)
	if not a then
		return nil
	end
	local at = utf8.len(string.sub(s, 1, a - 1)) + 1
	return at, at + (utf8.len(p) or #p) - 1
end

function Pseudo.textReplace(s: string, from: string, to: string): string
	if from == "" then
		return s
	end
	local out, i = {}, 1
	while true do
		local a, b = string.find(s, from, i, true)
		if not a then
			break
		end
		table.insert(out, string.sub(s, i, a - 1))
		table.insert(out, to)
		i = b + 1
	end
	table.insert(out, string.sub(s, i))
	return table.concat(out)
end

function Pseudo.textReverse(s: string): string
	local c = chars(s)
	local out = {}
	for i = #c, 1, -1 do
		table.insert(out, c[i])
	end
	return table.concat(out)
end

function Pseudo.textContains(s: string, p: string): boolean
	return string.find(s, p, 1, true) ~= nil
end

function Pseudo.textLetter(s: string, i: number): string
	local c = chars(s)
	return c[rel(i, #c)] or ""
end

function Pseudo.textTrim(s: string): string
	return (string.gsub(s, "^%s*(.-)%s*$", "%1"))
end

function Pseudo.textStartsWith(s: string, p: string): boolean
	return string.sub(s, 1, #p) == p
end

function Pseudo.textEndsWith(s: string, p: string): boolean
	return p == "" or string.sub(s, -#p) == p
end

-- Maiúsculas/minúsculas que entendem acentos (string.upper do Luau só troca A-Z).
local LOWER = "àáâãäåçèéêëìíîïñòóôõöùúûüý"
local UPPER = "ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ"
local toUpper, toLower = {}, {}
do
	local lo, up = chars(LOWER), chars(UPPER)
	for i = 1, #lo do
		toUpper[lo[i]] = up[i]
		toLower[up[i]] = lo[i]
	end
end

function Pseudo.textUpper(s: string): string
	local out = {}
	for _, c in chars(s) do
		table.insert(out, toUpper[c] or string.upper(c))
	end
	return table.concat(out)
end

function Pseudo.textLower(s: string): string
	local out = {}
	for _, c in chars(s) do
		table.insert(out, toLower[c] or string.lower(c))
	end
	return table.concat(out)
end

function Pseudo.pick(t: { any }): any
	if #t == 0 then
		return nil
	end
	return t[math.random(1, #t)]
end

-- Data e hora do aparelho (tempo.data_atual / tempo.atual)
function Pseudo.date()
	local d = os.date("*t")
	return { year = d.year, month = d.month, day = d.day, hour = d.hour, minute = d.min, second = d.sec, weekday = d.wday }
end

function Pseudo.current(part: string): number
	local v = Pseudo.date()[part]
	if v == nil then error("atual: parte da data desconhecida: " .. tostring(part)) end
	return v
end

Pseudo.time = { now = os.clock, timer = Pseudo.timer, resetTimer = Pseudo.resetTimer, date = Pseudo.date, current = Pseudo.current }

return Pseudo
