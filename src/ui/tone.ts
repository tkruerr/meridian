// Der gemeinsame Bildstil der Minispiele: Was sie zeichnen, bekommt die Palette der übrigen Filmszenen. Farben werden gedämpft, Schatten nachtblau, Lichter warm,
// ein heller Taghimmel wird zum Abendhimmel mit der Weltkugel als Sonne, und zum Schluss legt sich Licht über das Bild. Bildnisse und Flaggen bleiben, wie sie sind.

import { FILM_FINE, filmLevel } from './filmpace';

type Ctx = CanvasRenderingContext2D;
type RGB = [number, number, number];
interface Dress { on: boolean; sky: boolean; kind: string; base: number; raw: string; lone: readonly [number, number, number] | null; parts: number; fine: number; round: boolean; x0: number; y0: number; x1: number; y1: number }
const worn = new WeakMap<Ctx, Dress>(), firsts = new WeakMap<CanvasGradient, string>(), seen = new Map<string, string>();
const hsl = (r: number, g: number, b: number): RGB => { r /= 255; g /= 255; b /= 255; const a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const rgb = (h: number, s: number, l: number): RGB => { const f = (n: number): number => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
const mix = (a: RGB, b: RGB, q: number): RGB => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
function parse(v: string): [number, number, number, number] | null {
  if (v[0] === '#') { const q = v.length < 6 ? [...v.slice(1)].map((x) => parseInt(x + x, 16)) : [1, 3, 5, 7].map((i) => parseInt(v.slice(i, i + 2), 16)); return [q[0], q[1], q[2], Number.isNaN(q[3] ?? NaN) ? 1 : q[3] / 255]; }
  const m = v.startsWith('rgb') ? v.match(/[\d.]+/g) : null; return m && m.length > 2 ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null;
}
const NAVY: RGB = [14, 24, 48], AMBER: RGB = [240, 178, 112];
/** Eine Farbe im Stil des Spiels */
export function tone(v: string): string {
  const had = seen.get(v); if (had) return had; const q = parse(v); if (!q) return v;
  let [h, s, l] = hsl(q[0], q[1], q[2]);
  if (h > 70 && h < 165 && s > 0.12) { h += (158 - h) * 0.35; s *= 0.52; l *= l > 0.3 ? 0.62 : 0.8; } // Wiesen werden zu dunklem Tannengrün
  else if (h > 180 && h < 250 && l > 0.45) { s *= 0.55; l *= 0.72; }
  else if (h > 14 && h < 34 && s > 0.3 && l > 0.32 && l < 0.86) { s *= 0.86; l *= 0.93; } // Haut und Holz
  else { s *= 0.76; l *= l > 0.86 ? 0.93 : l > 0.4 ? 0.82 : 0.9; }
  let c = rgb(h, s, l); c = l < 0.42 ? mix(c, NAVY, 0.34 * (1 - l / 0.42) + 0.08) : mix(c, AMBER, 0.14);
  const a = q[3], out = a < 1 ? `rgba(${c.map(Math.round).join()},${a})` : `rgb(${c.map(Math.round).join()})`; if (seen.size > 6000) seen.clear(); seen.set(v, out); return out;
}
const letters = new Map<string, string>();
/** Schrift wie überall im Spiel: Überschriften in Marcellus, alles Übrige in Barlow. Geladen sind nur diese Schnitte, dicker als 600 gibt es nicht. */
export function lettering(v: string): string {
  const had = letters.get(v); if (had) return had; const m = v.match(/^\D*(?:\d{3}\s+)?([\d.]+)px\s*(.*)$/); if (!m) return v;
  const head = /Marcellus|Georgia|Bitter/.test(m[2]), out = head ? `400 ${+m[1]}px Marcellus, "Barlow Semi Condensed", Georgia, serif` : `600 ${Math.round(+m[1] * 10.8) / 10}px "Barlow Semi Condensed", sans-serif`;
  if (letters.size > 2000) letters.clear(); letters.set(v, out); return out;
}
/** Heller Himmel am Tag: blau oder orange, jedenfalls nicht dunkel */
export const day = (v: string): boolean => { const q = parse(v); if (!q) return false; const [h, s, l] = hsl(q[0], q[1], q[2]); return l > 0.42 && s > 0.25 && h > 180 && h < 235; };
/** Hier ist die große Fläche Wasser oder eine Landkarte, kein Himmel */
const WATER: ReadonlySet<string> = new Set(['boat', 'dive', 'hunt', 'lamp', 'quest', 'dog', 'sweep', 'raft', 'sheep', 'loaf', 'lion']);
/** Orange und gelbe Nachmittage draußen, die auch Abend werden */
const GLOW: ReadonlySet<string> = new Set(['gourd', 'penpal', 'capsule', 'homeward', 'proving', 'balloon']);
let dusk: HTMLCanvasElement | null = null;
function evening(): HTMLCanvasElement {
  if (dusk) return dusk; dusk = Object.assign(document.createElement('canvas'), { width: 1120, height: 420 }); const c = dusk.getContext('2d')!, hash = (n: number): number => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const g = c.createLinearGradient(0, 0, 0, 420); ['#1b2546', '#4a3f63', '#a86160', '#eeb478'].forEach((v, i) => g.addColorStop(i / 3, v)); c.fillStyle = g; c.fillRect(0, 0, 1120, 420);
  const cloud = (col: string, x: number, y: number, r: number, a: number): void => { c.save(); c.translate(x, y); c.scale(5, 0.42); const q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); c.globalAlpha = a; c.fillStyle = q; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  for (let i = 0; i < 26; i++) cloud(i % 3 ? '#3e3050' : '#ffc98a', hash(i * 1.7) * 1120, 40 + 250 * hash(i + 3), 34 + 40 * hash(i * 2.9), 0.28);
  const x = 700, y = 238, r = 112, h = c.createRadialGradient(x, y, r * 0.8, x, y, r * 2.1); h.addColorStop(0, 'rgba(255,214,150,.6)'); h.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = h; c.fillRect(x - 260, y - 260, 520, 520);
  const d = c.createLinearGradient(0, y - r, 0, y + r); d.addColorStop(0, '#fff0c4'); d.addColorStop(1, '#f3a765'); c.fillStyle = d; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(140,60,40,.32)'; c.lineWidth = 2; for (const q of [0.38, 0.78]) { c.beginPath(); c.ellipse(x, y, r * q, r, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y + r); for (const q of [-0.45, 0, 0.45]) { const w = r * Math.sqrt(1 - q * q); c.moveTo(x - w, y + r * q); c.lineTo(x + w, y + r * q); } c.stroke();
  for (let i = 0; i < 7; i++) cloud('#3e3050', 440 + hash(i * 5.3) * 520, 190 + 130 * hash(i * 2.2), 30, 0.3); return dusk;
}
let lamp: HTMLCanvasElement | null = null;
/** Lampenlicht oben, Nachtblau zum Rand: einmal klein gemalt und dann nur noch darübergelegt, damit nichts ruckelt */
function light(): HTMLCanvasElement {
  if (lamp) return lamp; lamp = Object.assign(document.createElement('canvas'), { width: 280, height: 205 }); const c = lamp.getContext('2d')!; c.scale(0.25, 0.25); c.translate(60, 60);
  const w = c.createLinearGradient(0, 0, 0, 560); w.addColorStop(0, 'rgba(255,196,120,.1)'); w.addColorStop(0.5, 'rgba(255,190,130,.03)'); w.addColorStop(1, 'rgba(10,18,50,.16)'); c.fillStyle = w; c.fillRect(-60, -60, 1120, 820);
  const g = c.createRadialGradient(500, 200, 190, 500, 230, 640); g.addColorStop(0, 'rgba(10,16,34,0)'); g.addColorStop(0.55, 'rgba(10,16,34,.22)'); g.addColorStop(1, 'rgba(8,12,28,.78)'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820); return lamp;
}
function sew(c: Ctx): Dress {
  const d: Dress = { on: false, sky: false, kind: '', base: 1, raw: '', lone: null, parts: 0, fine: 16, round: false, x0: 0, y0: 0, x1: 0, y1: 0 }, P = CanvasRenderingContext2D.prototype; worn.set(c, d);
  for (const k of ['fillStyle', 'strokeStyle'] as const) { const q = Object.getOwnPropertyDescriptor(P, k)!; Object.defineProperty(c, k, { configurable: true, get: () => q.get!.call(c), set: (v: string | CanvasGradient) => { if (k === 'fillStyle') d.raw = typeof v === 'string' ? v : firsts.get(v) ?? ''; q.set!.call(c, d.on && typeof v === 'string' ? tone(v) : v); } }); }
  const font = Object.getOwnPropertyDescriptor(P, 'font')!; Object.defineProperty(c, 'font', { configurable: true, get: () => font.get!.call(c), set: (v: string) => font.set!.call(c, d.on ? lettering(v) : v) });
  for (const k of ['createLinearGradient', 'createRadialGradient'] as const) (c as unknown as Record<string, unknown>)[k] = (...a: number[]): CanvasGradient => {
    const g = (P[k] as (...x: number[]) => CanvasGradient).apply(c, a); if (d.on) { const add = g.addColorStop.bind(g); g.addColorStop = (at: number, v: string): void => { if (!firsts.has(g)) firsts.set(g, v); add(at, tone(v)); }; } return g;
  };
  const paint = Object.getOwnPropertyDescriptor(P, 'fillStyle')!.set!, veil = (v: string | CanvasGradient, f: () => void): void => { const was = c.fillStyle; paint.call(c, v); f(); paint.call(c, was); };
  c.fillRect = (x: number, y: number, w: number, h: number): void => {
    if (d.on && d.sky && w === h && w >= 170 && w <= 320 && y + h / 2 <= 110 && c.getTransform().a === d.base) { const q = parse(d.raw); if (q) { const [e, , l] = hsl(q[0], q[1], q[2]); if (e > 35 && e < 62 && l > 0.68) return; } } // der Schein der alten Sonne
    if (!d.on || w < 900 || h <= 120 || y > 0 || (h >= 480 && WATER.has(d.kind))) { P.fillRect.call(c, x, y, w, h); return; }
    if (d.sky) { if (!day(d.raw)) P.fillRect.call(c, x, y, w, h); return; }
    if (GLOW.has(d.kind) || (h < 480 && day(d.raw))) { const e = Math.min(h, 440); d.sky = true; if (h > e) { paint.call(c, '#c08560'); P.fillRect.call(c, x, y, w, h); } c.drawImage(evening(), x, y, w, e); return; }
    P.fillRect.call(c, x, y, w, h); const q = parse(d.raw); if (q && q[3] === 1 && hsl(q[0], q[1], q[2])[2] > 0.5) veil('rgba(38,22,34,.5)', () => P.fillRect.call(c, x, y, w, h)); // helle Wände bekommen Lampenlicht
  };
  const span = (a: number, b: number, e: number, f: number): void => { if (a < d.x0) d.x0 = a; if (b < d.y0) d.y0 = b; if (e > d.x1) d.x1 = e; if (f > d.y1) d.y1 = f; };
  c.beginPath = (): void => { d.parts = 0; d.round = false; d.lone = null; d.x0 = d.y0 = 1e9; d.x1 = d.y1 = -1e9; P.beginPath.call(c); };
  c.ellipse = (...a: Parameters<Ctx['ellipse']>): void => { d.lone = d.parts++ ? null : [a[1], a[2], a[3]]; d.round = true; span(a[0] - a[2], a[1] - a[3], a[0] + a[2], a[1] + a[3]); P.ellipse.apply(c, a); };
  c.roundRect = (...a: Parameters<Ctx['roundRect']>): void => { d.parts += 2; span(a[0], a[1], a[0] + a[2], a[1] + a[3]); P.roundRect.apply(c, a); };
  c.lineTo = (x: number, y: number): void => { d.parts += 2; span(x, y, x, y); P.lineTo.call(c, x, y); };
  c.fill = (...a: unknown[]): void => { // Die alte gemalte Sonne und weiße Wölkchen gehören nicht in den Abendhimmel
    if (d.on && d.sky && d.parts === 1 && d.lone && d.lone[0] < 230 && Math.abs(c.getTransform().a - d.base) < 0.01) { const q = parse(d.raw); if (q) { const [h, s, l] = hsl(q[0], q[1], q[2]); if (d.lone[1] > 19 && d.lone[1] === d.lone[2] && l > 0.68 && h > 35 && h < 62 && s > 0.6) return; if (q[3] < 1 && l > 0.97) { veil(`rgba(84,62,92,${q[3] * 0.4})`, () => (P.fill as (...x: unknown[]) => void).apply(c, a)); return; } } }
    (P.fill as (...x: unknown[]) => void).apply(c, a);
    // Formen bekommen Rundung: Licht von links oben, Schatten rechts unten
    const w = d.x1 - d.x0, h = d.y1 - d.y0; if (!d.on || !(d.raw[0] === '#') || d.raw.length > 7 || w < 7 || h < 7 || w > 700 || c.globalAlpha < 1) return; const m = c.getTransform(), z = Math.hypot(m.a, m.b) / d.base; if (Math.min(w, h) * z < d.fine) return;
    const x = (d.x0 + d.x1) / 2, y = (d.y0 + d.y1) / 2, g = P.createLinearGradient.call(c, x - w * 0.3, y - h * 0.5, x + w * 0.3, y + h * 0.5), big = (Math.min(w, h) * z > 90 ? 0.55 : 1) * (d.round ? 0.85 : 0.45); g.addColorStop(0, `rgba(255,226,170,${0.2 * big})`); g.addColorStop(0.42, 'rgba(255,226,170,0)'); g.addColorStop(1, `rgba(8,12,34,${0.4 * big})`); veil(g, () => (P.fill as (...x: unknown[]) => void).apply(c, a));
  };
  return d;
}
/** Zeichnet f im Stil des Spiels und legt danach Licht und Schatten über das Bild (1000 breit). */
export function dress(c: Ctx, kind: string, f: () => void): void {
  const d = worn.get(c) ?? sew(c); d.on = true; d.fine = FILM_FINE[filmLevel()]; d.kind = kind; d.sky = false; d.base = c.getTransform().a;
  try { f(); } finally { d.on = false; }
  c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(light(), -60, -60, 1120, 820); c.restore();
}
/** Neues Bild im selben Gemälde: Himmel und Art der Szene beginnen von vorn */
export function anew(c: Ctx, kind: string): void { const d = worn.get(c); if (d) { d.sky = false; d.kind = kind; } }
/** Nur die Farben, für kleine Kartenbilder ohne eigenes Licht */
export function tint(c: Ctx, f: () => void): void { const d = worn.get(c) ?? sew(c); d.on = true; d.fine = 9; d.kind = ''; d.sky = false; d.base = c.getTransform().a; try { f(); } finally { d.on = false; } }
/** Bildnisse und Flaggen haben schon ihre richtigen Farben */
export function plain<T>(c: Ctx, f: () => T): T { const d = worn.get(c), was = d?.on; if (d) d.on = false; try { return f(); } finally { if (d) d.on = !!was; } }
