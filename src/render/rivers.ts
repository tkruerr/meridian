// Flüsse auf der Karte: reine Optik, ohne Wirkung auf Bewegung oder Kampf.

import type { Graphics } from 'pixi.js';
import { RIVERS } from '../data/rivers';

export interface River { rank: number; pts: number[]; x0: number; y0: number; x1: number; y1: number }
export interface Box { x: number; y: number; width: number; height: number }
/** Punkte in Weltkoordinaten, aus den gespeicherten Schritten von Zwanzigstelzellen. */
export function riverLines(cell: number): River[] {
  return RIVERS.split(';').map((r) => {
    const [rank, path] = r.split(':'), pts: number[] = [];
    let x = 0, y = 0;
    for (const q of path.split(' ')) { const [dx, dy] = q.split(','); x += Number(dx); y += Number(dy); pts.push((x * cell) / 20, (y * cell) / 20); }
    const xs = pts.filter((_, i) => !(i % 2)), ys = pts.filter((_, i) => i % 2);
    return { rank: Number(rank), pts: smooth(smooth(pts)), x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  });
}

const FROM = [0, 0.3, 0.3, 0.6, 0.95, 1.4, 1.9]; // Zoom, ab dem ein Rang erscheint
const WIDE = [0, 2.6, 2.4, 2, 1.7, 1.4, 1.2]; // Breite in Bildpunkten

/** Zeichnet die Flüsse im Ausschnitt `box`, die bei diesem Zoom sichtbar sind: dunkles Ufer, darüber helles Wasser. */
export function drawRivers(g: Graphics, rivers: River[], scale: number, box: Box): void {
  g.clear();
  const u = 1 / scale, grow = Math.min(1.7, 0.6 + 0.35 * scale);
  const seen = rivers.filter((r) => scale > FROM[r.rank] && r.x1 > box.x && r.x0 < box.x + box.width && r.y1 > box.y && r.y0 < box.y + box.height);
  for (let rank = 1; rank < FROM.length; rank++) {
    const part = seen.filter((r) => r.rank === rank), a = Math.min(1, (scale - FROM[rank]) / (FROM[rank] * 0.5));
    if (!part.length) continue;
    for (const [color, extra, alpha] of [[0x16324a, 1.4, 0.34], [0x3f86a6, 0, 0.9]] as const) {
      for (const { pts } of part) { g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); }
      g.stroke({ color, width: (WIDE[rank] * grow + extra) * u, alpha: alpha * a });
    }
  }
}

/** Rundet die Ecken ab, damit beim Zeichnen gerade Strecken genügen. */
function smooth(p: number[]): number[] {
  const out = [p[0], p[1]];
  for (let i = 2; i < p.length - 2; i += 2) for (const [j, k] of [[i - 2, 0.25], [i + 2, 0.25]]) out.push(p[i] + (p[j] - p[i]) * k, p[i + 1] + (p[j + 1] - p[i + 1]) * k);
  out.push(p[p.length - 2], p[p.length - 1]);
  return out;
}
