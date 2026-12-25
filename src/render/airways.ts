// Linienflüge zwischen den größten Städten der Welt. Reine Anzeige: Kriegführende Länder werden nicht angeflogen.

import type { Graphics } from 'pixi.js';
import { NONE, type GameState } from '../sim';

const HUBS = 22, MOST = 18, SPEED = 2.6; // Zellen je Sekunde
export interface Airway { from: number; to: number; x0: number; y0: number; mx: number; my: number; x1: number; y1: number; len: number }

/** Strecken in Zellen: je Land die größte Stadt, verbunden mit nahen und fernen Partnern. closed: Länder im Krieg. */
export function airways(s: Pick<GameState, 'W' | 'cities' | 'owner'>, closed: (c: number) => boolean): Airway[] {
  const seen = new Set<number>(), hubs: number[] = [];
  for (const c of [...(s.cities ?? [])].sort((a, b) => b.pop - a.pop)) {
    const o = s.owner[c.cell];
    if (o === NONE || seen.has(o) || closed(o)) continue;
    seen.add(o); hubs.push(c.cell);
    if (hubs.length >= HUBS) break;
  }
  const out: Airway[] = [], at = (cell: number): [number, number] => [(cell % s.W) + 0.5, Math.floor(cell / s.W) + 0.5];
  for (let step = 1; step < hubs.length && out.length < MOST; step += 3) for (let i = 0; i + step < hubs.length && out.length < MOST; i += 2) {
    const [x0, y0] = at(hubs[i]), [x1, y1] = at(hubs[i + step]), len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 22 || Math.abs(x1 - x0) > s.W * 0.45) continue; // zu kurz oder über den Kartenrand
    // Großkreis angedeutet: Der Bogen wölbt sich zum näheren Pol
    const bow = Math.min(34, len * 0.16) * ((y0 + y1) / 2 < s.W / 4 ? -1 : 1);
    out.push({ from: hubs[i], to: hubs[i + step], x0, y0, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 + bow, x1, y1, len });
  }
  return out;
}

const spot = (r: Airway, k: number): [number, number] => { const w = 1 - k; return [w * w * r.x0 + 2 * w * k * r.mx + k * k * r.x1, w * w * r.y0 + 2 * w * k * r.my + k * k * r.y1]; };

/** Flugzeuge mit Kondensstreifen; u ist ein Bildpunkt in Weltkoordinaten, t in Sekunden. */
export function drawAirways(g: Graphics, list: Airway[], cell: number, u: number, t: number, size: number): void {
  list.forEach((r, i) => {
    const trip = r.len / SPEED, run = t / trip + i * 0.618, back = Math.floor(run) % 2 === 1, f = run % 1, k = back ? 1 - f : f, d = back ? -1 : 1;
    const high = Math.min(1, f / 0.08, (1 - f) / 0.08), tail = Math.min(f, 9 / r.len) * d; // Steigflug und Landung: kleiner und blasser
    if (high <= 0.02) return;
    const [x, y] = spot(r, k), [ax, ay] = spot(r, k - 0.01 * d), a = Math.atan2(y - ay, x - ax), c = Math.cos(a), n = Math.sin(a), q = size * u * (0.55 + 0.45 * high);
    const X = x * cell, Y = y * cell, put = (...v: number[]) => v.map((_, j) => (j % 2 ? Y + (v[j - 1] * n + v[j] * c) * q : X + (v[j] * c - v[j + 1] * n) * q));
    for (let j = 0; j < 5; j++) {
      const [px, py] = spot(r, k - (tail * j) / 5), [qx, qy] = spot(r, k - (tail * (j + 1)) / 5);
      g.moveTo(px * cell, py * cell).lineTo(qx * cell, qy * cell).stroke({ color: 0xeaf2f6, width: 1.3 * u, alpha: 0.42 * high * (1 - j / 5) });
    }
    // Von oben: Rumpf, gepfeilte Flügel, Leitwerk
    g.poly(put(7, 0, 5.4, 1, 1.8, 1.1, -1.8, 6.6, -3.4, 6.6, -1.6, 1.1, -4.8, 0.9, -6.2, 2.8, -7.4, 2.8, -6.4, 0, -7.4, -2.8, -6.2, -2.8, -4.8, -0.9, -1.6, -1.1, -3.4, -6.6, -1.8, -6.6, 1.8, -1.1, 5.4, -1))
      .fill({ color: 0xf4efe3, alpha: high }).stroke({ color: 0x0b1624, width: 1 * u, alpha: 0.85 * high, join: 'round' });
  });
}
