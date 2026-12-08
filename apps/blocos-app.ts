// Blocos dos apps: categoria "Componentes" (eventos, propriedades e ações de cada
// componente da tela) e a lista de blocos que não fazem sentido num app.

import { KEYWORDS, type Lang } from "../src/index.js";
import { TIPO, type PropDef } from "./componentes.js";
import { todos, type Projeto, type TelaApp } from "./modelo.js";

/**
 * Escondidos da caixa nos apps: "quando clicado" sem componente (é do Scratch: clique no ator),
 * clones e volume do microfone. O código com eles continua válido.
 */
export const OCULTAR_APP = {
  eventos: ["clicked", "clone", "loudness_above", "frame"],
  funcoes: ["create_clone", "delete_clone"],
};

export function categoriasDaTela(p: Projeto, tela: TelaApp, lang: Lang): any[] {
  const k = KEYWORDS;
  const contents: any[] = [];
  for (const c of todos(tela)) {
    const def = TIPO.get(c.tipo)!;
    contents.push({ kind: "label", text: `${c.nome}  (${def.names[lang]})` });
    for (const ev of def.eventos) contents.push({ kind: "block", type: "pz_when", extraState: { alvo: c.nome }, fields: { EVENTO: ev } });
    const props = def.props.filter((d) => !d.leitura);
    if (props.length) {
      const d0 = props[0];
      contents.push({ kind: "block", type: "pz_set", fields: { OP: "=" }, inputs: { ALVO: { block: { type: "pz_prop", extraState: { obj: c.nome }, fields: { PROP: d0.id } } }, VALOR: (() => { const v = valorExemplo(d0, lang); return v.type === "pz_bool" ? { block: v } : { shadow: v }; })() } });
    }
    if (def.props.length) contents.push({ kind: "block", type: "pz_prop", extraState: { obj: c.nome }, fields: { PROP: (def.props.find((d) => d.leitura || d.soPrograma) ?? def.props[0]).id } });
    for (const m of def.metodos) {
      const inputs: Record<string, any> = { OBJ: { block: { type: "pz_var", fields: { NOME: c.nome } } } };
      m.args.forEach((_, i) => (inputs["A" + i] = { shadow: { type: "pz_num", fields: { NUM: "10" } } }));
      if (c.tipo === "Notifier" || c.tipo === "TinyDB") m.args.forEach((a, i) => (inputs["A" + i] = { shadow: { type: "pz_str", fields: { TEXTO: a[lang] } } }));
      contents.push({ kind: "block", type: m.retorna ? "pz_method" : "pz_methodS", fields: { NOME: m.names[lang] }, extraState: { n: m.args.length }, inputs });
    }
  }
  // telas
  contents.push({ kind: "label", text: ({ pt: "Telas", en: "Screens", es: "Pantallas" } as const)[lang] });
  const outra = p.telas.find((t) => t !== tela)?.nome ?? "Tela2";
  contents.push({ kind: "block", type: "pz_callS", extraState: { fn: "", id: "app.open_screen", n: 1 }, inputs: { A0: { shadow: { type: "pz_str", fields: { TEXTO: outra } } } } });
  contents.push({ kind: "block", type: "pz_callS", extraState: { fn: "", id: "app.close_screen", n: 0 } });
  contents.push({ kind: "block", type: "pz_call", extraState: { fn: "", id: "app.start_value", n: 0 } });
  void k;
  return [{ kind: "category", name: ({ pt: "Componentes", en: "Components", es: "Componentes" } as const)[lang], categorystyle: "pz_other", contents }];
}

function valorExemplo(d: PropDef, lang: Lang): any {
  if (d.tipo === "numero") return { type: "pz_num", fields: { NUM: String(d.padrao ?? 0) } };
  if (d.tipo === "booleano") return { type: "pz_bool", fields: { VAL: "true" } };
  // escolha: a primeira opção válida, no idioma do código
  if (d.tipo === "escolha" && d.opcoes?.length) return { type: "pz_str", fields: { TEXTO: d.opcoes[0][1][lang] } };
  if (d.tipo === "cor") return { type: "pz_str", fields: { TEXTO: ({ pt: "azul", en: "blue", es: "azul" } as const)[lang] } };
  return { type: "pz_str", fields: { TEXTO: d.tipo === "texto" ? ({ pt: "Olá!", en: "Hello!", es: "¡Hola!" } as const)[lang] : "" } };
}

