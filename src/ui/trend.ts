// Landgewinn und Landverlust im letzten Jahr für die Rangliste, aus der verkleinerten Kartenwiedergabe.
import { decodeReplayFrame, replayFrameAt, type GameState } from '../sim';

const count = (codes: Uint16Array): Map<number, number> => { const m = new Map<number, number>(); for (const c of codes) if (c > 1) m.set(c - 2, (m.get(c - 2) ?? 0) + 1); return m; };

/**
 * Veränderung der Fläche je Land in Prozent seit etwa einem Jahr (`days` Tagen), ohne älteres Bild seit Spielbeginn.
 * Länder, die in der groben Karte nur wenige Punkte haben, und kleine Schwankungen fehlen.
 */
export function landTrend(s: GameState, days = 360): Map<number, number> {
  const out = new Map<number, number>(), list = s.replay ?? [];
  if (!list.length) return out;
  let from = list[0];
  for (const f of list) if (Number(f.slice(0, f.indexOf(';'))) <= s.day - days) from = f;
  const old = count(decodeReplayFrame(from).codes), now = count(decodeReplayFrame(replayFrameAt(s)).codes);
  for (const [c, n] of old) {
    const p = Math.round((((now.get(c) ?? 0) - n) / n) * 100);
    if (n >= 5 && Math.abs(p) >= 3) out.set(c, p);
  }
  return out;
}
