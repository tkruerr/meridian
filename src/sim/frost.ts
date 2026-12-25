// Winterkrieg (nur Spieler): Im Winter liegt in hohen Breiten Schnee. Wer dort auf fremdem Boden kämpft, kommt langsamer voran,
// schlägt schwächer zu und verliert Männer an die Kälte. Vor jedem Winter mit Krieg im Norden (oder tiefen Süden) wählt der Spieler,
// wie sein Heer hindurchkommt. Für seine Gegner gilt dieselbe Kälte, nur Länder aus kalten Gegenden sind sie gewohnt.

import { bump } from './counters';
import { cellLat } from './grid';
import { addStab } from './realm';
import { atWar, enemiesOf, isCore } from './state';
import type { Army, FrostPick, GameState } from './types';

export const SNOW_LAT = 44, FROST_DAYS = 90, FROST_WARN = 45, FROST_LATE = 30, FROST_HARDY = 50;
export const FROST_SPEED = 0.6, FROST_HIT = 0.85, FROST_MEN = 0.0025, FROST_MORALE = 0.02, FROST_HARDY_PART = 0.5;
export const GEAR_PAY = 25, CAMP_HIT = 0.75, CAMP_COVER = 0.7, CAMP_SPEED = 0.5, RUSH_HIT = 1.15, RUSH_SPEED = 1.25, RUSH_FROST = 1.5, FROST_TRAP = 20000;
const DAY = 864e5, THRIFT = 5, WON_STAB = 3;

const lat = (s: GameState, cell: number): number => cellLat((cell / s.W) | 0, s.H);
/** Beginn des Winters einer Halbkugel, der gerade läuft oder bald kommt; -1 außerhalb dieser Zeit. */
function winterStart(s: GameState, north: boolean): number {
  const zero = Date.parse(s.startDate + 'T00:00:00Z'), y = new Date(zero + s.day * DAY).getUTCFullYear();
  for (const x of [y - 1, y]) {
    const start = Math.round((Date.UTC(x, north ? 11 : 5, 1) - zero) / DAY);
    if (s.day >= start - FROST_WARN && s.day < start + FROST_DAYS - FROST_LATE) return start;
  }
  return -1;
}
const inBelt = (s: GameState, cell: number, north: boolean): boolean => (north ? lat(s, cell) : -lat(s, cell)) > SNOW_LAT;
/** Wird auf dieser Halbkugel im Schneegürtel gekämpft? Eine Armee steht auf dem Boden des Kriegsgegners oder das Ziel liegt im Schnee nebenan. */
function theatre(s: GameState, north: boolean): boolean {
  const p = s.player, foes = enemiesOf(s, p);
  if (!foes.length) return false;
  return s.armies.some((a) => {
    if (s.terrain[a.cell] === 0 || !inBelt(s, a.cell, north)) return false;
    const o = s.owner[a.cell];
    return a.owner === p ? foes.includes(o) || (o === p && !isCore(s, a.cell, p) && a.battle === true) : o === p && atWar(s, a.owner, p);
  });
}
export const frostOn = (s: GameState): boolean => !!s.frost && s.day >= s.frost.start;
export const frostOpen = (s: GameState): boolean => !!s.frost && !s.frost.pick;
export const gearCost = (s: GameState): number => GEAR_PAY * Math.max(0.05, s.stats[s.player].income);
export const frostBlock = (s: GameState, id: FrostPick): '' | 'gold' | 'late' =>
  id === 'gear' && s.countries[s.player].treasury < gearCost(s) ? 'gold' : id === 'rush' && frostOn(s) ? 'late' : '';
export function pickFrost(s: GameState, id: FrostPick): boolean {
  if (!frostOpen(s) || !['gear', 'camp', 'rush', 'none'].includes(id) || frostBlock(s, id)) return false;
  if (id === 'gear') s.countries[s.player].treasury -= gearCost(s);
  s.frost!.pick = id;
  s.events.push({ type: 'frost', how: 'pick', id });
  return true;
}
/** An die Kälte gewöhnt: Die Hauptstadt liegt selbst weit im Norden oder Süden. */
export const hardy = (s: GameState, c: number): boolean => Math.abs(lat(s, s.countries[c].capital)) > FROST_HARDY;
/** Wie stark die Kälte eine Armee trifft: 0 gar nicht, 1 voll, mehr nach einem überstürzten Angriff. */
export function chill(s: GameState, a: Army, cell = a.cell): number {
  const f = s.frost;
  if (!f || s.day < f.start || cell < 0 || s.terrain[cell] === 0 || !inBelt(s, cell, f.north)) return 0;
  const mine = a.owner === s.player;
  if ((!mine && !atWar(s, a.owner, s.player)) || isCore(s, cell, a.owner) || (mine && (f.pick === 'gear' || f.pick === 'camp'))) return 0;
  return (hardy(s, a.owner) ? FROST_HARDY_PART : 1) * (mine && f.pick === 'rush' ? RUSH_FROST : 1);
}
const belt = (s: GameState, a: Army): boolean => a.owner === s.player && s.terrain[a.cell] !== 0 && inBelt(s, a.cell, s.frost!.north);
export function frostSpeed(s: GameState, a: Army): number {
  if (!s.frost) return 1;
  const c = chill(s, a, a.next);
  if (c) return Math.max(0.3, 1 - (1 - FROST_SPEED) * c);
  if (!belt(s, a)) return 1;
  return s.frost.pick === 'rush' && !frostOn(s) ? RUSH_SPEED : s.frost.pick === 'camp' && frostOn(s) ? CAMP_SPEED : 1;
}
export function frostHit(s: GameState, a: Army): number {
  if (!s.frost) return 1;
  const c = chill(s, a);
  if (c) return 1 - (1 - FROST_HIT) * c;
  if (!belt(s, a)) return 1;
  return s.frost.pick === 'rush' && !frostOn(s) ? RUSH_HIT : s.frost.pick === 'camp' && frostOn(s) ? CAMP_HIT : 1;
}
export const frostCover = (s: GameState, a: Army): number => (s.frost?.pick === 'camp' && frostOn(s) && belt(s, a) ? CAMP_COVER : 1);

export function frostStep(s: GameState): void {
  const p = s.player;
  if (!s.cities || p < 0) return;
  const f = s.frost;
  if (!f) {
    if (s.day % THRIFT !== 2 || !s.countries[p].alive || s.exile || !s.wars.length) return;
    for (const north of [true, false]) {
      const start = winterStart(s, north);
      if (start < 0 || (s.frostLast ?? -1) >= start || !theatre(s, north)) continue;
      s.frost = { north, start, own: 0, foe: 0 };
      s.frostLast = start;
      s.events.push({ type: 'frost', how: 'ask' });
      return;
    }
    return;
  }
  const peace = !enemiesOf(s, p).length;
  if (peace || s.day >= f.start + FROST_DAYS || !s.countries[p].alive) {
    if (s.day > f.start && f.own + f.foe >= 1000) {
      const good = f.foe > f.own * 1.5;
      if (good) addStab(s, p, WON_STAB);
      if (f.foe >= FROST_TRAP) bump(s, 'frost');
      s.events.push({ type: 'frost', how: good ? 'won' : 'over', own: f.own, foe: f.foe });
    }
    delete s.frost;
    return;
  }
  if (s.day === f.start) s.events.push({ type: 'frost', how: 'start' });
  if (s.day < f.start) return;
  for (const a of s.armies) {
    const c = chill(s, a);
    if (!c) continue;
    const men = a.strength * FROST_MEN * c;
    a.strength -= men;
    a.morale = Math.max(0, a.morale - FROST_MORALE * c);
    f[a.owner === p ? 'own' : 'foe'] += men;
  }
}
