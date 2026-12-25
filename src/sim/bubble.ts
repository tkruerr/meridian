// Börsenfieber (nur Spieler): Alle paar Jahre jagt die Welt einer neuen Idee nach. Der Kurs steigt, bis er an einem
// unbekannten Tag einbricht. Der Spieler steigt ein, liest die Warnzeichen und verkauft hoffentlich rechtzeitig, oder er
// sichert die Banken ab. Warnzeichen häufen sich vor dem Einbruch, kommen aber auch grundlos.

import { bump } from './counters';
import { quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf, updateStats } from './state';
import type { BubbleAct, GameState } from './types';

export const BUBBLE_FIRST = 480, BUBBLE_GAP = 800, BUBBLE_SPREAD = 500, BUBBLE_ASK = 30, BUBBLE_MIN = 160, BUBBLE_SPAN = 260;
export const STAKE_DAYS = 15, STAKES = 4, GUARD_DAYS = 10, CRASH_LEFT = 0.25, SLUMP = 0.06, SLUMP_DAYS = 150, CRASH_STAB = -4;
const STEP = 5, GROWTH = 0.014, WOBBLE = 0.05, SIGN_STEP = 20, SIGN_NEAR = 60, SIGN_TRUE = 0.6, SIGN_FALSE = 0.16, SIGN_KEEP = 60;
/** Wonach die Welt gerade verrückt ist, passend zur Epoche des Spielstarts. */
const IDEAS: Record<'now' | 'cold', readonly string[]> = { now: ['chips', 'space', 'hydrogen', 'coins', 'genes'], cold: ['uranium', 'plastic', 'radio'] };

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
/** Zahl von 0 bis 1 aus Tag und Weltzustand, ohne den Zufall der Welt zu verbrauchen. */
function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x51ed27, 0x9e3779b1) ^ Math.imul(b + 0x2f6b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
export const bubbleOn = (s: GameState): boolean => !!s.bubble && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const bubbleOpen = (s: GameState): boolean => bubbleOn(s) && !!s.bubble!.ask;
export const stakeCost = (s: GameState): number => inc(s) * STAKE_DAYS;
export const guardCost = (s: GameState): number => inc(s) * GUARD_DAYS;
/** Was der Einsatz heute wert ist. */
export const bubbleWorth = (s: GameState): number => s.bubble!.parts * s.bubble!.price;
/** Warnzeichen der letzten zwei Monate. */
export const bubbleSigns = (s: GameState): number => s.bubble!.signs.filter((d) => s.day - d <= SIGN_KEEP).length;
export function bubbleBlock(s: GameState, act: BubbleAct): '' | 'gold' | 'full' | 'no' {
  const x = s.bubble!, gold = s.countries[s.player].treasury;
  if (act === 'buy') return x.buys >= STAKES ? 'full' : gold < stakeCost(s) ? 'gold' : '';
  if (act === 'guard') return x.guard ? 'full' : gold < guardCost(s) ? 'gold' : '';
  if (act === 'sell' || act === 'half') return x.parts > 0 ? '' : 'no';
  return '';
}
export function meetBubble(s: GameState, act: BubbleAct): boolean {
  if (!bubbleOn(s) || !['buy', 'guard', 'sell', 'half', 'wait'].includes(act) || bubbleBlock(s, act)) return false;
  const x = s.bubble!, k = s.countries[s.player];
  if (act === 'wait') { if (!x.ask) return false; }
  else if (act === 'buy') {
    const v = stakeCost(s);
    k.treasury -= v;
    x.parts += v / x.price;
    x.paid += v;
    x.buys++;
    s.events.push({ type: 'bubble', how: 'buy', idea: x.idea, gold: v });
  } else if (act === 'guard') {
    k.treasury -= guardCost(s);
    x.guard = true;
    s.events.push({ type: 'bubble', how: 'guard', idea: x.idea });
  } else {
    const share = act === 'half' ? 0.5 : 1, v = bubbleWorth(s) * share;
    k.treasury += v;
    x.back = (x.back ?? 0) + v;
    x.parts *= 1 - share;
    if (act === 'sell') { x.parts = 0; if (x.back >= 1.8 * x.paid) bump(s, 'bubbles'); if (x.back > x.paid) bump(s, 'gains'); }
    s.events.push({ type: 'bubble', how: act, idea: x.idea, gold: v, paid: x.paid * (act === 'half' ? 0.5 : 1) });
  }
  delete x.ask;
  return true;
}
/** Kommt an diesem Tag ein Warnzeichen? Kurz vor dem Einbruch oft, sonst selten. */
const warns = (s: GameState): boolean => { const x = s.bubble!; return odd(s.day, x.crash * 7 + x.from) < (x.crash - s.day <= SIGN_NEAR ? SIGN_TRUE : SIGN_FALSE); };

export function bubbleStep(s: GameState): void {
  const p = s.player, x = s.bubble;
  if (!s.cities || p < 0) return;
  if (s.slump && s.day >= s.slump.until) { delete s.slump; updateStats(s); }
  if (!x) {
    if (s.day < (s.bubbleNext ?? BUBBLE_FIRST) || s.day % STEP !== 1 || !s.countries[p].alive || s.exile || s.slump || !quiet(s) || enemiesOf(s, p).length) return;
    const pool = IDEAS[s.cold ? 'cold' : 'now'], r = odd(s.day, s.rng);
    s.bubble = { idea: pool[Math.floor(odd(s.rng, s.day + 1) * pool.length)], from: s.day, crash: s.day + BUBBLE_MIN + Math.floor(r * BUBBLE_SPAN), price: 1, line: [1], parts: 0, paid: 0, buys: 0, signs: [], ask: s.day + BUBBLE_ASK };
    s.events.push({ type: 'bubble', how: 'start', idea: s.bubble.idea });
    return;
  }
  if (!s.countries[p].alive) { delete s.bubble; return; }
  if (x.ask && s.day > x.ask) delete x.ask;
  if (s.day >= x.crash) {
    const lost = bubbleWorth(s) * (1 - CRASH_LEFT), left = bubbleWorth(s) * CRASH_LEFT;
    s.countries[p].treasury += left;
    s.slump = { until: s.day + SLUMP_DAYS, ...(x.guard ? { safe: true } : {}) };
    if (!x.guard) addStab(s, p, CRASH_STAB);
    s.bubbleNext = s.day + BUBBLE_GAP + Math.floor(odd(s.day, x.from) * BUBBLE_SPREAD);
    s.events.push({ type: 'bubble', how: x.guard ? 'crashSafe' : 'crash', idea: x.idea, gold: x.parts ? lost : 0 });
    delete s.bubble;
    updateStats(s);
    return;
  }
  const age = s.day - x.from;
  if (age % STEP === 0 && age > 0) {
    x.price = Math.max(0.5, x.price * (1 + GROWTH + WOBBLE * (2 * odd(s.day, x.from) - 1)));
    x.line.push(Math.round(x.price * 1000) / 1000);
  }
  if (age % SIGN_STEP === 0 && age >= 2 * SIGN_STEP && warns(s)) {
    x.signs.push(s.day);
    s.events.push({ type: 'bubble', how: 'sign', idea: x.idea });
    if (x.parts > 0 && !s.exile) x.ask = s.day + BUBBLE_ASK / 2;
  }
}
/** Nach dem Einbruch lahmt die Weltwirtschaft; wer seine Banken abgesichert hat, spürt nichts. */
export const slumpLoss = (s: GameState, c: number): number => (!s.slump || (s.slump.safe && c === s.player) ? 0 : SLUMP);
