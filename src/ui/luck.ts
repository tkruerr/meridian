// Glückssterne: Karte mit drei Vorteilen zur Wahl und die Sternenreihe bei den Abenteuern.

import { LUCK_DAYS, LUCK_FX, LUCK_REL, LUCK_TRUST, luckGold, luckMen, luckNeed, luckNow, type GameState, type LuckId } from '../sim';
import { topicHtml } from './art';
import { LUCK_FILM } from './climb';
import { t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

export const LUCK_ICON: Record<LuckId, string> = { purse: 'Coins', men: 'Users', trust: 'Heart', peers: 'HeartHandshake', mind: 'FlaskConical', build: 'Factory', sword: 'Swords', wall: 'Shield' };
const row = (n: number, need: number): string => `<span class="luck" role="img" aria-label="${n} / ${need}">${'★'.repeat(n)}<i>${'☆'.repeat(Math.max(0, need - n))}</i></span>`;
export function luckGain(s: GameState, fmt: (v: number) => string, id: LuckId): string {
  const fx = LUCK_FX[id];
  return fx ? t('lk_year', { fx: fxText(fx), d: LUCK_DAYS }) : t(`lk_${id}_s`, { v: id === 'men' ? fmt(luckMen(s)) : fmt(luckGold(s)), r: signed(id === 'peers' ? LUCK_REL : LUCK_TRUST) });
}
export function luckCard(c: WinCtx): string {
  const { s, esc } = c, x = s.luck!;
  const btn = (id: LuckId) => `<button data-cmd="${esc(JSON.stringify({ t: 'luck', id }))}">${c.icon(LUCK_ICON[id])}<span>${esc(t('lk_' + id))}<small>${esc(luckGain(s, c.fmt, id))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('luck', `film:${LUCK_FILM}`)}<b>${esc(t('lk'))}</b>${row(x.n, luckNeed(s))}<p>${esc(t('lk_t'))}</p><div class="aims"><button data-a="film" data-v="${LUCK_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('clm_go_luck'))}</small></span></button>${x.pick!.map(btn).join('')}</div></div>`;
}
/** Stand der Reihe und was gerade wirkt */
export function luckHtml(c: WinCtx): string {
  const { s, esc } = c, n = s.luck?.n ?? 0, need = luckNeed(s), on = luckNow(s);
  return `<h3>${esc(t('lk'))} · ${n} / ${need}</h3>${row(n, need)}<p class="hint">${esc(t('lk_hint', { n: need }))}</p>${on.map((x) => `<p class="hint good">${esc(t('lk_on', { x: t('lk_' + x.id), fx: fxText(LUCK_FX[x.id]!), date: c.fdate(x.until) }))}</p>`).join('')}`;
}
