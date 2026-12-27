// Karte zum Aufmarsch an der Grenze: drei Auswege, jeder mit einer Schätzung, ob er reicht.

import { BUY_REL, BUY_STAB, buyCost, callCost, helper, loomBlock, loomFoe, loomHolds, CALL_FEE, SHOW_REL, showCost, type LoomAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { buy: 'Coins', call: 'Shield', show: 'Swords' };
export function loomCard(c: WinCtx): string {
  const { s, esc } = c, foe = loomFoe(s), by = helper(s, foe), who = { c: c.name(foe) };
  const cost = { buy: buyCost(s, foe), call: callCost(s), show: showCost(s) };
  const btn = (act: 'buy' | 'call' | 'show') => {
    const why = loomBlock(s, act), n = { ...who, h: by < 0 ? '' : c.name(by), r: signed(act === 'buy' ? BUY_REL : SHOW_REL), st: signed(BUY_STAB), f: Math.round(CALL_FEE * 100), v: c.fmt(cost[act]) };
    const sub = why ? t('lo_no_' + why, n) : `${t(`lo_${act}_s`, n)} ${act === 'buy' ? '' : t(loomHolds(s, act) ? 'lo_yes' : 'lo_maybe')}`;
    return `<button data-cmd="${esc(JSON.stringify({ t: 'loom', act }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t(act === 'call' && by < 0 ? 'lo_call0' : 'lo_' + act, n))}<small>${esc(sub)}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('loom', 'loom:ask', foe)}<b>${esc(t('lo'))}</b><p>${esc(t('lo_t', who))}</p><button class="link" data-a="pick" data-v="${foe}">${flag(c, foe)}${esc(c.name(foe))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.loom}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_loom'))}</small></span></button>${btn('buy')}${btn('call')}${btn('show')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'loom', act: 'none' satisfies LoomAct }))}">${esc(t('lo_none'))}</button></div>`;
}
