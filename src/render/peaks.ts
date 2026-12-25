// Berühmte Berge und Vulkane auf der nahen Karte: gezeichnete Gipfel mit Schneekappe, tätige Vulkane mit Glut und Rauch.

import type { Graphics } from 'pixi.js';

export const PEAK_ZOOM = 1.6; // ab hier sichtbar, die Namen etwas später
export const PEAK_NAME_ZOOM = 2.1;
/** Orte auf Kartengenauigkeit, der Popocatépetl etwas nach Osten gerückt, damit Mexiko-Stadt frei bleibt. Breite, Länge, tätiger Vulkan, Name deutsch und englisch. */
export const PEAKS: [number, number, boolean, string, string][] = [
  [27.99, 86.93, false, 'Mount Everest', 'Mount Everest'], [35.88, 76.51, false, 'K2', 'K2'], [45.83, 6.86, false, 'Mont Blanc', 'Mont Blanc'], [47.42, 10.98, false, 'Zugspitze', 'Zugspitze'],
  [43.35, 42.44, false, 'Elbrus', 'Elbrus'], [39.7, 44.3, false, 'Ararat', 'Ararat'], [35.95, 52.11, false, 'Damawand', 'Damavand'], [40.08, 22.35, false, 'Olymp', 'Olympus'], [31.06, -7.92, false, 'Toubkal', 'Toubkal'],
  [-3.07, 37.35, false, 'Kilimandscharo', 'Kilimanjaro'], [35.36, 138.73, false, 'Fuji', 'Mount Fuji'], [6.07, 116.56, false, 'Kinabalu', 'Kinabalu'], [-4.08, 137.18, false, 'Puncak Jaya', 'Puncak Jaya'],
  [63.07, -151, false, 'Denali', 'Denali'], [60.57, -140.4, false, 'Mount Logan', 'Mount Logan'], [46.85, -121.76, false, 'Mount Rainier', 'Mount Rainier'], [-32.65, -70.01, false, 'Aconcagua', 'Aconcagua'],
  [-43.6, 170.14, false, 'Mount Cook', 'Mount Cook'], [-36.46, 148.26, false, 'Mount Kosciuszko', 'Mount Kosciuszko'],
  [37.75, 14.99, true, 'Ätna', 'Etna'], [63.98, -19.67, true, 'Hekla', 'Hekla'], [56.06, 160.64, true, 'Kljutschewskaja Sopka', 'Klyuchevskaya Sopka'], [-7.54, 110.45, true, 'Merapi', 'Merapi'],
  [-1.52, 29.25, true, 'Nyiragongo', 'Nyiragongo'], [18.9, -98.1, true, 'Popocatépetl', 'Popocatépetl'], [-0.68, -78.44, true, 'Cotopaxi', 'Cotopaxi'], [-77.53, 167.15, true, 'Mount Erebus', 'Mount Erebus'],
];
/** Ort eines Gipfels in Zellen auf einer Karte mit W Spalten. */
export const peakAt = (i: number, W: number): [number, number] => [((PEAKS[i][1] + 180) / 360) * W, ((90 - PEAKS[i][0]) / 360) * W];

const INK = 0x0b1624, IVORY = 0xf4efe3;
/** Ein Gipfel, Fuß bei (x, y); u ist ein Bildpunkt in Weltkoordinaten, t die Zeit in Sekunden (0 hält den Rauch an). */
export function drawPeak(g: Graphics, x: number, y: number, u: number, fire: boolean, t: number): void {
  const p = (color: number, alpha: number, ...v: number[]) => g.poly(v.map((q, i) => (i % 2 ? y : x) + q * u)).fill({ color, alpha });
  if (fire) { // Rauch zieht nach oben rechts davon und wird dabei größer und blasser
    for (let k = 0; k < 6; k++) {
      const q = (k / 6 + t * 0.07) % 1;
      g.circle(x + (1 + 20 * q * q + Math.sin(k * 2.4 + t * 0.5) * 1.6) * u, y - (21 + 26 * q) * u, (2.4 + 6.4 * q) * u).fill({ color: q < 0.3 ? 0x3f3c3f : 0x9b999b, alpha: 0.8 * (1 - q) });
    }
  }
  g.ellipse(x + 2 * u, y, 19 * u, 4 * u).fill({ color: INK, alpha: 0.2 });
  const top = fire ? [-4, -20, -1.6, -18.4, 1.4, -18.8, 4, -20] : [-1.4, -23, 0.6, -24, 2, -22.4], line = [-17, 0, -11, -7, ...top, 9, -11, 12, -7.4, 18, 0];
  p(fire ? 0x6e5a55 : 0x8c8f94, 1, ...line);
  // Schattenseite rechts, Schneekappe oben mit gezacktem Rand
  p(INK, 0.3, ...(fire ? [1, -18.8, 4, -20] : [0.6, -24, 2, -22.4]), 9, -11, 12, -7.4, 18, 0, 3, 0, 5, -6, 1.6, -11);
  if (fire) p(0xf0642c, 1, -4, -20, -1.6, -18.4, 1.4, -18.8, 4, -20, 2.4, -16.8, 1, -11, -0.4, -16, -2.4, -16.6);
  else p(IVORY, 1, -1.4, -23, 0.6, -24, 2, -22.4, 6, -15.6, 3.6, -16.8, 1.8, -13.6, -0.4, -16.4, -3, -13, -4.6, -15.6, -7, -13.2);
  g.poly(line.map((q, i) => (i % 2 ? y : x) + q * u)).stroke({ color: INK, width: 1.6 * u, join: 'round' });
}
