// Herausforderungen: Auswahl im Startbildschirm und die besten Sterne auf diesem Gerät.

import { CHALLENGES, challengeDef, type Challenge } from '../sim';
import { planHtml } from './art';
import { t } from './i18n';

const KEY = 'meridian.stars';
export function bestStars(): Record<string, number> {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export function keepStars(id: string, n: number): void {
  const best = bestStars();
  if (n <= (Number(best[id]) || 0)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...best, [id]: n })); } catch { /* ohne Speicher kein Rekord */ }
}
export function starsHtml(n: number, icon: (n: string) => string): string {
  return `<span class="stars" role="img" aria-label="${t('chStars', { n })}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${icon('Star')}</i>`).join('')}</span>`;
}
/** Wofür es Sterne gibt, in einer Zeile. */
export function starRule(d: Challenge): string {
  return d.rate ? t('chr_' + d.id) : t('chTime', { a: d.stars[0], b: d.stars[1] }).replace(/(\d)\.(\d)/g, t('chDec'));
}
export const challengeText = (id: string | undefined): string => (challengeDef(id) ? t('chd_' + id, { n: challengeDef(id)!.years }) : '');

export interface PickCtx { esc: (x: string) => string; icon: (n: string) => string; flag: (tag: string) => string; country: (tag: string) => string }
export function challengeList(c: PickCtx): string {
  const best = bestStars(), sum = CHALLENGES.reduce((n, d) => n + (Number(best[d.id]) || 0), 0);
  const rows = CHALLENGES.map((d, i) => `<button class="opt" data-a="challenge" data-v="${i}">${planHtml('ch_' + d.id)}<span class="tx"><b>${c.flag(d.tag)}${c.esc(t('ch_' + d.id))}</b><small>${c.esc(c.country(d.tag))}<br>${c.esc(challengeText(d.id))}<br>${c.esc(starRule(d))}</small></span>${starsHtml(Number(best[d.id]) || 0, c.icon)}</button>`).join('');
  return `<div class="saves chal" role="dialog"><h2>${c.icon('Trophy')}${c.esc(t('chTitle'))}<span class="grow"></span><small>${c.esc(t('chSum', { n: sum, m: CHALLENGES.length * 3 }))}</small><button data-a="chalOff" aria-label="${c.esc(t('close'))}">${c.icon('X')}</button></h2><p class="hint">${c.esc(t('chHint'))}</p><div class="chlist">${rows}</div></div>`;
}
