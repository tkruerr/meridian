// Startwelt „Kalter Krieg“: Zwei Bünde stehen sich gegenüber, und eine Weltspannung (0…100) sagt, wie nah der große Krieg ist.
// Zwischenfälle, Kriege und Waffen treiben sie hoch, Gespräche senken sie. Bei 100 stürzen sich beide Blöcke aufeinander,
// bei 0 endet der Kalte Krieg im Tauwetter. Solange er kalt bleibt, greifen Bots das andere Lager nicht an.

import { recruitCell } from './actions';
import { ARMY_SIZE } from './balance';
import { addRelation, leagueOf, leaveLeague, linked, openWar, relation } from './diplomacy';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce, rebuildAccessMatrix, updateStats } from './state';
import type { ColdAct, ColdCase, CrisisAct, GameState } from './types';

export const WEST = ['US1', 'GB1', 'FR1', 'DEU', 'ITA', 'CAN'], EAST = ['RUS', 'CH1', 'BLR', 'KA1', 'PRK', 'CU1'];
export const COLD_START = 40, COLD_MID = 45, COLD_BRINK = 75;
const DRIFT = 0.001, CASE_GAP = 60, CASE_SPREAD = 60;
export const COLD_GAP = 100, TALK_DAYS = 14, TALK_HEAT = -9, ARMS_DAYS = 25, ARMS_HEAT = 9, SMEAR_DAYS = 10, SMEAR_HEAT = 4, SMEAR_COH = 14, TALK_REL = 4;
export const THAW_STAB = 10, THAW_DAYS = 60, THAW_REL = 40, HOT_REL = -30;
const WAR_HEAT = 5, CROSS_HEAT = 15, LEAD_HEAT = 40;
/** Zwischenfälle und was sie mit der Spannung machen. */
export const CASES: Record<ColdCase, number> = { plane: 8, missile: 10, shots: 12, defector: 6, games: -9, orbit: -11, wheat: -8 };
const CASE_IDS = Object.keys(CASES) as ColdCase[];

function hash(a: number, b: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3ce5); h ^= h >>> 13;
  return h >>> 0;
}
/** Beim Start: beide Bünde gründen, die Grundhaltungen kommen aus blocs.ts. */
export function setupCold(s: GameState): void {
  const id = (t: string) => s.countries.findIndex((c) => c.tag === t && c.alive);
  const sides = [WEST, EAST].map((l) => l.map(id).filter((x) => x >= 0));
  if (sides.some((l) => l.length < 2)) return;
  s.leagues = sides.map((members) => ({ members, since: Object.fromEntries(members.map((m) => [m, 0])), focus: 'defence' as const, coh: 60 }));
  s.cold = { heat: COLD_START, lead: [sides[0][0], sides[1][0]], seen: 0, next: 45 };
  rebuildAccessMatrix(s);
}
/** 0 Westen, 1 Osten, -1 blockfrei. */
export function sideOf(s: GameState, c: number): -1 | 0 | 1 {
  if (!s.cold) return -1;
  const l = leagueOf(s, c);
  return !l ? -1 : l.members.includes(s.cold.lead[0]) ? 0 : l.members.includes(s.cold.lead[1]) ? 1 : -1;
}
const cross = (s: GameState, a: number, b: number): boolean => { const x = sideOf(s, a), y = sideOf(s, b); return x >= 0 && y >= 0 && x !== y; };
/** Hält die Angst vor dem großen Krieg `a` von einem Angriff auf `b` ab? */
export const deterred = (s: GameState, a: number, b: number): boolean => !!s.cold && !s.cold.hot && cross(s, a, b);
export function heatUp(s: GameState, d: number): void {
  if (s.cold && !s.cold.hot) s.cold.heat = Math.max(0, Math.min(100, s.cold.heat + d));
}

/** Tage Einkommen: Gespräche und Hetze kosten, Waffengeschäfte bringen Gold. */
export const coldGold = (s: GameState, act: ColdAct): number => Math.max(0.05, s.stats[s.player].income) * (act === 'talk' ? -TALK_DAYS : act === 'arms' ? ARMS_DAYS : -SMEAR_DAYS);
/** Gegen welchen Block hetzt der Spieler? Gegen den anderen; Blockfreie treffen den, der gerade enger zusammenhält. */
export function smearSide(s: GameState): 0 | 1 {
  const me = sideOf(s, s.player), coh = (i: 0 | 1) => leagueOf(s, s.cold!.lead[i])?.coh ?? 0;
  return me >= 0 ? ((1 - me) as 0 | 1) : coh(1) >= coh(0) ? 1 : 0;
}
export function coldBlock(s: GameState, act: ColdAct): '' | 'none' | 'hot' | 'wait' | 'war' | 'gold' {
  const c = s.cold;
  if (!c || !s.countries[s.player]?.alive || s.exile) return 'none';
  if (c.hot) return 'hot';
  if ((c.wait ?? 0) > s.day) return 'wait';
  if (act === 'talk' && c.lead.some((l) => atWar(s, s.player, l))) return 'war';
  return s.countries[s.player].treasury + coldGold(s, act) < 0 ? 'gold' : '';
}
export function actCold(s: GameState, act: ColdAct): boolean {
  if (!['talk', 'arms', 'smear'].includes(act) || coldBlock(s, act)) return false;
  const c = s.cold!, p = s.player;
  s.countries[p].treasury += coldGold(s, act);
  c.wait = s.day + COLD_GAP;
  if (act === 'talk') { heatUp(s, TALK_HEAT); c.talks = (c.talks ?? 0) + 1; for (const l of c.lead) addRelation(s, p, l, TALK_REL); }
  else if (act === 'arms') heatUp(s, ARMS_HEAT);
  else {
    const lead = c.lead[smearSide(s)], l = leagueOf(s, lead);
    heatUp(s, SMEAR_HEAT);
    if (l) l.coh = Math.max(0, l.coh - SMEAR_COH);
    addRelation(s, p, lead, -8);
  }
  s.events.push({ type: 'cold', how: act, on: act === 'smear' ? c.lead[smearSide(s)] : -1 });
  return true;
}

export const CRISIS_DAYS = 30, CRISIS_GAP = 540, MEDIATE_DAYS = 30, MEDIATE_HEAT = -25, MEDIATE_REL = 10, MEDIATE_MIN = -65;
export const LOYAL_HEAT = 6, LOYAL_REL = 20, OUT_TRUCE = 730, OUT_REL = -25;
/** Karte „Am Rand des Krieges“ (nur Spieler). */
export const crisisOpen = (s: GameState): boolean => !!s.cold && !s.cold.hot && (s.cold.crisis ?? -1) >= s.day && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const mediateCost = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * MEDIATE_DAYS;
/** Zu welcher Vormacht hält der Spieler? Zur eigenen, blockfrei zur befreundeteren. */
export function patron(s: GameState): number {
  const [a, b] = s.cold!.lead, me = sideOf(s, s.player);
  return me >= 0 ? s.cold!.lead[me as 0 | 1] : relation(s, s.player, b) > relation(s, s.player, a) ? b : a;
}
export function crisisBlock(s: GameState, act: CrisisAct): '' | 'gold' | 'trust' | 'lead' {
  const p = s.player, lead = s.cold!.lead;
  if (act === 'mediate') return lead.some((l) => l !== p && relation(s, p, l) < MEDIATE_MIN) ? 'trust' : s.countries[p].treasury < mediateCost(s) ? 'gold' : '';
  // Die Vormacht selbst kann sich weder anschließen noch heraushalten
  return (act === 'loyal' || act === 'out') && lead.includes(p) ? 'lead' : '';
}
export function meetCrisis(s: GameState, act: CrisisAct): boolean {
  if (!crisisOpen(s) || !['mediate', 'loyal', 'out', 'none'].includes(act) || crisisBlock(s, act)) return false;
  const c = s.cold!, p = s.player, k = s.countries[p], to = patron(s), other = c.lead[0] === to ? c.lead[1] : c.lead[0];
  delete c.crisis;
  if (act === 'none') return true;
  if (act === 'mediate') {
    k.treasury -= mediateCost(s);
    heatUp(s, MEDIATE_HEAT);
    c.talks = (c.talks ?? 0) + 1;
    for (const l of c.lead) addRelation(s, p, l, MEDIATE_REL);
  } else if (act === 'loyal') {
    heatUp(s, LOYAL_HEAT);
    addRelation(s, p, to, LOYAL_REL);
    addRelation(s, p, other, -LOYAL_REL);
    s.armies.push({ id: s.nextArmyId++, owner: p, cell: recruitCell(s, p), next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 1, battle: false, retreating: false, xp: 0.3 });
    updateStats(s);
  } else {
    if (sideOf(s, p) >= 0) { leaveLeague(s, p); addRelation(s, p, to, OUT_REL); updateStats(s); }
    for (const l of c.lead) if (!atWar(s, p, l) && !hasTruce(s, p, l)) s.truces.push({ a: p, b: l, until: s.day + OUT_TRUCE });
  }
  s.events.push({ type: 'cold', how: act, on: act === 'loyal' ? to : -1 });
  return true;
}

/** Der Kalte Krieg wird heiß: Beide Vormächte und ihre Bünde stehen im Krieg. */
function ignite(s: GameState): void {
  const c = s.cold!, [a, b] = c.lead, go = (x: number, y: number) => { if (x !== y && s.countries[x].alive && s.countries[y].alive && !atWar(s, x, y) && !hasTruce(s, x, y) && !linked(s, x, y)) { openWar(s, x, y); addRelation(s, x, y, HOT_REL); } };
  const la = leagueOf(s, a)!.members, lb = leagueOf(s, b)!.members;
  s.truces = s.truces.filter((x) => !((la.includes(x.a) && lb.includes(x.b)) || (la.includes(x.b) && lb.includes(x.a))));
  c.hot = true;
  c.heat = 100;
  s.events.push({ type: 'cold', how: 'hot', on: -1 });
  go(a, b);
  for (const m of la) go(m, b);
  for (const m of lb) go(m, a);
}
function thaw(s: GameState): void {
  const c = s.cold!, [a, b] = c.lead, p = s.player;
  for (const x of leagueOf(s, a)?.members ?? [a]) for (const y of leagueOf(s, b)?.members ?? [b]) addRelation(s, x, y, THAW_REL);
  delete s.cold;
  // Friedensdividende: Wer mitverhandelt hat, erntet am meisten
  for (const k of s.countries) if (k.alive) k.treasury += Math.max(0, s.stats[k.id].income) * (k.id === p && c.talks ? 2 : 1) * THAW_DAYS / 2;
  if (p >= 0 && s.countries[p].alive) addStab(s, p, THAW_STAB);
  s.events.push({ type: 'cold', how: 'thaw', on: -1 });
}
export function coldStep(s: GameState): void {
  const c = s.cold;
  if (!c) return;
  // Zerfällt ein Bund oder fällt seine Vormacht, hat die andere Seite gewonnen
  const gone = c.lead.findIndex((l) => !s.countries[l].alive || leagueOf(s, l)?.members[0] !== l);
  if (gone >= 0) {
    delete s.cold;
    s.events.push({ type: 'cold', how: 'fall', on: c.lead[gone] });
    return;
  }
  if (c.hot) {
    if (!c.lead.some((l, i) => enemiesOf(s, l).some((e) => sideOf(s, e) === 1 - i))) { delete c.hot; c.heat = COLD_MID; c.seen = s.day; s.events.push({ type: 'cold', how: 'over', on: -1 }); }
    return;
  }
  const before = c.heat;
  for (const w of s.wars) if (w.start >= c.seen && w.start < s.day) heatUp(s, cross(s, w.a, w.b) ? (c.lead.includes(w.a) && c.lead.includes(w.b) ? LEAD_HEAT : CROSS_HEAT) : sideOf(s, w.a) >= 0 || sideOf(s, w.b) >= 0 ? WAR_HEAT : 0);
  c.seen = s.day;
  if (c.heat > 0 && c.heat < 100) heatUp(s, (COLD_MID - c.heat) * DRIFT); // am Rand entscheidet es sich noch heute
  if (s.day >= c.next) {
    const id = CASE_IDS[hash(s.day, s.relSeed ?? 0) % CASE_IDS.length];
    c.next = s.day + CASE_GAP + (hash(s.day, 7) % CASE_SPREAD);
    heatUp(s, CASES[id]);
    s.events.push({ type: 'cold', how: 'case', id, on: -1 });
  }
  if (c.heat >= 100) ignite(s);
  else if (c.heat <= 0) thaw(s);
  else if (c.heat >= COLD_BRINK && before < COLD_BRINK && s.day >= (c.calm ?? 0)) {
    c.crisis = s.day + CRISIS_DAYS;
    c.calm = s.day + CRISIS_GAP;
    s.events.push({ type: 'cold', how: 'brink', on: -1 });
  }
  if (c.hot || !s.cold) updateStats(s);
}
