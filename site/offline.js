// offline.js — guarda o PSEUDO no aparelho para funcionar sem internet.
// Usado pelo site (botão Instalar: guarda tudo) e pelos jogos (Salvar para jogar sem internet:
// guarda só os jogos). A lista de arquivos de cada grupo vem de arquivos.json, gerado no build.
// Os arquivos vão para o cache "pseudo-<versão>"; o service worker (sw.js) responde com eles
// quando não há internet e, quando sai uma versão nova, baixa de novo os grupos já guardados.

/** raiz: endereço da raiz do site em relação à página atual (ex.: "../" nos jogos). */
export function criarOffline(raiz) {
  const base = new URL(raiz, location.href);
  const seguro = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const suportado = seguro && "serviceWorker" in navigator && "caches" in self;
  const chaveGrupo = (g) => new URL("grupo/" + g, base).href;

  function registrar() {
    return navigator.serviceWorker.register(new URL("sw.js", base).href, { scope: base.pathname });
  }
  async function lista() {
    const r = await fetch(new URL("arquivos.json", base).href, { cache: "no-store" });
    if (!r.ok) throw new Error("arquivos.json");
    return r.json();
  }
  /** { suportado, salvo, info: { versao, data } } */
  async function estado(grupo) {
    if (!suportado) return { suportado: false, salvo: false, info: null };
    try {
      const c = await caches.open("pseudo-grupos");
      const r = (await c.match(chaveGrupo(grupo))) || (grupo === "jogos" ? await c.match(chaveGrupo("site")) : undefined);
      return { suportado: true, salvo: !!r, info: r ? await r.json() : null };
    } catch { return { suportado: true, salvo: false, info: null }; }
  }
  /** Baixa e guarda os arquivos do grupo. aoProgresso(fracao 0..1, bytes) */
  async function salvar(grupo, aoProgresso) {
    if (!suportado) throw new Error("sem suporte");
    void registrar().catch(() => {});
    const l = await lista();
    const urls = l.grupos[grupo];
    const c = await caches.open("pseudo-" + l.versao);
    let feitos = 0, bytes = 0;
    for (const u of urls) {
      const url = new URL(u, base).href;
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) throw new Error(u);
      bytes += Number(r.headers.get("content-length")) || 0;
      await c.put(url, r);
      aoProgresso && aoProgresso(++feitos / urls.length, bytes);
    }
    const g = await caches.open("pseudo-grupos");
    const info = () => new Response(JSON.stringify({ versao: l.versao, data: Date.now() }), { headers: { "content-type": "application/json" } });
    await g.put(chaveGrupo(grupo), info());
    if (grupo === "site") await g.put(chaveGrupo("jogos"), info()); // o site inteiro já inclui os jogos
    await registrar();
    return { bytes, versao: l.versao };
  }
  /** Tamanho aproximado do grupo, em bytes (vem do arquivos.json). */
  async function tamanho(grupo) { try { return (await lista()).tamanhos[grupo]; } catch { return 0; } }

  // Se algo já foi guardado, mantém o service worker registrado (é ele quem procura versão nova).
  if (suportado) estado("jogos").then((e) => { if (e.salvo) registrar().catch(() => {}); });

  return { suportado, registrar, lista, estado, salvar, tamanho };
}

/** "8,2 MB" */
export function formatarMB(bytes, idioma = "pt") {
  const mb = bytes / 1048576;
  return (idioma === "en" ? mb.toFixed(1) : mb.toFixed(1).replace(".", ",")) + " MB";
}
