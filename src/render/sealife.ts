// Leben auf dem Meer aus der Nähe: Wale, die auftauchen und blasen, und Eisberge in den kalten Meeren.

import type { Graphics } from 'pixi.js';

export const SEA_ZOOM = 1.6;
/** Reviere der Wale: Breite und Länge. */
export const WHALES: [number, number][] = [
  [66.8, -24], [44.5, -44], [38.5, -30.5], [20.5, -66], [57.5, -34], [70.5, 8], [35.8, -16], [-43, -61], [-20, -35.5], [-36.5, 20], [-24, 48.5], [5.5, 78],
  [21, -153], [57, -148], [34, -124], [23.5, -112.8], [-3, -92], [-20, -76], [27, 145], [50, 150], [-24.5, 155.5], [-44, 179], [-41, 138], [-18, -172], [-60, -52], [-62, 90],
];
/** Reviere der Eisberge: Breite, Länge und Größe. */
export const BERGS: [number, number, number][] = [
  [60, -50, 1], [57.5, -51.5, 0.7], [52, -49.5, 0.8], [68, -57, 1.1], [71, -20, 0.9], [66, -33, 0.8], [79, 40, 1], [77, 160, 0.9],
  [-60, -44, 1.3], [-63, -32, 1], [-61, -10, 0.8], [-63, 20, 1.2], [-61, 62, 0.9], [-62, 108, 1.1], [-63, 150, 0.8], [-66, -150, 1.2], [-65, -118, 0.9],
];
export const seaAt = (lat: number, lon: number, W: number): [number, number] => [((lon + 180) / 360) * W, ((90 - lat) / 360) * W];

const INK = 0x0b1624, FOAM = 0xdcebf0, SKIN = 0x5b7890;
/** Ein Wal taucht alle 14 Sekunden auf, bläst und zeigt beim Abtauchen die Fluke. i verschiebt den Takt, damit nicht alle zugleich auftauchen. */
export function drawWhale(g: Graphics, x: number, y: number, u: number, i: number, t: number): void {
  u *= 1.35;
  const k = (t / 14 + i * 0.37) % 1, d = i % 2 ? -1 : 1, p = (color: number, alpha: number, ...v: number[]) => g.poly(v.map((q, j) => (j % 2 ? y + q * u : x + d * q * u))).fill({ color, alpha }).stroke({ color: INK, width: 1.2 * u, join: 'round' });
  if (k > 0.62) return; // unter Wasser
  if (k < 0.42) {
    const up = Math.min(1, k / 0.08, (0.42 - k) / 0.08), h = 7.2 * up;
    p(SKIN, 1, -13, 0, -11, -h * 0.55, -5, -h, 3, -h * 0.96, 9, -h * 0.6, 13, 0);
    if (up > 0.8) p(SKIN, 1, -5.6, -h * 0.9, -7.6, -h - 2.4, -3, -h * 0.98); // Rückenflosse
    const b = (k - 0.1) / 0.16;
    if (b > 0 && b < 1) for (const [a, w] of [[-0.5, 1], [0, 1.25], [0.5, 1]]) g.moveTo(x + d * 6 * u, y - 5 * u).quadraticCurveTo(x + d * (6 + a * 3) * u, y - (8 + 10 * w * b) * u, x + d * (6 + a * 12 * b) * u, y - (6 + 9 * w * b) * u).stroke({ color: FOAM, width: 1.5 * u, alpha: 0.9 * (1 - b), cap: 'round' });
  } else { // Fluke
    const q = (k - 0.42) / 0.2, h = 13 * Math.sin(q * Math.PI);
    if (h > 1) p(SKIN, 1, -1.8, 0, -1.2, -h * 0.6, -8, -h, -3, -h * 0.98, 0, -h * 0.8, 3, -h * 0.98, 8, -h, 1.2, -h * 0.6, 1.8, 0);
  }
  for (const [w, a] of [[16, 0.42], [22, 0.18]]) g.ellipse(x, y + 0.6 * u, w * u, w * 0.13 * u).stroke({ color: FOAM, width: 1.1 * u, alpha: a });
}
/** Ein Eisberg mit Schattenseite, Wasserlinie und dem hellen Fuß unter Wasser. */
export function drawBerg(g: Graphics, x: number, y: number, u: number, i: number, t: number): void {
  const sway = Math.sin(t * 0.5 + i) * 0.7, d = i % 2 ? -1 : 1, v = (l: number[]) => l.map((q, j) => (j % 2 ? y + (q + (q < 0 ? sway * 0.5 : 0)) * u : x + d * q * u));
  g.poly(v([-15, 0, -9, 7, 1, 9.5, 10, 6, 15, 0])).fill({ color: 0x8fd0dc, alpha: 0.38 });
  g.poly(v([-14, 0, -11, -7, -6, -9, -3, -16, 2, -13, 6, -7.5, 11, -5, 14, 0])).fill({ color: 0xeef6f8 }).stroke({ color: INK, width: 1.3 * u, join: 'round' });
  g.poly(v([-3, -16, 2, -13, 6, -7.5, 11, -5, 14, 0, 2, 0, 3, -6, -0.6, -9.6])).fill({ color: 0x7fb3c6, alpha: 0.75 });
  g.moveTo(x - 17 * u, y + 0.8 * u).lineTo(x + 17 * u, y + 0.8 * u).stroke({ color: FOAM, width: 1.3 * u, alpha: 0.75, cap: 'round' });
}
