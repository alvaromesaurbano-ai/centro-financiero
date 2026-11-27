/* Service worker de Centro Financiero.
 * Sólo almacena en caché los ARCHIVOS DE LA APLICACIÓN (HTML, JS, CSS, iconos)
 * para que abra sin conexión. Nunca intercepta ni guarda datos financieros: éstos
 * viven en IndexedDB y no pasan por la red.
 * __VERSION__ y __ASSETS__ se sustituyen al compilar (tools/build.mjs). */
const CACHE = 'cf-2.2.0-f56dbf4d19';
const ASSETS = ["./","index.html","app.49675126e9.js","app.267315ad7b.css","manifest.webmanifest","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  // no se activa solo: la aplicación pregunta antes de actualizar (evita mezclar versiones)
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('cf-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'VERSION') event.source?.postMessage({ type: 'VERSION', cache: CACHE });
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // la aplicación es de una sola página: sin red, se sirve la versión en caché
    event.respondWith(fetch(req).catch(() => caches.match('index.html', { ignoreSearch: true })));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
