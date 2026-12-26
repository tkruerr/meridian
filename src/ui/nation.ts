// Fenster „Aufträge“, Seite „Nationaler Weg“: drei Zweige als Baum, dazu der laufende Schritt.

import { NATION, NATION_ARMIES, NATION_BRANCHES, NATION_BROTHER, NATION_DAYS, NATION_GOLD, NATION_MEN, NATION_NEAR, NATION_WAR, NATION_WORKS, NATION_WORLD, brotherOf, enemiesOf, nationBlock, nationCounsel, nationDays, nationLeft, nationStepDef, type NationStep } from '../sim';
import { artHtml } from './art';
import { t } from './i18n';
import { fxText, type WinCtx } from './windows';

const GIFT = { men: Math.round(NATION_MEN * 100), armies: NATION_ARMIES, works: NATION_WORKS, gold: NATION_GOLD, near: NATION_NEAR, brother: NATION_BROTHER, world: NATION_WORLD };
/** Was ein Schritt bringt: Geschenk am Ende und bleibende Wirkung. */
export function nationGain(c: WinCtx, x: NationStep): string {
  const who = x.gift === 'brother' && !c.s.nation?.done.includes(x.id) ? brotherOf(c.s, c.s.player) : -1;
  return [x.gift && t(x.gift === 'brother' && who >= 0 ? 'nw_g_brotherTo' : 'nw_g_' + x.gift, { n: GIFT[x.gift], c: who >= 0 ? c.name(who) : '' }), fxText(x.fx)].filter(Boolean).join(', ');
}
export function nationHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (!s.cities) return '';
  const cur = s.nation?.cur, x = cur ? nationStepDef(cur) : undefined, tip = nationCounsel(s), best = !x && tip ? nationStepDef(tip) : undefined, done = s.nation?.done.length ?? 0;
  const part = x ? 1 - nationLeft(s, x.id) / NATION_DAYS[x.tier] : 0;
  const now = x
    ? `<div class="now pic">${artHtml(x.art)}<b>${esc(t('nw_now', { x: t('nw_' + x.id) }))}</b><span class="hint">${esc(t('nw_left', { n: nationDays(s, x.id) }))}</span><span class="bar ok"><i style="width:${Math.round(part * 100)}%"></i></span></div>`
    : `<p class="hint ${tip ? 'warn' : ''}">${esc(t(tip ? 'nw_none' : 'nw_all'))}</p>${best ? `<div class="now pic advice">${artHtml(best.art)}<small>${esc(t('gv_best'))}</small><b>${esc(t('nw_' + best.id))}</b><span class="hint">${esc(nationGain(c, best))} · ${esc(t('nw_days', { n: nationDays(s, best.id) }))}</span><button data-cmd="${esc(JSON.stringify({ t: 'nation', id: best.id }))}">${c.icon('Flag')}${esc(t('nw_go'))}</button></div>` : ''}`;
  const war = enemiesOf(s, s.player).length ? `<p class="hint">${esc(t('nw_war', { a: Math.round((NATION_WAR.might - 1) * 100), b: Math.round((1 - NATION_WAR.wealth) * 100) }))}</p>` : '';
  const cols = NATION_BRANCHES.map((b) => `<section><h3>${esc(t('nw_b_' + b))}</h3>${[1, 2, 3, 4, 5].map((tier) => {
    const cards = NATION.filter((y) => y.branch === b && y.tier === tier).map((y) => {
      const why = nationBlock(s, y.id), state = why === 'done' ? 'done' : why === 'now' ? 'cur' : why === '' ? 'open' : why === 'locked' ? 'locked' : 'locked gone';
      return `<button class="tech ${state}" ${why ? 'disabled' : ''} data-cmd="${esc(JSON.stringify({ t: 'nation', id: y.id }))}" title="${esc(t('nw_why_' + (why || 'go')))}">${artHtml(y.art)}${why === 'done' ? '<i class="ok">✓</i>' : ''}<b>${esc(t('nw_' + y.id))}</b><span>${esc(nationGain(c, y))}</span><em>${esc(why === 'done' || why === 'other' || why === 'crown' ? t('nw_s_' + why) : t('nw_days', { n: nationDays(s, y.id) }))}</em>${tip === y.id ? `<em class="advised">${esc(t('gv_best'))}</em>` : ''}</button>`;
    });
    return cards.length > 1 ? `<div class="either">${cards.join(`<i>${esc(t('nw_or'))}</i>`)}</div>` : cards.join('');
  }).join('')}</section>`).join('');
  return `<p class="hint">${esc(t('nw_intro'))}</p>${now}${war}${done ? `<p class="hint">${esc(t('nw_done', { n: done }))}</p>` : ''}<div class="tree nation">${cols}</div>`;
}
