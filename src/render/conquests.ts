// Eroberungen in der Ferne: wo ein Ländername ein zweites Mal auf der Karte steht.

import type { GameState } from '../sim';

const PART_CELLS = 30;
/** Eroberte Gebiete ohne Landverbindung zum Hauptland: Auch sie tragen den Namen, sonst sieht man dort nur eine Farbe. */
export function conquests(s: GameState, main: ReadonlyMap<number, { x: number; y: number }>): { c: number; x: number; y: number; w: number }[] {
  const { W, H, owner, core } = s, seen = new Uint8Array(W * H), out: { c: number; x: number; y: number; w: number }[] = [];
  for (const start of s.landCells) {
    const c = owner[start], x0 = start % W, m = main.get(c);
    if (seen[start] || !m || core[start] === c) continue; // nur Eroberungen; jedes gesuchte Gebiet enthält ein solches Feld
    const part = [start]; seen[start] = 1;
    let sx = 0, sy = 0, lo = 0, hi = 0, taken = 0;
    const home = ((m.y | 0) * W) + (m.x | 0); let isHome = false;
    for (let q = 0; q < part.length; q++) {
      const i = part[q], cy = (i / W) | 0, cx = i % W; let d = cx - x0; if (d > W / 2) d -= W; else if (d < -W / 2) d += W;
      sx += d; sy += cy; if (d < lo) lo = d; if (d > hi) hi = d; if (core[i] !== c) taken++; if (i === home) isHome = true;
      for (let k = 0; k < 4; k++) { const j = k === 0 ? (cx + 1 < W ? i + 1 : i + 1 - W) : k === 1 ? (cx ? i - 1 : i - 1 + W) : k === 2 ? i + W : i - W; if (j >= 0 && j < W * H && !seen[j] && owner[j] === c) { seen[j] = 1; part.push(j); } }
    }
    if (!isHome && part.length >= PART_CELLS && taken > part.length / 2) out.push({ c, x: (x0 + sx / part.length + 0.5 + W) % W, y: sy / part.length + 0.5, w: hi - lo + 1 });
  }
  return out;
}
