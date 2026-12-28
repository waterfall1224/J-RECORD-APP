const CACHE = 'jrecord-pwa-v4.1';
const BASE = '/J-RECORD-APP/';
const ASSETS = [
  BASE,
  BASE + 'index.html',
  BASE + 'manifest.webmanifest',
  BASE + 'icon-192.png',
  BASE + 'icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(ASSETS.map(url =>
      new Request(url, { cache: 'reload' })
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('jrecord-pwa-') && key !== CACHE) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' ||
      !req.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const c = await caches.open(CACHE);

    if (req.mode === 'navigate') {
      try {
        const r = await fetch(BASE + 'index.html', {
          cache: 'no-cache'
        });
        if (r.ok) {
          await c.put(BASE + 'index.html', r.clone());
          return r;
        }
      } catch {}
      return (await c.match(BASE + 'index.html'))
        || Response.error();
    }

    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r.ok) {
        await c.put(req, r.clone());
        return r;
      }
      return (await c.match(req)) || r;
    } catch {
      return (await c.match(req)) || Response.error();
    }
  })());
});
