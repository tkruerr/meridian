// Bund der Nachbarn: Karte je Rüstungsrunde, Karte zum Ultimatum und Zeile in der Lage.

import { AWE, GIANT_ACTS, GIANT_KEEP, GIANT_ROUNDS, giantBlock, giantCost, giantDare, giantHead, giantOn, giantRatio, giantSoft, LAST_ACTS, RUMOR_ODDS, PAYOFF_STAB, PAYOFF_TRUCE, type GameState, type GiantAct } from '../sim';
import { topicHtml } from './art';
import { GIANT_FILM } from './epoch';
import { percent, t } from './i18n';
import { bar, flag, signed, type WinCtx } from './windows';

export const GIANT_ICON: Record<GiantAct, string> = { woo: 'HeartHandshake', rumor: 'Megaphone', awe: 'Flag', wait: 'Hourglass', stand: 'Swords', yield: 'Coins' };
/** Balken: so stark ist der Bund, gemessen an dem, was er sich vorgenommen hat. */
function meter(c: WinCtx): string {
  const v = giantRatio(c.s), dare = giantDare(c.s);
  return `<p class="${v >= dare ? 'bad' : 'good'}">${c.esc(t('gi_v', { v: Math.round(v * 100) + percent(), n: Math.round(dare * 100) + percent() }))}</p>${bar(Math.min(1, v / dare), v >= dare ? 'low' : 'ok')}`;
}
/** Überschrift und Wirkung einer Antwort */
export function giantSay(s: GameState, fmt: (v: number) => string, name: (c: number) => string, a: GiantAct): { title: string; sub: string } {
  const v = fmt(giantCost(s, a)), n = { c: name(a === 'woo' ? giantSoft(s) : giantHead(s)), v, p: Math.round(RUMOR_ODDS * 100) + percent(), a: Math.round(AWE * 100) + percent(), d: PAYOFF_TRUCE, st: signed(PAYOFF_STAB) };
  return { title: t('gi_' + a, n), sub: giantBlock(s, a) ? t('pe_no_gold', { v }) : t(`gi_${a}_s`, n) };
}
export function giantCard(c: WinCtx): string {
  const { s, esc, fmt } = c, g = s.giant!, date = c.fdate(g.next);
  const btn = (a: GiantAct) => { const x = giantSay(s, fmt, c.name, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'giant', act: a }))}" ${giantBlock(s, a) ? 'disabled' : ''}>${c.icon(GIANT_ICON[a])}<span>${esc(x.title)}<small>${esc(x.sub)}</small></span></button>`; };
  const who = g.foes.map((m) => `<button class="link" data-a="pick" data-v="${m}">${flag(c, m)}${esc(c.name(m))}</button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(g.last ? 'giantLast' : 'giant', `film:${GIANT_FILM}`)}<b>${esc(t(g.last ? 'gi_last' : 'gi', { n: g.foes.length }))}</b><p>${esc(t(g.last ? 'gi_last_t' : g.round === 1 ? 'gi_t' : 'gi_t2', { date }))}</p><div class="plotters">${who}</div>${meter(c)}<div class="aims"><button data-a="film" data-v="${GIANT_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t(g.last ? 'epo_go_last' : 'epo_go_giant'))}</small></span></button>${(g.last ? LAST_ACTS : GIANT_ACTS).map(btn).join('')}</div><p class="hint">${esc(t(g.last ? 'gi_last_h' : 'gi_h', { k: g.round, m: GIANT_ROUNDS, date }))}</p></div>`;
}
export function giantSituation(c: WinCtx): { cls: string; text: string; c: number; k?: string }[] {
  const { s } = c, g = s.giant;
  if (g?.war && s.countries[s.player]?.alive) return [{ cls: 'bad', text: t('sit_gi_war', { date: c.fdate(g.next), v: Math.round(GIANT_KEEP * 100) + percent() }), c: giantHead(s) }];
  if (!g || !giantOn(s)) return [];
  return [{ cls: 'bad', text: t('sit_gi', { n: g.foes.length, c: c.name(giantHead(s)), v: Math.round(giantRatio(s) * 100) + percent(), m: Math.round(giantDare(s) * 100) + percent(), date: c.fdate(g.next) }), c: giantHead(s), ...(g.ask ? { k: 'giant' } : {}) }];
}
