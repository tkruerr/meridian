// Wer ist da? (nur Spieler): Drei Anrufe im Präsidialamt, manche echt, manche ein Streich. Je Anruf darf man zwei von drei Fragen
// stellen: Blick aus dem Fenster (Hauptstadt), Nachbar, Kontinent. Wer nur so tut, liegt bei zweien falsch, also verrät
// er sich immer. Einmal darf man im Lexikon nachschlagen. Ohne Zufallsstrom.

import { cityAt } from './cities';
import { addRelation } from './diplomacy';
import { adventure, began, jitter } from './pace';
import { quizNext } from './quiz';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState, PrankCall } from './types';

export const PRANK_CALLS = 3, PRANK_ASKS = 2, PRANK_FACTS = 3, PRANK_FIRST = 40, PRANK_GAP = 480, PRANK_SPREAD = 150, PRANK_DAYS = 12, PRANK_POOL = 40, PRANK_REL = 6, PRANK_SNUB = -5, PRANK_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4d1, 0x9e3779b1) ^ Math.imul(b + 0x8a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffle = <T>(l: readonly T[], seed: number): T[] => l.map((v, i) => ({ v, k: mix(seed, i) })).sort((a, b) => a.k - b.k).map((x) => x.v);
/** Stadt, in der ein Land regiert wird, -1 wenn sie keinen Namen auf der Karte hat */
export const seatOf = (s: GameState, c: number): number => cityAt(s, s.countries[c].capital);
/** Drei Anrufe; leer, wenn die Welt nicht genug hergibt. says: Hauptstadt von, Nachbar, Kontinent von (jeweils eine Landesnummer). */
export function prankCalls(s: GameState, seed: number): PrankCall[] {
  const p = s.player, st = s.stats, all = s.countries.filter((c) => c.alive && c.id !== p && !atWar(s, c.id, p) && st[c.id].cells > 0 && seatOf(s, c.id) >= 0).sort((a, b) => st[b.id].income - st[a.id].income || a.id - b.id).slice(0, PRANK_POOL).map((c) => c.id), out: PrankCall[] = [];
  const kinds = shuffle([true, false, mix(seed, 71) % 2 === 0], seed + 5);
  for (const c of shuffle(all, seed)) {
    if (out.length === PRANK_CALLS) break;
    const near = shuffle(quizNext(s, c).filter((n) => n !== p), seed + c); if (!near.length) continue;
    const far = shuffle(all.filter((x) => x !== c && !near.includes(x) && !st[c].neighbors.includes(x) && !st[x].neighbors.includes(c)), seed + c * 3 + 1), other = far.find((x) => s.countries[x].continent !== s.countries[c].continent); if (far.length < 3 || other === undefined) continue;
    const real = kinds[out.length], truth: [number, number, number] = [c, near[0], c], lie: [number, number, number] = [far[0], far.find((x) => x !== far[0] && x !== other)!, other], keep = mix(seed + out.length, c) % 3; // beim Streich stimmt genau eine Angabe
    out.push({ c, real, says: real ? truth : (lie.map((v, i) => (i === keep ? truth[i] : v)) as [number, number, number]), truth, asked: [] });
  }
  return out.length === PRANK_CALLS ? out : [];
}
export const prankScore = (good: number): number => Math.max(1, Math.min(PRANK_CALLS, good));
export const prankOpen = (s: GameState): boolean => !!s.prank && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openPrank(s: GameState, seed = s.day * 79 + (s.relSeed ?? 0)): boolean {
  const calls = prankCalls(s, seed); if (!calls.length) return false;
  began(s, 'prank'); const kit = (s.prankKit = s.prankKit === 0 ? 1 : 0); // Telefon und Maskenball wechseln sich ab
  s.prank = { ...(kit ? { kit } : {}), until: s.day + PRANK_DAYS, calls, round: 0, good: 0 }; s.prankNext = s.day + PRANK_GAP + jitter(s, 479, PRANK_SPREAD); s.events.push({ type: 'prank', how: 'start', kit }); return true;
}
/** Welche Angabe im Lexikon stünde: die zuletzt gemachte */
export const prankBook = (s: GameState): number => (s.prank && !s.prank.book ? s.prank.calls[s.prank.round]?.asked.at(-1) ?? -1 : -1);
export function prankAsk(s: GameState, i: number): boolean {
  if (!prankOpen(s)) return false; const x = s.prank!.calls[s.prank!.round];
  if (!Number.isInteger(i) || i < 0 || i >= PRANK_FACTS || x.asked.length >= PRANK_ASKS || x.asked.includes(i)) return false; x.asked.push(i); return true;
}
export function prankLook(s: GameState): boolean { const i = prankOpen(s) ? prankBook(s) : -1; if (i < 0) return false; s.prank!.book = true; s.prank!.calls[s.prank!.round].checked = i; return true; }
/** Glauben oder auflegen, erst nach beiden Fragen */
export function prankSay(s: GameState, real: boolean): boolean {
  if (!prankOpen(s)) return false;
  const x = s.prank!, call = x.calls[x.round], p = s.player; if (call.asked.length < PRANK_ASKS) return false; if (real === call.real) x.good++;
 if (call.real && s.countries[call.c].alive) addRelation(s, p, call.c, real ? PRANK_REL : PRANK_SNUB);
  if (++x.round < PRANK_CALLS) return true;
  const n = prankScore(x.good), kit = x.kit; delete s.prank; addStab(s, p, PRANK_STAB[n]); s.events.push({ type: 'prank', how: 'done', n, kit }); return true;
}
export function prankNo(s: GameState): boolean { if (!prankOpen(s)) return false; delete s.prank; return true; }
export function prankStep(s: GameState): void {
  const p = s.player;
  if (s.prank) { if (!prankOpen(s) || s.day > s.prank.until) delete s.prank; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.prankNext ?? PRANK_FIRST) || s.day % 5 !== 4 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'prank')) return;
  if (!openPrank(s)) s.prankNext = s.day + 60;
}
