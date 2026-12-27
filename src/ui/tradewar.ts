// Handelskrieg: Abschnitt im Handelsfenster (Ziel wählen oder Stand ansehen), Karte bei Rückschlägen, Zeile in der Lage.

import { PINCH_ACTS, PINCH_BACK, PINCH_BACK_REL, PINCH_BACK_STAB, PINCH_DAYS, PINCH_SHORT, PINCH_YIELD_REL, PINCH_YIELD_STAB, pinchBlock, pinchCost, type PinchAct, propCost, answerBlock, buyLeakCost, joinCost, leakYields, SQ_AIMS, SQ_BITE, SQ_DAYS, SQ_FAIL_STAB, SQ_REL, SQ_STOP_STAB, SQ_TERM, SQ_THREAT, squeezeAnswers, squeezeBite, squeezeBlock, squeezeDays, squeezeFriend, type Command, type SqueezeAim, type SqueezeAnswer } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { fitting, targetRow } from './targets';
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
    return `<section class="cold waraim">${topicHtml('tariff', 'squeeze:hit', q.foe)}<h3>${esc(t('sq_on', { c: c.name(q.foe) }))} <b>${v}${percent()}</b></h3><div class="heat squeeze" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('sq_p'))}"><i style="left:${v}%"></i></div><div class="heatends"><span>${esc(t('sq_p'))}</span><span>${esc(t('sq_end'))}</span></div>
      <p class="hint">${esc(t('sq_aim', { aim: t('sq_' + q.aim, { m: months(SQ_TERM) }) }))} ${esc(t('sq_bite', { c: c.name(q.foe), a: pct(q.grip), b: pct(q.cost) }))} <span class="${late ? 'bad' : ''}">${esc(t(late ? 'sq_late' : 'sq_left', { m: months(left), date: c.fdate(q.since + SQ_DAYS) }))}</span></p>${partners ? `<p>${partners}</p>` : ''}
      <div class="aims">${act(c, { t: 'squeezeAct', act: 'join' }, 'Handshake', by < 0 ? t('sq_join0') : t('sq_join', { c: c.name(by) }), by < 0 ? t('sq_join0_s') : t(poor ? 'sq_poor' : 'sq_join_s', { v: c.fmt(joinCost(s)) }), by < 0 || poor)}${act(c, { t: 'squeezeAct', act: 'stop' }, 'X', t('sq_stop'), t('sq_stop_s', { st: signed(SQ_STOP_STAB) }))}</div></section>`;
  }
  const foe = c.sel;
  // Wer kaum etwas verdient, gibt auch nichts her: Nachbarn und die größten Volkswirtschaften
  const worth = [...new Set([...s.stats[p].neighbors, ...s.countries.filter((k) => k.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income || a.id - b.id).slice(0, 25).map((k) => k.id)])];
  const weak = targetRow(c, fitting(c, true, (x) => squeezeBlock(s, x) === '', worth));
  if (foe < 0 || foe === p || !s.countries[foe]?.alive) return weak && `<h3>${esc(t('sq'))}</h3><p class="hint">${esc(t('sq_whom'))}</p>${weak}`;
  const why = squeezeBlock(s, foe), n = { c: c.name(foe) };
  if (why) return why === 'none' ? '' : `<h3>${esc(t('sq_vs', n))}</h3><p class="hint">${esc(t('sq_no_' + why, { ...n, date: c.fdate(s.squeezeNext ?? 0) }))}</p>`;
  const b = squeezeBite(s, foe);
  const aims = SQ_AIMS.map((aim) => {
    const no = squeezeBlock(s, foe, aim), d = squeezeDays(s, foe, aim);
    return act(c, { t: 'squeeze', target: foe, aim }, AIM_ICON[aim], t('sq_' + aim, { m: months(SQ_TERM) }), no ? t('sq_no_' + no, n) : t(d > SQ_DAYS ? 'sq_hard' : 'sq_est', { m: months(d) }), !!no);
  }).join('');
  return `${weak}<section class="cold waraim">${topicHtml('tariff')}<h3>${esc(t('sq_vs', n))}</h3><p class="hint">${esc(t('sq_t', { ...n, a: pct(b.grip), b: pct(b.cost), r: signed(SQ_REL), m: months(SQ_DAYS), st: signed(SQ_FAIL_STAB) }))}</p><div class="aims">${aims}</div></section>`;
}
export function squeezeSituation(c: WinCtx): { cls: string; text: string; w: 'trade'; pg: 'power' }[] {
  const q = c.s.squeeze, x = c.s.pinch;
  if (x) return [{ cls: 'bad', text: t('sit_pi', { c: c.name(x.by), n: pct(x.loss), date: c.fdate(x.until) }), w: 'trade', pg: 'power' }];
  return q ? [{ cls: q.p >= 60 ? 'good' : '', text: t('sit_sq', { c: c.name(q.foe), n: Math.round(q.p) }), w: 'trade', pg: 'power' }] : [];
}
const ANS_ICON: Record<SqueezeAnswer, string> = { bear: 'Shield', aid: 'Coins', let: 'X', buy: 'Coins', warn: 'Swords' };
export function squeezeCard(c: WinCtx): string {
  const { s, esc } = c, q = s.squeeze!, kind = q.ask!.kind, n = { c: c.name(q.foe), h: q.leak !== undefined && q.leak >= 0 ? c.name(q.leak) : '', x: pct(SQ_BITE), th: signed(SQ_THREAT) };
  const btns = squeezeAnswers(s).map((a) => act(c, { t: 'squeezeAnswer', id: a }, ANS_ICON[a], t('sqa_' + a, n), t(`sqa_${a}_s`, { ...n, v: c.fmt(a === 'buy' ? buyLeakCost(s) : propCost(s)) }) + (a === 'warn' ? ' ' + t(leakYields(s) ? 'sqa_yes' : 'sqa_no', n) : ''), answerBlock(s, a))).join('');
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(kind === 'hit' ? 'stamp' : 'smuggle', 'squeeze:' + kind, q.foe)}<b>${esc(t('sqk_' + kind, n))}</b><p>${esc(t(`sqk_${kind}_t`, n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.squeeze}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_squeeze'))}</small></span></button>${btns}</div><small class="hint">${esc(t('until', { date: c.fdate(q.ask!.until) }))}</small></div>`;
}

const PI_ICON: Record<PinchAct, string> = { yield: 'Handshake', route: 'ArrowLeftRight', back: 'Swords', wait: 'Shield' };
/** Ein anderes Land sperrt uns seinen Markt. */
export function pinchCard(c: WinCtx): string {
  const { s, esc } = c, q = s.pinch!, who = c.name(q.by);
  const n = { c: who, n: pct(q.loss), m: months(PINCH_DAYS), k: months(PINCH_SHORT), x: pct(PINCH_BACK), yr: signed(PINCH_YIELD_REL), ys: signed(PINCH_YIELD_STAB), br: signed(PINCH_BACK_REL), bs: signed(PINCH_BACK_STAB) };
  const btns = PINCH_ACTS.map((a) => { const no = pinchBlock(s, a), v = c.fmt(pinchCost(s, a)); return act(c, { t: 'pinch', act: a }, PI_ICON[a], t('pi_' + a, n), t(no ? 'sq_poor' : `pi_${a}_s`, { ...n, v }), no); }).join('');
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('blockade', 'pinch:ask', q.by)}<b>${esc(t('pi', n))}</b><p>${esc(t('pi_t', n))}</p><button class="link" data-a="pick" data-v="${q.by}">${flag(c, q.by)}${esc(who)}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.pinch}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_pinch'))}</small></span></button>${btns}</div></div>`;
}
