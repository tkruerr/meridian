// Alle Eingriffe in den Spielstand laufen über Befehle (Commands). So bleibt die Simulation
// nachvollziehbar und lässt sich später für Mehrspieler (Befehle verteilen statt Zustand) nutzen.

import {
  ARMY_SIZE,
  MIN_ARMY,
  MIN_RECRUIT,
  RECRUIT_COST_PER_1000,
  TRUCE_DAYS,
  WAR_GOAL,
  WAR_TIRED_DAYS,
} from './balance';
import { cellDistance } from './grid';
import { PathFinder } from './path';
import { atWar, enemiesOf, findWar, rebuildWarMatrix } from './state';
import type { Army, GameState, War } from './types';

export type Command =
  | { t: 'declareWar'; target: number }
  | { t: 'offerPeace'; target: number }
  | { t: 'acceptPeace'; target: number }
  | { t: 'rejectPeace'; target: number }
  | { t: 'recruit' }
  | { t: 'move'; ids: number[]; cell: number }
  | { t: 'merge'; ids: number[] }
  | { t: 'split'; id: number }
  | { t: 'disband'; id: number };

let pathFinder: PathFinder | null = null;
export function getPathFinder(s: GameState): PathFinder {
  if (!pathFinder || pathFinder.size !== s.W * s.H) pathFinder = new PathFinder(s.W * s.H);
  return pathFinder;
}

/** Führt einen Befehl im Namen von Land `who` aus. Gibt false zurück, wenn er nicht zulässig war. */
export function applyCommand(s: GameState, who: number, cmd: Command): boolean {
  switch (cmd.t) {
    case 'declareWar':
      return declareWar(s, who, cmd.target);
    case 'offerPeace':
      return offerPeace(s, who, cmd.target);
    case 'acceptPeace':
      if (!findWar(s, who, cmd.target)) return false;
      makePeace(s, who, cmd.target);
      return true;
    case 'rejectPeace':
      s.events.push({ type: 'peaceRejected', from: who, to: cmd.target });
      return true;
    case 'recruit':
      return recruit(s, who) !== null;
    case 'move':
      return moveArmies(s, who, cmd.ids, cmd.cell);
    case 'merge':
      return mergeArmies(s, who, cmd.ids);
    case 'split':
      return splitArmy(s, who, cmd.id);
    case 'disband':
      return disbandArmy(s, who, cmd.id);
  }
}

export function hasTruce(s: GameState, a: number, b: number): boolean {
  return s.truces.some((t) => ((t.a === a && t.b === b) || (t.a === b && t.b === a)) && t.until > s.day);
}

export function canDeclareWar(s: GameState, a: number, b: number): boolean {
  const ca = s.countries[a], cb = s.countries[b];
  return !!ca && !!cb && a !== b && ca.alive && cb.alive && !atWar(s, a, b) && !hasTruce(s, a, b);
}

export function declareWar(s: GameState, a: number, b: number): boolean {
  if (!canDeclareWar(s, a, b)) return false;
  const war: War = {
    a, b, start: s.day, takenA: 0, takenB: 0,
    cellsA0: s.stats[a].cells, cellsB0: s.stats[b].cells, lastOffer: s.day,
  };
  s.wars.push(war);
  rebuildWarMatrix(s);
  s.events.push({ type: 'war', a, b });
  return true;
}

/** Kriegsbilanz aus Sicht von `side`: >0 gewinnt, <0 verliert. */
export function warScore(s: GameState, war: War, side: number): number {
  const mine = side === war.a ? war.takenA : war.takenB;
  const theirs = side === war.a ? war.takenB : war.takenA;
  const base = Math.max(20, Math.min(war.cellsA0, war.cellsB0));
  const terr = (mine - theirs) / base;
  const enemy = side === war.a ? war.b : war.a;
  const ms = s.stats[side].armyStrength * s.countries[side].tech;
  const es = s.stats[enemy].armyStrength * s.countries[enemy].tech;
  const mil = (ms - es) / Math.max(1, ms + es); // -1 … 1
  return terr + 0.3 * mil;
}

export function aiAcceptsPeace(s: GameState, c: number, enemy: number): boolean {
  const war = findWar(s, c, enemy);
  if (!war) return false;
  const score = warScore(s, war, c);
  const duration = s.day - war.start;
  if (score < 0.05) return true;
  if (duration > 900 && score < 0.4) return true;
  if (duration > 1500) return true;
  return false;
}

/** Gebietsgewinn aus Sicht von `side`, als Anteil an der Startgröße des kleineren Landes. */
export function territoryScore(war: War, side: number): number {
  const mine = side === war.a ? war.takenA : war.takenB;
  const theirs = side === war.a ? war.takenB : war.takenA;
  return (mine - theirs) / Math.max(20, Math.min(war.cellsA0, war.cellsB0));
}

/**
 * Hat die KI genug erreicht, um selbst Frieden anzubieten? Wie Kriegsziele in anderen Strategiespielen:
 * Ein Krieg nimmt ein Stück Land, nicht das ganze Land. Nach langer Dauer reicht auch ein kleiner Gewinn.
 */
export function aiWarGoalReached(s: GameState, c: number, enemy: number): boolean {
  const war = findWar(s, c, enemy);
  if (!war) return false;
  const terr = territoryScore(war, c);
  const duration = s.day - war.start;
  return terr >= WAR_GOAL || (duration > WAR_TIRED_DAYS && terr > 0.05);
}

export function offerPeace(s: GameState, from: number, to: number): boolean {
  const war = findWar(s, from, to);
  if (!war) return false;
  if (to === s.player) {
    s.events.push({ type: 'peaceOffer', from, to });
    war.lastOffer = s.day;
    return true;
  }
  if (aiAcceptsPeace(s, to, from)) {
    makePeace(s, from, to);
    return true;
  }
  s.events.push({ type: 'peaceRejected', from, to });
  return false;
}

export function makePeace(s: GameState, a: number, b: number): void {
  s.wars = s.wars.filter((w) => !((w.a === a && w.b === b) || (w.a === b && w.b === a)));
  s.truces.push({ a, b, until: s.day + TRUCE_DAYS });
  rebuildWarMatrix(s);
  // Armeen, die jetzt in neutralem Gebiet stehen, kehren in die Hauptstadt zurück.
  for (const army of s.armies) {
    if (army.owner !== a && army.owner !== b) continue;
    const other = army.owner === a ? b : a;
    const inside = s.owner[army.cell] === other || (army.next >= 0 && s.owner[army.next] === other);
    const pathCrosses = army.path.some((c) => s.owner[c] === other);
    if (inside) teleportHome(s, army);
    else if (pathCrosses) stopArmy(army);
  }
  s.events.push({ type: 'peace', a, b });
}

export function stopArmy(a: Army): void {
  a.path = [];
  if (a.progress < 0.5) {
    a.next = -1;
    a.progress = 0;
  }
}

export function teleportHome(s: GameState, a: Army): void {
  a.cell = s.countries[a.owner].capital;
  a.next = -1;
  a.path = [];
  a.progress = 0;
  a.retreating = false;
}

export function recruitCost(s: GameState, c: number, size = ARMY_SIZE): number {
  return (size / 1000) * RECRUIT_COST_PER_1000 * s.countries[c].costFactor;
}

export function recruit(s: GameState, c: number): Army | null {
  const country = s.countries[c];
  if (!country || !country.alive) return null;
  const size = Math.min(ARMY_SIZE, Math.floor(country.manpower));
  if (size < MIN_RECRUIT) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'manpower' });
    return null;
  }
  const cost = recruitCost(s, c, size);
  if (country.treasury < cost) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'money' });
    return null;
  }
  country.treasury -= cost;
  country.manpower -= size;
  const army: Army = {
    id: s.nextArmyId++,
    owner: c,
    cell: country.capital,
    next: -1,
    progress: 0,
    path: [],
    strength: size,
    morale: 1,
    battle: false,
    retreating: false,
  };
  s.armies.push(army);
  s.stats[c].armies++;
  s.stats[c].armyStrength += size;
  return army;
}

export function orderMove(s: GameState, army: Army, cell: number, maxExpand?: number): boolean {
  const from = army.next >= 0 ? army.next : army.cell;
  if (cell === army.cell && army.next < 0) {
    army.path = [];
    return true;
  }
  const path = getPathFinder(s).find(s, from, cell, army.owner, maxExpand);
  if (!path) return false;
  army.path = path;
  if (army.next < 0) {
    army.next = army.path.shift() ?? -1;
    army.progress = 0;
  }
  return true;
}

export function moveArmies(s: GameState, who: number, ids: number[], cell: number): boolean {
  let ok = false;
  for (const army of s.armies) {
    if (army.owner !== who || !ids.includes(army.id)) continue;
    if (orderMove(s, army, cell)) {
      ok = true;
      army.retreating = false;
    }
  }
  if (!ok) s.events.push({ type: 'noPath', owner: who });
  return ok;
}

export function mergeArmies(s: GameState, who: number, ids: number[]): boolean {
  const list = s.armies.filter((a) => a.owner === who && ids.includes(a.id));
  if (list.length < 2) return false;
  const host = list[0];
  let merged = false;
  for (const other of list.slice(1)) {
    if (cellDistance(host.cell, other.cell, s.W) > 2.5) continue;
    const total = host.strength + other.strength;
    host.morale = (host.morale * host.strength + other.morale * other.strength) / total;
    host.strength = total;
    s.armies.splice(s.armies.indexOf(other), 1);
    merged = true;
  }
  return merged;
}

export function splitArmy(s: GameState, who: number, id: number): boolean {
  const a = s.armies.find((x) => x.id === id && x.owner === who);
  if (!a || a.strength < 2 * MIN_RECRUIT) return false;
  const half = Math.floor(a.strength / 2);
  a.strength -= half;
  s.armies.push({ ...a, id: s.nextArmyId++, strength: half, path: [], next: -1, progress: 0 });
  return true;
}

export function disbandArmy(s: GameState, who: number, id: number): boolean {
  const idx = s.armies.findIndex((x) => x.id === id && x.owner === who);
  if (idx < 0) return false;
  const a = s.armies[idx];
  s.countries[who].manpower += a.strength * 0.5;
  s.armies.splice(idx, 1);
  return true;
}

export function isArmyAlive(a: Army): boolean {
  return a.strength >= MIN_ARMY;
}

export { enemiesOf };
