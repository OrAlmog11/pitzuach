const CACHE_NAME = 'pitzuach-v4';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './styles/tokens.css',
  './styles/main.css',
  './src/app.js',
  './src/state/store.js',
  './src/data/levels.js',
  './src/data/principles.js',
  './src/data/questions.js',
  './src/data/questions-level1.js',
  './src/data/questions-level2.js',
  './src/data/questions-level3.js',
  './src/data/questions-level4.js',
  './src/data/questions-level5.js',
  './src/data/questions-se-os.js',
  './src/data/questions-se-oop.js',
  './src/data/questions-se-netsec.js',
  './src/components/icons.js',
  './src/components/diagrams.js',
  './src/components/qrcode.js',
  './src/components/visualizers.js',
  './src/ui/homeView.js',
  './src/ui/questionView.js',
  './src/ui/principlesView.js',
  './src/ui/settingsModal.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Cache-first for same-origin app assets with background update
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
    return;
  }

  // Runtime cache for Google Fonts so typography also works offline after first load
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => new Response('', { status: 503 }));
      })
    );
  }
});
