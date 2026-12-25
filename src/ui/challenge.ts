// Herausforderungen: Auswahl im Startbildschirm und die besten Sterne auf diesem Gerät.

import { CHALLENGES, challengeDef, dayDef, dayId, isDay, type Challenge } from '../sim';
import { planHtml } from './art';
import { t } from './i18n';

const KEY = 'meridian.stars';
export function bestStars(): Record<string, number> {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export function keepStars(id: string, n: number): void {
  const best = bestStars();
  if (n <= (Number(best[id]) || 0)) return;
  const old = dayId(new Date(), 60); // Tagespartien nur zwei Monate aufheben, das genügt für die Serie
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries({ ...best, [id]: n }).filter(([k]) => !isDay(k) || k >= old)))); } catch { /* ohne Speicher kein Rekord */ }
}
export function starsHtml(n: number, icon: (n: string) => string): string {
  return `<span class="stars" role="img" aria-label="${t('chStars', { n })}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${icon('Star')}</i>`).join('')}</span>`;
}
/** Wofür es Sterne gibt, in einer Zeile. */
export function starRule(d: Challenge): string {
  return d.rate ? t('chr_' + d.id) : t('chTime', { a: d.stars[0], b: d.stars[1] }).replace(/(\d)\.(\d)/g, t('chDec'));
}
export const challengeName = (id: string | undefined): string => t(isDay(id) ? 'ch_day' : 'ch_' + id);
const dayGoal = (id: string): string => t('dg_' + dayDef(id).day, { n: dayDef(id).goal });
export function challengeText(id: string | undefined): string {
  if (isDay(id)) return `${dayGoal(id)}. ${t('dt_' + dayDef(id).twist)} ${t('dayRule', { n: dayDef(id).years })}`;
  return challengeDef(id) ? t('chd_' + id, { n: challengeDef(id)!.years }) : '';
}
/** So viele Tage in Folge gibt es Sterne; der heutige darf noch fehlen. */
export function dayStreak(now: Date, best = bestStars()): number {
  let n = 0;
  for (let back = best[dayId(now)] ? 0 : 1; best[dayId(now, back)]; back++) n++;
  return n;
}
/** Kurzfassung für das Hauptmenü. */
export const daySub = (country: (tag: string) => string): string => { const id = dayId(new Date()); return t('daySub', { c: country(dayDef(id).tag), g: dayGoal(id) }); };
function dayBox(c: PickCtx, best: Record<string, number>): string {
  const now = new Date(), id = dayId(now), d = dayDef(id), streak = dayStreak(now, best);
  const past = [6, 5, 4, 3, 2, 1].map((b) => { const x = dayId(now, b), y = dayDef(x), hint = `${c.date(x.slice(4))}, ${c.country(y.tag)}: ${dayGoal(x)}`; return `<button data-a="daily" data-v="${b}" title="${c.esc(hint)}" aria-label="${c.esc(hint)}">${c.flag(y.tag)}${starsHtml(Number(best[x]) || 0, c.icon)}</button>`; }).join('');
  return `<div class="daybox"><button class="opt" data-a="daily" data-v="0">${planHtml('dg_' + d.day)}<span class="tx"><b>${c.flag(d.tag)}${c.esc(t('dayDate', { d: c.date(id.slice(4)) }))}</b><small>${c.esc(c.country(d.tag))}<br>${c.esc(challengeText(id))}<br>${c.esc(starRule(d))}</small></span>${starsHtml(Number(best[id]) || 0, c.icon)}</button>
    <div class="days"><span><b>${c.icon('Flame')}${c.esc(streak ? t(streak === 1 ? 'dayStreak1' : 'dayStreak', { n: streak }) : t('dayNoStreak'))}</b><small>${c.esc(t('dayPast'))}</small></span>${past}</div></div>`;
}

export interface PickCtx { esc: (x: string) => string; icon: (n: string) => string; flag: (tag: string) => string; country: (tag: string) => string; date: (iso: string) => string }
export function challengeList(c: PickCtx): string {
  const best = bestStars(), sum = CHALLENGES.reduce((n, d) => n + (Number(best[d.id]) || 0), 0);
  const rows = CHALLENGES.map((d, i) => `<button class="opt" data-a="challenge" data-v="${i}">${planHtml('ch_' + d.id)}<span class="tx"><b>${c.flag(d.tag)}${c.esc(t('ch_' + d.id))}</b><small>${c.esc(c.country(d.tag))}<br>${c.esc(challengeText(d.id))}<br>${c.esc(starRule(d))}</small></span>${starsHtml(Number(best[d.id]) || 0, c.icon)}</button>`).join('');
  return `<div class="saves chal" role="dialog"><h2>${c.icon('Trophy')}${c.esc(t('chTitle'))}<span class="grow"></span><small>${c.esc(t('chSum', { n: sum, m: CHALLENGES.length * 3 }))}</small><button data-a="chalOff" aria-label="${c.esc(t('close'))}">${c.icon('X')}</button></h2><p class="hint">${c.esc(t('chHint'))}</p><div class="chlist">${dayBox(c, best)}${rows}</div></div>`;
}
