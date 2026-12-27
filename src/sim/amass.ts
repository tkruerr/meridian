// Erst aufmarschieren (nur Spieler): Statt sofort den Krieg zu erklären, sammelt sich das Heer an der Grenze. Steht es bereit, fragt Otto,
// ob es losgeht. Der Gegner merkt es, ist verstimmt und rüstet nach, wenn er kann. Ohne Zufallsstrom.

import { canDeclareWar, declareWar, orderMove, recruit } from './actions';
import { landmass } from './ai-war';
import { addRelation } from './diplomacy';
import { cellDistance } from './grid';
import type { AmassAct, Army, GameState } from './types';
import { isFleet } from './units';

export const AMASS_ACTS: readonly AmassAct[] = ['go', 'wait', 'off'];
export const AMASS_LONG = 35, AMASS_OPEN = 20, AMASS_WAIT = 10, AMASS_SEEN = 8, AMASS_REL = -12, AMASS_WAIT_REL = -5, AMASS_OFF_REL = 6, AMASS_KEEP = 4;

const troops = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && !isFleet(a) && !a.battle && !a.retreating && !a.siege);
/** Das eigene Feld, das der feindlichen Hauptstadt über Land am nächsten liegt. */
export function amassCell(s: GameState, foe: number): number {
  const p = s.player, to = s.countries[foe].capital, land = landmass(s, s.countries[p].capital);
  let best = -1, bd = Infinity;
  for (const i of s.landCells) {
    if (s.owner[i] !== p) continue;
    const d = cellDistance(i, to, s.W);
    if (d < bd && landmass(s, i) === land) { bd = d; best = i; }
  }
  return best;
}
/** sea: keine gemeinsame Grenze, men: niemand kann marschieren. */
export function amassBlock(s: GameState, foe: number): '' | 'none' | 'sea' | 'men' {
  if (!s.cities || s.player < 0 || s.exile || s.amass || !canDeclareWar(s, s.player, foe)) return 'none';
  if (!s.stats[s.player].neighbors.includes(foe) || landmass(s, s.countries[foe].capital) !== landmass(s, s.countries[s.player].capital)) return 'sea';
  return troops(s).length ? '' : 'men';
}
export function startAmass(s: GameState, foe: number): boolean {
  if (amassBlock(s, foe)) return false;
  const p = s.player, cell = amassCell(s, foe), all = troops(s), cap = s.countries[p].capital, ids: number[] = [], auto: number[] = [];
  // Ein größeres Heer lässt eine Armee als Wache daheim
  const home = all.length >= AMASS_KEEP ? [...all].sort((a, b) => cellDistance(a.cell, cap, s.W) - cellDistance(b.cell, cap, s.W) || a.id - b.id)[0] : undefined;
  for (const a of all) {
    if (a === home || (a.cell !== cell && !orderMove(s, a, cell))) continue;
    ids.push(a.id);
    if (a.auto) { auto.push(a.id); delete a.auto; delete a.focus; }
    delete a.rest; delete a.led;
  }
  if (!ids.length) return false;
  s.amass = { foe, day: s.day, ids, ...(auto.length ? { auto } : {}) };
  addRelation(s, p, foe, AMASS_REL);
  s.events.push({ type: 'amass', how: 'start', foe, n: ids.length });
  return true;
}
export const amassOpen = (s: GameState): boolean => s.amass?.until !== undefined;
export const amassTroops = (s: GameState): Army[] => s.armies.filter((a) => s.amass?.ids.includes(a.id));
/** Wer vorher selbstständig vorrückte, tut es danach wieder. */
function close(s: GameState): void {
  for (const a of s.armies) if (s.amass?.auto?.includes(a.id)) a.auto = true;
  delete s.amass;
}
export function amassAct(s: GameState, act: AmassAct): boolean {
  const x = s.amass, p = s.player;
  if (!x || !amassOpen(s) || !AMASS_ACTS.includes(act)) return false;
  const { foe } = x, n = amassTroops(s).length;
  if (act === 'go') {
    if (!declareWar(s, p, foe)) return false;
    s.standing = 'attack'; close(s);
  } else if (act === 'wait') {
    delete x.until; x.again = s.day + AMASS_WAIT; addRelation(s, p, foe, AMASS_WAIT_REL);
  } else {
    for (const a of amassTroops(s)) orderMove(s, a, s.countries[p].capital);
    addRelation(s, p, foe, AMASS_OFF_REL); close(s);
  }
  s.events.push({ type: 'amass', how: act, foe, n });
  return true;
}
export function amassStep(s: GameState): void {
  const x = s.amass;
  if (!x) return;
  // Krieg, Bündnis, Waffenruhe oder Untergang: Der Aufmarsch hat sich erledigt
  if (s.player < 0 || s.exile || !canDeclareWar(s, s.player, x.foe) || !amassTroops(s).length) { close(s); return; }
  if (!x.seen && s.day >= x.day + AMASS_SEEN) { x.seen = true; if (recruit(s, x.foe)) s.events.push({ type: 'amass', how: 'saw', foe: x.foe, n: 1 }); }
  if (x.until !== undefined) { if (s.day > x.until) amassAct(s, 'off'); return; }
  if (x.again !== undefined ? s.day < x.again : s.day < x.day + AMASS_LONG && amassTroops(s).some((a) => a.next >= 0 || a.path.length > 0)) return;
  x.until = s.day + AMASS_OPEN;
  s.events.push({ type: 'amass', how: 'ready', foe: x.foe, n: amassTroops(s).length });
}
