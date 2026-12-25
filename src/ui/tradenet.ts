// Handelsnetz: Wer mit dir handelt und welcher Ausschnitt der Weltkarte alle Partner zeigt. Reine Rechnung, ohne Oberfläche.
import { type GameState } from '../sim';

export type LinkKind = 'pact' | 'sell' | 'buy' | 'offer';
export interface Partner { id: number; kinds: LinkKind[]; x: number; y: number; fx: number; fy: number } // x, y: Hauptstadt; fx, fy: Platz der Flagge
export interface Net { x: number; y: number; w: number; h: number; home: [number, number]; partners: Partner[] }
export const RATIO = 0.42; // Höhe zu Breite
const TOP = 42, TALL = 290, MOST = 14;

/** `offers`: Länder, die gerade ein Abkommen schließen würden. `room`: Abstand zur eigenen Flagge in Flaggenbreiten; `nearest`: kleinster Ausschnitt in Zellen. */
export function tradeNet(s: GameState, p: number, offers: readonly number[], room = 1.45, nearest = 170): Net {
  const kinds = new Map<number, Set<LinkKind>>(), add = (c: number, k: LinkKind) => { if (!kinds.has(c)) kinds.set(c, new Set()); kinds.get(c)!.add(k); };
  for (const x of s.trades ?? []) if (x.a === p || x.b === p) add(x.a === p ? x.b : x.a, x.r < 0 ? 'pact' : x.a === p ? 'sell' : 'buy');
  for (const c of offers) if (!kinds.has(c)) add(c, 'offer');
  const at = (c: number): [number, number] => { const cell = s.countries[c].capital; return [(cell % s.W) + 0.5, Math.floor(cell / s.W) + 0.5]; };
  const home = at(p), list = [...kinds].slice(0, MOST).map(([id, k]) => { const [x, y] = at(id); return { id, kinds: [...k], x, y, fx: x, fy: y }; });
  // Ausschnitt um alle Hauptstädte, mit Rand für die Flaggen und ohne über die Karte hinauszuragen
  const xs = [home[0], ...list.map((q) => q.x)], ys = [home[1], ...list.map((q) => q.y)], x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(s.W, TALL / RATIO, Math.max(nearest, (x1 - x0) * 1.24, ((y1 - y0) * 1.5) / RATIO)), wide = Math.max(w, Math.min(s.W, (x1 - x0) * 1.1)), h = Math.min(TALL, wide * RATIO);
  const x = Math.max(0, Math.min(s.W - wide, (x0 + x1) / 2 - wide / 2)), y = Math.max(TOP, Math.min(TOP + TALL - h, (y0 + y1) / 2 - h / 2));
  // Flaggen auseinanderrücken, bis keine auf einer anderen oder auf der eigenen steht
  const gx = wide * 0.085, gy = h * 0.17;
  for (let n = 0; n < 60; n++) {
    let moved = false;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      for (let j = -1; j < i; j++) {
        const b = j < 0 ? { fx: home[0], fy: home[1] } : list[j], dx = a.fx - b.fx, dy = a.fy - b.fy, far = j < 0 ? room : 1, ox = gx * far - Math.abs(dx), oy = gy * far - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        const half = j < 0 ? 1 : 0.5, side = ox / gx < oy / gy;
        const px = side ? (dx < 0 ? -1 : 1) * (ox + 0.1) * half : 0, py = side ? 0 : (dy < 0 ? -1 : 1) * (oy + 0.1) * half;
        a.fx += px; a.fy += py;
        if (j >= 0) { list[j].fx -= px; list[j].fy -= py; }
      }
      a.fx = Math.max(x + gx / 2, Math.min(x + wide - gx / 2, a.fx)); a.fy = Math.max(y + gy / 2, Math.min(y + h - gy / 2, a.fy));
    }
    if (!moved) break;
  }
  return { x, y, w: wide, h, home, partners: list };
}
