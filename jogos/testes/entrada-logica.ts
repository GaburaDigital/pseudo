// Ponto de entrada para os testes sem navegador: só a lógica (mundo + comandos), sem desenho.
export { FASES, Mundo, extensoesLabirinto, sortearLabirinto } from "../src/jogos/labirinto.js";
export * as Pseudo from "../../src/index.js";
export { codigoParaBlocos, blocosParaCodigo } from "../../editor/blocos/conversao.js";
export { FASES_NAVE, MundoNave, extensoesNave } from "../src/jogos/nave.js";
export { FASES_NOVELO, MundoNovelo, extensoesNovelo, figuraDe, igual, temLacoAninhado } from "../src/jogos/novelo.js";
export { FASES_ABELHA, MundoAbelha, extensoesAbelha } from "../src/jogos/abelha.js";
export { FASES_BANDA, MundoBanda, extensoesBanda, notaDe, pecaDe, lerSons, contarFuncoes, SHOW, wav } from "../src/jogos/banda.js";
export { FASES_ARENA, DUELO_ARENA, MundoArena, extensoesArena, esperarDireto, REGRAS } from "../src/jogos/arena.js";
