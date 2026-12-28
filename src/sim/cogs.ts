// Erfinderwerkstatt (nur Spieler): Eine Forschung ist fertig, die Presse wartet, und dem Prototyp fehlen fünf Zahnräder. Der Spieler sucht nach Augenmaß
// immer das Rad aus, das genau in die Lücke passt. Je weniger Fehlgriffe, desto mehr bringt das Patent. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const COG_R = [22, 30, 38, 46, 54, 62] as const, COG_MOTOR = 36, COG_N = 5, COG_FIRST = 50, COG_GAP = 520, COG_SPREAD = 160, COG_DAYS = 16, COG_STAB = [0, 1, 1, 2] as const, COG_PAY = [0, 3, 6, 12] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2c9, 0x9e3779b1) ^ Math.imul(b + 0x6d1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Reihenfolge der sechs Räder: die ersten fünf gehören in die Maschine, das letzte bleibt übrig. */
export function cogOrder(seed: number): number[] { const l = COG_R.map((_, i) => i); for (let i = l.length - 1; i > 0; i--) { const j = mix(seed, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
export const cogStars = (miss: number): number => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);
export const cogOpen = (s: GameState): boolean => !!s.cogs && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const cogPay = (s: GameState, n: number): number => Math.max(0, s.stats[s.player].income) * COG_PAY[n];
export function openCogs(s: GameState, tech: string, seed = s.day * 59 + (s.relSeed ?? 0)): void {
  began(s, 'cogs'); const kit = (s.cogsKit = s.cogsKit === 0 ? 1 : 0); // Werkstatt und Laternenfest wechseln sich ab
  s.cogs = { ...(kit ? { kit } : {}), until: s.day + COG_DAYS, tech, seed, step: 0, miss: 0, bad: [] }; s.cogsNext = s.day + COG_GAP + jitter(s, 227, COG_SPREAD); s.events.push({ type: 'cogs', how: 'start', tech, kit });
}
/** at: Rad 0 bis 5 für die nächste Achse; -1: die Werkstatt machen lassen */
export function cogPut(s: GameState, at: number): boolean {
  if (!cogOpen(s)) return false;
  const x = s.cogs!, l = cogOrder(x.seed); if (at === -1) { delete s.cogs; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= COG_R.length || l.slice(0, x.step).includes(at) || x.bad.includes(at)) return false;
  if (l[x.step] !== at) { x.miss++; x.bad.push(at); return true; }
  x.bad = []; if (++x.step < COG_N) return true;
  const n = cogStars(x.miss); delete s.cogs; addStab(s, s.player, COG_STAB[n]); s.countries[s.player].treasury += cogPay(s, n); s.events.push({ type: 'cogs', how: 'done', tech: x.tech, n, kit: x.kit });
  return true;
}
/** Läuft nach der Forschung: beginnt am Tag, an dem eine fertig wird. */
export function cogStep(s: GameState): void {
  const p = s.player;
  if (s.cogs) { if (!cogOpen(s) || s.day > s.cogs.until) delete s.cogs; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.cogsNext ?? COG_FIRST)) return;
  const e = s.events.find((x) => x.type === 'tech' && x.country === p); if (e?.type !== 'tech' || !adventure(s, 'cogs') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat) return;
  openCogs(s, e.tech);
}
