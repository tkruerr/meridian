// Meerengen: Abschnitt im Handelsfenster, Zeile in der Lage und Hinweis auf der Karte.

import { canBar, hasStraits, isShut, atWar, STRAIT_BAR_REL, STRAIT_HATE, STRAIT_IDS, STRAITS, straitLoss, straitMode, straitOwner, straitsOf, straitToll, straitWait, type StraitId, type StraitMode } from '../sim';
import { cellDistance } from '../sim/grid';
import { topicHtml } from './art';
import { t } from './i18n';
import { seaChart } from './seachart';
import { passHtml } from './ferry';
import { flag, signed, type WinCtx } from './windows';

const MODES: readonly StraitMode[] = ['free', 'toll', 'high'], ICON: Record<StraitMode, string> = { free: 'HeartHandshake', toll: 'Coins', high: 'Scale' };
export function straitHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player;
  if (!hasStraits(s) || !s.straits || p < 0) return '';
  const own = straitsOf(s, p), base = s.stats[p].income - (s.stats[p].toll ?? 0);
  const row = (id: StraitId): string => {
    const o = straitOwner(s, id), mine = o === p, shut = isShut(s, id, p), loss = straitLoss(s, id, p) * 100;
    const state = mine ? `<b class="good">${esc(t('sz_mine', { v: c.fmt(straitToll(s, id, base)) }))}</b>` : `<b class="${shut ? 'bad' : ''}">${esc(shut ? t('sz_shut', { n: loss.toFixed(1).replace('.', t('sz_dot')) }) : t('sz_ok'))}</b>`;
    const why = shut && o >= 0 ? t(atWar(s, p, o) ? 'sz_why_war' : 'sz_why_hate', { c: c.name(o), n: signed(STRAIT_HATE) }) : t('szd_' + id);
    let more = '';
    if (mine) {
      const wait = straitWait(s, id), now = straitMode(s, id), bar = s.straits!.rule?.[id]?.bar ?? [];
      const modes = MODES.filter((m) => m !== now).map((m) => `<button data-cmd="${esc(JSON.stringify({ t: 'strait', id, mode: m }))}" ${wait ? 'disabled' : ''}>${c.icon(ICON[m])}<span>${esc(t('sz_' + m))}<small>${esc(t(`sz_${m}_s`, { v: c.fmt(straitToll(s, id, base, m)) }))}</small></span></button>`).join('');
      const doors = [...new Set([...bar, ...(c.sel >= 0 ? [c.sel] : [])])].filter((x) => canBar(s, id, x)).map((x) => `<button ${bar.includes(x) ? '' : 'class="war"'} data-cmd="${esc(JSON.stringify({ t: 'bar', id, on: x, yes: !bar.includes(x) }))}">${flag(c, x)}<span>${esc(t(bar.includes(x) ? 'sz_unbar' : 'sz_bar', { c: c.name(x) }))}<small>${esc(bar.includes(x) ? t('sz_unbar_s') : t('sz_bar_s', { n: (straitLoss(s, id, x) * 100).toFixed(1).replace('.', t('sz_dot')), r: signed(STRAIT_BAR_REL) }))}</small></span></button>`).join('');
      more = `<div class="aims">${modes}${doors}</div>${wait ? `<p class="hint">${esc(t('sz_wait', { date: c.fdate(wait) }))}</p>` : ''}`;
    }
    if (mine) return `<section class="cold waraim">${id === own[0] ? topicHtml('strait') : ''}<p><b>${esc(t('sz_' + id))}</b><br>${esc(t('sz_' + straitMode(s, id)))}: ${state}</p>${more}</section>`;
    return `<li>${o >= 0 ? flag(c, o) : ''}<span class="grow"><b>${esc(t('sz_' + id))}</b> ${o >= 0 ? `<button class="link" data-a="pick" data-v="${o}">${esc(c.name(o))}</button>` : ''}<small>${esc(why)}</small></span>${state}</li>`;
  };
  const ids = STRAIT_IDS.filter((x) => !own.includes(x)).sort((a, b) => Number(isShut(s, b, p)) - Number(isShut(s, a, p)));
  const doors = ids.filter((id) => isShut(s, id, p)).map((id) => passHtml(c, id)).join('');
  return `<h3>${esc(t('sz'))}</h3><p class="hint">${esc(t('sz_t'))}</p>${seaChart(s, (id) => t('sz_' + id), esc, t('sz'))}<p class="chartkey"><span><i class="mine"></i>${esc(t('sz_k_mine'))}</span><span><i></i>${esc(t('sz_ok'))}</span><span><i class="shut"></i>${esc(t('sz_k_shut'))}</span></p>${own.map(row).join('')}${doors ? `<section class="cold waraim"><div class="aims">${doors}</div></section>` : ''}<ul class="rows two">${ids.map(row).join('')}</ul>`;
}
export function straitSituation(c: WinCtx): { cls: string; text: string; w: 'trade'; pg: 'power' }[] {
  const { s } = c, p = s.player;
  if (!hasStraits(s) || !s.straits || p < 0) return [];
  const shut = STRAIT_IDS.filter((id) => isShut(s, id, p)), n = shut.reduce((v, id) => v + straitLoss(s, id, p) * 100, 0);
  return shut.length ? [{ cls: 'bad', text: t('sit_sz', { list: shut.map((id) => t('sz_' + id)).join(', '), n: Math.round(n) }), w: 'trade', pg: 'power' }] : [];
}
export function straitTip(c: WinCtx, cell: number): string {
  const { s, esc } = c;
  if (!hasStraits(s)) return '';
  const id = STRAIT_IDS.find((x) => cellDistance(STRAITS[x].cell, cell, s.W) < 1.5);
  if (!id) return '';
  return `<b>${esc(t('sz_' + id))}</b>, ${esc(t(straitsOf(s, s.player).includes(id) ? 'sz_tip_mine' : s.player >= 0 && isShut(s, id, s.player) ? 'sz_tip_shut' : 'sz_tip'))}`;
}
