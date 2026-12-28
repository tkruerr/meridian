// Das letzte Praliné (nur Spieler, im Frieden): Nach den Gesprächen nehmen Spieler und Gast reihum eins bis drei Pralinen. In der letzten
// steckt Chili, wer sie nehmen muss, verliert die Runde. Wer dem Gast eine, fünf oder neun übrig lässt, gewinnt immer. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

/** Pralinen zu Beginn jeder Runde: Der Spieler fängt an und kann jede gewinnen */
export const PRALINE_PLAN = [7, 10, 12] as const, PRALINE_MAX = 3;
export const PRALINE_FIRST = 20, PRALINE_GAP = 430, PRALINE_SPREAD = 160, PRALINE_DAYS = 14;
/** Lohn nach gewonnenen Runden; wer verliert, bringt den Gast zum Lachen */
export const PRALINE_STAB = [1, 1, 2, 3] as const, PRALINE_REL = [10, 8, 7, 7] as const;
/** Was der Gast nimmt. In Runde eins greift er fast blind zu, in Runde zwei rechnet er erst am Schluss, in Runde drei immer. */
export function pralineReply(left: number, seed: number, round: number): number {
  const best = (left - 1) % (PRALINE_MAX + 1); if (best && left <= [4, 8, 99][round]) return best;
  let h = Math.imul(seed + left * 131 + round * 17, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return Math.min(left, 1 + ((h ^ (h >>> 13)) >>> 0) % PRALINE_MAX);
}
/** Ein Zug samt Antwort: übrige Pralinen, was der Gast nahm, und wer das Chili erwischt hat */
export function pralineTurn(left: number, take: number, seed: number, round: number): { left: number; you: number; end: '' | 'won' | 'lost' } {
  const l = left - take; if (l <= 0) return { left: 0, you: 0, end: 'lost' };
  const you = pralineReply(l, seed, round); return { left: l - you, you, end: l - you <= 0 ? 'won' : '' };
}
export const pralineOpen = (s: GameState): boolean => !!s.praline && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.praline.foe]?.alive && !atWar(s, s.player, s.praline.foe);
export function openPraline(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'praline'); const kit = (s.pralineKit = s.pralineKit === 0 ? 1 : 0); // Kamin und Burg wechseln sich ab
  s.praline = { ...(kit ? { kit } : {}), until: s.day + PRALINE_DAYS, foe, seed, round: 0, won: 0, left: PRALINE_PLAN[0] }; s.pralineNext = s.day + PRALINE_GAP + jitter(s, 449, PRALINE_SPREAD); s.events.push({ type: 'praline', how: 'start', foe, kit });
}
/** take: eins bis drei, der Gast greift gleich danach zu; -1: höflich abgelehnt */
export function pralineGo(s: GameState, take: number): boolean {
  if (!pralineOpen(s)) return false;
  const x = s.praline!; if (take === -1) { delete s.praline; return true; }
  if (!Number.isInteger(take) || take < 1 || take > Math.min(PRALINE_MAX, x.left)) return false;
  const q = pralineTurn(x.left, take, x.seed, x.round); x.left = q.left; if (!q.end) return true;
  if (q.end === 'won') x.won++;
  if (++x.round < PRALINE_PLAN.length) { x.left = PRALINE_PLAN[x.round]; return true; }
  const n = x.won; delete s.praline; addStab(s, s.player, PRALINE_STAB[n]); addRelation(s, s.player, x.foe, PRALINE_REL[n]); s.events.push({ type: 'praline', how: 'done', foe: x.foe, n: Math.max(1, n), kit: x.kit }); return true;
}
export function pralineStep(s: GameState): void {
  const p = s.player;
  if (s.praline) { if (!pralineOpen(s) || s.day > s.praline.until) delete s.praline; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.pralineNext ?? PRALINE_FIRST) || s.day % 5 !== 1 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'praline')) return;
  const foe = kickFoe(s); if (foe >= 0) openPraline(s, foe);
}
