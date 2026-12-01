// aparencia.ts — aplica no <html> as opções que mudam a aparência (fonte fácil, menos animação).
import { estado } from "../nucleo/estado.js";

export function aplicarAparencia() {
  const r = document.documentElement;
  r.classList.toggle("fonte-facil", estado.opcoes.fonteFacil);
  r.classList.toggle("sem-animacao", estado.opcoes.reduzirAnimacoes);
}
