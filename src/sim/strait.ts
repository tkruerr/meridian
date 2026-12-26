// Meerengen: Acht Nadelöhre des Welthandels. Wem ihr Ufer gehört, der kassiert Zoll. Wer mit ihm im Krieg liegt oder schwer
// verfeindet ist, muss den Umweg fahren und verliert Einkommen. Der Spieler bestimmt seinen Zoll und kann Länder aussperren.

import { addRelation, addThreat, allied, linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { atWar } from './state';
import { NONE, type GameState, type StraitId, type StraitMode } from './types';

/** Uferzelle auf der Weltkarte (900 × 450) und Anteil am Welthandel. */
export const STRAITS: Record<StraitId, { cell: number; share: number }> = {
  suez: { cell: 134631, share: 0.2 }, malacca: { cell: 199609, share: 0.2 }, hormuz: { cell: 141890, share: 0.15 }, panama: { cell: 182050, share: 0.13 },
  bosporus: { cell: 110323, share: 0.1 }, gibraltar: { cell: 121036, share: 0.09 }, bab: { cell: 173359, share: 0.08 }, sund: { cell: 76980, share: 0.05 },
};
/**
 * Auf der groben Karte liegt an fünf Nadelöhren Land im Weg: Ohne diese Zellen wären Mittelmeer, Schwarzes und Rotes Meer
 * abgeschlossene Becken. Truppen auf See und Flotten fahren hindurch, solange der Besitzer der Meerenge sie lässt.
 */
export const GATES: Partial<Record<StraitId, readonly number[]>> = {
  gibraltar: [121035, 121036], bosporus: [111217], suez: [132831, 133731, 134631, 137331, 139132, 140033], panama: [181151], bab: [173358],
};
const GATE = new Map((Object.entries(GATES) as [StraitId, number[]][]).flatMap(([id, l]) => l.map((c) => [c, id] as const)));
export const gateAt = (s: GameState, cell: number): StraitId | undefined => (hasStraits(s) ? GATE.get(cell) : undefined);
/** Lässt der Besitzer der Meerenge die Truppen dieses Landes durch? */
export function gateOpen(s: GameState, id: StraitId, who: number): boolean {
  const o = straitOwner(s, id);
  return o < 0 || o === who || linked(s, o, who) || !(atWar(s, o, who) || isShut(s, id, who));
}
export const STRAIT_IDS = Object.keys(STRAITS) as StraitId[];
export const STRAIT_TOLL = 0.007, STRAIT_CAP = 0.4, STRAIT_LOSS = 0.06, STRAIT_LOSS_MAX = 0.15;
export const STRAIT_MODES: Record<StraitMode, number> = { free: 0, toll: 1, high: 2 };
export const STRAIT_HATE = -60, STRAIT_CALM = -45, STRAIT_BAR_REL = -25, STRAIT_BAR_THREAT = 3, STRAIT_WAIT = 60;
const STEP = 5, MONTH = 30, NEAR = 20, FAR = 140, LEAST = 0.15, FRIEND = 40;

export const hasStraits = (s: GameState): boolean => !!s.cities && s.W === 900 && s.H === 450;
export const straitOwner = (s: GameState, id: StraitId): number => { const o = s.owner[STRAITS[id].cell]; return o === NONE ? -1 : o; };
export const straitsOf = (s: GameState, c: number): StraitId[] => (hasStraits(s) ? STRAIT_IDS.filter((id) => straitOwner(s, id) === c) : []);
export const straitMode = (s: GameState, id: StraitId): StraitMode => (straitOwner(s, id) === s.player ? s.straits?.rule?.[id]?.mode ?? 'toll' : 'toll');
/** Wie sehr ein Land die Meerenge braucht (0,15 … 1): je näher, desto mehr. */
export function straitNeed(s: GameState, id: StraitId, c: number): number {
  return Math.max(LEAST, Math.min(1, 1 - (cellDistance(s.countries[c].capital, STRAITS[id].cell, s.W) - NEAR) / FAR));
}
/** Einkommen, das `c` verliert, wenn ihm die Meerenge versperrt ist. */
export const straitLoss = (s: GameState, id: StraitId, c: number): number => STRAIT_LOSS * straitNeed(s, id, c);
/** Ist die Meerenge für dieses Land gesperrt? Gilt seit dem letzten Abgleich. */
export const isShut = (s: GameState, id: StraitId, c: number): boolean => !!s.straits?.shut[id]?.includes(c);
function barred(s: GameState, id: StraitId, by: number, c: number): boolean {
  if (atWar(s, by, c)) return true;
  const pass = c === s.player ? s.straits!.pass?.[id] : undefined;
  if (pass && pass.by === by && pass.until > s.day) return false;
  if (by === s.player && (s.straits!.stop?.[id]?.[c] ?? 0) > s.day) return !linked(s, by, c);
  if (by === s.player) return !!s.straits!.rule?.[id]?.bar?.includes(c) && !linked(s, by, c);
  // Die meisten Paare scheiden schon an der Beziehung aus; Bündnisse nachzuschlagen ist teuer
  const r = relation(s, by, c);
  return (r <= STRAIT_HATE || (r <= STRAIT_CALM && isShut(s, id, c))) && !linked(s, by, c); // erst bei deutlicher Entspannung wieder offen
}
/** Zoll am Tag für den Besitzer; kleine Länder können nicht beliebig viel daraus machen. `base`: übriges Einkommen. */
export function straitToll(s: GameState, id: StraitId, base: number, mode = straitMode(s, id)): number {
  return Math.min(STRAIT_CAP * Math.max(0, base) * STRAIT_MODES[mode], STRAIT_TOLL * STRAITS[id].share * STRAIT_MODES[mode] * (s.straits?.flow[id] ?? 0));
}
/** Zoll und Einbußen aller Länder verbuchen (cities.ts). */
export function straitIncome(s: GameState): void {
  if (!s.straits || !hasStraits(s)) return;
  for (const id of STRAIT_IDS) {
    const o = straitOwner(s, id);
    if (o < 0 || !s.countries[o].alive) continue;
    const x = s.stats[o], base = x.income - (x.toll ?? 0), v = Math.max(0, Math.min(straitToll(s, id, base), STRAIT_CAP * base * 2 - (x.toll ?? 0)));
    x.toll = (x.toll ?? 0) + v;
    x.income += v;
  }
}
export function straitStep(s: GameState): void {
  if (!hasStraits(s) || s.day % STEP) return;
  const x = (s.straits ??= { own: {}, shut: {}, flow: {} }), p = s.player, first = !Object.keys(x.own).length;
  const alive = s.countries.filter((c) => c.alive), world = alive.reduce((n, c) => n + Math.max(0, s.stats[c.id].income), 0), loss: Record<number, number> = {};
  for (const id of STRAIT_IDS) {
    const o = straitOwner(s, id), was = x.own[id];
    if (o !== was) {
      x.own[id] = o;
      if (x.rule?.[id] && o !== p) delete x.rule[id];
      if (!first && o >= 0) s.events.push({ type: 'strait', how: o === p ? 'got' : was === p ? 'lost' : 'taken', id, by: o });
    }
    const old = p >= 0 && isShut(s, id, p), shut = o < 0 ? [] : alive.filter((c) => c.id !== o && barred(s, id, o, c.id)).map((c) => c.id);
    x.shut[id] = shut;
    if (p >= 0 && !first && o !== p && was !== p && shut.includes(p) !== old) s.events.push({ type: 'strait', how: old ? 'open' : 'shut', id, by: o });
    let gone = 0;
    for (const c of shut) { loss[c] = Math.min(STRAIT_LOSS_MAX, (loss[c] ?? 0) + straitLoss(s, id, c)); gone += Math.max(0, s.stats[c].income); }
    x.flow[id] = Math.max(0, world - gone);
  }
  x.loss = loss;
  if (s.day % MONTH || p < 0) return;
  for (const id of straitsOf(s, p)) {
    const mode = straitMode(s, id), bar = x.rule?.[id]?.bar ?? [];
    for (const c of alive) {
      if (c.id === p) continue;
      if (bar.includes(c.id)) addRelation(s, p, c.id, -2);
      else if (mode !== 'toll' && straitNeed(s, id, c.id) >= 0.5 && (mode === 'high' || relation(s, p, c.id) < FRIEND)) addRelation(s, p, c.id, mode === 'high' ? (allied(s, p, c.id) ? -0.5 : -1) : 1);
    }
    if (mode === 'high') addThreat(s, p, 0.5);
  }
}
export const straitWait = (s: GameState, id: StraitId): number => { const at = s.straits?.rule?.[id]?.at; return at !== undefined && at + STRAIT_WAIT > s.day ? at + STRAIT_WAIT : 0; };
const rule = (s: GameState, id: StraitId) => (((s.straits ??= { own: {}, shut: {}, flow: {} }).rule ??= {})[id] ??= { mode: 'toll' });
export function setStrait(s: GameState, id: StraitId, mode: StraitMode): boolean {
  if (!(id in STRAITS) || !(mode in STRAIT_MODES) || !hasStraits(s) || straitOwner(s, id) !== s.player || straitMode(s, id) === mode || straitWait(s, id)) return false;
  Object.assign(rule(s, id), { mode, at: s.day });
  return true;
}
export const canBar = (s: GameState, id: StraitId, c: number): boolean =>
  id in STRAITS && hasStraits(s) && s.player >= 0 && straitOwner(s, id) === s.player && c !== s.player && !!s.countries[c]?.alive && !linked(s, s.player, c) && !atWar(s, s.player, c);
export function barStrait(s: GameState, id: StraitId, c: number, on: boolean): boolean {
  if (!canBar(s, id, c)) return false;
  const r = rule(s, id), bar = r.bar ?? [];
  if (bar.includes(c) === on) return false;
  r.bar = on ? [...bar, c] : bar.filter((q) => q !== c);
  if (on) { addRelation(s, s.player, c, STRAIT_BAR_REL); addThreat(s, s.player, STRAIT_BAR_THREAT); }
  return true;
}
