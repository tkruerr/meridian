// Die Rangliste als Ziel: Karten für eine neue Bestmarke, für die Wette mit einem Rivalen und für eine verlorene Wette.

import { BET_DAYS, BET_STEPS, DEBT_DODGE_REL, DEBT_FUN, DEBT_SILLY, DEBT_SILLY_REL, LADDER_BRAINS, LADDER_FEAST, betStake, ladderActs, ladderBlock, ladderGold, ladderNext, rankOf, type GameState, type LadderAct } from '../sim';
import { topicHtml } from './art';
import { LADDER_FILM } from './climb';
import { percent, t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

export const LADDER_ICON: Record<LadderAct, string> = { feast: 'Heart', fund: 'Coins', brains: 'Eye', near: 'HeartHandshake', far: 'Trophy', no: 'Hourglass', pay: 'Coins', silly: 'Laugh', dodge: 'Flag' };
/** Überschrift und Wirkung einer Antwort */
export function ladderSay(s: GameState, fmt: (v: number) => string, name: (c: number) => string, a: LadderAct): { title: string; sub: string } {
  const l = s.ladder!, foe = l.bet?.foe ?? l.near ?? -1;
  const title = (a: LadderAct) => { const who = a === 'far' ? l.far! : l.near!; return a === 'near' || a === 'far' ? t('lad_bet', { c: name(who), r: rankOf(s, who) }) : t(a === 'silly' ? `lad_silly_${foe % DEBT_FUN}` : 'lad_' + a); };
  const sub = (a: LadderAct) => { const no = ladderBlock(s, a), v = fmt(ladderGold(s, a)); return no === 'gold' ? t('pe_no_gold', { v }) : no ? t('lad_idle') : t(a === 'near' || a === 'far' ? 'lad_bet_s' : `lad_${a}_s`, { v, w: fmt(betStake(s)), st: signed(a === 'silly' ? DEBT_SILLY : LADDER_FEAST), rel: signed(a === 'silly' ? DEBT_SILLY_REL : DEBT_DODGE_REL), p: `${Math.round(LADDER_BRAINS * 100)}${percent()}`, k: BET_STEPS }); };
  return { title: title(a), sub: sub(a) };
}
export function ladderCard(c: WinCtx): string {
  const { s, esc } = c, l = s.ladder!, k = l.card!, next = ladderNext(s), foe = l.bet?.foe ?? l.near ?? -1;
  const n = { n: l.best, m: next ?? 1, c: foe < 0 ? '' : c.name(foe), d: BET_DAYS, me: rankOf(s, s.player), r: foe < 0 ? 0 : rankOf(s, foe), date: c.fdate(l.until!) };
  const btn = (a: LadderAct) => { const { title, sub } = ladderSay(s, c.fmt, c.name, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'ladder', act: a }))}" ${ladderBlock(s, a) ? 'disabled' : ''}>${c.icon(LADDER_ICON[a])}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`; };
  const head = k === 'top' ? t(l.best === 1 ? 'lad_top1' : 'lad_top', n) : t('lad_' + k + '_h', n), hint = k === 'top' ? t(next === undefined ? 'lad_last' : 'lad_next', n) : t(`lad_${k}_hint`, n);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('ladder_' + k, `film:${LADDER_FILM}`)}<b>${esc(head)}</b><p>${esc(t(k === 'top' ? `lad_top_t${l.best % 4}` : k === 'ask' && n.r > n.me ? 'lad_ask_first' : `lad_${k}_t`, n))}</p>${foe < 0 ? '' : `<button class="link" data-a="pick" data-v="${foe}">${flag(c, foe)}${esc(c.name(foe))}</button>`}<div class="aims"><button data-a="film" data-v="${LADDER_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('clm_go_' + k))}</small></span></button>${ladderActs(s).map(btn).join('')}</div><p class="hint">${esc(hint)}</p></div>`;
}
/** Laufende Wette für die Lage. */
export function ladderLine(c: WinCtx): { cls: string; text: string; c?: number } | null {
  const b = c.s.ladder?.bet;
  if (!b) return null;
  const me = rankOf(c.s, c.s.player), r = rankOf(c.s, b.foe);
  return { cls: r && r < me ? '' : 'good', text: t('sit_ladder', { c: c.name(b.foe), date: c.fdate(b.until), a: me, b: r || '–' }), c: b.foe };
}
