// Karte zur Stunde der Not.

import { GAMBLE_MEN, homeShare, LEVY_MEN, LEVY_STAB, NEED_FX, NEED_IDS, needGold, type NeedId } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ICON: Record<NeedId, string> = { levy: 'Shield', world: 'Megaphone', gamble: 'Swords' };
export function needCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.need!;
  const extra: Record<NeedId, string> = {
    levy: `${t('awGain', { v: fmt(needGold(s, 'levy')) })} · ${t('neMen', { v: fmt(s.stats[s.player].manpowerCap * LEVY_MEN) })} · ${signed(LEVY_STAB)} ${t('awStab')}`,
    world: `${t('awGain', { v: fmt(needGold(s, 'world')) })} · ${t('neWorldSub', { c: c.name(x.foe) })}`,
    gamble: t('neGambleSub', { v: Math.round(GAMBLE_MEN * 100) }),
  };
  const btns = NEED_IDS.map((id) => `<button data-cmd="${esc(JSON.stringify({ t: 'need', id }))}">${c.icon(ICON[id])}<span>${esc(t('ne_' + id))}<small>${esc(`${extra[id]} · ${t('neFor', { n: NEED_FX[id].days })} ${fxText(NEED_FX[id].fx)}`)}</small></span></button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('need', 'need:world', x.foe)}<b>${esc(t('neTitle'))}</b><p>${esc(t('neText', { c: c.name(x.foe), n: Math.round(homeShare(s) * 100) }))} ${esc(t('dl_until', { date: c.fdate(x.until) }))}</p><div class="aims">${btns}</div><button class="link" data-a="film" data-v="5">${esc(t('fm_watch'))}</button></div>`;
}
