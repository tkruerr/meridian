// Ottos Trickkiste: die Hand mit Trickkarten im Seitenfenster, solange Krieg ist.

import { trickBlock, trickNow, tricksOpen, trickWait, TRICK_ALARM, TRICK_CAKE, TRICK_DOVES, TRICK_FX, TRICK_HAND, TRICK_MOLES, TRICK_SOUP, TRICK_STUN, TRICK_WINS, type TrickId } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { percent, t } from './i18n';
import { fxText, type WinCtx } from './windows';

const VALUE: Partial<Record<TrickId, number>> = { soup: TRICK_SOUP, alarm: TRICK_ALARM, cake: TRICK_CAKE };
export function trickText(id: TrickId): string {
  const f = TRICK_FX[id];
  return f ? t('trk_time', { d: f.days, fx: fxText(f.fx) }) : t(`trk_${id}_s`, { v: `${Math.round((VALUE[id] ?? 0) * 100)}${percent()}`, d: id === 'moles' ? TRICK_MOLES : TRICK_STUN, n: TRICK_DOVES });
}
export function tricksHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (!tricksOpen(s)) return '';
  const x = s.tricks!, wait = trickWait(s), on = trickNow(s);
  const card = (id: TrickId): string => {
    const b = trickBlock(s, id);
    return `<button class="trick" data-cmd="${esc(JSON.stringify({ t: 'trick', id }))}" ${b ? 'disabled' : ''}>${topicHtml('trk_' + id)}<b>${esc(t('trk_' + id))}</b><small>${esc(b === 'foe' || b === 'siege' ? t('trk_no_' + b) : trickText(id))}</small></button>`;
  };
  return `<div class="tricks"><div class="whois">${castHtml('otto')}<b>${esc(t('trk_h'))}</b><i>${x.hand.length}/${TRICK_HAND}</i></div>${x.hand.length ? `<div class="hand">${x.hand.map(card).join('')}</div>` : `<p class="hint">${esc(t('trk_empty'))}</p>`}${on.map((y) => `<p class="hint good">${esc(t('trk_on', { x: t('trk_' + y.id), date: c.fdate(y.until) }))}</p>`).join('')}<p class="hint">${esc(wait ? t(wait === 1 ? 'trk_wait1' : 'trk_wait', { d: wait }) : t('trk_hint', { n: TRICK_WINS }))}</p></div>`;
}
