// Große Landung (nur Spieler): Im Krieg wählt er einen von drei Stränden des Gegners, lenkt ihn mit einem Scheinangriff ab
// und landet mit mehreren Armeen zugleich. Wer so landet, kämpft vom ersten Tag an mit voller Kraft und bekommt Nachschub übers Meer.

import { getPathFinder, orderMove } from './actions';
import { SPEED_SEA } from './balance';
import { fortAt } from './cities';
import { bump } from './counters';
import { cellDistance, neighbor } from './grid';
import { atWar } from './state';
import { isFleet } from './units';
import { captureCell } from './war';
import type { Army, GameState } from './types';

export const BEACH_SMALL = 3, BEACH_BIG = 6, BEACH_MIN = 2, BEACH_PAY = 1.5, BEACH_FEINT_PAY = 4, BEACH_SUPPLY = 30, BEACH_GAP = 5, BEACH_NEAR = 3;
export const BEACH_SURPRISE = 0.15, BEACH_ALARM = 0.1;
export const STEER_STEPS = 3, STEER_DAYS = 5, STEER_LOSS = 0.04;
const TRIES = 6, FEINT_RANGE = 25, FEINT_HOLD = 12, LATE = 15, LEAST = 3000, MAX_SEARCH = 60000;

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
const around = (s: GameState, cell: number, r = 1): number[] => {
  const out: number[] = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const c = neighbor(cell, dx, dy, s.W, s.H); if (c >= 0) out.push(c); }
  return out;
};
const seaBy = (s: GameState, cell: number): number => around(s, cell).find((c) => s.terrain[c] === 0) ?? -1;
/** Armeen, die mitfahren können, die nächsten zuerst. */
export function beachArmies(s: GameState, cell = -1): Army[] {
  const l = s.armies.filter((a) => a.owner === s.player && !isFleet(a) && !a.battle && !a.retreating && !a.rest && a.strength >= LEAST);
  return cell < 0 ? l : l.sort((a, b) => cellDistance(a.cell, cell, s.W) - cellDistance(b.cell, cell, s.W) || a.id - b.id);
}
/** Feindliche Truppen, die den Strand sofort verteidigen können. */
export const beachGuard = (s: GameState, cell: number): number =>
  s.armies.reduce((n, a) => n + (a.owner !== s.player && !isFleet(a) && atWar(s, a.owner, s.player) && cellDistance(a.cell, cell, s.W) <= BEACH_NEAR ? a.strength : 0), 0);

export type BeachBlock = '' | 'none' | 'busy' | 'peace' | 'armies' | 'coast';
export function beachBlock(s: GameState, foe: number): BeachBlock {
  const p = s.player;
  if (!s.cities || p < 0 || foe === p || !s.countries[foe]?.alive || !s.countries[p].alive || s.exile) return 'none';
  if (s.beach) return 'busy';
  if (!atWar(s, p, foe)) return 'peace';
  if (beachArmies(s).length < BEACH_MIN) return 'armies';
  return coast(s, foe).length ? '' : 'coast';
}
const coast = (s: GameState, foe: number): number[] => Array.from(s.landCells).filter((i) => s.owner[i] === foe && s.countries[foe].capital !== i && !fortAt(s, i) && seaBy(s, i) >= 0);

/** Drei Strände: der kürzeste Weg, der dichteste an der Hauptstadt und der am schwächsten verteidigte. */
export function planBeach(s: GameState, foe: number): boolean {
  if (beachBlock(s, foe)) return false;
  const list = coast(s, foe), mine = beachArmies(s), cap = s.countries[foe].capital, W = s.W;
  const far = new Map(list.map((i) => [i, Math.min(...mine.map((a) => cellDistance(a.cell, i, W)))])), guard = new Map(list.map((i) => [i, beachGuard(s, i)]));
  const spots: { cell: number; days: number }[] = [];
  const take = (score: (i: number) => number): void => {
    const free = list.filter((i) => spots.every((b) => cellDistance(b.cell, i, W) >= BEACH_GAP)).sort((a, b) => score(a) - score(b) || a - b);
    for (const i of free.slice(0, TRIES)) {
      const a = beachArmies(s, i)[0], path = getPathFinder(s).find(s, a.cell, seaBy(s, i), s.player, MAX_SEARCH);
      if (!path) continue;
      spots.push({ cell: i, days: Math.ceil(path.length / SPEED_SEA) });
      return;
    }
  };
  take((i) => far.get(i)!);
  take((i) => cellDistance(cap, i, W));
  take((i) => guard.get(i)! / 1000 + far.get(i)! / 4);
  if (!spots.length) return false;
  s.beach = { foe, spots, at: 0, feint: -1 };
  return true;
}
/** Wie wahrscheinlich fällt der Gegner auf den Scheinangriff herein? Weit entfernte Strände und eine starke Flotte helfen. */
export function feintOdds(s: GameState): number {
  const b = s.beach;
  if (!b || b.feint < 0) return 0;
  const fleet = (o: number): number => s.armies.reduce((n, a) => n + (a.owner === o && isFleet(a) ? a.strength : 0), 0);
  const gap = Math.min(0.25, cellDistance(b.spots[b.at].cell, b.spots[b.feint].cell, s.W) / 100), sea = fleet(s.player) > fleet(b.foe) ? 0.15 : 0;
  return Math.min(0.9, 0.45 + gap + sea);
}
export const beachForce = (s: GameState, big: boolean): Army[] => (s.beach ? beachArmies(s, s.beach.spots[s.beach.at].cell).slice(0, big ? BEACH_BIG : BEACH_SMALL) : []);
export const beachPay = (s: GameState, big: boolean): number => (beachForce(s, big).length * BEACH_PAY + (s.beach && s.beach.feint >= 0 ? BEACH_FEINT_PAY : 0)) * inc(s);

export type BeachMove = { act: 'plan'; foe: number } | { act: 'aim' | 'feint'; at: number } | { act: 'go'; big: boolean } | { act: 'drop' };
export function moveBeach(s: GameState, m: BeachMove): boolean {
  if (m.act === 'plan') return planBeach(s, m.foe);
  const b = s.beach;
  if (!b || s.player < 0) return false;
  if (m.act === 'drop') { if (b.hit) return false; delete s.beach; return true; }
  if (b.ids) return false; // schon unterwegs
  if (m.act === 'aim') {
    if (!b.spots[m.at] || b.at === m.at) return false;
    b.at = m.at;
    if (b.feint === m.at) b.feint = -1;
    return true;
  }
  if (m.act !== 'go') {
    if (m.at === b.at || m.at === b.feint || (m.at !== -1 && !b.spots[m.at])) return false;
    b.feint = m.at;
    return true;
  }
  return setSail(s, m.big);
}
function setSail(s: GameState, big: boolean): boolean {
  const b = s.beach!, spot = b.spots[b.at], sea = seaBy(s, spot.cell), k = s.countries[s.player], pay = beachPay(s, big), odds = feintOdds(s);
  if (!atWar(s, s.player, b.foe) || sea < 0 || k.treasury < pay) return false;
  const go = beachForce(s, big).filter((a) => orderMove(s, a, sea));
  if (go.length < BEACH_MIN) return false;
  for (const a of go) { delete a.auto; delete a.focus; delete a.led; }
  k.treasury -= pay;
  const days = Math.max(...go.map((a) => a.path.length + 1)) / SPEED_SEA;
  b.ids = go.map((a) => a.id);
  b.until = s.day + Math.ceil(days) + LATE;
  if (b.feint >= 0) {
    let h = Math.imul(s.day * 131 + spot.cell, 0x9e3779b1) ^ Math.imul(b.foe + 41, 0x85ebca77);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 13;
    b.fooled = (h >>> 0) / 4294967296 < odds;
    // Der Gegner wirft seine Reserven an den Strand, den er für den richtigen hält
    const to = b.spots[b.fooled ? b.feint : b.at].cell;
    for (const a of s.armies) {
      if (a.owner !== b.foe || isFleet(a) || a.battle || a.retreating || b.spots.every((x) => cellDistance(a.cell, x.cell, s.W) > FEINT_RANGE)) continue;
      if (orderMove(s, a, to, 6000)) a.wait = s.day + Math.ceil(days) + FEINT_HOLD;
    }
  }
  s.events.push({ type: 'beach', how: b.feint < 0 ? 'sail' : b.fooled ? 'fooled' : 'leak', foe: b.foe, cell: spot.cell });
  return true;
}
const crew = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && s.beach!.ids!.includes(a.id));
// ---------- Fahrt durchs Minenfeld: Unterwegs lotst der Spieler die Boote durch drei Reihen, je eine von drei Rinnen ist frei ----------
export const steerOpen = (s: GameState): boolean => s.player >= 0 && !!s.beach?.ids && !s.beach.hit && (s.beach.steer?.length ?? 0) < STEER_STEPS;
/** Die freie Rinne der nächsten Reihe; sie steht mit dem Strand und der Abfahrt fest. */
export function steerFree(s: GameState, step = s.beach?.steer?.length ?? 0): number {
  const b = s.beach!; let h = Math.imul(b.until! * 37 + b.spots[b.at].cell * 5 + step * 1013, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h ^= h >>> 13;
  return (h >>> 0) % 3;
}
export const steerDays = (s: GameState): number => BEACH_SUPPLY + STEER_DAYS * (s.beach?.steer ?? []).reduce((n, x) => n + x, 0);
export function steer(s: GameState, lane: number): boolean {
  if (!steerOpen(s) || (lane !== 0 && lane !== 1 && lane !== 2)) return false;
  const b = s.beach!, ok = lane === steerFree(s);
  if (!ok) { const a = crew(s).sort((x, y) => y.strength - x.strength || x.id - y.id)[0]; if (a) a.strength *= 1 - STEER_LOSS; }
  (b.steer ??= []).push(ok ? 1 : 0);
  return true;
}
/** Gelandete Armeen: keine Schwäche vom Meer aus und Nachschub über den Strand. */
export const landed = (s: GameState, a: Army): boolean => !!s.beach?.hit && a.owner === s.player && !!s.beach.ids?.includes(a.id);

export function beachStep(s: GameState): void {
  const b = s.beach, p = s.player;
  if (!b || p < 0) return;
  if (!s.countries[p].alive || s.exile || !s.countries[b.foe].alive || !atWar(s, p, b.foe)) { delete s.beach; return; }
  if (!b.ids) return;
  const cell = b.spots[b.at].cell;
  if (b.hit) {
    if (s.day < b.hit) return;
    const held = s.owner[cell] === p;
    if (held) bump(s, 'beaches');
    s.events.push({ type: 'beach', how: held ? 'held' : 'lost', foe: b.foe, cell });
    delete s.beach;
    return;
  }
  const all = crew(s), here = all.filter((a) => !a.retreating && cellDistance(a.cell, cell, s.W) < 2.9);
  if (s.owner[cell] !== b.foe && s.owner[cell] !== p) { fail(s, cell); return; }
  if (here.length < all.length && s.day < b.until!) return;
  if (!here.length) { fail(s, cell); return; }
  const foes = s.armies.filter((a) => a.owner !== p && !isFleet(a) && atWar(s, a.owner, p) && cellDistance(a.cell, cell, s.W) <= BEACH_NEAR), held = new Set(foes.map((a) => a.cell));
  if (b.fooled === true) for (const a of foes) { a.morale = Math.max(0, a.morale - BEACH_SURPRISE); delete a.dig; }
  if (b.fooled === false) for (const a of here) a.morale = Math.max(0, a.morale - BEACH_ALARM);
  for (const c of around(s, cell)) if (s.terrain[c] !== 0 && s.owner[c] === b.foe && s.countries[b.foe].capital !== c && !fortAt(s, c) && !held.has(c)) captureCell(s, c, p);
  if (s.owner[cell] === p) for (const a of here) { a.cell = cell; a.next = -1; a.path = []; a.progress = 0; }
  b.ids = here.map((a) => a.id);
  b.hit = s.day + steerDays(s);
  s.events.push({ type: 'beach', how: 'hit', foe: b.foe, cell });
}
function fail(s: GameState, cell: number): void {
  s.events.push({ type: 'beach', how: 'fail', foe: s.beach!.foe, cell });
  delete s.beach;
}
