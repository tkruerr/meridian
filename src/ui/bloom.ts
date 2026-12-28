// Wachstum der Städte im Städtefenster: wie schnell die gezeigte Stadt wächst und warum, dazu was alle zusammen bringen.

import { bloomIncome, bloomOf, bloomRate, bloomWhy } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const pct = (c: WinCtx, v: number): string => (Math.abs(v) * 100).toLocaleString(c.lang, { maximumFractionDigits: 1 });
const tone = (v: number): string => (v > 0 ? 'good' : 'bad');
export function bloomHtml(c: WinCtx, i: number): string {
  const { s, esc } = c, why = bloomWhy(s, i), v = bloomRate(s, i);
  if (!why.length) return '';
  const flat = Math.abs(v) < 0.0005;
  return `<p class="bloom" title="${esc(t('blo_tip'))}"><b class="${flat ? '' : tone(v)}">${esc(t(flat ? 'blo_flat' : v > 0 ? 'blo_up' : 'blo_down', { v: pct(c, v) }))}</b>${why.map(([k, x]) => `<span>${esc(t('blo_' + k))} <span class="${tone(x)}">${x > 0 ? '+' : '−'}${esc(pct(c, x))}</span></span>`).join('')}</p>`;
}
export function bloomSum(c: WinCtx): string {
  const v = bloomOf(c.s, c.s.player), i = bloomIncome(v);
  return Math.abs(i) < 0.001 ? '' : `<br><span class="${tone(v)}">${c.esc(t(v > 0 ? 'blo_sum' : 'blo_less', { v: pct(c, v), i: pct(c, i) }))}</span>`;
}
