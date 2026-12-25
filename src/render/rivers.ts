// Flüsse auf der Karte: reine Optik, ohne Wirkung auf Bewegung oder Kampf.

import type { Graphics } from 'pixi.js';
import { RIVERS } from '../data/rivers';

export interface River { rank: number; pts: number[]; x0: number; y0: number; x1: number; y1: number;
  /** Stellen in pts, an denen der Fluss ab der Quelle breiter wird; leer ohne eigene Quelle. */
  spring: number[] }
export interface Box { x: number; y: number; width: number; height: number }
/** Punkte in Weltkoordinaten, aus den gespeicherten Schritten von Zwanzigstelzellen. Die Linien laufen von der Quelle zur Mündung. */
export function riverLines(cell: number): River[] {
  const raw = RIVERS.split(';').map((r) => {
    const [rank, path] = r.split(':'), pts: number[] = [];
    let x = 0, y = 0;
    for (const q of path.split(' ')) { const [dx, dy] = q.split(','); x += Number(dx); y += Number(dy); pts.push(x, y); }
    return { rank: Number(rank), pts };
  });
  return join(raw).map(({ rank, pts, spring }) => {
    const p = bends(smooth(smooth(pts.map((v) => (v * cell) / 20))), cell), xs = p.filter((_, i) => !(i % 2)), ys = p.filter((_, i) => i % 2);
    return { rank, pts: p, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), spring: spring ? springs(p, cell * 7) : [] };
  });
}
/** Hängt Teilstücke gleichen Rangs aneinander. spring: Am Anfang mündet kein anderes Stück, dort liegt also die Quelle. */
export function join(raw: { rank: number; pts: number[] }[]): { rank: number; pts: number[]; spring: boolean }[] {
  const start = (p: number[]) => `${p[0]},${p[1]}`, end = (p: number[]) => `${p[p.length - 2]},${p[p.length - 1]}`;
  const from = new Map<string, number[]>(), ends = new Set(raw.map((r) => end(r.pts))), touched = new Map<string, number>(), used = new Set<number>(), out: { rank: number; pts: number[]; spring: boolean }[] = [];
  raw.forEach((r, i) => { from.set(start(r.pts), [...(from.get(start(r.pts)) ?? []), i]); for (let k = 0; k < r.pts.length; k += 2) { const q = `${r.pts[k]},${r.pts[k + 1]}`; touched.set(q, (touched.get(q) ?? 0) + 1); } });
  const follow = (i: number) => {
    const { rank } = raw[i], pts = [...raw[i].pts], spring = (touched.get(start(pts)) ?? 0) < 2;
    used.add(i);
    for (;;) {
      const next = (from.get(end(pts)) ?? []).find((j) => !used.has(j) && raw[j].rank === rank);
      if (next === undefined) break;
      used.add(next); pts.push(...raw[next].pts.slice(2));
    }
    out.push({ rank, pts, spring });
  };
  raw.forEach((r, i) => { if (!ends.has(start(r.pts))) follow(i); });
  raw.forEach((_, i) => { if (!used.has(i)) follow(i); });
  return out;
}
/** Leichte Windungen quer zum Lauf, an beiden Enden null, damit Mündungen und Zuflüsse sitzen bleiben. */
function bends(p: number[], cell: number): number[] {
  const out: number[] = [], len: number[] = [0];
  for (let i = 2; i < p.length; i += 2) len.push(len[len.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
  const all = len[len.length - 1], seed = p[0] * 0.37 + p[1] * 0.21;
  const put = (x: number, y: number, dx: number, dy: number, s: number) => {
    const d = Math.hypot(dx, dy) || 1, q = s / cell, a = cell * 0.085 * Math.min(1, s / cell, (all - s) / cell) * (Math.sin(q * 4.1 + seed) + 0.7 * Math.sin(q * 6.7 + seed * 2.3));
    out.push(x - (dy / d) * a, y + (dx / d) * a);
  };
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], s = len[i / 2], l = len[i / 2 + 1] - s, n = Math.max(1, Math.ceil(l / (cell * 0.3)));
    for (let k = 0; k < n; k++) put(p[i] + (dx * k) / n, p[i + 1] + (dy * k) / n, dx, dy, s + (l * k) / n);
  }
  out.push(p[p.length - 2], p[p.length - 1]);
  return out;
}
const STEPS = 6;
/** Grenzen der ersten Abschnitte ab der Quelle: Dort beginnt der Fluss schmal und wird breiter. */
function springs(p: number[], reach: number): number[] {
  const out = [0]; let s = 0, all = 0;
  for (let i = 2; i < p.length; i += 2) all += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  const part = Math.min(reach, all * 0.6) / STEPS;
  for (let i = 2; i < p.length && out.length <= STEPS; i += 2) { s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s >= part * out.length) out.push(i); }
  return out;
}

export const FROM = [0, 0.3, 0.3, 0.6, 0.95, 1.4, 1.9]; // Zoom, ab dem ein Rang erscheint
const WIDE = [0, 2.6, 2.4, 2, 1.7, 1.4, 1.2]; // Breite in Bildpunkten

/** Zeichnet die Flüsse im Ausschnitt `box`, die bei diesem Zoom sichtbar sind: dunkles Ufer, darüber helles Wasser, aus der Nähe ein Lichtstreif. */
export function drawRivers(g: Graphics, rivers: River[], scale: number, box: Box): void {
  g.clear();
  const u = 1 / scale, grow = Math.min(1.7, 0.6 + 0.35 * scale);
  const seen = rivers.filter((r) => scale > FROM[r.rank] && r.x1 > box.x && r.x0 < box.x + box.width && r.y1 > box.y && r.y0 < box.y + box.height);
  for (let rank = 1; rank < FROM.length; rank++) {
    const part = seen.filter((r) => r.rank === rank), a = Math.min(1, (scale - FROM[rank]) / (FROM[rank] * 0.5));
    if (!part.length) continue;
    const near = Math.min(1, Math.max(0, scale - 2)), wide = WIDE[rank] * grow;
    const line = (p: number[], from: number, to: number) => { g.moveTo(p[from], p[from + 1]); for (let i = from + 2; i <= to; i += 2) g.lineTo(p[i], p[i + 1]); };
    for (const [color, k, extra, alpha] of [[0x16324a, 1, 1.4, 0.34], [0x3f86a6, 1, 0, 0.9], [0x8cc4d6, 0.3, 0, 0.45 * near]] as const) {
      if (!alpha) continue;
      for (let step = 0; step <= STEPS; step++) {
        let any = false;
        for (const { pts, spring } of part) {
          const last = pts.length - 2, from = step < STEPS ? spring[step] : spring[STEPS] ?? spring[spring.length - 1] ?? 0, to = step < STEPS ? spring[step + 1] : last;
          if (from === undefined || to === undefined || to <= from) continue;
          line(pts, from, to); any = true;
        }
        if (any) g.stroke({ color, width: (wide * k * (step < STEPS ? 0.35 + (0.65 * step) / STEPS : 1) + extra) * u, alpha: alpha * a, join: 'round' });
      }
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
