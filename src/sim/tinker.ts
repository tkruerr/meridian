// Professor Knalls Tüfteltisch (nur Spieler): Zwei Dinge zusammenstecken und schauen, was herauskommt. Aus fünf Grunddingen entstehen zwanzig
// Erfindungen, und jede lässt sich wieder weiterverwenden. Ein neuer Versuch kostet eine Idee. Ideen kommen mit der Zeit und mit jeder fertigen
// Forschung. Jede Erfindung bringt sofort etwas, und alle fünf Erfindungen kommt ein Vorteil für immer dazu. Ohne Zufallsstrom.

import type { Fx } from './mods';
import { addStab } from './realm';
import type { GameState } from './types';

export type TinkGain = 'stab' | 'gold' | 'men' | 'brain';
export const TNK_BASE = ['fire', 'water', 'wind', 'gear', 'sheep'] as const;
/** Rezepte: Ergebnis, zwei Zutaten und was es sofort bringt */
export const TNK_RECIPES: readonly { id: string; a: string; b: string; gain: TinkGain }[] = [
  { id: 'steam', a: 'fire', b: 'water', gain: 'gold' }, { id: 'storm', a: 'water', b: 'wind', gain: 'brain' }, { id: 'robot', a: 'gear', b: 'gear', gain: 'brain' },
  { id: 'socks', a: 'fire', b: 'sheep', gain: 'men' }, { id: 'cloud', a: 'wind', b: 'sheep', gain: 'stab' }, { id: 'boat', a: 'water', b: 'gear', gain: 'gold' },
  { id: 'rocket', a: 'fire', b: 'gear', gain: 'brain' }, { id: 'prop', a: 'wind', b: 'gear', gain: 'men' }, { id: 'mower', a: 'sheep', b: 'gear', gain: 'gold' },
  { id: 'train', a: 'steam', b: 'gear', gain: 'gold' }, { id: 'spark', a: 'storm', b: 'gear', gain: 'brain' }, { id: 'tub', a: 'steam', b: 'water', gain: 'stab' },
  { id: 'herder', a: 'robot', b: 'sheep', gain: 'gold' }, { id: 'cook', a: 'robot', b: 'fire', gain: 'men' }, { id: 'astro', a: 'rocket', b: 'sheep', gain: 'stab' },
  { id: 'ship', a: 'prop', b: 'cloud', gain: 'men' }, { id: 'sub', a: 'boat', b: 'water', gain: 'brain' }, { id: 'disco', a: 'spark', b: 'robot', gain: 'stab' },
  { id: 'rain', a: 'cloud', b: 'water', gain: 'gold' }, { id: 'moon', a: 'astro', b: 'disco', gain: 'stab' },
];
export const TNK_FIRST = 30, TNK_IDEAS = 2, TNK_MAX = 5, TNK_EVERY = 20;
export const TNK_STAB = 2, TNK_GOLD = 5, TNK_MEN = 0.06, TNK_BRAIN = 0.12;
export const TNK_TIERS: readonly { from: number; fx: Fx }[] = [{ from: 5, fx: { income: 0.02 } }, { from: 10, fx: { research: 0.06 } }, { from: 15, fx: { build: -0.06 } }, { from: 20, fx: { income: 0.04, stab: 4 } }];

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const tinkerOpen = (s: GameState): boolean => !!s.tinker?.open && here(s);
/** Alles, was auf dem Tisch liegt */
export const tinkerHas = (s: GameState): string[] => [...TNK_BASE, ...(s.tinker?.got ?? [])];
const pair = (a: string, b: string): string => [a, b].sort().join('+');
export const tinkerRecipe = (a: string, b: string) => TNK_RECIPES.find((r) => pair(r.a, r.b) === pair(a, b));
export const tinkerTried = (s: GameState, a: string, b: string): boolean => !!s.tinker?.tried.includes(pair(a, b));
export const tinkerTier = (s: GameState): number => TNK_TIERS.filter((x) => (s.tinker?.got.length ?? 0) >= x.from).length;
export const tinkerFx = (s: GameState): Fx[] => TNK_TIERS.slice(0, tinkerTier(s)).map((x) => x.fx);
/** Rätsel, die jetzt lösbar sind: Beide Zutaten liegen schon auf dem Tisch */
export function tinkerRiddles(s: GameState, n = 3): string[] {
  const has = tinkerHas(s);
  return TNK_RECIPES.filter((r) => !has.includes(r.id) && has.includes(r.a) && has.includes(r.b)).slice(0, n).map((r) => r.id);
}
export function tinker(s: GameState, a: string, b: string): boolean {
  if (!tinkerOpen(s)) return false;
  const x = s.tinker!, has = tinkerHas(s), p = s.player, k = s.countries[p];
  if (x.ideas < 1 || !has.includes(a) || !has.includes(b) || tinkerTried(s, a, b)) return false;
  x.ideas--; x.tried.push(pair(a, b));
  const r = tinkerRecipe(a, b), tier = tinkerTier(s);
  x.last = { a, b, ...(r ? { id: r.id } : {}) };
  if (!r) { s.events.push({ type: 'tinker', how: 'boom' }); return true; }
  x.got.push(r.id);
  if (r.gain === 'brain' && k.research) k.research.left = Math.max(1, k.research.left - k.research.total * TNK_BRAIN);
  else if (r.gain === 'gold' || r.gain === 'brain') k.treasury += Math.max(0.05, s.stats[p].income) * TNK_GOLD;
  else if (r.gain === 'men') k.manpower = Math.max(k.manpower, Math.min(s.stats[p].manpowerCap, k.manpower + s.stats[p].manpowerCap * TNK_MEN));
  else addStab(s, p, TNK_STAB);
  s.events.push({ type: 'tinker', how: 'find', id: r.id });
  if (tinkerTier(s) > tier) s.events.push({ type: 'tinker', how: x.got.length === TNK_RECIPES.length ? 'all' : 'tier' });
  return true;
}
/** Läuft am Ende des Tages, damit die fertige Forschung zählt */
export function tinkerStep(s: GameState): void {
  if (!here(s)) { delete s.tinker; return; }
  if (!s.tinker) { if (s.day < 5) return; s.tinker = { from: Math.max(s.day + 5, TNK_FIRST), ideas: TNK_IDEAS, next: 0, got: [], tried: [] }; }
  const x = s.tinker;
  if (!x.open) {
    if (s.day < x.from) return;
    x.open = true; x.next = s.day + TNK_EVERY;
    s.events.push({ type: 'tinker', how: 'open' });
    return;
  }
  let more = s.events.filter((e) => e.type === 'tech' && e.country === s.player).length;
  if (s.day >= x.next) { more++; x.next = s.day + TNK_EVERY; }
  if (!more || x.ideas >= TNK_MAX || x.got.length === TNK_RECIPES.length) return;
  const was = x.ideas;
  x.ideas = Math.min(TNK_MAX, x.ideas + more);
  if (was < TNK_MAX && x.ideas === TNK_MAX) s.events.push({ type: 'tinker', how: 'full' });
}
