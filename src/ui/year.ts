// Karte der Jahresbilanz: Vergleich mit dem Vorjahr und die Losung für das neue Jahr.

import { MOTTOS, MOTTO_FX, type Fx } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON = { work: 'Coins', unity: 'Heart', guard: 'Shield', mind: 'FlaskConical' } as const;
export function yearCard(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc, fmt } = c, y = s.year!, a = y.prev!, b = y.now;
  const pct = (x: number, z: number) => (z > 0 ? Math.round((x / z - 1) * 100) : 0);
  const cell = (k: string, v: string, d: number, unit: string) => `<div><dt>${esc(t('yr_' + k))}</dt><dd>${esc(v)}<small class="${d > 0 ? 'good' : d < 0 ? 'bad' : ''}">${d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}${unit}` : '±0'}</small></dd></div>`;
  const stats = cell('rank', `${b.rank}.`, a.rank - b.rank, '') + cell('income', fmt(b.income), pct(b.income, a.income), ' %') + cell('land', fmt(b.cells), pct(b.cells, a.cells), ' %') + cell('army', fmt(b.army), pct(b.army, a.army), ' %');
  const btns = MOTTOS.map((m) => `<button data-cmd="${esc(JSON.stringify({ t: 'motto', id: m }))}" ${m === y.last ? 'disabled' : ''}>${c.icon(ICON[m])}<span>${esc(t('yrm_' + m))}<small>${esc(m === y.last ? t('yrLast') : fxText(MOTTO_FX[m]))}</small></span></button>`).join('');
  return `<div class="offer yearcard" role="dialog">${topicHtml('yearend')}<b>${esc(t('yrTitle', { n: Math.round(y.start / 365) }))}</b><dl class="facts">${stats}</dl><span class="hint">${esc(t('yrPick'))}</span><div class="mottos">${btns}</div><button class="link" data-a="film" data-v="8">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'motto', id: 'none' }))}">${esc(t('yrSkip'))}</button></div>`;
}
