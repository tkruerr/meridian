// Die Obstwand (nur Spieler, im Frieden): Vor der Ernteparade stapelt sich das Obst in einem großen Gestell. Tippt man auf Früchte, die sich berühren und gleich sind,
// springen alle zusammen in den Korb, der Rest rutscht nach. Allein liegende Früchte bleiben übrig. Beim zweiten Mal sind es Luftballons unter dem Zeltdach, und
// die steigen nach oben. Der Film meldet nur, wie viele Stücke übrig blieben. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const FRUIT_W = 8, FRUIT_H = 5, FRUIT_ALL = FRUIT_W * FRUIT_H, FRUIT_KINDS = 5, FRUIT_FIRST = 165, FRUIT_GAP = 540, FRUIT_SPREAD = 180, FRUIT_DAYS = 14, FRUIT_STAB = [0, 1, 2, 4] as const, FRUIT_FINE = 3, FRUIT_GOOD = 8;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3d1, 0x9e3779b1) ^ Math.imul(b + 0x5a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Ein Fach im Gestell: id bleibt beim Rutschen gleich, damit das Bild sie verfolgen kann; -1 leer. Zeile 0 liegt dort, wohin alles fällt */
export interface Fruit { id: number; kind: number }
export type FruitWall = readonly (Fruit | null)[];
const near = (i: number): number[] => { const x = i % FRUIT_W, y = Math.floor(i / FRUIT_W); return [x > 0 ? i - 1 : -1, x < FRUIT_W - 1 ? i + 1 : -1, y > 0 ? i - FRUIT_W : -1, y < FRUIT_H - 1 ? i + FRUIT_W : -1].filter((q) => q >= 0); };
/** Am Anfang gleicht jede dritte Frucht einer Nachbarin, damit es Gruppen gibt */
export function fruitStart(seed: number): Fruit[] {
  const out: Fruit[] = []; for (let i = 0; i < FRUIT_ALL; i++) { const v = mix(seed, i), x = i % FRUIT_W, like = v % 100 < 21 ? (i >= FRUIT_W && (v >>> 9) % 2 ? out[i - FRUIT_W] : x ? out[i - 1] : undefined) : undefined; out.push({ id: i, kind: like ? like.kind : (v >>> 12) % FRUIT_KINDS }); } return out;
}
/** Alle Fächer, die mit diesem zusammenhängen und dieselbe Frucht tragen */
export function fruitGroup(w: FruitWall, i: number): number[] {
  const f = w[i]; if (!f) return []; const seen = new Set([i]), todo = [i]; while (todo.length) for (const q of near(todo.pop()!)) if (!seen.has(q) && w[q]?.kind === f.kind) { seen.add(q); todo.push(q); } return [...seen].sort((a, b) => a - b);
}
/** Gruppe herausnehmen, dann rutscht jede Spalte nach, und leere Spalten schließen sich nach links */
export function fruitTake(w: FruitWall, i: number): (Fruit | null)[] {
  const gone = new Set(fruitGroup(w, i)); if (gone.size < 2) return [...w]; const cols = Array.from({ length: FRUIT_W }, (_, x) => Array.from({ length: FRUIT_H }, (_, y) => y * FRUIT_W + x).filter((q) => w[q] && !gone.has(q)).map((q) => w[q]!)).filter((c) => c.length);
  return Array.from({ length: FRUIT_ALL }, (_, q) => cols[q % FRUIT_W]?.[Math.floor(q / FRUIT_W)] ?? null);
}
export const fruitLeft = (w: FruitWall): number => w.filter(Boolean).length;
/** Je Gruppe ein Fach, das man antippen kann */
export function fruitMoves(w: FruitWall): number[] { const done = new Set<number>(), out: number[] = []; for (let i = 0; i < FRUIT_ALL; i++) { if (!w[i] || done.has(i)) continue; const g = fruitGroup(w, i); g.forEach((q) => done.add(q)); if (g.length > 1) out.push(i); } return out; }
/** Früchte, die nach diesem Zug ganz allein dastünden: Je weniger, desto besser */
const lonely = (w: FruitWall): number => { let n = 0; for (let i = 0; i < FRUIT_ALL; i++) if (w[i] && fruitGroup(w, i).length < 2) n++; return n; };
/** Maras Tipp: die Gruppe, nach der am wenigsten Früchte allein liegen */
export function fruitTip(w: FruitWall): number { let best = -1, v = Infinity; for (const m of fruitMoves(w)) { const q = fruitTake(w, m), x = lonely(q) - 0.05 * (fruitLeft(w) - fruitLeft(q)); if (x < v) { v = x; best = m; } } return best; }
export const fruitScore = (left: number): number => (left <= FRUIT_FINE ? 3 : left <= FRUIT_GOOD ? 2 : 1);
export const fruitOn = (s: GameState): boolean => !!s.orchard && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openOrchard(s: GameState, seed = (s.day * 251 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'orchard'); const kit = (s.orchardKit = s.orchardKit === 0 ? 1 : 0); // Obst und Luftballons wechseln sich ab
  s.orchard = { ...(kit ? { kit } : {}), until: s.day + FRUIT_DAYS, seed }; s.orchardNext = s.day + FRUIT_GAP + jitter(s, 593, FRUIT_SPREAD); s.events.push({ type: 'orchard', how: 'start', kit });
}
/** left: übrige Stücke, null abgesagt */
export function orchardGo(s: GameState, left: number | null): boolean {
  if (!fruitOn(s)) return false; const x = s.orchard!; if (left === null) { delete s.orchard; return true; } if (!Number.isInteger(left) || left < 0 || left > FRUIT_ALL) return false;
  const n = (x.done = fruitScore(left)); delete s.orchard; addStab(s, s.player, FRUIT_STAB[n]); s.events.push({ type: 'orchard', how: 'done', n, kit: x.kit }); return true;
}
export function orchardStep(s: GameState): void {
  const p = s.player;
  if (s.orchard) { if (!fruitOn(s) || s.day > s.orchard.until) delete s.orchard; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.orchardNext ?? FRUIT_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'orchard')) return;
  openOrchard(s);
}
