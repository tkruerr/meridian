// Weltmarkt im Handelsfenster: je Rohstoff der Preis, wohin er läuft und was das für dich heißt; dazu die Preise laufender Verträge.

import { BULK_GIFT, BULK_REL, bulkBlock, bulkPay, DEAL_LEAVE, dealPrice, dealUntil, fillCost, MARKET_KEEP, marketLevel, marketTrend, RENEW_GAP, RENEW_REL, renewDeal, resPrice, sellGain, STORE_DAYS, STORE_ROOM, storeBlock, storeCost, storeHas, storeLeft, storeRoom, storeUse, surplus, type GameState, type Res, type Trade } from '../sim';
import { chart } from './bubble';
import { lang, percent, span, t } from './i18n';
import { bar, cmdBtn, flag, hint, signed, type WinCtx } from './windows';

const RES: Res[] = [0, 1, 2, 3], STORE_RES: Res[] = [0, 1, 2];
export type PriceMood = 'cheap' | 'fair' | 'dear';
export const priceMood = (v: number): PriceMood => (v <= 0.75 ? 'cheap' : v >= 1.3 ? 'dear' : 'fair');
/** Rat zu einem Rohstoff: nur, wenn Preis und eigene Lage zusammenpassen. */
export function marketTip(s: GameState, r: Res): 'buy' | 'sell' | 'wait' | '' {
  const p = s.player, d = surplus(s, p, r), m = priceMood(marketLevel(s, r)), up = marketTrend(s, r);
  if (r !== 3 && d < 0) return m === 'dear' && up < 0 ? 'wait' : m === 'cheap' ? 'buy' : '';
  if (r === 3) return m === 'cheap' && (s.stats[p].sup?.[3] ?? 0) < 6 ? 'buy' : '';
  return d > 0 && m === 'dear' ? 'sell' : '';
}
export const cash = (v: number): string => v.toLocaleString(lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function marketHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (!s.market) return '';
  const tiles = RES.map((r) => {
    const v = marketLevel(s, r), m = priceMood(v), up = marketTrend(s, r), tip = marketTip(s, r), h = s.market!.h[r].slice(-MARKET_KEEP), off = Math.round((v - 1) * 100);
    const label = esc(t('mk_chart', { r: t('res_' + r), n: signed(off) }));
    return `<li class="${m}"><b><span class="res r${r}"></span>${esc(t('res_' + r))}</b><strong>${cash(resPrice(s, r))}</strong><small class="${m}">${esc(t('mk_' + m))}${off ? ` ${signed(off)}${percent()}` : ''}</small>${h.length > 2 ? chart(h, label) : ''}<small>${esc(t(up > 0 ? 'mk_up' : up < 0 ? 'mk_down' : 'mk_flat'))}</small>${tip ? `<em>${esc(t('mk_tip_' + tip))}</em>` : ''}</li>`;
  }).join('');
  return `<h3>${esc(t('mk'))}</h3><ul class="market">${tiles}</ul><p class="hint">${esc(t('mk_hint'))}</p>`;
}
/** Zweite Zeile eines Vertrags: Preis, bis wann er gilt, und ob er sich gegenüber dem Tagespreis noch lohnt. */
export function dealNote(c: WinCtx, list: readonly Trade[], sell: boolean): string {
  const { s, esc } = c, mean = list.reduce((a, x) => a + dealPrice(s, x), 0) / list.length, now = resPrice(s, list[0].r), until = Math.min(...list.map((x) => dealUntil(s, x)));
  const off = now ? Math.round((mean / now - 1) * 100) : 0, good = sell ? off > 0 : off < 0;
  return `<small>${esc(t('mk_deal', { v: cash(mean), date: c.fdate(until) }))}${Math.abs(off) < 10 ? '' : ` <span class="${good ? 'good' : 'bad'}">${esc(t(off > 0 ? 'mk_over' : 'mk_under', { n: Math.abs(off) }))}</span>`}</small>`;
}
/** „Neu verhandeln“ neben dem Kündigen, solange der Tagespreis besser wäre. */
export function renewBtn(c: WinCtx, o: number, r: number, end: string): string {
  const { s, esc } = c, x = renewDeal(s, s.player, o, r);
  if (x.why === 'none' || x.why === 'price') return end;
  const why = x.why === 'soon' ? t('rnw_soon', { n: RENEW_GAP }) : x.why ? t('rnw_cold', { n: RENEW_REL }) : '';
  return `<span class="duo">${cmdBtn(c, `<span>${esc(t('rnw'))}<small class="good">${esc(t('lsh_gold', { v: '+' + cash(x.gain) }))}</small></span>`, { t: 'renew', target: o, r }, why, t('rnw_tip', { v: cash(resPrice(s, r)), n: -DEAL_LEAVE }))}${end}</span>`;
}
export const leaveTip = (): string => t('mk_leave', { n: -DEAL_LEAVE });

/** Vorratslager: ein Balken je Rohstoff, dazu Auffüllen, Verkaufen und Ausbauen. */
/** Offener Großauftrag, ganz oben auf der Seite „Waren“. */
export function bulkHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.bulk, block = bulkBlock(s);
  if (!x || block === 'none') return '';
  const have = Math.floor(storeHas(s, x.r)), why = block ? t('gau_short') : '';
  return `<h3>${esc(t('gau'))}</h3><div class="now bulk"><b>${flag(c, x.c)}${esc(t('gau_t', { c: c.name(x.c), n: x.n, r: t('res_' + x.r) }))}</b><span class="hint">${esc(t('gau_have', { n: Math.min(have, x.n), max: x.n, date: c.fdate(x.until) }))}</span>${bar(have / x.n, block ? 'low' : 'ok')}
    <div class="row">${cmdBtn(c, `<span>${esc(t('gau_send'))} <small>${c.icon('Coins')}${esc(c.fmt(bulkPay(s)))}, ${esc(t('gau_rel', { n: BULK_REL }))}</small></span>`, { t: 'bulk', gift: false }, why)}${cmdBtn(c, `<span>${esc(t('gau_gift'))} <small>${esc(t('gau_rel', { n: BULK_GIFT }))}</small></span>`, { t: 'bulk', gift: true }, why)}</div></div>`;
}
export function storeHtml(c: WinCtx): string {
  const { s, esc } = c, lv = s.store?.lv ?? 0, room = storeRoom(s), top = lv >= STORE_DAYS.length;
  if (!s.deposits) return '';
  const why = (b: ReturnType<typeof storeBlock>, r: number) => (b === '' ? '' : b === 'gold' ? t('bb_gold') : b === 'wait' ? t('sto_wait', { date: c.fdate(s.store!.next[r]) }) : t('sto_no_' + b));
  const rows = lv ? STORE_RES.map((r) => {
    const v = storeHas(s, r), use = storeUse(s, r), left = storeLeft(s, r), rn = t('res_' + r), full = storeBlock(s, 'fill', r), sell = storeBlock(s, 'sell', r);
    const note = use > 0 ? t('sto_left', { n: span(Math.max(1, Math.floor(left)), true) }) : v >= room ? t('sto_full') : surplus(s, s.player, r) > 0 ? t('sto_grow') : t('sto_hold');
    return `<li><span class="res r${r}"></span><span class="grow"><b>${esc(rn)}</b> <span class="hint">${Math.floor(v)} / ${room}</span>${bar(v / room, use > 0 && left <= 30 ? 'low' : '')}<small class="${use > 0 ? 'bad' : ''}">${esc(note)}</small></span><span class="duo">${cmdBtn(c, `<span>${esc(t('sto_fill'))}</span>${full === 'full' ? '' : `<small>${c.icon('Coins')}${esc(c.fmt(fillCost(s, r)))}</small>`}`, { t: 'store', act: 'fill', r }, why(full, r))}${cmdBtn(c, `<span>${esc(t('sto_sell'))}</span>${v < 1 ? '' : `<small>${c.icon('Coins')}+${esc(c.fmt(sellGain(s, r)))}</small>`}`, { t: 'store', act: 'sell', r }, why(sell, r))}</span></li>`;
  }).join('') : '';
  const block = storeBlock(s, 'build'), next = STORE_ROOM[lv + 1];
  return `<h3>${esc(lv ? t('sto_lv', { n: lv, max: STORE_DAYS.length }) : t('sto'))}</h3>${rows ? `<ul class="rows store">${rows}</ul>` : ''}${hint(c, t('sto_hint'))}${top ? '' : `<div class="row">${cmdBtn(c, `${c.icon('Hammer')}<span>${esc(t(lv ? 'sto_more' : 'sto_build', { n: next }))} <small>${c.icon('Coins')}${esc(c.fmt(storeCost(s)))}</small></span>`, { t: 'store', act: 'build' }, why(block, 0))}</div>`}`;
}
