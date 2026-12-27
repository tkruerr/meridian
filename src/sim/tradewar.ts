// Handelskrieg (nur Spieler): Druck ohne Waffen. Der Spieler sperrt einem Land den Markt und verfolgt ein Ziel. Beide
// verlieren Einkommen, der Kleinere mehr. Partner helfen, Umwege schaden, und der Gegner schlägt einmal zurück.
// Griff und eigene Kosten stehen im Spielstand, damit das Einkommen nicht von sich selbst abhängt.

import { power } from './ai-diplomacy';
import { styleOf } from './ai-style';
import { bump } from './counters';
import { addRelation, addThreat, alliesOf, linked, relation } from './diplomacy';
import { weighty } from './pace';
import { addStab } from './realm';
import { atWar, hasTruce, updateStats } from './state';
import { cancelTrade } from './trade';
import { applyClause } from './treaty';
import type { GameState, SqueezeAim, SqueezeAnswer } from './types';

export const SQ_AIMS: readonly SqueezeAim[] = ['repar', 'allies', 'disarm'];
/** Wie leicht ein Land nachgibt: Geld fällt leichter als Freunde oder Waffen. */
export const SQ_EASE: Record<SqueezeAim, number> = { repar: 1, allies: 0.85, disarm: 0.7 };
export const SQ_REL = -30, SQ_DAYS = 540, SQ_REST = 365, SQ_MIN = 0.2, SQ_TERM = 365;
export const SQ_STOP_STAB = -2, SQ_FAIL_STAB = -5, SQ_WIN_STAB = 4, SQ_JOIN_DAYS = 8, SQ_JOIN_MAX = 3, SQ_JOIN_REL = 20, SQ_JOIN_MIN = 0.15, SQ_REAL = 0.25; // wessen Markt zu klein ist, hilft nicht
export const SQ_AID_DAYS = 12, SQ_BUY_DAYS = 14, SQ_THREAT = 6, SQ_ASK_DAYS = 25, SQ_BITE = 0.03, SQ_LEAK = 0.7;
const STEP = 10, HIT_AT = 45, LEAK_AT = 40;
const STYLE = { balanced: 1, conqueror: 0.9, trader: 1.25, fortress: 0.8, shadow: 1 };

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
/** Marktmacht 0…1: eigenes Lager gegen den Gesperrten und seinen Lieferanten. */
function weight(s: GameState, foe: number, helpers: number[], leak = -1): number {
  const us = inc(s, s.player) + helpers.reduce((n, h) => n + inc(s, h), 0);
  return us / (us + inc(s, foe) + (leak >= 0 ? SQ_LEAK * inc(s, leak) : 0));
}
/** Einbußen des Gegners und eigene, als Anteil am Einkommen. */
export function squeezeBite(s: GameState, foe: number, helpers: number[] = [], leak = -1, hit = false): { grip: number; cost: number } {
  const w = weight(s, foe, helpers, leak);
  return { grip: 0.03 + 0.2 * w, cost: 0.02 + 0.08 * (1 - w) + (hit ? SQ_BITE : 0) };
}
/** Druck je zehn Tage. */
function push(s: GameState, foe: number, aim: SqueezeAim, grip: number): number {
  const shaky = (s.countries[foe].stab ?? 60) < 40 ? 1.3 : 1;
  return grip * 28 * SQ_EASE[aim] * STYLE[styleOf(s, foe)] * shaky;
}
/** Geschätzte Tage bis zum Einlenken beim jetzigen Griff. */
export function squeezeDays(s: GameState, foe: number, aim: SqueezeAim): number {
  const q = s.squeeze?.foe === foe ? s.squeeze : undefined;
  const { grip } = q ?? squeezeBite(s, foe);
  return Math.ceil((100 - (q?.p ?? 0)) / push(s, foe, aim, grip)) * STEP;
}
export type SqueezeBlock = '' | 'none' | 'busy' | 'wait' | 'small' | 'friend' | 'vassal' | 'allies' | 'arms' | 'money';
export function squeezeBlock(s: GameState, foe: number, aim?: SqueezeAim): SqueezeBlock {
  const p = s.player, k = s.countries[foe];
  if (!s.cities || p < 0 || foe === p || !k?.alive || !s.countries[p].alive || s.exile || atWar(s, p, foe)) return 'none';
  if (s.squeeze || s.pinch) return 'busy';
  if ((s.squeezeNext ?? 0) > s.day) return 'wait';
  if (s.countries[p].overlord >= 0 || k.overlord >= 0) return 'vassal';
  if (linked(s, p, foe)) return 'friend';
  if (inc(s, p) < SQ_MIN * inc(s, foe)) return 'small';
  if (aim === 'allies' && !alliesOf(s, foe).length) return 'allies';
  if (aim === 'disarm' && (s.stats[foe].armyStrength < 1 || s.treaties?.some((x) => x.kind === 'disarm' && x.on === foe))) return 'arms';
  if (aim === 'repar' && s.treaties?.some((x) => x.kind === 'repar' && x.on === foe)) return 'money';
  return '';
}
export function startSqueeze(s: GameState, foe: number, aim: SqueezeAim): boolean {
  if (!SQ_AIMS.includes(aim) || squeezeBlock(s, foe, aim)) return false;
  const p = s.player;
  for (const x of [...(s.trades ?? [])]) if ((x.a === p && x.b === foe) || (x.b === p && x.a === foe)) cancelTrade(s, p, foe, x.r);
  addRelation(s, p, foe, SQ_REL);
  s.squeeze = { foe, aim, since: s.day, p: 0, helpers: [], ...squeezeBite(s, foe) };
  s.events.push({ type: 'squeeze', how: 'start', foe });
  updateStats(s);
  return true;
}
/** Wer schließt sich an? Wer uns mag und am Gegner nicht hängt; der größte Markt zuerst. */
export function squeezeFriend(s: GameState): number {
  const q = s.squeeze, p = s.player;
  if (!q || q.helpers.length >= SQ_JOIN_MAX) return -1;
  return s.countries.filter((c) => c.alive && c.id !== p && c.id !== q.foe && c.id !== q.leak && !q.helpers.includes(c.id) && inc(s, c.id) >= SQ_JOIN_MIN * inc(s, q.foe) && !linked(s, c.id, q.foe) && !atWar(s, c.id, p) && (linked(s, c.id, p) || relation(s, c.id, p) >= SQ_JOIN_REL) && relation(s, c.id, q.foe) < 15)
    .sort((a, b) => inc(s, b.id) - inc(s, a.id) || a.id - b.id)[0]?.id ?? -1;
}
export const joinCost = (s: GameState): number => SQ_JOIN_DAYS * inc(s, s.player) * (1 + (s.squeeze?.helpers.length ?? 0));
export const propCost = (s: GameState): number => SQ_AID_DAYS * inc(s, s.player);
export const buyLeakCost = (s: GameState): number => Math.max(SQ_BUY_DAYS * inc(s, s.player), 6 * inc(s, s.squeeze?.leak ?? s.player));
/** Lässt sich der Lieferant einschüchtern? */
export const leakYields = (s: GameState): boolean => (s.squeeze?.leak ?? -1) >= 0 && power(s, s.squeeze!.leak!) < 0.8 * power(s, s.player);

function bite(s: GameState): void {
  const q = s.squeeze!;
  Object.assign(q, squeezeBite(s, q.foe, q.helpers, q.leak ?? -1, q.hurt));
}
function end(s: GameState, how: 'won' | 'stop' | 'fail' | 'off'): void {
  const q = s.squeeze!, p = s.player, { foe } = q;
  delete s.squeeze;
  s.squeezeNext = s.day + (how === 'off' ? 60 : SQ_REST);
  if (how === 'won') {
    if (q.aim === 'repar') (s.treaties ??= []).push({ kind: 'repar', by: p, on: foe, until: s.day + SQ_TERM });
    else applyClause(s, p, foe, q.aim); // wie im Friedensvertrag
    if (!hasTruce(s, p, foe)) s.truces.push({ a: p, b: foe, until: s.day + SQ_TERM });
    addStab(s, p, SQ_WIN_STAB);
    (s.squeezed ??= []).push(foe);
    if (inc(s, foe) >= SQ_REAL * inc(s, p)) bump(s, 'squeezes'); // Zwerge zählen nicht für Missionen und Erfolge
  } else if (how !== 'off') addStab(s, p, how === 'stop' ? SQ_STOP_STAB : SQ_FAIL_STAB);
  s.events.push({ type: 'squeeze', how, foe });
  updateStats(s);
}
export function squeezeAct(s: GameState, act: 'join' | 'stop'): boolean {
  if (!s.squeeze) return false;
  if (act === 'stop') { end(s, 'stop'); return true; }
  const by = squeezeFriend(s), k = s.countries[s.player];
  if (act !== 'join' || by < 0 || k.treasury < joinCost(s)) return false;
  k.treasury -= joinCost(s);
  s.countries[by].treasury += joinCost(s) / 2;
  s.squeeze.helpers.push(by);
  addRelation(s, by, s.squeeze.foe, -20);
  bite(s);
  s.events.push({ type: 'squeeze', how: 'join', foe: s.squeeze.foe, by });
  updateStats(s);
  return true;
}
export const squeezeAsk = (s: GameState): boolean => !!s.squeeze?.ask && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** `hit`: aushalten, Betriebe stützen. `leak`: laufen lassen, abkaufen, drohen. */
export const squeezeAnswers = (s: GameState): SqueezeAnswer[] => (s.squeeze?.ask?.kind === 'hit' ? ['bear', 'aid'] : ['let', 'buy', 'warn']);
export function answerBlock(s: GameState, a: SqueezeAnswer): boolean {
  const g = s.countries[s.player].treasury;
  return !squeezeAsk(s) || !squeezeAnswers(s).includes(a) || (a === 'aid' && g < propCost(s)) || (a === 'buy' && g < buyLeakCost(s));
}
export function answerSqueeze(s: GameState, a: SqueezeAnswer): boolean {
  if (answerBlock(s, a)) return false;
  const q = s.squeeze!, p = s.player, k = s.countries[p];
  if (a === 'bear') q.hurt = true;
  else if (a === 'aid') k.treasury -= propCost(s);
  else if (a === 'buy') { const v = buyLeakCost(s); k.treasury -= v; s.countries[q.leak!].treasury += v; addRelation(s, p, q.leak!, 10); q.leak = -1; }
  else if (a === 'warn') {
    const ok = leakYields(s), by = q.leak!;
    addThreat(s, p, SQ_THREAT);
    addRelation(s, p, by, -20);
    if (ok) q.leak = -1;
    s.events.push({ type: 'squeeze', how: ok ? 'cowed' : 'defied', foe: q.foe, by });
  }
  delete q.ask;
  bite(s);
  updateStats(s);
  return true;
}
/** Ein großer Markt, der den Gegner mag oder uns nicht. */
function supplier(s: GameState, foe: number): number {
  const p = s.player, q = s.squeeze!;
  return s.countries.filter((c) => c.alive && c.id !== p && c.id !== foe && !q.helpers.includes(c.id) && !linked(s, c.id, p) && !atWar(s, c.id, foe) && relation(s, c.id, foe) - relation(s, c.id, p) > 10 && inc(s, c.id) >= 0.3 * inc(s, foe))
    .sort((a, b) => relation(s, b.id, foe) - relation(s, b.id, p) - relation(s, a.id, foe) + relation(s, a.id, p) || a.id - b.id)[0]?.id ?? -1;
}
export function squeezeStep(s: GameState): void {
  const q = s.squeeze, p = s.player;
  if (!q || p < 0) return;
  if (!s.countries[p].alive || s.exile || !s.countries[q.foe].alive || atWar(s, p, q.foe) || linked(s, p, q.foe) || s.countries[p].overlord >= 0 || s.countries[q.foe].overlord >= 0) { end(s, 'off'); return; }
  if (q.ask && (s.day > q.ask.until || (q.ask.kind === 'leak' && !s.countries[q.leak!].alive))) answerSqueeze(s, q.ask.kind === 'hit' ? 'bear' : 'let');
  const t = s.day - q.since;
  if (!t || t % STEP) return;
  q.helpers = q.helpers.filter((h) => s.countries[h].alive && !atWar(s, h, p) && !linked(s, h, q.foe));
  if (q.leak !== undefined && q.leak >= 0 && !s.countries[q.leak].alive) q.leak = -1;
  bite(s);
  q.p += push(s, q.foe, q.aim, q.grip);
  if (q.p >= 100) { end(s, 'won'); return; }
  if (t >= SQ_DAYS) { end(s, 'fail'); return; }
  if (q.ask || !weighty(s)) return;
  if (!q.hit && t >= HIT_AT) {
    q.hit = true;
    q.ask = { kind: 'hit', until: s.day + SQ_ASK_DAYS };
  } else if (q.leak === undefined && q.p >= LEAK_AT) {
    q.leak = supplier(s, q.foe);
    if (q.leak < 0) return;
    q.ask = { kind: 'leak', until: s.day + SQ_ASK_DAYS };
    bite(s);
  } else return;
  s.events.push({ type: 'squeeze', how: q.ask.kind, foe: q.foe, ...(q.ask.kind === 'leak' ? { by: q.leak } : {}) });
}
