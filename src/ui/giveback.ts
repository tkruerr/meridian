// Karte „Der Besiegte klopft an“: Ein Gesandter bittet um die Heimat seines Volkes.

import { GB_ALLY_REL, GB_ALLY_THREAT, GB_GIFT_ALL, GB_GIFT_REL, GB_GIFT_STAB, GB_GIFT_THREAT, GB_NO_REL, GB_NO_STAB, GB_SELL_REL, GB_SELL_THREAT, GIVEBACK_ACTS, givebackBlock, givebackGold, givebackLand, type GivebackAct } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { landMap } from './planmap';
import { signed, type WinCtx } from './windows';

const ICON: Record<GivebackAct, string> = { sell: 'Coins', ally: 'HeartHandshake', gift: 'Heart', no: 'X' };
const REL: Record<GivebackAct, number> = { sell: GB_SELL_REL, ally: GB_ALLY_REL, gift: GB_GIFT_REL, no: GB_NO_REL }, THREAT = { sell: GB_SELL_THREAT, ally: GB_ALLY_THREAT, gift: GB_GIFT_THREAT, no: 0 };
export function givebackCard(c: WinCtx): string {
  const { s, esc, fmt } = c, foe = s.giveback!.foe!, land = givebackLand(s);
  const small = (a: GivebackAct): string => { const no = givebackBlock(s, a); return no ? t('gvb_no_' + no) : t('gvb_s_' + a, { g: fmt(givebackGold(s)), r: signed(REL[a]), b: signed(THREAT[a]), v: signed(a === 'no' ? GB_NO_STAB : GB_GIFT_STAB), n: signed(GB_GIFT_ALL) }); };
  const btn = (a: GivebackAct): string => `<button data-cmd="${esc(JSON.stringify({ t: 'giveback', act: a }))}" ${givebackBlock(s, a) ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('gvb_' + a))}<small>${esc(small(a))}</small></span></button>`;
  return `<div class="offer envoy waraim" role="dialog">${topicHtml('liege', 'giveback:ask', foe)}<b class="from">${flagHtml(s.countries[foe], 'huge')}${esc(t('gvb_h'))}</b><p>${esc(t('gvb_t', { c: c.name(foe), n: fmt(land.length) }))} ${esc(t('dl_until', { date: c.fdate(s.giveback!.until!) }))}</p><img class="landmap" alt="" src="${landMap(s, foe, [], land, c.lang)}"><div class="aims">${GIVEBACK_ACTS.map(btn).join('')}</div></div>`;
}
