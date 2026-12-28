// Staatsbankett (nur Spieler): Fünf Gäste, ein runder Tisch, vier Wünsche. Wer die Zerstrittenen trennt und die Freunde zusammensetzt,
// macht sich beliebt. Die Wünsche folgen den echten Beziehungen und gehen immer alle zugleich auf. Ohne Zufallsstrom.

import { addRelation, addThreat, relation } from './diplomacy';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { Feast, FeastWish, GameState } from './types';

export const FEAST_FIRST = 130, FEAST_GAP = 420, FEAST_SPREAD = 170, FEAST_DAYS = 25, FEAST_GUESTS = 5, FEAST_PAY = 3, FEAST_SITES = 3;
export const FEAST_LIKE = 4, FEAST_SULK = 4, FEAST_STAB = 3, FEAST_THREAT = 6, FEAST_MIN = -50;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x3a1, 0x9e3779b1) ^ Math.imul(b + 0x6b5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const feastOpen = (s: GameState): boolean => !!s.feast && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && s.feast.guests.every((g) => s.countries[g]?.alive && !atWar(s, s.player, g));
export const feastCost = (s: GameState): number => FEAST_PAY * Math.max(0.05, s.stats[s.player].income);
/** seats: Gäste reihum ab dem Platz links von dir; du sitzt zwischen dem letzten und dem ersten. -1 ist frei. */
export function wishOk(w: FeastWish, seats: readonly number[]): boolean | undefined {
  const a = seats.indexOf(w.a), last = FEAST_GUESTS - 1;
  if (a < 0) return undefined;
  if (w.k === 'host') return a === 0 || a === last;
  const b = seats.indexOf(w.b!); if (b < 0) return undefined;
  return (Math.abs(a - b) === 1) === (w.k === 'pal');
}
export const feastHits = (x: Feast, seats: readonly number[]): number => x.wishes.filter((w) => wishOk(w, seats)).length;
export function openFeast(s: GameState, guests: readonly number[]): void {
  // Eine geheime Lösung zuerst, daraus die Wünsche: So geht es immer auf
  const p = s.player, left = [...guests], sol = guests.map((_, i) => left.splice(Math.floor(frac(s.day * 7 + i, (s.relSeed ?? 0) + guests[0]) * left.length), 1)[0]), both = (a: number, b: number) => relation(s, a, b) + relation(s, b, a);
  const pairs = sol.flatMap((a, i) => sol.slice(i + 1).map((b, k) => ({ a, b, near: k === 0, v: both(a, b) }))), foes = pairs.filter((x) => !x.near).sort((x, y) => x.v - y.v || x.a - y.a), pal = pairs.filter((x) => x.near).sort((x, y) => y.v - x.v || x.a - y.a)[0];
  const f1 = foes[0], f2 = foes.slice(1).find((x) => ![x.a, x.b].every((c) => c === pal.a || c === pal.b)) ?? foes[1], host = relation(s, p, sol[0]) >= relation(s, p, sol.at(-1)!) ? sol[0] : sol.at(-1)!;
  s.feastSite = ((s.feastSite ?? -1) + 1) % FEAST_SITES; // Ballsaal, Garten und Schiff wechseln sich ab
  s.feast = { ...(s.feastSite ? { site: s.feastSite } : {}), until: s.day + FEAST_DAYS, guests: [...guests], wishes: [{ k: 'feud', a: f1.a, b: f1.b }, { k: 'feud', a: f2.a, b: f2.b }, { k: 'pal', a: pal.a, b: pal.b }, { k: 'host', a: host }] };
  s.feastNext = s.day + FEAST_GAP + jitter(s, 103, FEAST_SPREAD);
  began(s, 'feast');
  s.events.push({ type: 'feast', how: 'start' });
}
export function feastSeat(s: GameState, seats: readonly number[]): boolean {
  if (!feastOpen(s) || !Array.isArray(seats)) return false;
  const x = s.feast!, p = s.player, k = s.countries[p];
  if (!seats.length) { delete s.feast; return true; } // fällt aus
  if (seats.length !== FEAST_GUESTS || new Set(seats).size !== FEAST_GUESTS || !seats.every((g) => x.guests.includes(g))) return false;
  k.treasury -= Math.min(Math.max(0, k.treasury), feastCost(s));
  for (const w of x.wishes) {
    const ok = !!wishOk(w, seats);
    for (const g of w.b === undefined ? [w.a] : [w.a, w.b]) addRelation(s, p, g, ok ? FEAST_LIKE : -FEAST_SULK);
    if (w.b !== undefined) addRelation(s, w.a, w.b, w.k === 'pal' ? (ok ? 3 : 0) : ok ? 2 : -5);
  }
  const n = feastHits(x, seats);
  if (n === x.wishes.length) { addStab(s, p, FEAST_STAB); addThreat(s, p, -FEAST_THREAT); }
  delete s.feast;
  s.events.push({ type: 'feast', how: 'done', n });
  return true;
}
/** Eingeladen werden Nachbarn und große Länder, mit denen man reden kann. */
export function feastGuests(s: GameState): number[] {
  const p = s.player, near = new Set(s.stats[p].neighbors);
  return s.countries.map((_, i) => i).filter((c) => c !== p && s.countries[c].alive && !atWar(s, p, c) && relation(s, p, c) >= FEAST_MIN)
    .map((c) => ({ c, v: s.stats[c].pop * (near.has(c) ? 3 : 1) * (0.4 + frac(s.day, c)) })).sort((a, b) => b.v - a.v || a.c - b.c).slice(0, FEAST_GUESTS).map((x) => x.c);
}
export function feastStep(s: GameState): void {
  const p = s.player;
  if (s.feast) { if (!feastOpen(s) || s.day > s.feast.until) delete s.feast; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.feastNext ?? FEAST_FIRST) || s.day % 5 !== 4 || !adventure(s, 'feast') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || enemiesOf(s, p).length) return;
  const g = feastGuests(s);
  if (g.length === FEAST_GUESTS) openFeast(s, g);
}
