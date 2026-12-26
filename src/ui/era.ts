// Epochen im Fenster „Ziele“: eigener Platz in jeder Disziplin, Titelträger und der gewählte Schwerpunkt.

import { ERA_DAYS, ERA_MISS, ERA_MISS_STAB, ERA_TOP, LEGACY_FX, TITLES, TITLE_FX, eraCounsel, eraEnd, eraRanking, focusBlock, type Fx, type TitleId } from '../sim';
import { planHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import type { WinCtx } from './windows';

export function eraHtml(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc } = c, e = s.era, p = s.player;
  if (!e) return '';
  const block = focusBlock(s, p);
  const tip = eraCounsel(s);
  const state = e.focus ? t('erFocus', { id: t('er_' + e.focus) }) : block === 'late' ? t('erLate') : t('erPick', { top: ERA_TOP, miss: ERA_MISS, stab: ERA_MISS_STAB });
  const card = (id: TitleId) => {
    const list = eraRanking(s, id), place = list.findIndex((x) => x.id === p) + 1, holder = e.titles?.[id], on = e.focus === id;
    const flags = list.slice(0, 3).map((x) => `<span class="${x.id === p ? 'me' : ''}" title="${esc(c.name(x.id))}">${flagHtml(s.countries[x.id])}</span>`).join('');
    const prize = holder !== undefined ? `<span class="holder">${flagHtml(s.countries[holder])}${esc(t('erHolder', { c: c.name(holder), fx: fxText(TITLE_FX[id]) }))}</span>` : esc(t('erPrize', { fx: fxText(TITLE_FX[id]) }));
    const owned = e.legacy?.includes(id), gift = esc(owned ? t('erOwned') : t('erLegacy', { fx: fxText(LEGACY_FX[id]) }));
    return `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'eraFocus', id }))}" ${block || !place || owned ? `disabled${on ? '' : ` data-why="${esc(owned ? t('erOwned') : block ? state : t('erOut'))}"`}` : ''} aria-pressed="${on}">${planHtml('er_' + id)}<em class="place ${place && place <= ERA_TOP ? 'ahead' : ''}">${esc(place ? t('erPlace', { n: place }) : t('erOut'))}</em><span><b>${esc(t('er_' + id))}</b><small>${esc(t('erd_' + id))}</small>${tip?.id === id ? `<em class="advised">${esc(t('gv_best'))}</em>` : ''}<span class="podium" aria-label="${esc(t('erLead', { list: list.slice(0, 3).map((x) => c.name(x.id)).join(', ') }))}">${flags}</span><small>${prize}<br>${gift}</small></span></button>`;
  };
  const legacy = e.legacy?.length ? `<p>${esc(t('erHave', { list: e.legacy.map((x) => `${t('er_' + x)} (${fxText(LEGACY_FX[x])})`).join(', ') }))}</p>` : '';
  return `<h3>${esc(t('era', { n: e.n, date: c.fdate(eraEnd(s)) }))}</h3><span class="bar era"><i style="width:${Math.round(100 - ((eraEnd(s) - s.day) / ERA_DAYS) * 100)}%"></i></span><p class="hint">${esc(state)}</p><div class="row eras">${TITLES.map(card).join('')}</div>${legacy}`;
}
