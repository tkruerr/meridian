// Karten „Wer bekommt die Beute?“: vor der Bitte um Kriegshilfe die Abmachung, nach dem Krieg die Teilung auf der Landkarte.

import { SPL_ALL_REL, SPL_TERMS, SPL_WAIVE_REL, SPL_WAIVE_THREAT, SPOILS_DEALS, spoilsBlock, spoilsThreat, type SpoilsDeal } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { landMap } from './planmap';
import { signed, type WinCtx } from './windows';

const ICON: Record<SpoilsDeal, string> = { half: 'Scale', mine: 'Flag', keep: 'HeartHandshake' };
const row = (c: WinCtx, icon: string, act: string, head: string, small: string, off = false): string => `<button data-cmd="${c.esc(JSON.stringify({ t: 'spoils', act }))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(head)}<small>${c.esc(small)}</small></span></button>`;
export function spoilsAskCard(c: WinCtx): string {
  const { s, esc } = c, { ally, foe } = s.spoils!.ask!;
  const btn = (d: SpoilsDeal): string => { const no = spoilsBlock(s, d, ally, foe); return row(c, ICON[d], d, t('spl_' + d), no ? t('pleaNo_' + no, { date: c.fdate(s.countries[s.player].nextPlea ?? 0), name: c.name(foe) }) : t('spl_s_' + d, { r: signed(-SPL_TERMS[d].cost) }), no !== ''); };
  return `<div class="offer envoy waraim" role="dialog">${topicHtml('of_alliance', 'of_alliance', ally)}<b class="from">${flagHtml(s.countries[ally], 'huge')}${esc(t('spl_h'))}</b><p>${esc(t('spl_t', { a: c.name(ally), c: c.name(foe) }))}</p><div class="aims">${SPOILS_DEALS.map(btn).join('')}${row(c, 'X', 'off', t('spl_off'), t('spl_s_off'))}</div></div>`;
}
export function spoilsCutCard(c: WinCtx): string {
  const { s, esc, fmt } = c, { ally, foe, cells, all, until } = s.spoils!.cut!;
  return `<div class="offer envoy waraim" role="dialog">${topicHtml('of_alliance', 'of_alliance', ally)}<b class="from">${flagHtml(s.countries[ally], 'huge')}${esc(t('spl_cut_h'))}</b><p>${esc(t(cells.length >= all ? 'spl_cut_all' : 'spl_cut_t', { a: c.name(ally), c: c.name(foe), n: fmt(cells.length), m: fmt(all) }))} ${esc(t('dl_until', { date: c.fdate(until) }))}</p><img class="landmap" alt="" src="${landMap(s, ally, cells, [], c.lang)}"><div class="aims">${row(c, 'Flag', 'take', t('spl_take'), t(cells.length >= all ? 'spl_s_takeall' : 'spl_s_take', { n: fmt(cells.length), b: signed(spoilsThreat(cells.length)), r: signed(SPL_ALL_REL) }))}${row(c, 'Heart', 'waive', t('spl_waive'), t('spl_s_waive', { r: signed(SPL_WAIVE_REL), b: signed(SPL_WAIVE_THREAT) }))}</div></div>`;
}
