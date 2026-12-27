// Versteigerung (nur Spieler): Ein Auktionshaus in der Hauptstadt bringt ein Einzelstück unter den Hammer. Drei Länder bieten mit,
// jedes hat eine verborgene Schmerzgrenze, und man sieht ihnen an, wie nah sie ist. Wer das letzte Gebot hält, zahlt und behält das
// Stück für immer. Geht es an ein anderes Land, bekommt der Gastgeber einen Anteil: Hochtreiben lohnt sich, solange man nicht darauf
// sitzen bleibt. Ohne Zufallsstrom.

import type { Fx } from './mods';
import { bump } from './counters';
import { grim, jitter, quiet } from './pace';
import { enemiesOf, updateStats } from './state';
import type { GameState, GavelAct, GavelBid } from './types';

export const LOTS: Record<string, Fx> = {
  crown: { stab: 5 }, dino: { research: 0.05, stab: 2 }, field: { income: 0.04, oil: 0.15 }, diary: { dmg: 0.03, def: 0.03 },
  clipper: { trade: 0.25 }, codebook: { spy: 0.1, spyDef: 0.1 }, seeds: { food: 0.3, regen: 0.1 },
};
export const GAVEL_ACTS: readonly GavelAct[] = ['bid', 'jump', 'pass'];
export const GAVEL_FIRST = 210, GAVEL_GAP = 420, GAVEL_SPREAD = 200, GAVEL_DAYS = 25, GAVEL_SEATS = 3, GAVEL_PURSE = 22;
export const GAVEL_OPEN = 9, GAVEL_STEP = 0.12, GAVEL_JUMP = 0.4, GAVEL_SHARE = 0.25, GAVEL_NERVE = 0.86, GAVEL_LOW = 11, GAVEL_HIGH = 34;
const SPARE = 0.6; // mehr von seiner Kasse gibt kein Land für ein Sammlerstück aus

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x3c6ef3, 0x9e3779b1) ^ Math.imul(b + 0x1b56, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const gavelOpen = (s: GameState): boolean => !!s.gavel && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Was ein Gebot kostet: Beim ersten Mal gilt der Ausrufpreis. */
export const gavelCost = (s: GameState, act: 'bid' | 'jump'): number => { const g = s.gavel!; return g.price * (act === 'jump' ? 1 + GAVEL_JUMP : g.lead < 0 ? 1 : 1 + GAVEL_STEP); };
export const gavelBlock = (s: GameState, act: GavelAct): '' | 'gold' => (act !== 'pass' && s.countries[s.player].treasury < gavelCost(s, act) ? 'gold' : '');
export const gavelShare = (s: GameState): number => s.gavel!.price * GAVEL_SHARE;
/** Was man einem Mitbieter ansieht. Nicht ganz zuverlässig, und manche verziehen nie eine Miene. */
export function gavelMood(s: GameState, b: GavelBid): 'out' | 'stone' | 'calm' | 'think' | 'sweat' {
  if (b.out) return 'out';
  if (b.stone) return 'stone';
  const g = s.gavel!, v = g.price / b.max + (odd(b.c + g.turn * 31, g.until) - 0.5) * 0.16;
  return v < 0.6 ? 'calm' : v < 0.82 ? 'think' : 'sweat';
}
const inside = (s: GameState): GavelBid[] => s.gavel!.bids.filter((b) => !b.out);
/** Der Hammer fällt: zahlen, mitnehmen, nächster Termin. */
function hammer(s: GameState, c: number): void {
  const g = s.gavel!, p = s.player, mine = c === p, gold = g.price;
  s.countries[c].treasury -= gold;
  if (mine) (s.lots ??= []).push(g.lot);
  else { (s.lotsGone ??= []).push(g.lot); s.countries[p].treasury += gold * GAVEL_SHARE; }
  delete s.gavel;
  if (mine) bump(s, 'lots');
  s.events.push({ type: 'gavel', how: mine ? 'won' : 'lost', lot: g.lot, by: c, gold, ...(mine ? {} : { share: gold * GAVEL_SHARE }) });
  if (mine) updateStats(s);
}
/** Die übrigen machen es unter sich aus: Der mit der höchsten Grenze zahlt so viel, dass der Zweite aufgibt. */
function settle(s: GameState): void {
  const g = s.gavel!, l = inside(s).sort((a, b) => b.max - a.max || a.c - b.c);
  if (!l.length) { s.events.push({ type: 'gavel', how: 'none', lot: g.lot }); delete s.gavel; return; }
  if (l[1]) g.price = Math.max(g.price, Math.min(l[0].max, l[1].max * 1.03));
  hammer(s, l[0].c);
}
export function meetGavel(s: GameState, act: GavelAct): boolean {
  if (!gavelOpen(s) || !GAVEL_ACTS.includes(act) || gavelBlock(s, act)) return false;
  const g = s.gavel!;
  if (act === 'pass') { settle(s); return true; }
  g.price = gavelCost(s, act); g.lead = s.player; g.turn++;
  // Ein großer Sprung kostet mehr, bringt aber manchen aus der Fassung
  for (const b of inside(s)) if (b.max * (act === 'jump' ? GAVEL_NERVE : 1) < g.price * 1.05 || !s.countries[b.c].alive) b.out = true;
  const l = inside(s);
  if (!l.length) { hammer(s, s.player); return true; }
  const up = l[Math.floor(odd(g.turn, g.until) * l.length)];
  g.price = Math.min(up.max, g.price * (1 + GAVEL_STEP)); g.lead = up.c;
  for (const b of l) if (b !== up && b.max < g.price * 1.03) b.out = true;
  return true;
}
/** Zum Üben: eine Versteigerung, die sofort beginnt */
export function openGavel(s: GameState, seed: number): void {
  const p = s.player, unit = 100, seats = [...s.stats[p].neighbors, ...s.countries.keys()].filter((c, i, l) => c !== p && s.countries[c]?.alive && l.indexOf(c) === i).slice(0, GAVEL_SEATS), ids = Object.keys(LOTS); for (const c of seats) s.countries[c].treasury = Math.max(1e5, s.countries[c].treasury); s.lots = []; s.lotsGone = [];
  s.gavel = { lot: ids[seed % ids.length], price: unit * GAVEL_OPEN, lead: -1, turn: 0, until: s.day + GAVEL_DAYS, bids: seats.map((c, i) => ({ c, max: unit * (GAVEL_LOW + 3 + (GAVEL_HIGH - GAVEL_LOW - 3) * odd(seed + i * 17, 7)), ...(odd(seed, i + 3) < 0.25 ? { stone: true as const } : {}) })) };
}
/** Wer es bekommt, wenn wir aussteigen */
export const gavelHeir = (s: GameState): number => inside(s).sort((a, b) => b.max - a.max || a.c - b.c)[0]?.c ?? -1;
export const lotsLeft = (s: GameState): string[] => Object.keys(LOTS).filter((id) => !s.lots?.includes(id) && !s.lotsGone?.includes(id));
export const lotFx = (s: GameState): Fx[] => (s.lots ?? []).map((id) => LOTS[id] ?? {});
export function gavelStep(s: GameState): void {
  const p = s.player;
  if (s.gavel) { if (!gavelOpen(s)) delete s.gavel; else if (s.day > s.gavel.until) settle(s); return; }
  if (!s.cities || p < 0 || s.exile || !s.countries[p].alive || s.day % 5 !== 2 || s.day < (s.gavelNext ?? GAVEL_FIRST + Math.floor(120 * odd(s.relSeed ?? 0, 419)))) return;
  const pool = lotsLeft(s);
  if (!pool.length || !quiet(s) || grim(s) || enemiesOf(s, p).length || s.countries[p].treasury < GAVEL_PURSE * inc(s)) return;
  const rich = s.countries.filter((c) => c.id !== p && c.alive && c.treasury > 0).sort((a, b) => b.treasury - a.treasury || a.id - b.id).slice(0, 12);
  if (rich.length < GAVEL_SEATS) return;
  // Reiche Spieler bekommen keine Mitbieter, die sich das Stück nie leisten könnten: Dann gilt deren Geldbeutel als Maß
  const unit = Math.min(inc(s), (rich[Math.min(5, rich.length - 1)].treasury * SPARE) / GAVEL_LOW);
  const seats = rich.filter((c) => c.treasury * SPARE >= unit * GAVEL_LOW).map((c) => ({ c: c.id, v: odd(c.id, s.day) })).sort((a, b) => a.v - b.v || a.c - b.c).slice(0, GAVEL_SEATS);
  if (seats.length < GAVEL_SEATS) return;
  s.gavel = {
    lot: pool[Math.floor(odd(s.day, 5 + (s.relSeed ?? 0)) * pool.length)], price: unit * GAVEL_OPEN, lead: -1, turn: 0, until: s.day + GAVEL_DAYS,
    bids: seats.map(({ c }, i) => ({ c, max: Math.min(s.countries[c].treasury * SPARE, unit * (GAVEL_LOW + (GAVEL_HIGH - GAVEL_LOW) * odd(c * 3 + i, s.day + 7))), ...(odd(c, s.day + 3) < 0.25 ? { stone: true as const } : {}) })),
  };
  s.gavelNext = s.day + GAVEL_GAP + jitter(s, 421, GAVEL_SPREAD);
  s.events.push({ type: 'gavel', how: 'start', lot: s.gavel.lot });
}
