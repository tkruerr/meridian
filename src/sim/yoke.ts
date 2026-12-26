// Abrüstungsvertrag: Wer einen Krieg verliert, muss sein Heer oft fünf Jahre lang klein halten. Einige Wochen später fragt das eigene
// Militär, wie es weitergeht: Wort halten, sich freikaufen, heimlich aufrüsten oder den Vertrag offen zerreißen. Wer heimlich
// aufrüstet, weckt Verdacht, umso schneller, je größer das Heer wird. Fliegt es auf, will der Sieger Geld. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { jitter, quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState, YokeAct } from './types';

export const YOKE_ASK = 40, YOKE_OPEN = 30, YOKE_LEAST = 200; // Tage bis zur Frage, Bedenkzeit, so lange muss der Vertrag noch laufen
export const YOKE_KEEP_REL = 15, YOKE_KEEP_DAYS = 365, YOKE_BUY = 15, YOKE_TEAR_REL = -40, YOKE_TEAR_STAB = 5, YOKE_CLAIM = 365; // YOKE_BUY: Tage Einkommen je Restjahr
export const HEAT_EVERY = 30, HEAT_BASE = 5, HEAT_SIZE = 14, HEAT_SPAN = 6, HEAT_DOUBT = 55, HEAT_FULL = 100;
export const LULL_DAYS = 15, LULL_HEAT = 35, LOW_DAYS = 120, LOW_HEAT = 25, FINE_DAYS = 45, FINE_REL = -20;
const STAGES: Record<'ask' | 'doubt' | 'found', readonly YokeAct[]> = { ask: ['keep', 'buy', 'hide', 'tear'], doubt: ['lull', 'low', 'dare'], found: ['pay', 'stand'] };

const here = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
const pact = (s: GameState) => s.treaties?.find((x) => x.kind === 'disarm' && x.on === s.player);
export const yokeOpen = (s: GameState): boolean => !!s.yoke?.card && here(s) && !!pact(s);
export const yokeActs = (s: GameState): readonly YokeAct[] => (s.yoke?.card ? STAGES[s.yoke.card] : []);
/** Bis wann der Vertrag gilt und wie viele Männer er erlaubt. */
export const yokeTerms = (s: GameState): { until: number; cap: number } => { const x = pact(s); return { until: x?.until ?? s.day, cap: x?.cap ?? 0 }; };
export function yokeCost(s: GameState, act: YokeAct): number {
  const inc = Math.max(0.05, s.stats[s.player].income), left = (yokeTerms(s).until - s.day) / 365;
  return act === 'buy' ? Math.max(1, inc * YOKE_BUY * left) : act === 'lull' ? Math.max(1, inc * LULL_DAYS) : act === 'pay' ? Math.max(1, inc * FINE_DAYS) : 0;
}
export const yokeBlock = (s: GameState, act: YokeAct): '' | 'gold' => (yokeCost(s, act) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '');
/** Rüstet der Spieler gerade heimlich auf? Dann bremst ihn der Vertrag nicht, außer er hält gerade still. */
export const yokeHidden = (s: GameState, c: number): boolean => c === s.player && !!s.yoke?.hide && (s.yoke.low ?? 0) <= s.day;

/** Der Vertrag ist vom Tisch. Offen zerrissen, hat der Sieger ein Jahr lang einen Kriegsgrund. */
function end(s: GameState, foe: number, torn: boolean): void {
  const x = pact(s);
  s.treaties = s.treaties!.filter((y) => y !== x);
  delete s.yoke;
  if (!torn) return;
  (s.claims ??= []).push({ a: foe, b: s.player, until: s.day + YOKE_CLAIM });
  addRelation(s, s.player, foe, YOKE_TEAR_REL);
}
export function meetYoke(s: GameState, act: YokeAct): boolean {
  if (!yokeOpen(s) || !yokeActs(s).includes(act) || yokeBlock(s, act)) return false;
  const y = s.yoke!, p = s.player, foe = y.foe, gold = yokeCost(s, act);
  if (gold) s.countries[p].treasury -= gold;
  if (act === 'buy' || act === 'pay') s.countries[foe].treasury += gold;
  delete y.card;
  if (act === 'keep') { pact(s)!.until -= YOKE_KEEP_DAYS; addRelation(s, p, foe, YOKE_KEEP_REL); y.done = true; }
  else if (act === 'buy') end(s, foe, false);
  else if (act === 'hide') { y.hide = s.day; y.heat = 0; }
  else if (act === 'tear') { end(s, foe, true); addStab(s, p, YOKE_TEAR_STAB); }
  else if (act === 'lull') y.heat = Math.max(0, (y.heat ?? 0) - LULL_HEAT);
  else if (act === 'low') { y.heat = Math.max(0, (y.heat ?? 0) - LOW_HEAT); y.low = s.day + LOW_DAYS; }
  else if (act === 'dare') y.dared = true;
  else if (act === 'pay') { delete y.hide; delete y.heat; y.done = true; addRelation(s, p, foe, FINE_REL); }
  else if (act === 'stand') end(s, foe, true);
  s.events.push({ type: 'yoke', how: act, foe });
  return true;
}
const show = (s: GameState, card: 'ask' | 'doubt' | 'found'): void => {
  const y = s.yoke!;
  y.card = card; y.until = s.day + YOKE_OPEN;
  s.events.push({ type: 'yoke', how: card, foe: y.foe });
};
export function yokeStep(s: GameState): void {
  const x = s.cities && here(s) ? pact(s) : undefined;
  if (!x) { delete s.yoke; return; }
  if (s.yoke?.foe !== x.by) s.yoke = { foe: x.by, until: s.day + YOKE_ASK };
  const y = s.yoke!, day = s.day;
  if (y.card) {
    if (day < y.until) return;
    // Keine Antwort: Der Vertrag gilt weiter, Zweifel bleiben Zweifel. Ist man schon ertappt, zieht der Sieger seine Schlüsse
    const card = y.card;
    delete y.card;
    if (card === 'found') { s.events.push({ type: 'yoke', how: 'stand', foe: y.foe }); end(s, y.foe, true); }
    else if (card === 'doubt') y.dared = true;
    else y.done = true;
    return;
  }
  if (y.hide !== undefined) {
    if ((day - y.hide) % HEAT_EVERY || day === y.hide || (y.low ?? 0) > day) return;
    const over = Math.max(0, Math.min(3, s.stats[s.player].armyStrength / Math.max(1, x.cap ?? 1) - 1));
    y.heat = Math.min(HEAT_FULL, (y.heat ?? 0) + HEAT_BASE + HEAT_SIZE * over + jitter(s, 439, HEAT_SPAN));
    if (y.heat >= HEAT_FULL) show(s, 'found');
    else if (y.heat < HEAT_DOUBT) delete y.dared;
    else if (!y.dared) show(s, 'doubt');
    return;
  }
  if (!y.done && day >= y.until && x.until - day >= YOKE_LEAST && !enemiesOf(s, s.player).length && quiet(s)) show(s, 'ask');
}
