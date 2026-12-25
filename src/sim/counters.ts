// Zähler des Spielers (gewonnene Schlachten, gebaute Fabriken …) für Missionen und Erfolge; Teil des Spielstands.
import type { GameState } from './types';

export function bump(s: GameState, key: string, by = 1): void {
  const c = (s.counters ??= {});
  c[key] = (c[key] ?? 0) + by;
}
export const counter = (s: GameState, key: string): number => s.counters?.[key] ?? 0;
