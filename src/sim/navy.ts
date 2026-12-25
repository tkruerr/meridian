// Flotten: Seeblockaden vor feindlichen Küstenstädten und das Verhalten von KI-Flotten und Spielerflotten mit Autopilot.

import { homePort, orderMove } from './actions';
import { harborCell } from './cities';
import { cellDistance } from './grid';
import { atWar } from './state';
import { NONE, type Army, type GameState } from './types';

export const BLOCKADE_INTERVAL = 5;
export const BLOCKADE_RANGE = 3;
export const BLOCKADE_MAX = 0.25;
export const BLOCKADE_PER_FLEET = 0.08;

export function blockadeStep(s: GameState): void {
  const sum = new Map<number, number>();
  for (const a of s.armies) {
    if (a.kind !== 'fleet' || a.retreating) continue;
    const hit = new Set<number>();
    for (let i = 0; i < s.cities!.length; i++) {
      const o = s.owner[s.cities![i].cell];
      if (o === NONE || !atWar(s, a.owner, o) || hit.has(o)) continue;
      const h = harborCell(s, i);
      if (h >= 0 && cellDistance(h, a.cell, s.W) <= BLOCKADE_RANGE) hit.add(o);
    }
    for (const o of hit) sum.set(o, (sum.get(o) ?? 0) + BLOCKADE_PER_FLEET * Math.min(1, a.strength / 10000));
  }
  for (const c of s.countries) {
    const v = sum.get(c.id);
    if (v) c.blockade = Math.min(BLOCKADE_MAX, v); else delete c.blockade;
  }
}

/** Untätige Flotten im Krieg: erst feindliche Schiffe in der Nähe stellen, sonst einen feindlichen Hafen blockieren. */
export function fleetStep(s: GameState): void {
  let searches = 4;
  for (const a of s.armies) {
    if (a.kind !== 'fleet' || (a.id + s.day) % 5 !== 0 || a.next >= 0 || a.retreating || a.battle || (a.wait ?? 0) > s.day) continue;
    if (a.owner === s.player && !a.auto) continue;
    if (searches <= 0) return;
    const t = a.morale < 0.6 ? -1 : fleetTarget(s, a);
    if (t < 0) {
      const h = homePort(s, a.owner, a.cell);
      if (h >= 0 && cellDistance(h, a.cell, s.W) > 2) { searches--; if (!orderMove(s, a, h, 30000)) a.wait = s.day + 90; }
      continue;
    }
    if (cellDistance(t, a.cell, s.W) <= 1.5) continue; // blockiert schon
    searches--;
    if (!orderMove(s, a, t, 30000)) a.wait = s.day + 60;
  }
}
function fleetTarget(s: GameState, a: Army): number {
  let best = -1, bestD = 25;
  for (const b of s.armies) {
    if (!atWar(s, a.owner, b.owner) || s.terrain[b.cell] !== 0) continue;
    const d = cellDistance(a.cell, b.cell, s.W);
    if (d < bestD && b.strength < a.strength * 1.6) { bestD = d; best = b.cell; }
  }
  if (best >= 0) return best;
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
