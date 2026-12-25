// Stadtrollen im Fenster „Städte“: Auswahl bei der geöffneten Stadt, Übersicht darüber.

import { BULWARK_COVER, CAMPUS_LEVEL, DEPOT_FACTOR, MARKET_MAX, MARKET_SHARE, MEETING_STAB, ROLES, ROLE_LOOT, ROLE_RANGE, marketGain, marketReach, roleActive, roleBlock, roleCities, roleCost, roleSlots, ROLE_DAYS, type CityRole } from '../sim';
import { planHtml } from './art';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON: Record<CityRole, string> = { bulwark: 'Shield', depot: 'Tent', market: 'Coins', campus: 'GraduationCap', meeting: 'Handshake' };
const KM = 40;
const pct = (v: number) => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang === 'en' ? 'en' : 'de');
/** Kurzes Schild hinter dem Stadtnamen. */
export function roleTag(c: WinCtx, i: number): string {
  const x = c.s.cities![i];
  if (!x.role) return '';
  const wait = roleActive(c.s, x) ? '' : ` (${t('until', { date: c.fdate((x.roleAt ?? 0) + ROLE_DAYS) })})`;
  return `<span class="job">${c.icon(ICON[x.role])}${c.esc(t('ro_' + x.role) + wait)}</span>`;
}
export function roleSummary(c: WinCtx): string {
  const { s, esc } = c, p = s.player, own = roleCities(s, p);
  const list = own.map((i) => `<button data-a="openCity" data-v="${i}">${c.icon(ICON[s.cities![i].role!])}${esc(`${s.cities![i][c.lang]}: ${t('ro_' + s.cities![i].role!)}`)}</button>`).join('');
  return `<h3>${esc(t('roles'))} ${own.length}/${roleSlots(s, p)}</h3>${list ? `<div class="row">${list}</div>` : ''}<p class="hint">${esc(t('roHint', { n: ROLE_LOOT }))}</p>`;
}
export function rolePick(c: WinCtx, i: number): string {
  const { s, esc, fmt } = c, p = s.player, x = s.cities![i];
  const btns = ROLES.map((r) => {
    const why = roleBlock(s, p, i, r), on = why === 'same';
    let now = '';
    if (r === 'market') { const m = marketReach(s, p, i); now = m.war ? t('roMarketWar') : t('roMarketNow', { n: marketGain(s, p, i), v: pct(100 * MARKET_SHARE * marketGain(s, p, i)) }); }
    if (r === 'campus') now = t('roCampusNow', { v: Math.round(100 * CAMPUS_LEVEL * (x.b.university ?? 0)) });
    const text = t('rod_' + r, { km: ROLE_RANGE[r] * KM, n: pct(100 * (r === 'bulwark' ? BULWARK_COVER : r === 'market' ? MARKET_SHARE : CAMPUS_LEVEL)), max: MARKET_MAX, f: DEPOT_FACTOR, s: MEETING_STAB });
    return `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'role', city: i, role: r }))}" ${why ? 'disabled' : ''} aria-pressed="${on}" title="${esc(why && !on ? t('rb_' + why) : '')}">${planHtml('ro_' + r)}<span><b>${esc(t('ro_' + r))}</b><small>${esc(`${text}${now ? ' ' + now : ''}`)}</small></span></button>`;
  }).join('');
  const why = ROLES.map((r) => roleBlock(s, p, i, r)).find((w) => w && w !== 'same') ?? '';
  if (why === 'full') return `<div class="rolepick"><p class="hint">${esc(t('rb_full'))}</p></div>`;
  return `<div class="rolepick"><h4>${esc(t('roPick', { v: fmt(roleCost(s, p)) }))}</h4><div class="row">${btns}</div>${why ? `<p class="hint">${esc(t('rb_' + why))}</p>` : ''}${x.role ? `<button data-cmd="${esc(JSON.stringify({ t: 'role', city: i, role: '' }))}">${esc(t('roDrop'))}</button>` : ''}</div>`;
}
