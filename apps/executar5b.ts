// Componentes da parte 5b: câmera, vídeo, mapa, sensores, conexão com placas e projeto Scratch.
// Ficam aqui para o executar.ts não crescer demais. Só usam os tipos de lá.

import PseudoAPI, { PTable, toJS, type Value } from "../src/index.js";
import { tostr } from "../src/values.js";
import type { Instancia } from "./executar.js";

type Comum = (p: string) => void;
const T = (lang: string, pt: string, en: string, es: string) => (lang === "en" ? en : lang === "es" ? es : pt);
const num = (v: Value, d = 0) => (typeof v === "number" ? v : v === undefined ? d : Number(v));

/** Carregadores preguiçosos (o host diz como carregar bibliotecas grandes, como o Leaflet do mapa). */
export const Carregadores: { mapa: null | (() => any) } = { mapa: null };

/** Espaço reservado no montador (não abre câmera nem baixa mapa enquanto desenha). */
function reservado(icone: string, texto: string): HTMLElement {
  const d = document.createElement("div");
  d.className = "pza-reservado";
  d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icone}"/></svg>`;
  const s = document.createElement("span");
  s.textContent = texto;
  d.append(s);
  return d;
}

function falha(el: HTMLElement, texto: string) {
  el.querySelector(".pza-aviso-comp")?.remove();
  const d = document.createElement("div");
  d.className = "pza-aviso-comp";
  d.textContent = texto;
  el.append(d);
}

/** Evento repetido muitas vezes (sensores): no máximo ~15 por segundo. */
function limitador(fn: () => void, ms = 66) {
  let ult = 0, pend = false;
  return () => {
    const agora = performance.now();
    if (agora - ult >= ms) { ult = agora; fn(); return; }
    if (pend) return;
    pend = true;
    setTimeout(() => { pend = false; ult = performance.now(); fn(); }, ms - (agora - ult));
  };
}

/** No iPhone, sensores de movimento precisam de permissão pedida num toque. */
async function pedirPermissaoMovimento(): Promise<boolean> {
  const DM: any = (globalThis as any).DeviceMotionEvent, DO: any = (globalThis as any).DeviceOrientationEvent;
  try {
    if (DM?.requestPermission) { const r = await DM.requestPermission(); if (r !== "granted") return false; }
    if (DO?.requestPermission) { const r = await DO.requestPermission(); if (r !== "granted") return false; }
    return true;
  } catch { return false; }
}
function permissaoNoPrimeiroToque(raiz: HTMLElement) {
  const DM: any = (globalThis as any).DeviceMotionEvent;
  if (!DM?.requestPermission) return;
  const f = () => { pedirPermissaoMovimento(); raiz.removeEventListener("pointerdown", f); };
  raiz.addEventListener("pointerdown", f);
}

function erroCamera(e: any, lang: string): string {
  const n = e?.name ?? "";
  if (n === "NotAllowedError") return T(lang, "A câmera foi bloqueada. Permita o uso da câmera no navegador.", "Camera blocked. Allow camera access in the browser.", "La cámara fue bloqueada. Permite usar la cámara en el navegador.");
  if (n === "NotFoundError") return T(lang, "Não achei câmera neste aparelho.", "No camera found on this device.", "No encontré cámara en este dispositivo.");
  if (!navigator.mediaDevices?.getUserMedia) return T(lang, "Este navegador (ou esta página) não deixa usar a câmera. Abra o app exportado em https ou no próprio aparelho.", "This browser (or page) can't use the camera. Open the exported app over https or on the device.", "Este navegador (o esta página) no permite usar la cámara. Abre la app exportada en https o en el dispositivo.");
  return String(e?.message ?? e);
}

// ============================================================
// Componentes visíveis
// ============================================================
export function montar5b(inst: Instancia, comum: Comum): HTMLElement | null {
  const { def, ctx } = inst;
  const V = inst.valores;
  const rodando = ctx.modo === "rodar";
  const L = ctx.lang;
  const caixa = (cls: string) => { const d = document.createElement("div"); d.className = "pza-caixa-midia " + cls; return d; };
  const raio = (el: HTMLElement, p: string) => { if (p === "radius") el.style.borderRadius = V.radius ? `${V.radius}px` : ""; };

  switch (def.id) {
    // ---------------- Câmera ----------------
    case "Camera": {
      const el = caixa("pza-camera");
      if (!rodando) { el.append(reservado(def.icone, T(L, "Câmera", "Camera", "Cámara"))); inst.atualizar = (p) => { comum(p); raio(el, p); }; return el; }
      const video = document.createElement("video");
      video.playsInline = true; video.muted = true; video.autoplay = true;
      el.append(video);
      let stream: MediaStream | null = null;
      const parar = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null; };
      const ligar = async () => {
        parar();
        if (!V.on) return;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: V.facing === "frontal" ? "user" : "environment" }, audio: false });
          video.srcObject = stream;
          el.querySelector(".pza-aviso-comp")?.remove();
        } catch (e) { falha(el, erroCamera(e, L)); }
      };
      inst.atualizar = (p) => {
        comum(p); raio(el, p);
        if (p === "mirror") video.style.transform = V.mirror ? "scaleX(-1)" : "";
        if (p === "on" || p === "facing") ligar();
      };
      el.addEventListener("click", () => ctx.emitir("clicked", inst));
      inst.metodo("photo", () => {
        if (!video.videoWidth) throw new Error(T(L, "a câmera ainda não está pronta (ou foi bloqueada).", "the camera is not ready yet (or was blocked).", "la cámara aún no está lista (o fue bloqueada)."));
        const c = document.createElement("canvas");
        const max = 1024, s = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
        c.width = Math.round(video.videoWidth * s); c.height = Math.round(video.videoHeight * s);
        const g = c.getContext("2d")!;
        if (V.mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
        g.drawImage(video, 0, 0, c.width, c.height);
        return c.toDataURL("image/jpeg", 0.85);
      });
      inst.metodo("switch", () => { V.facing = V.facing === "frontal" ? "traseira" : "frontal"; return ligar(); });
      inst.destruir = parar;
      return el;
    }

    // ---------------- Vídeo ----------------
    case "VideoPlayer": {
      const el = caixa("pza-video");
      const video = document.createElement("video");
      video.playsInline = true;
      el.append(video);
      if (!rodando) video.style.pointerEvents = "none";
      let gravador: MediaRecorder | null = null;
      let urlGravada = "";
      const fonte = () => {
        if (!V.source) { video.removeAttribute("src"); video.load(); return; }
        const u = ctx.recurso(V.source);
        if (video.getAttribute("src") !== u) video.src = u;
      };
      inst.atualizar = (p) => {
        comum(p); raio(el, p);
        if (p === "source") fonte();
        if (p === "controls") video.controls = !!V.controls;
        if (p === "repeat") video.loop = !!V.repeat;
        if (p === "muted") video.muted = !!V.muted;
        if (p === "volume") video.volume = Math.max(0, Math.min(1, num(V.volume, 80) / 100));
      };
      if (!rodando && !V.source) { video.style.display = "none"; el.append(reservado(def.icone, T(L, "Vídeo", "Video", "Video"))); }
      video.addEventListener("ended", () => ctx.emitir("finished", inst));
      inst.metodo("play", () => { fonte(); return video.play().catch(() => {}); });
      inst.metodo("pause", () => { video.pause(); });
      inst.metodo("stop", () => { video.pause(); video.currentTime = 0; });
      inst.metodo("record", async (a) => {
        if (gravador) throw new Error(T(L, "já está gravando.", "already recording.", "ya está grabando."));
        if (typeof MediaRecorder === "undefined") throw new Error(T(L, "este navegador não grava vídeo.", "this browser can't record video.", "este navegador no graba video."));
        const seg = Math.max(1, Math.min(num(a[0], V.max_seconds), num(V.max_seconds, 10)));
        let stream: MediaStream;
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: V.facing === "frontal" ? "user" : "environment", width: { ideal: 640 } }, audio: true }); }
        catch (e) { throw new Error(erroCamera(e, L)); }
        const tipos = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
        const mime = tipos.find((t) => MediaRecorder.isTypeSupported?.(t)) ?? "";
        const partes: Blob[] = [];
        const g = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 800_000 } : undefined);
        gravador = g;
        V.recording = true;
        video.removeAttribute("src");
        video.srcObject = stream;
        video.muted = true;
        video.play().catch(() => {});
        g.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
        const pronto = new Promise<void>((ok) => (g.onstop = () => ok()));
        g.start(250);
        const limite = setTimeout(() => { if (g.state !== "inactive") g.stop(); }, seg * 1000);
        await pronto;
        clearTimeout(limite);
        stream.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
        video.muted = !!V.muted;
        gravador = null;
        V.recording = false;
        if (urlGravada) URL.revokeObjectURL(urlGravada);
        urlGravada = URL.createObjectURL(new Blob(partes, { type: g.mimeType || "video/webm" }));
        V.source = urlGravada;
        fonte();
      });
      inst.metodo("stop_recording", () => { if (gravador && gravador.state !== "inactive") gravador.stop(); });
      inst.destruir = () => { if (gravador && gravador.state !== "inactive") gravador.stop(); video.pause(); if (urlGravada) URL.revokeObjectURL(urlGravada); };
      return el;
    }

    // ---------------- Mapa (Leaflet + OpenStreetMap) ----------------
    case "Map": {
      const el = caixa("pza-mapa");
      if (!rodando) { el.append(reservado(def.icone, T(L, "Mapa (aparece ao rodar, com internet)", "Map (shows when running, online)", "Mapa (aparece al ejecutar, con internet)"))); inst.atualizar = (p) => { comum(p); raio(el, p); }; return el; }
      const Lf: any = (globalThis as any).L ?? Carregadores.mapa?.();
      const area = document.createElement("div");
      area.style.cssText = "position:absolute;inset:0";
      el.append(area);
      inst.metodo("distance", (a) => distancia(num(a[0]), num(a[1]), num(a[2]), num(a[3])));
      if (!Lf) {
        const msg = T(L, "Não consegui carregar o mapa.", "Could not load the map.", "No pude cargar el mapa.");
        falha(el, msg);
        for (const m of ["center", "marker", "clear_markers", "line"]) inst.metodo(m, () => { throw new Error(msg); });
        inst.atualizar = (p) => { comum(p); raio(el, p); };
        return el;
      }
      let mapa: any = null;
      const marcas: any[] = [];
      const criar = () => {
        if (mapa) return mapa;
        mapa = Lf.map(area, { zoomControl: true, attributionControl: true }).setView([num(V.latitude), num(V.longitude)], num(V.zoom, 13));
        Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(mapa);
        mapa.on("click", (e: any) => { V.touch_lat = e.latlng.lat; V.touch_lon = e.latlng.lng; ctx.emitir("touched", inst); });
        mapa.on("moveend", () => { const c = mapa.getCenter(); V.latitude = c.lat; V.longitude = c.lng; V.zoom = mapa.getZoom(); });
        return mapa;
      };
      // o Leaflet precisa que a área já tenha tamanho
      requestAnimationFrame(() => { criar(); mapa.invalidateSize(); });
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => mapa?.invalidateSize()) : null;
      ro?.observe(el);
      inst.atualizar = (p) => {
        comum(p); raio(el, p);
        if ((p === "latitude" || p === "longitude" || p === "zoom") && mapa) mapa.setView([num(V.latitude), num(V.longitude)], num(V.zoom, 13));
      };
      inst.metodo("center", (a) => { criar().setView([num(a[0]), num(a[1])], a[2] === undefined ? mapa.getZoom() : num(a[2])); });
      inst.metodo("marker", (a) => {
        const cor = a[3] === undefined ? "#e53935" : ctx.cor(a[3]);
        const m = Lf.circleMarker([num(a[0]), num(a[1])], { radius: 10, color: "#fff", weight: 3, fillColor: cor, fillOpacity: 0.95 }).addTo(criar());
        const texto = a[2] === undefined ? "" : tostr(a[2]);
        if (texto) m.bindTooltip(texto);
        m.on("click", (e: any) => { Lf.DomEvent.stopPropagation(e); V.selection = texto; ctx.emitir("selected", inst); });
        marcas.push(m);
      });
      inst.metodo("clear_markers", () => { for (const m of marcas.splice(0)) m.remove(); });
      inst.metodo("line", (a) => { marcas.push(Lf.polyline([[num(a[0]), num(a[1])], [num(a[2]), num(a[3])]], { color: "#4c5bd4", weight: 4 }).addTo(criar())); });
      inst.destruir = () => { ro?.disconnect(); mapa?.remove(); mapa = null; };
      return el;
    }

    // ---------------- Projeto Scratch (TurboWarp Packager) ----------------
    case "ScratchProject": {
      const el = caixa("pza-scratch");
      if (!rodando) { el.append(reservado(def.icone, V.file ? `Scratch: ${V.file}` : T(L, "Projeto Scratch (escolha o arquivo do Packager)", "Scratch project (choose the Packager file)", "Proyecto Scratch (elige el archivo del Packager)"))); inst.atualizar = (p) => { comum(p); raio(el, p); }; return el; }
      const ifr = document.createElement("iframe");
      ifr.title = "Scratch";
      ifr.setAttribute("allow", "autoplay; fullscreen; gamepad; microphone; camera");
      ifr.style.cssText = "border:0;position:absolute;inset:0;width:100%;height:100%";
      el.append(ifr);
      let vm: any = null;
      let enviando = false;
      const pronto: Promise<any> = new Promise((ok) => {
        ifr.addEventListener("load", () => {
          // espera o Packager criar a VM (window.vm ou scaffolding.vm)
          let n = 0;
          const procura = () => {
            const w: any = ifr.contentWindow;
            const achada = w?.vm ?? w?.scaffolding?.vm;
            if (achada?.runtime) { vm = achada; ligarMensagens(); ok(vm); return; }
            if (++n > 200) { falha(el, T(L, "Este arquivo não parece ser do TurboWarp Packager (não achei o projeto).", "This file doesn't look like a TurboWarp Packager export.", "Este archivo no parece del TurboWarp Packager.")); ok(null); return; }
            setTimeout(procura, 50);
          };
          procura();
        });
      });
      const ligarMensagens = () => {
        const rt = vm.runtime;
        const orig = rt.startHats.bind(rt);
        rt.startHats = (op: string, campos: any, alvo: any) => {
          if (!enviando && op === "event_whenbroadcastreceived" && campos?.BROADCAST_OPTION !== undefined) {
            const msg = String(campos.BROADCAST_OPTION);
            ctx.emitirEmFila("received", inst, () => { V.last_message = msg; });
          }
          return orig(op, campos, alvo);
        };
      };
      const carregar = () => {
        const url = V.file ? ctx.recurso(V.file) : "";
        if (!url) { falha(el, T(L, "Escolha o arquivo .html do TurboWarp Packager na propriedade arquivo.", "Choose the TurboWarp Packager .html file in the file property.", "Elige el archivo .html del TurboWarp Packager en la propiedad archivo.")); return; }
        ifr.srcdoc = htmlDeDataURL(url);
      };
      const precisa = async () => { const v = vm ?? (await pronto); if (!v) throw new Error(T(L, "o projeto Scratch não carregou.", "the Scratch project didn't load.", "el proyecto Scratch no cargó.")); return v; };
      const variavel = (v: any, nome: string) => {
        const alvos = [v.runtime.getTargetForStage(), ...v.runtime.targets.filter((t: any) => !t.isStage && t.isOriginal)];
        for (const t of alvos) {
          const x = t?.lookupVariableByNameAndType?.(nome, "") ?? t?.lookupVariableByNameAndType?.(nome, "list");
          if (x) return x;
        }
        throw new Error(T(L, `não existe a variável "${nome}" no projeto Scratch.`, `there's no variable "${nome}" in the Scratch project.`, `no existe la variable "${nome}" en el proyecto Scratch.`));
      };
      inst.atualizar = (p) => { comum(p); raio(el, p); if (p === "file") carregar(); };
      inst.metodo("start", async () => { (await precisa()).greenFlag(); });
      inst.metodo("stop", async () => { (await precisa()).stopAll(); });
      inst.metodo("broadcast", async (a) => {
        const v = await precisa();
        enviando = true;
        try { v.runtime.startHats("event_whenbroadcastreceived", { BROADCAST_OPTION: tostr(a[0]) }); } finally { enviando = false; }
      });
      inst.metodo("get_var", async (a) => {
        const x = variavel(await precisa(), tostr(a[0]));
        return Array.isArray(x.value) ? PTable.fromArray(x.value.slice()) : x.value;
      });
      inst.metodo("set_var", async (a) => {
        const x = variavel(await precisa(), tostr(a[0]));
        const val = a[1] instanceof PTable ? (toJS(a[1]) as any[]) : a[1] === undefined ? "" : typeof a[1] === "boolean" ? String(a[1]) : a[1];
        x.value = val;
        if (x.isCloud) (await precisa()).runtime.ioDevices?.cloud?.requestUpdateVariable?.(x.name, x.value);
      });
      inst.destruir = () => { try { vm?.stopAll(); } catch { /* ok */ } ifr.srcdoc = ""; };
      return el;
    }
  }
  return null;
}

/** Texto de um data: URL (o arquivo do Packager vem como data:text/html;base64,...). */
export function htmlDeDataURL(url: string): string {
  if (!url.startsWith("data:")) return `<!doctype html><meta charset="utf-8"><iframe src="${url.replace(/"/g, "&quot;")}" style="border:0;position:fixed;inset:0;width:100%;height:100%"></iframe>`;
  const i = url.indexOf(",");
  const cab = url.slice(0, i), dados = url.slice(i + 1);
  if (/;base64/.test(cab)) {
    const bin = atob(dados);
    const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
    return new TextDecoder().decode(bytes);
  }
  return decodeURIComponent(dados);
}

/** Distância em metros entre dois pontos (fórmula de haversine). */
export function distancia(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10;
}

// ============================================================
// Componentes não visíveis: sensores e conexão
// ============================================================
export function montarInvisivel5b(inst: Instancia): boolean {
  const { def, ctx } = inst;
  const V = inst.valores;
  const rodando = ctx.modo === "rodar";
  const L = ctx.lang;
  switch (def.id) {
    // ---------------- Acelerômetro, inclinação e chacoalhar ----------------
    case "Accelerometer": {
      const mudou = limitador(() => ctx.emitir("changed", inst));
      let ultimoChacoalho = 0;
      const movimento = (e: DeviceMotionEvent) => {
        const a = e.accelerationIncludingGravity;
        if (!a) return;
        V.x = Math.round((a.x ?? 0) * 100) / 100; V.y = Math.round((a.y ?? 0) * 100) / 100; V.z = Math.round((a.z ?? 0) * 100) / 100;
        const forca = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
        const agora = performance.now();
        if (forca > 9.8 + num(V.sensitivity, 15) && agora - ultimoChacoalho > 700) { ultimoChacoalho = agora; ctx.emitir("shaken", inst); }
        mudou();
      };
      const orientacao = (e: DeviceOrientationEvent) => {
        V.tilt_forward = Math.round(e.beta ?? 0);
        V.tilt_side = Math.round(e.gamma ?? 0);
        mudou();
      };
      const ligar = () => {
        removeEventListener("devicemotion", movimento); removeEventListener("deviceorientation", orientacao);
        if (!rodando || !V.on) return;
        addEventListener("devicemotion", movimento); addEventListener("deviceorientation", orientacao);
        permissaoNoPrimeiroToque(ctx.raizApp);
      };
      inst.atualizar = (p) => { if (p === "on") ligar(); };
      inst.metodo("request_permission", () => pedirPermissaoMovimento());
      inst.destruir = () => { removeEventListener("devicemotion", movimento); removeEventListener("deviceorientation", orientacao); };
      return true;
    }

    // ---------------- Localização (GPS) ----------------
    case "LocationSensor": {
      let id: number | null = null;
      const ligar = () => {
        if (id !== null) navigator.geolocation?.clearWatch(id);
        id = null;
        if (!rodando || !V.on) return;
        if (!navigator.geolocation) return;
        id = navigator.geolocation.watchPosition((pos) => {
          const c = pos.coords;
          Object.assign(V, { latitude: c.latitude, longitude: c.longitude, accuracy: Math.round(c.accuracy), altitude: c.altitude ?? 0, speed: c.speed ?? 0, has_position: true });
          ctx.emitir("changed", inst);
        }, (e) => {
          if (e.code === 1) ctx.toast(T(L, "A localização foi bloqueada. Permita no navegador.", "Location blocked. Allow it in the browser.", "La ubicación fue bloqueada. Permítela en el navegador."));
        }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
      };
      inst.atualizar = (p) => { if (p === "on") ligar(); };
      inst.destruir = () => { if (id !== null) navigator.geolocation?.clearWatch(id); };
      return true;
    }

    // ---------------- Microfone (volume) ----------------
    case "SoundSensor": {
      let stream: MediaStream | null = null, ac: AudioContext | null = null, raf = 0, acima = false;
      const mudou = limitador(() => ctx.emitir("changed", inst), 100);
      const parar = () => { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); ac?.close().catch(() => {}); stream = null; ac = null; };
      const ligar = async () => {
        parar();
        if (!rodando || !V.on) return;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        } catch (e: any) {
          ctx.toast(e?.name === "NotAllowedError" ? T(L, "O microfone foi bloqueado. Permita no navegador.", "Microphone blocked. Allow it in the browser.", "El micrófono fue bloqueado. Permítelo en el navegador.") : T(L, "Não consegui usar o microfone.", "Could not use the microphone.", "No pude usar el micrófono."));
          return;
        }
        ac = new AudioContext();
        const an = ac.createAnalyser();
        an.fftSize = 1024;
        ac.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        const ler = () => {
          an.getFloatTimeDomainData(buf);
          let soma = 0;
          for (const x of buf) soma += x * x;
          const rms = Math.sqrt(soma / buf.length);
          // escala de 0 a 100 (dB de -60 a 0)
          const db = 20 * Math.log10(Math.max(rms, 1e-6));
          const nivel = Math.max(0, Math.min(100, Math.round(((db + 60) / 60) * 100)));
          if (nivel !== V.level) { V.level = nivel; mudou(); }
          const passou = nivel >= num(V.threshold, 60);
          if (passou && !acima) ctx.emitir("loud", inst);
          acima = passou;
          raf = requestAnimationFrame(ler);
        };
        ler();
      };
      inst.atualizar = (p) => { if (p === "on") ligar(); };
      inst.destruir = parar;
      return true;
    }

    // ---------------- Bússola ----------------
    case "Compass": {
      const mudou = limitador(() => ctx.emitir("changed", inst), 100);
      const ev = (e: any) => {
        let h: number | null = null;
        if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
        else if (e.absolute && typeof e.alpha === "number") h = (360 - e.alpha) % 360;
        if (h === null) return;
        V.available = true;
        const r = Math.round(h);
        if (r !== V.heading) { V.heading = r; mudou(); }
      };
      const nome = "ondeviceorientationabsolute" in globalThis ? "deviceorientationabsolute" : "deviceorientation";
      const ligar = () => {
        removeEventListener(nome, ev);
        if (!rodando || !V.on) return;
        addEventListener(nome, ev);
        permissaoNoPrimeiroToque(ctx.raizApp);
      };
      inst.atualizar = (p) => { if (p === "on") ligar(); };
      inst.metodo("request_permission", () => pedirPermissaoMovimento());
      inst.destruir = () => removeEventListener(nome, ev);
      return true;
    }

    // ---------------- Conexão: Arduino (USB), ESP32 e micro:bit (Bluetooth) ----------------
    case "Connection": {
      const con = new ConexaoPlaca(L, (linha) => ctx.emitirEmFila("received", inst, () => { V.last_line = linha; }), (ok) => {
        V.connected = ok;
        ctx.emitir(ok ? "connected" : "disconnected", inst);
      });
      inst.metodo("connect", () => con.conectar(V.board, num(V.baud, 9600)));
      inst.metodo("disconnect", () => con.desconectar());
      inst.metodo("send", (a) => con.enviar(a[0] === undefined ? "" : tostr(a[0])));
      inst.destruir = () => { con.desconectar(); };
      return true;
    }
  }
  return false;
}

// ------------------------------------------------------------
// Conexão com placas: troca linhas de texto
// ------------------------------------------------------------
/** UART do Bluetooth (Nordic UART; a micro:bit usa os mesmos números com papéis trocados). */
export const UART_BLE = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";

export class ConexaoPlaca {
  private escrever: ((t: string) => Promise<void>) | null = null;
  private fechar: (() => Promise<void>) | null = null;
  private resto = "";
  constructor(private lang: string, private aoReceber: (linha: string) => void, private aoMudar: (conectado: boolean) => void) {}

  get conectado() { return !!this.escrever; }

  /** Junta pedaços recebidos e entrega linha por linha. */
  receber(texto: string) {
    this.resto += texto;
    let i: number;
    while ((i = this.resto.search(/\r?\n/)) >= 0) {
      const linha = this.resto.slice(0, i);
      this.resto = this.resto.slice(i + (this.resto[i] === "\r" ? 2 : 1));
      this.aoReceber(linha);
    }
    if (this.resto.length > 4096) this.resto = this.resto.slice(-4096);
  }

  async conectar(placa: string, baud: number) {
    if (this.conectado) await this.desconectar();
    if (placa === "arduino") return this.serial(baud);
    return this.bluetooth(placa);
  }

  private async serial(baud: number) {
    const S: any = (navigator as any).serial;
    if (!S) throw new Error(T(this.lang, "este navegador não tem Web Serial (USB). Use Chrome ou Edge no computador.", "this browser has no Web Serial (USB). Use Chrome or Edge on a computer.", "este navegador no tiene Web Serial (USB). Usa Chrome o Edge en la computadora."));
    let porta: any;
    try { porta = await S.requestPort(); } catch { throw new Error(T(this.lang, "nenhuma placa foi escolhida.", "no board was chosen.", "no se eligió ninguna placa.")); }
    await porta.open({ baudRate: baud || 9600 });
    const dec = new TextDecoder();
    const enc = new TextEncoder();
    const leitor = porta.readable.getReader();
    const escritor = porta.writable.getWriter();
    let aberto = true;
    (async () => {
      try {
        while (aberto) {
          const { value, done } = await leitor.read();
          if (done) break;
          if (value) this.receber(dec.decode(value, { stream: true }));
        }
      } catch { /* placa desligada */ }
      if (aberto) { aberto = false; this.escrever = null; this.aoMudar(false); }
    })();
    this.escrever = (t) => escritor.write(enc.encode(t));
    this.fechar = async () => {
      aberto = false;
      try { await leitor.cancel(); } catch { /* ok */ }
      try { leitor.releaseLock(); escritor.releaseLock(); await porta.close(); } catch { /* ok */ }
    };
    S.addEventListener?.("disconnect", (e: any) => { if (e.target === porta && aberto) { aberto = false; this.escrever = null; this.aoMudar(false); } });
    this.aoMudar(true);
  }

  private async bluetooth(placa: string) {
    const B: any = (navigator as any).bluetooth;
    if (!B) throw new Error(T(this.lang, "este navegador não tem Bluetooth. Use Chrome no Android ou no computador (o iPhone não tem).", "this browser has no Bluetooth. Use Chrome on Android or a computer (iPhone doesn't support it).", "este navegador no tiene Bluetooth. Usa Chrome en Android o en la computadora (el iPhone no lo tiene)."));
    const filtros = placa === "microbit" ? [{ namePrefix: "BBC micro:bit" }] : [{ services: [UART_BLE] }];
    let dispositivo: any;
    try { dispositivo = await B.requestDevice({ filters: filtros, optionalServices: [UART_BLE] }); }
    catch { throw new Error(T(this.lang, "nenhuma placa foi escolhida.", "no board was chosen.", "no se eligió ninguna placa.")); }
    const servidor = await dispositivo.gatt.connect();
    const servico = await servidor.getPrimaryService(UART_BLE);
    const cars: any[] = await servico.getCharacteristics();
    // quem avisa (notify/indicate) é a entrada; quem aceita escrita é a saída
    const entrada = cars.find((c) => c.properties.notify || c.properties.indicate);
    const saida = cars.find((c) => c !== entrada && (c.properties.write || c.properties.writeWithoutResponse));
    if (!entrada || !saida) throw new Error(T(this.lang, "a placa não tem o serviço UART do Bluetooth.", "the board has no Bluetooth UART service.", "la placa no tiene el servicio UART de Bluetooth."));
    const dec = new TextDecoder(), enc = new TextEncoder();
    await entrada.startNotifications();
    entrada.addEventListener("characteristicvaluechanged", (e: any) => this.receber(dec.decode(e.target.value)));
    const fim = () => { if (this.escrever) { this.escrever = null; this.aoMudar(false); } };
    dispositivo.addEventListener("gattserverdisconnected", fim);
    this.escrever = async (t) => {
      const bytes = enc.encode(t);
      // pacotes de até 20 bytes (limite do Bluetooth em muitas placas)
      for (let i = 0; i < bytes.length; i += 20) {
        const parte = bytes.slice(i, i + 20);
        if (saida.properties.writeWithoutResponse && saida.writeValueWithoutResponse) await saida.writeValueWithoutResponse(parte);
        else await saida.writeValue(parte);
      }
    };
    this.fechar = async () => { dispositivo.removeEventListener("gattserverdisconnected", fim); try { dispositivo.gatt.disconnect(); } catch { /* ok */ } };
    this.aoMudar(true);
  }

  async enviar(texto: string) {
    if (!this.escrever) throw new Error(T(this.lang, "a placa não está conectada. Use conectar() antes.", "the board is not connected. Call connect() first.", "la placa no está conectada. Usa conectar() antes."));
    await this.escrever(texto + "\n");
  }

  async desconectar() {
    const f = this.fechar;
    this.fechar = null;
    const estava = !!this.escrever;
    this.escrever = null;
    this.resto = "";
    if (f) await f();
    if (estava) this.aoMudar(false);
  }
}
