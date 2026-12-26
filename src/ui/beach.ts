// Große Landung: Abschnitt im Militärfenster und Zeile in der Lage.

import { atWar, beachBlock, beachForce, beachGuard, beachPay, BEACH_MIN, BEACH_SUPPLY, enemiesOf, feintOdds, steerOpen, type BeachMove, type Command } from '../sim';
import { cellDistance } from '../sim/grid';
import { topicHtml } from './art';
import { LANE_FILM } from './lanes';
import { beachMap } from './fieldmap';
import { t } from './i18n';
import { type WinCtx } from './windows';

/** Ein Strand heißt nach der nächsten Stadt. */
export function beachName(c: Pick<WinCtx, 's' | 'lang'>, cell: number): string {
  const { s } = c, q = s.cities!.reduce((a, b) => (cellDistance(b.cell, cell, s.W) < cellDistance(a.cell, cell, s.W) ? b : a));
  return q[c.lang];
}
const btn = (c: WinCtx, m: BeachMove, icon: string, text: string, sub: string, on = false, off = false): string =>
  `<button ${on ? 'aria-pressed="true"' : ''} data-cmd="${c.esc(JSON.stringify({ t: 'beach', ...m } satisfies Command))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(text)}<small>${c.esc(sub)}</small></span></button>`;
export function beachHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player, b = s.beach;
  if (!s.cities || p < 0) return '';
  const wrap = (x: string): string => `<section class="cold waraim">${b ? '' : topicHtml('beach')}${x}</section>`;
  if (!b) {
    const foes = enemiesOf(s, p), foe = c.sel >= 0 && atWar(s, p, c.sel) ? c.sel : foes.find((x) => beachBlock(s, x) === '') ?? -1;
    if (foe < 0) return '';
    const why = beachBlock(s, foe), n = { c: c.name(foe), n: BEACH_MIN };
    if (why && why !== 'armies') return '';
    return wrap(`<h3>${esc(t('bh'))}</h3><p class="hint">${esc(t('bh_t', n))}</p>${why ? `<p class="hint">${esc(t('bh_no_armies', n))}</p>` : `<div class="aims">${btn(c, { act: 'plan', foe }, 'Ship', t('bh_plan', n), t('bh_plan_s'))}</div>`}`);
  }
  const n = { c: c.name(b.foe), city: beachName(c, b.spots[b.at].cell), d: BEACH_SUPPLY }, pic = beachMap(s, (cell) => beachName(c, cell)), head = `<h3>${esc(t('bh_vs', n))}</h3><img class="landmap" src="${pic}" alt="${esc(t('bh_map', n))}">`;
  if (b.hit) return wrap(`${head}<p>${esc(t('bh_hit', { ...n, date: c.fdate(b.hit) }))}</p>`);
  if (b.ids) return wrap(`${head}<p>${esc(t('bh_sail', { ...n, n: b.ids.length, date: c.fdate(b.until!) }))}${b.fooled === undefined ? '' : ` ${esc(t(b.fooled ? 'bh_fooled' : 'bh_leak', n))}`}</p>${steerOpen(s) ? `<div class="aims"><button data-a="film" data-v="${LANE_FILM}">${c.icon('Ship')}<span>${esc(t('ln_card'))}<small>${esc(t('ln_card_s'))}</small></span></button></div>` : ''}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'beach', act: 'drop' }))}">${esc(t('bh_stop'))}</button>`);
  const spots = b.spots.map((x, i) => { const g = beachGuard(s, x.cell); return btn(c, { act: 'aim', at: i }, 'MapPin', t('bh_at', { n: i + 1, city: beachName(c, x.cell) }), `${t('bh_days', { d: x.days })}, ${g ? t('bh_guard', { v: c.fmt(Math.round(g)) }) : t('bh_empty')}`, i === b.at); }).join('');
  const odds = (i: number): string => t('bh_odds', { p: Math.round(feintOdds({ ...s, beach: { ...b, feint: i } }) * 100) });
  const feints = b.spots.length > 1 ? `<p><b>${esc(t('bh_q'))}</b></p><div class="aims">${btn(c, { act: 'feint', at: -1 }, 'X', t('bh_f0'), t('bh_f0_s'), b.feint < 0)}${b.spots.map((x, i) => (i === b.at ? '' : btn(c, { act: 'feint', at: i }, 'Megaphone', t('bh_f', { city: beachName(c, x.cell) }), odds(i), b.feint === i))).join('')}</div>` : '';
  const go = [false, true].map((big) => { const l = beachForce(s, big), v = beachPay(s, big); return big && l.length === beachForce(s, false).length ? '' : btn(c, { act: 'go', big }, 'Ship', t(big ? 'bh_big' : 'bh_small', { n: l.length }), t('bh_go_s', { m: c.fmt(Math.round(l.reduce((q, a) => q + a.strength, 0))), v: c.fmt(v) }), false, l.length < BEACH_MIN || s.countries[p].treasury < v); }).join('');
  return wrap(`${head}<p><b>${esc(t('bh_where'))}</b></p><div class="aims">${spots}</div>${feints}<p><b>${esc(t('bh_who'))}</b></p><div class="aims">${go}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'beach', act: 'drop' }))}">${esc(t('bh_drop'))}</button>`);
}
export function beachSituation(c: WinCtx): { cls: string; text: string; w: 'military'; pg: 'plans' }[] {
  const b = c.s.beach;
  if (!b?.ids) return [];
  const n = { city: beachName(c, b.spots[b.at].cell), n: b.ids.length };
  return [{ cls: b.hit ? 'good' : '', text: t(b.hit ? 'sit_bh_hit' : 'sit_bh', n), w: 'military', pg: 'plans' }];
}
