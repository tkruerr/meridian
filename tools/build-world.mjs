// Baut die Spielwelt (Raster + Länderdaten) aus Natural-Earth-Daten (gemeinfrei).
// Aufruf: npm run data:fetch && npm run data:build
// Ausgabe: public/data/modern.json (Länder + Raster)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 900;
const H = 450;
const RES = 360 / W; // Grad pro Zelle
const WATER = 0xffff;
const EMPTY_LAND = 0xfffe;

const countriesFile = path.join(root, 'tools/cache/ne_50m_admin_0_countries.geojson');
const placesFile = path.join(root, 'tools/cache/ne_50m_populated_places_simple.geojson');
for (const f of [countriesFile, placesFile]) {
  if (!fs.existsSync(f)) {
    console.error(`Fehlt: ${f}\nZuerst "npm run data:fetch" ausführen.`);
    process.exit(1);
  }
}

const features = JSON.parse(fs.readFileSync(countriesFile, 'utf8')).features;
const places = JSON.parse(fs.readFileSync(placesFile, 'utf8')).features.map((f) => f.properties);

const isEmpty = (p) => p.SOV_A3 === 'ATA' || p.ADM0_A3 === 'ATA' || p.ADM0_A3 === 'KAS';

// Abhängige Gebiete (Grönland, Puerto Rico, ...) werden ihrem souveränen Staat zugeschlagen.
const groups = new Map();
for (const f of features) {
  const p = f.properties;
  if (isEmpty(p)) continue; // Antarktis, Siachen-Gletscher: herrenloses Land
  if (!groups.has(p.SOV_A3)) groups.set(p.SOV_A3, []);
  groups.get(p.SOV_A3).push(f);
}

const MUTED = [
  [196, 160, 112], [132, 168, 120], [118, 150, 186], [190, 126, 120], [160, 134, 184],
  [204, 186, 110], [112, 172, 168], [186, 140, 166], [150, 160, 96], [196, 150, 96],
  [124, 132, 176], [168, 116, 104], [110, 156, 132],
];
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const countries = [];
for (const [sov, feats] of groups) {
  const main = feats.reduce((a, b) => ((b.properties.POP_EST || 0) > (a.properties.POP_EST || 0) ? b : a));
  const mp = main.properties;
  const pop = feats.reduce((s, f) => s + Math.max(0, f.properties.POP_EST || 0), 0);
  const gdp = feats.reduce((s, f) => s + Math.max(0, f.properties.GDP_MD || 0), 0);
  const mc = mp.MAPCOLOR13 >= 1 ? mp.MAPCOLOR13 - 1 : hash(sov + 'c');
  const base = MUTED[mc % MUTED.length];
  const j = (hash(sov) % 41) - 20; // leichte Helligkeitsvariation, damit Nachbarn unterscheidbar bleiben
  const color = base.map((c) => Math.max(40, Math.min(235, c + j)));
  countries.push({ tag: sov, main: mp.ADM0_A3, de: mp.NAME_DE || mp.NAME_EN, en: mp.NAME_EN, pop, gdp, color, feats, label: [mp.LABEL_X, mp.LABEL_Y] });
}
countries.sort((a, b) => a.en.localeCompare(b.en));

const grid = new Uint16Array(W * H).fill(WATER);
const lonToX = (lon) => (lon + 180) / RES - 0.5;
const latToY = (lat) => (90 - lat) / RES - 0.5;

function fillPolygon(rings, id) {
  let minLat = 90, maxLat = -90;
  for (const r of rings) for (const [, lat] of r) { if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat; }
  const y0 = Math.max(0, Math.ceil(latToY(maxLat)));
  const y1 = Math.min(H - 1, Math.floor(latToY(minLat)));
  const xs = [];
  for (let y = y0; y <= y1; y++) {
    const lat = 90 - (y + 0.5) * RES;
    xs.length = 0;
    for (const r of rings) {
      for (let i = 0, n = r.length; i < n; i++) {
        const [ax, ay] = r[i];
        const [bx, by] = r[(i + 1) % n];
        if ((ay <= lat) !== (by <= lat)) xs.push(ax + ((lat - ay) / (by - ay)) * (bx - ax));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.ceil(lonToX(xs[k]));
      const xb = Math.ceil(lonToX(xs[k + 1])) - 1;
      for (let x = Math.max(0, xa); x <= Math.min(W - 1, xb); x++) {
        const i = y * W + x;
        if (grid[i] === WATER) grid[i] = id;
      }
    }
  }
}

countries.forEach((c, id) => {
  for (const f of c.feats) {
    const g = f.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const p of polys) fillPolygon(p, id);
  }
});

// Herrenloses Land
for (const f of features) {
  if (!isEmpty(f.properties)) continue;
  const g = f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of polys) fillPolygon(p, EMPTY_LAND);
}

const cellOf = (lon, lat) => {
  const x = Math.min(W - 1, Math.max(0, Math.round(lonToX(lon))));
  const y = Math.min(H - 1, Math.max(0, Math.round(latToY(lat))));
  return y * W + x;
};

// Kleinstaaten ohne eigene Zelle bekommen mindestens eine.
const counts = new Uint32Array(countries.length);
for (const v of grid) if (v < countries.length) counts[v]++;
countries.forEach((c, id) => {
  if (counts[id] > 0) return;
  const i = cellOf(c.label[0], c.label[1]);
  if (grid[i] < countries.length) counts[grid[i]]--;
  grid[i] = id;
  counts[id] = 1;
});

// Hauptstädte
function nearestOwned(id, i0) {
  if (grid[i0] === id) return i0;
  const x0 = i0 % W, y0 = Math.floor(i0 / W);
  let best = -1, bd = Infinity;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== id) continue;
    let dx = Math.abs((i % W) - x0); dx = Math.min(dx, W - dx);
    const dy = Math.floor(i / W) - y0;
    const d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
countries.forEach((c, id) => {
  const caps = places.filter((p) => p.featurecla === 'Admin-0 capital' && (p.adm0_a3 === c.main || p.sov_a3 === c.tag));
  const cap = caps.find((p) => p.adm0_a3 === c.main) || caps[0];
  const i0 = cap ? cellOf(cap.longitude, cap.latitude) : cellOf(c.label[0], c.label[1]);
  c.capital = nearestOwned(id, i0);
  c.capitalName = cap ? cap.name : null;
});

// Lauflängenkodierung (Wert, Länge) als Uint16-Paare
const rle = [];
for (let i = 0; i < grid.length; ) {
  const v = grid[i];
  let n = 1;
  while (i + n < grid.length && grid[i + n] === v && n < 0xffff) n++;
  rle.push(v, n);
  i += n;
}
const outDir = path.join(root, 'public/data');
fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(path.join(outDir, 'modern.bin'), { force: true });
const meta = {
  id: 'modern',
  width: W,
  height: H,
  startDate: '2026-01-01',
  source: 'Natural Earth 1:50m (public domain)',
  // Raster als Lauflängenkodierung (Uint16-Paare Wert, Länge, little-endian), Base64
  rle: Buffer.from(new Uint16Array(rle).buffer).toString('base64'),
  countries: countries.map((c, id) => ({
    tag: c.tag,
    de: c.de,
    en: c.en,
    pop: c.pop,
    gdp: c.gdp,
    color: c.color,
    capital: c.capital,
    capitalName: c.capitalName,
    cells: counts[id],
  })),
};
fs.writeFileSync(path.join(outDir, 'modern.json'), JSON.stringify(meta));
console.log(`Länder: ${countries.length}, Landzellen: ${grid.filter((v) => v !== WATER).length}, RLE-Paare: ${rle.length / 2}`);
