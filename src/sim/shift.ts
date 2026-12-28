// Was hat sich am Einkommen verändert (nur Spieler)? Alle zehn Tage merkt sich das Spiel, woraus das Einkommen besteht. Daraus wird
// der Vergleich mit dem Stand vor einem Monat: jeder Grund mit dem Gold am Tag, das er gebracht oder gekostet hat. Die Gründe ergeben
// zusammen genau den Unterschied. Ohne Zufallsstrom und ohne Wirkung auf das Spiel.

import { answerFx } from './answer';
import { cabinetFx } from './cabinet';
import { mandateFx } from './election';
import { factionFx } from './faction';
import { firmFx } from './firm';
import { gearFx } from './gears';
import { goldenFx } from './golden';
import { eachGrandFx } from './grand';
import { grumFx } from './grum';
import { ideaFx } from './ideas';
import { eachRoleFx } from './role';
import { DUTY, dutyOf } from './duty';
import { slumpLoss } from './bubble';
import { COURSES, DRAFT, mods, stability, TAX } from './mods';
import { STAB_INCOME } from './taxtip';
import { LAB_BY_ID } from './techtree';
import { TECH_BY_ID } from './techtree';
import type { Fx } from './mods';
import type { GameState, IncomeSnap, ShiftAdd, ShiftBonus, ShiftFx, ShiftKey } from './types';
import { worldIncomeFactor } from './worldevents';

export const SHIFT_EVERY = 10, SHIFT_KEEP = 4, SHIFT_MIN = 20; // Tage zwischen zwei Ständen, so viele bleiben, so alt muss der Vergleich sein
export const SHIFT_SMALL = 0.01, SHIFT_DROP = 0.08, SHIFT_ROWS = 5; // kleinere Gründe fallen weg (Anteil am Einkommen); ab diesem Verlust meldet sich die Lage

/** Zuschläge mit eigenem Namen. Alles andere aus mods.ts steht zusammen unter „bonus“. */
function named(s: GameState): Record<ShiftBonus, number> {
  const p = s.player, sum = (l: Iterable<Fx | undefined | null>) => { let n = 0; for (const x of l) n += x?.income ?? 0; return n; };
  const mine = (l: Iterable<[number, Fx]>) => { let n = 0; for (const [c, x] of l) if (c === p) n += x.income ?? 0; return n; };
  const places: [number, Fx][] = [], put = (c: number, x: Fx) => { places.push([c, x]); };
  eachRoleFx(s, put); eachGrandFx(s, put);
  return {
    gears: s.gears?.cur ? mine(gearFx(s)) : 0, grum: s.grum ? mine(grumFx(s)) : 0, answer: s.worldEvent?.answer ? sum([answerFx(s)]) : 0, faction: s.factions ? sum(factionFx(s)) : 0,
    role: mine(places), cabinet: s.cabinet ? sum(cabinetFx(s)) : 0, golden: s.golden ? sum(goldenFx(s)) : 0, mandate: s.mandate ? sum(mandateFx(s)) : 0,
    firm: s.firms?.length ? sum(firmFx(s)) : 0, idea: s.ideas?.fx ? sum(ideaFx(s)) : 0,
  };
}
/** Woraus das Einkommen gerade besteht: ein Produkt aus Land, Weltlage, Städten und Zuschlägen, dazu feste Beträge. */
export function incomeSnap(s: GameState): IncomeSnap {
  const p = s.player, k = s.countries[p], st = s.stats[p], wf = worldIncomeFactor(s, p), city = st.cityIncome ?? 0;
  const trade = st.tradeIncome ?? 0, visit = st.visit ?? 0, route = (st.road ?? 0) + (st.toll ?? 0);
  const law = (TAX[k.tax ?? 0]?.income ?? 0) + (DRAFT[k.draft ?? 0]?.income ?? 0) + (k.course ? COURSES[k.course].income ?? 0 : 0) + DUTY[dutyOf(s, p)].income;
  let tech = 0;
  for (const id of [...k.techs ?? [], ...k.labs ?? []]) tech += (TECH_BY_ID[id] ?? LAB_BY_ID[id])?.fx.income ?? 0;
  const calm = (stability(s, p) - 60) * STAB_INCOME, crash = s.slump ? -slumpLoss(s, p) : 0, own = named(s), extra = Object.values(own).reduce((n, v) => n + v, 0);
  const bonus = mods(s, p).income - (law - DUTY[dutyOf(s, p)].income) - tech - extra;
  // Was danach noch fehlt, sind Sperren aller Art: Blockade, Sanktionen, Handelskrieg, gesperrte Meerengen
  let loans = 0;
  for (const l of s.loans ?? []) if (l.a === p) loans += l.pay;
  const gross = st.gross ?? 0, sum = 1 + law + tech + calm + crash + bonus + extra;
  const stop = -((k.blockade ?? 0) + ((s.resolutions ?? []).some((r) => r.kind === 'sanction' && r.target === p) ? 0.12 : 0) + (s.pinch?.loss ?? 0) + (s.straits?.loss?.[p] ?? 0) + (s.squeeze?.cost ?? 0));
  const f = Math.max(0.3, sum + stop), rest = st.income - gross * f - trade - visit - route;
  return { day: s.day, income: st.income, land: (gross - city) / wf, world: wf, city: gross / Math.max(1e-9, gross - city), fx: { law, tech, calm, crash, bonus, stop: f - sum, ...own }, add: { trade, visit, route, credit: Math.min(loans, Math.max(0, rest)), other: rest - Math.min(loans, Math.max(0, rest)) } };
}
/** Logarithmisches Mittel: verteilt den Unterschied eines Produkts ohne Rest auf seine Faktoren. */
const mean = (a: number, b: number): number => (Math.abs(a - b) < 1e-12 ? a : (a - b) / Math.log(a / b));

export interface Shift { from: number; was: number; now: number; parts: [ShiftKey, number][] }
/** Alle Gründe zwischen zwei Ständen, größte Wirkung zuerst. Zusammen ergeben sie genau den Unterschied. */
export function shiftParts(a: IncomeSnap, b: IncomeSnap): [ShiftKey, number][] {
  const total = (x: IncomeSnap['fx']) => 1 + Object.values(x).reduce((n, v) => n + v, 0), fa = total(a.fx), fb = total(b.fx), out: [ShiftKey, number][] = [];
  const pa = a.land * a.world * a.city * fa, pb = b.land * b.world * b.city * fb;
  if (a.land > 0 && b.land > 0) {
    const w = mean(pa, pb), g = w / mean(fa, fb);
    for (const key of ['land', 'world', 'city'] as const) out.push([key, w * Math.log(b[key] / a[key])]);
    for (const key of Object.keys(b.fx) as ShiftFx[]) out.push([key, g * (b.fx[key] - a.fx[key])]);
  } else out.push(['land', pb - pa]);
  for (const key of Object.keys(b.add) as ShiftAdd[]) out.push([key, b.add[key] - a.add[key]]);
  return out.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
}
/** Der Vergleich mit dem Stand vor etwa einem Monat; null, solange es keinen gibt oder sich nichts Nennenswertes geändert hat. */
export function incomeShift(s: GameState): Shift | null {
  const old = s.player >= 0 && s.countries[s.player]?.alive ? s.snaps?.[0] : undefined;
  if (!old || s.day - old.day < SHIFT_MIN) return null;
  const now = incomeSnap(s), least = SHIFT_SMALL * Math.max(old.income, now.income), parts = shiftParts(old, now).filter(([, v]) => Math.abs(v) >= least).slice(0, SHIFT_ROWS);
  return parts.length ? { from: old.day, was: old.income, now: now.income, parts } : null;
}
/** Ist das Einkommen deutlich gefallen? Dann um wie viel (Anteil) und der wichtigste Grund. */
export function incomeDrop(s: GameState): { part: number; why: ShiftKey } | null {
  const x = incomeShift(s), part = x ? 1 - x.now / Math.max(1e-9, x.was) : 0, why = x?.parts.find(([, v]) => v < 0)?.[0];
  return why && part >= SHIFT_DROP ? { part, why } : null;
}
export function shiftStep(s: GameState): void {
  if (s.player < 0 || !s.cities || s.day % SHIFT_EVERY !== 0 || !s.countries[s.player].alive) return;
  s.snaps = [...(s.snaps ?? []), incomeSnap(s)].slice(-SHIFT_KEEP);
}
