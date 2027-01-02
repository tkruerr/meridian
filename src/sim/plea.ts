// Bitte um Kriegshilfe: Wer selbst angreift oder allein kämpft, kann einen Verbündeten bitten, in einen laufenden Krieg
// einzutreten. Der Verbündete wägt ab: Freundschaft, eigene Kriege, Reichweite und Aussicht auf Sieg. Der Gefallen kostet Ansehen.

import { spared } from './actions';
import { power } from './ai-diplomacy';
import { addRelation, allied, linked, openWar, relation } from './diplomacy';
import { cellDistance } from './grid';
import { atWar, enemiesOf, hasTruce } from './state';
import type { GameState } from './types';

export const PLEA_REL = 35, PLEA_REL_RIVAL = 10; // nötige Beziehung, gegen den eigenen Erzrivalen genügt weniger
export const PLEA_COST = 10; // Beziehung, die der Gefallen kostet
export const PLEA_DAYS = 180; // so lange kann man danach niemanden bitten
export const PLEA_RANGE = 60, PLEA_ODDS = 0.9;
const PLEA_WEARY = 0.4;
/** Was der Verbündete verlangt: Beziehung, Aussicht auf Sieg, Reichweite, und was der Gefallen kostet. */
export interface PleaTerms { rel: number; odds: number; range: number; cost: number }
const USUAL: PleaTerms = { rel: PLEA_REL, odds: PLEA_ODDS, range: PLEA_RANGE, cost: PLEA_COST };

export type PleaBlock = '' | 'impossible' | 'wait' | 'neutral' | 'truce' | 'busy' | 'weary' | 'relation' | 'far' | 'weak';

/** Würde `ally` für `by` in den Krieg gegen `foe` eintreten? '' heißt ja, sonst der Grund. */
export function pleaBlock(s: GameState, by: number, ally: number, foe: number, want: PleaTerms = USUAL): PleaBlock {
  const a = s.countries[ally], f = s.countries[foe], c = s.countries[by];
  if (!a?.alive || !f?.alive || !c?.alive || ally === s.player || !allied(s, by, ally) || !atWar(s, by, foe) || atWar(s, ally, foe) || ally === foe) return 'impossible';
  if ((c.nextPlea ?? 0) > s.day) return 'wait';
  if (s.saga && spared(s, foe)) return 'neutral'; // die Kriege der Kampagne sind Zweikämpfe
  if (linked(s, ally, foe) || a.neutral !== undefined) return 'neutral';
  if (hasTruce(s, ally, foe)) return 'truce';
  if (enemiesOf(s, ally).length) return 'busy';
  if ((a.weary ?? 0) > PLEA_WEARY) return 'weary';
  if (relation(s, ally, by) < (a.rival === foe ? Math.min(PLEA_REL_RIVAL, want.rel) + Math.max(0, want.rel - PLEA_REL) : want.rel) || relation(s, ally, foe) > relation(s, ally, by)) return 'relation';
  if (!s.stats[ally].neighbors.includes(foe) && cellDistance(a.capital, f.capital, s.W) > want.range) return 'far';
  let ours = power(s, ally), theirs = power(s, foe);
  for (const e of enemiesOf(s, foe)) ours += power(s, e);
  for (const e of enemiesOf(s, by)) if (e !== foe && linked(s, e, foe)) theirs += power(s, e);
  return ours < want.odds * theirs ? 'weak' : '';
}

export function plea(s: GameState, by: number, ally: number, foe: number, want: PleaTerms = USUAL): boolean {
  if (pleaBlock(s, by, ally, foe, want) !== '') return false;
  s.countries[by].nextPlea = s.day + PLEA_DAYS;
  openWar(s, ally, foe).help = by;
  if (want.cost) addRelation(s, by, ally, -want.cost);
  s.events.push({ type: 'callToArms', ally, helps: by, against: foe });
  return true;
}

// ---------- Bitte eines Bots an den Spieler ----------

export const ASK_DAYS = 30, ASK_PAUSE = 365; // Bedenkzeit; höchstens eine Bitte im Jahr
export const ASK_THANKS = 25, ASK_REFUSED = 8; // Beziehung bei Ja und bei Nein (auch durch Schweigen)

/** Kann `by` den Spieler gerade sinnvoll um Hilfe gegen `foe` bitten? */
const askable = (s: GameState, by: number, foe: number): boolean => {
  const p = s.player;
  return p >= 0 && by !== p && !!s.countries[p]?.alive && s.countries[by].alive && s.countries[foe].alive && allied(s, by, p) && atWar(s, by, foe) &&
    !atWar(s, p, foe) && !linked(s, p, foe) && !hasTruce(s, p, foe) && s.countries[p].neutral === undefined && s.countries[p].overlord < 0;
};
export function askPlayer(s: GameState, by: number, foe: number): boolean {
  const p = s.player;
  if (s.pleaAsk || (s.nextAsk ?? 0) > s.day || !askable(s, by, foe) || enemiesOf(s, p).length) return false;
  // Nur wenn der Spieler auch hinkommt
  if (!s.stats[p].neighbors.includes(foe) && cellDistance(s.countries[p].capital, s.countries[foe].capital, s.W) > PLEA_RANGE) return false;
  s.pleaAsk = { from: by, foe, until: s.day + ASK_DAYS };
  s.nextAsk = s.day + ASK_PAUSE;
  s.events.push({ type: 'pleaAsk', from: by, to: p, foe });
  return true;
}
export function answerPlea(s: GameState, help: boolean): boolean {
  const q = s.pleaAsk;
  if (!q) return false;
  delete s.pleaAsk;
  if (!askable(s, q.from, q.foe)) return false;
  if (help) {
    openWar(s, s.player, q.foe);
    s.events.push({ type: 'callToArms', ally: s.player, helps: q.from, against: q.foe });
  }
  addRelation(s, s.player, q.from, help ? ASK_THANKS : -ASK_REFUSED);
  return true;
}
/** Täglich: erledigte Bitten verfallen folgenlos, unbeantwortete gelten als Nein. */
export function pleaStep(s: GameState): void {
  const q = s.pleaAsk;
  if (!q) return;
  if (!askable(s, q.from, q.foe)) delete s.pleaAsk;
  else if (q.until <= s.day) answerPlea(s, false);
}
