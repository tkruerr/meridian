// Kaserne: Im Frieden kosten ruhende Armeen viel weniger. Dafür brauchen sie zehn Tage, bis sie wieder
// marschieren, kämpfen solange schlechter, und die Nachbarn sehen, dass die Grenze schwach besetzt ist.

import { homePort, recruitCost } from './actions';
import { defensePower, power } from './ai-diplomacy';
import { linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { enemiesOf, hasTruce, updateStats } from './state';
import type { Army, GameState } from './types';

export const REST_UPKEEP = 0.4, WAKE_DAYS = 10, REST_FIGHT = 0.75, REST_SEEN = 0.6, ROUSE_SHARE = 0.12;
export const ASLEEP = -1;

export const resting = (a: Army): boolean => a.rest === ASLEEP;
/** Kampfkraft in der Kaserne und beim Aufstellen. */
export const restFight = (a: Army): number => (a.rest ? REST_FIGHT : 1);
export function restBlock(s: GameState, a: Army): '' | 'on' | 'war' | 'busy' | 'away' | 'merc' {
  if (a.rest) return 'on';
  if (enemiesOf(s, a.owner).length) return 'war';
  if (a.merc) return 'merc';
  if (a.battle || a.retreating || a.next >= 0) return 'busy';
  if (a.kind === 'fleet') { const h = homePort(s, a.owner, a.cell); return h >= 0 && cellDistance(h, a.cell, s.W) <= 2 ? '' : 'away'; }
  return s.owner[a.cell] === a.owner ? '' : 'away';
}
/** Armeen, die noch nicht einsatzbereit sind. */
export const drowsy = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && !!a.rest);
/** Sofort bereit: Sonderzüge und Überstunden kosten Gold. */
export const rouseCost = (s: GameState): number => drowsy(s).reduce((n, a) => n + ROUSE_SHARE * recruitCost(s, s.player, a.strength, a.kind ?? 'inf'), 0);

export function setRest(s: GameState, who: number, on: boolean, ids?: number[]): boolean {
  let ok = false;
  for (const a of s.armies) {
    if (a.owner !== who || (ids && !ids.includes(a.id))) continue;
    if (on ? restBlock(s, a) !== '' : !resting(a)) continue;
    a.rest = on ? ASLEEP : s.day + WAKE_DAYS;
    ok = true;
  }
  if (ok && who === s.player) updateStats(s); // für die Anzeige sofort, sonst rechnet der nächste Tag damit
  return ok;
}
export function rouse(s: GameState): boolean {
  const list = drowsy(s), v = rouseCost(s), k = s.countries[s.player];
  if (!list.length || k.treasury < v) return false;
  k.treasury -= v;
  for (const a of list) delete a.rest;
  s.events.push({ type: 'rest', how: 'rouse', n: list.length });
  updateStats(s);
  return true;
}
/** Steht ein Gegner sichtbar an der Grenze des Spielers bereit? */
export const massed = (s: GameState): boolean => s.countries.some((x) => x.alive && x.plan?.target === s.player && x.plan.seen !== undefined);
export function restStep(s: GameState): void {
  const p = s.player;
  // Sobald ein Aufmarsch entdeckt wird, tritt das eigene Heer an: Beginnt der Krieg, ist es bereit
  if (p >= 0 && s.cities && s.countries[p].alive && s.countries.some((x) => x.alive && x.plan?.target === p && x.plan.seen !== undefined && s.day - x.plan.seen <= 1)) {
    const n = s.armies.filter((a) => a.owner === p && resting(a)).length;
    if (n && setRest(s, p, false)) s.events.push({ type: 'rest', how: 'warn', n });
  }
  let alarm = 0, ready = 0;
  for (const a of s.armies) {
    if (!a.rest) continue;
    if (a.retreating) { delete a.rest; continue; }
    if (resting(a)) {
      // Marschbefehl oder Krieg: Die Truppe tritt an und zieht los, sobald sie bereit ist
      const war = enemiesOf(s, a.owner).length > 0;
      if (war && a.owner === p) alarm++;
      if (war || a.next >= 0) a.rest = s.day + WAKE_DAYS;
    } else if (s.day >= a.rest) { delete a.rest; if (a.owner === p) ready++; }
  }
  if (alarm) s.events.push({ type: 'rest', how: 'alarm', n: alarm });
  if (ready) s.events.push({ type: 'rest', how: 'ready', n: ready });
  if (alarm || ready) updateStats(s);
}
export const CAMP_SHARE = 0.4, CAMP_AWAKE = 1;
/** Spielstart im Frieden: Schiffe und hintere Verbände ruhen schon, wie bei den Bots. Sonst fräße das Heer manchem Land das ganze Einkommen weg. */
export function campAtStart(s: GameState): void {
  const p = s.player, st = s.stats[p];
  if (!s.cities || p < 0 || enemiesOf(s, p).length) return;
  setRest(s, p, true, s.armies.filter((a) => a.owner === p && a.kind === 'fleet').map((a) => a.id));
  const land = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet').sort((a, b) => cellDistance(a.cell, s.countries[p].capital, s.W) - cellDistance(b.cell, s.countries[p].capital, s.W) || a.id - b.id);
  for (const a of land.slice(0, Math.max(0, land.length - CAMP_AWAKE))) if (s.stats[p].upkeep > CAMP_SHARE * st.income) setRest(s, p, true, [a.id]);
}
/** Der Nachbar, den unsere schwache Grenze am ehesten reizt: unfreundlich und stärker als das, was man von uns sieht. -1: keiner. */
export function restLure(s: GameState): number {
  const p = s.player;
  if (!s.stats[p].asleep) return -1;
  const mine = defensePower(s, p), foes = s.stats[p].neighbors.filter((n) => s.countries[n]?.alive && !linked(s, p, n) && !hasTruce(s, p, n) && relation(s, p, n) < 25 && power(s, n) > mine);
  return foes.sort((a, b) => power(s, b) - power(s, a) || a - b)[0] ?? -1;
}

const CALM = 0.2, UNEASY = 0.55; // Abstand, weil ein schlafendes Heer schwächer wirkt und die Gefahr dadurch steigt
/** Bots: Droht niemand, geht das Heer in die Kaserne. Wird es unruhig oder ist ein Krieg geplant, tritt es wieder an. */
export function aiRest(s: GameState, id: number, danger: number, alert: boolean): void {
  if (alert || danger > UNEASY) { if (s.stats[id].asleep) setRest(s, id, false); }
  else if (danger < CALM) setRest(s, id, true);
}
