// Kriegsrat: Wie steht ein Angriff, bevor er beginnt? Die Aussichten sind an 258 Probekriegen geeicht (tools/council.test.ts):
// Es zählt die eigene Stärke gegen den Gegner samt allen, die ihm beistehen.

import { power, resistance } from './ai-diplomacy';
import { THREAT_WAR } from './balance';
import { bestTarget } from './advice';
import { isReconquest, linked, relation, warJoiners } from './diplomacy';
import { farArmies } from './garrison';
import { mods } from './mods';
import { calmCells, takeable, threatAfter } from './restraint';
import { atWar, hasAccess, hasTruce } from './state';
import { isFleet } from './units';
import { NONE, type GameState } from './types';

const shutCache = new WeakMap<GameState, { key: string; by: number[] | null }>();
/** Käme im Krieg gegen `foe` überhaupt eine eigene Armee hin? Null heißt ja, sonst die neutralen Länder, die den Weg versperren. */
export function shutOff(s: GameState, foe: number): number[] | null {
  const p = s.player, key = `${p}|${foe}|${Math.floor(s.day / 5)}|${s.wars.length}|${s.alliances.length}`, had = shutCache.get(s);
  if (had?.key === key) return had.by;
  const { W, terrain, owner } = s, N = terrain.length, help = new Set(warJoiners(s, p, foe)), goal = new Set<number>(), block = new Set<number>();
  for (const a of s.armies) if (a.owner === p && !isFleet(a)) goal.add(a.cell);
  const may = s.countries.map((_, c) => c === p || c === foe || help.has(c) || atWar(s, p, c) || hasAccess(s, p, c));
  const seen = new Uint8Array(N), queue: number[] = [];
  for (const i of s.landCells) if (owner[i] === foe) { seen[i] = 1; queue.push(i); }
  let free = !goal.size; // ohne Heer sagt die Karte nichts aus
  for (let k = 0; k < queue.length && !free; k++) {
    const i = queue[k], x = i % W;
    if (goal.has(i)) free = true;
    for (const j of [x ? i - 1 : i + W - 1, x === W - 1 ? i - x : i + 1, i - W, i + W]) {
      if (j < 0 || j >= N || seen[j]) continue;
      seen[j] = 1;
      if (terrain[j] === 0 || owner[j] === NONE || may[owner[j]]) queue.push(j); else block.add(owner[j]);
    }
  }
  const by = free ? null : [...block].sort((a, b) => Number(s.stats[foe].neighbors.includes(b)) - Number(s.stats[foe].neighbors.includes(a)) || relation(s, p, b) - relation(s, p, a));
  shutCache.set(s, { key, by });
  return by;
}

/** Ab dieser Übermacht: So viele von zehn Angreifern gewannen Land, so viele verloren mindestens ein Zehntel ihres Landes. */
export const OUTLOOK: readonly { from: number; win: number; lose: number }[] = [{ from: 2, win: 9, lose: 0 }, { from: 1.3, win: 8, lose: 1 }, { from: 0.9, win: 5, lose: 5 }, { from: 0.6, win: 3, lose: 6 }, { from: 0, win: 2, lose: 8 }];
export const REAR_ODDS = 1.5; // so viel stärker macht einen Nachbarn im Rücken zur Gefahr
export interface Outlook { odds: number; level: number; win: number; lose: number; mine: number; theirs: number; helpers: number[]; mate: number; rear: number; days: number; anger: number; easier: number; calm: number; land: number; threat: number; far: { share: number; days: number } }
export function warOutlook(s: GameState, foe: number): Outlook {
  const p = s.player, st = s.stats[p], k = s.countries[p], mate = s.mate && s.mate.on === undefined && s.mate.foe === foe ? s.mate.c : -1;
  const mine = power(s, p) + (mate >= 0 ? power(s, mate) : 0), theirs = Math.max(1, resistance(s, p, foe)), odds = mine / theirs;
  const level = OUTLOOK.findIndex((x) => odds >= x.from), helpers = warJoiners(s, p, foe);
  let rear = -1;
  for (const n of st.neighbors) if (n !== foe && n !== mate && s.countries[n].alive && !helpers.includes(n) && !linked(s, p, n) && !hasTruce(s, p, n) && relation(s, p, n) < 0 && power(s, n) >= REAR_ODDS * power(s, p) && (rear < 0 || power(s, n) > power(s, rear))) rear = n;
  const loss = st.upkeep - st.income, just = isReconquest(s, p, foe) || (s.claims ?? []).some((x) => x.a === p && x.b === foe) || (s.scheme?.foe === foe && s.scheme.done.includes('cause'));
  const war = just ? 0 : THREAT_WAR, land = Math.max(0, takeable(s, p, foe));
  const easier = level >= 2 ? bestTarget(s, p)?.c ?? -1 : -1;
  return { far: farArmies(s, p, foe), odds, level, win: OUTLOOK[level].win, lose: OUTLOOK[level].lose, mine, theirs, helpers, mate, rear, days: loss > 0 ? Math.max(0, Math.floor(k.treasury / loss)) : -1, anger: just ? 0 : Math.round(THREAT_WAR * Math.max(0.2, 1 + mods(s, p).threat)), easier: easier === foe ? -1 : easier, calm: calmCells(s, p, war), land, threat: Math.round(threatAfter(s, p, land, war)) };
}
