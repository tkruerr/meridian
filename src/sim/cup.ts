// Nachbarschaftspokal (nur Spieler): Elfmeterschießen, Vier gewinnt, Eisstock, Schneeballschlacht, Schollenspringen und Radrennen zählen gegen dasselbe Land
// zusammen. Wer zuerst zwei Siege hat, bekommt den Pokal. Gespielt wird im Frieden, ein Krieg gegen das Land lässt den Stand verfallen. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { addStab } from './realm';
import type { GameEvent, GameState } from './types';

export const CUP_IDS = ['kick', 'four', 'curl', 'floe', 'snowball', 'bike'] as const;
export type CupId = (typeof CUP_IDS)[number];
export const CUP_WINS = 2, CUP_STAB = 3, CUP_REL = 10;
/** Wie ging das Spiel aus? null: kein Spiel um den Pokal oder nur der Anfang */
export function cupOf(e: GameEvent): 'won' | 'lost' | 'draw' | null {
  if (!(CUP_IDS as readonly string[]).includes(e.type) || !('how' in e)) return null;
  if (e.type === 'kick') return e.how === 'start' ? null : e.how;
  return e.how === 'done' && 'n' in e && typeof e.n === 'number' ? (e.n > 2 ? 'won' : e.n > 1 ? 'draw' : 'lost') : null;
}
export const cupScore = (s: GameState, foe: number): { w: number; l: number } => s.cups?.[foe] ?? { w: 0, l: 0 };
/** Nach einem Befehl des Spielers: neue Ereignisse ab `from` durchsehen. */
export function noteCup(s: GameState, from: number): void {
  if (s.cupOff) return;
  for (const e of s.events.slice(from)) {
    const how = cupOf(e); if (!how || !('foe' in e) || typeof e.foe !== 'number') continue;
    const foe = e.foe, x = { ...cupScore(s, foe) }; if (how === 'won') x.w++; else if (how === 'lost') x.l++;
    const end = x.w >= CUP_WINS ? 'won' : x.l >= CUP_WINS ? 'lost' : undefined; s.cupLast = { id: e.type as CupId, foe, ...x, how, end };
    if (!end) { (s.cups ??= {})[foe] = x; return; }
    delete s.cups?.[foe]; addRelation(s, s.player, foe, CUP_REL); if (end === 'won') { addStab(s, s.player, CUP_STAB); s.cupsWon = (s.cupsWon ?? 0) + 1; }
    s.events.splice(from, 0, { type: 'cup', how: end, foe }); return; // vor das Ergebnis, damit das zuletzt gemeldet wird
  }
}
/** Mit wem steht noch ein Pokal offen? Solche Nachbarn laden eher wieder ein. */
export const cupRivals = (s: GameState, near: readonly number[]): number[] => near.filter((c) => { const x = s.cups?.[c]; return !!x && x.w + x.l > 0; });
