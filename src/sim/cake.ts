// Der Tortenkrimi (nur Spieler, im Frieden): Vor dem Staatsbankett hat jemand genascht. Alle Verdächtigen sagen etwas, und nur wer es war, lügt. Drei Fälle mit
// drei, vier und fünf Leuten. Jeder Fall geht genau auf eine Weise auf. Wer falsch tippt, erfährt, warum es nicht passt, und darf noch einmal. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export type CakeMark = 'hat' | 'glass' | 'beard';
export const CAKE_FOLK: readonly { id: string; marks: readonly CakeMark[] }[] = [{ id: 'bruno', marks: ['hat', 'beard'] }, { id: 'rosa', marks: ['hat'] }, { id: 'johann', marks: ['glass', 'beard'] }, { id: 'quirl', marks: ['glass'] }, { id: 'willi', marks: ['hat', 'glass'] }, { id: 'pomp', marks: ['beard'] }];
/** self: ich nicht; is/not: a war es (nicht); or: a oder b; has/hasnt: jemand mit (ohne) Merkmal */
export type CakeSay = { k: 'self' } | { k: 'is' | 'not'; a: number } | { k: 'or'; a: number; b: number } | { k: 'has' | 'hasnt'; m: CakeMark };
export interface CakeCase { folk: number[]; says: CakeSay[]; right: number }
export const CAKE_SIZES = [3, 4, 5] as const, CAKE_FIRST = 60, CAKE_GAP = 540, CAKE_SPREAD = 160, CAKE_DAYS = 12, CAKE_STAB = [0, 1, 2, 4] as const;
const MARKS: readonly CakeMark[] = ['hat', 'glass', 'beard'];
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x71b, 0x9e3779b1) ^ Math.imul(b + 0x4e3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Stimmt, was Platz i sagt, wenn Platz c es war? */
export function cakeTrue(folk: readonly number[], y: CakeSay, i: number, c: number): boolean {
  switch (y.k) { case 'self': return i !== c; case 'is': return y.a === c; case 'not': return y.a !== c; case 'or': return y.a === c || y.b === c; default: return CAKE_FOLK[folk[c]].marks.includes(y.m) === (y.k === 'has'); }
}
/** Wessen Aussage passt nicht dazu, dass Platz c es war? Alle anderen müssen die Wahrheit sagen, c muss lügen. -1: geht auf */
export const cakeClash = (q: Pick<CakeCase, 'folk' | 'says'>, c: number): number => { const other = q.says.findIndex((y, i) => i !== c && !cakeTrue(q.folk, y, i, c)); return other >= 0 ? other : cakeTrue(q.folk, q.says[c], c, c) ? c : -1; };
export function cakeCase(seed: number, r: number): CakeCase {
  const n = CAKE_SIZES[r];
  for (let g = 0; ; g++) {
    const at = seed * 7 + r * 1009 + g * 31, folk = CAKE_FOLK.map((_, i) => i).sort((a, b) => mix(at, a) - mix(at, b)).slice(0, n), right = mix(at, 40) % n;
    const says = folk.map((_, i): CakeSay => {
      const all: CakeSay[] = [{ k: 'self' }]; for (let a = 0; a < n; a++) if (a !== i) { all.push({ k: 'is', a }, { k: 'not', a }); for (let b = a + 1; b < n; b++) if (b !== i) all.push({ k: 'or', a, b }); }
      for (const m of MARKS) { const c = folk.filter((f) => CAKE_FOLK[f].marks.includes(m)).length; if (c && c < n) all.push({ k: 'has', m }, { k: 'hasnt', m }); }
      const fit = all.filter((y) => cakeTrue(folk, y, i, right) === (i !== right) && !(r && i !== right && y.k === 'is')); return fit[mix(at, 50 + i) % fit.length];
    });
    if (says.filter((y) => y.k === 'self').length > (r ? 1 : 2) || new Set(says.map((y) => JSON.stringify(y))).size < n - (r ? 0 : 1)) continue;
    if (folk.filter((_, c) => cakeClash({ folk, says }, c) < 0).length === 1) return { folk, says, right };
  }
}
export const cakeScore = (pts: number): number => (pts >= 5 ? 3 : pts >= 3 ? 2 : 1);
export const cakeOpen = (s: GameState): boolean => !!s.cake && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCake(s: GameState, seed = (s.day * 83 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'cake'); const kit = (s.cakeKit = s.cakeKit === 0 ? 1 : 0); // Festsaal und Museum wechseln sich ab
  s.cake = { ...(kit ? { kit } : {}), until: s.day + CAKE_DAYS, seed, round: 0, pts: 0 }; s.cakeNext = s.day + CAKE_GAP + jitter(s, 489, CAKE_SPREAD); s.events.push({ type: 'cake', how: 'start', kit });
}
/** Platz beschuldigen: beim ersten Mal richtig 2 Punkte, beim zweiten 1. -1 vor dem ersten Tipp abgesagt */
export function cakeGo(s: GameState, pick: number): boolean {
  if (!cakeOpen(s) || !Number.isInteger(pick)) return false;
  const x = s.cake!; if (pick === -1) { if (x.round || x.tried !== undefined) return false; delete s.cake; return true; }
  if (pick < 0 || pick >= CAKE_SIZES[x.round] || pick === x.tried) return false;
  const hit = pick === cakeCase(x.seed, x.round).right; if (!hit && x.tried === undefined) { x.tried = pick; return true; }
  if (hit) x.pts += x.tried === undefined ? 2 : 1; delete x.tried; x.round++;
  if (x.round < CAKE_SIZES.length) return true;
  const n = cakeScore(x.pts); x.done = n; delete s.cake; addStab(s, s.player, CAKE_STAB[n]); s.events.push({ type: 'cake', how: 'done', n, kit: x.kit }); return true;
}
export function cakeStep(s: GameState): void {
  const p = s.player;
  if (s.cake) { if (!cakeOpen(s) || s.day > s.cake.until) delete s.cake; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.cakeNext ?? CAKE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'cake')) return;
  openCake(s);
}
