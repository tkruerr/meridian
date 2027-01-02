// Fremdes Werben: Ist das Volk des Spielers unzufrieden, feiert ein glücklicherer Nachbar Feste in einer seiner Grenzregionen.
// Der Spieler feiert selbst, verbietet es, zahlt den Nachbarn aus oder macht sein Volk wieder zufrieden. Tut er nichts, stimmt
// die Region nach etwa einem Jahr für den Nachbarn. Gegenstück zum eigenen Werben (hearts.ts), ohne Zufallsstrom.

import { citiesOf } from './cities';
import { addRelation, allied, linked } from './diplomacy';
import { cedeLand, HEARTS_CELLS } from './hearts';
import { stability } from './mods';
import { weighty } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce, lacks } from './state';
import { cityLand } from './treaty';
import type { CourtAct, GameState } from './types';

export const COURT_FROM = 500, COURT_GAP = 900, COURT_SAD = 45, COURT_EDGE = 15, COURT_HAPPY = 55, COURT_CELLS = 40, COURT_AGAIN = 60;
export const COURT_FEAST = 15, COURT_FEAST_CUT = 40, COURT_FEAST_STAB = 2, COURT_BAN_STAB = -4, COURT_BAN_REL = -15, COURT_BAN_SLOW = 0.4, COURT_PAY = 25, COURT_PAY_REL = 10, COURT_ASK = 30, COURT_CLAIM = 365;
export const COURT_ACTS: readonly CourtAct[] = ['feast', 'ban', 'pay'];

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const courtCost = (s: GameState, act: CourtAct): number => (act === 'feast' ? COURT_FEAST : act === 'pay' ? COURT_PAY : 0) * inc(s);
export const courtBlock = (s: GameState, act: CourtAct): boolean => lacks(s, s.player, courtCost(s, act));
export const courtOpen = (s: GameState): boolean => !!s.stray?.ask && !s.exile && s.player >= 0 && s.countries[s.player].alive;
export const courtLand = (s: GameState): number[] => (s.stray ? cityLand(s, s.stray.by, s.player, s.stray.city) : []);
/** Zustimmung für den Nachbarn je Tag; sinkt wieder, sobald das eigene Volk zufrieden ist. */
export function courtPace(s: GameState): number {
  const x = s.stray!, mine = stability(s, s.player);
  if (mine >= COURT_HAPPY) return -0.5;
  return Math.max(0.1, 0.2 + 0.3 * ((stability(s, x.by) - mine) / 100)) * (x.ban ? COURT_BAN_SLOW : 1);
}
function suitor(s: GameState): { by: number; city: number } | null {
  const p = s.player, own = stability(s, p);
  const list = s.stats[p].neighbors.filter((n) => s.countries[n].alive && s.stats[n].cells >= HEARTS_CELLS && s.countries[n].overlord < 0 && !atWar(s, p, n) && !linked(s, p, n) && !allied(s, p, n) && !hasTruce(s, p, n) && stability(s, n) >= own + COURT_EDGE)
    .sort((a, b) => stability(s, b) - stability(s, a) || a - b);
  for (const by of list) {
    const city = citiesOf(s, p).filter((i) => cityLand(s, by, p, i).length > 0).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b)[0];
    if (city !== undefined) return { by, city };
  }
  return null;
}
function end(s: GameState, how: 'stay' | 'gone' | 'pay'): void {
  const { by, city } = s.stray!;
  delete s.stray;
  s.strayNext = s.day + COURT_GAP;
  s.events.push({ type: 'stray', how, by, city });
}
export function courtStep(s: GameState): void {
  const p = s.player, x = s.stray;
  if (!s.cities || p < 0 || s.exile || !s.countries[p].alive) return;
  if (!x) {
    if (s.day % 5 || s.day < (s.strayNext ?? COURT_FROM) || s.stats[p].cells < COURT_CELLS || stability(s, p) >= COURT_SAD || enemiesOf(s, p).length || !weighty(s)) return;
    const y = suitor(s);
    if (!y) return;
    s.stray = { ...y, since: s.day, v: 15, ask: s.day + COURT_ASK };
    s.events.push({ type: 'stray', how: 'start', ...y });
    return;
  }
  if (!s.countries[x.by].alive || atWar(s, p, x.by) || linked(s, p, x.by) || !courtLand(s).length) { end(s, 'stay'); return; }
  if (x.ask && s.day >= x.ask) delete x.ask;
  x.v = Math.min(100, x.v + courtPace(s));
  if (x.v <= 0) { end(s, 'stay'); return; }
  if (!x.ask && !x.again && x.v >= COURT_AGAIN && weighty(s)) { x.again = true; x.ask = s.day + COURT_ASK; s.events.push({ type: 'stray', how: 'again', by: x.by, city: x.city }); return; }
  if (x.v < 100 || x.ask) return;
  cedeLand(s, x.by, courtLand(s));
  (s.claims ??= []).push({ a: p, b: x.by, until: s.day + COURT_CLAIM }); // wer sich die Region zurückholt, empört niemanden
  end(s, 'gone');
}
export function answerCourt(s: GameState, act: CourtAct | 'none'): boolean {
  const p = s.player, x = s.stray;
  if (!x || !courtOpen(s)) return false;
  if (act === 'none') { delete x.ask; return true; }
  if (!COURT_ACTS.includes(act) || (act === 'ban' && x.ban) || courtBlock(s, act)) return false;
  const cost = courtCost(s, act);
  s.countries[p].treasury -= cost;
  delete x.ask;
  if (act === 'feast') { x.v = Math.max(1, x.v - COURT_FEAST_CUT); addStab(s, p, COURT_FEAST_STAB); }
  else if (act === 'ban') { x.ban = true; addStab(s, p, COURT_BAN_STAB); addRelation(s, p, x.by, COURT_BAN_REL); }
  else { s.countries[x.by].treasury += cost; addRelation(s, p, x.by, COURT_PAY_REL); end(s, 'pay'); return true; }
  s.events.push({ type: 'stray', how: act, by: x.by, city: x.city });
  return true;
}
