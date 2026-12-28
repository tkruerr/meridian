// Partnerstädte auf der Seite „Besucher“: bestehende Paare und Vorschläge für neue.

import { cityOwner, SISTER_MAX, SISTER_REL, sisterBlock, sisterCost, sisterPicks, type Sister } from '../sim';
import { t } from './i18n';
import { cityName, cmdBtn, flag, hint, type WinCtx } from './windows';

export function sisterHtml(c: WinCtx): string {
  const { s, esc } = c, list = s.sisters ?? [], picks = sisterPicks(s);
  const row = (x: Sister, btn: string): string => { const o = cityOwner(s, x.theirs); return `<li>${flag(c, o)}<span class="grow"><b>${esc(t('sis_pair', { a: cityName(s, x.mine, c.lang), b: cityName(s, x.theirs, c.lang) }))}</b><small>${esc(c.name(o))}</small></span>${btn}</li>`; };
  const have = list.map((x) => row(x, cmdBtn(c, esc(t('sis_leave')), { t: 'sister', mine: x.mine, theirs: -1 }, '', t('sis_leaveTip')))).join('');
  const offers = picks.map((x) => row(x, cmdBtn(c, `<span>${esc(t('sis_join'))} <small>${c.icon('Coins')}${esc(c.fmt(sisterCost(s)))}</small></span>`, { t: 'sister', mine: x.mine, theirs: x.theirs }, sisterBlock(s, x.mine, x.theirs) === 'gold' ? t('bb_gold') : ''))).join('');
  return `<h3>${esc(t('sis', { n: list.length, max: SISTER_MAX }))}</h3>${hint(c, t('sis_hint'))}${have || offers ? `<ul class="rows">${have}${offers}</ul>` : ''}${offers || list.length >= SISTER_MAX ? '' : hint(c, t('sis_none', { n: SISTER_REL }))}`;
}
