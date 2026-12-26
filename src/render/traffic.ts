// Verkehr auf den Straßen, nur aus der Nähe: Lastwagen im Frieden, Militärkolonnen in Ländern im Krieg.

import type { Graphics } from 'pixi.js';
import type { Road } from './cityscape';

export const TRAFFIC_ZOOM = 2.2;
const INK = 0x0b1624, IVORY = 0xf4efe3, PAINT = [0xee5a3c, 0xe6b93f, 0x7fb2c9, 0xf4efe3, 0x8fd3a2], SPEED = 2.6, MAX = 90;
interface View { x: number; y: number; width: number; height: number }

/** Punkt und Richtung auf der Straße, k von 0 bis 1. */
export function onRoad([x0, y0, mx, my, x1, y1]: Road, k: number): [number, number, number] {
  const o = 1 - k, dx = o * (mx - x0) + k * (x1 - mx), dy = o * (my - y0) + k * (y1 - my);
  return [o * o * x0 + 2 * o * k * mx + k * k * x1, o * o * y0 + 2 * o * k * my + k * k * y1, Math.atan2(dy, dx)];
}

/** war: führt das Land an dieser Stelle Krieg? lake: Über einen See setzt der Wagen mit der Fähre. u ist ein Bildpunkt in Weltkoordinaten. */
export function drawTraffic(g: Graphics, roads: Road[], u: number, time: number, view: View, war: (x: number, y: number) => boolean, lake: (x: number, y: number) => boolean = () => false): number {
  const fade = Math.min(1, (1 / u - TRAFFIC_ZOOM) / 0.6), s = u * Math.min(1.5, 0.75 + 0.1 / u);
  let n = 0;
  roads.forEach((r, i) => {
    if (Math.max(r[0], r[2], r[4]) < view.x || Math.min(r[0], r[2], r[4]) > view.x + view.width || Math.max(r[1], r[3], r[5]) < view.y || Math.min(r[1], r[3], r[5]) > view.y + view.height) return;
    const len = Math.hypot(r[2] - r[0], r[3] - r[1]) + Math.hypot(r[4] - r[2], r[5] - r[3]), army = war(r[0], r[1]), cars = Math.min(army ? 2 : 4, 1 + Math.floor(len / (army ? 90 : 45)));
    for (let j = 0; j < cars && n < MAX; j++) {
      const seed = Math.abs(Math.sin(i * 12.9898 + j * 4.1) * 43758.5453) % 1, back = (i + j) % 2 === 1, pace = SPEED * (0.8 + 0.5 * seed);
      if (army && seed > 0.68) continue; // nicht jede Straße führt zur Front
      const run = ((time * pace) / len + seed) % 1;
      for (let c = 0; c < (army ? 3 : 1); c++) { // Kolonne: vorn und hinten ein Lastwagen, dazwischen ein Panzer
        const k0 = run - (c * 15.5 * s) / len;
        if (k0 < 0.04 || k0 > 0.96) continue; // in der Stadt nicht zu sehen
        const k = back ? 1 - k0 : k0, [x, y, w] = onRoad(r, k);
        if (x < view.x || y < view.y || x > view.x + view.width || y > view.y + view.height) continue;
        (lake(x, y) ? ferry : army && c === 1 ? panzer : truck)(g, x, y, back ? w + Math.PI : w, s, army ? 0x8a9663 : PAINT[Math.floor(seed * 97) % PAINT.length], army, fade);
        n++;
      }
    }
  });
  return n;
}

/** Fähre von oben: spitzer Bug, Wagen auf dem Deck, Kielwasser. */
function ferry(g: Graphics, px: number, py: number, w: number, s: number, color: number, army: boolean, alpha: number): void {
  const c = Math.cos(w), n = Math.sin(w), at = (p: number[]) => p.map((_, i, v) => (i % 2 ? py + (v[i - 1] * n + v[i] * c) * s : px + (v[i] * c - v[i + 1] * n) * s));
  g.poly(at([-6, -2, -15, -5, -15, 5, -6, 2])).fill({ color: 0xd5e8ee, alpha: 0.28 * alpha });
  g.poly(at([-7, -3.2, 4.5, -3.2, 8.5, 0, 4.5, 3.2, -7, 3.2])).fill({ color: army ? 0x6d7780 : IVORY, alpha }).stroke({ color: INK, width: 0.8 * s, alpha });
  g.poly(at([-5, -1.7, 1, -1.7, 1, 1.7, -5, 1.7])).fill({ color, alpha }).stroke({ color: INK, width: 0.5 * s, alpha });
}

/** Von oben gesehen, Ladefläche hinten, Führerhaus vorn; fährt rechts. */
function truck(g: Graphics, px: number, py: number, w: number, s: number, color: number, army: boolean, alpha: number): void {
  const c = Math.cos(w), n = Math.sin(w), x = px - n * 1.5 * s, y = py + c * 1.5 * s;
  const box = (a: number, b: number, h: number, dy = 0) => [a, -h, b, -h, b, h, a, h].map((_, i, v) => (i % 2 ? y + dy + (v[i - 1] * n + v[i] * c) * s : x + dy + (v[i] * c - v[i + 1] * n) * s));
  g.poly(box(-5.5, 5, 2.1, 0.9 * s)).fill({ color: 0x000000, alpha: 0.3 * alpha });
  g.poly(box(-5.5, 1.6, 2)).fill({ color, alpha }).stroke({ color: INK, width: 0.7 * s, alpha });
  g.poly(box(2.1, 5, 1.8)).fill({ color: army ? 0x66713f : IVORY, alpha }).stroke({ color: INK, width: 0.7 * s, alpha });
  g.poly(box(3.5, 4.4, 1.4)).fill({ color: 0x9fc6d6, alpha }); // Windschutzscheibe
  if (army) for (const a of [-3.7, -2, -0.3]) g.poly(box(a - 0.25, a + 0.25, 1.6)).fill({ color: 0xc3cc9c, alpha }); // Spriegel unter der Plane
}

/** Panzer von oben: Ketten, Wanne, Turm und Rohr nach vorn. */
function panzer(g: Graphics, px: number, py: number, w: number, s: number, color: number, _army: boolean, alpha: number): void {
  const c = Math.cos(w), n = Math.sin(w), x = px - n * 1.5 * s, y = py + c * 1.5 * s, line = { color: INK, width: 0.6 * s, alpha };
  const box = (a: number, b: number, h0: number, h1: number) => [a, h0, b, h0, b, h1, a, h1].map((_, i, v) => (i % 2 ? y + (v[i - 1] * n + v[i] * c) * s : x + (v[i] * c - v[i + 1] * n) * s));
  for (const q of [-1, 1]) g.poly(box(-5, 4.4, q * 1.7, q * 3)).fill({ color: 0x3b4230, alpha }).stroke(line);
  g.poly(box(-4.6, 4, -1.8, 1.8)).fill({ color, alpha }).stroke(line);
  g.poly(box(0.6, 7.6, -0.45, 0.45)).fill({ color: 0x66713f, alpha }).stroke({ ...line, width: 0.45 * s });
  g.circle(x - 0.6 * c * s, y - 0.6 * n * s, 1.75 * s).fill({ color: 0xa8b37e, alpha }).stroke(line);
}
