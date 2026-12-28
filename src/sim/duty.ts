// Zollpolitik: Jedes Land entscheidet, wie offen es handelt. Freihandel macht alle Handelsabkommen einträglicher und freundlicher, kostet aber
// Zolleinnahmen und schadet der eigenen Industrie. Schutzzölle stärken Fabriken und verbilligen Einkäufe, schmälern aber den Handel beider Seiten
// und verärgern die Partner. Was sich lohnt, hängt davon ab, ob ein Land von Verträgen oder von Fabriken lebt. Ohne Zufallsstrom.

import { mods } from './mods';
import { atWar } from './state';
import type { GameState } from './types';

export type Duty = -1 | 0 | 1;
export const DUTY_DAYS = 180; // so lange gilt eine Entscheidung mindestens
/** Wirkung je Kurs: Abkommen (für beide Seiten), Fabriken und Häfen, Kosten gekaufter Rohstoffe, Einkommen, Grundhaltung der Partner. */
export const DUTY: Record<Duty, { pact: number; city: number; goods: number; income: number; rel: number }> = {
  [-1]: { pact: 0.2, city: -0.1, goods: 0, income: -0.02, rel: 6 },
  0: { pact: 0, city: 0, goods: 0, income: 0, rel: 0 },
  1: { pact: -0.35, city: 0.25, goods: -0.15, income: 0, rel: -12 },
};
export const DUTY_EDGE = 0.02; // Computerländer wechseln erst, wenn es so viel Einkommen bringt
export const dutyOf = (s: GameState, c: number): Duty => s.countries[c].duty ?? 0;
/** Faktor auf den Gewinn eines Abkommens: die Zölle beider Seiten zählen. */
export const dutyPact = (s: GameState, a: number, b: number): number => (1 + DUTY[dutyOf(s, a)].pact) * (1 + DUTY[dutyOf(s, b)].pact);
/** Was `a` am Tag an einem Abkommen mit `b` verdient, wenn beide am übrigen Einkommen `ia` und `ib` gemessen werden: höchstens 6 % des eigenen. */
export function pactValue(s: GameState, a: number, b: number, ia: number, ib: number): number {
  const g = 0.02 * Math.min(ia, ib) + 0.01 * Math.sqrt(Math.max(0, ia * ib));
  return Math.min(0.06 * ia, g) * Math.max(0.2, 1 + mods(s, a).trade) * dutyPact(s, a, b);
}
const pure = (s: GameState, c: number): number => Math.max(0, s.stats[c].income - (s.stats[c].tradeIncome ?? 0));
/** Was ein Abkommen mit `o` dem Land `c` am Tag ungefähr einbringt, ob es schon läuft oder nicht. */
export const pactEarn = (s: GameState, c: number, o: number): number => pactValue(s, c, o, pure(s, c), pure(s, o));
/** Was der Kurs `d` gegenüber dem jetzigen am Tag ungefähr mehr oder weniger bringt. */
export function dutyGain(s: GameState, c: number, d: Duty): number {
  const st = s.stats[c], now = DUTY[dutyOf(s, c)], to = DUTY[d], own = pure(s, c);
  let pacts = 0;
  for (const t of s.trades ?? []) if (t.r < 0 && (t.a === c || t.b === c) && !atWar(s, t.a, t.b)) { const o = t.a === c ? t.b : t.a; if (s.countries[o].alive) pacts += pactValue(s, c, o, own, pure(s, o)); }
  return pacts * ((1 + to.pact) / (1 + now.pact) - 1) + (st.cityIncome ?? 0) * ((1 + to.city) / (1 + now.city) - 1)
    - (st.tradeCost ?? 0) * ((1 + to.goods) / (1 + now.goods) - 1) + (own - (st.cityIncome ?? 0)) * (to.income - now.income);
}
export const canDuty = (s: GameState, c: number, d: Duty): boolean => !!s.cities && !!DUTY[d] && !!s.countries[c]?.alive && dutyOf(s, c) !== d && (s.countries[c].nextDuty ?? 0) <= s.day;
/** Verändert die Zölle. Der Spieler erfährt es, wenn einer seiner Handelspartner das tut. */
export function setDuty(s: GameState, c: number, d: Duty): boolean {
  if (!canDuty(s, c, d)) return false;
  const k = s.countries[c], was = dutyOf(s, c);
  if (d) k.duty = d; else delete k.duty;
  k.nextDuty = s.day + DUTY_DAYS;
  if (c !== s.player && (s.trades ?? []).some((t) => t.r < 0 && ((t.a === c && t.b === s.player) || (t.b === c && t.a === s.player)))) s.events.push({ type: 'duty', country: c, how: d > was ? 'up' : 'down' });
  return true;
}
/** Der einträglichste Kurs, falls er sich deutlich lohnt; sonst null. `edge`: Mindestgewinn als Anteil am Einkommen. */
export function dutyCounsel(s: GameState, c: number, edge = DUTY_EDGE): Duty | null {
  let best: Duty | null = null, bv = edge * Math.max(0.05, s.stats[c].income);
  for (const d of [-1, 0, 1] as Duty[]) if (canDuty(s, c, d)) { const v = dutyGain(s, c, d); if (v > bv) { bv = v; best = d; } }
  return best;
}
/** Zuschlag auf die Grundhaltung zweier Länder mit Abkommen (diplomacy.ts). */
export const dutyMood = (s: GameState, a: number, b: number): number => DUTY[dutyOf(s, a)].rel + DUTY[dutyOf(s, b)].rel;
