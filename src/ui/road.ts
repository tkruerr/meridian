// Große Handelsroute: Abschnitt im Handelsfenster, Karte für die Forderung eines Landes und Zeile in der Lage.

import { detour, giftPay, nextBlock, planBlock, roadAsk, roadGold, roadOpen, roadPath, roadPay, roadShare, roadWilling, sectionState, relation, ROUTE_CLOSED, ROUTE_DAYS, ROUTE_GOAL, ROUTE_MAX, ROUTE_MIN, ROUTE_REFUSE, ROUTE_SHARE, ROUTE_YIELD, type RoadMove } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { build: 'Truck', detour: 'Split', share: 'Scale', gift: 'Coins', refuse: 'Hand' };
const move = (c: WinCtx, act: RoadMove, text: string, sub: string, off = false): string =>
  `<button data-cmd="${c.esc(JSON.stringify({ t: 'road', act }))}" ${off ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${c.esc(text)}<small>${c.esc(sub)}</small></span></button>`;
const link = (c: WinCtx, x: number): string => `<button class="link" data-a="pick" data-v="${x}">${c.esc(c.name(x))}</button>`;
const pct = (v: number): string => (Math.round(v * 1000) / 10).toLocaleString();

export function roadHtml(c: WinCtx): string {
  const { s, esc } = c, r = s.road, p = s.player;
  if (!s.cities || p < 0) return '';
  if (!r) {
    const to = c.sel, why = to >= 0 && to !== p ? planBlock(s, to) : 'none', path = why === '' ? roadPath(s, p, to)! : [];
    const n = { c: to >= 0 ? c.name(to) : '', n: path.length, min: ROUTE_MIN, max: ROUTE_MAX, v: pct(path.length * ROUTE_YIELD + ROUTE_GOAL), g: c.fmt(roadPay(s)), d: ROUTE_DAYS };
    const rows = path.map((x, i) => `<li>${flag(c, x)}<span class="grow"><b>${i + 1}.</b> ${link(c, x)}</span><b class="${roadWilling(s, x) ? 'good' : 'bad'}">${esc(signed(Math.round(relation(s, p, x))))}</b></li>`).join('');
    const plan = why === '' ? `<p>${esc(t('rd_way', n))}</p><ul class="rows">${rows}</ul><div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'road', act: 'plan', to }))}">${c.icon('Flag')}<span>${esc(t('rd_plan', n))}<small>${esc(t('rd_plan_s', n))}</small></span></button></div>` : `<p class="hint">${esc(t(why === 'none' ? 'rd_pick' : 'rd_no_' + why, n))}</p>`;
    return `<section class="cold waraim">${topicHtml('road')}<h3>${esc(t('rd'))}</h3><p class="hint">${esc(t('rd_t', { ...n, y: pct(ROUTE_YIELD), z: pct(ROUTE_GOAL) }))}</p>${plan}</section>`;
  }
  const open = roadOpen(s), to = r.path[r.path.length - 1], why = nextBlock(s), next = r.path[r.built], alt = detour(s);
  const rows = r.path.map((x, i) => {
    const st = sectionState(s, i), cls = st === 'open' ? (i < open ? 'good' : '') : st === 'plan' ? '' : 'bad';
    const text = r.doing && i === r.built ? t('rd_wait', { date: c.fdate(r.doing) }) : st === 'open' ? t(i < open ? (r.share.includes(x) ? 'rd_s_less' : 'rd_s_open') : 'rd_s_cut') : t('rd_s_' + st);
    return `<li>${flag(c, x)}<span class="grow"><b>${i + 1}.</b> ${link(c, x)}<small>${esc(text)}</small></span><b class="${cls}">${esc(signed(Math.round(relation(s, p, x))))}</b></li>`;
  }).join('');
  const n = { c: next === undefined ? '' : c.name(next), g: c.fmt(roadPay(s)), d: ROUTE_DAYS, v: pct(roadShare(s, Math.min(r.path.length, r.built + 1)) - roadShare(s, r.built)) };
  const build = why === '' || why === 'gold' || why === 'unwilling' ? move(c, 'build', t('rd_build', n), why ? t('rd_n_' + why, n) : t('rd_build_s', n), !!why) : '';
  const round = alt ? move(c, 'detour', t('rd_detour'), t('rd_detour_s', { list: alt.slice(open).map((x) => c.name(x)).join(', ') })) : '';
  return `<section class="cold waraim">${topicHtml('road')}<h3>${esc(t('rd'))}</h3><p><b>${esc(t('rd_to', { c: c.name(to) }))}</b><br>${esc(t('rd_now', { n: open, m: r.path.length, v: c.fmt(roadGold(s)) }))}</p><ul class="rows">${rows}</ul>${why === 'gap' ? `<p class="hint">${esc(t('rd_n_gap'))}</p>` : ''}${build || round ? `<div class="aims">${build}${round}</div>` : ''}${roadAsk(s) >= 0 ? askRow(c) : ''}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'road', act: 'drop' }))}">${esc(t('rd_drop'))}</button></section>`;
}
function askRow(c: WinCtx): string {
  const { s } = c, x = roadAsk(s), n = { c: c.name(x), v: c.fmt(giftPay(s)), n: Math.round(ROUTE_SHARE * 100), r: signed(ROUTE_REFUSE), d: ROUTE_CLOSED };
  return `<div class="aims">${move(c, 'share', t('rd_share'), t('rd_share_s', n))}${move(c, 'gift', t('rd_gift'), t('rd_gift_s', n), s.countries[s.player].treasury < giftPay(s))}${move(c, 'refuse', t('rd_refuse'), t('rd_refuse_s', n))}</div>`;
}
/** Ein Land an der Strecke verlangt mehr. */
export function roadCard(c: WinCtx): string {
  const { s, esc } = c, x = roadAsk(s);
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('road')}<b>${esc(t('rd_ask'))}</b><p>${esc(t('rd_ask_t', { c: c.name(x), date: c.fdate(s.road!.ask!.until) }))}</p><button class="link" data-a="pick" data-v="${x}">${flag(c, x)}${esc(c.name(x))}</button>${askRow(c)}</div>`;
}
export function roadSituation(c: WinCtx): { cls: string; text: string; w: 'trade' }[] {
  const { s } = c, r = s.road;
  if (!r) return [];
  const n = roadOpen(s), to = c.name(r.path[r.path.length - 1]);
  if (n < r.built) return [{ cls: 'bad', text: t('sit_rd_cut', { c: c.name(r.path[n]) }), w: 'trade' }];
  return nextBlock(s) === '' ? [{ cls: '', text: t('sit_rd_go', { c: to, n: r.path.length - r.built }), w: 'trade' }] : [];
}
