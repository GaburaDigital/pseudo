// md.mjs — Markdown simples para a documentação (sem bibliotecas de fora).
// Além do Markdown comum (títulos, listas, tabelas, código, citações, links, imagens),
// entende:
//   > [!dica] / [!atencao] / [!professor] / [!sabia] / [!experimente]   caixas destacadas
//   ```pseudo                      código PSEUDO (vira abas PT/EN/ES, Abrir no editor, Ver em blocos)
//   ```pseudo sem-editor           o mesmo, sem o botão Abrir no editor (ex.: trecho de jogo embutido)
//   ::: tela editor                captura de tela da ferramenta com números (site/telas/*.json)
//   ::: ref palavras|eventos|funcoes  tabelas da referência, geradas do próprio motor
//   ::: componentes                componentes do PSEUDO apps, gerados do catálogo
//   [texto](primeiro-programa)     link para outra página da documentação
//   [texto](@editor) @apps @jogos @raiz   links para as ferramentas do site

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const escHTML = esc;

/** Gera um id para títulos: sem acento, minúsculas, hífens. */
export function slugTitulo(t) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Lê o cabeçalho "--- chave: valor ---" do começo do arquivo. */
export function lerCabecalho(texto) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(texto);
  if (!m) return { meta: {}, corpo: texto };
  const meta = {};
  for (const linha of m[1].split("\n")) {
    const i = linha.indexOf(":");
    if (i > 0) { const k = linha.slice(0, i).trim(), v = linha.slice(i + 1).trim(); meta[k] = /^\d+$/.test(v) ? Number(v) : v; }
  }
  return { meta, corpo: texto.slice(m[0].length) };
}

/**
 * Converte Markdown em HTML.
 * ctx: { link(destino) → href, codigo(texto, opcoes) → html, tela(nome) → html }
 * Devolve { html, titulos: [{ nivel, texto, id }], texto (sem marcação, para a busca) }
 */
export function markdown(md, ctx) {
  const linhas = md.replace(/\r/g, "").split("\n");
  const out = [], titulos = [], puro = [];
  const ids = new Set();
  let i = 0;

  const inline = (s) => {
    const guard = [];
    const guardar = (html) => { guard.push(html); return `\u0000${guard.length - 1}\u0000`; };
    s = s.replace(/`([^`]+)`/g, (_, c) => guardar(`<code>${esc(c)}</code>`));
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => guardar(`<img src="${esc(ctx.link(src))}" alt="${alt}" loading="lazy">`));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, href) => {
      const fora = /^https?:/.test(href);
      return guardar(`<a href="${esc(ctx.link(href))}"${fora ? ' rel="noopener" target="_blank"' : ""}>${txt}</a>`);
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, n) => guard[n]);
  };
  const semMarca = (s) => s.replace(/`([^`]+)`/g, "$1").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1");

  const ehEspecial = (l) => /^(#{1,4} |```|> |\s*[-*] |\s*\d+\. |\||:::|---\s*$)/.test(l);

  while (i < linhas.length) {
    const l = linhas[i];
    if (!l.trim()) { i++; continue; }

    // títulos
    let m = /^(#{1,4}) (.+)$/.exec(l);
    if (m) {
      const nivel = m[1].length, txt = m[2].trim();
      let id = slugTitulo(semMarca(txt)), n = 2;
      while (ids.has(id)) id = `${slugTitulo(semMarca(txt))}-${n++}`;
      ids.add(id);
      if (nivel >= 2) titulos.push({ nivel, texto: semMarca(txt), id });
      out.push(`<h${nivel} id="${id}">${inline(txt)}${nivel >= 2 ? `<a class="ancora" href="#${id}" aria-hidden="true">#</a>` : ""}</h${nivel}>`);
      puro.push(semMarca(txt));
      i++; continue;
    }
    // bloco de código
    m = /^```(\w*)\s*(.*)$/.exec(l);
    if (m) {
      const tipo = m[1], opcoes = m[2].trim().split(/\s+/).filter(Boolean);
      const corpo = [];
      i++;
      while (i < linhas.length && !/^```\s*$/.test(linhas[i])) corpo.push(linhas[i++]);
      i++;
      const texto = corpo.join("\n");
      out.push(ctx.codigo(texto, tipo, opcoes));
      puro.push(texto);
      continue;
    }
    // diretivas: ::: tela editor / ::: ref funcoes / ::: componentes
    m = /^:::\s*(\w+)\s*(\S*)/.exec(l);
    if (m) { const r = ctx.diretiva(m[1], m[2]); out.push(r.html); if (r.texto) puro.push(r.texto); i++; continue; }
    // linha horizontal
    if (/^---\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
    // citação / caixa destacada
    if (/^> /.test(l) || l === ">") {
      const corpo = [];
      while (i < linhas.length && (/^> /.test(linhas[i]) || linhas[i] === ">")) corpo.push(linhas[i++].replace(/^> ?/, ""));
      const tipo = /^\[!(\w+)\]\s*(.*)$/.exec(corpo[0]);
      if (tipo) {
        corpo[0] = tipo[2];
        const interno = markdown(corpo.join("\n"), ctx);
        puro.push(interno.texto);
        out.push(`<aside class="caixa caixa-${tipo[1]}"><p class="caixa-titulo">${ctx.rotuloCaixa(tipo[1])}</p>${interno.html}</aside>`);
      } else {
        const interno = markdown(corpo.join("\n"), ctx);
        puro.push(interno.texto);
        out.push(`<blockquote>${interno.html}</blockquote>`);
      }
      continue;
    }
    // tabela
    if (/^\|/.test(l) && i + 1 < linhas.length && /^\|[\s:|-]+\|\s*$/.test(linhas[i + 1])) {
      const celulas = (x) => x.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
      const cab = celulas(l);
      i += 2;
      const corpo = [];
      while (i < linhas.length && /^\|/.test(linhas[i])) corpo.push(celulas(linhas[i++]));
      puro.push(cab.join(" "), ...corpo.map((r) => r.join(" ")));
      out.push(`<div class="tabela"><table><thead><tr>${cab.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${corpo.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    // listas (com um nível de lista dentro, por recuo de 2 ou mais espaços)
    m = /^(\s*)([-*]|\d+\.) (.*)$/.exec(l);
    if (m) {
      const lista = (recuo) => {
        const ordenada = /\d/.test(linhas[i].trim()[0]);
        const itens = [];
        while (i < linhas.length) {
          const x = /^(\s*)([-*]|\d+\.) (.*)$/.exec(linhas[i]);
          if (!x || x[1].length < recuo) break;
          if (x[1].length > recuo) { itens[itens.length - 1] += lista(x[1].length); continue; }
          let txt = x[3];
          i++;
          while (i < linhas.length && linhas[i].trim() && !ehEspecial(linhas[i]) ) txt += " " + linhas[i++].trim();
          puro.push(semMarca(txt));
          itens.push(inline(txt));
        }
        const tag = ordenada ? "ol" : "ul";
        return `<${tag}>${itens.map((x) => `<li>${x}</li>`).join("")}</${tag}>`;
      };
      out.push(lista(m[1].length));
      continue;
    }
    // HTML direto
    if (/^</.test(l)) { const bloco = []; while (i < linhas.length && linhas[i].trim()) bloco.push(linhas[i++]); out.push(bloco.join("\n")); continue; }
    // parágrafo
    const par = [];
    while (i < linhas.length && linhas[i].trim() && !ehEspecial(linhas[i])) par.push(linhas[i++].trim());
    puro.push(semMarca(par.join(" ")));
    out.push(`<p>${inline(par.join(" "))}</p>`);
  }
  return { html: out.join("\n"), titulos, texto: puro.join(" ") };
}
