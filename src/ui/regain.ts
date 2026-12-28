// Karte „Unser Land fehlt uns“: Nach einer Niederlage entscheidet der Spieler, ob er das verlorene Land zurückholt.

import { RIPE_ACTS, ripeBlock, ripeCost, ripeLand, ripeOdds, enemiesOf, REGAIN_GROW_DAYS, REGAIN_GROW_FX, REGAIN_LOST_STAB, REGAIN_PEACE_REL, REGAIN_PEACE_STAB, REGAIN_VOW_FX, REGAIN_WON_STAB, REGAIN_YEARS, REGAIN_ACTS, regainGoal, regainHave, regainLost, regainVow, type RegainAct } from '../sim';
import { topicHtml } from './art';
import { percent, t } from './i18n';
import { landMap } from './planmap';
import { signed, type WinCtx } from './windows';

const ICON: Record<RegainAct, string> = { vow: 'Swords', grow: 'Hammer', peace: 'Handshake', strike: 'Swords', buy: 'Coins', later: 'Hourglass' };
const pct = (v: number): string => `${Math.round(100 * Math.abs(v))}${percent()}`;
export function regainCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.regain!, lost = regainLost(s), n = { c: c.name(x.foe), n: fmt(lost) }, cells: number[] = [];
  for (const i of s.landCells) if (s.core[i] === s.player && s.owner[i] === x.foe) cells.push(i);
  const small = (a: RegainAct): string => t('rgn_s_' + a, { n: fmt(regainGoal(s)), a: pct(REGAIN_VOW_FX.dmg!), y: REGAIN_YEARS, r: pct(REGAIN_VOW_FX.regen!), u: pct(REGAIN_VOW_FX.upkeep!), w: signed(REGAIN_WON_STAB), l: signed(REGAIN_LOST_STAB), i: pct(REGAIN_GROW_FX.income!), d: Math.round(REGAIN_GROW_DAYS / 365), v: signed(REGAIN_PEACE_STAB), b: signed(REGAIN_PEACE_REL) });
  const btn = (a: RegainAct): string => `<button data-cmd="${esc(JSON.stringify({ t: 'regain', act: a }))}">${c.icon(ICON[a])}<span>${esc(t('rgn_' + a))}<small>${esc(small(a))}</small></span></button>`;
  const map = cells.length ? `<img class="landmap" alt="" src="${landMap(s, x.foe, [], cells, c.lang)}">` : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('af_lost', 'regain:ask', x.foe)}<b>${esc(t('rgn_h'))}</b><p>${esc(t(x.grown ? 'rgn_t2' : 'rgn_t', n))} ${esc(t('dl_until', { date: c.fdate(x.ask!) }))}</p>${map}<div class="aims">${REGAIN_ACTS.filter((a) => a !== 'grow' || !x.grown).map(btn).join('')}</div></div>`;
}
/** Karte „Die Gelegenheit“ unter dem Schwur. */
export function ripeCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.regain!, land = ripeLand(s), odds = ripeOdds(s), other = enemiesOf(s, x.foe)[0];
  const small = (a: RegainAct): string => { const no = ripeBlock(s, a); return no ? t(no === 'war' ? 'rgn_no_war' : 'rgn_no_gold', { v: fmt(ripeCost(s)) }) : t('rgn_s_' + a, { o: t(odds >= 1.3 ? 'rgn_o_good' : odds >= 0.8 ? 'rgn_o_even' : 'rgn_o_bad'), n: fmt(land.length), g: fmt(ripeCost(s)) }); };
  const btn = (a: RegainAct): string => `<button data-cmd="${esc(JSON.stringify({ t: 'regain', act: a }))}" ${ripeBlock(s, a) ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('rgn_' + a))}<small>${esc(small(a))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('af_lost', 'regain:chance', x.foe)}<b>${esc(t('rgn_ch'))}</b><p>${esc(t(x.busy && other !== undefined ? 'rgn_ct' : 'rgn_ct2', { c: c.name(x.foe), e: other !== undefined ? c.name(other) : '' }))} ${esc(t('dl_until', { date: c.fdate(x.chance!) }))}</p><img class="landmap" alt="" src="${landMap(s, x.foe, land, [], c.lang)}"><div class="aims">${RIPE_ACTS.filter((a) => a !== 'buy' || land.length).map(btn).join('')}</div></div>`;
}
/** Laufender Schwur in der Lageliste. */
export const regainSituation = (c: WinCtx): { cls: string; text: string; c: number }[] => {
  if (!regainVow(c.s)) return [];
  const { have, goal } = regainHave(c.s), x = c.s.regain!;
  return [{ cls: '', text: t('rgn_now', { c: c.name(x.foe), n: c.fmt(have), m: c.fmt(goal), date: c.fdate(x.until!) }), c: x.foe }];
};
