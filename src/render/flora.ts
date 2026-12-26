// Bewuchs auf der nahen Karte: Urwald, Nadelwald, Laubbäume, Schirmakazien, Palmen, Kakteen und Dünen.
// Die Zeichen stehen fest auf der Karte, wachsen mit ihr und werden einmal gebaut. Danach kosten sie nur noch einen Zeichenaufruf.

import { Particle, ParticleContainer, Rectangle, Texture } from 'pixi.js';
import type { GameState } from '../sim';
import { frozen } from './lakes';
import { ARID } from './terrain';

export const FLORA_ZOOM = 1.5; // ab hier blendet der Bewuchs ein
export const FLORA = ['jungle', 'fir', 'leaf', 'acacia', 'palm', 'cactus', 'dune'] as const;
export type FloraKind = (typeof FLORA)[number];
export interface Plant { x: number; y: number; kind: FloraKind; size: number; v: number }

const PX = 64, STEP = 2; // Kantenlänge eines Zeichens im Bogen, Raster der Standorte in Zellen
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** Was wächst hier? `p` ist der Anteil der Standorte, die besetzt werden. */
function habitat(relief: number, lat: number, lon: number, arid: boolean): [FloraKind, number] | null {
  const a = Math.abs(lat), america = lon < -30;
  if (relief === 3) return ['jungle', 0.8];
  if (relief === 2) return ['dune', 0.26];
  if (relief !== 0) return null; // Gebirge und Tundra haben ihr eigenes Bild
  if (lat > 59 && lon > -74 && lon < -11) return null; // Grönland und Island
  if (arid) return america && a < 40 ? ['cactus', 0.14] : a < 34 ? ['palm', 0.07] : null;
  if (lat > 55) return lat < 68 ? ['fir', 0.5] : null;
  if (a < 20) return ['acacia', 0.11];
  return ['leaf', 0.12];
}

/** Standorte in Zellen, für jede Karte und jeden Start dieselben. Städte und Küsten bleiben frei. */
export function plants(s: Pick<GameState, 'W' | 'H' | 'terrain' | 'relief' | 'cities'>): Plant[] {
  const { W, H, terrain, relief } = s, out: Plant[] = [];
  if (!relief) return out;
  const town = new Set<number>();
  for (const c of s.cities ?? []) for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) town.add(c.cell + dy * W + dx);
  const land = (x: number, y: number) => y >= 0 && y < H && terrain[y * W + ((x + W) % W)] > 0;
  for (let gy = 0; gy < H; gy += STEP) for (let gx = 0; gx < W; gx += STEP) {
    const n = gy * W + gx, x = gx + rnd(n) * STEP, y = gy + rnd(n + 0.37) * STEP, cx = Math.floor(x), cy = Math.floor(y), i = cy * W + cx;
    if (cx >= W || !land(cx, cy) || !land(cx - 2, cy) || !land(cx + 2, cy) || !land(cx, cy - 2) || !land(cx, cy + 1) || town.has(i)) continue;
    const lon = (x * 360) / W - 180, lat = 90 - (y * 360) / W;
    const arid = ARID.some(([a, b, rx, ry]) => Math.hypot((lon - a) / rx, (lat - b) / ry) < 0.8);
    const h = habitat(relief[i], lat, lon, arid);
    // Wälder stehen in Gruppen, nicht gleichmäßig verstreut
    const grove = 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(y * 0.13) * 2) * Math.cos(y * 0.19 + x * 0.05);
    if (!h || rnd(n + 0.71) > h[1] * 1.7 * grove * grove) continue;
    out.push({ x, y, kind: h[0], size: (h[0] === 'dune' ? 1.15 : 0.62) + rnd(n + 0.13) * 0.4, v: rnd(n + 0.91) < 0.5 ? 0 : 1 });
  }
  return out;
}

type Ctx = CanvasRenderingContext2D;
function tree(c: Ctx, x: number, y: number, r: number, body: string, light: string): void {
  c.fillStyle = 'rgba(9,18,30,.28)'; c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.9, r * 1.05, r * 0.32, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x - r * 0.45, y, r * 0.62, 0, 7); c.arc(x + r * 0.5, y + r * 0.08, r * 0.58, 0, 7); c.arc(x, y - r * 0.42, r * 0.68, 0, 7);
  c.fillStyle = body; c.fill('nonzero');
  c.fillStyle = light; c.beginPath(); c.arc(x - r * 0.22, y - r * 0.55, r * 0.36, 0, 7); c.arc(x - r * 0.62, y - r * 0.12, r * 0.26, 0, 7); c.fill();
}
function fir(c: Ctx, x: number, y: number, h: number, snow: boolean): void {
  c.fillStyle = 'rgba(9,18,30,.28)'; c.beginPath(); c.ellipse(x + h * 0.14, y, h * 0.36, h * 0.09, 0, 0, 7); c.fill();
  for (let k = 0; k < 3; k++) {
    const w = h * (0.32 - k * 0.075), b = y - h * (0.06 + k * 0.25), t = b - h * 0.42;
    c.fillStyle = '#1d4438'; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x, t); c.lineTo(x + w, b); c.fill();
    c.fillStyle = '#3c6e57'; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x, t); c.lineTo(x - w * 0.1, b); c.fill();
    if (snow) { c.fillStyle = '#eef3f4'; c.beginPath(); c.moveTo(x - w * 0.72, b - h * 0.12); c.lineTo(x, t); c.lineTo(x + w * 0.62, b - h * 0.16); c.lineTo(x + w * 0.2, b - h * 0.19); c.lineTo(x - w * 0.1, b - h * 0.1); c.lineTo(x - w * 0.35, b - h * 0.17); c.fill(); }
  }
}
/** Kahler Laubbaum im Winter, Schnee auf den Ästen. */
function bare(c: Ctx, x: number, y: number, h: number): void {
  c.fillStyle = 'rgba(9,18,30,.24)'; c.beginPath(); c.ellipse(x + h * 0.12, y, h * 0.34, h * 0.09, 0, 0, 7); c.fill();
  c.lineCap = 'round';
  for (const [col, w, up] of [['#4b3d33', h * 0.1, 0], ['#eef3f4', h * 0.045, -h * 0.045]] as const) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    if (!up) { c.moveTo(x, y); c.lineTo(x, y - h * 0.9); }
    for (const [at, dx, dy] of [[0.35, -0.32, 0.3], [0.45, 0.34, 0.28], [0.62, -0.2, 0.26], [0.68, 0.2, 0.22]]) { c.moveTo(x, y - h * at + up); c.lineTo(x + h * dx, y - h * (at + dy) + up); }
    c.stroke();
  }
}
function fronds(c: Ctx, x: number, y: number, r: number): void {
  c.lineCap = 'round'; c.lineWidth = r * 0.24;
  for (let k = 0; k < 6; k++) { const a = Math.PI * (1.05 + k * 0.18), q = x + Math.cos(a) * r, z = y + Math.sin(a) * r * 0.55; c.strokeStyle = k < 3 ? '#4d8a4c' : '#2c5f3b'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(q, z - r * 0.35, x + Math.cos(a) * r * 1.15, z + r * 0.45); c.stroke(); }
}
/** Zeichnet ein Zeichen in ein Feld von 64 Bildpunkten, Fuß unten in der Mitte. */
export function drawPlant(c: Ctx, kind: FloraKind, v: number, snow = false): void {
  if (kind === 'jungle') {
    tree(c, 22, 32, 13, '#1f5236', '#3f7d4a'); tree(c, 43, 34, 12, '#1b4a33', '#38734a'); tree(c, 32, 46, 14, '#23593a', '#478852');
    if (v) { c.strokeStyle = '#4a3a28'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(47, 40); c.quadraticCurveTo(50, 26, 48, 17); c.stroke(); fronds(c, 48, 17, 10); }
  } else if (kind === 'fir') { fir(c, 20, 50, 32, snow); fir(c, 45, 52, 28, snow); if (v) fir(c, 32, 58, 36, snow); else fir(c, 33, 42, 24, snow); }
  else if (kind === 'leaf' && snow) { bare(c, 24, 50, 26); bare(c, v ? 43 : 42, v ? 57 : 44, v ? 24 : 18); }
  else if (kind === 'leaf') { tree(c, 24, 38, 12, '#3b5f36', '#6b8f4e'); if (v) tree(c, 42, 46, 11, '#34573a', '#5f8650'); else tree(c, 41, 34, 8, '#34573a', '#5f8650'); }
  else if (kind === 'acacia') {
    c.fillStyle = 'rgba(9,18,30,.26)'; c.beginPath(); c.ellipse(36, 54, 18, 4, 0, 0, 7); c.fill();
    c.strokeStyle = '#4a3826'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 54); c.lineTo(31, 40); c.lineTo(20, 30); c.moveTo(31, 41); c.lineTo(43, 29); c.stroke();
    c.fillStyle = '#4a6433'; c.beginPath(); c.ellipse(32, 28, 21, 6.5, v ? 0.06 : -0.06, 0, 7); c.fill();
    c.fillStyle = '#7d9449'; c.beginPath(); c.ellipse(27, 25.5, 13, 3.2, 0, 0, 7); c.fill();
  } else if (kind === 'palm') {
    c.fillStyle = 'rgba(9,18,30,.26)'; c.beginPath(); c.ellipse(36, 56, 13, 3.4, 0, 0, 7); c.fill();
    c.strokeStyle = '#5a4229'; c.lineCap = 'round'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(30, 56); c.quadraticCurveTo(v ? 38 : 24, 38, 33, 24); c.stroke(); fronds(c, 33, 23, 16);
  } else if (kind === 'cactus') {
    c.fillStyle = 'rgba(9,18,30,.26)'; c.beginPath(); c.ellipse(36, 55, 11, 3, 0, 0, 7); c.fill();
    for (const [w, col, d] of [[7, '#2f5c3c', 0], [2.2, '#6d9a5e', -1.6]] as const) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(32 + d, 54); c.lineTo(32 + d, 24); c.moveTo(32 + d, 44); c.lineTo(21 + d, 42); c.lineTo(21 + d, 33); if (v) { c.moveTo(32 + d, 39); c.lineTo(43 + d, 37); c.lineTo(43 + d, 28); } c.stroke(); }
  } else {
    for (const [x, y, w] of v ? [[8, 40, 40], [26, 52, 32]] : [[14, 46, 42]]) {
      c.fillStyle = 'rgba(255,240,200,.46)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.42, y - w * 0.42, x + w * 0.6, y - w * 0.2); c.quadraticCurveTo(x + w * 0.45, y - w * 0.08, x + w * 0.5, y); c.fill();
      c.fillStyle = 'rgba(60,36,14,.46)'; c.beginPath(); c.moveTo(x + w * 0.6, y - w * 0.2); c.quadraticCurveTo(x + w * 0.45, y - w * 0.08, x + w * 0.5, y); c.lineTo(x + w, y); c.quadraticCurveTo(x + w * 0.78, y - w * 0.06, x + w * 0.6, y - w * 0.2); c.fill();
    }
  }
}

/** Alle Pflanzen als eine Ebene. `cell` ist die Größe einer Zelle in Weltkoordinaten. `winter` tauscht die Bilder nach der Jahreszeit (1 Nordwinter, -1 Nordsommer). */
export function floraLayer(s: GameState, cell: number): { view: ParticleContainer; winter: (season: number) => void } {
  const cv = document.createElement('canvas'); cv.width = PX * FLORA.length; cv.height = PX * 4;
  const c = cv.getContext('2d')!;
  // Reihen 0 und 1 sind grün, 2 und 3 verschneit
  FLORA.forEach((k, i) => { for (const v of [0, 1, 2, 3]) { c.save(); c.translate(i * PX, v * PX); c.beginPath(); c.rect(0, 0, PX, PX); c.clip(); drawPlant(c, k, v % 2, v > 1); c.restore(); } });
  const base = Texture.from(cv); base.source.autoGenerateMipmaps = true; base.source.scaleMode = 'linear';
  const tex = FLORA.map((_, i) => [0, 1, 2, 3].map((v) => new Texture({ source: base.source, frame: new Rectangle(i * PX, v * PX, PX, PX) })));
  const view = new ParticleContainer({ texture: base, dynamicProperties: { position: false, vertex: false, rotation: false, color: false, uvs: false }, boundsArea: new Rectangle(0, 0, s.W * cell, s.H * cell) });
  const cold: { p: Particle; lat: number; at: number; t: Texture[]; v: number }[] = [];
  for (const p of plants(s)) {
    const k = (p.size * cell * 2) / PX, set = tex[FLORA.indexOf(p.kind)], q = new Particle({ texture: set[p.v], x: p.x * cell, y: p.y * cell, scaleX: k, scaleY: k, anchorX: 0.5, anchorY: 0.85 });
    view.addParticle(q);
    if (p.kind === 'fir' || p.kind === 'leaf') cold.push({ p: q, lat: 90 - (p.y * 360) / s.W, at: 0.25 + 0.5 * rnd(p.x + p.y * 3.1), t: set, v: p.v });
  }
  view.eventMode = 'none';
  let last = NaN;
  return { view, winter(season) {
    const now = Math.round(season * 12) / 12;
    if (now === last) return;
    last = now;
    let any = false;
    for (const x of cold) { const want = x.t[x.v + (frozen(x.lat, now) > x.at ? 2 : 0)]; if (x.p.texture !== want) { x.p.texture = want; any = true; } }
    if (any) view.update();
  } };
}
