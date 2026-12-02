// Permite usar la app sin conexión (gimnasio sin cobertura).
// Al cambiar la app, sube VERSION para que el móvil descargue la nueva.
const VERSION = "fuerza-v2";
const ARCHIVOS = ["./", "index.html", "manifest.json", "icono-192.png", "icono-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    // la página: primero internet (para recibir mejoras); sin conexión, la guardada
    e.respondWith(
      fetch(e.request)
        .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put("index.html", copia)); return r; })
        .catch(() => caches.match("index.html"))
    );
  } else {
    // iconos, manifiesto y fuentes: primero lo guardado; lo nuevo se guarda al vuelo
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => {
        if (resp.ok || resp.type === "opaque") { const c2 = resp.clone(); caches.open(VERSION).then(c => c.put(e.request, c2)); }
        return resp;
      }))
    );
  }
});
