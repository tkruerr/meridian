// Große Seen auf der Karte: reine Optik, ohne Wirkung auf Bewegung oder Kampf.

import type { Graphics } from 'pixi.js';
import { LAKES } from '../data/lakes';
import type { Box } from './rivers';

/** Ufer und Inseln in Weltkoordinaten. */
export interface Lake { shore: number[]; isles: number[][]; salt: boolean; /** Kantenlänge eines gleich großen Quadrats. */ size: number; x0: number; y0: number; x1: number; y1: number }

export function lakeShapes(cell: number): Lake[] {
  return LAKES.split(';').map((l) => {
    const salt = l[0] === '!', [shore, ...isles] = (salt ? l.slice(1) : l).split('|').map((r) => {
      let x = 0, y = 0;
      const pts: number[] = [];
      for (const q of r.split(' ')) { const [dx, dy] = q.split(','); x += Number(dx); y += Number(dy); pts.push((x * cell) / 20, (y * cell) / 20); }
      return round(pts);
    });
    const xs = shore.filter((_, i) => !(i % 2)), ys = shore.filter((_, i) => i % 2);
    let area = 0;
    for (let i = 0, j = shore.length - 2; i < shore.length; j = i, i += 2) area += shore[j] * shore[i + 1] - shore[i] * shore[j + 1];
    return { shore, isles, salt, size: Math.sqrt(Math.abs(area) / 2), x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  });
}
/** Rundet die Ecken eines geschlossenen Rings ab. */
function round(p: number[]): number[] {
  const out: number[] = [], n = p.length;
  for (let i = 0; i < n; i += 2) for (const j of [(i + n - 2) % n, (i + 2) % n]) out.push(p[i] + (p[j] - p[i]) * 0.25, p[i + 1] + (p[j + 1] - p[i + 1]) * 0.25);
  return out;
}
const inRing = (p: number[], x: number, y: number): boolean => {
  let on = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) on = !on;
  return on;
};
/** Liegt der Punkt im Wasser eines Sees? Inseln und Salzpfannen zählen als Land. */
export function inLake(lakes: Lake[], x: number, y: number): boolean {
  return lakes.some((l) => !l.salt && x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1 && inRing(l.shore, x, y) && !l.isles.some((r) => inRing(r, x, y)));
}

/** Teilt eine Straße (Bogen mit Stützpunkt) in Stücke an Land und Fährstrecken über einen See. null: Sie berührt keinen See. */
export function crossings(lakes: Lake[], [x0, y0, mx, my, x1, y1]: [number, number, number, number, number, number]): { wet: boolean; pts: number[] }[] | null {
  const lo = [Math.min(x0, mx, x1), Math.min(y0, my, y1)], hi = [Math.max(x0, mx, x1), Math.max(y0, my, y1)];
  const near = lakes.filter((l) => !l.salt && l.x1 > lo[0] && l.x0 < hi[0] && l.y1 > lo[1] && l.y0 < hi[1]);
  if (!near.length) return null;
  const N = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)), out: { wet: boolean; pts: number[] }[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, o = 1 - k, x = o * o * x0 + 2 * o * k * mx + k * k * x1, y = o * o * y0 + 2 * o * k * my + k * k * y1, wet = inLake(near, x, y), last = out[out.length - 1];
    if (last) last.pts.push(x, y);
    if (!last || last.wet !== wet) out.push({ wet, pts: [x, y] });
  }
  return out.some((p) => p.wet) ? out.filter((p) => p.pts.length > 2) : null;
}

/** Eis auf einem See, 0 bis 1: im Winter der jeweiligen Halbkugel, je weiter vom Äquator, desto länger. */
export function frozen(lat: number, season: number): number {
  const cold = lat > 0 ? season : -season;
  return Math.min(1, Math.max(0, (Math.abs(lat) - 57 + 11 * cold) / 7));
}

/** Wie dunkel es an einem Ort ist, 0 bis 1. Dieselbe Rechnung wie für das Land im Shader (terrain.ts, NIGHT). x: 0 bis 1 von West nach Ost. */
export function nightAt(x: number, lat: number, season: number, time: number): number {
  const la = (lat * Math.PI) / 180, tilt = -0.409 * season, hour = (x + time / 250) * Math.PI * 2;
  const k = Math.min(1, Math.max(0, (-0.08 - (Math.sin(la) * Math.sin(tilt) + Math.cos(la) * Math.cos(tilt) * Math.cos(hour))) / 0.42));
  return k * k * (3 - 2 * k);
}
/** Farbe im Dunkeln, so getönt wie das Land daneben. */
export function dim(color: number, dark: number): number {
  const c = (shift: number, k: number) => Math.round(((color >> shift) & 255) * (1 - (1 - k) * dark)) << shift;
  return c(16, 0.67) | c(8, 0.71) | c(0, 0.82);
}

/** Wie weit die Seen im Ausschnitt zugefroren sind, in Vierteln. Nur wenn sich das ändert, lohnt ein neues Bild. */
export function iceKey(lakes: Lake[], box: Box, cell: number, season: number): string {
  let key = '';
  for (const l of lakes) if (!l.salt && l.x1 >= box.x && l.x0 <= box.x + box.width && l.y1 >= box.y && l.y0 <= box.y + box.height) key += Math.round(frozen(90 - (((l.y0 + l.y1) / 2 / cell) * 360) / 900, season) * 4);
  return key;
}
/** Zeichnet die Seen im Ausschnitt: dunkles Ufer, Wasser in der Farbe des Küstenmeers, innen ein heller Saum. Kleine Seen erscheinen erst aus der Nähe. season: 1 im tiefsten Winter des Nordens, -1 im Sommer; night: wie stark die Nacht gerade gezeigt wird, 0 bis 1. */
export function drawLakes(g: Graphics, lakes: Lake[], scale: number, box: Box, cell: number, season: number, night = 0, time = 0): void {
  g.clear();
  const u = 1 / scale, rim = Math.min(3.2, 0.3 + 0.75 * scale);
  for (const l of lakes) {
    const wide = l.size * scale, slim = (l.size * l.size) / ((l.x1 - l.x0) * (l.y1 - l.y0)), from = slim < 0.3 ? 22 : 9; // verästelte Seen brauchen mehr Platz
    if (wide < from || l.x1 < box.x || l.x0 > box.x + box.width || l.y1 < box.y || l.y0 > box.y + box.height) continue;
    const a = Math.min(1, (wide - from) / (from * 0.6)), rings = [l.shore, ...(wide > 24 ? l.isles : [])];
    const lat = 90 - (((l.y0 + l.y1) / 2 / cell) * 360) / 900, ice = l.salt ? 0 : frozen(lat, season), dark = night && night * nightAt((l.x0 + l.x1) / 2 / cell / 900, lat, season, time);
    g.poly(l.shore).fill({ color: dim(l.salt ? 0xe2dccb : 0x2b6280, dark), alpha: (l.salt ? 0.8 : 0.93) * a });
    for (const r of rings.slice(1)) g.poly(r).cut();
    for (const r of rings) g.poly(r).stroke({ color: dim(l.salt ? 0xf6f2e6 : 0x9acfdb, dark), width: rim * 2 * u, alpha: 0.5 * a, alignment: r === l.shore ? 1 : 0, join: 'round' });
    if (ice > 0) { g.poly(l.shore).fill({ color: dim(0xdbe9ef, dark), alpha: 0.78 * ice * a }); for (const r of rings.slice(1)) g.poly(r).cut(); }
    for (const r of rings) g.poly(r).stroke({ color: 0x10273a, width: Math.min(1.5, 0.5 + 0.3 * scale) * u, alpha: 0.8 * a, join: 'round' });
  }
}
