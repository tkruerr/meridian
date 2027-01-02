// Der Krieg kippt (nur Spieler): Der Feind ist stärker und hält schon spürbar Heimatland, aber noch ist das meiste da. Jetzt wäre ein Frieden
// billig. Er steht sonst nur in der Seitenleiste, und „Der letzte Zug“ kommt erst, wenn zwei Drittel weg sind. Ohne Zufallsstrom.

import { recruit } from './actions';
import { bump } from './counters';
import type { Fx } from './mods';
import { musterRoom } from './muster';
import { addStab } from './realm';
import { enemiesOf, findWar, updateStats } from './state';
import { signTreaty, type Clause } from './treaty';
import type { GameState, TideAct } from './types';
import { isFleet } from './units';
import { cheapPeace, foeRatio, lostShare, sideRatio, sue, sueBlock, sueList, worstFoe, type SueKind } from './ways';

export const TIDE_ACTS: readonly TideAct[] = ['peace', 'push', 'no'];
export const TIDE_LOST = 0.08, TIDE_RATIO = 1.1, TIDE_AGE = 12, TIDE_OPEN = 20, TIDE_REST = 120, TIDE_GAP = 8;
export const TIDE_GOOD = 2.2, TIDE_HARD = 3; // so viel stärker darf der Feind sein, damit „Alles nach vorn“ meist oder manchmal Land zurückholt (gemessen in 30 Kriegen)
export const TIDE_MEN = 4, TIDE_DAYS = 60, TIDE_PUSH_STAB = -3, TIDE_NO_STAB = 2;
export const TIDE_BACK = 0.02, TIDE_WON_STAB = 8, TIDE_WON_MORALE = 0.3; // weniger als so viel Heimat besetzt: Das Blatt hat sich gewendet
export const TIDE_FX: Fx = { dmg: 0.15, def: 0.1, speed: 0.2 };

const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && s.countries[s.player].overlord < 0;
export const tideOpen = (s: GameState): boolean => fit(s) && s.tide?.until !== undefined;
/** Der beste Frieden, den `foe` jetzt unterschreibt: am liebsten umsonst, sonst erkauft mit Gold, Waffen oder zuletzt Land. */
export function tidePeace(s: GameState, foe: number): { list: Clause[]; sue?: SueKind } | null {
  const list = cheapPeace(s, foe);
  if (list) return { list };
  if (sueBlock(s, foe)) return null;
  for (const kind of ['gold', 'arms', 'land'] as const) { const l = sueList(s, foe, kind); if (l) return { list: l, sue: kind }; }
  return null;
}
export const tideOdds = (s: GameState): 'good' | 'hard' | 'bad' => { const r = sideRatio(s); return r <= TIDE_GOOD ? 'good' : r <= TIDE_HARD ? 'hard' : 'bad'; };
export const tideArmies = (s: GameState): number => Math.min(TIDE_MEN, musterRoom(s));
const troops = (s: GameState): GameState['armies'] => s.armies.filter((a) => a.owner === s.player && !isFleet(a));
export const tideBlock = (s: GameState, act: TideAct): '' | 'none' | 'men' => (!tideOpen(s) || (act === 'peace' && !tidePeace(s, s.tide!.foe!)) ? 'none' : act === 'push' && !troops(s).length && !tideArmies(s) ? 'men' : '');
export function tideAct(s: GameState, act: TideAct): boolean {
  if (!TIDE_ACTS.includes(act) || tideBlock(s, act)) return false;
  const p = s.player, x = s.tide!, foe = x.foe!; let n = 0;
  delete x.until; delete x.foe;
  if (act === 'peace') {
    const deal = tidePeace(s, foe)!;
    if (deal.sue) sue(s, foe, deal.sue); else signTreaty(s, p, foe, deal.list);
    bump(s, 'tide');
  } else if (act === 'push') {
    const want = tideArmies(s);
    while (n < want && recruit(s, p)) n++;
    for (const a of troops(s)) { a.auto = true; a.focus = foe; a.morale = 1; delete a.led; delete a.wait; delete a.rest; if (a.stance === 'hold') delete a.stance; }
    x.fx = s.day + TIDE_DAYS; addStab(s, p, TIDE_PUSH_STAB);
  } else addStab(s, p, TIDE_NO_STAB);
  if (act !== 'peace') x.hope = foe;
  s.events.push({ type: 'tide', how: act, foe, n });
  updateStats(s);
  return true;
}
export const tideFx = (s: GameState): Fx | undefined => ((s.tide?.fx ?? 0) > s.day ? TIDE_FX : undefined);
export function tideStep(s: GameState): void {
  if (!s.cities || s.player < 0 || s.day % 3 !== 1) return;
  const p = s.player, x = s.tide;
  if (x?.until !== undefined && (!fit(s) || s.day > x.until || !enemiesOf(s, p).includes(x.foe!))) { delete x.until; delete x.foe; }
  // Weitergekämpft und die Heimat zurückgeholt: Das ganze Land jubelt. Endet der Krieg vorher, war es das
  if (x?.hope !== undefined) {
    const foe = x.hope;
    if (!fit(s) || !enemiesOf(s, p).includes(foe)) delete x.hope;
    else if (lostShare(s) < TIDE_BACK) {
      delete x.hope; addStab(s, p, TIDE_WON_STAB); bump(s, 'turned');
      for (const a of troops(s)) a.morale = Math.min(1, a.morale + TIDE_WON_MORALE);
      s.events.push({ type: 'tide', how: 'won', foe, n: TIDE_WON_STAB });
    }
  }
  // Der Außenminister verhandelt selbst, und in höchster Not fragt „Der letzte Zug“
  if (!fit(s) || s.tide?.until !== undefined || (x?.next ?? 0) > s.day || s.last?.until || s.need || (s.bigAsk !== undefined && s.day - s.bigAsk < TIDE_GAP) || s.deputy?.on.includes('abroad')) return;
  if (!enemiesOf(s, p).length || lostShare(s) < TIDE_LOST || foeRatio(s) < TIDE_RATIO) return;
  const foe = worstFoe(s);
  if (foe < 0 || s.day - findWar(s, p, foe)!.start < TIDE_AGE || !tidePeace(s, foe)) return;
  s.tide = { ...x, next: s.day + TIDE_REST, foe, until: s.day + TIDE_OPEN };
  s.events.push({ type: 'tide', how: 'start', foe, n: Math.round(lostShare(s) * 100) });
}
