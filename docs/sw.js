/* sw.js — Service Worker PWA para Astro Souvenir (funcionamiento offline + actualizaciones limpias) */
const CACHE_NAME = "astro-souvenir-pwa-v20261211r4";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./privacidad.html",
  "./manifest.webmanifest",
  "./styles.css?v=20261211r4",
  "./offline_engine.js?v=20261211r4",
  "./wheel.js?v=20261211r4",
  "./tutorial.js?v=20261211r4",
  "./ai-chat.js?v=20261211r4",
  "./cloud-sync.js?v=20261211r4",
  "./app.js?v=20261211r4",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("astro-souvenir-pwa-") && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Nunca interceptar llamadas externas (Firebase Auth, Firestore, Cloudflare AI Worker, Google)
  if (url.origin !== self.location.origin) return;

  // Navegación HTML: Network-First para recibir despliegues nuevos, con respaldo offline instantáneo
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }

  // Recursos estáticos propios: Cache-First con actualización en segundo plano
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => null);

      return cached || networkFetch;
    })
  );
});
