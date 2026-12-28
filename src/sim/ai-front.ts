// Haltung, Ausbruch aus Kesseln und Operationen der KI (Mechanik siehe front.ts, Marschbefehle siehe ai-war.ts).

import type { AiParams } from './ai-params';
import { orderMove } from './actions';
import { armyPower } from './ai-war';
import { cpOf, opArmies, opBlock, startOp } from './front';
import { cellDistance } from './grid';
import { atWar } from './state';
import { isFleet } from './units';
import type { Army, GameState, OpId } from './types';

/** Haltung passend zur Lage jeder Armee aus `list` (nur mit `set`). Gibt die engste laufende Schlacht zurück. */
export function stances(s: GameState, id: number, list: Army[], p: AiParams, set = true): { cell: number; ratio: number } | null {
  const foes = s.armies.filter((a) => !isFleet(a) && !a.retreating && atWar(s, id, a.owner));
  const mine = s.armies.filter((a) => a.owner === id && !isFleet(a) && !a.retreating).map((a) => ({ a, pow: armyPower(s, a) })), theirs = foes.map((a) => ({ a, pow: armyPower(s, a) }));
  const near = (l: typeof mine, c: number, r: number) => { let v = 0; for (const x of l) if (cellDistance(x.a.cell, c, s.W) <= r) v += x.pow; return v; };
  let hot: { cell: number; ratio: number } | null = null; // engste laufende Schlacht
  for (const a of list) {
    if (a.retreating) continue;
    const foe = near(theirs, a.cell, 4), us = foe > 0 ? near(mine, a.cell, 3) : 0;
    if (a.battle && (!hot || Math.abs(Math.log(us / Math.max(1, foe))) < Math.abs(Math.log(hot.ratio)))) hot = { cell: a.cell, ratio: Math.max(0.01, us / Math.max(1, foe)) };
    if (!set) continue;
    if (a.next < 0 && !a.battle) a.stance = 'hold'; // steht: eingraben
    else if (foe === 0 && !a.cut) a.stance = 'mobile'; // freie Bahn: schnell vorrücken
    else if (us > foe * p.assaultAt && a.morale > 0.45 && !a.cut) a.stance = 'assault';
    else if (us < foe * p.holdAt) a.stance = 'hold';
    else delete a.stance;
  }
  return hot;
}

/** Nach den Marschbefehlen: Haltung passend zur Lage jeder Armee, dann höchstens eine Operation. */
export function aiFront(s: GameState, id: number, enemies: number[], p: AiParams): void {
  const own = s.armies.filter((a) => a.owner === id && !isFleet(a));
  if (!enemies.length) { for (const a of own) if (a.stance) delete a.stance; return; }
  frontOps(s, id, own, enemies, p, stances(s, id, own, p));
}
/** Höchstens eine Operation, wenn die Befehlspunkte reichen. */
function frontOps(s: GameState, id: number, own: Army[], enemies: number[], p: AiParams, hot: { cell: number; ratio: number } | null): void {
  const cp = cpOf(s, id);
  if (cp < p.cpKeep) return;
  const ids = (l: Army[]) => l.map((a) => a.id);
  const go = (op: OpId, l: Army[], target = -1): boolean => l.length > 0 && opBlock(s, id, op, ids(l), target) === '' && startOp(s, id, op, ids(l), target);
  const men = (l: Army[]) => l.reduce((v, a) => v + a.strength, 0), all = Math.max(1, men(own));
  if (go('airlift', own.filter((a) => a.cut && (a.sup ?? 1) < 0.7 && a.strength > 6000))) return;
  if (hot) {
    const here = own.filter((a) => a.battle && cellDistance(a.cell, hot!.cell, s.W) <= 3);
    if (here.length && men(here) > 0.25 * all) {
      if (hot.ratio > 0.45 && hot.ratio < 1.3 && here.some((a) => a.morale < 0.5) && go('laststand', here)) return;
      if (go('barrage', here.filter((a) => a.kind === 'art'))) return;
    }
  }
  for (const e of enemies) if (men(opArmies(s, id, 'partisans', [], e)) > 0.35 * all && go2(s, id, e)) return;
  const lurk = cp > p.cpKeep + 5 ? lurkers(s, id, own) : [];
  if (go('ambush', lurk)) { for (const a of lurk) a.wait = Math.max(a.wait ?? 0, s.day + 14); return; } // still sitzen, sonst war es umsonst
  if (go('regroup', worn(own))) return;
  const march = own.filter((a) => a.next >= 0 && !a.battle && a.morale > 0.8 && !a.cut && atWar(s, id, s.owner[a.next]));
  if (cp > p.cpKeep + 15 && men(march) > 0.4 * all) go('blitz', march);
}
/** Der Heeresberater des Spielers führt Operationen wie ein Bot. `quiet`: Seine Befehle spielen keinen Film ab. */
export function deputyOps(s: GameState, id: number, enemies: number[], p: AiParams): void {
  const own = s.armies.filter((a) => a.owner === id && !isFleet(a)), from = s.events.length;
  frontOps(s, id, own, enemies, p, stances(s, id, own, p, false));
  for (const e of s.events.slice(from)) if (e.type === 'op') e.quiet = true;
}
const go2 = (s: GameState, id: number, e: number): boolean => opBlock(s, id, 'partisans', [], e) === '' && startOp(s, id, 'partisans', [], e);
/** Wer steht und einen Feind in der Nähe, aber noch nicht neben sich hat, legt sich auf die Lauer: höchstens zwei Armeen. */
function lurkers(s: GameState, id: number, own: Army[]): Army[] {
  const wait = own.filter((a) => a.next < 0 && !a.battle && !a.retreating && !a.op && a.strength > 6000 && s.owner[a.cell] === id); if (!wait.length) return [];
  const foes = s.armies.filter((b) => !isFleet(b) && !b.retreating && b.next >= 0 && atWar(s, id, b.owner));
  return wait.filter((a) => foes.some((b) => { const d = cellDistance(a.cell, b.cell, s.W); return d > 2 && d <= 6; })).slice(0, 2);
}
function worn(own: Army[]): Army[] { const l = own.filter((a) => !a.battle && !a.retreating && a.morale < 0.55); return l.length >= 2 ? l : []; }

/** Eingeschlossene Armee: zum nächsten versorgten Kameraden oder zur Hauptstadt durchbrechen. */
export function breakout(s: GameState, a: Army): boolean {
  if (!a.cut) return false;
  let best = s.countries[a.owner].capital, bestD = cellDistance(a.cell, best, s.W);
  for (const b of s.armies) {
    if (b.owner !== a.owner || b.cut || isFleet(b)) continue;
    const d = cellDistance(a.cell, b.cell, s.W);
    if (d > 1.5 && d < bestD) { bestD = d; best = b.cell; }
  }
  return best !== a.cell && orderMove(s, a, best, 6000);
}
