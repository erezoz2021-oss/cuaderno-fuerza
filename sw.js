// Permite usar la app sin conexión (gimnasio sin cobertura).
// Al cambiar la app, sube VERSION para que el móvil descargue la nueva.
const VERSION = "fuerza-v13";
const IMAGENES = "fuerza-img";   // imágenes de ejercicios: se conservan entre versiones
const FOTOS = "fuerza-fotos";    // tus fotos: las guarda la propia app
const ARCHIVOS = ["./", "index.html", "manifest.json", "icono-192.png", "icono-512.png", "img/pasos.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => ![VERSION, IMAGENES, FOTOS].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const guardar = (nombre, req, resp) => {
  if (resp.ok || resp.type === "opaque") { const c2 = resp.clone(); caches.open(nombre).then(c => c.put(req, c2)); }
  return resp;
};

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // la sincronización con GitHub siempre va por internet: nunca se sirve guardada
  if (url.hostname === "api.github.com") return;
  if (e.request.mode === "navigate") {
    // la página: primero internet (para recibir mejoras); sin conexión o con cobertura muy mala (más de 4 s), la guardada
    const red = fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put("index.html", copia)); } return r; });
    e.respondWith(
      Promise.race([red, new Promise(ok => setTimeout(ok, 4000))])
        .then(r => r || caches.match("index.html").then(c => c || red))
        .catch(() => caches.match("index.html"))
    );
    return;
  }
  const esImagen = e.request.destination === "image" || /\.(png|jpe?g|webp|gif)$/i.test(url.pathname);
  // fuera de esta web solo se guardan imágenes (p. ej. la comprobación de vídeos de YouTube va siempre por internet)
  if (url.origin !== self.location.origin && !esImagen) return;
  if (url.pathname.endsWith("/img/pasos.js") || url.pathname.endsWith("/img/dibujos.json")) {
    // textos que cambian con la app: primero internet, sin conexión lo guardado
    e.respondWith(fetch(e.request).then(r => guardar(VERSION, e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // imágenes, iconos y fuentes: primero lo guardado; lo nuevo se guarda al vuelo
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => guardar(esImagen ? IMAGENES : VERSION, e.request, resp)))
  );
});
