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

const out = [];
for (const f of read('tools/cache/ne_50m_rivers_lake_centerlines.geojson').features) {
  // Auch die Mittellinien der Seen, damit Flüsse durch Stauseen nicht abreißen
  const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const line of lines) {
    // An der Küste endet der Fluss mit dem ersten Punkt im Wasser
    let part = [];
    const flush = () => { if (part.length > 1) { const s = simplify(part); if (s.length > 1) out.push([f.properties.scalerank, s]); } part = []; };
    let before = null;
    for (const [lon, lat] of line) {
      const q = [(lon + 180) * PER, (90 - lat) * PER];
      if (isLand(q)) { if (!part.length && before) part.push(before); part.push(q); } else { if (part.length) part.push(q); flush(); }
      before = q;
    }
    flush();
  }
}
out.sort((a, b) => a[0] - b[0]);
const text = out.map(([rank, p]) => {
  let x0 = 0, y0 = 0;
  return rank + ':' + p.map(([x, y]) => { const X = Math.round(x * Q), Y = Math.round(y * Q), s = `${X - x0},${Y - y0}`; x0 = X; y0 = Y; return s; }).join(' ');
}).join(';');
fs.writeFileSync(path.join(root, 'src/data/rivers.ts'), `// Erzeugt von tools/build-rivers.mjs aus Natural Earth 1:50m (gemeinfrei). Nicht von Hand ändern.\n// Je Fluss „Rang:dx,dy dx,dy …“ in Zwanzigstelzellen, der erste Punkt zählt vom Kartenrand.\nexport const RIVERS = '${text}';\n`);
console.log(out.length, 'Flussstücke,', out.reduce((n, r) => n + r[1].length, 0), 'Punkte,', text.length, 'Zeichen');
