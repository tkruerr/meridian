// Expedition zum Südpol (nur Spieler): Sein Team läuft gegen das eines anderen Landes um die Wette über das Eis. Alle zehn Tage
// kommt es voran, verbraucht Vorräte und Kraft, und unterwegs verlangt das Eis Entscheidungen. Wer hetzt, dem gehen Vorräte und
// Kräfte aus. Am Pol bestimmt der Spieler, was aus der Antarktis wird.

import { bump } from './counters';
import { addRelation, addThreat } from './diplomacy';
import type { Fx } from './mods';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { GameState, PolarAct, PolarCard, PolarPick } from './types';

export const POLAR_FROM = 600, POLAR_AGAIN = 1095, POLAR_LEG = 10, POLAR_BIG = { pay: 40, food: 120 }, POLAR_SMALL = { pay: 22, food: 90 };
export const PACE = { steady: { at: 9, food: -8, team: 0 }, fast: { at: 13, food: -14, team: -11 } } as const;
export const POLAR_HALF = 0.5, POLAR_WORLD = 10, POLAR_STAB = 6, POLAR_ANGER = 10, POLAR_SAVED = 15, POLAR_FAIL = -4, BRIDGE_ODDS = 0.55, DEPOT_ODDS = 0.6, POLAR_NEWS = 8, POLAR_FOE = 7;
export const POLAR_FX: Record<PolarPick, Fx> = { station: { research: 0.08 }, mine: { income: 0.06 }, treaty: { stab: 4 } };
export const POLAR_PICKS = Object.keys(POLAR_FX) as PolarPick[];
type Gain = { at?: number; food?: number; team?: number };
/** Wirkung je Antwort: erste und zweite Wahl; bad gilt, wenn das Wagnis misslingt. */
export const POLAR_CARDS: Record<PolarCard, { opt: [Gain, Gain]; odds?: [number, number]; bad?: Gain }> = {
  storm: { opt: [{ food: -10, team: 6 }, { at: 4, team: -28 }] },
  gap: { opt: [{ at: -6 }, { at: 5 }], odds: [1, BRIDGE_ODDS], bad: { team: -28, food: -16 } },
  camp: { opt: [{ food: -14, team: 8 }, { at: 4, team: -14 }] },
  depot: { opt: [{ food: 12 }, { food: 28 }], odds: [1, DEPOT_ODDS], bad: { food: 28, team: -24 } },
  sick: { opt: [{ at: -3, food: -6, team: 24 }, { team: -26 }] },
  radio: { opt: [{ at: -4 }, { team: 7 }] },
};
export const CARD_IDS = Object.keys(POLAR_CARDS) as PolarCard[];

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function roll(s: GameState, k: number): number {
  let h = Math.imul(s.day + 0x51d7 + k * 877, 0x9e3779b1) ^ Math.imul((s.relSeed ?? 0) + s.player * 13 + 7, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const alive = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const polarOpen = (s: GameState): boolean => alive(s) && !!s.polar && (s.polar.phase === 'offer' || s.polar.phase === 'pole' || !!s.polar.card);
export const polarPay = (s: GameState, big: boolean): number => (big ? POLAR_BIG : POLAR_SMALL).pay * inc(s);
export function polarBlock(s: GameState, a: PolarAct): '' | 'none' | 'gold' {
  const x = s.polar;
  if (!x || !alive(s)) return 'none';
  if (a === 'big' || a === 'small') return x.phase !== 'offer' ? 'none' : s.countries[s.player].treasury < polarPay(s, a === 'big') ? 'gold' : '';
  if (a === 'no') return x.phase === 'offer' ? '' : 'none';
  if (a === 'steady' || a === 'fast') return x.phase === 'way' && x.pace !== a ? '' : 'none';
  if (a === 0 || a === 1) return x.phase === 'way' && x.card ? '' : 'none';
  return x.phase === 'pole' && a in POLAR_FX ? '' : 'none';
}
const tell = (s: GameState, how: 'offer' | 'go' | 'card' | 'good' | 'bad' | 'pole' | 'second' | 'fail' | 'done', foe = s.polar!.foe): void => { s.events.push({ type: 'polar', how, foe }); };
function apply(s: GameState, g: Gain): void {
  const x = s.polar!;
  x.at = Math.max(0, x.at + (g.at ?? 0));
  x.food = Math.max(0, x.food + (g.food ?? 0));
  x.team = Math.max(0, Math.min(100, x.team + (g.team ?? 0)));
}
/** Ist jemand angekommen oder am Ende? */
function settle(s: GameState): void {
  const x = s.polar!, p = s.player;
  if (x.at >= 100) {
    x.at = 100;
    delete x.card;
    x.phase = 'pole';
    x.first = x.foeAt < 100;
    if (x.first) { bump(s, 'polar'); addStab(s, p, POLAR_STAB); }
    tell(s, x.first ? 'pole' : 'second');
  } else if (x.food <= 0 || x.team <= 0) {
    // Das andere Team holt unseres aus dem Eis
    if (s.countries[x.foe].alive) addRelation(s, p, x.foe, POLAR_SAVED);
    addStab(s, p, POLAR_FAIL);
    tell(s, 'fail');
    delete s.polar;
    s.polarNext = s.day + POLAR_AGAIN;
  }
}
// ---------- Die Schneebrücke: vier Reihen mit je drei Platten; der Kundschafter zeigt den Weg, der Spieler geht ihn aus dem Gedächtnis ----------
export const BRIDGE_ROWS = 4, BRIDGE_MISS = 2, BRIDGE_BEST = 3;
export const bridgeOpen = (s: GameState): boolean => alive(s) && s.polar?.phase === 'way' && s.polar.card === 'gap';
export const bridgePath = (s: GameState): number[] => { const x = s.polar!; return Array.from({ length: BRIDGE_ROWS }, (_, i) => { let h = Math.imul(x.next * 29 + x.foe * 7 + i * 911, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) % 3; }); };
export const bridgeMiss = (s: GameState): number => { const p = bridgePath(s); return (s.polar!.bridge ?? []).filter((l, i) => l !== p[i]).length; };
/** Ein Schritt auf die Platte lane der nächsten Reihe; beim zweiten Fehltritt bricht die Brücke, am Ende ist das Team drüben. */
export function bridgeStep(s: GameState, lane: number): boolean {
  if (!bridgeOpen(s) || (lane !== 0 && lane !== 1 && lane !== 2)) return false;
  const l = (s.polar!.bridge ??= []); l.push(lane);
  return bridgeMiss(s) < BRIDGE_MISS && l.length < BRIDGE_ROWS ? true : polarAct(s, 1);
}
export function polarAct(s: GameState, a: PolarAct): boolean {
  if (polarBlock(s, a)) return false;
  const x = s.polar!, p = s.player, k = s.countries[p];
  if (a === 'no') { delete s.polar; s.polarNext = s.day + POLAR_AGAIN; return true; }
  if (a === 'steady' || a === 'fast') { x.pace = a; return true; }
  if (a === 'big' || a === 'small') {
    k.treasury -= polarPay(s, a === 'big');
    x.food = (a === 'big' ? POLAR_BIG : POLAR_SMALL).food;
    x.phase = 'way';
    x.next = s.day + POLAR_LEG;
    tell(s, 'go');
    return true;
  }
  if (a === 0 || a === 1) {
    const id = x.card!, c = POLAR_CARDS[id], walked = id === 'gap' && a === 1 && x.bridge ? bridgeMiss(s) < BRIDGE_MISS : undefined, lucky = walked ?? (!c.odds || roll(s, x.seen.length) < c.odds[a]);
    if (walked && !bridgeMiss(s)) x.at += BRIDGE_BEST;
    delete x.card; delete x.bridge;
    apply(s, lucky ? c.opt[a] : c.bad!);
    if (id === 'camp' && a === 0) addRelation(s, p, x.foe, POLAR_SAVED);
    if (id === 'radio' && a === 0) k.treasury += POLAR_NEWS * inc(s);
    if (c.odds && a === 1) tell(s, lucky ? 'good' : 'bad');
    x.next = s.day + POLAR_LEG;
    settle(s);
    return true;
  }
  x.phase = 'done';
  x.pick = a;
  if (a === 'treaty') for (const c of s.countries) if (c.alive && c.id !== p && !atWar(s, p, c.id)) addRelation(s, p, c.id, x.first ? POLAR_WORLD : POLAR_WORLD / 2);
  if (a === 'mine') addThreat(s, p, POLAR_ANGER);
  tell(s, 'done');
  updateStats(s);
  return true;
}
export function polarStep(s: GameState): void {
  const p = s.player, x = s.polar;
  if (!s.cities || p < 0) return;
  if (!x) {
    if (s.day < POLAR_FROM || s.day % 15 !== 4 || (s.polarNext ?? 0) > s.day || !alive(s) || !quiet(s) || enemiesOf(s, p).length || s.countries[p].treasury < polarPay(s, false)) return;
    // Gegner ist eines der reichsten Länder, jedes Mal ein anderes
    const rich = s.countries.filter((c) => c.alive && c.id !== p && c.overlord < 0).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income || a.id - b.id).slice(0, 8);
    if (!rich.length) return;
    s.polar = { phase: 'offer', foe: rich[Math.floor(roll(s, 3) * rich.length)].id, at: 0, foeAt: 0, food: 0, team: 100, pace: 'steady', next: 0, seen: [] };
    tell(s, 'offer');
    return;
  }
  if (!alive(s)) { delete s.polar; return; }
  if (x.phase !== 'way' || s.day < x.next || x.card) return;
  x.next = s.day + POLAR_LEG;
  const g = PACE[x.pace];
  apply(s, g);
  if (x.foeAt < 100) { x.foeAt = Math.min(100, x.foeAt + POLAR_FOE + 5 * roll(s, 9)); if (x.foeAt >= 100 && x.at < 100) s.events.push({ type: 'polar', how: 'lost', foe: x.foe }); }
  settle(s);
  if (!s.polar || s.polar.phase !== 'way') return;
  x.legs = (x.legs ?? 0) + 1;
  if (x.legs % 2) return;
  const left = CARD_IDS.filter((id) => !x.seen.includes(id) && (id !== 'camp' || Math.abs(x.at - x.foeAt) < 25));
  if (!left.length) return;
  x.card = left[Math.floor(roll(s, 5) * left.length)];
  x.seen.push(x.card);
  tell(s, 'card');
}
/** Dauerhafter Nutzen: für den Ersten am Pol ganz, für den Zweiten halb. */
export function polarFx(s: GameState): Fx {
  const x = s.polar!;
  return x.pick ? Object.fromEntries(Object.entries(POLAR_FX[x.pick]).map(([k, v]) => [k, v! * (x.first ? 1 : POLAR_HALF)])) : {};
}
/** Spalte der Karte, an der die Teams an Land gehen. */
export const polarCoast = (s: GameState): { col: number; row: number } => {
  const { W, H } = s, col = Math.round(W * 0.53);
  let row = H - 1;
  while (row > H * 0.8 && s.terrain[(row - 1) * W + col] !== 0) row--;
  return { col, row };
};
