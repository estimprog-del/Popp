// ============================================================
// Popp! · Service Worker
// Estrategia Cache-First: el juego funciona 100 % offline
// tras la primera visita. Sube CACHE_VERSION al publicar.
// ============================================================

const CACHE_VERSION = 'popp-v1.3.1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/main.js',
  './js/config.js',
  './js/storage.js',
  './js/audio.js',
  './js/input.js',
  './js/backgrounds.js',
  './js/entities.js',
  './js/renderer.js',
  './js/levels.js',
  './js/game.js',
  './js/ui.js',
  './js/visits.js',
  './js/pwa.js',
  './js/haptics.js',
  './js/i18n.js',
  './js/sharecard.js',
  './js/rng.js',
  './js/ads-config.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

self.addEventListener('install', (event) => {
  // Se añade ?v= para saltar cachés intermedias (CDN de Pages) durante la
  // instalación; las peticiones normales se resuelven con ignoreSearch.
  const precache = APP_SHELL.map((url) => `${url}${url.includes('?') ? '&' : '?'}v=${CACHE_VERSION}`);
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // Un asset opcional ausente (p. ej. js/ads-config.js sin generar) no
      // debe impedir que el Service Worker se instale y actualice la app.
      const results = await Promise.allSettled(precache.map((url) => cache.add(url)));
      results.forEach((r, i) => {
        if (r.status === 'rejected') console.warn('[SW] No se pudo precachear:', precache[i]);
      });
    }),
  );
});

// La actualización NO se activa sola: nunca interrumpe una partida en curso.
// El menú principal muestra el aviso y envía SKIP_WAITING al pulsar "Actualizar".
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // terceros: sin caché

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') return caches.match('./index.html', { ignoreSearch: true });
          return new Response('', { status: 504, statusText: 'Offline' });
        });
    }),
  );
});
