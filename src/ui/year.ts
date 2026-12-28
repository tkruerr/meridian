// Karte der Jahresbilanz: Vergleich mit dem Vorjahr und die Losung für das neue Jahr.

import { MOTTOS, MOTTO_FX, OMEN_STAB, omenAt, omenGold, omenOpen, omenPicks, omenState, type Fx, type GameState, type OmenId } from '../sim';
import { topicHtml } from './art';
import { nth, t, percent } from './i18n';
import type { WinCtx } from './windows';

const ICON = { work: 'Coins', unity: 'Heart', guard: 'Shield', mind: 'FlaskConical' } as const;
export const OMEN_ICON: Record<OmenId, string> = { crown: 'Crown', bread: 'Coins', sword: 'Swords', star: 'FlaskConical', heart: 'Heart', house: 'Landmark', dove: 'Handshake', clover: 'PiggyBank' };
type Eye = { s: () => GameState; fmt: (v: number) => string };
const num = (o: Eye, x: OmenId, v: number) => (x === 'crown' || x === 'star' || x === 'heart' || x === 'dove' ? String(v) : o.fmt(v));
/** Was für diese Deutung zu tun ist. */
export const omenGoal = (o: Eye, x: OmenId): string => (x === 'crown' && omenAt(o.s(), x).goal <= 1 ? t('om_crown_top') : t(`om_${x}_goal`, { v: num(o, x, omenAt(o.s(), x).goal) }));
/** Zeile für die Lageübersicht: das eigene Blei und wie weit es ist. */
export function omenSituation(c: WinCtx): { cls: string; text: string }[] {
  const s = c.s, id = s.year?.omen, q = id && s.player >= 0 ? omenState(s) : null; if (!id || !q) return [];
  const o = { s: () => s, fmt: c.fmt };
  return [{ cls: q.ok ? 'good' : '', text: `${t('om_line', { a: t('om_' + id), n: Math.max(0, s.year!.start + 365 - s.day) })} ${omenGoal(o, id)}. ${q.ok ? t('om_ok') : t('om_now', { v: num(o, id, q.have) })}` }];
}
export function yearCard(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc, fmt } = c, y = s.year!, a = y.prev!, b = y.now;
  const pct = (x: number, z: number) => (z > 0 ? Math.round((x / z - 1) * 100) : 0);
  const cell = (k: string, v: string, d: number, unit: string) => `<div><dt>${esc(t('yr_' + k))}</dt><dd>${esc(v)}<small class="${d > 0 ? 'good' : d < 0 ? 'bad' : ''}">${d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}${unit}` : '±0'}</small></dd></div>`;
  const stats = cell('rank', nth(b.rank), a.rank - b.rank, '') + cell('income', fmt(b.income), pct(b.income, a.income), percent()) + cell('land', fmt(b.cells), pct(b.cells, a.cells), percent()) + cell('army', fmt(b.army), pct(b.army, a.army), percent());
  const btns = MOTTOS.map((m) => `<button data-cmd="${esc(JSON.stringify({ t: 'motto', id: m }))}" ${m === y.last ? 'disabled' : ''}>${c.icon(ICON[m])}<span>${esc(t('yrm_' + m))}<small>${esc(m === y.last ? t('yrLast') : fxText(MOTTO_FX[m]))}</small></span></button>`).join('');
  const o = { s: () => s, fmt }, told = y.told ? `<span class="hint">${esc(`${t(y.told.won ? 'om_true' : 'om_false')} ${t(`om_${y.told.id}_${y.told.won ? 'won' : 'lost'}`)}`)}</span>` : '';
  const lead = omenOpen(s) ? `<span class="hint">${esc(t('om_card'))} ${esc(t('om_ask'))} ${esc(t('om_tip', { v: fmt(omenGold(s)), n: OMEN_STAB }))}</span><div class="mottos">${omenPicks(s).map((x) => `<button data-cmd="${esc(JSON.stringify({ t: 'omen', id: x }))}">${c.icon(OMEN_ICON[x])}<span>${esc(t('om_' + x))}<small>${esc(omenGoal(o, x))}</small></span></button>`).join('')}</div>` : '';
  return `<div class="offer yearcard" role="dialog">${topicHtml('yearend', 'poster:yearend')}<b>${esc(t('yrTitle', { n: Math.round(y.start / 365) }))}</b><dl class="facts">${stats}</dl>${told}${lead}${lead ? '' : `<span class="hint">${esc(t('yrPick'))}</span><div class="mottos">${btns}</div>`}<button class="link" data-a="film" data-v="8">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'motto', id: 'none' }))}">${esc(t('yrSkip'))}</button></div>`;
}
