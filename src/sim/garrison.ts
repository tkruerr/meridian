// Garnisonen im Frieden: Die Heere verteilen sich auf Hauptstadt und gefährdete Grenzen. Sonst stünde nach einer fernen
// Eroberung das ganze Heer am falschen Ende des Reichs und käme im nächsten Krieg erst nach Monaten an die Front.
// Gilt für alle Bots und für Armeen des Spielers, die selbst vorrücken dürfen.

import { orderMove, teleportHome } from './actions';
import { power } from './ai-diplomacy';
import { landmass } from './ai-war';
import { linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { enemiesOf, hasTruce } from './state';
import type { Army, GameState } from './types';
import { isFleet } from './units';

export const GARRISON_FAR = 15; // näher beieinander liegende Posten deckt dieselbe Garnison ab
export const GARRISON_CAPITAL = 0.3; // dieser Teil des Heeres bleibt bei der Hauptstadt
const OVERSEAS = 0.2; // Grenzen in Übersee binden nur wenige: Das Kernland geht vor
const RECALL_SEARCH = 60000;
const MOVES = 2, POSTS_AGE = 30, MARCH = 0.9; // Märsche auf einmal, so alt dürfen die Grenzposten sein, Felder am Tag

const borders = new WeakMap<GameState, { day: number; at: Map<number, { cell: number; d: number }> }>();
/** Zu jeder Landgrenze der Welt das eigene Grenzfeld, das der Hauptstadt am nächsten liegt; ein Durchgang für alle Länder. */
function borderMap(s: GameState): Map<number, { cell: number; d: number }> {
  const hit = borders.get(s);
  if (hit && s.day >= hit.day && s.day - hit.day < POSTS_AGE) return hit.at;
  const at = new Map<number, { cell: number; d: number }>(), n = s.countries.length;
  const { landCells, owner, W } = s, N = owner.length;
  const see = (i: number, j: number) => {
    const a = owner[i], b = owner[j];
    if (a >= n || b >= n) return;
    for (const [me, other, cell] of [[a, b, i], [b, a, j]]) {
      const d = cellDistance(cell, s.countries[me].capital, s.W), key = me * n + other, old = at.get(key);
      if (!old || d < old.d) at.set(key, { cell, d });
    }
  };
  for (let k = 0; k < landCells.length; k++) {
    const i = landCells[k], o = owner[i], x = i % W, e = x === W - 1 ? i - x : i + 1;
    if (owner[e] !== o) see(i, e);
    if (i + W < N && owner[i + W] !== o) see(i, i + W);
  }
  borders.set(s, { day: s.day, at });
  return at;
}
/** Wo soll das Heer stehen, und mit welchem Anteil? Die Hauptstadt zuerst. */
export function posts(s: GameState, id: number): { cell: number; w: number }[] {
  const n = s.countries.length, cap = s.countries[id].capital, at = borderMap(s), list: { cell: number; w: number }[] = [];
  if (s.owner[cap] !== id) return [];
  const home = s.cities ? landmass(s, cap) : 0;
  let sum = 0;
  for (const x of s.stats[id].neighbors) {
    const b = at.get(id * n + x);
    if (!b || !s.countries[x].alive || s.owner[b.cell] !== id || linked(s, id, x)) continue;
    const r = relation(s, id, x), w = power(s, x) * (hasTruce(s, id, x) || r > 25 ? 0.25 : r < -15 ? 1.5 : 1) * (id === s.player && s.scheme?.foe === x ? 4 : 1) * (home && landmass(s, b.cell) !== home ? OVERSEAS : 1);
    sum += w; list.push({ cell: b.cell, w });
  }
  const out = [{ cell: cap, w: sum > 0 ? GARRISON_CAPITAL : 1 }];
  for (const x of list.sort((a, b) => b.w - a.w)) {
    const w = (x.w / sum) * (1 - GARRISON_CAPITAL), near = out.find((o) => cellDistance(o.cell, x.cell, s.W) <= GARRISON_FAR);
    if (near) near.w += w; else out.push({ cell: x.cell, w });
  }
  return out;
}
/** Höchstens zwei Armeen auf einmal ziehen vom überbesetzten zum schwächsten Posten um. */
export function garrison(s: GameState, id: number, mine: (a: Army) => boolean = () => true): void {
  const list = s.armies.filter((a) => a.owner === id && !isFleet(a) && !a.battle && !a.retreating && mine(a));
  if (list.length < 3) return;
  const at = posts(s, id);
  if (at.length < 2) return;
  const spot = list.map((a) => { const c = a.path.length ? a.path[a.path.length - 1] : a.next >= 0 ? a.next : a.cell; let b = 0; for (let k = 1; k < at.length; k++) if (cellDistance(c, at[k].cell, s.W) < cellDistance(c, at[b].cell, s.W)) b = k; return b; });
  const have = at.map((_, k) => spot.filter((x) => x === k).length);
  for (let m = 0; m < MOVES; m++) {
    const gap = at.map((x, k) => x.w * list.length - have[k]), to = gap.indexOf(Math.max(...gap));
    if (gap[to] < 0.75) return;
    let best = -1, bd = Infinity;
    for (let k = 0; k < list.length; k++) {
      const a = list[k];
      if (gap[spot[k]] > -0.75 || a.next >= 0 || a.path.length || (a.wait ?? 0) > s.day) continue;
      const d = cellDistance(a.cell, at[to].cell, s.W);
      if (d < bd) { bd = d; best = k; }
    }
    if (best < 0) return;
    if (!orderMove(s, list[best], at[to].cell, 20000)) { list[best].wait = s.day + 90; return; }
    have[spot[best]]--; have[to]++; spot[best] = to;
  }
}
/**
 * Rückruf aus Übersee, auch mitten im Krieg: Wer auf einer fremden Landmasse nichts mehr zu tun hat, fährt heim. Je Landmasse
 * bleibt eine Armee als Besatzung. Sonst lag nach einem Inselkrieg das ganze Heer in der Karibik, während das Kernland fiel.
 */
export function recall(s: GameState, id: number, mine: (a: Army) => boolean = () => true): void {
  const cap = s.countries[id].capital, home = landmass(s, cap);
  if (!s.cities || s.owner[cap] !== id || !home) return;
  const foes = enemiesOf(s, id), busy = new Set<number>(), kept = new Set<number>();
  for (const e of foes) busy.add(landmass(s, s.countries[e].capital));
  if (s.countries[id].plan) busy.add(landmass(s, s.countries[id].plan!.cell));
  let n = 0;
  for (const a of s.armies) {
    if (a.owner !== id || isFleet(a) || !mine(a) || a.battle || a.retreating || a.siege || a.next >= 0 || a.path.length || s.bases?.some((b) => b.host === s.owner[a.cell])) continue;
    const m = landmass(s, a.cell);
    if (!m || m === home || busy.has(m)) continue;
    if (!kept.has(m) && s.owner[a.cell] === id) { kept.add(m); continue; }
    if (!orderMove(s, a, cap, RECALL_SEARCH)) teleportHome(s, a);
    if (++n >= MOVES) return;
  }
}
/** Wie viel des Heeres steht weit weg von der Grenze zu `foe`, und wie lange braucht es dorthin? */
export function farArmies(s: GameState, id: number, foe: number): { share: number; days: number } {
  const b = borderMap(s).get(id * s.countries.length + foe);
  let all = 0, far = 0, sum = 0;
  if (b) for (const a of s.armies) {
    if (a.owner !== id || isFleet(a)) continue;
    const d = cellDistance(a.cell, b.cell, s.W);
    all += a.strength;
    if (d > 2 * GARRISON_FAR) { far += a.strength; sum += a.strength * d; }
  }
  return far > 0 ? { share: far / all, days: Math.round(sum / far / MARCH) } : { share: 0, days: 0 };
}
