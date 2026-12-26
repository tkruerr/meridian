// Der nächste lohnende Zug im Krieg: eine schwach verteidigte Stadt in Reichweite oder eine eigene, die Hilfe braucht.

import { armyPower, cellDistance, citiesOf, enemiesOf, foeRatio, getPathFinder, isFleet, landmass, mods, siegeDays, UNITS, type Army, type GameState } from '../sim';

export const STRIKE_ODDS = 1.6, STRIKE_REACH = 16, NEAR = 3, GUARD_NEAR = 4, MAX_MARCH = 6, STRIKE_FOES = 1.1, HOME = 5;
const TRIES = 4, EXPAND = 5000; // Wegsuche nur für die besten Ziele
export interface Move { cell: number; city: number; foe: number; ids: number[]; mine: number; theirs: number }

/** Armeen, die gerade ohne Schaden einen neuen Befehl bekommen können. Selbstständige und „Halten“ gelten als Befehl des Spielers. */
const ready = (s: GameState, a: Army): boolean => a.owner === s.player && !isFleet(a) && !a.battle && !a.retreating && !a.rest && !a.cut && !a.auto && !a.siege && (a.stance !== 'hold' || !!a.ownStance) && a.morale > 0.5 && (a.led || (a.next < 0 && !a.path.length));
const goal = (a: Army): number => (a.path.length ? a.path[a.path.length - 1] : a.next >= 0 ? a.next : a.cell);

/** Die nächsten Armeen, bis `need` erreicht ist; null, wenn es nicht reicht oder kein Landweg hinführt. */
function gather(s: GameState, pool: readonly Army[], cell: number, need: number): { ids: number[]; pow: number; men: number } | null {
  const list = pool.filter((a) => landmass(s, a.cell) === landmass(s, cell)).map((a) => ({ a, d: cellDistance(a.cell, cell, s.W) })).filter((x) => x.d <= STRIKE_REACH).sort((x, y) => x.d - y.d || x.a.id - y.a.id);
  const ids: number[] = [];
  let pow = 0, men = 0;
  for (const { a } of list) {
    if (ids.length >= MAX_MARCH || (ids.length && pow >= need)) break;
    ids.push(a.id); pow += armyPower(s, a); men += a.strength;
  }
  return ids.length && pow >= need ? { ids, pow, men } : null;
}
const walks = (s: GameState, id: number, cell: number): boolean => {
  const a = s.armies.find((x) => x.id === id)!;
  return !!getPathFinder(s).find(s, a.next >= 0 ? a.next : a.cell, cell, s.player, EXPAND);
};
const men = (s: GameState, cell: number, r: number, who: (o: number) => boolean) => {
  let pow = 0, n = 0;
  for (const a of s.armies) if (who(a.owner) && !isFleet(a) && !a.retreating && cellDistance(a.cell, cell, s.W) <= r) { pow += armyPower(s, a); n += a.strength; }
  return { pow, n };
};

/** Eine feindliche Stadt, die sich mit freien Armeen in der Nähe klar überlegen angreifen lässt. */
export function bestStrike(s: GameState): Move | null {
  const p = s.player, foes = p < 0 || !s.cities || s.exile ? [] : enemiesOf(s, p);
  if (!foes.length || foeRatio(s) > STRIKE_FOES) return null;
  // Steht der Feind im eigenen Land, gehören die Truppen dorthin
  if (s.armies.some((a) => foes.includes(a.owner) && !isFleet(a) && !a.retreating && (s.core[a.cell] === p || cellDistance(a.cell, s.countries[p].capital, s.W) <= HOME))) return null;
  const pool = s.armies.filter((a) => ready(s, a)), marching = new Set(s.armies.filter((a) => a.owner === p && !a.led).map(goal));
  if (!pool.length) return null;
  const list: { v: number; m: Move }[] = [];
  for (const e of foes) for (const i of citiesOf(s, e)) {
    const x = s.cities![i];
    if (marching.has(x.cell)) continue;
    const near = pool.reduce((m, a) => Math.min(m, cellDistance(a.cell, x.cell, s.W)), Infinity);
    if (near > STRIKE_REACH) continue;
    const them = men(s, x.cell, NEAR, (o) => foes.includes(o)), force = gather(s, pool, x.cell, Math.max(1, them.pow * STRIKE_ODDS * (1 + 0.25 * (x.b.fort ?? 0))));
    if (!force) continue;
    const own = s.core[x.cell] === p ? 2 : 1, cap = s.countries[e].capital === x.cell ? 2.5 : 1;
    list.push({ v: (Math.sqrt(Math.max(1, x.pop)) * own * cap) / (4 + near), m: { cell: x.cell, city: i, foe: e, ids: force.ids, mine: force.men, theirs: them.n } });
  }
  list.sort((a, b) => b.v - a.v || a.m.city - b.m.city);
  return list.slice(0, TRIES).find((x) => walks(s, x.m.ids[0], x.m.cell))?.m ?? null;
}

/** Eine eigene Stadt, vor der mehr Feinde stehen als eigene Truppen, und die freien Armeen, die sie retten können. */
export function bestGuard(s: GameState): Move | null {
  const p = s.player, foes = p < 0 || !s.cities || s.exile ? [] : enemiesOf(s, p);
  // Verteidigen die Armeen ohnehin von selbst (standing), wäre ein Befehl nur im Weg
  if (!foes.length || (s.standing ?? 'guard') !== 'near') return null;
  const pool = s.armies.filter((a) => ready(s, a)), list: { v: number; m: Move }[] = [];
  for (const i of citiesOf(s, p)) {
    const x = s.cities![i], them = men(s, x.cell, GUARD_NEAR, (o) => foes.includes(o));
    if (!them.pow) continue;
    // Was schon hier steht oder hierher unterwegs ist, zählt mit
    let pow = 0, n = 0;
    for (const a of s.armies) if (a.owner === p && !isFleet(a) && !a.retreating && (cellDistance(a.cell, x.cell, s.W) <= GUARD_NEAR || goal(a) === x.cell)) { pow += armyPower(s, a); n += a.strength; }
    if (pow >= them.pow) continue;
    const force = gather(s, pool.filter((a) => cellDistance(a.cell, x.cell, s.W) > GUARD_NEAR && goal(a) !== x.cell), x.cell, Math.max(1, them.pow - pow));
    if (!force) continue;
    const foe = s.armies.find((a) => foes.includes(a.owner) && !isFleet(a) && cellDistance(a.cell, x.cell, s.W) <= GUARD_NEAR)!.owner;
    list.push({ v: Math.sqrt(Math.max(1, x.pop)) * (s.countries[p].capital === x.cell ? 3 : 1), m: { cell: x.cell, city: i, foe, ids: force.ids, mine: n, theirs: them.n } });
  }
  list.sort((a, b) => b.v - a.v || a.m.city - b.m.city);
  return list.slice(0, TRIES).find((x) => walks(s, x.m.ids[0], x.m.cell))?.m ?? null;
}

/** Tage, bis die belagerte Hauptstadt fällt, geschätzt am Belagerer, der am weitesten ist. -1: Feinde stehen davor, die Belagerung hat aber noch nicht begonnen. */
export function siegeLeft(s: GameState, c: number): number {
  const cap = s.countries[c].capital, foes = enemiesOf(s, c), need = siegeDays(s, c); let left = -1;
  for (const a of s.armies) {
    if (!a.siege || a.retreating || !foes.includes(a.owner) || cellDistance(a.cell, cap, s.W) >= 2) continue;
    const n = Math.max(1, Math.ceil((need - a.siege) / Math.max(0.1, UNITS[a.kind ?? 'inf'].siege * (1 + mods(s, a.owner).siege))));
    left = left < 0 ? n : Math.min(left, n);
  }
  return left;
}
