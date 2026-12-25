// Baut die Flüsse der Karte zu src/data/rivers.ts. Sie sind reine Optik und haben keine Wirkung im Spiel.
// Quelle: Natural Earth 1:50m (gemeinfrei). Aufruf: npm run data:fetch && node tools/build-rivers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const world = read('public/data/modern.json'), { width: W, height: H } = world, PER = W / 360;
const raw = Buffer.from(world.rle, 'base64');
const pairs = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const grid = new Uint16Array(W * H);
for (let i = 0, p = 0; i < pairs.length; i += 2) { grid.fill(pairs[i], p, p + pairs[i + 1]); p += pairs[i + 1]; }
const isLand = ([x, y]) => grid[Math.min(H - 1, Math.max(0, Math.floor(y))) * W + Math.min(W - 1, Math.max(0, Math.floor(x)))] !== 0xffff;
const TOL = 0.07, Q = 20; // Vereinfachung in Zellen, Schritte pro Zelle

function simplify(p) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  let at = 0, far = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = len ? Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) { far = d; at = i; }
  }
  return far <= TOL ? [a, b] : [...simplify(p.slice(0, at + 1)).slice(0, -1), ...simplify(p.slice(at))];
}

// Namen, die auf der Karte stehen: Quellnamen, dann deutsch und englisch
const NAMES = [
  ['Rhein|Rhin|Rhine|Nederrijn', 'Rhein', 'Rhine', 2], ['Danube|Donau', 'Donau', 'Danube'], ['Nile|El Bahr el Abyad|Bahr el Jebel', 'Nil', 'Nile'], ['Abay|El Bahr el Azraq', 'Blauer Nil', 'Blue Nile'], ['Amazonas', 'Amazonas', 'Amazon'],
  ['Chang Jiang|Yangtze|Jinsha', 'Jangtsekiang', 'Yangtze'], ['Huang', 'Gelber Fluss', 'Yellow River'], ['Lena'], ['Mississippi'], ['Missouri'], ['Angara'], ['Ayeyarwady', 'Irawadi', 'Irrawaddy'], ['Brahmaputra|Yarlung'], ['Congo|Lualaba', 'Kongo', 'Congo'],
  ['Irtysh|Ertis', 'Irtysch', 'Irtysh'], ['Mackenzie'], ['Mekong|Lancang', 'Mekong'], ['Ob', 'Ob', 'Ob', 2], ['Paraná'], ['St. Lawrence', 'Sankt-Lorenz-Strom', 'Saint Lawrence'], ['Amur|Heilong Jiang', 'Amur'], ['Columbia'], ['Darling'], ['Euphrates|Firat|Al Furat', 'Euphrat', 'Euphrates'], ['Tigris|Dicle', 'Tigris'],
  ['Ganges'], ['Indus'], ['Madeira'], ['Murray'], ['Negro', 'Rio Negro', 'Rio Negro'], ['Niger'], ['Ohio'], ['Orinoco'], ['Ubangi'], ['Volga', 'Wolga', 'Volga', 2], ['Yukon'], ['Zambezi', 'Sambesi', 'Zambezi'], ['Araguaia'], ['Arkansas'], ['Dnipro|Dnepre', 'Dnipro', 'Dnieper'], ['Kolyma'], ['Magdalena'], ['Oder'], ['Orange', 'Oranje', 'Orange'],
  ['Pechora', 'Petschora', 'Pechora'], ['Rio Grande'], ['Salween|Nu', 'Saluen', 'Salween'], ['Seine'], ['São  Francisco', 'São Francisco'], ['Sénégal', 'Senegal'], ['Ural'], ['Yenisey|Verkhniy Yenisey', 'Jenissei', 'Yenisei', 2], ['Amu  Darya', 'Amudarja', 'Amu Darya'], ['Syr Darya', 'Syrdarja', 'Syr Darya'], ['Colorado'], ['Ebro'], ['Elbe'], ['Loire'], ['Tajo|Tejo', 'Tajo', 'Tagus'], ['Vistula', 'Weichsel', 'Vistula'], ['Tapajós'], ['Xingu'],
  ['Don'], ['Dniester', 'Dnister', 'Dniester'], ['Garonne'], ['Rhône'], ['Po'], ['Thames', 'Themse', 'Thames'], ['Tisza|Tisa', 'Theiß', 'Tisza'], ['Drava', 'Drau', 'Drava'], ['Kama'], ['Limpopo'], ['Narmada'], ['Okavango|Cubango', 'Okavango'], ['Uruguay'], ['Duero', 'Duero', 'Douro'], ['Jordan'], ['Chari', 'Schari', 'Chari'], ['Tarim'],
].map(([from, de, en, rank]) => ({ rank, from: from.split('|'), de: de ?? from.split('|')[0], en: en ?? de ?? from.split('|')[0] }));
// Diese Läufe sind in den Daten von der Mündung zur Quelle gezeichnet
const UPSTREAM = ['Amazonas', 'Dnipro', 'Hong', 'Lena', 'Mississippi', 'Rupert', 'Yenisey'];
const FEATURES = read('tools/cache/ne_50m_rivers_lake_centerlines.geojson').features;
// Ein benannter Fluss hat überall den Rang seines wichtigsten Abschnitts, sonst fehlt aus der Ferne ein Stück
for (const n of NAMES) n.rank ??= Math.min(...FEATURES.filter((f) => n.from.includes(f.properties.name)).map((f) => f.properties.scalerank));
const labels = [];
/** Schildplätze entlang eines Laufs: die geradeste Stelle je Abschnitt, höchstens alle 26 Zellen eine. */
function place(p, rank, n) {
  const at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = at[at.length - 1], need = 1.6 + 0.32 * Math.max(n.de.length, n.en.length);
  if (total < need * 1.3) return;
  const point = (d) => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; const k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [0, 1].map((j) => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * k); };
  const parts = Math.max(1, Math.round(total / 26));
  for (let q = 0; q < parts; q++) {
    let best = null;
    for (let d = (q * total) / parts; d + need <= ((q + 1) * total) / parts; d += 0.4) {
      const a = point(d), b = point(d + need), straight = Math.hypot(b[0] - a[0], b[1] - a[1]) / need, flat = Math.abs(b[0] - a[0]) / need;
      if (!best || straight + 0.12 * flat > best.v) best = { v: straight + 0.12 * flat, a, b, m: point(d + need / 2) };
    }
    if (!best) continue;
    let g = Math.atan2(best.b[1] - best.a[1], best.b[0] - best.a[0]);
    if (g > Math.PI / 2) g -= Math.PI; else if (g < -Math.PI / 2) g += Math.PI;
    const m = [(best.m[0] * 2 + best.a[0] + best.b[0]) / 4, (best.m[1] * 2 + best.a[1] + best.b[1]) / 4];
    if (labels.some((l) => l.de === n.de && Math.hypot(l.x - m[0], l.y - m[1]) < 14)) continue;
    labels.push({ rank, x: m[0], y: m[1], g, ...n });
  }
}

const out = [];
for (const f of FEATURES) {
  // Auch die Mittellinien der Seen, damit Flüsse durch Stauseen nicht abreißen
  const known = NAMES.find((n) => n.from.includes(f.properties.name));
  const rank = known?.rank ?? f.properties.scalerank;
  const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const line of lines) {
    // An der Küste endet der Fluss mit dem ersten Punkt im Wasser
    let part = [];
    const flush = () => { if (part.length > 1) { const s = simplify(part); if (s.length > 1) out.push([rank, UPSTREAM.includes(f.properties.name) ? s.reverse() : s, f.properties.name]); if (known) place(part, rank, known); } part = []; };
    let before = null;
    for (const [lon, lat] of line) {
      const q = [(lon + 180) * PER, (90 - lat) * PER];
      if (isLand(q)) { if (!part.length && before) part.push(before); part.push(q); } else { if (part.length) part.push(q); flush(); }
      before = q;
    }
    flush();
  }
}
// Mündungen: In den Daten enden viele Flüsse am Trichter. Endet ein Lauf kurz vor dem Meer und mündet er in keinen anderen, führt er bis ans Wasser weiter
// Ein Stück, das zu seinem Anfang zurückkehrt (Elbe bei Hamburg), endet am fernsten Punkt
for (const row of out) {
  const p = row[1], far = (q) => Math.hypot(q[0] - p[0][0], q[1] - p[0][1]);
  if (p.length > 3 && far(p[p.length - 1]) < 0.1) { console.log('Schleife', row[2] || '', p.length); row[1] = p.slice(0, p.reduce((b, q, i) => (far(q) > far(p[b]) ? i : b), 0) + 1); }
}
const through = new Set(), ended = new Set(), id = ([x, y]) => `${Math.round(x * Q)},${Math.round(y * Q)}`;
for (const [, p] of out) for (const q of p.slice(0, -1)) through.add(id(q)); // hier fließt das Wasser weiter
// Als Meer zählt nur zusammenhängendes Wasser, keine einzelne Zelle in einem Trichter
const open = new Uint8Array(W * H), done = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (done[i] || grid[i] !== 0xffff) continue;
  const all = [i]; done[i] = 1;
  for (let k = 0; k < all.length; k++) {
    const c = all[k], x = c % W;
    for (const n of [x ? c - 1 : c + W - 1, x < W - 1 ? c + 1 : c - W + 1, c - W, c + W]) if (n >= 0 && n < W * H && !done[n] && grid[n] === 0xffff) { done[n] = 1; all.push(n); }
  }
  if (all.length > 60) for (const c of all) open[c] = 1;
}
const seaAt = (x, y) => y >= 0 && y < H && open[y * W + ((x + W) % W)] === 1;
// Schmale Rinnen glättet die Karte zu Land, deshalb muss ringsum genug Wasser liegen
const isSea = ([x, y]) => {
  const X = Math.floor(x), Y = Math.floor(y); let n = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (seaAt(X + i, Y + j)) n++;
  return seaAt(X, Y) && n >= 6;
};
// Nur diese münden in lange Trichter. Bei allen anderen wäre ein weiter Sprung zum Meer falsch, etwa von der oberen Donau an die Adria.
const WIDE = { Amazonas: 14, Tocantins: 9, Xingu: 9, Uruguay: 9, 'Anadyr’': 9, Churchill: 9, Don: 9, Ob: 9, Yangtze: 9, Stikine: 9, Yenisey: 7, 'Suez Canal': 8, Dnipro: 6, Neva: 6, Susitna: 6, Thelon: 7, Taz: 6 };
let mouths = 0, near = 0;
for (const [, p, name] of out) {
  if (name === 'St. Lawrence' || (name === 'Loire' && p[p.length - 1][1] > (90 - 46) * PER)) continue; // fließt hier in den Ontariosee; Quelle nahe am Mittelmeer
  const REACH = WIDE[name] ?? 4;
  const [x, y] = p[p.length - 1], back = p[Math.max(0, p.length - 4)];
  const key = id([x, y]);
  if (through.has(key) || ended.has(key) || isSea([x, y])) continue;
  ended.add(key);
  // Liegt gleich daneben ein anderes Stück, fließt der Fluss dort weiter
  if (out.some(([, o]) => o !== p && o.some((q, i) => Math.hypot(q[0] - x, q[1] - y) < 0.6 && Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > 0.1 && (i < o.length - 1 || isSea(q))))) { near++; continue; }
  const len = Math.hypot(x - back[0], y - back[1]) || 1, dx = (x - back[0]) / len, dy = (y - back[1]) / len;
  let best = null;
  for (let j = -REACH; j <= REACH; j++) for (let i = -REACH; i <= REACH; i++) {
    const q = [Math.floor(x) + i + 0.5, Math.floor(y) + j + 0.5], d = Math.hypot(q[0] - x, q[1] - y);
    if (d > REACH || !isSea(q)) continue;
    // Lieber geradeaus weiter als scharf zurück
    const ahead = ((q[0] - x) * dx + (q[1] - y) * dy) / (d || 1), cost = d * (2.4 - 1.4 * ahead);
    if (ahead > -0.35 && (!best || cost < best.cost)) best = { cost, q };
  }
  if (best) { p.push(best.q); mouths++; }
}
console.log(mouths, 'Mündungen verlängert,', near, 'fließen in ein Nachbarstück');
out.sort((a, b) => a[0] - b[0]);
const text = out.map(([rank, p]) => {
  let x0 = 0, y0 = 0;
  return rank + ':' + p.map(([x, y]) => { const X = Math.round(x * Q), Y = Math.round(y * Q), s = `${X - x0},${Y - y0}`; x0 = X; y0 = Y; return s; }).join(' ');
}).join(';');
fs.writeFileSync(path.join(root, 'src/data/rivers.ts'), `// Erzeugt von tools/build-rivers.mjs aus Natural Earth 1:50m (gemeinfrei). Nicht von Hand ändern.\n// Je Fluss „Rang:dx,dy dx,dy …“ in Zwanzigstelzellen, der erste Punkt zählt vom Kartenrand.\nexport const RIVERS = '${text}';\n/** Namen: Rang, Ort in Zellen, Neigung, deutsch, englisch. */\nexport const RIVER_NAMES: [number, number, number, number, string, string][] = [\n${labels.map((l) => `  [${l.rank}, ${l.x.toFixed(2)}, ${l.y.toFixed(2)}, ${l.g.toFixed(2)}, '${l.de}', '${l.en}'],`).join('\n')}\n];\n`);
console.log(labels.length, 'Namen,', out.length, 'Flussstücke,', out.reduce((n, r) => n + r[1].length, 0), 'Punkte,', text.length, 'Zeichen');
