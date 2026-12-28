// Prachtbauten im Fenster „Städte“: Auswahl in der geöffneten Stadt, Schild und Übersicht darüber.

import { cityLevels, GRAND_DAYS, GRAND_IDS, GRAND_LEVELS, GRAND_PER, GRANDS, grandBlock, grandCities, grandCost, grandDone, grandSlots, type GrandId } from '../sim';
import { artHtml } from './art';
import { t } from './i18n';
import { fxHtml, hint, type WinCtx } from './windows';

const ART: Record<GrandId, string> = { opera: 'concert', bourse: 'bourse', planet: 'telescope', fair: 'expo', gate: 'triumph' };
export function grandTag(c: WinCtx, i: number): string {
  const x = c.s.cities![i];
  return x.grand ? `<span class="job">${c.icon('Landmark')}${c.esc(t('gr_' + x.grand.id) + (grandDone(c.s, x) ? '' : ` (${t('until', { date: c.fdate(x.grand.done) })})`))}</span>` : '';
}
export function grandSummary(c: WinCtx): string {
  const { s, esc } = c, own = grandCities(s, s.player);
  const ready = (s.cities ?? []).flatMap((x, i) => (!x.grand && s.owner[x.cell] === s.player && cityLevels(x) >= GRAND_LEVELS ? [i] : []));
  const btn = (i: number, text: string) => `<button data-a="openCity" data-v="${i}">${c.icon('Landmark')}${esc(`${s.cities![i][c.lang]}: ${text}`)}</button>`;
  const list = own.map((i) => btn(i, t('gr_' + s.cities![i].grand!.id))).join('') + (own.length < grandSlots(s, s.player) ? ready.slice(0, 3).map((i) => btn(i, t('gr_ready'))).join('') : '');
  return `<h3>${esc(t('gr'))} ${own.length}/${Math.max(own.length, grandSlots(s, s.player))}</h3>${list ? `<div class="row">${list}</div>` : ''}${hint(c, t('gr_hint', { n: GRAND_LEVELS }))}`;
}
export function grandPick(c: WinCtx, i: number): string {
  const { s, esc } = c, p = s.player, x = s.cities![i], lv = cityLevels(x);
  if (x.grand) return `<div class="rolepick"><h4>${esc(t('gr_' + x.grand.id))}</h4><p>${fxHtml(GRANDS[x.grand.id], c)}</p></div>`;
  if (lv < GRAND_LEVELS) return `<div class="rolepick">${hint(c, t('gr_need', { n: GRAND_LEVELS, k: lv }))}</div>`;
  const own = grandCities(s, p), why = GRAND_IDS.map((id) => grandBlock(s, p, i, id, own));
  if (why.includes('full')) return `<div class="rolepick">${hint(c, t('gr_full', { n: GRAND_PER }))}</div>`;
  const btns = GRAND_IDS.map((id, k) => `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'grand', city: i, id }))}" ${why[k] ? `disabled data-why="${esc(t(why[k] === 'gold' ? 'bb_gold' : 'gr_have'))}"` : ''}>${artHtml(ART[id])}<span><b>${esc(t('gr_' + id))}</b><small>${fxHtml(GRANDS[id], c)}</small></span></button>`).join('');
  return `<div class="rolepick"><h4>${esc(t('gr_pick', { v: c.fmt(grandCost(s, p)), d: GRAND_DAYS }))}</h4><div class="row">${btns}</div>${why.includes('gold') ? hint(c, t('bb_gold')) : ''}</div>`;
}
