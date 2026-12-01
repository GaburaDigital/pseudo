// sw.js — service worker do PSEUDO (site, editor, apps, jogos e documentação).
// Responde com os arquivos guardados no aparelho quando existem (funciona sem internet) e,
// quando sai uma versão nova do site, baixa de novo os grupos que a pessoa já tinha guardado.
const VERSAO = "__VERSAO__";
const CACHE = "pseudo-" + VERSAO;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  const antigos = (await caches.keys()).filter((n) => n.startsWith("pseudo-") && n !== CACHE && n !== "pseudo-grupos");
  const reg = await caches.open("pseudo-grupos");
  const grupos = (await reg.keys()).map((r) => r.url.split("/").pop());
  if (antigos.length && grupos.length) {
    try {
      const lista = await (await fetch("arquivos.json", { cache: "no-store" })).json();
      const c = await caches.open(CACHE);
      const urls = new Set(grupos.flatMap((g) => lista.grupos[g] || []));
      for (const u of urls) { const r = await fetch(u, { cache: "no-store" }); if (r.ok) await c.put(u, r); }
      for (const g of grupos) await reg.put("grupo/" + g, new Response(JSON.stringify({ versao: VERSAO, data: Date.now() }), { headers: { "content-type": "application/json" } }));
    } catch {
      return; // sem internet agora: continua com a versão guardada e tenta na próxima vez
    }
  }
  await Promise.all(antigos.map((n) => caches.delete(n)));
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const guardado = await caches.match(req, { ignoreSearch: true });
    if (guardado) return guardado;
    try {
      return await fetch(req);
    } catch (err) {
      // sem internet e a página não foi guardada: tenta a versão "pasta/" de "pasta/index.html"
      if (req.mode === "navigate") {
        const url = new URL(req.url);
        const alt = await caches.match(url.pathname.endsWith("/") ? url.href + "index.html" : url.href + "/");
        if (alt) return alt;
      }
      throw err;
    }
  })());
});
