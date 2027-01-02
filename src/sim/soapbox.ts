// Seifenkistenrennen (nur Spieler, im Frieden): Drei Spuren den Rathausberg hinunter, 18 Reihen mit Strohballen und Sternen, und es wird immer schneller. Je Reihe zählt nur,
// auf welcher Spur die Kiste ist. Es gibt immer einen freien Weg mit höchstens einer Spur Wechsel, und auf ihm liegen alle Sterne. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SOAPBOX_ROWS = 18, SOAPBOX_FIRST = 65, SOAPBOX_GAP = 500, SOAPBOX_SPREAD = 160, SOAPBOX_DAYS = 12, SOAPBOX_STAB = [0, 1, 2, 4] as const;
/** rows: je Reihe drei Spuren, 0 frei, 1 Strohballen, 2 Stern; way: der freie Weg; stars: Sterne insgesamt */
export interface SoapboxHill { rows: number[][]; way: number[]; stars: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2f3, 0x9e3779b1) ^ Math.imul(b + 0x8a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export function soapboxHill(seed: number): SoapboxHill {
  const rows: number[][] = [], way: number[] = []; let at = 1, stars = 0;
  for (let r = 0; r < SOAPBOX_ROWS; r++) {
    const v = mix(seed, r * 7), old = at; at = Math.max(0, Math.min(2, at + (r ? (v % 5 < 2 ? -1 : v % 5 < 4 ? 1 : 0) : 0))); const star = r > 0 && (r === 1 || (v >>> 5) % 5 < 3);
    rows.push([0, 1, 2].map((l) => (l === at ? (star ? 2 : 0) : r && (l === old || (mix(seed, r * 7 + l + 1) % 10) < (r < 6 ? 4 : 7)) ? 1 : 0))); way.push(at); if (star) stars++;
  }
  return { rows, way, stars };
}
/** Sekunden bis zur Reihe: oben gemächlich, unten sausend; gemütlich gewählt, dauert alles länger */
export const soapboxTime = (row: number, slow = false): number => (1.7 - 0.042 * row) * (slow ? 1.5 : 1);
/** Gemütlich reicht es höchstens für zwei Sterne */
export const soapboxScore = (got: number, hits: number, stars: number, slow = false): number => { const n = got - hits; return n >= stars - 2 ? (slow ? 2 : 3) : n >= 0.45 * stars ? 2 : 1; };
export const soapboxOpen = (s: GameState): boolean => !!s.soapbox && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const soapboxBegun = (s: GameState): boolean => !!s.soapbox && s.soapbox.row > 0;
export function openSoapbox(s: GameState, seed = (s.day * 151 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'soapbox'); const kit = (s.soapboxKit = s.soapboxKit === 0 ? 1 : 0); // Rathausberg und Rodelberg wechseln sich ab
  s.soapbox = { ...(kit ? { kit } : {}), until: s.day + SOAPBOX_DAYS, seed, row: 0, lane: 1, got: 0, hits: 0 }; s.soapboxNext = s.day + SOAPBOX_GAP + jitter(s, 513, SOAPBOX_SPREAD); s.events.push({ type: 'soapbox', how: 'start', kit });
}
/** lane: Spur an der nächsten Reihe, null vor dem Start abgesagt; slow gilt nur beim Start */
export function soapboxGo(s: GameState, lane: number | null, slow?: boolean): boolean {
  if (!soapboxOpen(s)) return false; const x = s.soapbox!; if (lane === null) { if (soapboxBegun(s)) return false; delete s.soapbox; return true; } if (lane !== 0 && lane !== 1 && lane !== 2) return false;
  const m = soapboxHill(x.seed), v = m.rows[x.row][lane]; if (!x.row && slow) x.slow = true; x.lane = lane; if (v === 1) x.hits++; if (v === 2) x.got++; if (++x.row < SOAPBOX_ROWS) return true;
  const n = (x.done = soapboxScore(x.got, x.hits, m.stars, x.slow)); delete s.soapbox; addStab(s, s.player, SOAPBOX_STAB[n]); s.events.push({ type: 'soapbox', how: 'done', n, kit: x.kit }); return true;
}
export function soapboxStep(s: GameState): void {
  const p = s.player;
  if (s.soapbox) { if (!soapboxOpen(s) || s.day > s.soapbox.until) delete s.soapbox; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.soapboxNext ?? SOAPBOX_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'soapbox')) return;
  openSoapbox(s);
}
