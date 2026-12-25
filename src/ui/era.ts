// Epochen im Fenster „Ziele“: eigener Platz in jeder Disziplin, Titelträger und der gewählte Schwerpunkt.

import { ERA_MISS, ERA_MISS_STAB, ERA_TOP, LEGACY_FX, TITLES, TITLE_FX, eraEnd, eraRanking, focusBlock, type Fx, type TitleId } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON: Record<TitleId, string> = { power: 'Swords', growth: 'Coins', lore: 'FlaskConical', fame: 'Handshake', works: 'Building2' };
export function eraHtml(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc } = c, e = s.era, p = s.player;
  if (!e) return '';
  const block = focusBlock(s, p);
  const card = (id: TitleId) => {
    const list = eraRanking(s, id), place = list.findIndex((x) => x.id === p) + 1, holder = e.titles?.[id], on = e.focus === id;
    const lead = list.slice(0, 3).map((x, i) => `${i + 1}. ${c.name(x.id)}`).join(', ');
    const lines = [t('erd_' + id), t('erLead', { list: lead }), holder !== undefined ? t('erHolder', { c: c.name(holder), fx: fxText(TITLE_FX[id]) }) : t('erPrize', { fx: fxText(TITLE_FX[id]) }), e.legacy?.includes(id) ? t('erOwned') : t('erLegacy', { fx: fxText(LEGACY_FX[id]) })];
    return `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'eraFocus', id }))}" ${block || !place || e.legacy?.includes(id) ? 'disabled' : ''} aria-pressed="${on}">${c.icon(ICON[id])}<span><b>${esc(`${t('er_' + id)}: ${place ? t('erPlace', { n: place }) : t('erOut')}`)}</b><small>${lines.map(esc).join('<br>')}</small></span></button>`;
  };
  const legacy = e.legacy?.length ? `<p>${esc(t('erHave', { list: e.legacy.map((x) => `${t('er_' + x)} (${fxText(LEGACY_FX[x])})`).join(', ') }))}</p>` : '';
  const state = e.focus ? t('erFocus', { id: t('er_' + e.focus) }) : block === 'late' ? t('erLate') : t('erPick', { top: ERA_TOP, miss: ERA_MISS, stab: ERA_MISS_STAB });
  return `<h3>${esc(t('era', { n: e.n, date: c.fdate(eraEnd(s)) }))}</h3><p class="hint">${esc(state)}</p><div class="row eras">${TITLES.map(card).join('')}</div>${legacy}`;
}
