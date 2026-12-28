// Wo ist Oma? (nur Spieler, im Krieg): Am Bahnhof haben drei Kinder ihre Familie verloren. Der Spieler stellt Fragen nach Hut, Brille, Schal,
// Koffer und Blumen, und wer nicht passt, scheidet aus. Fragen, die die Gruppe halbieren, führen sicher ans Ziel. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Leute und Fragen je Kind */
export const SEEK_PLAN = [[4, 2], [8, 3], [8, 3]] as const, SEEK_TRAITS = 5;
export const SEEK_WAR = 10, SEEK_GAP = 420, SEEK_SPREAD = 160, SEEK_DAYS = 12, SEEK_STAB = [1, 1, 2, 4] as const;
/** people: Merkmale je Person als Bits, who: die gesuchte Person */
export interface SeekCrowd { people: number[]; who: number }
export function seekCrowd(seed: number, round: number): SeekCrowd {
  let z = 0; const n = SEEK_PLAN[round][0], bits = SEEK_PLAN[round][1], roll = (k: number): number => { let h = Math.imul(seed + round * 137 + 5, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % k; };
  const mix = (l: number[]): number[] => { for (let i = l.length - 1; i > 0; i--) { const k = roll(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const trait = mix(Array.from({ length: SEEK_TRAITS }, (_, i) => i)), order = mix(Array.from({ length: n }, (_, i) => i)), people = order.map((v) => { let m = 0; for (let b = 0; b < bits; b++) if (v & (1 << b)) m |= 1 << trait[b]; return m; });
  // Die übrigen Merkmale haben nur eine oder zwei Personen: verlockend, aber selten hilfreich
  for (let i = bits; i < SEEK_TRAITS; i++) for (const w of mix(Array.from({ length: n }, (_, k) => k)).slice(0, n > 4 && i === bits ? 2 : 1)) people[w] |= 1 << trait[i];
  return { people, who: roll(n) };
}
export const seekHas = (m: number, trait: number): boolean => !!(m & (1 << trait));
/** Wer nach den Antworten noch in Frage kommt */
export const seekLeft = (q: SeekCrowd, asked: readonly number[]): number[] => q.people.map((_, i) => i).filter((i) => asked.every((a) => seekHas(q.people[i], a) === seekHas(q.people[q.who], a)));
export const seekScore = (ok: number): number => Math.max(1, ok);
export const seekOpen = (s: GameState): boolean => !!s.seek && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Ist noch eine Frage frei, oder wird jetzt gezeigt? */
export const seekAsks = (s: GameState): boolean => s.seek!.asked.length < SEEK_PLAN[s.seek!.round][1];
export function openSeek(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'seek'); const kit = (s.seekKit = s.seekKit === 0 ? 1 : 0); // Bahnhof und Tierheim wechseln sich ab
  s.seek = { ...(kit ? { kit } : {}), until: s.day + SEEK_DAYS, seed, round: 0, ok: 0, asked: [] }; s.seekNext = s.day + SEEK_GAP + jitter(s, 463, SEEK_SPREAD); s.events.push({ type: 'seek', how: 'start', kit });
}
/** Frage nach Merkmal at, danach Person at; -1: die Bahnhofshilfe übernimmt */
export function seekGo(s: GameState, at: number): boolean {
  if (!seekOpen(s)) return false;
  const x = s.seek!; if (at === -1) { delete s.seek; return true; }
  if (!Number.isInteger(at) || at < 0) return false;
  if (seekAsks(s)) { if (at >= SEEK_TRAITS || x.asked.includes(at)) return false; x.asked.push(at); return true; }
  const q = seekCrowd(x.seed, x.round); if (!seekLeft(q, x.asked).includes(at)) return false;
  if (at === q.who) x.ok++;
  x.asked = []; if (++x.round < SEEK_PLAN.length) return true;
  const n = seekScore(x.ok); delete s.seek; addStab(s, s.player, SEEK_STAB[n]); s.events.push({ type: 'seek', how: 'done', n, kit: x.kit }); return true;
}
export function seekStep(s: GameState): void {
  const p = s.player;
  if (s.seek) { if (!seekOpen(s) || s.day > s.seek.until) delete s.seek; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.seekNext ?? 0) || s.day % 5 !== 4 || !enemiesOf(s, p).length || !s.wars.some((w) => (w.a === p || w.b === p) && s.day - w.start >= SEEK_WAR) || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need || s.coup?.night || !adventure(s, 'seek')) return;
  openSeek(s);
}
