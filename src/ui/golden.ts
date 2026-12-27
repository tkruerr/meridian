// Goldenes Zeitalter: Karte zur Wahl, Abschnitt im Staatsfenster und die Zeile unter „Lage“.

import { GOLDEN_AT, GOLDEN_BREAK, GOLDEN_COST, GOLDEN_DAYS, GOLDEN_FX, GOLDEN_HOLD, GOLDEN_IDS, goldenBlock, goldenDrain, HEIR_FX, type GoldenId } from '../sim';
import { topicHtml } from './art';
import { GOLDEN_FILM } from './epoch';
import { t } from './i18n';
import { bar, fxText, type WinCtx } from './windows';

export const GOLDEN_ICON: Record<GoldenId, string> = { trade: 'Coins', mind: 'FlaskConical', build: 'Factory', pride: 'Shield' };
const months = Math.round(GOLDEN_DAYS / 30);
const rules = (c: WinCtx): string => c.esc(t('gz_rules', { n: months, v: GOLDEN_COST, b: GOLDEN_BREAK }));
function picks(c: WinCtx): string {
  const { s, esc } = c;
  return `<div class="aims">${GOLDEN_IDS.map((id) => {
    const no = goldenBlock(s, id);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'golden', id }))}" ${no ? 'disabled' : ''}>${c.icon(GOLDEN_ICON[id])}<span>${esc(t('gz_' + id))}<small>${esc(no === 'had' ? t('gz_had') : fxText(GOLDEN_FX[id]))}</small><small>${esc(t('gz_heir', { fx: fxText(HEIR_FX[id]) }))}</small></span></button>`;
  }).join('')}</div>`;
}
export function goldenCard(c: WinCtx): string {
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('golden', `film:${GOLDEN_FILM}`)}<b>${c.esc(t('gz'))}</b><p>${c.esc(t('gz_ask', { v: GOLDEN_AT }))}</p><div class="aims"><button data-a="film" data-v="${GOLDEN_FILM}">${c.icon('Play')}<span>${c.esc(t('spr_go'))}<small>${c.esc(t('epo_go_gold'))}</small></span></button></div>${picks(c)}<p class="hint">${rules(c)}</p><button class="link" data-cmd="${c.esc(JSON.stringify({ t: 'golden', id: 'later' }))}">${c.esc(t('gz_later'))}</button></div>`;
}
export function goldenHtml(c: WinCtx): string {
  const { s, esc } = c, g = s.golden, v = Math.floor(s.countries[s.player].stab ?? 60);
  if (!s.cities) return '';
  const heirs = g?.done?.length ? `<p class="hint good">${esc(t('gz_done', { list: g.done.map((id) => `${t('gz_' + id)} (${fxText(HEIR_FX[id])})`).join(', ') }))}</p>` : '';
  const all = GOLDEN_IDS.every((id) => goldenBlock(s, id) === 'had');
  const body = g?.cur ? `<p>${esc(t('gz_now', { id: t('gz_' + g.cur), date: c.fdate(g.until!), fx: fxText(GOLDEN_FX[g.cur]) }))}</p>${bar(1 - (g.until! - s.day) / GOLDEN_DAYS, 'ok')}<p class="hint ${v < GOLDEN_BREAK + 10 ? 'bad' : ''}">${esc(t('gz_hold', { b: GOLDEN_BREAK, v, d: goldenDrain(s) }))}</p>`
    : all ? '' : s.day < (g?.next ?? 0) ? `<p class="hint">${esc(t('gz_wait', { date: c.fdate(g!.next!) }))}</p>`
    : v >= GOLDEN_AT && GOLDEN_IDS.some((id) => goldenBlock(s, id) === 'soon') ? `<p class="hint good">${esc(t('gz_soon', { a: GOLDEN_AT, date: c.fdate((g?.since ?? s.day) + GOLDEN_HOLD) }))}</p>`
    : v >= GOLDEN_AT ? `${picks(c)}<p class="hint">${rules(c)}</p>` : `<p class="hint">${esc(t('gz_low', { v, a: GOLDEN_AT }))}</p>`;
  return `<section class="cold waraim"><h3>${esc(t('gz'))}</h3>${body}${heirs}</section>`;
}
export function goldenSituation(c: WinCtx): { cls: string; text: string; w: 'state'; pg: 'rule'; k?: string }[] {
  const { s } = c, g = s.golden, v = Math.floor(s.countries[s.player]?.stab ?? 60), at = { w: 'state', pg: 'rule' } as const;
  if (g?.cur) return [v < GOLDEN_BREAK + 10 ? { cls: 'bad', text: t('sit_gz_risk', { v, b: GOLDEN_BREAK }), ...at } : { cls: 'good', text: t('sit_gz_now', { id: t('gz_' + g.cur), date: c.fdate(g.until!) }), ...at }];
  return s.player >= 0 && GOLDEN_IDS.some((id) => goldenBlock(s, id) === '') ? [{ cls: 'good', text: t('sit_gz_ready'), k: 'golden', ...at }] : [];
}
