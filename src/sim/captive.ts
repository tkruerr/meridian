// Gefangene Generäle (nur Spieler): Geht eine Armee unter, gerät ihr General in Gefangenschaft. Der Spieler kauft ihn frei,
// lässt ihn herausholen, macht ihn zum Helden oder wartet. Fremde Generäle sind Verhandlungsmasse, auch für einen Tausch.

import { ARMY_SIZE } from './balance';
import { addRelation, addThreat } from './diplomacy';
import { CP_MAX, CP_START } from './front';
import { bump } from './counters';
import { mods } from './mods';
import { addStab } from './realm';
import { atWar } from './state';
import type { Army, Captive, CaptiveAct, GameState } from './types';
import { generalLevel, isFleet } from './units';

export const CAPTIVE_ASK = 40, CAPTIVE_GAP = 60, HERO_STAB = 6, HERO_FAIL = -4, QUIZ_CP = 25, QUIZ_XP = 0.06, QUIZ_REL = -12, FREE_REL = 20, FREE_THREAT = -4, FREE_WEARY = 0.1, HOME_REL = 6;
export const OWN_ACTS: readonly CaptiveAct[] = ['pay', 'raid', 'hero'], FOE_ACTS: readonly CaptiveAct[] = ['sell', 'quiz', 'free'];

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const lvl = (x: Captive): number => generalLevel(x.gen.xp);
/** Eine Armee ist untergegangen; `by` hat sie besiegt. */
export function noteCaptive(s: GameState, a: Army, by: number): void {
  const p = s.player;
  if (!s.cities || p < 0 || !a.gen || isFleet(a) || by < 0 || (a.owner !== p && by !== p)) return;
  const own = a.owner === p, h = (s.captives ??= {});
  if (own ? h.own : h.foe || (h.next ?? 0) > s.day) return; // höchstens einer auf jeder Seite
  h[own ? 'own' : 'foe'] = { gen: a.gen, land: own ? by : a.owner, ask: s.day + CAPTIVE_ASK };
  if (!own) h.next = s.day + CAPTIVE_GAP;
  s.events.push({ type: 'captive', how: own ? 'lost' : 'caught', name: a.gen.name, c: own ? by : a.owner });
}
/** Welche Frage offen ist: der eigene General zuerst. */
export function captiveOpen(s: GameState): 'own' | 'foe' | '' {
  if (!s.captives || s.player < 0 || !s.countries[s.player].alive || s.exile) return '';
  return s.captives.own?.ask ? 'own' : s.captives.foe?.ask ? 'foe' : '';
}
export const canSwap = (s: GameState): boolean => !!s.captives?.own && !!s.captives.foe && s.captives.own.land === s.captives.foe.land;
export const payCost = (s: GameState): number => inc(s, s.player) * (8 + 4 * lvl(s.captives!.own!));
export const sellGold = (s: GameState): number => { const x = s.captives!.foe!; return Math.min(Math.max(0, s.countries[x.land].treasury) * 0.6, inc(s, x.land) * (12 + 5 * lvl(x))); };
export const raidOdds = (s: GameState): number => { const x = s.captives!.own!; return Math.round(100 * Math.max(0.2, Math.min(0.8, 0.45 + 0.04 * lvl(x) + mods(s, s.player).spy - mods(s, x.land).spyDef))) / 100; };
export function captiveBlock(s: GameState, act: CaptiveAct): '' | 'gold' | 'poor' | 'no' {
  if (act === 'pay') return s.countries[s.player].treasury < payCost(s) ? 'gold' : '';
  if (act === 'sell') return sellGold(s) < 0.5 ? 'poor' : '';
  return act === 'swap' && !canSwap(s) ? 'no' : '';
}
/** Der befreite General übernimmt die stärkste Armee ohne Führung, sonst wartet er auf eine. */
function settle(s: GameState): void {
  const h = s.captives!;
  if (!h.home?.length) { delete h.home; return; }
  const a = s.armies.filter((x) => x.owner === s.player && !x.gen && !isFleet(x) && x.strength > ARMY_SIZE / 5).sort((x, y) => y.strength - x.strength || x.id - y.id)[0];
  if (a) a.gen = h.home.shift();
}
function back(s: GameState, how: 'pay' | 'raid' | 'swap' | 'home'): void {
  const h = s.captives!, x = h.own!;
  (h.home ??= []).push(x.gen);
  delete h.own;
  s.events.push({ type: 'captive', how, name: x.gen.name, c: x.land });
  settle(s);
}
export function meetCaptive(s: GameState, act: CaptiveAct): boolean {
  const p = s.player, h = s.captives, open = captiveOpen(s);
  if (!h || p < 0 || !s.countries[p].alive || s.exile) return false;
  if (act === 'ask') { // eine vertagte Frage wieder aufnehmen
    const x = h.own ?? h.foe;
    if (!x || open) return false;
    x.ask = s.day + CAPTIVE_ASK;
    return true;
  }
  if (!open || (act !== 'wait' && act !== 'swap' && !(open === 'own' ? OWN_ACTS : FOE_ACTS).includes(act)) || captiveBlock(s, act)) return false;
  const x = h[open]!, k = s.countries[p], name = x.gen.name, c = x.land;
  if (act === 'wait') { delete x.ask; return true; }
  if (act === 'swap') { delete h.foe; addRelation(s, p, c, HOME_REL); back(s, 'swap'); return true; }
  if (act === 'pay') { const v = payCost(s); k.treasury -= v; s.countries[c].treasury += v; back(s, 'pay'); return true; }
  if (act === 'raid') {
    if (((s.day * 41 + x.gen.xp * 13 + c * 7) % 100) / 100 < raidOdds(s)) { bump(s, 'raids'); back(s, 'raid'); return true; }
    addStab(s, p, HERO_FAIL);
  } else if (act === 'hero') addStab(s, p, HERO_STAB);
  else if (act === 'sell') { const v = sellGold(s); k.treasury += v; s.countries[c].treasury -= v; }
  else if (act === 'quiz') {
    k.cp = Math.min(CP_MAX, (k.cp ?? CP_START) + QUIZ_CP);
    for (const a of s.armies) if (a.owner === p) a.xp = Math.min(1, (a.xp ?? 0) + QUIZ_XP);
    addRelation(s, p, c, QUIZ_REL);
  } else {
    addRelation(s, p, c, FREE_REL);
    addThreat(s, p, FREE_THREAT);
    s.countries[c].weary = Math.min(1, (s.countries[c].weary ?? 0) + FREE_WEARY);
  }
  delete h[open];
  s.events.push({ type: 'captive', how: act === 'raid' ? 'dead' : act, name, c });
  return true;
}
export function captiveStep(s: GameState): void {
  const h = s.captives, p = s.player;
  if (!h || p < 0) return;
  if (!s.countries[p].alive) { delete s.captives; return; }
  for (const x of [h.own, h.foe]) if (x?.ask && s.day > x.ask) delete x.ask;
  // Mit dem Krieg endet die Gefangenschaft
  const over = (x?: Captive): boolean => !!x && (!s.countries[x.land].alive || !atWar(s, p, x.land));
  if (over(h.foe)) { s.events.push({ type: 'captive', how: 'left', name: h.foe!.gen.name, c: h.foe!.land }); if (s.countries[h.foe!.land].alive) addRelation(s, p, h.foe!.land, HOME_REL); delete h.foe; }
  if (over(h.own)) back(s, 'home');
  settle(s);
  if (!h.own && !h.foe && !h.home && (h.next ?? 0) <= s.day) delete s.captives;
}
