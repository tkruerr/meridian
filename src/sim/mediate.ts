// Vermitteln (nur Spieler): In einem Krieg zwischen zwei anderen Ländern lädt er beide Seiten an einen Tisch. Er schlägt vor,
// was mit dem besetzten Land geschieht, und hilft mit Druck, Gold oder Friedenstruppen nach. Stimmen beide zu, ist Frieden.

import { heldCoreOf, makePeace, returnLand, standsBy } from './actions';
import { styleOf } from './ai-style';
import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { addStab } from './realm';
import { findWar, hasTruce, lacks, updateGeography, updateStats } from './state';
import type { GameState, MediateMove, MediateTerms } from './types';

export const TALK_DAYS = 30, TALK_GAP = 200, TALK_MOVES = 3, TALK_COST = 5, TALK_NEED = 50, TALK_MIN_REL = -45;
export const PRESS_REL = -12, PRESS_THREAT = 3, PAY_DAYS = 25, PAY_WILL = 20, TROOP_SHARE = 0.2, TROOP_WILL = 14, TROOP_YEARS = 5;
export const FRIEND_BIG = 30, FRIEND_SMALL = 5, FRIEND_EVEN = 16, DONE_THREAT = -6, DONE_STAB = 4, THANKS_DAYS = 12;
export const TERMS: readonly MediateTerms[] = ['status', 'split', 'hold'];
const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export const talkCost = (s: GameState): number => inc(s, s.player) * TALK_COST;
export function talkBlock(s: GameState, a: number, b: number): '' | 'impossible' | 'open' | 'wait' | 'relation' | 'gold' {
  const p = s.player, k = s.countries[p];
  if (!s.cities || p < 0 || !k?.alive || s.exile || a === p || b === p || !findWar(s, a, b)) return 'impossible';
  for (const c of [a, b]) if (!s.countries[c].alive || s.countries[c].overlord === p || k.overlord === c) return 'impossible';
  if (s.talks) return 'open';
  if ((s.talksNext ?? 0) > s.day) return 'wait';
  if (Math.min(relation(s, p, a), relation(s, p, b)) < TALK_MIN_REL) return 'relation';
  return lacks(s, p, talkCost(s)) ? 'gold' : '';
}
/** Gegner von `c`, mit denen sich ein Gespräch lohnt. */
export const talkWars = (s: GameState, c: number): number[] => s.wars.filter((w) => (w.a === c || w.b === c) && talkBlock(s, w.a, w.b) !== 'impossible').map((w) => (w.a === c ? w.b : w.a));
export const talksOpen = (s: GameState): boolean => !!s.talks && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export function startTalks(s: GameState, a: number, b: number): boolean {
  if (talkBlock(s, a, b)) return false;
  s.countries[s.player].treasury -= talkCost(s);
  s.talks = { a, b, terms: 'status', until: s.day + TALK_DAYS, moves: 0, plusA: 0, plusB: 0 };
  s.talksNext = s.day + TALK_GAP;
  s.asked = s.day;
  return true;
}
/** Vorteil von `c` beim besetzten Land, −1 (verliert viel) bis 1. */
function landEdge(s: GameState, c: number, e: number): number {
  const w = findWar(s, c, e)!;
  return clamp((heldCoreOf(s, c, e) - heldCoreOf(s, e, c)) / Math.max(20, 0.4 * Math.min(w.cellsA0, w.cellsB0)), -1, 1);
}
/** Bereitschaft von `c` zum Frieden unter diesen Bedingungen, 0 bis 100. Ab TALK_NEED stimmt das Land zu. */
export function talkWill(s: GameState, c: number, terms: MediateTerms = s.talks!.terms): number {
  const x = s.talks!, e = c === x.a ? x.b : x.a, w = findWar(s, c, e);
  if (!w) return 0;
  const k = s.countries[c], edge = landEdge(s, c, e), power = clamp(Math.log2((s.stats[c].armyStrength + 1000) / (s.stats[e].armyStrength + 1000)), -2, 2);
  let v = 30 + 45 * (k.weary ?? 0) + Math.min(20, (s.day - w.start) / 25) + relation(s, s.player, c) / 6 - 9 * power;
  v += terms === 'hold' ? 26 * edge : terms === 'status' ? -32 * edge : -4 * Math.abs(edge);
  const style = styleOf(s, c);
  if (style === 'conqueror') v -= 8; else if (style === 'trader') v += 8;
  if (standsBy(s, w, c)) v -= 15;
  return Math.round(clamp(v + (c === x.a ? x.plusA : x.plusB), 0, 100));
}
export const pressWill = (s: GameState, c: number): number => Math.round(clamp(12 + 9 * Math.log2((s.stats[s.player].armyStrength + 1000) / (s.stats[c].armyStrength + 1000)), 0, 30));
/** Jede weitere Zahlung an dieselbe Seite kostet das Doppelte. */
export const payCostTalk = (s: GameState, c: number): number => Math.max(inc(s, c), inc(s, s.player)) * PAY_DAYS * 2 ** ((c === s.talks!.a ? s.talks!.paidA : s.talks!.paidB) ?? 0);
export const troopMen = (s: GameState): number => s.stats[s.player].manpowerCap * TROOP_SHARE;
export function moveBlock(s: GameState, m: MediateMove, on: number): '' | 'done' | 'gold' | 'men' | 'weak' {
  const x = s.talks!, k = s.countries[s.player];
  if (x.moves >= TALK_MOVES) return 'done';
  if (m === 'troops') return x.troops ? 'done' : k.manpower < troopMen(s) ? 'men' : '';
  if (m === 'pay') return k.treasury < payCostTalk(s, on) ? 'gold' : '';
  return pressWill(s, on) < 3 ? 'weak' : '';
}
function move(s: GameState, m: MediateMove, on: number): boolean {
  const x = s.talks!, p = s.player, k = s.countries[p];
  if (!['press', 'pay', 'troops'].includes(m) || (m !== 'troops' && on !== x.a && on !== x.b) || moveBlock(s, m, on)) return false;
  const add = (v: number, c: number) => { if (c === x.a) x.plusA += v; else x.plusB += v; };
  if (m === 'press') { add(pressWill(s, on), on); addRelation(s, p, on, PRESS_REL); k.threat = Math.min(100, k.threat + PRESS_THREAT); }
  else if (m === 'pay') { const v = payCostTalk(s, on); k.treasury -= v; s.countries[on].treasury += v; add(PAY_WILL, on); if (on === x.a) x.paidA = (x.paidA ?? 0) + 1; else x.paidB = (x.paidB ?? 0) + 1; }
  else { k.manpower -= troopMen(s); add(TROOP_WILL, x.a); add(TROOP_WILL, x.b); x.troops = true; }
  x.moves++;
  return true;
}
/** Wer mehr fremdes Kernland hält (−1: keiner). */
export function talkHolder(s: GameState): number {
  const { a, b } = s.talks!, d = heldCoreOf(s, a, b) - heldCoreOf(s, b, a);
  return d > 0 ? a : d < 0 ? b : -1;
}
/** Dank der Seite, der die Bedingungen am meisten nützen. */
export function talkThanks(s: GameState, terms: MediateTerms): { to: number; gold: number } {
  const x = s.talks!, h = talkHolder(s), to = h < 0 || terms === 'split' ? -1 : terms === 'hold' ? h : h === x.a ? x.b : x.a;
  return { to, gold: to < 0 ? 0 : Math.min(Math.max(0, s.countries[to].treasury) * 0.3, inc(s, to) * THANKS_DAYS) };
}
export const talkReady = (s: GameState): boolean => talkWill(s, s.talks!.a) >= TALK_NEED && talkWill(s, s.talks!.b) >= TALK_NEED;
function sign(s: GameState): boolean {
  if (!talkReady(s)) return false;
  const x = s.talks!, { a, b, terms } = x, p = s.player, k = s.countries[p], t = talkThanks(s, terms);
  if (terms !== 'hold') {
    const share = terms === 'split' ? 0.5 : 1;
    if (returnLand(s, a, b, share) + returnLand(s, b, a, share)) { updateStats(s); updateGeography(s); }
  }
  makePeace(s, a, b);
  if (x.troops) s.truces.push({ a, b, until: s.day + 365 * TROOP_YEARS });
  for (const c of [a, b]) addRelation(s, p, c, t.to < 0 ? FRIEND_EVEN : c === t.to ? FRIEND_BIG : FRIEND_SMALL);
  if (t.to >= 0) { s.countries[t.to].treasury -= t.gold; k.treasury += t.gold; }
  k.threat = Math.max(0, k.threat + DONE_THREAT);
  addStab(s, p, DONE_STAB);
  bump(s, 'mediated');
  delete s.talks;
  s.events.push({ type: 'talks', how: 'done', a, b });
  return true;
}
export function meetTalks(s: GameState, act: 'terms' | 'sign' | 'leave' | MediateMove, id?: number | MediateTerms): boolean {
  if (!talksOpen(s)) return false;
  if (act === 'sign') return sign(s);
  if (act === 'leave') { s.events.push({ type: 'talks', how: 'fail', a: s.talks!.a, b: s.talks!.b }); delete s.talks; return true; }
  if (act === 'terms') { if (!TERMS.includes(id as MediateTerms)) return false; s.talks!.terms = id as MediateTerms; return true; }
  return move(s, act, typeof id === 'number' ? id : -1);
}
/** Täglich: Endet der Krieg anders oder läuft die Frist ab, ist das Gespräch vorbei. */
export function talksStep(s: GameState): void {
  const x = s.talks;
  if (!x) return;
  if (!talksOpen(s) || !findWar(s, x.a, x.b)) delete s.talks;
  else if (s.day > x.until) meetTalks(s, 'leave');
}
/** Ein Krieg in der Nähe, in dem eine Vermittlung gute Aussichten hätte: für den Hinweis in der Lage. */
export function talkHint(s: GameState): { a: number; b: number } | undefined {
  if (s.player < 0 || s.talks || (s.talksNext ?? 0) > s.day) return undefined;
  const near = s.stats[s.player].neighbors;
  return s.wars.find((w) => s.day - w.start > 60 && (near.includes(w.a) || near.includes(w.b)) && !hasTruce(s, w.a, w.b) && talkBlock(s, w.a, w.b) === '');
}
