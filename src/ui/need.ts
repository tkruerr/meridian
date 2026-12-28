// Karte zur Stunde der Not.

import { ARMY_SIZE } from '../sim/balance';
import { recruitCost } from '../sim/actions';
import { enemiesOf, GAMBLE_MEN, homeShare, LEVY_MEN, LEVY_STAB, NEED_FX, NEED_IDS, needGold, type GameState, type NeedId } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ICON: Record<NeedId, string> = { levy: 'Shield', world: 'Megaphone', gamble: 'Swords' };
const STRONG = 0.75, SHAKY = 25; // ab diesem Anteil am Heer der Gegner lohnt der Gegenschlag; so unruhig verträgt das Volk kein Aufgebot
/** Ottos Rat: welcher Weg zur Lage passt und warum. */
export function needCounsel(s: GameState): { id: NeedId; why: 'even' | 'men' | 'gold' | 'weak' } {
  const p = s.player, k = s.countries[p], foes = enemiesOf(s, p).reduce((n, e) => n + s.stats[e].armyStrength, 0);
  if (s.stats[p].armyStrength >= STRONG * foes) return { id: 'gamble', why: 'even' };
  const calm = (k.stab ?? 60) >= SHAKY;
  if (k.manpower < 2 * ARMY_SIZE && calm) return { id: 'levy', why: 'men' };
  if (k.treasury < 2 * recruitCost(s, p) || !calm) return { id: 'world', why: 'gold' };
  return { id: 'levy', why: 'weak' };
}
export function needCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.need!;
  const extra: Record<NeedId, string> = {
    levy: `${t('awGain', { v: fmt(needGold(s, 'levy')) })}, ${t('neMen', { v: fmt(s.stats[s.player].manpowerCap * LEVY_MEN) })}, ${signed(LEVY_STAB)} ${t('awStab')}`,
    world: `${t('awGain', { v: fmt(needGold(s, 'world')) })}, ${t('neWorldSub', { c: c.name(x.foe) })}`,
    gamble: t('neGambleSub', { v: Math.round(GAMBLE_MEN * 100) }),
  };
  const btns = NEED_IDS.map((id) => `<button data-cmd="${esc(JSON.stringify({ t: 'need', id }))}">${c.icon(ICON[id])}<span>${esc(t('ne_' + id))}<small>${esc(`${extra[id]}, ${t('neFor', { n: NEED_FX[id].days })} ${fxText(NEED_FX[id].fx)}`)}</small></span></button>`).join('');
  const tip = needCounsel(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('need', 'need:world', x.foe)}<b>${esc(t('neTitle'))}</b><p>${esc(t('neText', { c: c.name(x.foe), n: Math.round(homeShare(s) * 100) }))} ${esc(t('dl_until', { date: c.fdate(x.until) }))}</p><p class="hint">${esc(t('nd_tip', { x: t('ne_' + tip.id) }))} ${esc(t('nd_' + tip.why))}</p><div class="aims">${btns}</div><button class="link" data-a="film" data-v="5">${esc(t('fm_watch'))}</button></div>`;
}
