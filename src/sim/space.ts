// Wettlauf ins All (nur Spieler): Sobald ein Land die Luftfahrt beherrscht, tritt es gegen eine andere Großmacht an. Vier Etappen
// führen vom ersten Satelliten bis zur Mondlandung. Vor jedem Start wägt der Spieler ab: noch ein Test, fremde Pläne, ein
// Partner oder sofort los? Wer wartet, wird überholt, wer hetzt, riskiert ein Unglück.

import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { openLander } from './lander';
import type { Fx } from './mods';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, updateStats } from './state';
import { hasTech } from './tech';
import type { GameState, SpaceAct } from './types';

export const STAGES = ['sat', 'human', 'lab', 'moon'] as const;
export const SPACE_FIRST = 730, SPACE_PLAN = [10, 13, 16, 20], BUILD_NORMAL = 150, BUILD_RUSH = 90, RUSH_COST = 1.6, RUSH_RISK = 0.12;
export const TEST_DAYS = 30, TEST_COST = 4, TEST_GAIN = [0.12, 0.08, 0.05], STEAL_COST = 5, STEAL_ODDS = 0.6, STEAL_GAIN = 0.15, STEAL_REL = -15, JOINT_REL = 25, JOINT_GAIN = 0.18, JOINT_BOND = 15;
export const FIRST_STAB = 8, SECOND_STAB = 3, WRECK_DAYS = 40, GRIEF_STAB = -6, HUSH_ODDS = 0.55, HUSH_STAB = -15, HALT_STAB = -2, HALT_DAYS = 365;
const BASE_RISK = [0.35, 0.4, 0.44, 0.52], FOE_GAP = [205, 240, 270, 330], MIN_RISK = 0.03, LEARN = 0.08, TECH_GAIN = 0.05;
/** Countdown: drei Anzeigen, bei denen es auf den richtigen Augenblick ankommt. Grün, gelb oder rot ändert das Risiko. */
export const COUNT_STEPS = 3, COUNT_GAIN = [-0.03, 0.01, 0.05], COUNT_WIDE = [28, 24, 20], COUNT_SOFT = 12, COUNT_SPEED = [1.3, 1.7, 2.1];
const HELP = ['missiles', 'digital', 'satellite', 'automation', 'ai', 'station'];
/** Dauerhafter Nutzen je Etappe, für den Ersten der Welt ganz, für den Zweiten oder mit Partner halb. */
export const STAGE_FX: readonly Fx[] = [{ research: 0.03, spy: 0.04 }, { stab: 3 }, { research: 0.06 }, { income: 0.04, stab: 4 }];

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function roll(s: GameState, k: number): number {
  let h = Math.imul(s.day + 0x7a31 + k * 1013, 0x9e3779b1) ^ Math.imul((s.relSeed ?? 0) + s.player * 17 + 3, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const active = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Wartet das Programm auf eine Entscheidung? */
export const spaceOpen = (s: GameState): boolean => active(s) && !!s.space && ['offer', 'plan', 'pad', 'wreck'].includes(s.space.phase);
export const manned = (i: number): boolean => i === 1 || i === 3;
export function launchRisk(s: GameState): number {
  const x = s.space!, tech = HELP.filter((id) => hasTech(s, s.player, id)).length;
  return Math.max(MIN_RISK, Math.min(0.9, BASE_RISK[Math.min(3, x.at)] + (x.rush ? RUSH_RISK : 0) - TECH_GAIN * tech - x.gain - LEARN * x.fails - (x.count ?? []).reduce((n, v) => n + COUNT_GAIN[v], 0)));
}
export const testGain = (s: GameState): number => TEST_GAIN[s.space!.tests] ?? 0.03;
/** Freundliches Land mit der größten Wirtschaft, das mitfliegen würde, oder -1. */
export function partner(s: GameState): number {
  const p = s.player, l = s.countries.filter((c) => c.alive && c.id !== p && c.id !== s.space?.foe && !atWar(s, p, c.id) && relation(s, p, c.id) >= JOINT_REL);
  return l.reduce((b, c) => (b < 0 || s.stats[c.id].income > s.stats[b].income ? c.id : b), -1);
}
export function spaceCost(s: GameState, a: SpaceAct): number {
  const d = SPACE_PLAN[Math.min(3, s.space?.at ?? 0)];
  return inc(s) * (a === 'go' ? d : a === 'rush' ? d * RUSH_COST : a === 'test' ? TEST_COST : a === 'steal' ? STEAL_COST : 0);
}
const ACTS: Record<string, readonly SpaceAct[]> = { offer: ['go', 'rush', 'no', 'shut', 'open'], plan: ['go', 'rush', 'shut', 'open'], pad: ['launch', 'test', 'steal', 'joint', 'shut', 'open'], wreck: ['mourn', 'hush', 'halt'] };
export function spaceBlock(s: GameState, a: SpaceAct): '' | 'gold' | 'used' | 'none' {
  const x = s.space;
  if (!x || !ACTS[x.phase]?.includes(a)) return 'none';
  if (a === 'steal') { if (x.foe < 0) return 'none'; if (x.stolen) return 'used'; }
  if (a === 'joint') { if (x.joint !== undefined) return 'used'; if (partner(s) < 0) return 'none'; }
  const c = spaceCost(s, a);
  return c && s.countries[s.player].treasury < c ? 'gold' : '';
}
export const countOpen = (s: GameState): boolean => spaceOpen(s) && s.space!.phase === 'pad';
/** Grüner Bereich der nächsten Anzeige und der gelbe Saum darum, auf einer Skala bis 100. */
export function countZone(s: GameState): [number, number, number] {
  const i = Math.min(COUNT_STEPS - 1, s.space!.count?.length ?? 0), w = COUNT_WIDE[i], lo = Math.round(22 + roll(s, 40 + i) * (56 - w));
  return [lo, lo + w, COUNT_SOFT];
}
export const countScore = (z: readonly number[], v: number): 0 | 1 | 2 => (v >= z[0] && v <= z[1] ? 2 : v >= z[0] - z[2] && v <= z[1] + z[2] ? 1 : 0);
export function countHit(s: GameState, v: number): boolean {
  if (!countOpen(s) || !Number.isFinite(v) || (s.space!.count?.length ?? 0) >= COUNT_STEPS) return false;
  const n = countScore(countZone(s), v);
  (s.space!.count ??= []).push(n);
  return true;
}
const tell = (s: GameState, how: Extract<GameState['events'][number], { type: 'space' }>['how'], stage: number, by?: number) => s.events.push({ type: 'space', how, stage, by });

export function meetSpace(s: GameState, a: SpaceAct): boolean {
  if (!spaceOpen(s) || spaceBlock(s, a)) return false;
  const x = s.space!, p = s.player, k = s.countries[p];
  if (a === 'shut' || a === 'open') { x.shut = a === 'shut'; return true; }
  k.treasury -= spaceCost(s, a);
  if (a === 'no') { delete s.space; s.spaceOff = true; return true; }
  if (a === 'go' || a === 'rush') {
    if (x.phase === 'offer') { x.foeNext = s.day + foeGap(s, 0); tell(s, 'start', x.at, x.foe); }
    x.rush = a === 'rush'; x.phase = 'build'; x.from = s.day; x.until = s.day + (x.rush ? BUILD_RUSH : BUILD_NORMAL);
    x.gain = 0; x.tests = 0; delete x.count; delete x.stolen; delete x.joint;
  } else if (a === 'test') { x.gain += testGain(s); x.tests++; delete x.count; x.phase = 'build'; x.from = s.day; x.until = s.day + TEST_DAYS; }
  else if (a === 'steal') {
    x.stolen = roll(s, 2) < STEAL_ODDS ? 'yes' : 'caught';
    if (x.stolen === 'yes') x.gain += STEAL_GAIN; else addRelation(s, p, x.foe, STEAL_REL);
  } else if (a === 'joint') { x.joint = partner(s); x.gain += JOINT_GAIN; addRelation(s, p, x.joint, JOINT_BOND); }
  else if (a === 'launch') launch(s);
  else {
    if (a === 'mourn') { addStab(s, p, GRIEF_STAB); x.fails++; }
    else if (a === 'halt') addStab(s, p, HALT_STAB);
    else { const ok = roll(s, 3) < HUSH_ODDS; if (!ok) addStab(s, p, HUSH_STAB); tell(s, ok ? 'hushed' : 'leak', x.at); }
    x.phase = a === 'halt' ? 'rest' : 'plan'; x.until = s.day + HALT_DAYS; s.asked = s.day;
  }
  delete x.shut;
  updateStats(s);
  return true;
}
function launch(s: GameState): void {
  const x = s.space!, p = s.player, i = x.at, fail = roll(s, 1) < launchRisk(s);
  if (fail) {
    x.shut = false;
    tell(s, manned(i) ? 'wreck' : 'burst', i);
    if (manned(i)) { x.phase = 'wreck'; x.until = s.day + WRECK_DAYS; } else { x.fails++; x.phase = 'plan'; }
    s.asked = s.day;
    return;
  }
  const first = x.foeAt <= i, full = first && x.joint === undefined; // mit Partner wird der Ruhm geteilt
  x.won.push(full ? 1 : 2); x.at++; x.fails = 0;
  addStab(s, p, full ? FIRST_STAB : SECOND_STAB);
  if (first) bump(s, 'firsts');
  tell(s, first ? 'first' : 'second', i);
  if (i === 3) openLander(s); // die letzten Kilometer fliegt der Spieler selbst
  x.phase = x.at >= STAGES.length ? 'done' : 'rest';
  x.until = s.day + 30;
}
/** Tage bis zur nächsten Etappe des Gegners: reiche und kluge Länder sind schneller, etwas Glück gehört dazu. */
const foeGap = (s: GameState, i: number): number => Math.round((FOE_GAP[i] ?? 0) * (0.8 + 0.5 * roll(s, 5 + i)));
/** Wie weit ein Teilnehmer ist, 0 bis 1. */
export const spaceTrack = (s: GameState, who: 'me' | 'foe'): number => {
  const x = s.space!, part = who === 'me' ? (x.phase === 'build' ? 0.7 * (s.day - x.from!) / Math.max(1, x.until - x.from!) : x.phase === 'pad' ? 0.8 : 0) : x.foeAt >= 4 || !x.foeNext ? 0 : Math.max(0, Math.min(0.95, 1 - (x.foeNext - s.day) / FOE_GAP[x.foeAt]));
  return Math.min(1, ((who === 'me' ? x.at : x.foeAt) + part) / STAGES.length);
};
function rivalFor(s: GameState): number {
  const p = s.player, l = s.countries.filter((c) => c.alive && c.id !== p && c.overlord !== p && relation(s, p, c.id) < 40).map((c) => c.id).sort((a, b) => s.stats[b].income - s.stats[a].income || a - b).slice(0, 4);
  return l.sort((a, b) => relation(s, p, a) - relation(s, p, b) || a - b)[0] ?? -1;
}
export function spaceStep(s: GameState): void {
  if (!s.cities || !active(s)) return;
  const x = s.space;
  if (!x) {
    if (s.spaceOff || s.day < SPACE_FIRST || !hasTech(s, s.player, 'flight') || !quiet(s)) return;
    const foe = rivalFor(s);
    if (foe < 0) return;
    s.space = { at: 0, phase: 'offer', until: 0, foe, foeAt: 0, foeNext: 0, won: [], fails: 0, gain: 0, tests: 0 };
    s.asked = s.day;
    tell(s, 'offer', 0, foe);
    return;
  }
  // Geht der Gegner unter, nimmt der nächste seine Stelle ein
  if (x.foe >= 0 && !s.countries[x.foe].alive) x.foe = rivalFor(s);
  if (x.foe >= 0 && x.foeNext && x.foeAt < STAGES.length && s.day >= x.foeNext) {
    if (roll(s, 9) < 0.22) { x.foeNext = s.day + 100; tell(s, 'foeFail', x.foeAt, x.foe); }
    else {
      const first = x.at <= x.foeAt;
      tell(s, first ? 'foeFirst' : 'foeSecond', x.foeAt, x.foe);
      x.foeAt++; x.foeNext = s.day + foeGap(s, x.foeAt);
    }
  }
  if (x.phase === 'build' && s.day >= x.until) { x.phase = 'pad'; s.asked = s.day; tell(s, 'pad', x.at); }
  else if (x.phase === 'rest' && s.day >= x.until && quiet(s)) { x.phase = 'plan'; s.asked = s.day; }
  else if (x.phase === 'wreck' && s.day >= x.until) meetSpace(s, 'mourn');
}
export function spaceFx(s: GameState): Fx[] {
  return (s.space?.won ?? []).map((w, i) => (w === 1 ? STAGE_FX[i] : Object.fromEntries(Object.entries(STAGE_FX[i]).map(([k, v]) => [k, v! / 2]))));
}
