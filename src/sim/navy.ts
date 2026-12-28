// Flotten: Seeblockaden vor feindlichen Küstenstädten und das Verhalten von KI-Flotten und Spielerflotten mit Autopilot.

import { homePort, orderMove } from './actions';
import { harborCell } from './cities';
import { addRelation, addThreat } from './diplomacy';
import { cellDistance } from './grid';
import { meteorCrew } from './meteor';
import { atWar, enemiesOf, standingOf } from './state';
import { NONE, type Army, type GameState } from './types';

export const BLOCKADE_INTERVAL = 5;
export const BLOCKADE_RANGE = 3;
export const BLOCKADE_MAX = 0.25;
export const BLOCKADE_PER_FLEET = 0.08;

/** Kaperfahrt: Reichweite vor feindlichen Häfen, Schaden beim Feind, Beute je Flotte (höchstens 15 % des eigenen Einkommens, siehe cities.ts). */
export const RAID_RANGE = 8, RAID_HURT = 0.04, RAID_GOLD = 0.05, RAID_REL = -4, RAID_THREAT = 1.5;
/** Geleitschutz: Flotten nahe eigener Häfen halten je 40 % des Schadens ab, zusammen höchstens 80 %. */
export const GUARD_RANGE = 6, GUARD_COVER = 0.4, GUARD_MAX = 0.8;

const full = (a: Army): number => Math.min(1, a.strength / 10000);
function nearHarbor(s: GameState, cell: number, range: number, ok: (o: number) => boolean): Set<number> {
  const hit = new Set<number>();
  for (let i = 0; i < s.cities!.length; i++) {
    const o = s.owner[s.cities![i].cell];
    if (o === NONE || hit.has(o) || !ok(o)) continue;
    const h = harborCell(s, i);
    if (h >= 0 && cellDistance(h, cell, s.W) <= range) hit.add(o);
  }
  return hit;
}
/** Anteil von Blockade und Kaperei, den die eigenen Geleitflotten abhalten. */
export function escort(s: GameState, c: number): number {
  let v = 0;
  for (const a of s.armies) if (a.owner === c && a.kind === 'fleet' && a.job === 'guard' && !a.retreating && nearHarbor(s, a.cell, GUARD_RANGE, (o) => o === c).size) v += GUARD_COVER * full(a);
  return Math.min(GUARD_MAX, v);
}
export function blockadeStep(s: GameState): void {
  const sum = new Map<number, number>(), prey = new Map<number, number>(), raids = new Map<string, [number, number]>();
  const cover = new Map<number, number>();
  const open = (c: number) => { let v = cover.get(c); if (v === undefined) cover.set(c, (v = 1 - escort(s, c))); return v; };
  for (const a of s.armies) {
    if (a.kind !== 'fleet' || a.retreating || a.job === 'guard') continue;
    const raid = a.job === 'raid';
    for (const o of nearHarbor(s, a.cell, raid ? RAID_RANGE : BLOCKADE_RANGE, (x) => atWar(s, a.owner, x))) {
      const v = full(a) * open(o);
      sum.set(o, (sum.get(o) ?? 0) + (raid ? RAID_HURT : BLOCKADE_PER_FLEET) * v);
      if (!raid) continue;
      prey.set(a.owner, (prey.get(a.owner) ?? 0) + RAID_GOLD * v * Math.max(0, s.stats[o].income));
      raids.set(`${a.owner}>${o}`, [a.owner, o]);
    }
  }
  for (const c of s.countries) {
    const v = sum.get(c.id), g = prey.get(c.id);
    if (v) c.blockade = Math.min(BLOCKADE_MAX, v); else delete c.blockade;
    if (g) c.prey = g; else delete c.prey;
  }
  // Aufgebrachte Frachter gehören oft Dritten: Handelspartner des Opfers nehmen das übel
  if (s.day % 30 === 0) for (const [by, on] of raids.values()) {
    addThreat(s, by, RAID_THREAT);
    for (const t of s.trades ?? []) {
      const n = t.a === on ? t.b : t.b === on ? t.a : -1;
      if (n >= 0 && n !== by && s.countries[n].alive) addRelation(s, n, by, RAID_REL);
    }
  }
}
/** Auftrag einer KI-Flotte: Geleit, wenn die eigenen Häfen leiden, jede dritte Flotte kapert, der Rest blockiert. */
function aiJob(s: GameState, a: Army): void {
  if ((s.countries[a.owner].blockade ?? 0) >= 0.1 || (a.job === 'guard' && (s.countries[a.owner].blockade ?? 0) > 0.02)) a.job = 'guard';
  else if (a.id % 3 === 0) a.job = 'raid';
  else delete a.job;
}

/** Untätige Flotten im Krieg: erst feindliche Schiffe in der Nähe stellen, sonst einen feindlichen Hafen blockieren. */
export function fleetStep(s: GameState): void {
  let searches = 4;
  const sail = !!s.cities && s.player >= 0 && standingOf(s) === 'attack' && enemiesOf(s, s.player).length > 0;
  for (const a of s.armies) {
    if (a.kind !== 'fleet' || (a.id + s.day) % 5 !== 0 || a.next >= 0 || a.retreating || a.battle || (a.wait ?? 0) > s.day) continue;
    const own = a.owner === s.player && !a.auto; // ohne Befehl des Spielers: Dann gilt der Dauerbefehl wie bei den Armeen
    if ((own && !(sail && !a.rest && a.stance !== 'hold' && !s.pirate?.hunt?.includes(a.id))) || meteorCrew(s, a.id)) continue;
    if (searches <= 0) return;
    if (a.owner !== s.player) aiJob(s, a);
    const t = a.morale < 0.6 ? -1 : fleetTarget(s, a);
    if (t < 0) {
      if (own && a.morale >= 0.6) continue; // kein Ziel in Reichweite: Sie bleibt, wo der Spieler sie hingestellt hat
      const h = homePort(s, a.owner, a.cell);
      if (h >= 0 && cellDistance(h, a.cell, s.W) > 2) { searches--; if (!orderMove(s, a, h, 30000)) a.wait = s.day + 90; }
      continue;
    }
    if (cellDistance(t, a.cell, s.W) <= 1.5) continue; // blockiert schon
    searches--;
    if (!orderMove(s, a, t, 30000)) a.wait = s.day + 60;
    else if (own) a.led = true;
  }
}
/** Eigener Hafen, vor dem feindliche Schiffe liegen; -1: keiner, dann bleibt die Flotte im Heimathafen. */
function threatened(s: GameState, a: Army): number {
  const foes = s.armies.filter((b) => b.kind === 'fleet' && !b.retreating && atWar(s, a.owner, b.owner));
  let best = -1, bestD = Infinity;
  if (foes.length) for (let i = 0; i < s.cities!.length; i++) {
    if (s.owner[s.cities![i].cell] !== a.owner) continue;
    const h = harborCell(s, i);
    if (h < 0 || !foes.some((b) => cellDistance(b.cell, h, s.W) <= RAID_RANGE)) continue;
    const d = cellDistance(h, a.cell, s.W);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}
function fleetTarget(s: GameState, a: Army): number {
  let best = -1, bestD = 25;
  for (const b of s.armies) {
    if (s.terrain[b.cell] !== 0 || !atWar(s, a.owner, b.owner)) continue; // Gelände zuerst: Fast alle Armeen stehen an Land
    const d = cellDistance(a.cell, b.cell, s.W);
    if (d < bestD && b.strength < a.strength * 1.6) { bestD = d; best = b.cell; }
  }
  if (best >= 0) return best;
  if (a.job === 'guard') return threatened(s, a);
  bestD = 160;
  for (let i = 0; i < s.cities!.length; i++) {
    const o = s.owner[s.cities![i].cell];
    if (o === NONE || !atWar(s, a.owner, o) || (a.focus !== undefined && a.focus !== o)) continue;
    const h = harborCell(s, i);
    if (h < 0) continue;
    const d = cellDistance(a.cell, h, s.W);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}
