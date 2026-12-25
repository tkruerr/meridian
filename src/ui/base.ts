// Stützpunkte im Ausland: Abschnitt im Militärfenster.

import { baseBlock, baseCities, basePay, baseRent, BASE_DAYS, BASE_MAX, BASE_RANGE, BASE_REL, relation } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { fitting, targetRow } from './targets';
import { flag, signed, type WinCtx } from './windows';

const KM = 40;
export function baseHtml(c: WinCtx): string {
  const { s, esc } = c, list = s.bases ?? [], host = c.sel;
  if (!s.cities) return '';
  const rent = c.fmt(baseRent(s)), city = (i: number): string => s.cities![i][c.lang];
  const rows = list.map((b) => `<li>${flag(c, b.host)}<span class="grow"><b>${esc(city(b.city))}</b> <button class="link" data-a="pick" data-v="${b.host}">${esc(c.name(b.host))}</button> <span class="hint">${esc(signed(Math.round(relation(s, s.player, b.host))))}</span><small>${esc(b.ready > s.day ? t('bz_wait', { date: c.fdate(b.ready) }) : t('bz_on', { r: rent }))}</small></span><button data-cmd="${esc(JSON.stringify({ t: 'base', city: b.city, on: false }))}">${esc(t('bz_leave'))}</button></li>`).join('');
  const why = host >= 0 && host !== s.player ? baseBlock(s, host) : 'none', n = { c: host >= 0 ? c.name(host) : '', max: BASE_MAX, n: signed(BASE_REL), v: c.fmt(basePay(s)) };
  const pick = why === '' ? `<div class="aims">${baseCities(s, host).map((i) => `<button data-cmd="${esc(JSON.stringify({ t: 'base', city: i, on: true }))}">${c.icon('Flag')}<span>${esc(t('bz_in', { ...n, city: city(i) }))}<small>${esc(t('bz_cost', { v: n.v, r: rent, d: BASE_DAYS }))}</small></span></button>`).join('')}</div>`
    : why === 'have' ? '' : `<p class="hint">${esc(why === 'none' ? (list.length < BASE_MAX ? t('bz_pick') : '') : t('bz_no_' + why, n))}</p>`;
  return `<section class="cold waraim">${topicHtml('base')}<h3>${esc(t('bz', { n: list.length, max: BASE_MAX }))}</h3><p class="hint">${esc(t('bz_t', { km: BASE_RANGE * KM }))}</p>${rows ? `<ul class="rows">${rows}</ul>` : ''}${targetRow(c, fitting(c, false, (x) => ['', 'gold'].includes(baseBlock(s, x))))}${pick}</section>`;
}
