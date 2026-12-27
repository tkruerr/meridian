// Mitstreiter: Angebote im Kriegsplan und die Rechnung nach dem Sieg.

import { MATE_DUE, MATE_HOLD, MATE_LIE_REL, MATE_SUS, MATE_THANKS, mateBlock, mateCost, mateList, relation, type MateDeal } from '../sim';
import { topicHtml } from './art';
import { MATE_FILM } from './epoch';
import { flagHtml } from './flags';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<MateDeal, string> = { gold: 'Coins', promise: 'Handshake' };
/** Abschnitt im Kriegsplan: wer mit angreifen würde und was er dafür will. */
export function mateHtml(c: WinCtx): string {
  const { s, esc } = c, m = s.mate, x = s.scheme;
  if (!x) return '';
  if (m?.foe === x.foe) return `<p class="good">${esc(t(m.deal === 'gold' ? 'mt_have' : 'mt_have_p', { c: c.name(m.c) }))}</p>`;
  if (x.hit) return '';
  const rows = mateList(s).map((id) => {
    const btn = (['gold', 'promise'] as const).map((deal) => {
      const no = mateBlock(s, id, deal), v = c.fmt(mateCost(s, id, deal));
      return `<button data-cmd="${esc(JSON.stringify({ t: 'mate', act: 'ask', target: id, deal }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[deal])}<span>${esc(t('mt_' + deal, { v }))}<small>${esc(no === 'liar' ? t('mt_liar') : no === 'gold' ? t('bb_gold') : t('mt_s_' + deal, { d: MATE_HOLD[deal] }))}</small></span></button>`;
    }).join('');
    return `<div class="mate"><b>${flagHtml(s.countries[id])}${esc(c.name(id))}<small>${esc(t('mt_facts', { n: c.fmt(s.stats[id].armyStrength), r: signed(relation(s, s.player, id)) }))}</small></b><div class="aims">${btn}</div></div>`;
  }).join('');
  return `<h3>${esc(t('mt'))}</h3><p class="hint">${esc(t(rows ? 'mt_t' : 'mt_none', { c: c.name(x.foe), n: MATE_SUS }))}</p>${rows}`;
}
/** Nach dem Sieg fordert der Mitstreiter seinen Anteil. */
export function mateCard(c: WinCtx): string {
  const { s, esc } = c, m = s.mate!, due = m.due!, n = { c: c.name(m.c), foe: c.name(m.foe), v: c.fmt(due.gold), date: c.fdate(due.until), d: MATE_DUE }, poor = s.countries[s.player].treasury < due.gold;
  const b = (act: 'pay' | 'lie', icon: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'mate', act }))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${esc(t('mt_' + act, n))}<small>${esc(sub)}</small></span></button>`;
  return `<div class="offer envoy waraim" role="dialog">${topicHtml('of_alliance', 'ask:friend', m.c)}<b class="from">${flagHtml(s.countries[m.c], 'huge')}${esc(t('mt_due'))}</b><p>${esc(t('mt_due_t', n))}</p><div class="aims"><button data-a="film" data-v="${MATE_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('epo_go_mate'))}</small></span></button>${b('pay', 'Coins', poor ? t('mt_poor', n) : t('mt_pay_s', { r: signed(MATE_THANKS) }), poor)}${b('lie', 'X', t('mt_lie_s', { r: signed(MATE_LIE_REL) }))}</div></div>`;
}
