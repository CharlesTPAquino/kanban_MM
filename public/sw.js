const CACHE_NAME = 'kanban-insumos-v1';
const URLS_TO_CACHE = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/src/scripts/kanban-system.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => key !== CACHE_NAME && caches.delete(key)))
    )
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const isGET = request.method === 'GET';

  // Bypass non-GET and API calls for now (no offline for API)
  if (!isGET || request.url.includes('/api/')) {
    return; // default network
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const url = new URL(request.url);
      const isSameOrigin = url.origin === self.origin || url.origin === self.location.origin;

      const networkPromise = fetch(request)
        .then((response) => {
          if (isSameOrigin && response && response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached);

      // Stale-while-revalidate
      return cached || networkPromise;
    })
  );
});
