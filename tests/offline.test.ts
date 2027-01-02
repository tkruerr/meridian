import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Lädt den Service Worker mit nachgebautem Speicher und Netz. */
function worker() {
  const store = new Map<string, string>(), on: Record<string, (e: unknown) => void> = {}, loaded: string[] = [];
  const url = (r: { url: string } | string) => (typeof r === 'string' ? r : r.url);
  const cache = {
    match: async (r: { url: string }) => (store.has(url(r)) ? { ok: true, from: 'cache' } : undefined),
    put: async (r: { url: string }) => { store.set(url(r), 'x'); },
    keys: async () => [...store.keys()].map((u) => ({ url: u })),
    delete: async (r: { url: string }) => store.delete(url(r)),
  };
  const caches = { open: async () => cache, keys: async () => ['meridian-v1'], delete: async () => true };
  const self = { addEventListener: (k: string, f: (e: unknown) => void) => { on[k] = f; }, skipWaiting: () => {}, clients: { claim: async () => {} }, registration: { scope: 'https://spiel.test/' } };
  const fetch = async (r: { url: string }) => { loaded.push(r.url); return { ok: true, clone: () => ({}) }; };
  new Function('self', 'caches', 'fetch', readFileSync('public/sw.js', 'utf8'))(self, caches, fetch);
  const get = async (path: string) => { let p: unknown; on.fetch({ request: { method: 'GET', mode: 'cors', url: 'https://spiel.test/' + path }, respondWith: (x: unknown) => { p = x; } }); await p; };
  const activate = async () => { let p: unknown; on.activate({ waitUntil: (x: unknown) => { p = x; } }); await p; };
  return { store, loaded, get, activate, names: () => [...store.keys()].map((u) => u.replace('https://spiel.test/', '')) };
}

it('behält von jeder Datei nur die zwei letzten Fassungen', async () => {
  const w = worker();
  await w.get('assets/WebGLRenderer-DLvrgTK5.js');
  for (const h of ['aaaaaaaa', 'bbbbbbbb', 'cc-ccccc', 'dddddddd']) { await w.get(`assets/index-${h}.js`); await w.get(`assets/index-${h}.css`); }
  await w.get('data/modern.json');
  expect(w.names().sort()).toEqual(['assets/WebGLRenderer-DLvrgTK5.js', 'assets/index-cc-ccccc.css', 'assets/index-cc-ccccc.js', 'assets/index-dddddddd.css', 'assets/index-dddddddd.js', 'data/modern.json']);
  await w.get('assets/index-dddddddd.js');
  expect(w.loaded.filter((u) => u.endsWith('index-dddddddd.js'))).toHaveLength(1); // zweites Mal aus dem Speicher
});

it('räumt beim Umstieg auf, was sich früher angesammelt hat', async () => {
  const w = worker();
  for (let i = 0; i < 9; i++) w.store.set(`https://spiel.test/assets/index-${String(i).repeat(8)}.js`, 'x');
  w.store.set('https://spiel.test/index.html', 'x');
  await w.activate();
  expect(w.names()).toEqual(['assets/index-77777777.js', 'assets/index-88888888.js', 'index.html']);
});
