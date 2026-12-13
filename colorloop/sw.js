// Offline cache for the web trial (D83 ⑥). Flutter's own service worker
// only unregisters itself, so the trial brings this one.
//
// - Install keeps the page shell; everything else is kept as the page loads
//   it, so each browser stores the renderer it actually uses (Chrome and
//   Safari load different ones) and nothing more.
// - The page itself is fetched from the network first, so a new deploy shows
//   up on the next visit; offline the stored copy is used.
// - tools/build_web.py writes a new VERSION for every build, so the browser
//   installs this worker again and the old cache is deleted.
const VERSION = '5c079cc6d80415ce';
const CACHE = 'colorloop-' + VERSION;
const SHELL = [
  './',
  'flutter_bootstrap.js',
  'manifest.json',
  'favicon.png',
  'icons/Icon-192.png',
  // Read only once a menu opens, which may first happen offline.
  'assets/AssetManifest.bin.json',
  'assets/assets/puzzles/bundled.json',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('colorloop-') && key !== CACHE) {
          await caches.delete(key);
        }
      }
      await self.clients.claim();
    })(),
  );
});

function inScope(url) {
  return url.startsWith(self.registration.scope);
}

async function keep(key, response) {
  if (response.ok && response.type === 'basic') {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
  }
  return response;
}

async function page(request) {
  const key = self.registration.scope;
  try {
    return await keep(key, await fetch(request));
  } catch (error) {
    const stored = await caches.match(key);
    if (stored) return stored;
    throw error;
  }
}

async function file(request) {
  const stored = await caches.match(request);
  if (stored) return stored;
  return keep(request, await fetch(request));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !inScope(request.url)) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : file(request));
});

// The page lists what it loaded before this worker took control (the first
// visit), so those files are kept too.
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'keep') return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const url of event.data.urls) {
        if (!inScope(url) || url === self.registration.scope) continue;
        if (await cache.match(url)) continue;
        try {
          const response = await fetch(url);
          if (response.ok) await cache.put(url, response);
        } catch (error) {
          // Kept on a later visit.
        }
      }
    })(),
  );
});
