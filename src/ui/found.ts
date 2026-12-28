// Neue Städte und Umzug der Hauptstadt: Abschnitte im Städtefenster.

import { borderGap, CHARTER_IDS, FOUND_DAYS, FOUND_GAIN, FOUND_MAX, FOUND_STAB, foundName, foundPay, foundSites, foundStage, isYoung, newCityBlock, QUARTERS, QUARTER_DAYS, QUARTER_IDS, quarterBlock, quarterStage, foundGold, seatBlock, seatPay, SEAT_GAP, SEAT_STAB, type City, type CityCharter, type SiteKind } from '../sim';
import { cellDistance } from '../sim/grid';
import { topicHtml } from './art';
import { foundMap } from './fieldmap';
import { t } from './i18n';
import { townHtml } from './town';
import { bar, fxHtml, signed, type WinCtx } from './windows';

const KM = 40, ICON: Record<SiteKind | CityCharter, string> = { mine: 'Factory', port: 'Anchor', heart: 'Landmark', near: 'House', trade: 'Coins', science: 'GraduationCap', fortress: 'Castle' };
const near = (c: WinCtx, cell: number): City | undefined => c.s.cities!.filter((x) => c.s.owner[x.cell] === c.s.player).sort((a, b) => cellDistance(a.cell, cell, c.s.W) - cellDistance(b.cell, cell, c.s.W))[0];
const Q_ICON = { bank: 'Coins', campus: 'GraduationCap', old: 'Landmark' };
/** Kein Platz für eine Stadt: neue Viertel in der Hauptstadt. */
function quarterHtml(c: WinCtx): string {
  const { s, esc } = c, k = s.countries[s.player], q = k.quarter, why = quarterBlock(s), last = QUARTER_DAYS.length;
  const now = q ? `<p>${esc(t('qu_now', { q: t('qu_' + q.id), n: quarterStage(q.grow) + 1, m: last, d: QUARTER_DAYS[quarterStage(q.grow)] - q.grow }))}</p>${bar(q.grow / QUARTER_DAYS[last - 1], 'ok')}${(k.stab ?? 60) < FOUND_STAB ? `<p class="hint">${esc(t('nc_stall', { s: FOUND_STAB }))}</p>` : ''}` : '';
  const list = QUARTER_IDS.map((id) => { const has = k.quarters?.includes(id); return `<button data-cmd="${esc(JSON.stringify({ t: 'quarter', id }))}" ${has || why ? 'disabled' : ''}>${c.icon(has ? 'Check' : Q_ICON[id])}<span>${esc(t('qu_' + id))}<small>${esc(t(`qu_${id}_s`))}</small><small>${fxHtml(QUARTERS[id], c)}</small></span></button>`; }).join('');
  const no = why === 'gold' || why === 'war' || why === 'full' ? `<p class="hint">${esc(t('qu_no_' + why, { v: c.fmt(foundPay(s)) }))}</p>` : '';
  return `<section class="cold waraim">${topicHtml('found')}<h3>${esc(t('qu', { n: k.quarters?.length ?? 0, max: QUARTER_IDS.length }))}</h3><p class="hint">${esc(t('qu_t', { v: c.fmt(foundPay(s)), g: c.fmt(foundGold(s)) }))}</p>${now}${no}<div class="aims">${list}</div></section>`;
}
export function foundHtml(c: WinCtx): string {
  const { s, esc } = c, why = newCityBlock(s), me = s.countries[s.player];
  if (why === 'space' || me?.quarter) return quarterHtml(c);
  if (why === 'none' || (why === 'full' && !s.founded)) return '';
  const n = { v: c.fmt(foundPay(s)), y: FOUND_DAYS[2] / 360, p: Math.round(FOUND_GAIN * 300), date: c.fdate(s.foundNext ?? 0), max: FOUND_MAX, name: s.cities ? foundName(s)[c.lang] : '' };
  const sites = why === '' || why === 'gold' ? foundSites(s).map((x) => {
    const q = near(c, x.cell), at = q ? t('nc_at', { city: q[c.lang], km: Math.round(cellDistance(q.cell, x.cell, s.W)) * KM }) + '. ' : '';
    return `<div class="site"><button data-cmd="${esc(JSON.stringify({ t: 'found', kind: x.kind }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[x.kind])}<span>${esc(t('nc_' + x.kind))}<small>${esc(`${at}${t(`nc_${x.kind}_s`, { r: x.res === undefined ? '' : t('res_' + x.res) })}`)}</small></span></button><button data-a="look" data-v="${x.cell}" title="${esc(t('nc_look'))}" aria-label="${esc(t('nc_look'))}">${c.icon('MapPin')}</button></div>`;
  }).join('') : '';
  return `<section class="cold waraim">${sites ? '' : topicHtml('found')}<h3>${esc(t('nc', { n: s.founded ?? 0, max: FOUND_MAX }))}</h3><p class="hint">${esc(t('nc_t', n))}</p>${why ? `<p class="hint">${esc(t('nc_no_' + why, n))}</p>` : `<p>${esc(t('nc_name', n))}</p>`}${sites ? `<img class="landmap" src="${foundMap(s, c.lang)}" alt="${esc(t('nc_map'))}"><div class="aims sites">${sites}</div>` : ''}</section>`;
}
/** In der aufgeklappten Stadt: Wachstum, Schwerpunkt und Umzug der Hauptstadt. */
export function cityExtra(c: WinCtx, i: number): string {
  const { s, esc } = c, x = s.cities![i], p = s.player;
  let out = x.plan ? `<div class="crestrow">${townHtml(x.plan)}<span>${esc(t('twn_ours'))}</span></div>` : '';
  if (isYoung(x)) out += `<p class="hint">${esc(t((s.countries[p].stab ?? 60) < FOUND_STAB ? 'nc_stall' : 'nc_grow', { n: foundStage(x) + 1, m: FOUND_DAYS.length, d: FOUND_DAYS[foundStage(x)] - x.grow!, s: FOUND_STAB }))}</p>`;
  else if (x.grow !== undefined && !x.charter) out += `<p><b>${esc(t('nc_pick'))}</b></p><div class="aims">${CHARTER_IDS.map((id) => `<button data-cmd="${esc(JSON.stringify({ t: 'charter', city: i, id }))}">${c.icon(ICON[id])}<span>${esc(t('nc_c_' + id))}<small>${esc(t(`nc_c_${id}_s`))}</small></span></button>`).join('')}</div>`;
  const why = seatBlock(s, i);
  if (why === 'none' || why === 'here' || why === 'young') return out && `<div class="waraim">${out}</div>`;
  const n = { v: c.fmt(seatPay(s)), s: signed(SEAT_STAB), y: SEAT_GAP / 365, a: c.fmt(borderGap(s, x.cell) * KM), b: c.fmt(borderGap(s, s.countries[p].capital) * KM), date: c.fdate(s.seatNext ?? 0) };
  return `<div class="waraim">${out}<div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'seat', city: i }))}" ${why ? 'disabled' : ''}>${c.icon('Star')}<span>${esc(t('nc_seat'))}<small>${esc(why ? t('nc_seat_' + why, n) : t('nc_seat_s', n))}</small></span></button></div></div>`;
}
export function foundSituation(c: WinCtx): { cls: string; text: string; w: 'cities'; pg: 'found' }[] {
  const { s } = c, x = s.founded ? s.cities?.find((q) => q.grow !== undefined && !isYoung(q) && !q.charter && s.owner[q.cell] === s.player) : undefined;
  return x ? [{ cls: 'good', text: t('sit_nc', { city: x[c.lang] }), w: 'cities', pg: 'found' }] : [];
}
