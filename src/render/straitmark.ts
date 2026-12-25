// Meerengen auf der nahen Karte: ein Leuchtturm am Ufer, dazu eine Kette mit Bojen, wenn die Durchfahrt für dich gesperrt ist.

import type { Graphics } from 'pixi.js';
import type { StraitId } from '../sim';

const INK = 0x0b1729, IVORY = 0xf1e9d6, GOLD = 0xe7b93f, RED = 0xd9513d;
/** Leuchtturm (x, y) und Durchfahrt (von, bis) relativ zur Uferzelle, in Zellen; nach dem gezeichneten Küstenverlauf gesetzt. */
const SPOT: Record<StraitId, readonly [number, number, number, number, number, number]> = {
  suez: [0.45, -2, -1.4, -1.9, -0.15, -1.9], malacca: [-2.4, -1.8, -2.7, -1.6, -3.7, 0.2], hormuz: [-0.35, 1.9, -0.1, 0.6, -0.3, 1.5], panama: [-1, -1.1, -1.6, -1.6, -0.2, -2.3],
  bosporus: [-2.9, -0.3, -2.6, -0.2, -0.9, -0.2], gibraltar: [0.95, -0.7, 1.1, -0.1, 1, 1.3], bab: [-1.4, -0.6, -3, -0.9, -1.8, -0.9], sund: [1.3, -0.8, -1.4, -1, 0.9, -1],
};
export type StraitState = 'mine' | 'shut' | 'open';
export function drawStrait(g: Graphics, id: StraitId, st: StraitState, x: number, y: number, u: number, cell: number): void {
  const [lx, ly, ax, ay, bx, by] = SPOT[id].map((v) => v * cell), x1 = x + ax, y1 = y + ay, x2 = x + bx, y2 = y + by;
  if (st === 'shut') {
    const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / (6 * u))), sag = 2.4 * u;
    g.moveTo(x1, y1).quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2).stroke({ color: INK, width: 1.8 * u, alpha: 0.85, cap: 'round' });
    for (let i = 0; i <= n; i++) { const f = i / n, px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f + 4 * sag * f * (1 - f); g.circle(px, py, 2.1 * u).fill({ color: RED }).stroke({ color: INK, width: 0.8 * u }); g.circle(px - 0.6 * u, py - 0.7 * u, 0.6 * u).fill({ color: IVORY, alpha: 0.8 }); }
  } else for (const [px, py] of [[x1, y1], [x2, y2]]) g.circle(px, py, 1.7 * u).fill({ color: st === 'mine' ? GOLD : 0x7fbf8e }).stroke({ color: INK, width: 0.8 * u });
  x += lx; y += ly;
  const b = y + 3 * u, p = (color: number, ...v: number[]) => g.poly(v.map((q, i) => (i % 2 ? b : x) + q * u)).fill({ color }).stroke({ color: INK, width: 0.8 * u, join: 'round' });
  g.ellipse(x, b, 7 * u, 2.4 * u).fill({ color: INK, alpha: 0.35 });
  g.circle(x, b - 17 * u, 8 * u).fill({ color: st === 'shut' ? RED : 0xffe2a0, alpha: 0.2 });
  p(0x6d6a66, -5, 0, -4, -2.4, 4, -2.4, 5, 0);
  p(IVORY, -3, -2.4, -2, -14, 2, -14, 3, -2.4);
  const band = st === 'mine' ? GOLD : RED;
  p(band, -2.75, -5.2, -2.5, -8, 2.5, -8, 2.75, -5.2); p(band, -2.25, -11, -2.05, -13.4, 2.05, -13.4, 2.25, -11);
  p(0x2a3b52, -2.8, -14, -2.8, -15, 2.8, -15, 2.8, -14);
  p(st === 'shut' ? 0xff8f7a : 0xffe08a, -1.6, -15, -1.6, -18.4, 1.6, -18.4, 1.6, -15);
  p(0x2a3b52, -2.4, -18.4, 0, -21, 2.4, -18.4);
}
