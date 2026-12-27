// Unter einem Lehnsherrn: Karte mit seiner neuesten Forderung und den beiden Wegen in die Freiheit.

import { LIEGE_FRIEND, LIEGE_FULL, LIEGE_MOVE, LIEGE_WAIT, OWN_STAB, RISE_STAB, fellowRebels, liegeActs, liegeBlock, liegeCost, type GameState, type LiegeAct } from '../sim';
import { topicHtml } from './art';
import { OVERLORD_FILM } from './overlord';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

export const LIEGE_ICON: Record<LiegeAct, string> = { bow: 'HeartHandshake', trick: 'Laugh', refuse: 'Swords', friend: 'HeartHandshake', own: 'Flag', rise: 'Swords', talk: 'Coins', wait: 'Hourglass' };
/** Zwei Balken: Vertrauen des Lehnsherrn und Mut im Volk. */
export function liegeBars(c: WinCtx): string {
  const l = c.s.liege!, bar = (k: 'trust' | 'nerve') => { const v = Math.round((100 * l[k]) / LIEGE_FULL); return `<div class="lhbar ${k}"><span>${c.esc(t('lh_' + k))}</span><i><b style="width:${v}%"></b></i><em>${v}</em></div>`; };
  return `<div class="lhbars">${bar('trust')}${bar('nerve')}</div>`;
}
/** Was eine Antwort bringt oder warum sie gerade nicht geht */
export function liegeSub(s: GameState, fmt: (v: number) => string, a: LiegeAct): string {
  const no = liegeBlock(s, a), v = fmt(liegeCost(s, a));
  if (no) return no === 'gold' ? t('pe_no_gold', { v }) : t('lh_weak');
  const m = a === 'bow' || a === 'trick' || a === 'refuse' ? LIEGE_MOVE[a] : null;
  if (m) return t(`lh_${a}_s`, { a: signed(m.trust), b: signed(m.nerve), v, x: signed(LIEGE_MOVE.caught.trust), st: signed(m.stab) });
  const f = fellowRebels(s, s.player).length;
  return a === 'rise' ? t('lh_rise_s', { st: signed(RISE_STAB) }) + (f ? ' ' + t(f === 1 ? 'lh_with1' : 'lh_with', { n: f }) : '') : t(`lh_${a}_s`, { v, r: signed(LIEGE_FRIEND), st: signed(OWN_STAB), w: LIEGE_WAIT });
}
export function liegeCard(c: WinCtx): string {
  const { s, esc, fmt } = c, l = s.liege!, id = l.card!, big = id === 'free' || id === 'rise', n = { c: c.name(l.lord), date: c.fdate(l.until!) };
  const btn = (a: LiegeAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'liege', act: a }))}" ${liegeBlock(s, a) ? 'disabled' : ''}>${c.icon(LIEGE_ICON[a])}<span>${esc(t(big ? 'lh_' + a : `lh_${id}_${a}`))}<small>${esc(liegeSub(s, fmt, a))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('liege_' + id, `film:${OVERLORD_FILM}`)}<b>${esc(t(id === 'rise' ? 'lh_rise_h' : big ? 'lh_free' : 'lh', n))}</b><p>${esc(t(big ? `lh_${id}_t` : 'lh_' + id, n))}</p><button class="link" data-a="pick" data-v="${l.lord}">${flag(c, l.lord)}${esc(c.name(l.lord))}</button>${big ? '' : liegeBars(c)}<div class="aims"><button data-a="film" data-v="${OVERLORD_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t(big ? 'ovl_go_big' : 'ovl_go'))}</small></span></button>${liegeActs(s).map(btn).join('')}</div><p class="hint">${esc(t(big ? `lh_h_${id}` : 'lh_h', n))}</p></div>`;
}
