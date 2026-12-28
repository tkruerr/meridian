// Service Worker für Offline-Spielen.
//
// Strategie ohne Build-Liste:
// - Seite (index.html) und Weltdaten (data/*): erst Netz, sonst Cache. So kommt jedes
//   Update beim nächsten Start sofort an, und offline läuft die zuletzt geladene Version.
// - Gehashte Vite-Dateien (assets/*): erst Cache, sonst Netz. Ihr Inhalt ändert sich nie.
//   Von jeder Datei bleiben zwei Fassungen liegen, sonst wüchse der Speicher mit jedem Update um Megabytes.
// - Schriften von Google Fonts: Cache, im Hintergrund auffrischen.
// Spielstände liegen in IndexedDB und werden hier nicht berührt.

const CACHE = 'meridian-v1'; // nur erhöhen, wenn sich diese Strategie ändert

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('meridian-') && k !== CACHE) await caches.delete(k);
      await tidy(await caches.open(CACHE));
      await self.clients.claim();
    })(),
  );
});

/** Name einer Vite-Datei ohne ihren Hash: assets/index-DqQoM2T1.js und assets/index-B37wYiyW.js sind zwei Fassungen derselben Datei. */
const plain = (url) => { const m = /\/assets\/(.+)-[\w-]{8}(\.\w+)$/.exec(new URL(url).pathname); return m ? m[1] + m[2] : ''; };

/** Löscht alte Fassungen. Die vorletzte bleibt, falls sie noch in einem zweiten Tab läuft. */
async function tidy(cache, only = '') {
  const kept = new Map();
  for (const req of (await cache.keys()).reverse()) { // Neues steht hinten
    const name = plain(req.url);
    if (!name || (only && name !== only)) continue;
    const n = (kept.get(name) ?? 0) + 1;
    kept.set(name, n);
    if (n > 2) await cache.delete(req);
  }
}

async function networkFirst(req, fallback = []) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch (err) {
    for (const key of [req, ...fallback]) {
      const hit = await cache.match(key, { ignoreSearch: true });
      if (hit) return hit;
    }
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone()).then(() => tidy(cache, plain(req.url)));
  return res;
}

async function staleWhileRevalidate(req, e) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const update = fetch(req)
    .then((res) => (res.ok || res.type === 'opaque' ? cache.put(req, res.clone()).then(() => res) : res))
    .catch(() => hit);
  if (hit) {
    e.waitUntil(update);
    return hit;
  }
  return update;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname)) {
    const rel = url.pathname.slice(scope.pathname.length);
    if (req.mode === 'navigate' || rel === '' || rel === 'index.html' || rel.startsWith('data/')) {
      // Offline ist "/" dasselbe wie "/index.html".
      const page = req.mode === 'navigate' ? [scope.href, scope.href + 'index.html'] : [];
      e.respondWith(networkFirst(req, page));
    } else if (rel.startsWith('assets/')) {
      e.respondWith(cacheFirst(req));
    }
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(staleWhileRevalidate(req, e));
  }
});
