// Karte „Stadt in Gefahr“: Stadtansicht, wer davor steht, und drei Auswege.

import { CLEAR_STAB, clearGold, harborCell, perilBlock, perilMen, reliefFor, WATCH_STAB, watchCost, watchMen, type PerilAct } from '../sim';
import { cityView } from './cityview';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { snowy } from './season';
import { signed, type WinCtx } from './windows';

const ICON = { relief: 'Swords', watch: 'Shield', clear: 'Truck' } as const;
export function perilCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.peril!, city = s.cities![x.city], name = city[c.lang], men = (v: number) => (Math.round(v / 100) * 100).toLocaleString(c.lang), r = reliefFor(s);
  const sub = {
    relief: t(r.ids.length === 1 ? 'pe_relief_1' : 'pe_relief_s', { n: r.ids.length, d: r.days }),
    watch: t('pe_watch_s', { m: men(watchMen()), v: fmt(watchCost(s)), st: signed(WATCH_STAB) }),
    clear: t('pe_clear_s', { v: fmt(clearGold(s)), st: signed(CLEAR_STAB) }),
  };
  const btn = (act: 'relief' | 'watch' | 'clear') => {
    const why = perilBlock(s, act);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'peril', act }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t('pe_' + act))}<small>${esc(why ? t('pe_no_' + why, { v: fmt(watchCost(s)) }) : sub[act])}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim capture" role="dialog">${cityView(city, harborCell(s, x.city) >= 0, esc(name), { snow: snowy(s, city.cell), siege: true }).replace('cityview', 'topic')}<b>${esc(t('pe', { city: name }))}</b><p>${esc(t('pe_t', { c: c.name(x.foe), city: name, m: men(perilMen(s)) }))}</p><button class="link" data-a="goCity" data-v="${x.city}">${esc(t('pe_show'))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.peril}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_peril'))}</small></span></button>${btn('relief')}${btn('watch')}${btn('clear')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'peril', act: 'none' satisfies PerilAct }))}">${esc(t('pe_none'))}</button></div>`;
}
