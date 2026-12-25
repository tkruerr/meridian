// Handelskrieg: Abschnitt im Handelsfenster (Ziel wählen oder Stand ansehen), Karte bei Rückschlägen, Zeile in der Lage.

import { propCost, answerBlock, buyLeakCost, joinCost, leakYields, SQ_AIMS, SQ_BITE, SQ_DAYS, SQ_FAIL_STAB, SQ_REL, SQ_STOP_STAB, SQ_TERM, SQ_THREAT, squeezeAnswers, squeezeBite, squeezeBlock, squeezeDays, squeezeFriend, type Command, type SqueezeAim, type SqueezeAnswer } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const AIM_ICON: Record<SqueezeAim, string> = { repar: 'Coins', allies: 'HeartHandshake', disarm: 'Shield' };
const pct = (v: number): string => String(Math.round(v * 100));
const months = (d: number): number => Math.max(1, Math.round(d / 30));
function act(c: WinCtx, cmd: Command, icon: string, title: string, sub: string, off = false): string {
  return `<button data-cmd="${c.esc(JSON.stringify(cmd))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(title)}<small>${c.esc(sub)}</small></span></button>`;
}
export function squeezeHtml(c: WinCtx): string {
  const { s, esc } = c, q = s.squeeze, p = s.player;
  if (!s.cities) return '';
  if (q) {
    const by = squeezeFriend(s), poor = s.countries[p].treasury < joinCost(s), v = Math.round(q.p), left = squeezeDays(s, q.foe, q.aim), late = left > q.since + SQ_DAYS - s.day;
    const partners = q.helpers.map((h) => `<span class="fx good">${flag(c, h)}${esc(c.name(h))}</span>`).join(' ') + (q.leak !== undefined && q.leak >= 0 ? ` <span class="fx bad">${flag(c, q.leak)}${esc(t('sq_leaks', { c: c.name(q.leak) }))}</span>` : '');
    return `<section class="cold waraim">${topicHtml('sd_market')}<h3>${esc(t('sq_on', { c: c.name(q.foe) }))} <b>${v} %</b></h3><div class="heat squeeze" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('sq_p'))}"><i style="left:${v}%"></i></div><div class="heatends"><span>${esc(t('sq_p'))}</span><span>${esc(t('sq_end'))}</span></div>
      <p class="hint">${esc(t('sq_aim', { aim: t('sq_' + q.aim, { m: months(SQ_TERM) }) }))} ${esc(t('sq_bite', { c: c.name(q.foe), a: pct(q.grip), b: pct(q.cost) }))} <span class="${late ? 'bad' : ''}">${esc(t(late ? 'sq_late' : 'sq_left', { m: months(left), date: c.fdate(q.since + SQ_DAYS) }))}</span></p>${partners ? `<p>${partners}</p>` : ''}
      <div class="aims">${act(c, { t: 'squeezeAct', act: 'join' }, 'Handshake', by < 0 ? t('sq_join0') : t('sq_join', { c: c.name(by) }), by < 0 ? t('sq_join0_s') : t(poor ? 'sq_poor' : 'sq_join_s', { v: c.fmt(joinCost(s)) }), by < 0 || poor)}${act(c, { t: 'squeezeAct', act: 'stop' }, 'X', t('sq_stop'), t('sq_stop_s', { st: signed(SQ_STOP_STAB) }))}</div></section>`;
  }
  const foe = c.sel;
  if (foe < 0 || foe === p || !s.countries[foe]?.alive) return '';
  const why = squeezeBlock(s, foe), n = { c: c.name(foe) };
  if (why) return why === 'none' ? '' : `<h3>${esc(t('sq_vs', n))}</h3><p class="hint">${esc(t('sq_no_' + why, { ...n, date: c.fdate(s.squeezeNext ?? 0) }))}</p>`;
  const b = squeezeBite(s, foe);
  const aims = SQ_AIMS.map((aim) => {
    const no = squeezeBlock(s, foe, aim), d = squeezeDays(s, foe, aim);
    return act(c, { t: 'squeeze', target: foe, aim }, AIM_ICON[aim], t('sq_' + aim, { m: months(SQ_TERM) }), no ? t('sq_no_' + no, n) : t(d > SQ_DAYS ? 'sq_hard' : 'sq_est', { m: months(d) }), !!no);
  }).join('');
  return `<section class="cold waraim">${topicHtml('sd_market')}<h3>${esc(t('sq_vs', n))}</h3><p class="hint">${esc(t('sq_t', { ...n, a: pct(b.grip), b: pct(b.cost), r: signed(SQ_REL), m: months(SQ_DAYS), st: signed(SQ_FAIL_STAB) }))}</p><div class="aims">${aims}</div></section>`;
}
export function squeezeSituation(c: WinCtx): { cls: string; text: string; w: 'trade' }[] {
  const q = c.s.squeeze;
  return q ? [{ cls: q.p >= 60 ? 'good' : '', text: t('sit_sq', { c: c.name(q.foe), n: Math.round(q.p) }), w: 'trade' }] : [];
}
const ANS_ICON: Record<SqueezeAnswer, string> = { bear: 'Shield', aid: 'Coins', let: 'X', buy: 'Coins', warn: 'Swords' };
export function squeezeCard(c: WinCtx): string {
  const { s, esc } = c, q = s.squeeze!, kind = q.ask!.kind, n = { c: c.name(q.foe), h: q.leak !== undefined && q.leak >= 0 ? c.name(q.leak) : '', x: pct(SQ_BITE), th: signed(SQ_THREAT) };
  const btns = squeezeAnswers(s).map((a) => act(c, { t: 'squeezeAnswer', id: a }, ANS_ICON[a], t('sqa_' + a, n), t(`sqa_${a}_s`, { ...n, v: c.fmt(a === 'buy' ? buyLeakCost(s) : propCost(s)) }) + (a === 'warn' ? ' ' + t(leakYields(s) ? 'sqa_yes' : 'sqa_no', n) : ''), answerBlock(s, a))).join('');
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('sd_market')}<b>${esc(t('sqk_' + kind, n))}</b><p>${esc(t(`sqk_${kind}_t`, n))}</p><div class="aims">${btns}</div><small class="hint">${esc(t('until', { date: c.fdate(q.ask!.until) }))}</small></div>`;
}
