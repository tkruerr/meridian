// Grenzbefestigungen: Abschnitt im Militärfenster.

import { borderCells, wallBlock, wallOf, wallPay, wallRent, WALL_COVER, WALL_DAYS, WALL_GUNS, WALL_MAX, WALL_MINE, WALL_SLOTS, WALL_WORKS, type WallWork } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { fitting, targetRow } from './targets';
import { flag, type WinCtx } from './windows';

const KM = 40, ICON = { bunker: 'Shield', mines: 'Flame', guns: 'Crosshair' } as const, pct = (v: number): string => String(Math.round(v * 1000) / 10);
export function wallHtml(c: WinCtx): string {
  const { s, esc } = c, list = s.walls ?? [], foe = c.sel;
  if (!s.cities) return '';
  const what = (w: WallWork): string => t('wl_' + w);
  const rows = list.map((w) => `<li>${flag(c, w.foe)}<span class="grow"><b><button class="link" data-a="pick" data-v="${w.foe}">${esc(c.name(w.foe))}</button></b> <span class="hint">${esc(t('wl_km', { n: c.fmt(w.cells.length * KM) }))}</span><small>${esc([...w.works.map(what), ...(w.doing ? [t('wl_wait', { what: what(w.doing.id), date: c.fdate(w.doing.until) })] : [])].join(', '))}${w.hurt >= 100 ? `<br>${esc(t('wl_hurt', { n: c.fmt(Math.round(w.hurt / 100) * 100) }))}` : ''}</small></span><button data-cmd="${esc(JSON.stringify({ t: 'wall', foe: w.foe, id: 'drop' }))}">${esc(t('wl_drop'))}</button></li>`).join('');
  const why = foe >= 0 && foe !== s.player ? wallBlock(s, foe) : 'none', own = foe >= 0 ? wallOf(s, foe) : undefined, cells = why === '' || why === 'gold' ? (own?.cells ?? borderCells(s, foe)).length : 0;
  const n = { c: foe >= 0 ? c.name(foe) : '', max: WALL_MAX, slots: WALL_SLOTS, v: c.fmt(cells ? wallPay(s, cells) : 0), d: WALL_DAYS, n: c.fmt(cells * KM), cover: pct(WALL_COVER), mine: pct(WALL_MINE), guns: pct(WALL_GUNS) };
  const pick = why === '' ? `<p class="hint">${esc(t('wl_at', n))}</p><div class="aims">${WALL_WORKS.filter((w) => !own?.works.includes(w)).map((w) => `<button data-cmd="${esc(JSON.stringify({ t: 'wall', foe, id: w }))}">${c.icon(ICON[w])}<span>${esc(what(w))}<small>${esc(t('wl_' + w + '_t', n))}</small></span></button>`).join('')}</div>`
    : why === 'busy' || why === 'slots' || (why === 'none' && list.length >= WALL_MAX) ? '' : `<p class="hint">${esc(t(why === 'none' ? (s.stats[s.player]?.neighbors.length === 0 ? 'wl_sea' : 'wl_pick') : 'wl_no_' + why, n))}</p>`;
  const rent = wallRent(s);
  return `<section class="cold waraim">${topicHtml('wall')}<h3>${esc(t('wl', { n: list.length, max: WALL_MAX }))}</h3><p class="hint">${esc(t('wl_t', n))}${rent >= 0.01 ? ` ${esc(t('wl_rent', { v: c.fmt(rent) }))}` : ''}</p>${rows ? `<ul class="rows">${rows}</ul>` : ''}${targetRow(c, fitting(c, true, (x) => ['', 'gold'].includes(wallBlock(s, x)), s.stats[s.player].neighbors))}${pick}</section>`;
}
