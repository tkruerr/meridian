// Traditionen (nur Spieler): Armeen merken sich, wo und wie sie siegen. Nach einigen Siegen bekommt eine Armee einen Namen
// nach dem Ort ihres Ruhms und eine Eigenschaft, die zu ihren Taten passt. Höchstens drei solcher Armeen gibt es zugleich;
// geht eine unter, trauert das Land, und der Spieler entscheidet, was aus ihrer Fahne wird.

import { recruitCost } from './actions';
import { bump } from './counters';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { addStab } from './realm';
import { atWar, isCore } from './state';
import type { Army, FallenAct, GameState, LoreId } from './types';
import { isFleet } from './units';

export const LORES: readonly LoreId[] = ['guard', 'storm', 'lion', 'scout', 'breach', 'chase'];
export const LORE_WINS = 6, LORE_GREAT = 18, LORE_MAX = 3, LORE_GAP = 45, LORE_GROW = 1.5, CADRE_XP = 0.12;
/** Grundwirkung je Eigenschaft, siehe die Stellen mit loreBonus. */
export const LORE_FX: Record<LoreId, number> = { guard: 0.18, storm: 0.15, lion: 0.4, scout: 0.15, breach: 0.6, chase: 0.2 };
export const FALLEN_DAYS = 40, FALLEN_STAB = -4, MOURN_STAB = 6, MOURN_WEARY = 0.08, OATH_DAYS = 240, OATH_WINS = 4, OATH_FX: Fx = { dmg: 0.1 }, OATH_KEPT = 8, OATH_BROKEN = -8, RAISE_COST = 2;
export const FALLEN_ACTS: readonly FallenAct[] = ['raise', 'oath', 'mourn'];

/** Wirkung der Tradition t einer Armee (0 ohne sie); große Namen wirken stärker. */
export const loreBonus = (a: Army, t: LoreId): number => (a.lore?.id === t ? LORE_FX[t] * (a.lore.n >= LORE_GREAT ? LORE_GROW : 1) : 0);
/** Schaden durch die Tradition: Stürmer in fremdem Land, Jäger in schwerem Gelände. */
export function loreAttack(s: GameState, a: Army): number {
  if (!a.lore || s.terrain[a.cell] === 0) return 0;
  return a.lore.id === 'storm' ? (s.owner[a.cell] !== a.owner || !isCore(s, a.cell, a.owner) ? loreBonus(a, 'storm') : 0) : a.lore.id === 'scout' && s.relief?.[a.cell] ? loreBonus(a, 'scout') : 0;
}
export const loreCover = (s: GameState, a: Army): number => (a.lore?.id === 'guard' && isCore(s, a.cell, a.owner) ? loreBonus(a, 'guard') : 0);
export const legends = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && a.lore);

/** Nächste Stadt, deren Name noch keine andere Tradition trägt. */
function city(s: GameState, cell: number): number {
  const used = new Set(legends(s).map((a) => a.lore!.city));
  let b = 0, d = Infinity;
  s.cities!.forEach((x, i) => { if (used.has(i)) return; const n = cellDistance(cell, x.cell, s.W); if (n < d) { d = n; b = i; } });
  return b;
}
function credit(s: GameState, a: Army, ids: LoreId[], n = 1): void {
  if (a.lore) { const old = a.lore.n; a.lore.n += n; if (old < LORE_GREAT && a.lore.n >= LORE_GREAT) s.events.push({ type: 'lore', how: 'great', id: a.lore.id, city: a.lore.city }); return; }
  const h = (a.hon ??= { n: 0, d: {}, at: a.cell });
  h.n += n; h.at = a.cell;
  for (const id of ids) h.d[id] = (h.d[id] ?? 0) + n;
}
/** Ein Feind ist geschlagen (`lost` weicht oder ist vernichtet): Die Armeen daneben teilen sich den Ruhm. */
export function noteVictory(s: GameState, lost: Army): void {
  const p = s.player;
  if (!s.cities || p < 0 || isFleet(lost) || lost.owner === p || !atWar(s, p, lost.owner)) return;
  const near = (a: Army, b: Army) => cellDistance(a.cell, b.cell, s.W) < 2;
  const mine = s.armies.filter((a) => a.owner === p && !isFleet(a) && !a.merc && !a.retreating && near(a, lost));
  if (!mine.length) return;
  const o = s.legend?.oath;
  if (o && o.foe === lost.owner && ++o.n >= OATH_WINS) { addStab(s, p, OATH_KEPT); s.events.push({ type: 'lore', how: 'kept', id: o.id, city: o.city }); delete s.legend!.oath; }
  const them = s.armies.reduce((n, b) => n + (b.owner !== p && !isFleet(b) && atWar(s, p, b.owner) && near(b, lost) ? b.strength : 0), 0) + (s.armies.includes(lost) ? 0 : lost.strength);
  const us = mine.reduce((n, a) => n + a.strength, 0);
  for (const a of mine) {
    const ids: LoreId[] = [isCore(s, a.cell, p) ? 'guard' : 'storm'];
    if (them > us * 1.1) ids.push('lion');
    if (s.relief?.[a.cell]) ids.push('scout');
    if (a.kind === 'tank') ids.push('chase');
    credit(s, a, ids);
  }
}
/** Eine Festung oder Hauptstadt ist nach Belagerung gefallen. */
export function noteBreach(s: GameState, a: Army): void { if (s.cities && a.owner === s.player && !a.merc) credit(s, a, ['breach'], 2); }

/** Armee, die sich einen Namen verdient hat. */
export function loreDue(s: GameState): Army | undefined {
  if (!s.cities || s.player < 0 || !s.countries[s.player]?.alive || s.exile || s.day < (s.legend?.next ?? 0)) return undefined;
  const a = s.armies.find((x) => x.owner === s.player && !x.lore && !x.battle && (x.hon?.n ?? 0) >= LORE_WINS);
  return a && legends(s).length < LORE_MAX ? a : undefined;
}
/** Zwei Eigenschaften zur Wahl: die, für die sie am meisten getan hat; seltene Taten zählen mehr. */
export function loreChoices(a: Army): LoreId[] {
  const w: Record<LoreId, number> = { guard: 1, storm: 1, lion: 1.4, scout: 1.3, breach: 1.5, chase: 1.1 }, d = a.hon?.d ?? {};
  const order = [...LORES].sort((x, y) => (d[y] ?? 0) * w[y] - (d[x] ?? 0) * w[x] || LORES.indexOf(x) - LORES.indexOf(y));
  return order.slice(0, 2);
}
export const loreCity = (s: GameState, a: Army): number => a.lore?.city ?? city(s, a.hon?.at ?? a.cell);
export function giveLore(s: GameState, id: number, pick: LoreId | 'cadre'): boolean {
  const a = loreDue(s);
  if (!a || a.id !== id || (pick !== 'cadre' && !loreChoices(a).includes(pick))) return false;
  const at = loreCity(s, a);
  if (pick === 'cadre') for (const x of s.armies) { if (x.owner === s.player && !isFleet(x)) x.xp = Math.min(1, (x.xp ?? 0) + CADRE_XP); }
  else { a.lore = { id: pick, city: at, n: a.hon!.n, since: s.day }; bump(s, 'legends'); }
  delete a.hon; (s.legend ??= {}).next = s.day + LORE_GAP; // nicht jede Woche dieselbe Karte
  s.events.push({ type: 'lore', how: pick === 'cadre' ? 'cadre' : 'named', id: pick === 'cadre' ? 'guard' : pick, city: at });
  return true;
}

/** Eine Armee ist untergegangen; `by` hat sie besiegt. */
export function noteFallen(s: GameState, a: Army, by: number): void {
  if (a.owner !== s.player || !a.lore || !s.cities) return;
  (s.legend ??= {}).lost = { ...a.lore, by, until: s.day + FALLEN_DAYS };
  addStab(s, s.player, FALLEN_STAB);
  s.events.push({ type: 'lore', how: 'lost', id: a.lore.id, city: a.lore.city });
}
export const fallenOpen = (s: GameState): boolean => !!s.legend?.lost && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const raiseCost = (s: GameState): number => recruitCost(s, s.player) * RAISE_COST;
const heir = (s: GameState): Army | undefined => s.armies.filter((a) => a.owner === s.player && !isFleet(a) && !a.merc && !a.lore).sort((x, y) => y.strength - x.strength || x.id - y.id)[0];
export function fallenBlock(s: GameState, act: FallenAct): '' | 'gold' | 'army' | 'peace' {
  if (act === 'oath') { const by = s.legend?.lost?.by ?? -1; return by >= 0 && atWar(s, s.player, by) ? '' : 'peace'; }
  return act === 'raise' ? (!heir(s) ? 'army' : s.countries[s.player].treasury < raiseCost(s) ? 'gold' : '') : '';
}
export function meetFallen(s: GameState, act: FallenAct): boolean {
  if (!fallenOpen(s) || !FALLEN_ACTS.includes(act) || fallenBlock(s, act)) return false;
  const p = s.player, k = s.countries[p], x = s.legend!.lost!;
  if (act === 'raise') { const a = heir(s)!; k.treasury -= raiseCost(s); a.lore = { id: x.id, city: x.city, n: LORE_WINS, since: s.day }; delete a.hon; a.morale = 1; }
  else if (act === 'oath') s.legend!.oath = { foe: x.by, id: x.id, city: x.city, until: s.day + OATH_DAYS, n: 0 };
  else { addStab(s, p, MOURN_STAB); k.weary = Math.max(0, (k.weary ?? 0) - MOURN_WEARY); }
  delete s.legend!.lost;
  s.events.push({ type: 'lore', how: act, id: x.id, city: x.city });
  return true;
}
/** Täglich: Wer nicht entscheidet, trauert still; ein Schwur ohne Siege rächt sich. */
export function legendStep(s: GameState): void {
  const h = s.legend, p = s.player;
  if (!h || p < 0) return;
  if (h.lost && s.day > h.lost.until) delete h.lost;
  const o = h.oath;
  if (o && (s.day > o.until || !atWar(s, p, o.foe))) {
    delete h.oath;
    if (s.countries[o.foe].alive && s.countries[p].alive) { addStab(s, p, OATH_BROKEN); s.events.push({ type: 'lore', how: 'broken', id: o.id, city: o.city }); }
  }
}
export const oathFx = (s: GameState): Fx | undefined => (s.legend?.oath ? OATH_FX : undefined);
