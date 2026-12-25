// Erzrivalen: Ein Bot verfolgt über Jahre einen Hauptgegner in der Nachbarschaft. Gegen ihn plant er eher Krieg (ai-war.ts),
// spioniert und stiftet Unruhe (ai-world.ts, ai.ts) und verbündet sich mit dessen Nachbarn (diplomacy.ts: commonThreat).
// Bessere Beziehungen beenden die Rivalität.

import { power } from './ai-diplomacy';
import { linked, relation, wantsBack } from './diplomacy';
import type { GameState } from './types';

export const RIVAL_EVERY = 180; // so oft überdenkt ein Land seinen Rivalen
export const RIVAL_REL = -10; // so schlecht muss die Beziehung sein
export const RIVAL_END = 0; // ab hier ist es vorbei
export const RIVAL_WAR = 2; // so viel lohnender wirkt ein Krieg gegen den Rivalen
export const RIVAL_PLANS = 1.6; // so viel häufiger denkt ein Land mit Rivalen über Krieg nach
const RIVAL_MIN = 30;

/** Wie sehr taugt x als Rivale von id? 0: gar nicht. */
function heat(s: GameState, id: number, x: number, held: boolean): number {
  const k = s.countries[x], r = relation(s, id, x);
  if (!k.alive || linked(s, id, x) || k.overlord >= 0 || k.neutral !== undefined || r > (held ? RIVAL_END : RIVAL_REL)) return 0;
  const q = power(s, x) / Math.max(1, power(s, id));
  if (q < (held ? 0.2 : 0.35) || q > (held ? 6 : 4)) return 0; // Zwerge und Übermächte sind keine Rivalen
  return -r + 20 * Math.min(q, 1 / q) + 0.5 * k.threat + (s.stats[x].occupied > 0 && wantsBack(s, id, x) ? 25 : 0) + (held ? 20 : 0);
}

export function rivalStep(s: GameState, id: number): void {
  const c = s.countries[id], now = c.rival;
  const lost = now !== undefined && (!s.countries[now].alive || linked(s, id, now) || c.overlord >= 0 || relation(s, id, now) > RIVAL_END);
  if (!lost && Math.floor((s.day + id * 5) / 5) % (RIVAL_EVERY / 5) !== 0) return;
  let best = -1, bv = RIVAL_MIN;
  if (c.overlord < 0) for (const x of s.stats[id].neighbors) { const v = heat(s, id, x, x === now); if (v > bv) { bv = v; best = x; } }
  if (best === (now ?? -1)) return;
  if (best >= 0) c.rival = best; else delete c.rival;
  const p = s.player;
  if (now === p && now !== undefined && s.countries[p].alive) s.events.push({ type: 'rival', from: id, to: p, on: false });
  if (best === p && best >= 0) s.events.push({ type: 'rival', from: id, to: p, on: true });
}
