// Karte „Zu wenige Soldaten“: Im Krieg ist der Gegner deutlich stärker, und der Spieler entscheidet, ob das Land aufrüstet.

import { CALL_STAB, callCount, foeMen, recruitCost, type CallAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { bar, signed, type WinCtx } from './windows';

const ICON: Record<CallAct, string> = { now: 'Swords', flow: 'Users', stay: 'Heart' };
export function callCard(c: WinCtx): string {
  const { s, esc, fmt } = c, n = callCount(s), own = s.stats[s.player].armyStrength, foe = foeMen(s), cost = recruitCost(s, s.player);
  const sub = { now: t('call_now_s', { v: fmt(cost * n) }), flow: t('call_flow_s', { v: fmt(cost) }), stay: t('call_stay_s', { v: signed(CALL_STAB) }) };
  const btn = (act: CallAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'call', act }))}">${c.icon(ICON[act])}<span>${esc(act === 'now' ? t(n === 1 ? 'call_now1' : 'call_now', { n }) : t('call_' + act))}<small>${esc(sub[act])}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('call')}<b>${esc(t('call'))}</b><p>${esc(t('call_t', { own: fmt(own), foe: fmt(foe) }))}</p>${bar(own / Math.max(1, foe), 'low')}<div class="aims">${btn('now')}${btn('flow')}${btn('stay')}</div><p class="hint">${esc(t('call_until', { date: c.fdate(s.call!) }))}</p></div>`;
}
