// Tourismus: Wer Schönes zu zeigen hat, bekommt Besuch, und der bringt Gold. Es zählen fertige Prachtbauten, Weltwunder, warme Hafenstädte,
// Handelsabkommen und Partnerstädte. Unzufriedenheit schreckt ab, im Krieg bleibt fast jeder zu Hause. Reisewerbung lockt eine Zeit lang doppelt so viele
// Gäste an und lohnt sich nur, wenn es etwas zu sehen gibt. Ohne Zufallsstrom.

import { expoShare } from './expo';
import { cellLat } from './grid';
import { grandDone } from './grand';
import { enemiesOf } from './state';
import { NONE, type GameState } from './types';

export const SIGHTS = { grand: 0.008, wonder: 0.015, beach: 0.0025, pact: 0.0015, sister: 0.004, expo: 0.01 }; // Anteil am Einkommen je Stück
export type Sight = keyof typeof SIGHTS;
export const BEACH_MAX = 4, PACT_MAX = 6, BEACH_LAT = 42;
export const VISIT_CAP = 0.06, VISIT_WAR = 0.2; // höchster Anteil am Einkommen, Rest an Gästen im Krieg
export const AD_DAYS = 180, AD_COST = 2, AD_GAIN = 1, AD_RESERVE = 20; // Dauer, Preis in Tagen Einkommen, zusätzliche Gäste, Reserve für den Rat
const IDS = Object.keys(SIGHTS) as Sight[], KINDS = IDS.length;
const GUESTS = 1.5e5; // nur für die Anzeige: Gäste im Jahr wachsen mit der Wurzel der Einwohnerzahl

/** Was es zu sehen gibt, je Land und Art, in der Reihenfolge von SIGHTS. */
function tally(s: GameState): Uint16Array {
  const out = new Uint16Array(s.countries.length * KINDS);
  for (const x of s.cities ?? []) {
    const o = s.owner[x.cell];
    if (o === NONE) continue;
    if (grandDone(s, x)) out[o * KINDS]++;
    if (x.expo !== undefined) out[o * KINDS + 5]++;
    if (x.b.port && Math.abs(cellLat((x.cell / s.W) | 0, s.H)) <= BEACH_LAT) out[o * KINDS + 2]++;
  }
  for (const x of s.trades ?? []) if (x.r < 0) { out[x.a * KINDS + 3]++; out[x.b * KINDS + 3]++; }
  for (const x of s.sisters ?? []) for (const i of [x.mine, x.theirs]) { const o = s.owner[s.cities![i].cell]; if (o !== NONE) out[o * KINDS + 4]++; }
  for (const c of s.countries) { const k = c.id * KINDS; out[k + 1] = c.wonders?.length ?? 0; out[k + 2] = Math.min(BEACH_MAX, out[k + 2]); out[k + 3] = Math.min(PACT_MAX, out[k + 3]); }
  return out;
}
const mood = (s: GameState, c: number): number => Math.max(0.2, Math.min(1.2, ((s.countries[c].stab ?? 60) - 10) / 50));
export const adRuns = (s: GameState, c: number): boolean => (s.countries[c].adUntil ?? 0) > s.day;
/** Anteil am Einkommen, den Gäste bringen. */
function part(s: GameState, c: number, n: Uint16Array, ad = adRuns(s, c)): number {
  const sum = IDS.reduce((v, id, i) => v + n[c * KINDS + i] * SIGHTS[id], 0);
  return sum || expoShare(s, c) ? (Math.min(VISIT_CAP, sum * mood(s, c) * (ad ? 1 + AD_GAIN : 1)) + expoShare(s, c)) * (enemiesOf(s, c).length ? VISIT_WAR : 1) : 0;
}
/** Teil von applyWorldStats: Einnahmen aller Länder, nach allen Zu- und Abschlägen auf das eigene Einkommen und vor Handel und Raten. */
export function visitIncome(s: GameState): void {
  const n = tally(s);
  for (const c of s.countries) { const x = s.stats[c.id]; x.visit = c.alive ? Math.max(0, x.income) * part(s, c.id, n) : 0; }
}
export interface Visit { sights: [Sight, number][]; share: number; guests: number; mood: number; war: boolean; full: boolean }
/** Alles für die Anzeige: Sehenswertes mit Anzahl, Anteil am Einkommen, Gäste im Jahr. */
export function visitOf(s: GameState, c: number): Visit {
  const n = tally(s), share = part(s, c, n), war = enemiesOf(s, c).length > 0;
  return { sights: IDS.map((id, i) => [id, n[c * KINDS + i]]), share, guests: Math.sqrt(s.stats[c].pop) * share * GUESTS, mood: mood(s, c), war, full: share >= (VISIT_CAP + expoShare(s, c)) * (war ? VISIT_WAR : 1) - 1e-9 };
}
const own = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
export const adCost = (s: GameState, c: number): number => own(s, c) * AD_COST;
/** So viel Gold brächte Reisewerbung über ihre ganze Laufzeit zusätzlich ein, bliebe alles, wie es ist. */
export function adGain(s: GameState, c: number): number {
  const n = tally(s), x = s.stats[c], now = part(s, c, n, false);
  return now ? ((x.visit ?? 0) / part(s, c, n)) * (part(s, c, n, true) - now) * AD_DAYS : 0;
}
/** Was ein erster Hafen in dieser Stadt am Tag durch Badegäste einbringt; 0, wenn es dort zu kalt ist oder genug Strände da sind. */
export function beachGain(s: GameState, c: number, city: number): number {
  const y = s.cities![city], n = tally(s), k = c * KINDS + 2;
  if (y.b.port || n[k] >= BEACH_MAX || Math.abs(cellLat((y.cell / s.W) | 0, s.H)) > BEACH_LAT) return 0;
  const now = part(s, c, n);
  n[k]++;
  return Math.max(0, own(s, c) - (s.stats[c].visit ?? 0) - (s.stats[c].tradeIncome ?? 0)) * (part(s, c, n) - now);
}
export type AdBlock = '' | 'runs' | 'war' | 'gold';
export function adBlock(s: GameState, c: number): AdBlock {
  if (adRuns(s, c)) return 'runs';
  if (!s.cities || enemiesOf(s, c).length) return 'war';
  return s.countries[c].treasury < adCost(s, c) ? 'gold' : '';
}
export function advertise(s: GameState, c: number): boolean {
  if (adBlock(s, c) !== '') return false;
  s.countries[c].treasury -= adCost(s, c);
  s.countries[c].adUntil = s.day + AD_DAYS;
  return true;
}
/** Lohnt sich Werbung? Nur wenn sie klar mehr bringt, als sie kostet, und danach noch eine Reserve bleibt. */
export function adCounsel(s: GameState, c: number): { cost: number; gain: number } | null {
  if (adBlock(s, c) !== '') return null;
  const cost = adCost(s, c), gain = adGain(s, c);
  return gain >= cost * 1.5 && s.countries[c].treasury >= cost + own(s, c) * AD_RESERVE ? { cost, gain } : null;
}
