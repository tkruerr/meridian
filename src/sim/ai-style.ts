// Spielstile der Bots: Jedes Land hat für die ganze Partie eine eigene Art, Krieg und Haushalt zu führen.
// Der Stil verschiebt nur Stellschrauben aus ai-params.ts, er schenkt nichts.

import type { AiParams } from './ai-params';
import type { GameState } from './types';

export const STYLE_IDS = ['balanced', 'conqueror', 'trader', 'fortress', 'shadow'] as const;
export type StyleId = (typeof STYLE_IDS)[number];

interface Style {
  war: number; // Neigung zu Angriffskriegen
  spy: number; // Häufigkeit von Geheimdienst und Aufwiegelung
  mul: Partial<AiParams>; // Faktoren auf die Stellschrauben
}
export const STYLES: Record<StyleId, Style> = {
  balanced: { war: 1, spy: 1, mul: {} },
  conqueror: { war: 1.5, spy: 0.7, mul: { armyPeace: 1.3, tankShare: 1.5, warRatio: 1.1, peaceGoal: 1.3, wDmg: 1.5, wDef: 0.7 } },
  trader: { war: 0.5, spy: 1, mul: { armyPeace: 0.8, reservePeace: 0.7, payback: 0.7, wDmg: 0.6, wRes: 1.4 } },
  fortress: { war: 0.5, spy: 0.7, mul: { armyDanger: 1.5, mtnShare: 1.3, artShare: 3, homeGuard: 1.8, defRatio: 0.9, wDef: 2.5, wDmg: 0.7 } },
  shadow: { war: 0.8, spy: 4, mul: { armyPeace: 0.9, warBusy: 1.4 } },
};

/** Stil eines Landes: hängt an der Partie und am Wesen, Kriegerische erobern eher, Friedfertige handeln oder verschanzen sich. */
export function styleOf(s: GameState, c: number): StyleId {
  let h = Math.imul((s.relSeed ?? 0) + 77, 374761393) ^ Math.imul(c + 13, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  const r = ((h ^ (h >>> 16)) >>> 0) / 4294967296, a = s.countries[c].aggression;
  // Schwellen: ausgeglichen, Eroberer, Händler, Festung, sonst Schattenmacht
  const [b, k, t, f] = a >= 0.7 ? [0.2, 0.75, 0.75, 0.8] : a <= 0.45 ? [0.2, 0.2, 0.6, 0.9] : [0.35, 0.5, 0.68, 0.84];
  return r < b ? 'balanced' : r < k ? 'conqueror' : r < t ? 'trader' : r < f ? 'fortress' : 'shadow';
}

const cache = new Map<AiParams, Partial<Record<StyleId, AiParams>>>();
export function styled(p: AiParams, id: StyleId): AiParams {
  let m = cache.get(p);
  if (!m) cache.set(p, (m = {}));
  return (m[id] ??= { ...p, ...Object.fromEntries(Object.entries(STYLES[id].mul).map(([k, f]) => [k, p[k as keyof AiParams]! * f!])) });
}
