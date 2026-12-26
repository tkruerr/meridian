// Geheimer Kriegsplan: Abschnitt im Militärfenster und Zeile in der Lage.

import { canDeclareWar, helpersOf, MAX_KEPT, power, prepBlock, hasTruce, prepCost, prepSus, PREP_IDS, PREPS, SCHEME_EDGE, SCHEME_FIGHT, SCHEME_OPEN, schemeBlock, schemeMassed, type PrepId } from '../sim';
import { resistance } from '../sim/ai-diplomacy';
import { defendersOf, staysOut } from '../sim/diplomacy';
import { t, percent } from './i18n';
import { mateHtml } from './mate';
import { fitting, targetRow } from './targets';
import { planMap } from './planmap';
import { cityName, flag, signed, type WinCtx } from './windows';

const ICON: Record<PrepId, string> = { scout: 'Eye', stock: 'Truck', ruse: 'Crosshair', cause: 'Scale', isolate: 'HeartHandshake', hide: 'Shield' };
const plan = (c: WinCtx, foe: number): string => { const at = c.s.countries[foe].capital, i = c.s.cities!.findIndex((q) => q.cell === at); return `<img class="planmap" alt="" src="${planMap(c.s, foe, i < 0 ? c.name(foe) : cityName(c.s, i, c.lang))}">`; };
const pct = (v?: number): number => Math.round((v ?? 0) * 100);
const gain = (id: PrepId): string => {
  const fx = PREPS[id].fx;
  return t('wpd_' + id, { n: pct(fx?.siege ?? fx?.hostile ?? fx?.dmg) });
};
const times = (c: WinCtx, v: number): string => (Math.round(v * 10) / 10).toLocaleString(c.lang);
/** Wer dem Gegner beisteht, wer sich schon heraushält und was es kostet, die übrigen zu bezahlen. */
function helpersHtml(c: WinCtx, foe: number): string {
  const { s, esc } = c, p = s.player, mine = power(s, p), now = mine / Math.max(1, resistance(s, p, foe)), alone = mine / Math.max(1, power(s, foe));
  const buy = helpersOf(s, foe), x = s.scheme, full = (x?.kept?.length ?? 0) >= MAX_KEPT;
  const out = defendersOf(s, foe).filter((h) => h !== p && !buy.includes(h) && (hasTruce(s, h, p) || staysOut(s, h, p, foe)));
  const row = (h: number, what: string, btn = '') => `<li>${flag(c, h)}<span class="grow"><b>${esc(c.name(h))}</b> <span class="hint">${esc(what)}</span></span>${btn}</li>`;
  const rows = buy.slice(0, 6).map((h) => {
    const why = prepBlock(s, 'isolate', h), gold = c.fmt(prepCost(s, 'isolate', h));
    return row(h, `${t('wh_help', { v: times(c, power(s, h) / Math.max(1, mine)) })}${full ? '' : ` ${t('wp_cost' + (x?.out ? '_out' : ''), { d: PREPS.isolate.days, v: gold, s: signed(Math.round(prepSus(s, 'isolate'))) })}`}`,
      full ? '' : `<button data-cmd="${esc(JSON.stringify({ t: 'prep', id: 'isolate', who: h }))}" ${why ? 'disabled' : ''}>${esc(t(x?.doing?.who === h ? 'wh_doing' : 'wh_buy'))}</button>`);
  }).join('') + out.map((h) => row(h, t(staysOut(s, h, p, foe) ? 'wh_friend' : 'wh_out'))).join('');
  if (!rows) return '';
  return `<h4>${esc(t('wh'))}</h4><p>${esc(t('wh_odds', { a: times(c, now), b: times(c, alone), c: c.name(foe) }))}</p><ul class="rows">${rows}</ul><p class="hint">${esc(t(full ? 'wh_full' : 'wh_t', { n: MAX_KEPT }))}</p>`;
}
export function schemeHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.scheme;
  if (!s.cities) return '';
  if (!x) {
    const why = schemeBlock(s, c.sel), n = { c: c.sel >= 0 ? c.name(c.sel) : '' };
    const near = targetRow(c, fitting(c, true, (x) => schemeBlock(s, x) === '', s.stats[s.player].neighbors));
    if (c.sel < 0 || why === 'none' || why === 'friend') return near && `<h3>${esc(t('wp'))}</h3><p class="hint">${esc(t('wp_whom', { d: SCHEME_FIGHT }))}</p>${near}`;
    if (why) return `<h3>${esc(t('wp_vs', n))}</h3><p class="hint">${esc(t('wp_no_' + why, { date: c.fdate(s.schemeNext ?? 0) }))}</p>`;
    return `${near}<section class="cold waraim">${plan(c, c.sel)}<h3>${esc(t('wp_vs', n))}</h3><p class="hint">${esc(t('wp_t', { ...n, d: SCHEME_FIGHT }))}</p><div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'scheme', foe: c.sel }))}">${c.icon('Eye')}<span>${esc(t('wp_go'))}<small>${esc(t('wp_go_s'))}</small></span></button></div></section>`;
  }
  const n = { c: c.name(x.foe) }, v = Math.round(x.sus), head = `${plan(c, x.foe)}<h3>${esc(t('wp_vs', n))}</h3>`;
  const have = x.done.filter((id) => id !== 'isolate' && !(id === 'ruse' && x.out)).map((id) => `<li>${c.icon(ICON[id])}<span class="grow">${esc(gain(id))}</span></li>`).join('');
  if (x.hit) return `<section class="cold waraim">${head}<p>${esc(t('wp_hit', { date: c.fdate(x.hit) }))}</p><ul class="rows">${have}</ul>${mateHtml(c)}</section>`;
  const steps = PREP_IDS.filter((id) => id !== 'isolate' && !x.done.includes(id) && x.doing?.id !== id && prepBlock(s, id) !== 'out').map((id) => {
    const no = prepBlock(s, id), sus = Math.round(prepSus(s, id));
    const sub = no && no !== 'busy' && no !== 'gold' ? t('wp_no_' + no) : `${gain(id)} ${t(x.out ? 'wp_cost_out' : 'wp_cost', { d: PREPS[id].days, v: c.fmt(prepCost(s, id)), s: signed(sus) })}`;
    return `<button data-cmd="${esc(JSON.stringify({ t: 'prep', id }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[id])}<span>${esc(t('wp_' + id))}<small>${esc(sub)}</small></span></button>`;
  }).join('');
  const war = (x.done.length || s.mate) && canDeclareWar(s, s.player, x.foe) ? `<button class="war" data-a="war" data-v="${x.foe}">${c.icon('Swords')}<span>${esc(t('declare'))}<small>${esc(s.mate ? t('mt_war', { c: c.name(s.mate.c), n: x.done.length }) : t('wp_war_s', { n: x.done.length }))}</small></span></button>` : '';
  const meter = x.out ? `<p class="bad">${esc(t('wp_out', n))}</p>` : `<div class="heat" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('wp_sus'))}"><i style="left:${v}%"></i></div><div class="heatends"><span>${esc(t('wp_sus'))} ${v}${percent()}</span><span>${esc(t('wp_edge', { n: SCHEME_EDGE }))}</span></div>${schemeMassed(s) ? `<p class="bad">${esc(t('wp_mass'))}</p>` : ''}`;
  const now = x.doing ? t('wp_doing', { what: t('wp_' + x.doing.id), date: c.fdate(x.doing.until) }) : t(x.done.length ? 'wp_ready' : 'wp_pick', { date: c.fdate(x.since + SCHEME_OPEN), d: SCHEME_FIGHT });
  return `<section class="cold waraim">${head}${meter}<p>${esc(now)}</p>${have ? `<ul class="rows">${have}</ul>` : ''}${helpersHtml(c, x.foe)}<div class="aims">${war}${steps}<button data-cmd="${esc(JSON.stringify({ t: 'prep', id: 'drop' }))}">${c.icon('X')}<span>${esc(t('wp_drop'))}<small>${esc(t('wp_drop_s'))}</small></span></button></div>${mateHtml(c)}</section>`;
}
export function schemeSituation(c: WinCtx): { cls: string; text: string; w: 'military'; pg: 'plans' }[] {
  const x = c.s.scheme;
  if (!x) return [];
  const n = { c: c.name(x.foe), n: x.done.length, v: Math.round(x.sus) };
  return [{ cls: x.hit ? 'good' : x.out || x.sus >= SCHEME_EDGE ? 'bad' : '', text: x.hit ? t('sit_wp_hit', { ...n, date: c.fdate(x.hit) }) : t(x.out ? 'sit_wp_out' : 'sit_wp', n), w: 'military', pg: 'plans' }];
}
