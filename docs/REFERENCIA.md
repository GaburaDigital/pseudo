# Referência da linguagem PSEUDO 0.4.0

Gerado automaticamente a partir do motor (`scripts/gerar-referencia.mjs`). Não edite à mão.

## Palavras-chave

| Luau / EN | Português | Espanhol |
| --- | --- | --- |
| `if` | `se` | `si` |
| `then` | `entao` | `entonces` |
| `elseif` | `senaose` | `sinosi` |
| `else` | `senao` | `sino` |
| `end` | `fim` | `fin` |
| `while` | `enquanto` | `mientras` |
| `do` | `faca` | `hacer` |
| `for` | `para` | `para` |
| `in` | `em` | `en` |
| `repeat` | `repita` | `repetir` |
| `until` | `ate` | `hasta` |
| `break` | `interrompa` | `interrumpir` |
| `continue` | `continue` | `continuar` |
| `function` | `funcao` | `funcion` |
| `return` | `retorne` | `retornar` |
| `local` | `local` | `local` |
| `and` | `e` | `y&` |
| `or` | `ou` | `o\|` |
| `not` | `nao` | `no` |
| `true` | `verdadeiro` | `verdadero` |
| `false` | `falso` | `falso` |
| `nil` | `nulo` | `nulo` |
| `when` | `quando` | `cuando` |

Palavras contextuais (só valem em certos lugares):

| Id | Português | Inglês | Espanhol |
| --- | --- | --- | --- |
| times | `vezes` | `times` | `veces` |
| forever | `sempre` | `forever` | `siempre` |
| type | `tipo` | `type` | `tipo` |
| export | `exporte` | `export` | `exportar` |

## Tipos

| Luau | Português | Espanhol |
| --- | --- | --- |
| `number` | `numero` | `numero` |
| `string` | `texto` | `texto` |
| `boolean` | `logico` | `booleano` |
| `nil` | `nulo` | `nulo` |
| `any` | `qualquer` | `cualquiera` |
| `table` | `tabela` | `tabla` |

## Eventos (`quando ... faca`)

| Id (Luau: `Pseudo.on`) | Português | Inglês | Espanhol |
| --- | --- | --- | --- |
| `start` | `inicio` | `start` | `inicio` |
| `key` | `tecla` | `key` | `tecla` |
| `clicked` | `clicado` | `clicked` | `clic` |
| `message` | `mensagem` | `message` | `mensaje` |
| `clone` | `clone` | `clone` | `clon` |
| `loudness_above` | `volume_maior` | `loudness_above` | `volumen_mayor` |
| `timer_above` | `cronometro_maior` | `timer_above` | `cronometro_mayor` |

## Nomes de teclas

| Id | Português | Inglês | Espanhol |
| --- | --- | --- | --- |
| `space` | `espaco` | `space` | `espacio` |
| `up` | `cima` | `up` | `arriba` |
| `down` | `baixo` | `down` | `abajo` |
| `left` | `esquerda` | `left` | `izquierda` |
| `right` | `direita` | `right` | `derecha` |
| `enter` | `enter` | `enter` | `enter` |
| `any` | `qualquer` | `any` | `cualquiera` |

Letras e números valem como estão: `tecla("a")`, `tecla("7")`.

## Funções globais

| Português | Inglês | Espanhol | Luau |
| --- | --- | --- | --- |
| `escreva` | `print` | `escribir` | `print` |
| `pergunte` | `ask` | `preguntar` | `Pseudo.ask` |
| `para_numero` | `tonumber` | `a_numero` | `tonumber` |
| `para_texto` | `tostring` | `a_texto` | `tostring` |
| `tipo_de` | `typeof` | `tipo_de` | `typeof` |
| `erro` | `error` | `error` | `error` |
| `afirme` | `assert` | `afirmar` | `assert` |
| `pares` | `pairs` | `pares` | `pairs` |
| `ipares` | `ipairs` | `ipares` | `ipairs` |
| `proximo` | `next` | `siguiente` | `next` |
| `tente` | `pcall` | `intentar` | `pcall` |
| `espere` | `wait` | `esperar` | `Pseudo.wait` |
| `pare_tudo` | `stop_all` | `parar_todo` | `Pseudo.stopAll` |
| `pare_script` | `stop_script` | `parar_script` | `Pseudo.stopScript` |
| `crie_clone` | `create_clone` | `crear_clon` | `Pseudo.clone` |
| `apague_clone` | `delete_clone` | `borrar_clon` | `Pseudo.deleteClone` |
| `envie` | `broadcast` | `enviar` | `Pseudo.broadcast` |
| `envie_e_espere` | `broadcast_and_wait` | `enviar_y_esperar` | `Pseudo.broadcastAndWait` |

## Módulo `matematica` / `math` / `matematica`

| Português | Inglês | Espanhol | Luau |
| --- | --- | --- | --- |
| `aleatorio` | `random` | `aleatorio` | `math.random` |
| `arredonde` | `round` | `redondear` | `math.round` |
| `piso` | `floor` | `piso` | `math.floor` |
| `teto` | `ceil` | `techo` | `math.ceil` |
| `abs` | `abs` | `abs` | `math.abs` |
| `raiz` | `sqrt` | `raiz` | `math.sqrt` |
| `min` | `min` | `min` | `math.min` |
| `max` | `max` | `max` | `math.max` |
| `sen` | `sin` | `sen` | `math.sin` |
| `cos` | `cos` | `cos` | `math.cos` |
| `tan` | `tan` | `tan` | `math.tan` |
| `atan2` | `atan2` | `atan2` | `math.atan2` |
| `radianos` | `rad` | `radianes` | `math.rad` |
| `graus` | `deg` | `grados` | `math.deg` |
| `restringir` | `clamp` | `limitar` | `math.clamp` |
| `sinal` | `sign` | `signo` | `math.sign` |
| `log` | `log` | `log` | `math.log` |
| `pi` | `pi` | `pi` | `math.pi` |
| `infinito` | `huge` | `infinito` | `math.huge` |

## Módulo `texto` / `string` / `texto`

| Português | Inglês | Espanhol | Luau |
| --- | --- | --- | --- |
| `tamanho` | `len` | `longitud` | `utf8.len` |
| `maiusculas` | `upper` | `mayusculas` | `Pseudo.textUpper` |
| `minusculas` | `lower` | `minusculas` | `Pseudo.textLower` |
| `parte` | `sub` | `parte` | `Pseudo.textSub` |
| `procure` | `find` | `buscar` | `Pseudo.textFind` |
| `troque` | `replace` | `reemplazar` | `Pseudo.textReplace` |
| `divida` | `split` | `dividir` | `string.split` |
| `repita` | `rep` | `repetir` | `string.rep` |
| `inverta` | `reverse` | `invertir` | `Pseudo.textReverse` |
| `contem` | `contains` | `contiene` | `Pseudo.textContains` |
| `letra` | `letter` | `letra` | `Pseudo.textLetter` |
| `apare` | `trim` | `recortar` | `Pseudo.textTrim` |
| `comeca_com` | `starts_with` | `empieza_con` | `Pseudo.textStartsWith` |
| `termina_com` | `ends_with` | `termina_con` | `Pseudo.textEndsWith` |
| `formate` | `format` | `formatear` | `string.format` |
| `codigo` | `byte` | `codigo` | `string.byte` |
| `caractere` | `char` | `caracter` | `utf8.char` |

## Módulo `lista` / `table` / `lista`

| Português | Inglês | Espanhol | Luau |
| --- | --- | --- | --- |
| `insira` | `insert` | `insertar` | `table.insert` |
| `remova` | `remove` | `quitar` | `table.remove` |
| `ordene` | `sort` | `ordenar` | `table.sort` |
| `junte` | `concat` | `unir` | `table.concat` |
| `contem` | `contains` | `contiene` | `(table.find(a, b) ~= nil)` |
| `posicao_de` | `find` | `posicion_de` | `table.find` |
| `limpe` | `clear` | `limpiar` | `table.clear` |
| `tamanho` | `size` | `longitud` | `#a` |
| `crie` | `create` | `crear` | `table.create` |
| `desempacote` | `unpack` | `desempacar` | `table.unpack` |
| `sorteie` | `pick` | `elegir` | `Pseudo.pick` |

## Módulo `tempo` / `time` / `tiempo`

| Português | Inglês | Espanhol | Luau |
| --- | --- | --- | --- |
| `agora` | `now` | `ahora` | `os.clock` |
| `cronometro` | `timer` | `cronometro` | `Pseudo.timer` |
| `zere_cronometro` | `reset_timer` | `reiniciar_cronometro` | `Pseudo.resetTimer` |

Funções de `texto` também funcionam como método: `nome:maiusculas()`.
