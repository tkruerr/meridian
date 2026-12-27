// Karte zur Verschwörung: Wer berät sich gegen dich, bis wann, und was lässt sich noch tun?

import { banLoss, PLOT_BUY_TRUCE, PLOT_CALM_STAB, PLOT_CALM_THREAT, PLOT_FORT_FX, plotBlock, plotCost, plotHead, THREAT_COALITION, type PlotAct } from '../sim';
import { canHear } from '../sim/plot';
import { t } from './i18n';
import { topicHtml } from './art';
import { flag, fxText, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { calm: 'Handshake', buy: 'Coins', fort: 'Shield' };
export function plotCardHtml(c: WinCtx, fold = false): string {
  const { s, esc, fmt } = c, x = s.plot!, days = x.day - s.day, head = plotHead(s), threat = Math.round(s.countries[s.player].threat), k = x.kind && x.kind !== 'war' ? '_' + x.kind : '';
  const wait = esc(JSON.stringify({ t: 'plot', act: 'wait' }));
  if (fold) return `<button class="offer fold" data-cmd="${wait}">${topicHtml('plot', 'open:marked')}<b>${esc(t('plTitle' + k, { n: days }))}</b>${c.icon('Plus')}</button>`;
  const army = x.members.reduce((n, m) => n + s.stats[m].armyStrength, 0);
  const sub: Record<string, string> = {
    calm: `${signed(-PLOT_CALM_THREAT)} ${t('awThreat')} · ${signed(-PLOT_CALM_STAB)} ${t('awStab')}`,
    buy: head >= 0 ? t('plBuySub', { c: c.name(head), n: Math.round(PLOT_BUY_TRUCE / 365) }) : '',
    fort: `${fxText(PLOT_FORT_FX)} · ${t('plFortSub')}`,
  };
  const btns = (k ? ['calm', 'buy'] : ['calm', 'buy', 'fort'] as PlotAct[]).map((a) => a as PlotAct).map((a) => { const b = plotBlock(s, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'plot', act: a }))}" ${b ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('pl_' + a))}<small>${esc(b === 'used' ? t('plUsed') : `${sub[a]} · ${t('awCost', { v: fmt(plotCost(s, a)) })}`)}</small></span></button>`; }).join('') + (canHear(s) ? `<button data-a="film" data-v="4">${c.icon('Search')}<span>${esc(t('pz_go'))}<small>${esc(t('pz_go_s'))}</small></span></button>` : '');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('plot', 'open:marked')}<b>${esc(t('plTitle' + k, { n: days }))}</b><p>${esc(t('plText' + k, { n: threat, max: THREAT_COALITION, x: Math.round(100 * banLoss(x.members.length)) }))}</p><div class="plotters">${x.members.map((m) => `<button class="link" data-a="pick" data-v="${m}">${flag(c, m)}${esc(c.name(m))}</button>`).join('')}</div><p class="hint">${esc(t('plArmy', { a: fmt(army), b: fmt(s.stats[s.player].armyStrength) }))}</p><div class="aims">${btns}</div><button class="link" data-a="film" data-v="4">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${wait}">${esc(t('plWait'))}</button></div>`;
}
