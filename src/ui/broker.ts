// Lotte Häusle, Maklerin für Länder: Angebote auf der Karte, das Feilschen und der Vertrag.

import { BRK_CELLS, BRK_MOOD, BRK_WALK, brokerBids, brokerLand, brokerWorth, type BrokerAct } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { HAGGLE_FILM } from './haggle';
import { percent, t } from './i18n';
import { flag, type WinCtx } from './windows';

const pct = (v: number): string => `${Math.round(v * 100)}${percent()}`;
/** Name eines Grundstücks: die Stadt, wenn eine dabei ist */
export function brokerPlot(c: Pick<WinCtx, 's' | 'name' | 'lang'>, n: number): { name: string; cells: number; city: boolean } {
  const land = brokerLand(c.s, n), city = (c.s.cities ?? []).find((x) => land.includes(x.cell));
  return { name: t(city ? 'brk_city' : 'brk_plot', { c: c.name(n), city: city?.[c.lang] ?? '' }), cells: land.length, city: !!city };
}
export function brokerCard(c: WinCtx): string {
  const { s, esc, fmt } = c, b = s.broker!, gold = s.countries[s.player].treasury;
  const btn = (act: BrokerAct, at: number, pic: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'broker', act, at }))}" ${off ? 'disabled' : ''}>${pic}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const wrap = (topic: string, head: string, body: string, btns: string, hint: string) => `<div class="offer dilemma waraim" role="dialog">${topicHtml(topic, `film:${HAGGLE_FILM}`)}<div class="whois">${castHtml('lotte')}<b>${esc(head)}</b></div>${body}<div class="aims"><button data-a="film" data-v="${HAGGLE_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('fls_go_' + b.card))}</small></span></button>${btns}</div><p class="hint">${esc(hint)}</p></div>`;
  if (b.card === 'list') return wrap('brk_list', t('brk_h'), `<p>${esc(t('brk_t' + (b.n % 3)))}</p>`, b.list!.map((n, i) => {
    const x = brokerPlot(c, n);
    return btn('pick', n, flag(c, n), `${i + 1}. ${x.name}`, t('brk_plot_s', { n: x.cells, v: fmt(brokerWorth(s, n)) }), x.cells < BRK_CELLS);
  }).join('') + btn('no', 0, c.icon('ArrowLeft'), t('brk_no'), t('brk_no_s')), t('brk_note', { date: c.fdate(b.until!) }));
  const n = b.pick!, who = c.name(n);
  if (b.card === 'done') return wrap(b.won ? 'brk_won' : 'brk_deal', t(b.won ? 'brk_won_h' : 'brk_lost_h'), `<p>${esc(b.won ? t('brk_won_t', { n: b.cells ?? 0, v: fmt(b.ask!), p: pct(b.ask! / b.first!) }) : t('brk_lost_t', { c: who }))}</p>`, btn('ok', 0, c.icon('Check'), t(b.won ? 'brk_ok' : 'brk_ok_no'), t(b.won ? 'brk_ok_s' : 'brk_ok_no_s')), t('brk_done_n'));
  const { low, mid, pay } = brokerBids(s), short = (v: number): boolean => gold < v;
  const mood = `<div class="brkmood" title="${esc(t('brk_mood', { n: b.mood!, m: BRK_MOOD }))}"><span>${esc(t('brk_mood', { n: b.mood!, m: BRK_MOOD }))}</span>${Array.from({ length: BRK_MOOD }, (_, i) => `<i class="${i < b.mood! ? 'on' : ''}"></i>`).join('')}</div>`;
  return wrap('brk_deal', t('brk_deal_h', { c: who }), `<div class="brkprice">${flag(c, n)}<b>${esc(t('brk_price', { v: fmt(pay) }))}</b>${b.ask! < b.first! ? `<s>${esc(fmt(b.first!))}</s>` : ''}</div><p>${esc(t('brk_f_' + (b.face ?? 'start')))}</p>${mood}`,
    '<div class="brkbids">' + btn('low', 0, c.icon('Laugh'), t('brk_low', { v: fmt(low) }), t(short(low) ? 'brk_short' : 'brk_low_s'), short(low))
    + btn('mid', 0, c.icon('Handshake'), t('brk_mid', { v: fmt(mid) }), t(short(mid) ? 'brk_short' : 'brk_mid_s'), short(mid))
    + btn('pay', 0, c.icon('Coins'), t('brk_pay', { v: fmt(pay) }), t(short(pay) ? 'brk_short' : 'brk_pay_s'), short(pay)) + '</div>'
    + (b.tea || b.walk ? '' : btn('tea', 0, c.icon('Heart'), t('brk_tea'), t('brk_tea_s')))
    + (b.tea || b.walk ? '' : btn('walk', 0, c.icon('Footprints'), t('brk_walk'), t('brk_walk_s', { p: pct(BRK_WALK) })))
    + btn('no', 0, c.icon('ArrowLeft'), t('brk_leave'), t('brk_leave_s')), t('brk_deal_n', { date: c.fdate(b.until!) }));
}
