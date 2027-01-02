// Spieleabend (nur Spieler): Ein Nachbar kommt auf eine Partie „Vier gewinnt“ vorbei. Der Spieler fängt an, der Gast antwortet sofort und
// denkt zwei Halbzüge voraus, nach einer Niederlage beim nächsten Besuch drei. Verlieren kostet nichts, ein guter Verlierer findet sogar schneller Freunde. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const FOUR_W = 7, FOUR_H = 6, FOUR_FIRST = 20, FOUR_GAP = 460, FOUR_SPREAD = 160, FOUR_DAYS = 15, FOUR_THINK = 2;
/** Lohn: 1 verloren, 2 unentschieden, 3 gewonnen */
export const FOUR_STAB = [0, 1, 2, 3] as const, FOUR_REL = [0, 12, 10, 6] as const;
/** Feld aus der Zugfolge: 0 leer, 1 Spieler, 2 Gast; Reihe 0 liegt unten */
export function fourBoard(moves: readonly number[]): number[] {
  const b = new Array<number>(FOUR_W * FOUR_H).fill(0);
  moves.forEach((x, i) => { for (let y = 0; y < FOUR_H; y++) if (!b[y * FOUR_W + x]) { b[y * FOUR_W + x] = 1 + (i % 2); return; } });
  return b;
}
export const fourFree = (b: readonly number[]): number[] => [3, 2, 4, 1, 5, 0, 6].filter((x) => !b[(FOUR_H - 1) * FOUR_W + x]).sort((a, c) => a - c);
/** Alle Viererreihen des Feldes */
export const FOUR_LINES: number[][] = (() => { const l: number[][] = []; for (let y = 0; y < FOUR_H; y++) for (let x = 0; x < FOUR_W; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const q = [0, 1, 2, 3].map((i) => [x + dx * i, y + dy * i]); if (q.every(([a, c]) => a >= 0 && a < FOUR_W && c < FOUR_H)) l.push(q.map(([a, c]) => c * FOUR_W + a)); } return l; })();
/** Die gewonnene Reihe oder null */
export const fourWon = (b: readonly number[]): number[] | null => FOUR_LINES.find((l) => b[l[0]] && l.every((c) => b[c] === b[l[0]])) ?? null;
export const fourOver = (moves: readonly number[]): 'won' | 'lost' | 'draw' | '' => { const b = fourBoard(moves), l = fourWon(b); return l ? (b[l[0]] === 1 ? 'won' : 'lost') : moves.length >= FOUR_W * FOUR_H ? 'draw' : ''; };
/** Wie gut steht `me`? Offene Zweier und Dreier zählen */
function rate(b: readonly number[], me: number): number {
  let v = 0;
  for (const l of FOUR_LINES) { let a = 0, o = 0; for (const c of l) if (b[c] === me) a++; else if (b[c]) o++; if (a && !o) v += [0, 1, 4, 14, 1000][a]; else if (o && !a) v -= [0, 1, 4, 14, 1000][o]; }
  return v;
}
function look(b: number[], me: number, deep: number, lo: number, hi: number): number {
  if (fourWon(b)) return -1000 - deep; // der andere hat gerade gewonnen
  const free = fourFree(b); if (!free.length) return 0; if (!deep) return rate(b, me);
  for (const x of free) { let y = 0; while (b[y * FOUR_W + x]) y++; const c = y * FOUR_W + x; b[c] = me; const v = -look(b, 3 - me, deep - 1, -hi, -lo); b[c] = 0; if (v > lo) lo = v; if (lo >= hi) break; }
  return lo;
}
/** Die Antwort des Gastes: der beste Zug nach `deep` Halbzügen, bei fast gleich guten entscheidet der Zufallswert. Drohende Vierer verbaut er auch, wenn es nichts mehr nützt */
export function fourReply(moves: readonly number[], seed: number, deep = FOUR_THINK): number {
  const b = fourBoard(moves), me = 1 + (moves.length % 2); let best = -1, top = -Infinity;
  for (const x of fourFree(b)) { let y = 0; while (b[y * FOUR_W + x]) y++; const c = y * FOUR_W + x; b[c] = me; let v = -look(b, 3 - me, deep - 1, -Infinity, Infinity); b[c] = 3 - me; const stop = !!fourWon(b); b[c] = 0; if (stop) v += 5; if (Math.abs(v) < 900) v += (Math.imul(seed + x * 31 + moves.length * 7, 0x9e3779b1) >>> 28) - Math.abs(x - 3); if (v > top) { top = v; best = x; } }
  return best;
}
export const fourOpen = (s: GameState): boolean => !!s.four && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.four.foe]?.alive && !atWar(s, s.player, s.four.foe);
export function openFour(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'four'); const kit = (s.fourKit = s.fourKit === 0 ? 1 : 0); // Wohnzimmer und Eisdiele wechseln sich ab
  s.four = { ...(kit ? { kit } : {}), until: s.day + FOUR_DAYS, foe, seed, moves: [], ...(s.fourWon ? { deep: FOUR_THINK + 1 } : {}) }; s.fourNext = s.day + FOUR_GAP + jitter(s, 353, FOUR_SPREAD); s.events.push({ type: 'four', how: 'start', foe, kit });
}
/** x: Spalte 0 bis 6, der Gast zieht gleich nach; -1: höflich abgesagt */
export function fourGo(s: GameState, x: number): boolean {
  if (!fourOpen(s)) return false;
  const g = s.four!; if (x === -1) { delete s.four; return true; }
  if (!fourFree(fourBoard(g.moves)).includes(x)) return false;
  g.moves.push(x); if (!fourOver(g.moves)) g.moves.push(fourReply(g.moves, g.seed, g.deep));
  const how = fourOver(g.moves); if (!how) return true;
  const n = how === 'won' ? 3 : how === 'draw' ? 2 : 1; delete s.four; if (n === 3) s.fourWon = true; addStab(s, s.player, FOUR_STAB[n]); addRelation(s, s.player, g.foe, FOUR_REL[n]);
  s.events.push({ type: 'four', how: 'done', foe: g.foe, n, kit: g.kit });
  return true;
}
export function fourStep(s: GameState): void {
  const p = s.player;
  if (s.four) { if (!fourOpen(s) || s.day > s.four.until) delete s.four; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.fourNext ?? FOUR_FIRST) || s.day % 5 !== 2 || !adventure(s, 'four') || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.coup?.night) return;
  const foe = kickFoe(s); if (foe >= 0) openFour(s, foe);
}
