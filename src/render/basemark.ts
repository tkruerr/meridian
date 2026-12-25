// Stützpunkt im Ausland auf der nahen Karte: Landebahn, Hangar, Funkmast und deine Fahne. Bis er fertig ist, steht dort ein Kran.

import type { Graphics } from 'pixi.js';

const INK = 0x0b1729, IVORY = 0xf1e9d6, GOLD = 0xe7b93f, STONE = 0x8d949c;
export function drawBase(g: Graphics, x: number, y: number, u: number, ready: boolean): void {
  const p = (color: number, ...v: number[]) => g.poly(v.map((q, i) => (i % 2 ? y : x) + q * u)).fill({ color }).stroke({ color: INK, width: 0.8 * u, join: 'round' });
  const line = (color: number, w: number, ...v: number[]) => { g.moveTo(x + v[0] * u, y + v[1] * u); for (let i = 2; i < v.length; i += 2) g.lineTo(x + v[i] * u, y + v[i + 1] * u); g.stroke({ color, width: w * u, cap: 'round', join: 'round' }); };
  // Platz und Landebahn
  p(ready ? 0x59604f : 0x7a6a4c, -15, 1, -10, -5, 14, -5, 17, 1, 13, 6, -12, 6);
  if (!ready) {
    for (const k of [-8, -3, 2]) p(STONE, k, 3, k, 0.6, k + 3.4, 0.6, k + 3.4, 3);
    line(INK, 2.4, 8, 3, 8, -14, -4, -14); line(GOLD, 1.2, 8, 3, 8, -14, -4, -14); line(GOLD, 0.7, 8, -10, 3, -14); line(INK, 0.7, -2, -14, -2, -6); p(IVORY, -3.6, -6, -3.6, -3.8, -0.4, -3.8, -0.4, -6);
    return;
  }
  p(0x3a414b, -13, 4.6, -11, 1.4, 14, 1.4, 12.6, 4.6);
  for (let i = 0; i < 5; i++) line(IVORY, 0.7, -9 + i * 4.6, 3, -6.6 + i * 4.6, 3);
  // Hangars mit gewölbtem Dach
  for (const k of [-10, -3.4]) { p(0x6f8796, k, 0, k, -3.4, k + 1, -5.2, k + 3, -6, k + 5, -5.2, k + 6, -3.4, k + 6, 0); p(0x24303c, k + 1.2, 0, k + 1.2, -3, k + 4.8, -3, k + 4.8, 0); }
  // Flugzeug auf der Bahn
  p(IVORY, 5, 2.4, 9.8, 1.7, 11.6, 2.4, 9.8, 3.1); p(IVORY, 7.4, 2.2, 6.2, 0.2, 7.6, 0.2, 9, 2.2); p(IVORY, 7.4, 2.7, 6.2, 4.6, 7.6, 4.6, 9, 2.7);
  // Fahne des Spielers
  line(INK, 2.2, 7, -0.6, 7, -17); line(IVORY, 1, 7, -0.6, 7, -17); p(GOLD, 7, -17, 16, -14, 7, -11);
}
