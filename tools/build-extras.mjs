// Baut die Kartenzusätze zu public/data/modern.json: Gelände (Gebirge, Wüste, Dschungel, Tundra), Städte und Rohstoffe.
// Quellen: Natural Earth 1:50m (gemeinfrei) für Gelände und Städte; Rohstoffvorkommen sind grob von Hand gesetzt (Spielwerte).
// Aufruf: npm run data:fetch && npm run data:build. Ausgabe: public/data/modern-extras.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const world = read('public/data/modern.json');
const { width: W, height: H, countries } = world;
const RES = 360 / W;
const raw = Buffer.from(world.rle, 'base64');
const pairs = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const grid = new Uint16Array(W * H);
for (let i = 0, p = 0; i < pairs.length; i += 2) { grid.fill(pairs[i], p, p + pairs[i + 1]); p += pairs[i + 1]; }
const WATER = 0xffff;
const lonToX = (lon) => (lon + 180) / RES - 0.5, latToY = (lat) => (90 - lat) / RES - 0.5;
const cellOf = (lon, lat) => Math.min(H - 1, Math.max(0, Math.round(latToY(lat)))) * W + Math.min(W - 1, Math.max(0, Math.round(lonToX(lon))));

// ---------- Gelände: 0 Ebene, 1 Gebirge, 2 Wüste, 3 Dschungel, 4 Tundra ----------
const relief = new Uint8Array(W * H);
function fill(rings, v, force) {
  for (let y = 0; y < H; y++) {
    const lat = 90 - (y + 0.5) * RES, xs = [];
    for (const r of rings) for (let i = 0, n = r.length; i < n; i++) {
      const [ax, ay] = r[i], [bx, by] = r[(i + 1) % n];
      if ((ay <= lat) !== (by <= lat)) xs.push(ax + ((lat - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(lonToX(xs[k]))); x <= Math.min(W - 1, Math.ceil(lonToX(xs[k + 1])) - 1); x++) {
      const i = y * W + x;
      if (grid[i] !== WATER && (force || relief[i] === 0)) relief[i] = v;
    }
  }
}
const box = (w, s, e, n) => [[[w, s], [e, s], [e, n], [w, n]]];
// Dschungel grob als Vielecke (Amazonas, Kongo, Südostasien, Neuguinea, Mittelamerika)
for (const b of [
  [[[-78, -4], [-74, -12], [-66, -13], [-60, -11], [-52, -8], [-49, -2], [-51, 3], [-60, 4], [-67, 5], [-73, 3]]],
  [[[9, 4], [10, -3], [16, -5], [23, -5], [29, -3], [29, 3], [22, 4], [15, 5]]],
  box(109, -4, 119, 6), box(98, -5, 105, 4), box(131, -9, 150, -1), box(-9, 4.5, -4, 7.5), box(-86, 10, -83, 15), box(119, -4, 123, 1),
]) fill(b, 3);
const feats = read('tools/cache/ne_50m_geography_regions_polys.geojson').features;
const each = (cla, v, force) => {
  for (const f of feats) {
    if ((f.properties.FEATURECLA ?? f.properties.featurecla) !== cla) continue;
    const g = f.geometry;
    for (const p of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) fill(p, v, force);
  }
};
each('Desert', 2, true);
each('Tundra', 4, false);
each('Range/mtn', 1, true);
for (let i = 0; i < grid.length; i++) {
  const lat = 90 - (Math.floor(i / W) + 0.5) * RES;
  if (grid[i] !== WATER && relief[i] === 0 && (lat > 66.5 || lat < -62)) relief[i] = 4;
}

// ---------- Städte ----------
const places = read('tools/cache/ne_50m_populated_places.geojson').features.map((f) => f.properties).sort((a, b) => b.POP_MAX - a.POP_MAX);
const cells = new Uint32Array(countries.length);
for (const v of grid) if (v < countries.length) cells[v]++;
const dist = (a, b) => { let dx = Math.abs((a % W) - (b % W)); dx = Math.min(dx, W - dx); return Math.max(dx, Math.abs(Math.floor(a / W) - Math.floor(b / W))); };
const cities = [];
// Kürzel aus der Länderkarte: Mutterland unter seinem Kürzel (USA) wie unter dem des ganzen Staates (US1), damit beide Schreibweisen passen
const tags = new Map(countries.map((c, i) => [c.tag, i]));
for (const { properties: q } of read('tools/cache/ne_50m_admin_0_countries.geojson').features) if (!tags.has(q.ADM0_A3) && tags.has(q.SOV_A3)) tags.set(q.ADM0_A3, tags.get(q.SOV_A3));
const HOME = { Kaédi: 'MRT' }; // hier irrt die Quelle
/** Das Land, zu dem die Stadt laut Quelle gehört, oder -1, wenn es im Spiel kein eigenes ist. */
const homeOf = (p) => tags.get(HOME[p.NAME]) ?? tags.get(p.ADM0_A3) ?? tags.get(p.SOV_A3) ?? -1;
const SPOTS = [-2, -1, 0, 1, 2].flatMap((dy) => [-2, -1, 0, 1, 2].map((dx) => [dx, dy])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
countries.forEach((c, id) => {
  const near = (cell) => cities.some((x) => dist(x.cell, cell) < 3);
  const cap = places.filter((p) => p.ADM0CAP === 1).map((p) => ({ p, d: dist(cellOf(p.LONGITUDE, p.LATITUDE), c.capital) })).filter((x) => x.d <= 3 && (x.p.NAME === c.capitalName || x.p.NAMEASCII === c.capitalName)).sort((a, b) => a.d - b.d)[0]?.p;
  cities.push({ de: cap?.NAME_DE || c.capitalName || c.de, en: cap?.NAME_EN || c.capitalName || c.en, cell: c.capital, pop: Math.round((c.capitalName === 'New Delhi' || cap?.NAME === 'New Delhi' ? 15926000 /* der Ballungsraum Delhi, nicht nur das Regierungsviertel */ : cap?.POP_MAX ?? 50000) / 1000) });
  const max = Math.min(26, Math.floor(Math.sqrt(cells[id]) / 2.6) + (c.pop > 5e7 ? 3 : 0) + (c.gdp > 1e6 ? 4 : 0));
  let n = 0;
  for (const p of places) {
    if (n >= max) break;
    const home = homeOf(p);
    if (home >= 0 && home !== id) continue; // gehört einem anderen Land, auch wenn das grobe Raster sie über die Grenze schiebt
    let cell = cellOf(p.LONGITUDE, p.LATITUDE);
    if (grid[cell] !== id) {
      // Küsten- und Grenzstädte liegen im Raster oft daneben: die nächste Zelle des eigenen Landes nehmen
      const hit = SPOTS.map(([dx, dy]) => cell + dy * W + dx).find((j) => grid[j] === id);
      if (hit === undefined || (home < 0 && grid[cell] !== WATER)) continue;
      cell = hit;
    }
    if (near(cell)) continue;
    cities.push({ de: p.NAME_DE || p.NAME, en: p.NAME_EN || p.NAME, cell, pop: Math.max(20, Math.round(p.POP_MAX / 1000)) });
    n++;
  }
});

// ---------- Rohstoffe: 0 Nahrung, 1 Öl, 2 Eisen, 3 Seltene Erden ----------
const DEP = [
  // Nahrung [Länge, Breite]
  [[-93, 42], [-98, 38], [-88, 40], [-104, 51], [-61, -34], [-63, -31], [-52, -28], [-50, -18], [33, 49], [31, 47.5], [40, 46], [45, 52], [66, 53], [2, 48], [11, 52], [20, 52], [-4, 40], [10.5, 45], [27, 44.5], [76, 30], [80, 26], [78, 17], [90, 24], [100, 15], [106, 10.5], [96, 18], [115, 34], [118, 32], [125, 45], [105, 30.5], [147, -34], [117, -32], [31, 30], [33, 39], [39, 8], [36, -0.5], [8, 11], [28, -27.5], [30, -18], [110, -7.3], [-1.5, 52.8], [-102, 20], [73, 31], [140, 38], [-58, -26], [-5, 7], [14, 56.5], [172, -43.5], [-75.5, 5], [68, 40.5]],
  // Öl
  [[50, 25], [48, 22], [47.5, 30], [44, 35.5], [50, 31], [47.8, 29.2], [54, 23.5], [51.3, 25.3], [73, 61], [70, 66], [52, 54], [143, 52], [-102, 32], [-95, 30], [-103, 48], [-149, 70], [-113, 56], [-71, 10], [-64, 9], [-93, 18], [6.5, 5], [13, -9], [19, 29], [6, 32], [7, 60.5], [-2, 57], [52, 46], [49.5, 40.3], [-41, -21], [-52, -30], [125, 46.5], [85, 45], [101, 1], [116, 0], [114, 4.5], [-68, -46], [-76.5, 0], [31, 9], [56, 21], [30, 26.5], [54, 39], [16, 13], [-72, 5], [107, 10.6], [72, 20.5]],
  // Eisen
  [[118, -22.5], [120, -23], [-50, -6], [-44, -20], [117, 40.5], [123, 41], [85, 22], [76, 15], [37, 51.5], [59, 53], [33.5, 48], [20.5, 67.8], [23, -28], [27, -25], [-92.5, 47], [-67, 53], [-63, 7.5], [55, 31.5], [63, 52.5], [-12.5, 22], [-10, 7], [38, 39.5], [7, 51.5], [19, 50.3], [6, 49], [-3, 43], [-1.5, 54], [137, -33], [100, 26], [-71, -29], [-101, 27], [105.5, 21.5], [128, 41], [9.5, -1.5], [14.5, 47.3], [7.5, 9]],
  // Seltene Erden und Technologiemetalle
  [[110, 41.5], [115, 25.5], [102, 28], [26, -11], [27, -10], [-69, -23.5], [-67, -20.5], [-66, -24], [122, -29], [131, -23], [-115.5, 35.5], [-76, 48], [35, 67.5], [100, 57], [77, 48], [29, -24], [30, -20], [98, 25.5], [104, 22.5], [-46, -19.5], [77, 9], [47, -19], [17, -22], [-46, 61], [106, 47], [30, -2.5], [66, 33], [22, 64.5], [15, 50.6], [122, -3]],
];
const deposits = [];
DEP.forEach((list, r) => {
  for (const [lon, lat] of list) {
    const c0 = cellOf(lon, lat);
    let best = -1, bd = 7;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const j = c0 + dy * W + dx, d = Math.hypot(dx, dy);
      if (grid[j] < countries.length && d < bd && !deposits.some((x) => x[1] === j)) { bd = d; best = j; }
    }
    if (best >= 0) deposits.push([r, best]); else console.warn('kein Land für', r, lon, lat);
  }
});

const rle = [];
for (let i = 0; i < relief.length;) { const v = relief[i]; let n = 1; while (i + n < relief.length && relief[i + n] === v && n < 0xffff) n++; rle.push(v, n); i += n; }
fs.writeFileSync(path.join(root, 'public/data/modern-extras.json'), JSON.stringify({
  source: 'Natural Earth 1:50m (public domain)', relief: Buffer.from(new Uint16Array(rle).buffer).toString('base64'),
  cities: cities.map((c) => [c.de, c.en, c.cell, c.pop]), deposits,
}));
const cnt = [0, 0, 0, 0, 0]; for (let i = 0; i < grid.length; i++) if (grid[i] !== WATER) cnt[relief[i]]++;
console.log(`Städte ${cities.length}, Rohstoffe ${deposits.length}, Gelände ${cnt.join('/')}`);
