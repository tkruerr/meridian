// Krieg nebenan (nur Spieler): Verliert ein Nachbar seinen Krieg gegen ein anderes Land, steht der Spieler am Gartenzaun und entscheidet: ein Stück
// Grenze nehmen, den Nachbarn beschützen (gibt der Angreifer nach, wird er Vasall oder zahlt Gold, sonst ist Krieg), Familien aufnehmen oder zuschauen.
// So bleibt auch ein Land im Frieden mitten im Geschehen. Ohne Zufallsstrom.

import { canVassalize, makePeace, returnLand, vassalize } from './actions';
import { power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, addThreat, linked, openWar, relation } from './diplomacy';
import { cellDistance } from './grid';
import { asking } from './pace';
import { addStab } from './realm';
import { enemiesOf, findWar, hasTruce, updateStats } from './state';
import { cedeLand } from './hearts';
import { borderLand } from './treaty';
import type { GameState, NextAct } from './types';

export const NEXT_ACTS: readonly NextAct[] = ['take', 'wing', 'home', 'no'];
export const NEXT_LOST = 0.08, NEXT_GONE = 0.8, NEXT_DAYS = 25, NEXT_REST = 200, NEXT_SAME = 1095, NEXT_FIRST = 60, NEXT_GAP = 8, NEXT_STRONG = 1.5, NEXT_WAIT = 12, NEXT_NEAR = 45;
export const NEXT_TAKE = { victim: -45, foe: -15, threat: 8, stab: -3 }, NEXT_HOME = { days: 8, men: 0.12, stab: 3, rel: 25 };
export const NEXT_SURE = 1.4, NEXT_NEVER = 0.7, NEXT_HELP = 0.5, NEXT_BACK = 0.5, NEXT_WING = { foe: -35, victim: 45 }, NEXT_HATE = -60, NEXT_THANKS = 30;

function odd(s: GameState, key: number): number {
  let h = Math.imul(key ^ 0x51f3b, 0x9e3779b1) ^ Math.imul(s.player * 977 + s.day, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const nextOpen = (s: GameState): boolean => fit(s) && s.nextdoor?.until !== undefined;
/** Der Angreifer: das stärkste Land, mit dem der Nachbar Krieg führt. */
const attacker = (s: GameState, v: number): number => enemiesOf(s, v).sort((a, b) => power(s, b) - power(s, a) || a - b)[0] ?? -1;
/** Anteil der Heimat, den ein Land verloren hat. */
export function nextLost(s: GameState, v: number): number {
  const foes = new Set(enemiesOf(s, v)); let all = 0, gone = 0;
  for (const i of s.landCells) if (s.core[i] === v) { all++; if (foes.has(s.owner[i])) gone++; }
  return all ? gone / all : 0;
}
/** Wie sicher gibt der Angreifer nach, wenn der Spieler sich vor den Nachbarn stellt? */
export function nextChance(s: GameState): number {
  const { v, foe } = s.nextdoor!, r = (power(s, s.player) + power(s, v!) * NEXT_HELP) / Math.max(1, enemiesOf(s, v!).reduce((n, e) => n + power(s, e), 0) || power(s, foe!));
  return Math.max(0, Math.min(1, (r - NEXT_NEVER) / (NEXT_SURE - NEXT_NEVER)));
}
export const nextCost = (s: GameState): number => Math.max(3, s.stats[s.player].income * NEXT_HOME.days);
/** Ein zu großer Nachbar wird kein Vasall, sondern bedankt sich mit Gold. */
export const nextThanks = (s: GameState, v: number): number => Math.max(0, Math.min(s.countries[v].treasury, s.stats[v].income * NEXT_THANKS));
export const nextMen = (s: GameState): number => s.stats[s.player].manpowerCap * NEXT_HOME.men;
export function doorBlock(s: GameState, act: NextAct): '' | 'none' | 'land' | 'friend' | 'truce' | 'hate' | 'gold' {
  if (!nextOpen(s)) return 'none';
  const p = s.player, { v, foe } = s.nextdoor!;
  if (act === 'take') return borderLand(s, p, v!).length ? '' : 'land';
  if (act === 'home') return s.countries[p].treasury < nextCost(s) ? 'gold' : '';
  if (act !== 'wing') return '';
  const foes = enemiesOf(s, v!);
  if (foes.some((e) => linked(s, p, e))) return 'friend';
  if (foes.some((e) => hasTruce(s, p, e)) || hasTruce(s, p, foe!)) return 'truce';
  if (relation(s, p, v!) <= NEXT_HATE) return 'hate';
  return '';
}
export function nextAct(s: GameState, act: NextAct): boolean {
  if (!NEXT_ACTS.includes(act) || doorBlock(s, act) !== '') return false;
  const p = s.player, k = s.countries[p], x = s.nextdoor!, v = x.v!, foe = x.foe!; let n = 0, how: NextAct | 'safe' | 'thanks' | 'fight' = act;
  if (act === 'take') {
    const land = [...borderLand(s, p, v)]; n = land.length;
    cedeLand(s, p, land);
    addRelation(s, p, v, NEXT_TAKE.victim); addRelation(s, p, foe, NEXT_TAKE.foe); addThreat(s, p, NEXT_TAKE.threat); addStab(s, p, NEXT_TAKE.stab);
  } else if (act === 'home') {
    k.treasury -= nextCost(s); n = nextMen(s); k.manpower += n; addStab(s, p, NEXT_HOME.stab); addRelation(s, p, v, NEXT_HOME.rel);
  } else if (act === 'wing') {
    const sure = nextChance(s);
    addRelation(s, p, foe, NEXT_WING.foe); addRelation(s, p, v, NEXT_WING.victim);
    if (odd(s, v * 31 + foe) < sure) {
      for (const e of enemiesOf(s, v)) { returnLand(s, v, e, NEXT_BACK); makePeace(s, v, e); }
      if (canVassalize(s, p, v)) { vassalize(s, v, p); how = 'safe'; }
      else { n = nextThanks(s, v); s.countries[v].treasury -= n; k.treasury += n; how = 'thanks'; } bump(s, 'fence');
    } else { openWar(s, p, foe, relation(s, p, foe)); how = 'fight'; }
  }
  close(s, NEXT_REST);
  s.events.push({ type: 'nextdoor', how, v, foe, n });
  updateStats(s);
  return true;
}
function close(s: GameState, rest: number): void {
  const x = s.nextdoor!;
  x.had = x.v; x.day = s.day; x.next = s.day + rest;
  delete x.until; delete x.v; delete x.foe;
}
export function nextStep(s: GameState): void {
  if (!fit(s)) return;
  const p = s.player, x = s.nextdoor;
  if (x?.until !== undefined) {
    const { v, foe } = x;
    if (s.day >= x.until || !s.countries[v!].alive || !enemiesOf(s, v!).includes(foe!) || enemiesOf(s, p).length || s.countries[v!].overlord >= 0) close(s, NEXT_REST);
    return;
  }
  if (s.day % 5 !== 2 || s.day < NEXT_FIRST || s.day < (x?.next ?? 0) || s.countries[p].overlord >= 0 || enemiesOf(s, p).length || s.day - (s.asked ?? 0) < NEXT_GAP) return; // eine große Entscheidung wartet nicht hinter Zeitung und Zirkus
  // Zuerst die echten Nachbarn, dann Länder in der Nähe
  const cap = s.countries[p].capital, near = s.stats[p].neighbors, far = [...new Set(s.wars.flatMap((w) => [w.a, w.b]))].filter((c) => !near.includes(c) && s.countries[c].alive && cellDistance(cap, s.countries[c].capital, s.W) <= NEXT_NEAR);
  for (const v of [...near, ...far]) {
    const k = s.countries[v];
    if (!k?.alive || k.overlord >= 0 || linked(s, p, v) || (x?.had === v && s.day < (x.day ?? 0) + NEXT_SAME)) continue;
    const foe = attacker(s, v);
    if (foe < 0 || foe === p) continue;
    const lost = nextLost(s, v);
    // Noch hält der Nachbar durch: Dann kommt die Frage nur, wenn der Angreifer ihm klar überlegen ist
    const war = findWar(s, v, foe)!, bully = power(s, foe) > NEXT_STRONG * power(s, v) && s.day - war.start >= NEXT_WAIT;
    if (lost > NEXT_GONE || (lost < NEXT_LOST && !bully)) continue;
    s.nextdoor = { ...x, next: s.day, v, foe, until: s.day + NEXT_DAYS }; asking(s);
    s.events.push({ type: 'nextdoor', how: 'start', v, foe, n: 0 });
    return;
  }
}
