// Weltmarkt im Handelsfenster: je Rohstoff der Preis, wohin er läuft und was das für dich heißt; dazu die Preise laufender Verträge.

import { DEAL_LEAVE, dealPrice, dealUntil, MARKET_KEEP, marketLevel, marketTrend, resPrice, surplus, type GameState, type Res, type Trade } from '../sim';
import { chart } from './bubble';
import { lang, percent, t } from './i18n';
import { signed, type WinCtx } from './windows';

const RES: Res[] = [0, 1, 2, 3];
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
export const leaveTip = (): string => t('mk_leave', { n: -DEAL_LEAVE });
