// Großmächte werben um den Spieler: Zwei Erzrivalen unter den stärksten Ländern wollen ein kleineres, freies Land auf ihre
// Seite ziehen. Der eine bietet Gold und Schutz, der andere nimmt es übel. Wer verhandelt, bekommt vielleicht mehr, vom
// Bieter oder von dessen Rivalen, oder verprellt ihn. So haben auch ruhige Länder abseits aller Kriege etwas zu entscheiden.

import { addRelation, canGuarantee, guarantee, guarantees, linked, relation, revokeGuarantee } from './diplomacy';
import { powers } from './rival';
import { rand } from './rng';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const WOO_DAYS = 30, WOO_START = 150; // Bedenkzeit und erste ruhige Monate
export const WOO_PAUSE = 500; // Tage bis zum nächsten Angebot, dazu bis zu 300 nach Zufall
export const SIDE_DAYS = 365; // so lange gilt die Zusage. Länger wäre zu viel: Kleine Länder wären dann praktisch unangreifbar
export const WOO_REL = 25; // Beziehung zum neuen Partner und zu dessen Rivalen
export const WOO_NO = 5; // Absage
export const WOO_SWITCH = 40; // wer mitten in der Zusage die Seite wechselt
const EVERY = 10, MIN_DAYS = 10, MAX_DAYS = 45; // Angebot in Tagen Einkommen des Umworbenen
const SHARE = 0.25, MIN_REL = -30, ROUNDS = 3;
const RAISE = 1.25, OUTBID = 1.5; // Nachschlag und Gegenangebot
const P_OUTBID = 0.45, P_RAISE = 0.35;

const income = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
/** Kann `by` dem Spieler noch Schutz gegen `foe` bieten? */
const mayWoo = (s: GameState, by: number, foe: number): boolean => {
  const p = s.player;
  return !!s.countries[foe]?.alive && canGuarantee(s, by, p) && !linked(s, foe, p) && !linked(s, by, foe) && relation(s, by, p) > MIN_REL;
};
const free = (s: GameState): boolean => {
  const k = s.countries[s.player];
  return !!k?.alive && k.overlord < 0 && k.neutral === undefined && enemiesOf(s, s.player).length === 0;
};
/** Was `by` höchstens sinnvoll bieten kann (0: zu wenig für ein Angebot). */
function purse(s: GameState, by: number): number {
  const day = income(s, s.player), g = Math.min(s.countries[by].treasury * SHARE, day * MAX_DAYS);
  return g < day * MIN_DAYS ? 0 : Math.round(g);
}

/** Wer wirbt? Der reichste Bieter unter den Großmächten mit einem Erzrivalen, zuerst der Rivale des bisherigen Partners. */
function suitor(s: GameState): { from: number; foe: number; gold: number } | null {
  const top = powers(s);
  if (top.includes(s.player)) return null;
  let best = null, bv = 0;
  for (const x of top) {
    const foe = s.countries[x].rival;
    if (foe === undefined || !top.includes(foe) || foe === s.player || !mayWoo(s, x, foe)) continue;
    const gold = purse(s, x), v = gold * (s.side?.foe === x ? 3 : 1) * (1 + relation(s, x, s.player) / 200);
    if (gold > 0 && v > bv) { bv = v; best = { from: x, foe, gold }; }
  }
  return best;
}

function ask(s: GameState, from: number, foe: number, gold: number, round: number): void {
  s.woo = { from, foe, gold, round, until: s.day + WOO_DAYS };
  s.events.push({ type: 'woo', from, to: s.player, foe, phase: round > 1 ? 'more' : 'ask' });
}
export type WooAnswer = 'yes' | 'more' | 'no';
export function answerWoo(s: GameState, answer: WooAnswer): boolean {
  const q = s.woo, p = s.player;
  if (!q || !['yes', 'more', 'no'].includes(answer) || (answer === 'more' && q.round >= ROUNDS)) return false;
  delete s.woo;
  if (!free(s) || !mayWoo(s, q.from, q.foe)) return false;
  if (answer === 'yes') {
    const old = s.side, gold = Math.min(q.gold, Math.max(0, s.countries[q.from].treasury));
    if (old && guarantees(s, old.to, p)) revokeGuarantee(s, old.to, p, -WOO_SWITCH);
    s.countries[q.from].treasury -= gold;
    s.countries[p].treasury += gold;
    guarantee(s, q.from, p);
    addRelation(s, q.from, p, WOO_REL);
    addRelation(s, q.foe, p, -WOO_REL);
    s.side = { to: q.from, foe: q.foe, until: s.day + SIDE_DAYS };
    return true;
  }
  if (answer === 'no') { addRelation(s, q.from, p, -WOO_NO); addRelation(s, q.foe, p, WOO_NO); return true; }
  const dice = rand(s), bid = Math.round(q.gold * OUTBID), more = Math.round(q.gold * RAISE);
  if (dice < P_OUTBID && mayWoo(s, q.foe, q.from) && s.countries[q.foe].treasury > 2 * bid) ask(s, q.foe, q.from, bid, q.round + 1);
  else if (dice < P_OUTBID + P_RAISE && s.countries[q.from].treasury > 2 * more) ask(s, q.from, q.foe, more, q.round + 1);
  else { addRelation(s, q.from, p, -2 * WOO_NO); s.events.push({ type: 'woo', from: q.from, to: p, foe: q.foe, phase: 'gone' }); }
  return true;
}
/** Lässt sich über dieses Angebot noch verhandeln? */
export const canHaggle = (s: GameState): boolean => !!s.woo && s.woo.round < ROUNDS;

export function wooStep(s: GameState): void {
  const p = s.player;
  if (p < 0) return;
  const q = s.woo, x = s.side;
  if (q) {
    if (!free(s) || !mayWoo(s, q.from, q.foe)) delete s.woo;
    else if (q.until <= s.day) answerWoo(s, 'no');
  }
  if (x && (x.until <= s.day || !guarantees(s, x.to, p))) {
    delete s.side;
    if (guarantees(s, x.to, p)) revokeGuarantee(s, x.to, p, 0); // vereinbart war nur diese Zeit: niemand ist gekränkt
  }
  if (s.day % EVERY !== 0 || s.woo || s.day < Math.max(WOO_START, s.nextWoo ?? 0) || !free(s)) return;
  const b = suitor(s);
  if (!b) return;
  s.nextWoo = s.day + WOO_PAUSE + Math.floor(rand(s) * 300);
  ask(s, b.from, b.foe, b.gold, 1);
}
