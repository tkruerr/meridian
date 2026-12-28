// Schattentheater (nur Spieler, im Frieden): Hinter dem Tuch steht eine Lampe, und vorn sieht man nur Schatten. Fünf Rätsel: Welches Ding wirft den Schatten, erst
// gerade, dann gekippt, dann um die eigene Achse gedreht? Zuletzt liegen drei Schatten übereinander, und eins von vier Dingen fehlt. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Je vier Dinge mit ähnlichem Umriss */
export const SHADOW_SETS = [['teapot', 'can', 'cup', 'jug'], ['guitar', 'pan', 'racket', 'spoon'], ['pear', 'bulb', 'bell', 'bottle'], ['hat', 'boat', 'crown', 'basket'],
  ['key', 'hammer', 'brush', 'fork'], ['duck', 'whale', 'snail', 'hen'], ['car', 'bus', 'loco', 'skate'], ['cactus', 'glove', 'lights', 'tulip']] as const;
export type ShadowId = (typeof SHADOW_SETS)[number][number];
export type ShadowKind = 'still' | 'tilt' | 'spin' | 'pile';
export const SHADOW_KINDS: readonly ShadowKind[] = ['still', 'tilt', 'spin', 'pile', 'pile'], SHADOW_FIRST = 60, SHADOW_GAP = 540, SHADOW_SPREAD = 160, SHADOW_DAYS = 12, SHADOW_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3c7, 0x9e3779b1) ^ Math.imul(b + 0x6b5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffled = <T>(list: readonly T[], k: number): T[] => list.map((v, i) => [mix(k, i), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
/** Vier Dinge vor dem Tuch; right wirft den Schatten, beim Stapel wirft es als einziges keinen. turn: Neigung in Grad */
export function shadowRound(seed: number, r: number): { kind: ShadowKind; items: ShadowId[]; right: number; turn: number } {
  const kind = SHADOW_KINDS[r], k = seed * 13 + r * 101, sets = shuffled(SHADOW_SETS.map((_, i) => i), seed * 13 + 7), items: ShadowId[] = kind === 'pile' ? shuffled(shuffled(SHADOW_SETS, k + 1).slice(0, 4).map((set, i) => set[mix(k, 20 + i) % 4]), k + 2) : shuffled<ShadowId>(SHADOW_SETS[sets[r]], k + 3);
  return { kind, items, right: mix(k, 40) % 4, turn: kind === 'tilt' ? 80 + (mix(k, 41) % 200) : 0 };
}
export const shadowScore = (hits: number): number => (hits >= 4 ? 3 : hits >= 2 ? 2 : 1);
export const shadowOpen = (s: GameState): boolean => !!s.shadow && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openShadow(s: GameState, seed = (s.day * 97 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'shadow'); const kit = (s.shadowKit = s.shadowKit === 0 ? 1 : 0); // Theater und Zoopraxis wechseln sich ab
  s.shadow = { ...(kit ? { kit } : {}), until: s.day + SHADOW_DAYS, seed, round: 0, hits: 0 }; s.shadowNext = s.day + SHADOW_GAP + jitter(s, 493, SHADOW_SPREAD); s.events.push({ type: 'shadow', how: 'start', kit });
}
/** Ding antippen, 0 bis 3; -1 vor dem ersten Rätsel abgesagt */
export function shadowGo(s: GameState, pick: number): boolean {
  if (!shadowOpen(s) || !Number.isInteger(pick)) return false;
  const x = s.shadow!; if (pick === -1) { if (x.round) return false; delete s.shadow; return true; } if (pick < 0 || pick > 3) return false;
  if (pick === shadowRound(x.seed, x.round).right) x.hits++; x.round++; if (x.round < SHADOW_KINDS.length) return true;
  const n = shadowScore(x.hits); x.done = n; delete s.shadow; addStab(s, s.player, SHADOW_STAB[n]); s.events.push({ type: 'shadow', how: 'done', n, kit: x.kit }); return true;
}
export function shadowStep(s: GameState): void {
  const p = s.player;
  if (s.shadow) { if (!shadowOpen(s) || s.day > s.shadow.until) delete s.shadow; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.shadowNext ?? SHADOW_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'shadow')) return;
  openShadow(s);
}
