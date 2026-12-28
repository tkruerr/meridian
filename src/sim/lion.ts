// Löwe Leo (nur Spieler): Er ist aus dem Zoo ausgebüxt und spaziert durch den Stadtpark. Der Spieler stellt je Zug ein Gitter auf, danach geht Leo
// einen Schritt auf dem kürzesten Weg zum Rand. Jeder Park ist zu schaffen. Entwischt er, passiert nichts Schlimmes. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, LionHunt } from './types';

export const LION_W = 9, LION_H = 7, LION_CELLS = LION_W * LION_H, LION_HOME = 31, LION_TREES = 12, LION_KINDS = 3;
export const LION_FIRST = 145, LION_GAP = 560, LION_SPREAD = 190, LION_DAYS = 20, LION_STAB = [0, 1, 2, 3] as const, LION_MOOD = 6, LION_SPARE = [2, 6] as const;
type Park = Pick<LionHunt, 'at' | 'trees' | 'bars'>;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x4c1, 0x9e3779b1) ^ Math.imul(b + 0x9a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Sechs Nachbarn; jede zweite Reihe ist um ein halbes Feld versetzt. */
export const lionNear: readonly (readonly number[])[] = Array.from({ length: LION_CELLS }, (_, i) => {
  const x = i % LION_W, y = Math.floor(i / LION_W), o = y % 2 ? 0 : -1;
  return ([[x - 1, y], [x + 1, y], [x + o, y - 1], [x + o + 1, y - 1], [x + o, y + 1], [x + o + 1, y + 1]] as const).filter(([a, b]) => a >= 0 && a < LION_W && b >= 0 && b < LION_H).map(([a, b]) => b * LION_W + a);
});
export const lionEdge = (i: number): boolean => i < LION_W || i >= LION_CELLS - LION_W || i % LION_W === 0 || i % LION_W === LION_W - 1;
/** Schritte bis zum Rand für jedes Feld, 99: kein Weg. */
export function lionWays(x: Park, extra = -1): number[] {
  const shut = new Set([...x.trees, ...x.bars, extra]), d = Array<number>(LION_CELLS).fill(99), todo: number[] = [];
  for (let i = 0; i < LION_CELLS; i++) if (lionEdge(i) && !shut.has(i)) { d[i] = 0; todo.push(i); }
  for (let k = 0; k < todo.length; k++) for (const j of lionNear[todo[k]]) if (d[j] === 99 && !shut.has(j)) { d[j] = d[todo[k]] + 1; todo.push(j); }
  return d;
}
/** Leos nächster Schritt: kürzester Weg, bei Gleichstand dorthin, wo mehr Wege offen bleiben. -1: gefangen */
export function lionNext(at: number, d: readonly number[]): number {
  if (d[at] === 99) return -1;
  const open = (i: number) => lionNear[i].filter((j) => d[j] < d[i]).length;
  return lionNear[at].filter((i) => d[i] < 99).reduce((a, b) => (a < 0 || d[b] < d[a] || (d[b] === d[a] && open(b) > open(a)) ? b : a), -1);
}
/** Bestes Gitter mit einem Zug Vorausblick; dient als Tipp und prüft, ob ein Park zu schaffen ist. */
export function lionBest(x: Park): number {
  let best = -1, top = -1e9;
  for (let i = 0; i < LION_CELLS; i++) {
    if (i === x.at || x.trees.includes(i) || x.bars.includes(i)) continue;
    const d = lionWays(x, i), to = lionNext(x.at, d); if (to < 0) return i;
    const v = d[to] * 20 - lionNear[to].filter((j) => d[j] < d[to]).length * 7 - lionNear[to].filter((j) => d[j] === d[to]).length * 2 + (lionEdge(i) ? 1 : 0) - (d[to] ? 0 : 500);
    if (v > top) { top = v; best = i; }
  }
  return best;
}
/** Zahl der Gitter, mit denen der Tipp-Spieler Leo einfängt, 0: er entwischt. */
export function lionSolve(trees: readonly number[]): number {
  const x = { at: LION_HOME, trees: [...trees], bars: [] as number[] };
  for (let n = 1; n < 25; n++) { x.bars.push(lionBest(x)); x.at = lionNext(x.at, lionWays(x)); if (x.at < 0) return n; if (lionEdge(x.at)) return 0; }
  return 0;
}
export function lionPark(seed: number): { trees: number[]; par: number } {
  let best = { trees: [2, 10, 13, 16, 20, 24, 37, 41, 46, 51, 58], par: 8 }, top = 99;
  for (let k = 0, hits = 0; k < 40 && hits < 3; k++) {
    const left = Array.from({ length: LION_CELLS }, (_, i) => i).filter((i) => i !== LION_HOME && !lionNear[LION_HOME].includes(i)), trees = Array.from({ length: LION_TREES }, (_, i) => left.splice(Math.floor(frac(seed + k * 977, i) * left.length), 1)[0]).sort((a, b) => a - b), n = lionSolve(trees);
    if (n < 4) continue;
    hits++; if (Math.abs(n - 9) < top) { top = Math.abs(n - 9); best = { trees, par: n }; }
  }
  return best;
}
export const lionOpen = (s: GameState): boolean => !!s.lion && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const lionStars = (x: Pick<LionHunt, 'bars' | 'par' | 'tip'>): number => Math.min(x.tip ? 2 : 3, x.bars.length <= x.par + LION_SPARE[0] ? 3 : x.bars.length <= x.par + LION_SPARE[1] ? 2 : 1);
export function openLion(s: GameState, seed = s.day * 41 + (s.relSeed ?? 0)): void {
  began(s, 'lion');
  const who = (s.lionWho = ((s.lionWho ?? -1) + 1) % LION_KINDS); // Löwe, Pinguin und Elefantin wechseln sich ab
  s.lion = { ...(who ? { who } : {}), until: s.day + LION_DAYS, at: LION_HOME, bars: [], ...lionPark(seed) }; s.lionNext = s.day + LION_GAP + jitter(s, 173, LION_SPREAD);
  s.events.push({ type: 'lion', how: 'start', who });
}
/** at: Feld für das Gitter; -1: dem Zoo überlassen; -2: Tipp, danach gibt es höchstens 2 Stabilität */
export function lionBar(s: GameState, at: number): boolean {
  if (!lionOpen(s)) return false;
  const x = s.lion!;
  if (at === -1) { const n = x.bars.length; delete s.lion; if (n) s.events.push({ type: 'lion', how: 'done', n: 0, who: x.who }); return true; }
  if (at === -2) { if (x.tip) return false; x.tip = true; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= LION_CELLS || at === x.at || x.trees.includes(at) || x.bars.includes(at)) return false;
  x.bars.push(at);
  const to = lionNext(x.at, lionWays(x));
  if (to < 0) finish(s, lionStars(x)); else { x.at = to; if (lionEdge(to)) finish(s, 0); }
  return true;
}
function finish(s: GameState, n: number): void {
  const who = s.lion?.who; delete s.lion; addStab(s, s.player, LION_STAB[n]);
  if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + LION_MOOD);
  s.events.push({ type: 'lion', how: 'done', n, who });
}
export function lionStep(s: GameState): void {
  const p = s.player;
  if (s.lion) { if (!lionOpen(s) || s.day > s.lion.until) delete s.lion; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.lionNext ?? LION_FIRST) || s.day % 5 !== 1 || !adventure(s, 'lion') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat) return;
  openLion(s);
}
