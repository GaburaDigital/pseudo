// Projeto do PSEUDO apps: telas, árvore de componentes, código e recursos.
// É um JSON simples, salvo no navegador e exportado (.pseudoapp.json e arquivo para IA).

import type { Lang } from "../src/lexicon.js";
import { LANG_DIRECTIVE } from "../src/lexicon.js";
import { TIPO, type TipoDef } from "./componentes.js";

export interface Componente {
  id: string;
  tipo: string;
  nome: string;
  props: Record<string, any>;
  filhos?: Componente[];
}

export interface TelaApp {
  id: string;
  nome: string;
  raiz: Componente;
  codigo: string;
  /** Texto ou blocos (o que o aluno usou por último nesta tela). */
  modo?: "texto" | "blocos";
}

export interface Recurso {
  nome: string;
  tipo: "imagem" | "som" | "video" | "scratch";
  /** data: URL. */
  dados: string;
  bytes: number;
}

export interface Projeto {
  formato: "pseudo-app";
  versao: 1;
  id: string;
  nome: string;
  idioma: Lang;
  descricao: string;
  telas: TelaApp[];
  recursos: Recurso[];
  criado: number;
  alterado: number;
}

let n = 0;
export const novoId = () => (Date.now().toString(36) + (++n).toString(36) + Math.random().toString(36).slice(2, 6));

/** Valores iniciais das propriedades de um tipo. */
export function propsIniciais(def: TipoDef): Record<string, any> {
  const p: Record<string, any> = {};
  for (const d of def.props) if (!d.soPrograma) p[d.id] = Array.isArray(d.padrao) ? [...d.padrao] : d.padrao;
  return p;
}

export function percorrer(c: Componente, fn: (c: Componente, pai: Componente | null) => void, pai: Componente | null = null) {
  fn(c, pai);
  for (const f of c.filhos ?? []) percorrer(f, fn, c);
}

export function todos(t: TelaApp): Componente[] {
  const out: Componente[] = [];
  percorrer(t.raiz, (c) => out.push(c));
  return out;
}

export function acharComPai(t: TelaApp, id: string): { c: Componente; pai: Componente | null } | null {
  let r: { c: Componente; pai: Componente | null } | null = null;
  percorrer(t.raiz, (c, pai) => { if (c.id === id) r = { c, pai }; });
  return r;
}

/** Próximo nome livre: Botao1, Botao2... (nomes valem para o app todo, como no App Inventor por tela). */
export function nomeLivre(t: TelaApp, prefixo: string): string {
  const usados = new Set(todos(t).map((c) => c.nome));
  for (let i = 1; ; i++) if (!usados.has(prefixo + i)) return prefixo + i;
}

export function novoComponente(t: TelaApp, tipo: string, lang: Lang): Componente {
  const def = TIPO.get(tipo)!;
  const c: Componente = { id: novoId(), tipo, nome: nomeLivre(t, def.prefixo[lang]), props: propsIniciais(def) };
  if (def.container) c.filhos = [];
  if (tipo === "Button") c.props.text = ({ pt: "Botão", en: "Button", es: "Botón" } as const)[lang];
  if (tipo === "Label") c.props.text = ({ pt: "Texto", en: "Text", es: "Texto" } as const)[lang];
  if (tipo === "TextBox") c.props.hint = ({ pt: "Digite aqui", en: "Type here", es: "Escribe aquí" } as const)[lang];
  if (tipo === "Switch") c.props.text = ({ pt: "Ligar", en: "Turn on", es: "Encender" } as const)[lang];
  return c;
}

const CODIGO_INICIAL: Record<Lang, (tela: string) => string> = {
  pt: (t) => `${LANG_DIRECTIVE.pt}\n-- Programa da ${t}\n\nquando inicio faca\n    \nfim\n`,
  en: (t) => `${LANG_DIRECTIVE.en}\n-- Program for ${t}\n\nwhen start do\n    \nend\n`,
  es: (t) => `${LANG_DIRECTIVE.es}\n-- Programa de ${t}\n\ncuando inicio hacer\n    \nfin\n`,
};

export function novaTela(p: Projeto | null, lang: Lang, nome?: string): TelaApp {
  const prefixo = TIPO.get("Screen")!.prefixo[lang];
  let i = 1;
  const usados = new Set(p?.telas.map((t) => t.nome) ?? []);
  while (usados.has(prefixo + i)) i++;
  const tnome = nome ?? prefixo + i;
  const raiz: Componente = { id: novoId(), tipo: "Screen", nome: tnome, props: propsIniciais(TIPO.get("Screen")!), filhos: [] };
  raiz.props.title = tnome;
  return { id: novoId(), nome: tnome, raiz, codigo: CODIGO_INICIAL[lang](tnome), modo: "blocos" };
}

export function novoProjeto(lang: Lang, nome?: string): Projeto {
  const p: Projeto = {
    formato: "pseudo-app", versao: 1, id: novoId(),
    nome: nome ?? ({ pt: "Meu app", en: "My app", es: "Mi app" } as const)[lang],
    idioma: lang, descricao: "", telas: [], recursos: [], criado: Date.now(), alterado: Date.now(),
  };
  p.telas.push(novaTela(p, lang));
  return p;
}

/** Confere e completa um projeto importado (versões antigas, campos faltando). */
export function normalizarProjeto(x: any): Projeto {
  if (!x || x.formato !== "pseudo-app" || !Array.isArray(x.telas) || !x.telas.length) throw new Error("Este arquivo não é um projeto do PSEUDO apps.");
  const p = x as Projeto;
  p.recursos ??= [];
  p.descricao ??= "";
  p.idioma ??= "pt";
  for (const t of p.telas) {
    percorrer(t.raiz, (c) => {
      const def = TIPO.get(c.tipo);
      if (!def) throw new Error(`Componente desconhecido: ${c.tipo}`);
      c.props = { ...propsIniciais(def), ...(c.props ?? {}) };
      if (def.container) c.filhos ??= [];
    });
  }
  return p;
}

/** Nome válido para um componente: letra ou _, depois letras, números e _. */
export const NOME_VALIDO = /^[A-Za-z_][A-Za-z0-9_]*$/;
