// Wetter aus der Nähe: ziehende Regen-, Schnee- und Gewitterwolken über Gegenden, in denen es viel regnet.
// Die Wolken selbst zeichnet ein eigener Shader (clouds.ts), hier entstehen ihre Orte und der Niederschlag.
// Reine Darstellung ohne Wirkung im Spiel. Wirbelstürme auf den Meeren zeichnet der Shader allein.

import type { Graphics } from 'pixi.js';

const RAIN = 0xc4dcee;
export type Sky = 'rain' | 'snow' | 'thunder';
export interface Shower { x: number; y: number; sky: Sky; seed: number; /** 0 bis 1: wie dicht, am Anfang und Ende dünn */ force: number }
/** So viele Wolken sind höchstens zugleich im Bild. */
export const SKIES = 6;

const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
/** Regenreiche Gegenden: Breite, Länge. */
const WET: [number, number][] = [
  [54, -4], [51, 8], [47, 14], [60, 11], [56, 28], [59, 44], [44, 21], [61, 72], [56, 95], [50, 128], [44, -76], [40, -87], [48, -122], [52, -110], [56, -75], [32, -88], [15, -88], [4, -74], [-4, -62], [-10, -52], [-24, -51], [-37, -64],
  [7, 5], [2, 20], [-2, 28], [-12, 30], [9, 38], [22, 84], [12, 77], [27, 112], [36, 138], [17, 103], [1, 113], [-3, 140], [-17, 133], [-33, 148], [-42, 172],
];
const SPAN = 80; // Sekunden
/** Weich an und aus: Anteil der Lebenszeit k. */
const swell = (k: number) => Math.min(1, Math.min(k, 1 - k) * 4);

/** Schauer zur Zeit t (Sekunden), Jahrestag day. Orte in Zellen auf einer Karte der Breite W und Höhe H. */
export function showers(t: number, day: number, W: number, H: number): Shower[] {
  const out: Shower[] = [];
  WET.forEach(([lat, lon], i) => {
    const at = t / SPAN + noise(i + 5) * 3, round = Math.floor(at), k = at - round, seed = i * 31 + round * 7;
    if (noise(seed) > 0.45) return; // meistens ist der Himmel klar
    const winter = (Math.cos(((day - 15) / 365) * Math.PI * 2) * Math.sign(lat) + 1) / 2; // 1 = tiefster Winter
    const y = lat + (noise(seed + 1) - 0.5) * 7, x = lon + (noise(seed + 2) - 0.5) * 9 + (Math.abs(lat) > 28 ? 1 : -1) * (k - 0.5) * 6; // Westwind, in den Tropen Passat
    const sky: Sky = Math.abs(lat) > 42 && winter > 0.72 ? 'snow' : Math.abs(lat) < 24 || (winter < 0.3 && noise(seed + 3) > 0.4) ? 'thunder' : 'rain';
    out.push({ x: ((x + 180) / 360) * W, y: ((90 - y) / 180) * H, sky, seed, force: swell(k) });
  });
  return out;
}
/** Blitzt es gerade? Selten und kurz, höchstens ein Aufleuchten alle paar Sekunden. */
export const flashes = (q: Shower, t: number): boolean => q.sky === 'thunder' && noise(q.seed + Math.floor(t / 0.26) * 1.37) > 0.965;

/** Niederschlag und Blitz unter der Wolke. u = ein Bildpunkt, c = Größe einer Zelle. */
export function drawShower(g: Graphics, q: Shower, c: number, u: number, t: number): void {
  const x = q.x * c, y = q.y * c, a = q.force, wide = 3.2 * c, fall = q.sky === 'snow' ? 0.35 : 1.5;
  for (let i = 0; i < 60; i++) {
    const w = noise(q.seed + i * 1.9) * 2 - 1, k = (t * fall * (0.8 + 0.4 * noise(i)) + noise(q.seed + i * 5.3)) % 1;
    const px = x + w * wide + k * 0.5 * c, py = y + (0.6 + k * 2.6 - Math.abs(w) * 0.5) * c, on = Math.sin(k * Math.PI) * a;
    if (q.sky === 'snow') g.circle(px + Math.sin(k * 7 + i) * 0.16 * c, py, 1.4 * u).fill({ color: 0xffffff, alpha: 0.9 * on });
    else g.moveTo(px, py).lineTo(px + 1.8 * u, py + 9 * u).stroke({ color: RAIN, width: 1.2 * u, alpha: 0.6 * on });
  }
  if (!flashes(q, t)) return;
  const beat = Math.floor(t / 0.13);
  let bx = x + (noise(q.seed + beat) - 0.5) * wide, by = y + 0.5 * c;
  const p = [bx, by];
  for (let i = 0; i < 5; i++) { bx += (noise(beat + i * 2.1) - 0.45) * 0.8 * c; by += 0.5 * c; p.push(bx, by); }
  for (const [width, color, alpha] of [[5, 0xffe08a, 0.35], [2, 0xfff8dc, 1]] as const) g.poly(p, false).stroke({ color, width: width * u, alpha: alpha * a, join: 'round', cap: 'round' });
}
