// Kofferpacken (nur Spieler, im Frieden): In einer Stunde geht das Flugzeug zum Staatsbesuch. Alles muss in den Koffer, gedreht wird nichts. Zwei Koffer, die immer genau
// aufgehen. Der Befehl nennt Teil und Feld; das Feld ist da, wo der goldene Knopf des Teils hinkommt. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SUITCASE_ROUNDS = 2, SUITCASE_FIRST = 60, SUITCASE_GAP = 520, SUITCASE_SPREAD = 160, SUITCASE_DAYS = 12, SUITCASE_STAB = [0, 1, 2, 4] as const, SUITCASE_SIZE = [{ w: 4, h: 3, n: 4 }, { w: 5, h: 4, n: 6 }] as const;
/** parts: je Teil die Felder als [x, y] vom Knopf aus, der Knopf selbst ist [0, 0]; home: Feld des Knopfs in der Lösung */
export interface CaseSet { w: number; h: number; parts: [number, number][][]; home: number[] }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x74f, 0x9e3779b1) ^ Math.imul(b + 0xa1d, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const sides = (i: number, w: number, h: number): number[] => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w < w * h ? i + w : -1].filter((j) => j >= 0);
const memo = new Map<string, CaseSet>();
export function suitcaseSet(seed: number, round: number): CaseSet {
  const key = `${seed}/${round}`, old = memo.get(key); if (old) return old; const { w, h, n } = SUITCASE_SIZE[round];
  for (let go = 0; ; go++) {
    const k = seed * 41 + round * 991 + go * 7901, own = Array<number>(w * h).fill(-1), size = Array<number>(n).fill(1); let c = 0; const pick = (m: number): number => mix(k, ++c) % m;
    for (let i = 0; i < n; i++) { let at = pick(w * h); while (own[at] >= 0) at = (at + 1) % (w * h); own[at] = i; }
    while (own.includes(-1)) { const can = own.flatMap((v, i) => (v < 0 ? sides(i, w, h).filter((j) => own[j] >= 0).map((j) => [i, own[j]] as const) : [])), low = Math.min(...can.map(([, l]) => size[l])), near = can.filter(([, l]) => size[l] <= low + 1), [at, l] = near[pick(near.length)]; own[at] = l; size[l]++; }
    if (size.some((v) => v < 2 || v > 5)) continue; const cells = size.map((_, l) => own.flatMap((v, i) => (v === l ? [i] : []))), home = cells.map((q) => q[0]);
    const parts = cells.map((q) => q.map((i): [number, number] => [(i % w) - (q[0] % w), Math.floor(i / w) - Math.floor(q[0] / w)])); if (parts.filter((p) => new Set(p.map((v) => v[0])).size === 1 || new Set(p.map((v) => v[1])).size === 1).length > n / 2) continue;
    if (memo.size > 40) memo.clear(); const set = { w, h, parts, home }; memo.set(key, set); return set;
  }
}
/** Felder, die ein Teil mit dem Knopf auf at bedeckt, oder null, wenn es über den Rand ragt */
export function suitcaseCells(m: CaseSet, part: number, at: number): number[] | null { const x = at % m.w, y = Math.floor(at / m.w), out: number[] = []; for (const [dx, dy] of m.parts[part]) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= m.w || b >= m.h) return null; out.push(b * m.w + a); } return out; }
/** Welches Teil liegt auf welchem Feld, -1 frei */
export function suitcaseGrid(m: CaseSet, spots: readonly number[]): number[] { const g = Array<number>(m.w * m.h).fill(-1); spots.forEach((at, i) => { if (at >= 0) for (const q of suitcaseCells(m, i, at) ?? []) g[q] = i; }); return g; }
export const suitcaseFits = (m: CaseSet, spots: readonly number[], part: number, at: number): boolean => { const g = suitcaseGrid(m, spots), q = suitcaseCells(m, part, at); return !!q && q.every((i) => g[i] < 0); };
/** Rat: put, wohin das Teil in der Hand gehört; sonst out, der Knopf eines Teils, das wieder heraus muss; null, wenn nichts zu raten ist */
export function suitcaseTip(m: CaseSet, spots: readonly number[], held: number): { put: number } | { out: number } | null {
  // Am Ende ist jedes Fach voll: Also nur Teile versuchen, die das erste leere Fach decken
  const go = (now: readonly number[]): number[] | null => {
    const hole = suitcaseGrid(m, now).indexOf(-1); if (hole < 0) return [...now];
    for (let i = 0; i < now.length; i++) if (now[i] < 0) for (const [dx, dy] of m.parts[i]) { const x = (hole % m.w) - dx, y = Math.floor(hole / m.w) - dy, at = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || !suitcaseFits(m, now, i, at)) continue; const done = go(now.map((v, k) => (k === i ? at : v))); if (done) return done; }
    return null;
  };
  if (spots[held] !== -1) return null; const done = go(spots); if (done) return { put: done[held] };
  const out = spots.find((v, i) => v >= 0 && v !== m.home[i]); return out === undefined ? null : { out };
}
export const suitcaseScore = (outs: number): number => (outs <= 3 ? 3 : outs <= 8 ? 2 : 1);
export const suitcaseOpen = (s: GameState): boolean => !!s.suitcase && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const suitcaseBegun = (s: GameState): boolean => !!s.suitcase && (s.suitcase.round > 0 || s.suitcase.outs > 0 || s.suitcase.spots.some((v) => v >= 0));
export function openSuitcase(s: GameState, seed = (s.day * 139 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'suitcase'); const kit = (s.suitcaseKit = s.suitcaseKit === 0 ? 1 : 0); // Koffer und Katzenkorb wechseln sich ab
  s.suitcase = { ...(kit ? { kit } : {}), until: s.day + SUITCASE_DAYS, seed, round: 0, spots: Array<number>(SUITCASE_SIZE[0].n).fill(-1), outs: 0 }; s.suitcaseNext = s.day + SUITCASE_GAP + jitter(s, 509, SUITCASE_SPREAD); s.events.push({ type: 'suitcase', how: 'start', kit });
}
const finish = (s: GameState, n: number): true => { const { kit } = s.suitcase!; s.suitcase!.done = n; delete s.suitcase; addStab(s, s.player, SUITCASE_STAB[n]); s.events.push({ type: 'suitcase', how: 'done', n, kit }); return true; };
/** part: Teil, null vor dem ersten Teil abgesagt, -1 einfach zugedrückt; at: Feld des Knopfs, -1 nimmt das Teil wieder heraus */
export function suitcaseGo(s: GameState, part: number | null, at: number): boolean {
  if (!suitcaseOpen(s)) return false; const x = s.suitcase!, m = suitcaseSet(x.seed, x.round); if (part === null) { if (suitcaseBegun(s)) return false; delete s.suitcase; return true; } if (part === -1) return finish(s, 1);
  if (!Number.isInteger(part) || part < 0 || part >= m.parts.length || !Number.isInteger(at)) return false; if (at === -1) { if (x.spots[part] < 0) return false; x.spots[part] = -1; x.outs++; return true; }
  if (x.spots[part] >= 0 || at < 0 || at >= m.w * m.h || !suitcaseFits(m, x.spots, part, at)) return false; x.spots[part] = at; if (x.spots.includes(-1)) return true;
  if (++x.round < SUITCASE_ROUNDS) { x.spots = Array<number>(SUITCASE_SIZE[x.round].n).fill(-1); return true; } return finish(s, suitcaseScore(x.outs));
}
export function suitcaseStep(s: GameState): void {
  const p = s.player;
  if (s.suitcase) { if (!suitcaseOpen(s) || s.day > s.suitcase.until) delete s.suitcase; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.suitcaseNext ?? SUITCASE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'suitcase')) return;
  openSuitcase(s);
}
