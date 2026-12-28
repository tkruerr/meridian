// Firmen (nur Spieler): Das Land zieht bis zu drei eigene Weltkonzerne groß. Alle paar Monate steht bei einer Firma eine
// Entscheidung an: mehr bauen, Vorsprung sichern, ins Ausland gehen oder Gewinn mitnehmen. Wer nur wächst oder abschöpft,
// verliert den Vorsprung und riskiert eine Pleite. Große Firmen locken Käufer an, Filialen gehen im Krieg verloren.

import { citiesOf, harborCell } from './cities';
import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import type { Fx } from './mods';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { Firm, FirmAct, FirmKind, GameState } from './types';
import { namesOf, voicesOf } from './units';

export const FIRMS_MAX = 3, FIRM_TOP = 5, FIRM_OUT = 2, FIRM_FIRST = 180, FIRM_GAP = 90, FIRM_SPREAD = 40, FIRM_DAYS = 45, EDGE_MAX = 3;
/** Anteil am Einkommen des Landes je Größe der Firma. */
export const FIRM_SHARE: readonly number[] = [0, 0.03, 0.05, 0.07, 0.09, 0.11];
export const FOUND_DAYS = 9, BRANCH_DAYS = 8, LAB_DAYS = 6, LAB_GIFT = 0.25, CASH_DAYS = 220, SELL_DAYS = 1200, HALF_DAYS = 500;
export const BRANCH_REL = 5, BRANCH_GAIN = 6, SOLD_REL = 12, REFUSE_REL = -5, CUT_STAB = -3;
export const FIRM_KINDS: readonly FirmKind[] = ['food', 'arms', 'motor', 'chips', 'ship', 'energy'];
/** Zusätzlicher Nutzen je Größe. */
export const FIRM_FX: Record<FirmKind, Fx> = {
  food: { food: 0.05, stab: 0.6 }, arms: { upkeep: -0.012 }, motor: { speed: 0.015, oil: -0.03 }, chips: { research: 0.02 }, ship: { fleet: 0.04, trade: 0.02 }, energy: { build: -0.015 },
};
const ACTS: Record<string, readonly FirmAct[]> = { found: ['found', 'skip'], grow: ['home', 'lab', 'branch', 'cash', 'skip'], bid: ['sell', 'half', 'no'], slump: ['bail', 'cut', 'merge'] };

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function roll(s: GameState, k: number): number {
  let h = Math.imul(s.day + 0x3d1f + k * 1009, 0x9e3779b1) ^ Math.imul((s.relSeed ?? 0) + s.player * 31 + 7, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const active = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const firmOpen = (s: GameState): boolean => active(s) && !!s.firmAsk;
/** Beitrag der Firma im eigenen Land als Anteil am Einkommen; bei einem Partner gehört uns nur die Hälfte. */
export const firmShare = (f: Firm): number => FIRM_SHARE[f.level] * (f.half === undefined ? 1 : 0.5);
/** Gold am Tag aus einer Filiale: 1 % des fremden Marktes, höchstens 2 % des eigenen Einkommens. */
export const branchGold = (s: GameState, c: number, f?: Firm): number => (s.countries[c]?.alive && !atWar(s, s.player, c) ? Math.min(0.02 * inc(s), 0.01 * Math.max(0, s.stats[c].income)) * (f && f.half !== undefined ? 0.5 : 1) : 0);
export const firmGold = (s: GameState, f: Firm): number => inc(s) * firmShare(f) + f.out.reduce((n, c) => n + branchGold(s, c, f), 0);
/** Alle Filialen zusammen, fließt in die Handelseinnahmen (cities.ts). */
export const branchIncome = (s: GameState): number => (active(s) ? (s.firms ?? []).reduce((n, f) => n + f.out.reduce((m, c) => m + branchGold(s, c, f), 0), 0) : 0);
/** Gefahr, dass die Firma bei der nächsten Gelegenheit in Schieflage gerät. */
export const firmRisk = (f: Firm): number => Math.max(0.03, Math.min(0.7, 0.12 + 0.07 * f.level - 0.13 * f.edge));
export function firmFx(s: GameState): Fx[] {
  return (s.firms ?? []).map((f) => {
    const fx: Fx = { income: firmShare(f) };
    for (const [k, v] of Object.entries(FIRM_FX[f.kind])) fx[k as keyof Fx] = (fx[k as keyof Fx] ?? 0) + v! * f.level;
    return fx;
  });
}
/** Länder, in denen eine Filiale möglich ist, die reichsten zuerst. */
export const markets = (s: GameState, f: Firm): number[] => (f.out.length >= FIRM_OUT ? [] : s.countries.filter((c) => c.alive && c.id !== s.player && !f.out.includes(c.id) && !atWar(s, s.player, c.id) && relation(s, s.player, c.id) >= BRANCH_REL)
  .map((c) => c.id).sort((a, b) => s.stats[b].income - s.stats[a].income || a - b).slice(0, 2));
/** Reicher Käufer oder Partner, der uns nicht feind ist. */
function buyer(s: GameState): number {
  const l = s.countries.filter((c) => c.alive && c.id !== s.player && c.overlord !== s.player && !atWar(s, s.player, c.id) && relation(s, s.player, c.id) > -25).map((c) => c.id).sort((a, b) => s.stats[b].income - s.stats[a].income || a - b).slice(0, 6);
  return l.length ? l[Math.floor(roll(s, 5) * l.length)] : -1;
}
export function firmCost(s: GameState, a: FirmAct): number {
  const f = s.firms?.[s.firmAsk?.i ?? -1], d = a === 'found' ? FOUND_DAYS : a === 'home' ? 6 + 3 * (f?.level ?? 1) : a === 'branch' ? BRANCH_DAYS : a === 'lab' ? LAB_DAYS : a === 'bail' ? 3 + 3 * (f?.level ?? 1) : 0;
  return inc(s) * d;
}
/** Was Mitnehmen, Verkauf oder ein Partner sofort einbringt. */
export function firmPay(s: GameState, a: FirmAct): number {
  const f = s.firms?.[s.firmAsk?.i ?? -1];
  return f ? inc(s) * firmShare(f) * (a === 'cash' ? CASH_DAYS : a === 'sell' ? SELL_DAYS : a === 'half' ? HALF_DAYS : 0) : 0;
}
export function firmBlock(s: GameState, a: FirmAct, v = 0): '' | 'gold' | 'top' | 'no' {
  const q = s.firmAsk;
  if (!q || !ACTS[q.how].includes(a)) return 'no';
  const f = s.firms?.[q.i];
  if (a === 'found' && !q.opts?.[v]) return 'no';
  if (a === 'home' && f!.level >= FIRM_TOP) return 'top';
  if (a === 'lab' && f!.edge >= EDGE_MAX) return 'top';
  if (a === 'branch' && !markets(s, f!).includes(v)) return 'no';
  if (a === 'merge' && (f!.half !== undefined || q.by === undefined)) return 'no';
  const cost = firmCost(s, a);
  return cost && s.countries[s.player].treasury < cost ? 'gold' : '';
}
const tell = (s: GameState, how: Extract<GameState['events'][number], { type: 'firm' }>['how'], f: Firm, by?: number, gold?: number) => s.events.push({ type: 'firm', how, kind: f.kind, name: f.name, by, gold });

export function meetFirm(s: GameState, a: FirmAct, v = 0): boolean {
  if (!firmOpen(s) || firmBlock(s, a, v)) return false;
  const q = s.firmAsk!, p = s.player, k = s.countries[p], f = s.firms?.[q.i], cost = firmCost(s, a), pay = firmPay(s, a);
  k.treasury += pay - cost;
  if (a === 'found') {
    const o = q.opts![v], n: Firm = { kind: o.kind, name: o.name, city: o.city, level: 1, edge: 1, out: [], since: s.day, seen: s.day };
    (s.firms ??= []).push(n);
    tell(s, 'found', n);
  } else if (f) {
    f.seen = s.day;
    if (a === 'home') { f.level++; f.edge = Math.max(0, f.edge - 1); tell(s, f.level === FIRM_TOP ? 'top' : 'home', f); if (f.level === FIRM_TOP) bump(s, 'firms'); }
    else if (a === 'lab') { f.edge++; if (k.research) k.research.left = Math.max(1, k.research.left - k.research.total * LAB_GIFT); }
    else if (a === 'branch') { f.out.push(v); addRelation(s, p, v, BRANCH_GAIN); tell(s, 'branch', f, v); }
    else if (a === 'cash') f.edge = Math.max(0, f.edge - 1);
    else if (a === 'sell') { drop(s, f); addRelation(s, p, q.by!, SOLD_REL); tell(s, 'sold', f, q.by, pay); }
    else if (a === 'half' || a === 'merge') { f.half = q.by; f.edge = Math.min(EDGE_MAX, f.edge + 1); addRelation(s, p, q.by!, SOLD_REL); tell(s, 'half', f, q.by, pay); }
    else if (a === 'no') addRelation(s, p, q.by!, REFUSE_REL);
    else if (a === 'bail') f.edge = Math.min(EDGE_MAX, f.edge + 1);
    else if (a === 'cut') { addStab(s, p, CUT_STAB); shrink(s, f); }
  }
  delete s.firmAsk;
  updateStats(s);
  return true;
}
const drop = (s: GameState, f: Firm): void => { s.firms = s.firms!.filter((x) => x !== f); };
function shrink(s: GameState, f: Firm): void {
  f.level--;
  if (f.level > 0) { f.edge = Math.max(1, f.edge); tell(s, 'cut', f); } else { drop(s, f); tell(s, 'bust', f); }
}
/** Drei Gründer mit verschiedenen Branchen in verschiedenen Städten; Werften nur am Meer, Energie nur mit eigenem Öl. */
function founders(s: GameState): NonNullable<GameState['firmAsk']>['opts'] {
  const p = s.player, towns = citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b).slice(0, 6), known = [...voicesOf(s.countries[p]), s.guest?.name, s.agent?.name], names = namesOf(s.countries[p]).filter((x) => !known.includes(x));
  if (!towns.length) return [];
  const sea = towns.find((i) => harborCell(s, i) >= 0), oil = (s.deposits ?? []).some(([r, cell]) => r === 1 && s.owner[cell] === p);
  const pool = FIRM_KINDS.filter((k) => !(s.firms ?? []).some((f) => f.kind === k) && (k !== 'ship' || sea !== undefined) && (k !== 'energy' || oil))
    .map((k, i) => ({ k, r: roll(s, 10 + i) })).sort((a, b) => a.r - b.r).slice(0, 3);
  const at = Math.floor(roll(s, 20) * names.length);
  return pool.map(({ k }, i) => ({ kind: k, name: names[(at + i) % names.length], city: k === 'ship' ? sea! : towns[i % towns.length] }));
}
/** Verlorene Städte, Kriege und untergegangene Länder treffen die Firmen sofort. */
function upkeepFirms(s: GameState): void {
  const p = s.player;
  for (const f of [...(s.firms ?? [])]) {
    for (const c of f.out) if (!s.countries[c].alive || atWar(s, p, c)) { f.out = f.out.filter((x) => x !== c); if (s.countries[c].alive) tell(s, 'seized', f, c); }
    if (f.half !== undefined && (!s.countries[f.half].alive || atWar(s, p, f.half))) delete f.half; // der Anteil fällt an uns zurück
    if (s.owner[s.cities![f.city].cell] === p) continue;
    const home = citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b)[0];
    if (s.firmAsk?.i !== -1) delete s.firmAsk;
    if (home === undefined || f.level < 2) { drop(s, f); tell(s, 'lost', f); } else { f.city = home; f.level--; tell(s, 'fled', f); }
  }
}
/** Wann frühestens die nächste Entscheidung ansteht und bei welcher Firma; -1, wenn es noch keine gibt. Im Krieg ruht alles. */
export function firmPlan(s: GameState): { day: number; i: number; war: boolean } | null {
  if (!s.cities || !active(s) || s.firmAsk) return null;
  return { day: Math.max(s.day + 1, s.firmNext ?? FIRM_FIRST), i: nextUp(s.firms ?? []), war: enemiesOf(s, s.player).length > 0 };
}
/** Dran ist, wer am längsten nicht gefragt wurde. */
const nextUp = (l: readonly Firm[]): number => l.reduce((b, f, k) => (b < 0 || f.seen < l[b].seen ? k : b), -1);
export function firmStep(s: GameState): void {
  if (!s.cities || !active(s)) return;
  upkeepFirms(s);
  const q = s.firmAsk, p = s.player;
  if (q) {
    const gone = q.by !== undefined && (!s.countries[q.by].alive || atWar(s, p, q.by));
    if (gone && q.how === 'bid') delete s.firmAsk;
    else { if (gone) delete q.by; if (s.day >= q.until) meetFirm(s, q.how === 'slump' ? 'cut' : q.how === 'bid' ? 'no' : 'skip'); }
    return;
  }
  if (s.day < (s.firmNext ?? FIRM_FIRST) || !quiet(s) || enemiesOf(s, p).length) return;
  const list = s.firms ?? [], until = s.day + FIRM_DAYS, r = roll(s, 1);
  const fresh = list.length < FIRMS_MAX && list.every((f) => f.level >= 2) && (!list.length || roll(s, 2) < 0.45);
  const i = nextUp(list), f = list[i];
  s.firmNext = s.day + FIRM_GAP + Math.floor(roll(s, 3) * FIRM_SPREAD);
  const by = buyer(s);
  if (f && r < firmRisk(f)) s.firmAsk = { how: 'slump', i, until, ...(by >= 0 ? { by } : {}) };
  else if (f && f.level >= 2 && f.half === undefined && by >= 0 && r > 0.84) s.firmAsk = { how: 'bid', i, by, until };
  else if (fresh) { const opts = founders(s); if (!opts!.length) return; if (s.countries[p].treasury < inc(s) * FOUND_DAYS) { s.firmNext = s.day + 20; return; } // ohne Startgeld kommen die Gründer später wieder
    s.firmAsk = { how: 'found', i: -1, opts, until }; }
  else if (f) s.firmAsk = { how: 'grow', i, until };
  else return;
  s.asked = s.day;
  if (f && s.firmAsk.how !== 'found') { f.seen = s.day; tell(s, s.firmAsk.how === 'slump' ? 'slump' : s.firmAsk.how === 'bid' ? 'bid' : 'ask', f, s.firmAsk.by); }
  else s.events.push({ type: 'firm', how: 'open' });
}
