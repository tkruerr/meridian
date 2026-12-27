// Nachricht aus dem laufenden Auftrag, Schicksal nach einer Festnahme und die Zeile im Fenster „Geheimdienst“.

import { AGENT_MAX, AGENT_XP, FREE_LOSE, FREE_WIN, TURN_ODDS, caughtOpen, freeChance, ransomCost, safeGain, safeOpen, spyChance, type GameState, type SpyTurn } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { SAFE_FILM } from './safe';
import { portraitHtml } from './portrait';
import { flag, signed, type WinCtx } from './windows';

export const TURN_ICON: Record<SpyTurn, string> = { safe: 'Shield', stay: 'Target', deep: 'Eye' };
export const turnChance = (s: GameState, x: SpyTurn): number => Math.round(Math.max(0, Math.min(1, spyChance(s, s.player, s.countries[s.player].spy!.target) + safeGain(s) + TURN_ODDS[x])) * 100);
const face = (c: WinCtx) => portraitHtml(c.s.agent!.name, 'science', 1);
const btn = (c: WinCtx, cmd: object, ic: string, label: string, sub: string, off = false) => `<button data-cmd="${c.esc(JSON.stringify(cmd))}" ${off ? 'disabled' : ''}>${c.icon(ic)}<span>${c.esc(label)}<small>${c.esc(sub)}</small></span></button>`;
const head = (c: WinCtx, title: string, by: number) => `<div class="genline">${face(c)}<span><b>${flag(c, by)}${c.esc(title)}</b><small>${c.esc(c.s.agent!.name)}</small></span></div>`;
export function agentCard(c: WinCtx): string {
  const { s, esc } = c, a = s.agent!, m = s.countries[s.player].spy!;
  const row = (x: SpyTurn) => btn(c, { t: 'spyTurn', turn: x }, TURN_ICON[x], t('ag_' + x), t('agd_' + x, { v: turnChance(s, x) }));
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('agent', `film:${SAFE_FILM}`)}${head(c, t('ag_title', { c: c.name(m.target) }), m.target)}<p>${esc(t('ag_' + m.op, { name: a.name }))}</p><div class="aims">${safeOpen(s) ? `<button data-a="film" data-v="${SAFE_FILM}">${c.icon('Lock')}<span>${esc(t('sf_go'))}<small>${esc(t('sf_card_s'))}</small></span></button>` : ''}${row('safe')}${row('stay')}${row('deep')}</div><small class="hint">${esc(t('ag_plan'))}</small></div>`;
}
export function caughtCard(c: WinCtx): string {
  const { s, esc } = c, a = s.agent!, { by, until } = a.caught!, n = { name: a.name, c: c.name(by) }, cost = ransomCost(s), poor = s.countries[s.player].treasury < cost;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('agent', 'caught:ask', by)}${head(c, t('ag_caught', n), by)}<p>${esc(t('ag_caughtText', n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.caught}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_caught'))}</small></span></button>${btn(c, { t: 'caught', act: 'ransom' }, 'Coins', t('ag_ransom'), poor ? t('bb_gold') : t('agd_ransom', { ...n, v: c.fmt(cost) }), poor)}${btn(c, { t: 'caught', act: 'free' }, 'Swords', t('ag_free'), t('agd_free', { ...n, v: Math.round(freeChance(s) * 100), a: signed(FREE_WIN), b: signed(FREE_LOSE) }))}${btn(c, { t: 'caught', act: 'deny' }, 'X', t('ag_deny'), t('agd_deny', n))}</div><small class="hint">${esc(t('ag_wait', { date: c.fdate(until) }))}</small></div>`;
}
export function agentHtml(c: WinCtx): string {
  const { s, esc } = c, a = s.agent;
  if (!a) return '';
  const sub = caughtOpen(s) ? t('ag_sit', { c: c.name(a.caught!.by) }) : t('ag_xp', { n: a.xp, v: Math.round(AGENT_XP * Math.min(AGENT_MAX, a.xp) * 100) });
  return `<div class="genline">${face(c)}<span><b>${esc(a.name)}</b><small>${esc(t('ag_line'))}</small><small>${esc(sub)}</small></span></div>`;
}
