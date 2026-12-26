// Glückssterne: Karte mit drei Vorteilen zur Wahl und die Sternenreihe bei den Abenteuern.

import { LUCK_DAYS, LUCK_FX, LUCK_REL, LUCK_TRUST, luckGold, luckMen, luckNeed, luckNow, type LuckId } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ICON: Record<LuckId, string> = { purse: 'Coins', men: 'Users', trust: 'Heart', peers: 'HeartHandshake', mind: 'FlaskConical', build: 'Factory', sword: 'Swords', wall: 'Shield' };
const row = (n: number, need: number): string => `<span class="luck" role="img" aria-label="${n} / ${need}">${'★'.repeat(n)}<i>${'☆'.repeat(Math.max(0, need - n))}</i></span>`;
function gain(c: WinCtx, id: LuckId): string {
  const fx = LUCK_FX[id];
  return fx ? t('lk_year', { fx: fxText(fx), d: LUCK_DAYS }) : t(`lk_${id}_s`, { v: id === 'men' ? c.fmt(luckMen(c.s)) : c.fmt(luckGold(c.s)), r: signed(id === 'peers' ? LUCK_REL : LUCK_TRUST) });
}
export function luckCard(c: WinCtx): string {
  const { s, esc } = c, x = s.luck!;
  const btn = (id: LuckId) => `<button data-cmd="${esc(JSON.stringify({ t: 'luck', id }))}">${c.icon(ICON[id])}<span>${esc(t('lk_' + id))}<small>${esc(gain(c, id))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('luck')}<b>${esc(t('lk'))}</b>${row(x.n, luckNeed(s))}<p>${esc(t('lk_t'))}</p><div class="aims">${x.pick!.map(btn).join('')}</div></div>`;
}
/** Stand der Reihe und was gerade wirkt */
export function luckHtml(c: WinCtx): string {
  const { s, esc } = c, n = s.luck?.n ?? 0, need = luckNeed(s), on = luckNow(s);
  return `<h3>${esc(t('lk'))} · ${n} / ${need}</h3>${row(n, need)}<p class="hint">${esc(t('lk_hint', { n: need }))}</p>${on.map((x) => `<p class="hint good">${esc(t('lk_on', { x: t('lk_' + x.id), fx: fxText(LUCK_FX[x.id]!), date: c.fdate(x.until) }))}</p>`).join('')}`;
}
