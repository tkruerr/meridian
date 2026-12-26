// Ein Großreich zerbricht: Ab dem elften Jahr zerfällt alle paar Jahre das Reich eines Bots, das sich zu viele Völker einverleibt hat.
// Bis zu sechs untergegangene Länder erstehen neu, seine Vasallen gehen eigene Wege, und das Heer schrumpft. Der Spieler stützt die
// alte Macht, erkennt die Neuen an, meldet eigene Ansprüche an oder sieht zu. So bleibt die Welt auch spät in Bewegung. Ohne Zufallsstrom.

import { addRelation, linked, vassalsOf } from './diplomacy';
import { conquered } from './crisis';
import { cellDistance } from './grid';
import { jitter, quiet } from './pace';
import { addStab } from './realm';
import { restore } from './revolt';
import { enemiesOf, hasTruce, updateGeography, updateStats } from './state';
import type { FallAct, GameState } from './types';

export const FALL_FROM = 3700, FALL_GAP = 950, FALL_SPAN = 500, FALL_MIN = 3, FALL_MAX = 6, FALL_ASK = 40;
export const FALL_STAB = -25, FALL_ARMY = 0.75, FALL_TRUCE = 720, FALL_SPARE = 365; // Waffenruhe mit der alten Macht und Schonfrist bei den Nachbarn
export const PROP_DAYS = 35, PROP_REL = 35, PROP_STAB = 12, YOUNG_DAYS = 12, YOUNG_REL = 45, YOUNG_ANGER = -15, GRAB_DAYS = 365, GRAB_REL = -30, GRAB_RANGE = 55;
export const FALL_ACTS: readonly FallAct[] = ['help', 'free', 'grab', 'pass'];

const here = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const fallOpen = (s: GameState): boolean => !!s.fall && here(s);
/** Das Reich, das über die meisten fremden Völker herrscht, einverleibt oder als Vasallen; bei Gleichstand das größere. Der Spieler hat dafür seine eigenen Aufstände. */
export function fallPick(s: GameState): { holder: number; lands: number[] } | null {
  let best: { holder: number; lands: number[]; n: number } | null = null;
  for (const [holder, list] of conquered(s)) {
    if (holder === s.player || !s.countries[holder].alive || s.countries[holder].overlord >= 0) continue;
    const lands = list.filter((x) => x !== s.player).slice(0, FALL_MAX);
    const n = lands.length + vassalsOf(s, holder).filter((v) => v !== s.player).length;
    if (!lands.length || n < FALL_MIN) continue;
    if (!best || n > best.n || (n === best.n && s.stats[holder].cells > s.stats[best.holder].cells)) best = { holder, lands, n };
  }
  return best;
}
export function startFall(s: GameState): boolean {
  const x = fallPick(s);
  if (!x) return false;
  const { holder, lands } = x, day = s.day;
  const freed = vassalsOf(s, holder).filter((v) => v !== s.player);
  for (const v of freed) { s.countries[v].overlord = -1; s.truces.push({ a: v, b: holder, until: day + FALL_TRUCE }); }
  for (const c of lands) { restore(s, c, holder); s.truces.push({ a: c, b: holder, until: day + FALL_TRUCE }); }
  for (const a of s.armies) if (a.owner === holder) a.strength *= FALL_ARMY;
  addStab(s, holder, FALL_STAB);
  updateGeography(s);
  updateStats(s);
  // Ein Jahr lang will niemand der Erste sein, der die jungen Länder überfällt
  for (const c of lands) for (const n of s.stats[c].neighbors) if (n !== holder && n !== s.player && !hasTruce(s, c, n)) s.truces.push({ a: c, b: n, until: day + FALL_SPARE });
  s.warVersion++;
  s.events.push({ type: 'fall', how: 'start', foe: holder, n: lands.length + freed.length });
  if (here(s)) s.fall = { holder, lands: [...lands, ...freed], until: day + FALL_ASK };
  return true;
}
export const fallCost = (s: GameState, act: FallAct): number => (act === 'help' || act === 'free' ? Math.max(1, s.stats[s.player].income * (act === 'help' ? PROP_DAYS : YOUNG_DAYS)) : 0);
export function fallBlock(s: GameState, act: FallAct): '' | 'gold' | 'tied' | 'far' {
  const p = s.player, h = s.fall!.holder;
  if (act === 'grab') {
    if (linked(s, p, h) || hasTruce(s, p, h) || s.countries[p].neutral !== undefined || s.countries[p].overlord >= 0) return 'tied';
    if (!s.stats[p].neighbors.includes(h) && cellDistance(s.countries[p].capital, s.countries[h].capital, s.W) > GRAB_RANGE) return 'far';
  }
  if (act === 'help' && enemiesOf(s, p).includes(h)) return 'tied';
  return fallCost(s, act) > Math.max(0, s.countries[p].treasury) ? 'gold' : '';
}
export function meetFall(s: GameState, act: FallAct): boolean {
  if (!fallOpen(s) || !FALL_ACTS.includes(act) || fallBlock(s, act)) return false;
  const { holder: h, lands } = s.fall!, p = s.player, gold = fallCost(s, act), young = lands.filter((c) => s.countries[c].alive);
  s.countries[p].treasury -= gold;
  delete s.fall;
  if (act === 'help') { s.countries[h].treasury += gold; addRelation(s, p, h, PROP_REL); addStab(s, h, PROP_STAB); }
  else if (act === 'free') { for (const c of young) { s.countries[c].treasury += gold / young.length; addRelation(s, p, c, YOUNG_REL); } addRelation(s, p, h, YOUNG_ANGER); }
  else if (act === 'grab') { (s.claims ??= []).push({ a: p, b: h, until: s.day + GRAB_DAYS }); addRelation(s, p, h, GRAB_REL); }
  if (act !== 'pass') s.events.push({ type: 'fall', how: act, foe: h, n: young.length });
  return true;
}
export function fallStep(s: GameState): void {
  const x = s.fall;
  if (x && (s.day >= x.until || !here(s) || !s.countries[x.holder].alive)) delete s.fall;
  if (!s.cities || s.day < FALL_FROM || s.fall) return;
  s.fallNext ??= s.day + jitter(s, 431, FALL_SPAN);
  if (s.day < s.fallNext || s.crisis?.kind === 'uprising' || (here(s) && !quiet(s))) return;
  s.fallNext = s.day + (startFall(s) ? FALL_GAP + jitter(s, 433, FALL_SPAN) : 60);
}
