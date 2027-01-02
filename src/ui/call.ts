// Karte „Zu wenige Soldaten“: Im Krieg ist der Gegner deutlich stärker, und der Spieler entscheidet, ob das Land aufrüstet.

import { CALL_STAB, callCount, enemiesOf, foeMen, hireCount, mercCost, recruitCost, type CallAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { inTurn } from './films';
import { t } from './i18n';
import { bar, signed, type WinCtx } from './windows';

const ICON: Record<CallAct, string> = { now: 'Swords', flow: 'Users', hire: 'Coins', stay: 'Heart' };
export function callCard(c: WinCtx): string {
  const { s, esc, fmt } = c, n = callCount(s), own = s.stats[s.player].armyStrength, foe = foeMen(s), cost = recruitCost(s, s.player), h = hireCount(s), draft = n > 0 && !s.muster, push = !!s.callPush && !n && !s.muster;
  const sub = { now: t('call_now_s', { v: fmt(cost * n) }), flow: t(push ? 'call_push_s' : 'call_flow_s', { v: fmt(cost) }), hire: t('call_hire_s', { v: fmt(mercCost(s, s.player) * h) }), stay: t('call_stay_s', { v: signed(CALL_STAB) }) };
  const btn = (act: CallAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'call', act }))}">${c.icon(ICON[act])}<span>${esc(act === 'now' ? t(n === 1 ? 'call_now1' : 'call_now', { n }) : act === 'hire' ? t(h === 1 ? 'call_hire1' : 'call_hire', { n: h }) : t('call_' + act))}<small>${esc(sub[act])}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('call', 'call:ask', enemiesOf(s, s.player)[0])}<b>${esc(t(push ? 'call_push' : 'call'))}</b><p>${esc(t(push ? 'call_push_t' : inTurn('call_t', 4, s.call ?? 0), { own: fmt(own), foe: fmt(foe) }))}</p>${push ? '' : bar(own / Math.max(1, foe), 'low')}<div class="aims"><button data-a="film" data-v="${DEAL_FILM.call}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_call'))}</small></span></button>${draft ? btn('now') + btn('flow') : push ? btn('flow') : ''}${h ? btn('hire') : ''}${btn('stay')}</div><p class="hint">${esc(t('call_until', { date: c.fdate(s.call!) }))}</p></div>`;
}
