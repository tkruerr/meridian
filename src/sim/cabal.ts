// Eingeweiht (nur Spieler): Verschwören sich die Nachbarn eines bedrohlichen Landes, erfährt der Spieler drei Wochen vorher davon.
// Er kann mitziehen, Gold geben, das Opfer heimlich warnen oder schweigen. Ein gewarntes Land rüstet, und reicht die Kraft der
// Verschwörer dann nicht mehr, blasen sie den Angriff ab. Ohne Zufallsstrom.

import { canDeclareWar, declareWar, recruitFree } from './actions';
import { COAL_ODDS, power, resistance } from './ai-diplomacy';
import { ARMY_SIZE } from './balance';
import { addRelation, linked, openWar } from './diplomacy';
import { cellDistance } from './grid';
import { weighty } from './pace';
import { atWar, enemiesOf, hasTruce, updateStats } from './state';
import type { CabalAct, GameState } from './types';

export const CABAL_DAYS = 21, CABAL_PAUSE = 500, CABAL_RANGE = 90, CABAL_JOIN = 10, CABAL_GOLD_DAYS = 15, CABAL_GOLD = 12, CABAL_WARN = 30, CABAL_LEAK = 0.4, CABAL_EASY = 2.5, CABAL_ALERT = 1.2, CABAL_ANGRY = -15;
export const CABAL_ACTS: readonly CabalAct[] = ['join', 'gold', 'warn', 'pass'];
const WARN_SHARE = 0.3, WARN_MAX = 8; // so stark rüstet ein gewarntes Land nach

function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x3b9d1, 0x9e3779b1) ^ Math.imul(b + 0x8f3, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const here = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const cabalOpen = (s: GameState): boolean => !!s.cabal?.ask && here(s);
/** Mitglieder, die noch mitmachen würden. */
export const cabalIds = (s: GameState): number[] => s.cabal!.ids.filter((c) => s.countries[c].alive && !enemiesOf(s, c).length && canDeclareWar(s, c, s.cabal!.foe));
/** Stärke der Verschwörer und der jetzigen Gegner im Verhältnis zum Opfer, auf Wunsch mit dem Spieler. */
export const cabalRatio = (s: GameState, me = !!s.cabal!.join): number =>
  [...new Set([...cabalIds(s), ...enemiesOf(s, s.cabal!.foe), ...(me ? [s.player] : [])])].reduce((n, c) => n + power(s, c), 0) / Math.max(1, resistance(s, s.cabal!.ids[0], s.cabal!.foe));

/** Weiht den Spieler ein, statt sofort loszuschlagen. Falsch: Er ist zu weit weg, selbst beschäftigt oder hat gerade erst entschieden. */
export function startCabal(s: GameState, foe: number, ids: number[]): boolean {
  const p = s.player;
  if (!s.cities || s.cabal || !here(s) || foe === p || !ids.length || s.day < (s.cabalNext ?? 0) || enemiesOf(s, p).length || !weighty(s)) return false;
  if (!s.stats[p].neighbors.includes(foe) && cellDistance(s.countries[p].capital, s.countries[foe].capital, s.W) > CABAL_RANGE) return false;
  // Über ein Land, das ohnehin schon am Boden liegt, muss niemand flüstern
  if ([...new Set([...ids, ...enemiesOf(s, foe)])].reduce((n, c) => n + power(s, c), 0) > CABAL_EASY * resistance(s, ids[0], foe)) return false;
  s.cabal = { foe, ids: [...ids], until: s.day + CABAL_DAYS, ask: true };
  s.cabalNext = s.day + CABAL_PAUSE;
  s.events.push({ type: 'cabal', how: 'start', foe, n: ids.length });
  return true;
}
export const cabalCost = (s: GameState, act: CabalAct): number => (act === 'gold' ? Math.max(1, s.stats[s.player].income * CABAL_GOLD_DAYS) : 0);
export function cabalBlock(s: GameState, act: CabalAct): '' | 'gold' | 'tied' {
  const p = s.player, f = s.cabal!.foe, c = s.countries[p];
  if (act === 'join' && (linked(s, p, f) || hasTruce(s, p, f) || atWar(s, p, f) || c.neutral !== undefined || c.overlord >= 0)) return 'tied';
  return cabalCost(s, act) > Math.max(0, c.treasury) ? 'gold' : '';
}
export function meetCabal(s: GameState, act: CabalAct): boolean {
  if (!cabalOpen(s) || !CABAL_ACTS.includes(act) || cabalBlock(s, act)) return false;
  const b = s.cabal!, p = s.player, ids = cabalIds(s), gold = cabalCost(s, act);
  delete b.ask;
  if (act === 'join') { b.join = true; for (const c of ids) addRelation(s, p, c, CABAL_JOIN); s.events.push({ type: 'cabal', how: 'join', foe: b.foe }); }
  else if (act === 'gold') {
    s.countries[p].treasury -= gold;
    for (const c of ids) { s.countries[c].treasury += gold / ids.length; recruitFree(s, c, 1, ARMY_SIZE); addRelation(s, p, c, CABAL_GOLD); }
    updateStats(s);
    s.events.push({ type: 'cabal', how: 'gold', foe: b.foe });
  } else if (act === 'warn') {
    b.warned = true;
    addRelation(s, p, b.foe, CABAL_WARN);
    recruitFree(s, b.foe, Math.max(1, Math.min(WARN_MAX, Math.round((power(s, b.foe) * WARN_SHARE) / ARMY_SIZE))), ARMY_SIZE);
    updateStats(s);
    const leak = odd(b.until, b.foe) < CABAL_LEAK;
    if (leak) for (const c of ids) addRelation(s, p, c, CABAL_ANGRY);
    s.events.push({ type: 'cabal', how: leak ? 'leak' : 'warn', foe: b.foe });
  }
  return true;
}
export function cabalStep(s: GameState): void {
  const b = s.cabal, p = s.player;
  if (!b) return;
  if (!here(s) || !s.countries[b.foe].alive) { delete s.cabal; return; }
  if (s.day < b.until) return;
  const ids = cabalIds(s), me = !!b.join && !cabalBlock(s, 'join');
  const go = ids.length > 0 && cabalRatio(s, me) >= (b.warned ? CABAL_ALERT : COAL_ODDS); // gegen ein gewarntes Land hilft keine Überraschung mehr
  delete s.cabal;
  if (!go) { s.events.push({ type: 'cabal', how: 'off', foe: b.foe }); return; }
  s.events.push({ type: 'cabal', how: 'strike', foe: b.foe, n: ids.length + (me ? 1 : 0) });
  for (const c of ids) if (canDeclareWar(s, c, b.foe)) { s.events.push({ type: 'coalition', country: c, against: b.foe }); declareWar(s, c, b.foe); }
  // Als Teil der Koalition empört der Spieler niemanden
  if (me && !atWar(s, p, b.foe)) { openWar(s, p, b.foe); s.events.push({ type: 'callToArms', ally: p, helps: ids[0], against: b.foe }); }
}
