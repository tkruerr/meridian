// Krieg an mehreren Fronten (nur Spieler): Kämpfen mehrere Gegner gemeinsam gegen ihn, lässt sich der unwilligste
// herausbrechen: mit Gold sofort, mit Gerüchten vielleicht, mit einem schnellen Sieg im Feld aus eigener Kraft.

import { jitter } from './pace';
import { aiAcceptsPeace, makePeace } from './actions';
import { bump } from './counters';
import { addRelation, allied, breakAlliance, relation } from './diplomacy';
import { addStab } from './realm';
import { enemiesOf, findWar, updateStats } from './state';
import type { GameState, WedgeAct } from './types';

export const WEDGE_ACTS: readonly WedgeAct[] = ['buy', 'rumor', 'blow'];
export const WEDGE_ASK = 25, WEDGE_GAP = 4, WEDGE_REST = 120, WEDGE_AGE = 10, WEDGE_ODDS = 0.8;
export const RUMOR_DAYS = 30, RUMOR_PAY = 6, RUMOR_REL = -15, BLOW_DAYS = 90, BLOW_STAB = 5, BLOW_FAIL = -4;

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const men = (s: GameState, c: number): number => s.stats[c].armyStrength;
export const wedgeOpen = (s: GameState): boolean => !!s.wedge && !s.wedge.act && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const wedgeCost = (s: GameState, act: WedgeAct): number => (act === 'buy' ? Math.max(12 * inc(s, s.player), 20 * inc(s, s.wedge!.foe)) : act === 'rumor' ? RUMOR_PAY * inc(s, s.player) : 0);
export const wedgeBlock = (s: GameState, act: WedgeAct): boolean => act !== 'blow' && s.countries[s.player].treasury < wedgeCost(s, act);
/** So viele Schlachten müssen gegen das Land gewonnen werden. */
export const blowNeed = (s: GameState): number => (men(s, s.wedge!.foe) > 0.6 * men(s, s.player) ? 3 : men(s, s.wedge!.foe) > 0.25 * men(s, s.player) ? 2 : 1);
/** Aussicht, dass Gerüchte wirken: Zwist unter den Gegnern, Kriegsmüdigkeit und ein guter Draht zum Spieler helfen. */
export function rumorChance(s: GameState): number {
  const { foe, lead } = s.wedge!, v = 0.45 - relation(s, foe, lead) / 250 + relation(s, foe, s.player) / 400 + 0.3 * (s.countries[foe].weary ?? 0);
  return Math.round(100 * Math.max(0.15, Math.min(0.85, v))) / 100;
}
export const wedgeWins = (s: GameState): number => Math.max(0, (findWar(s, s.player, s.wedge!.foe)?.log?.won ?? 0) - (s.wedge!.won ?? 0));

/** Der unwilligste Mitkämpfer: nicht der stärkste Gegner, kein Vasall und noch nicht zum Frieden bereit. */
function pick(s: GameState): { foe: number; lead: number } | undefined {
  const p = s.player, foes = enemiesOf(s, p).filter((e) => s.countries[e].alive);
  if (foes.length < 2 || foes.reduce((n, e) => n + men(s, e), 0) < WEDGE_ODDS * men(s, p)) return undefined;
  const lead = foes.reduce((a, b) => (men(s, b) > men(s, a) ? b : a));
  const will = (e: number) => relation(s, e, lead) - relation(s, e, p) - 60 * (s.countries[e].weary ?? 0);
  const foe = foes.filter((e) => e !== lead && s.countries[e].overlord < 0 && s.day - findWar(s, e, p)!.start >= WEDGE_AGE && !aiAcceptsPeace(s, e, p))
    .sort((a, b) => will(a) - will(b) || a - b)[0];
  return foe === undefined ? undefined : { foe, lead };
}
function leave(s: GameState, how: WedgeAct): void {
  const { foe, lead } = s.wedge!, p = s.player;
  delete s.wedge;
  bump(s, 'wedges');
  if (how === 'rumor' && allied(s, foe, lead)) breakAlliance(s, foe, lead, foe, -30);
  makePeace(s, p, foe);
  s.events.push({ type: 'wedge', how: 'out', by: how, foe, lead });
  if (how === 'blow') addStab(s, p, BLOW_STAB);
  updateStats(s);
}
export function meetWedge(s: GameState, act: WedgeAct | 'none'): boolean {
  if (!wedgeOpen(s) || (act !== 'none' && (!WEDGE_ACTS.includes(act) || wedgeBlock(s, act)))) return false;
  const w = s.wedge!, v = act === 'none' ? 0 : wedgeCost(s, act);
  if (act === 'none') { delete s.wedge; return true; }
  s.countries[s.player].treasury -= v;
  if (act === 'buy') {
    s.countries[w.foe].treasury += v;
    leave(s, 'buy');
    return true;
  }
  if (act === 'rumor') w.odds = rumorChance(s);
  else { w.need = blowNeed(s); w.won = findWar(s, s.player, w.foe)?.log?.won ?? 0; }
  w.act = act;
  w.until = s.day + (act === 'rumor' ? RUMOR_DAYS : BLOW_DAYS);
  s.events.push({ type: 'wedge', how: act, foe: w.foe, lead: w.lead });
  return true;
}
export function wedgeStep(s: GameState): void {
  const p = s.player, w = s.wedge;
  if (!s.cities || p < 0) return;
  if (w) {
    // Der Krieg mit ihm ist vorbei oder die anderen sind schon draußen: Die Frage hat sich erledigt
    const foes = enemiesOf(s, p);
    if (!s.countries[p].alive || s.exile || !foes.includes(w.foe) || (!w.act && !foes.includes(w.lead))) { delete s.wedge; return; }
    if (w.act === 'blow' && wedgeWins(s) >= w.need!) { leave(s, 'blow'); return; }
    if (s.day < w.until) return;
    if (!w.act) { delete s.wedge; return; }
    if (w.act === 'rumor' && ((w.foe * 53 + w.until * 37 + w.lead * 11) % 100) / 100 < w.odds!) { leave(s, 'rumor'); return; }
    if (w.act === 'rumor') addRelation(s, p, w.foe, RUMOR_REL);
    else addStab(s, p, BLOW_FAIL);
    s.events.push({ type: 'wedge', how: 'fail', by: w.act, foe: w.foe, lead: w.lead });
    delete s.wedge;
    return;
  }
  if (s.day % 5 !== 4 || s.day < (s.wedgeNext ?? 0) || !s.countries[p].alive || s.exile || s.day - (s.asked ?? 0) < WEDGE_GAP || s.need) return; // im Krieg ist selten Ruhe, ein kurzer Abstand genügt
  const x = pick(s);
  if (!x) return;
  s.wedge = { ...x, until: s.day + WEDGE_ASK };
  s.wedgeNext = s.day + WEDGE_REST + jitter(s, 4, 80);
  s.events.push({ type: 'wedge', how: 'start', ...x });
}
