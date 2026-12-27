// Karte zur großen Schlacht: Kräfteverhältnis und vier Befehle.

import { clashSides, flankChance, reserveCost, reserveMorale, reserveMen, type ClashAct } from '../sim';
import { cellDistance } from '../sim/grid';
import { topicHtml } from './art';
import { leadCard } from './command';
import { t } from './i18n';
import { cityName, flag, type WinCtx } from './windows';

export function battlePlace(c: Pick<WinCtx, 's' | 'lang'>, cell: number): string {
  let best = 0, d = Infinity;
  c.s.cities!.forEach((x, i) => { const v = cellDistance(x.cell, cell, c.s.W); if (v < d) { d = v; best = i; } });
  return cityName(c.s, best, c.lang);
}
export function clashCard(c: WinCtx): string {
  const { s, esc, fmt } = c, { cell, foe } = s.clash!, x = clashSides(s, cell, foe), k = s.countries[s.player];
  if (s.clash!.lead) return leadCard(c, battlePlace(c, cell));
  const men = reserveMen(s), cost = reserveCost(s);
  const btn = (act: ClashAct, ic: string, n = {}, why = '') => `<button data-cmd="${esc(JSON.stringify({ t: 'clash', act }))}" ${why ? 'disabled' : ''}>${c.icon(ic)}<span>${esc(t('cl_' + act))}<small>${esc(why || t('cld_' + act, n))}</small></span></button>`;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('clash', 'clash:lead', foe)}<b>${esc(t('cl_title', { city: battlePlace(c, cell) }))}</b><div class="clash"><span>${flag(c, s.player)}${esc(fmt(x.own))}</span><b>${esc(t('trClash', { c: c.name(foe) }))}</b><span>${esc(fmt(x.their))}${flag(c, foe)}</span><i class="tug"><i style="width:${Math.round((x.own / Math.max(1, x.own + x.their)) * 100)}%"></i></i></div>${s.clash!.field ? `<p><b>${esc(t(`bf_${s.clash!.field}_t`))}</b><br>${esc(t(`bf_${s.clash!.field}_1`))} ${esc(t(`bf_${s.clash!.field}_s`))}</p>` : ''}<div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'lead', act: 'start' }))}">${c.icon('Flag')}<span>${esc(t('ld_lead'))}<small>${esc(t('ld_lead_s'))}</small></span></button>${btn('reserve', 'Users', { n: fmt(men), v: fmt(cost), m: Math.round(reserveMorale(s) * 100) }, men < 1000 ? t('cl_noMen') : k.treasury < cost ? t('bb_gold') : '')}${btn('flank', 'Swords', { v: Math.round(flankChance(s) * 100) })}${btn('pull', 'Shield')}</div><button class="link" data-a="film" data-v="3">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'clash', act: 'go' }))}">${esc(t('cl_go'))}</button></div>`;
}
