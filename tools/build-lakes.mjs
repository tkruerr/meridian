// Baut die großen Seen der Karte zu src/data/lakes.ts. Sie sind reine Optik und haben keine Wirkung im Spiel.
// Quelle: Natural Earth 1:50m (gemeinfrei). Aufruf: npm run data:fetch && node tools/build-lakes.mjs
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
const TOL = 0.045, Q = 20, MIN = 1.7, ISLE = 0.12; // Vereinfachung in Zellen, Schritte pro Zelle, kleinster See und kleinste Insel in Quadratzellen
// Namen auf der Karte
const NAMES = {
  'Lake Superior': ['Oberer See', 'Lake Superior'], 'Lake Michigan': ['Michigansee', 'Lake Michigan'], 'Lake Huron': ['Huronsee', 'Lake Huron'], 'Lake Erie': ['Eriesee', 'Lake Erie'], 'Lake Ontario': ['Ontariosee', 'Lake Ontario'],
  'Lake Winnipeg': ['Winnipegsee', 'Lake Winnipeg'], 'Great Slave Lake': ['Großer Sklavensee', 'Great Slave Lake'], 'Great Bear Lake': ['Großer Bärensee', 'Great Bear Lake'], 'Lake Victoria': ['Victoriasee', 'Lake Victoria'],
  'Lake Tanganyika': ['Tanganjikasee', 'Lake Tanganyika'], 'Lake Malawi': ['Malawisee', 'Lake Malawi'], 'Lake Baikal': ['Baikalsee', 'Lake Baikal'], 'Lake Ladoga': ['Ladogasee', 'Lake Ladoga'], 'Lake Onega': ['Onegasee', 'Lake Onega'],
  'Lake Balkhash': ['Balchaschsee', 'Lake Balkhash'], 'Lago Titicaca': ['Titicacasee', 'Lake Titicaca'], 'Vänern': ['Vänern', 'Vänern'], 'Lake Turkana': ['Turkanasee', 'Lake Turkana'], 'Issyk-Kul': ['Yssykköl', 'Issyk-Kul'], 'Lago de Nicaragua': ['Nicaraguasee', 'Lake Nicaragua'],
};
const SALT = ['Lake Eyre North', 'Lake Torrens', 'Lake Gairdner']; // meist trockene Salzpfannen
const area = (p) => p.reduce((n, a, i) => { const b = p[(i + 1) % p.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
function line(p) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  let at = 0, far = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = len ? Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) { far = d; at = i; }
  }
  return far <= TOL ? [a, b] : [...line(p.slice(0, at + 1)).slice(0, -1), ...line(p.slice(at))];
}
/** Ring ohne doppelten Schlusspunkt, vereinfacht. */
const ring = (r) => line(r.map(([lon, lat]) => [(lon + 180) * PER, (90 - lat) * PER])).slice(0, -1);
const pack = (p) => { let x0 = 0, y0 = 0; return p.map(([x, y]) => { const X = Math.round(x * Q), Y = Math.round(y * Q), s = `${X - x0},${Y - y0}`; x0 = X; y0 = Y; return s; }).join(' '); };

const seen = new Set(), out = [], names = [];
for (const f of read('tools/cache/ne_50m_lakes.geojson').features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
  const shore = ring(poly[0]), size = Math.abs(area(shore)), key = `${f.properties.name}|${shore[0]}`;
  // Manche Seen stehen doppelt in den Daten; was auf unserer Karte im Meer liegt, bleibt weg
  if (size < MIN || seen.has(key) || shore.filter(isLand).length < shore.length * 0.8) continue;
  seen.add(key);
  out.push({ size, salt: SALT.includes(f.properties.name), rings: [shore, ...poly.slice(1).map(ring).filter((r) => r.length > 2 && Math.abs(area(r)) >= ISLE)] });
  const n = NAMES[f.properties.name];
  if (!n) continue;
  // Der Name steht in der Mitte, entlang der längsten Richtung
  const mid = (j) => shore.reduce((s, p, i) => { const q = shore[(i + 1) % shore.length]; return s + (p[j] + q[j]) * (p[0] * q[1] - q[0] * p[1]); }, 0) / (6 * area(shore));
  const cx = mid(0), cy = mid(1) - (n[0] === 'Oberer See' ? 1 : 0); // dort ragt eine Halbinsel in die Mitte
  let a = 0, b = 0, c = 0;
  for (const [x, y] of shore) { a += (x - cx) ** 2; b += (y - cy) ** 2; c += (x - cx) * (y - cy); }
  const long = Math.sqrt(((a + b) / 2 + Math.hypot((a - b) / 2, c)) / shore.length) * 2.6;
  names.push([size, cx, cy, Math.atan2(2 * c, a - b) / 2, long, ...n]);
}
out.sort((a, b) => b.size - a.size); names.sort((a, b) => b[0] - a[0]);
const text = out.map((l) => (l.salt ? '!' : '') + l.rings.map(pack).join('|')).join(';');
fs.writeFileSync(path.join(root, 'src/data/lakes.ts'), `// Erzeugt von tools/build-lakes.mjs aus Natural Earth 1:50m (gemeinfrei). Nicht von Hand ändern.\n// Je See „Ufer|Insel|Insel …“, jeder Ring „dx,dy dx,dy …“ in Zwanzigstelzellen, der erste Punkt zählt vom Kartenrand. Der größte See steht vorn, „!“ kennzeichnet Salzpfannen.\nexport const LAKES = '${text}';\n/** Namen: Mitte in Zellen, Neigung, Länge in Zellen, deutsch, englisch. */\nexport const LAKE_NAMES: [number, number, number, number, string, string][] = [\n${names.map(([, x, y, g, l, de, en]) => `  [${x.toFixed(2)}, ${y.toFixed(2)}, ${g.toFixed(2)}, ${l.toFixed(1)}, '${de}', '${en}'],`).join('\n')}\n];\n`);
console.log(out.length, 'Seen,', names.length, 'Namen,', text.length, 'Zeichen');
