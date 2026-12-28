// Sockensalat (nur Spieler): Vor dem Länderspiel liegen sechs Paar Socken durcheinander in zwölf Spinden. Der Spieler öffnet je Versuch zwei Türen und
// merkt sich, was dahinter hing. Am Ende finden sich immer alle Paare. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const SOCK_PAIRS = 6, SOCK_DOORS = SOCK_PAIRS * 2, SOCK_MAX = 14, SOCK_FIRST = 115, SOCK_GAP = 500, SOCK_SPREAD = 160, SOCK_DAYS = 12, SOCK_STAB = [0, 1, 2, 3] as const, SOCK_MOOD = 3;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6d1, 0x9e3779b1) ^ Math.imul(b + 0x2f3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Muster hinter jeder Tür, jedes genau zweimal */
export function sockLay(seed: number): number[] {
  const l = Array.from({ length: SOCK_DOORS }, (_, i) => i >> 1);
  for (let i = SOCK_DOORS - 1; i > 0; i--) { const k = mix(seed, i) % (i + 1); [l[i], l[k]] = [l[k], l[i]]; }
  return l;
}
export const sockStars = (tries: number): number => (tries <= 9 ? 3 : tries <= 12 ? 2 : 1);
export const sockOpen = (s: GameState): boolean => !!s.sock && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openSock(s: GameState, seed = s.day * 67 + (s.relSeed ?? 0)): void {
  began(s, 'sock'); const kit = (s.sockKit = s.sockKit === 0 ? 1 : 0); // Socken und Handschuhe wechseln sich ab
  s.sock = { ...(kit ? { kit } : {}), until: s.day + SOCK_DAYS, lay: sockLay(seed), won: [], open: -1, tries: 0 }; s.sockNext = s.day + SOCK_GAP + jitter(s, 233, SOCK_SPREAD); s.events.push({ type: 'sock', how: 'start', kit });
}
/** at: Tür 0 bis 11; -1: den Zeugwart machen lassen */
export function sockGo(s: GameState, at: number): boolean {
  if (!sockOpen(s)) return false;
  const x = s.sock!; if (at === -1) { delete s.sock; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= SOCK_DOORS || at === x.open || x.won.includes(x.lay[at])) return false;
  if (x.open < 0) { x.open = at; return true; }
  if (x.lay[x.open] === x.lay[at]) x.won.push(x.lay[at]);
  x.open = -1; x.tries++; const all = x.won.length === SOCK_PAIRS; if (!all && x.tries < SOCK_MAX) return true;
  const n = all ? sockStars(x.tries) : 1; delete s.sock; addStab(s, s.player, SOCK_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + SOCK_MOOD);
  s.events.push({ type: 'sock', how: 'done', n, kit: x.kit });
  return true;
}
export function sockStep(s: GameState): void {
  const p = s.player;
  if (s.sock) { if (!sockOpen(s) || s.day > s.sock.until) delete s.sock; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.sockNext ?? SOCK_FIRST) || s.day % 5 !== 2 || !adventure(s, 'sock') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog) return;
  openSock(s);
}
