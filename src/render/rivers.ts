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

export const FROM = [0, 0.3, 0.3, 0.6, 0.95, 1.4, 1.9]; // Zoom, ab dem ein Rang erscheint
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

/** Brücken: Schnittpunkte der Straßen mit den Flüssen als Ort, Richtung der Straße und Rang des Flusses. */
export function bridges(rivers: River[], roads: [number, number, number, number, number, number][]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [], N = 10;
  for (const [x0, y0, mx, my, x1, y1] of roads) {
    const lo = [Math.min(x0, mx, x1), Math.min(y0, my, y1)], hi = [Math.max(x0, mx, x1), Math.max(y0, my, y1)];
    const line: number[] = [];
    for (let k = 0; k <= N; k++) { const t = k / N, w = 1 - t; line.push(w * w * x0 + 2 * w * t * mx + t * t * x1, w * w * y0 + 2 * w * t * my + t * t * y1); }
    for (const r of rivers) {
      if (r.x1 < lo[0] || r.x0 > hi[0] || r.y1 < lo[1] || r.y0 > hi[1]) continue;
      const p = r.pts;
      for (let i = 0; i < p.length - 2; i += 2) {
        if (Math.max(p[i], p[i + 2]) < lo[0] || Math.min(p[i], p[i + 2]) > hi[0] || Math.max(p[i + 1], p[i + 3]) < lo[1] || Math.min(p[i + 1], p[i + 3]) > hi[1]) continue;
        const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1];
        for (let k = 0; k < N * 2; k += 2) {
          const ex = line[k + 2] - line[k], ey = line[k + 3] - line[k + 1], det = ex * dy - ey * dx;
          if (Math.abs(det) < 1e-6) continue;
          const t = ((p[i] - line[k]) * dy - (p[i + 1] - line[k + 1]) * dx) / det, w = ((p[i] - line[k]) * ey - (p[i + 1] - line[k + 1]) * ex) / det;
          // Flach angeschnittene Flüsse bekommen keine Brücke, sonst stünden mehrere nebeneinander
          if (t < 0 || t > 1 || w < 0 || w > 1 || Math.abs(det) < 0.45 * Math.hypot(ex, ey) * Math.hypot(dx, dy)) continue;
          const x = line[k] + ex * t, y = line[k + 1] + ey * t;
          if (!out.some((b) => Math.hypot(b[0] - x, b[1] - y) < 7)) out.push([x, y, Math.atan2(ey, ex), r.rank]);
        }
      }
    }
  }
  return out;
}
