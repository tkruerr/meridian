// Stadtrollen: Wenige Städte eines Landes bekommen eine Aufgabe, und wo sie liegen, entscheidet über den Nutzen.
// Ein Bollwerk deckt das Umland, ein Heerlager füllt die Front auf, eine Messestadt lebt von friedlichen Nachbarn,
// eine Gelehrtenstadt von ihren Universitäten, eine Begegnungsstadt gewinnt erobertes Land. Fällt sie, macht der Feind Beute.

import { nearBase } from './base';
import type { Fx } from './mods';
import { NONE as NO_ONE, type Army, type City, type CityRole, type GameState } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

export const ROLES: readonly CityRole[] = ['bulwark', 'depot', 'market', 'campus', 'meeting'];
export const ROLE_RANGE: Record<CityRole, number> = { bulwark: 4, depot: 6, market: 6, campus: 0, meeting: 8 }; // Zellen, je etwa 40 km
export const ROLE_DAYS = 60, ROLE_LOCK = 365, ROLE_COST = 25, ROLE_MAX = 4, ROLE_PER = 4;
export const BULWARK_COVER = 0.15, DEPOT_FACTOR = 2, MARKET_SHARE = 0.015, MARKET_MAX = 4, CAMPUS_LEVEL = 0.06, MEETING_SPEED = 6, MEETING_STAB = 2;
export const ROLE_LOOT = 20, ROLE_LOSS = 4; // Beute in Tagen Einkommen des Verlierers, verlorene Stabilität

export const roleSlots = (s: GameState, c: number): number => Math.min(ROLE_MAX, 1 + Math.floor((s.stats[c].cityCount ?? 0) / ROLE_PER));
export const roleCost = (s: GameState, c: number): number => Math.max(0.5, s.stats[c].income * ROLE_COST);
export function roleCities(s: GameState, c: number): number[] {
  const out: number[] = [];
  (s.cities ?? []).forEach((x, i) => { if (x.role && s.owner[x.cell] === c) out.push(i); });
  return out;
}
export const roleActive = (s: GameState, x: City): boolean => !!x.role && (x.roleAt ?? 0) + ROLE_DAYS <= s.day;

export type RoleBlock = '' | 'war' | 'same' | 'wait' | 'full' | 'gold';
export function roleBlock(s: GameState, c: number, i: number, r: CityRole): RoleBlock {
  const x = s.cities?.[i];
  if (!x || s.owner[x.cell] !== c || !ROLES.includes(r)) return 'war';
  if (x.role === r) return 'same';
  if (x.role && (x.roleAt ?? 0) + ROLE_LOCK > s.day) return 'wait';
  if (!x.role && roleCities(s, c).length >= roleSlots(s, c)) return 'full';
  return s.countries[c].treasury < roleCost(s, c) ? 'gold' : '';
}
export function setRole(s: GameState, c: number, i: number, r: CityRole): boolean {
  if (roleBlock(s, c, i, r) !== '') return false;
  s.countries[c].treasury -= roleCost(s, c);
  const x = s.cities![i];
  x.role = r;
  x.roleAt = s.day;
  if (r === 'market') x.near = scanMarket(s, c, x.cell); else delete x.near;
  return true;
}
/** Rolle aufgeben: jederzeit und kostenlos, das Gold der Gründung ist verloren. */
export function dropRole(s: GameState, c: number, i: number): boolean {
  const x = s.cities?.[i];
  if (!x?.role || s.owner[x.cell] !== c) return false;
  delete x.role; delete x.roleAt; delete x.near;
  return true;
}
/** Eine Stadt mit Rolle fällt: Beute für den Eroberer, Schock für den Verlierer. */
export function roleTaken(s: GameState, i: number, from: number, by: number): void {
  const x = s.cities![i];
  if (!x.role) return;
  const on = roleActive(s, x), role = x.role;
  delete x.role; delete x.roleAt; delete x.near;
  if (!on) return;
  const loot = Math.max(0, s.stats[from].income * ROLE_LOOT), k = s.countries[from];
  s.countries[by].treasury += loot;
  k.stab = Math.max(0, (k.stab ?? 60) - ROLE_LOSS);
  s.events.push({ type: 'roleTaken', city: i, role, from, by, gold: loot });
}

/** Entfernung in Zellen am Äquator: Richtung Pol werden die Zellen schmaler. */
function near(s: GameState, a: number, b: number, r: number): boolean {
  const W = s.W, dy = ((a / W) | 0) - ((b / W) | 0);
  if (dy > r || dy < -r) return false;
  let dx = Math.abs((a % W) - (b % W));
  if (dx > W / 2) dx = W - dx;
  dx *= Math.max(0.2, Math.cos((0.5 - (((b / W) | 0) + 0.5) / s.H) * Math.PI));
  return dx * dx + dy * dy <= r * r;
}

// Aktive Rollen je Land, einmal am Tag zusammengestellt; der Besitz wird beim Nachsehen noch einmal geprüft
const cache = new WeakMap<City[], { day: number; by: Map<number, City[]> }>();
function active(s: GameState, c: number): City[] {
  let m = cache.get(s.cities!);
  if (!m || m.day !== s.day) {
    m = { day: s.day, by: new Map() };
    for (const x of s.cities!) {
      const o = s.owner[x.cell];
      if (o === NONE || !roleActive(s, x)) continue;
      const l = m.by.get(o);
      if (l) l.push(x); else m.by.set(o, [x]);
    }
    cache.set(s.cities!, m);
  }
  return m.by.get(c) ?? [];
}
export function inRole(s: GameState, c: number, cell: number, r: CityRole): boolean {
  if (!s.cities) return false;
  for (const x of active(s, c)) if (x.role === r && s.owner[x.cell] === c && near(s, cell, x.cell, ROLE_RANGE[r])) return true;
  return false;
}
export const bulwarkCover = (s: GameState, a: Army): number => (inRole(s, a.owner, a.cell, 'bulwark') ? 1 - BULWARK_COVER : 1);
export const depotFactor = (s: GameState, a: Army): number => (inRole(s, a.owner, a.cell, 'depot') || nearBase(s, a.owner, a.cell) ? DEPOT_FACTOR : 1);

/** Fremde Länder in Reichweite einer Messestadt; mit einem davon im Krieg bleibt sie leer. */
export function marketReach(s: GameState, c: number, i: number): { lands: number[]; war: boolean } {
  const lands = scanMarket(s, c, s.cities![i].cell);
  return { lands, war: atWarWithAny(s, c, lands) };
}
const atWarWithAny = (s: GameState, c: number, lands: number[]): boolean => lands.some((o) => s.warMatrix[c * s.countries.length + o] === 1);
function scanMarket(s: GameState, c: number, cell: number): number[] {
  const W = s.W, r = ROLE_RANGE.market, x0 = cell % W, y0 = (cell / W) | 0, cos = Math.max(0.2, Math.cos((0.5 - (y0 + 0.5) / s.H) * Math.PI)), wide = Math.ceil(r / cos), lands: number[] = [];
  for (let y = Math.max(0, y0 - r); y <= Math.min(s.H - 1, y0 + r); y++) for (let dx = -wide; dx <= wide; dx++) {
    if (dx * dx * cos * cos + (y - y0) * (y - y0) > r * r) continue;
    const o = s.owner[y * W + ((x0 + dx + W) % W)];
    if (o !== NONE && o !== c && !lands.includes(o)) lands.push(o);
  }
  return lands;
}
/** Länder, die diese Messestadt neu bringt: Jedes Land zählt nur einmal, auch wenn mehrere Messestädte es erreichen. */
export function marketGain(s: GameState, c: number, i: number): number {
  const m = marketReach(s, c, i);
  if (m.war || !m.lands.length) return 0;
  const mine = s.cities![i].role === 'market', taken = new Set<number>();
  for (const x of roleCities(s, c)) if (x !== i && s.cities![x].role === 'market' && (!mine || x < i)) for (const o of marketReach(s, c, x).lands) taken.add(o);
  return Math.min(MARKET_MAX, m.lands.filter((o) => !taken.has(o)).length);
}
/** Was eine Rolle dem ganzen Land bringt oder brächte (Bollwerk und Heerlager wirken nur vor Ort). */
export function roleFx(s: GameState, c: number, i: number, r: CityRole): Fx {
  if (r === 'market') return { income: MARKET_SHARE * marketGain(s, c, i) };
  if (r === 'campus') return { research: CAMPUS_LEVEL * (s.cities![i].b.university ?? 0) };
  return r === 'meeting' ? { stab: MEETING_STAB } : {};
}
const fxCache = new WeakMap<City[], { day: number; list: [number, Fx][] }>();
/** Für refreshMods: alle wirksamen Rollen, einmal am Tag berechnet. */
export function eachRoleFx(s: GameState, add: (c: number, fx: Fx) => void): void {
  let m = fxCache.get(s.cities!);
  if (!m || m.day !== s.day) {
    m = { day: s.day, list: [] };
    const taken = new Map<number, Set<number>>();
    s.cities!.forEach((x, i) => {
      const o = s.owner[x.cell];
      if (!x.role || o === NONE) return;
      const on = roleActive(s, x);
      if (x.role !== 'market') { if (on) m!.list.push([o, roleFx(s, o, i, x.role)]); return; }
      // Wie marketGain, aber in einem Durchgang
      const lands = x.near ?? [], seen = taken.get(o) ?? new Set<number>();
      if (on && !atWarWithAny(s, o, lands)) m!.list.push([o, { income: MARKET_SHARE * Math.min(MARKET_MAX, lands.filter((l) => l !== o && !seen.has(l)).length) }]);
      for (const l of lands) seen.add(l);
      taken.set(o, seen);
    });
    fxCache.set(s.cities!, m);
  }
  for (const [c, fx] of m.list) add(c, fx);
}

export const ROLE_KEEP = 1.6; // so oft muss der Preis in der Kasse liegen
export interface RoleTip { city: number; role: CityRole; cost: number }
/** Welche Stadt soll welche Rolle bekommen? Im Krieg an der Front, im Frieden dort, wo sie am meisten bringt. */
export function bestRole(s: GameState, c: number): RoleTip | null {
  const cost = s.cities ? roleCost(s, c) : 0;
  if (!s.cities || s.countries[c].treasury < ROLE_KEEP * cost || roleCities(s, c).length >= roleSlots(s, c)) return null;
  const war = s.wars.some((w) => w.a === c || w.b === c), has = roleCities(s, c).map((i) => s.cities![i].role);
  let best = 0, city = -1, role: CityRole = 'market';
  s.cities!.forEach((x, i) => {
    if (x.role || s.owner[x.cell] !== c) return;
    const m = marketReach(s, c, i), big = Math.min(1, x.pop / 1e4) * 0.01;
    const foes = m.lands.filter((o) => s.warMatrix[c * s.countries.length + o] || s.relations[c * s.countries.length + o] < -30).length;
    const opts: [CityRole, number][] = [
      ['market', m.war ? 0 : MARKET_SHARE * marketGain(s, c, i)],
      ['campus', has.includes('campus') ? 0 : 0.5 * CAMPUS_LEVEL * (x.b.university ?? 0)],
      ['bulwark', has.includes('bulwark') ? 0 : foes * (war ? 0.08 : 0.035)],
      ['depot', has.includes('depot') || !war ? 0 : foes * 0.05],
      ['meeting', has.includes('meeting') ? 0 : 0.15 * Math.min(0.5, s.stats[c].occupied / Math.max(1, s.stats[c].cells))],
    ];
    for (const [r, v] of opts) if (v >= 0.03 && v + big > best) { best = v + big; city = i; role = r; }
  });
  return city >= 0 ? { city, role, cost } : null;
}
/** Rat für den Spieler: Hier ist noch eine Stadtrolle frei. */
export const roleCounsel = (s: GameState): RoleTip | null => (s.countries[s.player]?.alive && !s.exile ? bestRole(s, s.player) : null);

/** Alle 90 Tage vergibt jedes KI-Land höchstens eine Rolle: im Krieg an der Front, im Frieden dort, wo sie am meisten bringt. */
export function roleStep(s: GameState): void {
  // Nachbarschaft der Messestädte alle zehn Tage neu ansehen; sie steht im Spielstand, damit Laden nichts ändert
  if (s.day % 10 === 0) for (const x of s.cities!) if (x.role === 'market' && s.owner[x.cell] !== NONE) x.near = scanMarket(s, s.owner[x.cell], x.cell);
  for (const k of s.countries) {
    if (!k.alive || k.id === s.player || (s.day + k.id) % 90) continue;
    const x = bestRole(s, k.id);
    if (x) setRole(s, k.id, x.city, x.role);
  }
}
