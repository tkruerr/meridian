// Kapitulation: Wer einen Krieg klar verliert, kann sich dem Sieger unterwerfen, statt ausgelöscht zu werden.
// Er bekommt sein besetztes Kernland zurück und wird Vasall. Bots tun das auch und bieten es dem Spieler an.

import { VASSAL_DEMAND_SCORE } from './balance';
import { canVassalize, makePeace, returnLand, vassalize, warScore } from './actions';
import { power } from './ai-diplomacy';
import { styleOf } from './ai-style';
import { relation } from './diplomacy';
import { enemiesOf, findWar, updateGeography, updateStats } from './state';
import type { GameState } from './types';

export const YIELD_DAYS = 20; // so lange muss ein Krieg mindestens dauern
export const YIELD_SCORE = 0.15; // so weit muss man für ein Angebot zurückliegen
const PROUD_SCORE = 0.8; // Festungsländer kämpfen fast bis zuletzt
const HOPELESS = 0.4; // Kräfte aller Gegner des Feindes im Verhältnis zu seinen
const HATE = -60; // so verhassten Ländern gewähren Eroberer keine Gnade
export const YIELD_ASK = 20;
const ASK_PAUSE = 90;

export type YieldBlock = '' | 'impossible' | 'early' | 'size' | 'score' | 'greedy';

/** Würde `to` die Unterwerfung von `who` annehmen? '' heißt ja, sonst der Grund. */
export function yieldBlock(s: GameState, who: number, to: number): YieldBlock {
  const w = findWar(s, who, to), c = s.countries[to];
  if (!w || !s.cities || s.countries[who].overlord >= 0 || c.overlord >= 0) return 'impossible';
  if (!canVassalize(s, to, who)) return 'size';
  if (s.day - w.start < YIELD_DAYS) return 'early';
  if (warScore(s, w, who) > -YIELD_SCORE) return 'score';
  // Erzrivalen und verhasste Nachbarn wollen Eroberer ganz vernichten
  return to !== s.player && (c.rival === who || (styleOf(s, to) === 'conqueror' && relation(s, to, who) < HATE)) ? 'greedy' : '';
}

export function surrender(s: GameState, who: number, to: number): boolean {
  if (yieldBlock(s, who, to) !== '') return false;
  returnLand(s, who, to);
  updateStats(s);
  updateGeography(s);
  makePeace(s, who, to);
  vassalize(s, who, to);
  if (s.yieldAsk?.from === who) delete s.yieldAsk;
  return true;
}

/** Bot in aussichtsloser Lage: dem stärksten Gegner die Unterwerfung anbieten. */
export function aiSurrender(s: GameState, id: number): boolean {
  let foe = -1, most = 0;
  for (const e of enemiesOf(s, id)) { const p = power(s, e); if (p > most) { most = p; foe = e; } }
  if (foe < 0 || yieldBlock(s, id, foe) !== '') return false;
  if (warScore(s, findWar(s, id, foe)!, id) > -(styleOf(s, id) === 'fortress' ? PROUD_SCORE : VASSAL_DEMAND_SCORE)) return false;
  if (enemiesOf(s, foe).reduce((v, x) => v + power(s, x), 0) > HOPELESS * most) return false; // andere helfen noch
  if (foe !== s.player) return surrender(s, id, foe);
  if (s.yieldAsk || (s.countries[id].nextYield ?? 0) > s.day) return false;
  s.countries[id].nextYield = s.day + ASK_PAUSE;
  s.yieldAsk = { from: id, until: s.day + YIELD_ASK };
  s.events.push({ type: 'yieldAsk', from: id, to: foe });
  return false;
}

export function answerYield(s: GameState, yes: boolean): boolean {
  const q = s.yieldAsk;
  if (!q) return false;
  delete s.yieldAsk;
  return yes ? surrender(s, q.from, s.player) : true;
}

/** Täglich: Angebote verfallen mit der Frist oder wenn sie nicht mehr möglich sind. */
export function yieldStep(s: GameState): void {
  const q = s.yieldAsk;
  if (q && (q.until <= s.day || yieldBlock(s, q.from, s.player) !== '')) delete s.yieldAsk;
}
