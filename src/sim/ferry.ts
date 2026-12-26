// Bitte um Durchfahrt (nur Spieler): Ein Land im Krieg will mit seinem Heer durch eine Meerenge des Spielers zum Gegner.
// Gold nehmen, umsonst durchwinken oder den Weg versperren: Eine Seite freut sich, die andere merkt es sich. Dazu die
// Gegenrichtung: Wer selbst ausgesperrt ist, kann sich beim Besitzer die Durchfahrt für ein Jahr kaufen.

import { getPathFinder, nearSea } from './actions';
import { addRelation, linked, relation } from './diplomacy';
import { jitter, quiet } from './pace';
import { atWar, findWar } from './state';
import { GATES, hasStraits, isShut, straitLoss, straitOwner } from './strait';
import type { FerryAct, GameState, StraitId } from './types';

export const FERRY_ACTS: readonly FerryAct[] = ['fee', 'wave', 'block'];
export const FERRY_DAYS = 30, FERRY_GAP = 240, FERRY_START = 150, FERRY_BLOCK = 365, FERRY_FEE = 25;
/** Beziehung zum Bittsteller und zu dessen Gegner. */
export const FERRY_REL: Record<FerryAct, [number, number]> = { fee: [4, -10], wave: [18, -15], block: [-20, 18] };
export const PASS_DAYS = 365, PASS_OWN = 10, PASS_HIS = 6, PASS_REL = 5;
const EVERY = 10, SEARCH = 25000, AWAY = 100, TRIES = 4; // so weit fährt niemand, der auch über Land käme
const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);

export const ferryOpen = (s: GameState): boolean => !!s.ferry && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const ferryFee = (s: GameState): number => Math.min(FERRY_FEE * inc(s, s.ferry!.who), 15 * inc(s, s.player), Math.max(0, s.countries[s.ferry!.who].treasury * 0.6));
/** Führt der Weg dieses Angreifers durch eine Meerenge des Spielers? */
function gateOn(s: GameState, who: number, foe: number): StraitId | undefined {
  if (s.stats[who].neighbors.includes(foe)) return undefined;
  const to = [s.countries[foe].capital, ...s.stats[foe].samples].map((c) => nearSea(s, c)).find((c) => c >= 0);
  if (to === undefined) return undefined;
  const way = getPathFinder(s).find(s, s.countries[who].capital, to, who, SEARCH);
  if (!way || way.length > AWAY * 2) return undefined;
  const on = new Set(way);
  return (Object.keys(GATES) as StraitId[]).find((id) => straitOwner(s, id) === s.player && GATES[id]!.some((c) => on.has(c)));
}
export function ferryStep(s: GameState): void {
  const p = s.player;
  if (!hasStraits(s) || p < 0) return;
  const x = s.ferry;
  if (x && (s.day >= x.until || !s.countries[p].alive || !s.countries[x.who].alive || !findWar(s, x.who, x.foe) || straitOwner(s, x.id) !== p || atWar(s, p, x.who) || atWar(s, p, x.foe))) delete s.ferry;
  if (s.ferry || s.day < (s.ferryNext ?? FERRY_START) || s.day % EVERY !== 3 || s.exile || !quiet(s) || !(Object.keys(GATES) as StraitId[]).some((id) => straitOwner(s, id) === p)) return;
  const wars = s.wars.filter((w) => w.a !== p && w.b !== p && s.day - w.start < 200 && ![w.a, w.b].some((c) => linked(s, p, c) || atWar(s, p, c)) && s.stats[w.a].armyStrength > 0);
  if (!wars.length) return;
  let w = wars[0], id: StraitId | undefined;
  for (let k = 0, from = jitter(s, 23, wars.length - 1); k < Math.min(TRIES, wars.length) && !id; k++) { w = wars[(from + k) % wars.length]; id = gateOn(s, w.a, w.b); }
  if (!id) return;
  s.ferry = { id, who: w.a, foe: w.b, until: s.day + FERRY_DAYS };
  s.ferryNext = s.day + FERRY_GAP + jitter(s, 24, 120);
  s.events.push({ type: 'ferry', how: 'start', id, who: w.a, foe: w.b });
}
export function meetFerry(s: GameState, act: FerryAct): boolean {
  if (!ferryOpen(s) || !FERRY_ACTS.includes(act)) return false;
  const { id, who, foe } = s.ferry!, p = s.player;
  if (act === 'fee') { const g = ferryFee(s); s.countries[who].treasury -= g; s.countries[p].treasury += g; }
  if (act === 'block') { ((s.straits!.stop ??= {})[id] ??= {})[who] = s.day + FERRY_BLOCK; (s.straits!.shut[id] ??= []).push(who); }
  addRelation(s, p, who, FERRY_REL[act][0]);
  addRelation(s, p, foe, FERRY_REL[act][1]);
  delete s.ferry;
  s.events.push({ type: 'ferry', how: act, id, who, foe });
  return true;
}

export const passCost = (s: GameState, id: StraitId): number => { const o = straitOwner(s, id); return PASS_OWN * inc(s, s.player) + PASS_HIS * inc(s, o) * (relation(s, o, s.player) < -75 ? 2 : 1); };
export function passBlock(s: GameState, id: StraitId): '' | 'none' | 'war' | 'gold' {
  const p = s.player, o = hasStraits(s) ? straitOwner(s, id) : -1;
  if (o < 0 || o === p || p < 0 || !isShut(s, id, p)) return 'none';
  if (atWar(s, p, o)) return 'war';
  return s.countries[p].treasury < passCost(s, id) ? 'gold' : '';
}
/** Durchfahrt kaufen: Ein Jahr lang steht die Meerenge offen, auch für Truppen, solange kein Krieg mit dem Besitzer ausbricht. */
export function buyPass(s: GameState, id: StraitId): boolean {
  if (passBlock(s, id)) return false;
  const p = s.player, o = straitOwner(s, id), g = passCost(s, id), x = s.straits!;
  s.countries[p].treasury -= g; s.countries[o].treasury += g;
  (x.pass ??= {})[id] = { by: o, until: s.day + PASS_DAYS };
  x.shut[id] = x.shut[id]!.filter((c) => c !== p);
  if (x.loss?.[p]) x.loss[p] = Math.max(0, x.loss[p] - straitLoss(s, id, p));
  addRelation(s, p, o, PASS_REL);
  s.events.push({ type: 'strait', how: 'open', id, by: o });
  return true;
}
