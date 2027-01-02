// Prachtbauten: Eine Stadt, in die ein Land viel gesteckt hat, bekommt ein großes Haus, das dem ganzen Land nützt. Jede Art gibt es je Land
// nur einmal. Fällt die Stadt, gehört der Bau dem Eroberer. So lohnt es sich, wenige Städte groß zu machen. Bots bauen auch. Ohne Zufallsstrom.

import type { Fx } from './mods';
import { NONE, type City, type GameState, type GrandId } from './types';

export const GRANDS: Record<GrandId, Fx> = { opera: { stab: 5 }, bourse: { income: 0.05 }, planet: { research: 0.12 }, fair: { trade: 0.3 }, gate: { dmg: 0.03, def: 0.03 } };
export const GRAND_IDS = Object.keys(GRANDS) as GrandId[];
export const GRAND_LEVELS = 8, GRAND_DAYS = 240, GRAND_COST = 45; // nötige Ausbaustufen in der Stadt, Bauzeit, Preis in Tagen Einkommen
export const GRAND_PER = 10, GRAND_MAX = 3; // je so viele Städte ein Bau mehr, eroberte zählen mit

export const cityLevels = (x: City): number => { let n = 0; for (const k in x.b) n += x.b[k as keyof City['b']] ?? 0; return n; };
export const grandDone = (s: GameState, x: City): boolean => !!x.grand && x.grand.done <= s.day;
export const grandSlots = (s: GameState, c: number): number => Math.min(GRAND_MAX, 1 + Math.floor((s.stats[c].cityCount ?? 0) / GRAND_PER));
export const grandCost = (s: GameState, c: number): number => Math.max(0.5, s.stats[c].income * GRAND_COST);
export function grandCities(s: GameState, c: number): number[] {
  // Läuft für jedes Land über alle Städte: einfache Schleife, flatMap baute je Stadt eine leere Liste
  const out: number[] = [], all = s.cities;
  if (all) for (let i = 0; i < all.length; i++) if (all[i].grand && s.owner[all[i].cell] === c) out.push(i);
  return out;
}

export type GrandBlock = '' | 'war' | 'here' | 'levels' | 'have' | 'full' | 'gold';
export function grandBlock(s: GameState, c: number, i: number, id: GrandId, own = grandCities(s, c)): GrandBlock {
  const x = s.cities?.[i];
  if (!x || s.owner[x.cell] !== c || !GRANDS[id]) return 'war';
  if (x.grand) return 'here';
  if (cityLevels(x) < GRAND_LEVELS) return 'levels';
  if (own.some((k) => s.cities![k].grand!.id === id)) return 'have';
  if (own.length >= grandSlots(s, c)) return 'full';
  return s.countries[c].treasury < grandCost(s, c) ? 'gold' : '';
}
export function buildGrand(s: GameState, c: number, i: number, id: GrandId): boolean {
  if (grandBlock(s, c, i, id) !== '') return false;
  s.countries[c].treasury -= grandCost(s, c);
  s.cities![i].grand = { id, done: s.day + GRAND_DAYS };
  return true;
}
/** Teil von cityStep: meldet fertige Bauten. */
export function grandStep(s: GameState, i: number): void {
  const x = s.cities![i], o = s.owner[x.cell];
  if (x.grand!.done === s.day && o !== NONE) s.events.push({ type: 'grand', country: o, from: -1, city: i, id: x.grand!.id });
}
/** Die Stadt fällt: Ein fertiger Bau geht an den Eroberer, eine Baustelle ist verloren. */
export function grandTaken(s: GameState, i: number, from: number, by: number): void {
  const x = s.cities![i];
  if (!x.grand) return;
  if (!grandDone(s, x)) { delete x.grand; return; }
  s.events.push({ type: 'grand', country: by, from, city: i, id: x.grand.id });
}
/** Für refreshMods: jede Art zählt je Land nur einmal, auch wenn ein zweiter Bau erobert wurde. */
export function eachGrandFx(s: GameState, add: (c: number, fx: Fx) => void): void {
  let seen: Set<string> | undefined;
  for (const x of s.cities ?? []) {
    if (!x.grand || x.grand.done > s.day) continue;
    const o = s.owner[x.cell], key = `${o}:${x.grand.id}`;
    if (o === NONE || seen?.has(key)) continue;
    (seen ??= new Set()).add(key);
    add(o, GRANDS[x.grand.id]);
  }
}
