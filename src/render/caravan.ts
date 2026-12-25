// Züge auf der großen Handelsroute: Sie pendeln auf den offenen Abschnitten zwischen der eigenen Hauptstadt und dem letzten offenen Ziel.

import type { Graphics } from 'pixi.js';
import { roadOpen, type GameState } from '../sim';
import type { Road } from './cityscape';
import { onRoad } from './traffic';

const INK = 0x0b1729, IVORY = 0xf1e9d6, GOLD = 0xe7b93f, LOAD = [0xd9513d, 0x5f93b8, 0xe7b93f, 0x6fa77b];
/** Bögen der Route von Hauptstadt zu Hauptstadt; null, wo sie über den Kartenrand führt. */
export function routeRoads(s: GameState, cell: number): (Road | null)[] {
  const r = s.road, W = s.W, at = (c: number): [number, number] => { const k = s.countries[c].capital; return [((k % W) + 0.5) * cell, (Math.floor(k / W) + 0.5) * cell]; };
  if (!r) return [];
  let from = at(s.player);
  return r.path.map((c, i) => {
    const a = from, b = (from = at(c)), dx = b[0] - a[0], dy = b[1] - a[1], bend = (i % 2 ? -1 : 1) * 0.12;
    return Math.abs(dx) < (W * cell) / 2 ? [a[0], a[1], (a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend, b[0], b[1]] : null;
  });
}
const SPEED = 16, GAP = 330, CARS = 5, CAR = 6.6; // in Bildpunkten: je Sekunde, zwischen zwei Zügen, Wagen je Zug, Wagenlänge
/** Zeichnet alle Züge; `u` ist ein Bildpunkt in Weltmaß. Liefert ihre Zahl. */
export function drawCaravan(g: Graphics, s: GameState, cell: number, u: number, time: number): number {
  const open = roadOpen(s), roads = routeRoads(s, cell).slice(0, open), size = u * Math.min(2.5, 1.6 + 0.16 / u);
  let count = 0;
  roads.forEach((road, i) => {
    if (!road) return;
    const len = Math.hypot(road[4] - road[0], road[5] - road[1]), n = Math.max(1, Math.round(len / (GAP * u)));
    for (let j = 0; j < n; j++) {
      const back = (i + j) % 2 === 1, k = ((time * SPEED * u) / len + (j + 0.5) / n) % 1, step = (CAR * size) / len;
      count++;
      for (let q = CARS - 1; q >= 0; q--) {
        const at = k - q * step; if (at < 0 || at > 1) continue;
        const [x, y, a] = onRoad(road, back ? 1 - at : at), c = Math.cos(a), d = Math.sin(a), box = (l: number, w: number) => [-l, -w, l, -w, l, w, -l, w].map((v, m, all) => (m % 2 ? y + (all[m - 1] * d + v * c) * size : x + (v * c - all[m + 1] * d) * size));
        g.poly(box(2.9, 2.2)).fill({ color: q ? LOAD[(q + j + i) % 4] : INK }).stroke({ color: INK, width: 0.8 * size });
        if (!q) g.poly(box(1.7, 1.3)).fill({ color: GOLD }); else g.poly(box(2.2, 0.35)).fill({ color: IVORY, alpha: 0.5 });
      }
    }
  });
  return count;
}
