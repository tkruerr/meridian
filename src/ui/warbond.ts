// Kriegsanleihe: Nach dem Krieg will das Volk sein Geld zurück.

import { BOND_ACTS, BOND_BAN, BOND_STAB, BOND_WAIT, warbondBlock, warbondCost, type WarbondAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<WarbondAct, string> = { full: 'HeartHandshake', half: 'Coins', late: 'Hourglass', none: 'Flag' };
export function warbondCard(c: WinCtx): string {
  const { s, esc, fmt } = c, b = s.warbond!;
  const btn = (a: WarbondAct) => {
    const no = warbondBlock(s, a), v = fmt(warbondCost(s, a));
    return `<button data-cmd="${esc(JSON.stringify({ t: 'warbond', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('anl_' + a))}<small>${esc(no === 'gold' ? t('pe_no_gold', { v }) : no ? t('anl_once') : t(`anl_${a}_s`, { v, st: signed(BOND_STAB[a]), y: Math.round(BOND_BAN / 365), m: Math.round(BOND_WAIT / 30) }))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('warbond', 'warbond:' + (b.late ? 'again' : 'ask'))}<b>${esc(t('anl'))}</b><p>${esc(t(b.late ? 'anl_t2' : 'anl_t', { v: fmt(b.sum) }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.warbond}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_warbond'))}</small></span></button>${BOND_ACTS.map(btn).join('')}</div><p class="hint">${esc(t('anl_until', { date: c.fdate(b.open!) }))}</p></div>`;
}
