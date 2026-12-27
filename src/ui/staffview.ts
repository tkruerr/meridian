// Lagekarte im Militärfenster: Standorte auf der Karte und als Liste, beides führt mit einem Klick zu den Armeen.

import { beachName } from './beach';
import { staffMap } from './fieldmap';
import { t } from './i18n';
import { posts, theatre, type Post } from './staff';
import type { WinCtx } from './windows';

const ROWS = 6;
export function staffHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, all = posts(s, s.player);
  if (!s.cities || !all.length) return '';
  const main = theatre(s, all).slice(0, 12), { url, spots } = staffMap(s, main, c.lang), rest = all.filter((x) => !main.includes(x)), list = [...main, ...rest];
  const sea = (x: Post) => !!x.kinds.fleet && x.kinds.fleet === x.ids.length; // nur Schiffe
  const what = (x: Post) => `${t(x.duty === 'march' ? (x.to >= 0 && beachName(c, x.to) === beachName(c, x.cell) ? 'st_near' : 'st_march') : x.duty === 'rest' && sea(x) ? 'st_port' : 'st_' + x.duty, { to: x.to >= 0 ? beachName(c, x.to) : '' })}${x.foes ? `, ${t('st_foes', { v: fmt(x.foes) })}` : ''}`;
  const call = (x: Post) => `data-a="selPost" data-v="${x.ids[0]}"`;
  const pins = main.map((x, i) => `<button class="d-${x.duty}" ${call(x)} style="left:${spots[i][0].toFixed(1)}%;top:${spots[i][1].toFixed(1)}%" title="${esc(`${beachName(c, x.cell)}: ${what(x)}`)}"><i>${i + 1}</i></button>`).join('');
  const rows = list.slice(0, ROWS).map((x, i) => `<li><i class="no d-${x.duty}">${i + 1}</i><button class="link grow" ${call(x)}><b>${esc(beachName(c, x.cell))}</b> <span class="hint">${esc(t(sea(x) ? (x.ids.length === 1 ? 'st_fleet' : 'st_fleets') : x.ids.length === 1 ? 'st_army' : 'st_armies', { n: x.ids.length }))}</span><small>${esc(what(x))}</small></button><span>${fmt(x.men)}</span></li>`).join('');
  return `<h3>${esc(t('st_title'))}</h3><div class="staffmap"><img src="${url}" alt="">${pins}</div><ul class="rows posts">${rows}</ul>${list.length > ROWS ? `<p class="hint">${esc(t('st_more', { n: list.length - ROWS }))}</p>` : ''}`;
}
