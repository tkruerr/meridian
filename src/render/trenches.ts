// Frontlinie aus der Nähe: Schützengräben auf beiden Seiten, Stacheldraht dazwischen und Granattrichter ringsum.

import type { Graphics } from 'pixi.js';
import type { GameState } from '../sim';

const INK = 0x0c1423, SAND = 0xcdb488;
/** Fester Zufall je Zelle, damit die Trichter beim Schieben und Zoomen liegen bleiben. */
const noise = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

interface Box { x: number; y: number; width: number; height: number }
/** Mitten aller Zellkanten zwischen zwei Kriegsgegnern im Ausschnitt, dazu die Richtung zum Gegner (in Zellen). */
export function frontEdges(s: GameState, x0: number, y0: number, x1: number, y1: number): [x: number, y: number, nx: number, ny: number][] {
  const { W, H, owner } = s, n = s.countries.length, out: [number, number, number, number][] = [];
  for (let y = Math.max(0, y0); y <= Math.min(H - 2, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 2, x1); x++) {
    const a = owner[y * W + x];
    if (a >= n || a < 0) continue;
    for (const d of [0, 1]) {
      const b = owner[(y + d) * W + x + 1 - d];
      if (b === a || b >= n || b < 0 || !s.warMatrix[a * n + b]) continue;
      out.push(d ? [x + 0.5, y + 1, 0, 1] : [x + 1, y + 0.5, 1, 0]);
    }
  }
  return out;
}

/** lake: Im Wasser eines Sees gibt es weder Gräben noch Trichter. */
export function drawTrenches(g: Graphics, s: GameState, box: Box, scale: number, cell: number, lake: (x: number, y: number) => boolean = () => false): void {
  const edges = frontEdges(s, Math.floor(box.x / cell), Math.floor(box.y / cell), Math.ceil((box.x + box.width) / cell), Math.ceil((box.y + box.height) / cell)).filter(([x, y]) => !lake(x * cell, y * cell));
  if (!edges.length) return;
  const fade = Math.min(1, (scale - 2.2) / 0.6), u = (0.7 + scale * 0.16) / scale, off = 6.4 * u;
  const cells = new Map<string, number[]>();
  edges.forEach(([x, y], i) => { const k = `${Math.floor(x / 2)}|${Math.floor(y / 2)}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(i); });
  // Die Kanten laufen in Treppen; gemittelt mit den Nachbarn wird daraus eine ruhige Linie
  const smooth = edges.map(([x, y], i) => {
    let sx = 0, sy = 0, w = 0, xx = 0, xy = 0, yy = 0;
    const near: number[] = [];
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) near.push(...(cells.get(`${Math.floor(x / 2) + j}|${Math.floor(y / 2) + k}`) ?? []));
    for (const q of near) { const [a, b] = edges[q], d = Math.hypot(a - x, b - y); if (d < 1.9) { const f = 1.9 - d; sx += a * f; sy += b * f; w += f; } }
    sx /= w; sy /= w;
    for (const q of near) { const a = edges[q][0] - sx, b = edges[q][1] - sy; if (Math.hypot(edges[q][0] - x, edges[q][1] - y) < 1.9) { xx += a * a; xy += a * b; yy += b * b; } }
    const t = 0.5 * Math.atan2(2 * xy, xx - yy);
    return { x: sx * cell, y: sy * cell, c: Math.cos(t), s: Math.sin(t), i: Math.floor(edges[i][0] * 2) + Math.floor(edges[i][1] * 2) * s.W * 2 };
  });
  // Stücke, die fast aufeinanderliegen, nur einmal zeichnen
  const line: typeof smooth = [];
  for (const p of smooth) if (!line.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < cell * 0.86)) line.push(p);
  // Trichter: dunkle Mulde mit hellem Rand
  for (const p of smooth) for (let k = 0; k < 2; k++) {
    const r = noise(p.i + k * 0.37);
    if (r > 0.42) continue;
    const side = noise(p.i * 1.7 + k) < 0.5 ? -1 : 1, far = off + (6 + noise(p.i * 2.3 + k) * 20) * u, x = p.x - p.s * far * side, y = p.y + p.c * far * side, q = (2 + r * 6) * u;
    g.ellipse(x, y, q, q * 0.62).fill({ color: INK, alpha: 0.5 * fade }); g.moveTo(x - q, y).quadraticCurveTo(x, y + q * 1.3, x + q, y).stroke({ color: SAND, width: 0.7 * u, alpha: 0.6 * fade });
  }
  // Gräben: gezackt, erst der Erdwall, dann die dunkle Rinne
  for (const [color, width, alpha] of [[SAND, 3.2, 0.8], [INK, 1.2, 0.85]] as const) {
    for (const p of line) for (const side of [-1, 1]) {
      const l = cell * 0.6, z = 1.3 * u;
      for (let k = 0; k <= 4; k++) { const a = -l + (k * l) / 2, b = side * off + (k % 2 ? z : -z), x = p.x + p.c * a - p.s * b, y = p.y + p.s * a + p.c * b; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    }
    g.stroke({ color, width: width * u, alpha: alpha * fade, join: 'round' });
  }
  // Stacheldraht im Niemandsland
  for (const p of line) if (noise(p.i * 3.1) < 0.55) { const q = 2 * u; g.moveTo(p.x - q, p.y - q).lineTo(p.x + q, p.y + q).moveTo(p.x + q, p.y - q).lineTo(p.x - q, p.y + q); }
  g.stroke({ color: INK, width: 1.1 * u, alpha: 0.9 * fade });
}
