// Gegenbündnis (nur Spieler): Gegen ein Land, das für uns allein zu stark ist, sammelt er heimlich bis zu vier Mitstreiter. Manche
// kommen aus altem Groll, manche für Gold, und die Vorsichtigen erst, wenn die Runde stark genug ist. Mit jedem Gespräch kann das
// Ziel davon erfahren und selbst losschlagen. Ist der Spieler so weit, erklären alle am selben Tag den Krieg.

import { canDeclareWar, declareWar } from './actions';
import { defensePower, power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, linked, openWar, relation } from './diplomacy';
import { cellDistance } from './grid';
import { atWar, enemiesOf, hasTruce } from './state';
import type { GameState, RingWant } from './types';

export const RING_ODDS = 1.2, RING_MAX = 4, RING_OPEN = 540, RING_REST = 365, RING_TALK = 12, RING_FEE = 4, RING_BRIBE = 18;
export const RING_SURE = 0.6, RING_LEAK = 0.07, RING_DUE = 21, RING_REL = 15, RING_LEFT = -30, RING_LOYAL = 180;
const RANGE = 55, SHOW = 2, GRUDGE = -12, COOL = 25, SHUN = -45, PEER = 0.9, BIG = 0.5, HUGE = 0.65;

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
export type RingBlock = '' | 'none' | 'busy' | 'wait' | 'vassal' | 'friend' | 'weak' | 'war' | 'truce';
export function ringBlock(s: GameState, foe: number): RingBlock {
  const p = s.player, k = s.countries[foe];
  if (!s.cities || p < 0 || foe === p || !k?.alive || !s.countries[p].alive || s.exile || s.countries[p].neutral !== undefined) return 'none';
  if (s.ring) return 'busy';
  if (s.countries[p].overlord >= 0) return 'vassal';
  if (enemiesOf(s, p).length) return 'war';
  if (linked(s, p, foe)) return 'friend';
  if (power(s, foe) < RING_ODDS * power(s, p)) return 'weak'; // den schaffen wir allein
  if (hasTruce(s, p, foe)) return 'truce';
  return (s.ringNext ?? 0) > s.day ? 'wait' : '';
}
/** Wer käme in Frage? Erreichbar für das Ziel, ungebunden und uns nicht spinnefeind. Wer es mit dem Ziel allein aufnehmen könnte, braucht uns nicht. */
export function ringOpen(s: GameState): number[] {
  const x = s.ring!, p = s.player, { foe } = x, top = PEER * power(s, foe);
  const all = s.countries.filter((c) => c.alive && c.id !== p && c.id !== foe && !x.members.includes(c.id) && !x.no?.includes(c.id) && c.neutral === undefined && c.overlord < 0 &&
    !linked(s, c.id, foe) && !atWar(s, c.id, p) && !hasTruce(s, c.id, foe) && relation(s, c.id, foe) < COOL && relation(s, c.id, p) > SHUN && s.stats[c.id].armies > 0 && power(s, c.id) < top &&
    (s.stats[c.id].neighbors.includes(foe) || cellDistance(c.capital, s.countries[foe].capital, s.W) <= RANGE))
    .sort((a, b) => power(s, b.id) - power(s, a.id) || a.id - b.id).map((c) => c.id);
  // Von jeder Sorte die Stärksten, damit es immer etwas abzuwägen gibt
  return (['grudge', 'gold', 'sure'] as const).flatMap((w) => all.filter((c) => ringWant(s, c) === w).slice(0, SHOW));
}
/** Was ein Land überzeugt: Kleine kommen aus Groll oder für Gold, Größere haben mehr zu verlieren und wollen erst Aussicht auf Erfolg. */
export function ringWant(s: GameState, c: number): RingWant {
  const { foe } = s.ring!;
  const size = power(s, c) / Math.max(1, power(s, foe));
  if (s.countries[c].rival === foe || (size < HUGE && relation(s, c, foe) <= GRUDGE)) return 'grudge';
  return size > BIG ? 'sure' : 'gold';
}
/** Stärke unserer Runde im Verhältnis zum Ziel samt seinen Helfern. */
export const ringOdds = (s: GameState): number => [s.player, ...s.ring!.members].reduce((v, c) => v + power(s, c), 0) / Math.max(1, defensePower(s, s.ring!.foe));
export const ringPay = (s: GameState, c: number): number => RING_FEE * inc(s, s.player) + (ringWant(s, c) === 'gold' ? RING_BRIBE * inc(s, c) : 0);
export type AskBlock = '' | 'none' | 'full' | 'talk' | 'gold' | 'sure';
export function ringAskBlock(s: GameState, c: number): AskBlock {
  const x = s.ring;
  if (!x || x.hit !== undefined || x.due !== undefined || !ringOpen(s).includes(c)) return 'none';
  if (x.members.length >= RING_MAX) return 'full';
  if (x.talk) return 'talk';
  if (ringWant(s, c) === 'sure' && ringOdds(s) < RING_SURE) return 'sure';
  return s.countries[s.player].treasury < ringPay(s, c) ? 'gold' : '';
}
/** Eigener Zufall, damit das Gegenbündnis den Lauf der Welt nicht verschiebt. */
function luck(s: GameState, k: number): number {
  let h = Math.imul((s.ring!.since + 11 + (s.relSeed ?? 0)) ^ Math.imul(k + 5, 0x9e3779b1), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Gefahr, dass das Ziel vom nächsten Gespräch erfährt: wächst mit jedem Mitwisser. */
export const ringRisk = (s: GameState): number => RING_LEAK * (1 + s.ring!.members.length);
export type RingAct = 'plan' | 'ask' | 'strike' | 'drop';
export const ringStrikeBlock = (s: GameState): '' | 'none' | 'alone' | 'war' =>
  !s.ring || s.ring.hit !== undefined ? 'none' : !s.ring.members.length ? 'alone' : canDeclareWar(s, s.player, s.ring.foe) ? '' : 'war';
function end(s: GameState, how: 'drop' | 'off' | 'won' | 'over' | 'left'): void {
  const { foe } = s.ring!;
  delete s.ring;
  s.ringNext = s.day + RING_REST;
  s.events.push({ type: 'ring', how, foe });
}
export function ringAct(s: GameState, act: RingAct, id = -1): boolean {
  const p = s.player, x = s.ring;
  if (act === 'plan') {
    if (ringBlock(s, id)) return false;
    s.ring = { foe: id, since: s.day, members: [] };
    s.events.push({ type: 'ring', how: 'plan', foe: id });
    return true;
  }
  if (!x || x.hit !== undefined) return false;
  if (act === 'ask') {
    if (ringAskBlock(s, id)) return false;
    const v = ringPay(s, id);
    s.countries[p].treasury -= v;
    x.talk = { with: id, until: s.day + RING_TALK, pay: v - RING_FEE * inc(s, p) };
    return true;
  }
  if (act === 'drop') {
    // Wer Mitstreiter sitzen lässt, die schon zugesagt haben, verliert ihr Vertrauen
    for (const m of x.members) addRelation(s, p, m, RING_LEFT / (x.due === undefined ? 3 : 1));
    end(s, 'drop');
    return true;
  }
  if (act !== 'strike' || ringStrikeBlock(s)) return false;
  if (!declareWar(s, p, x.foe)) return false;
  for (const m of x.members) {
    if (!atWar(s, m, x.foe)) openWar(s, m, x.foe).help = p;
    addRelation(s, p, m, RING_REL);
  }
  x.hit = s.day;
  x.cells = s.stats[x.foe].cells;
  delete x.talk;
  delete x.due;
  s.events.push({ type: 'ring', how: 'strike', foe: x.foe });
  return true;
}
export function ringStep(s: GameState): void {
  const x = s.ring, p = s.player;
  if (!x || p < 0) return;
  const { foe } = x;
  if (!s.countries[p].alive || s.exile) { end(s, 'off'); return; }
  if (x.hit !== undefined) {
    if (atWar(s, p, foe) && s.countries[foe].alive) return;
    // Frieden: Haben wir gewonnen, und haben wir die anderen im Stich gelassen?
    const alone = s.countries[foe].alive && s.day - x.hit < RING_LOYAL ? x.members.filter((m) => atWar(s, m, foe)) : [];
    for (const m of alone) addRelation(s, p, m, RING_LEFT);
    const won = !s.countries[foe].alive || s.stats[foe].cells < x.cells! * 0.95;
    if (won) bump(s, 'ring');
    end(s, alone.length ? 'left' : won ? 'won' : 'over');
    return;
  }
  if (!s.countries[foe].alive || linked(s, p, foe) || s.countries[p].overlord >= 0) { end(s, 'off'); return; }
  x.members = x.members.filter((m) => s.countries[m].alive && !atWar(s, m, p) && !linked(s, m, foe) && s.countries[m].overlord < 0);
  // Greift das Ziel uns an oder sind wir schon im Krieg mit ihm, stehen die anderen zu ihrem Wort
  if (atWar(s, p, foe)) {
    if (!x.members.length) { end(s, 'off'); return; }
    for (const m of x.members) if (!atWar(s, m, foe)) openWar(s, m, foe).help = p;
    x.hit = s.day; x.cells = s.stats[foe].cells;
    delete x.talk; delete x.due;
    s.events.push({ type: 'ring', how: 'strike', foe });
    return;
  }
  if (x.due !== undefined ? s.day >= x.due : s.day - x.since > RING_OPEN) { ringAct(s, 'drop'); return; }
  const q = x.talk;
  if (!q || s.day < q.until) return;
  delete x.talk;
  if (!s.countries[q.with].alive || linked(s, q.with, foe) || atWar(s, q.with, p)) { s.countries[p].treasury += q.pay; return; }
  const risk = ringRisk(s);
  s.countries[q.with].treasury += q.pay;
  x.members.push(q.with);
  s.events.push({ type: 'ring', how: 'join', foe, by: q.with });
  if (luck(s, q.with) >= risk) return;
  // Aufgeflogen: Das Ziel überfällt den Schwächsten der Runde
  const weak = [...x.members].sort((a, b) => power(s, a) - power(s, b) || a - b)[0];
  x.due = s.day + RING_DUE;
  addRelation(s, p, foe, RING_LEFT);
  if (!atWar(s, foe, weak)) openWar(s, foe, weak);
  s.events.push({ type: 'ring', how: 'out', foe, by: weak });
}
/** Vorschlag ohne ausgewähltes Land: der stärkste Nachbar, gegen den sich ein Gegenbündnis lohnt. */
export function ringGiant(s: GameState): number {
  const p = s.player;
  if (!s.cities || p < 0) return -1;
  return s.stats[p].neighbors.filter((c) => ringBlock(s, c) === '' && relation(s, p, c) < COOL).sort((a, b) => power(s, b) - power(s, a) || a - b)[0] ?? -1;
}
