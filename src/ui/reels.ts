// Große Augenblicke: Die gesehenen kurzen Filme lassen sich im Fenster „Staat“ noch einmal ansehen. Gemerkt wird nur das
// Ereignis; der Film entsteht beim Ansehen neu, mit dem Datum von damals.

import type { GameEvent, GameState } from '../sim';
import type { Film } from './cinema';
import { shortFilm, type Studio } from './films';
import { t } from './i18n';
import type { WinCtx } from './windows';

export const REELS_MAX = 20;
const LIVE = ['saga', 'victory']; // hängen am laufenden Spielstand und lassen sich nicht neu erzählen
/** Merkt sich einen Film und seine erste Überschrift, sobald sie zu sehen ist. */
export function keepReel(s: GameState, e: GameEvent, f: Film): Film {
  if (LIVE.includes(e.type)) return f;
  const one: NonNullable<GameState['reels']>[number] = { day: s.day, e };
  s.reels = [...(s.reels ?? []), one].slice(-REELS_MAX);
  return { ...f, next: () => { const b = f.next(); if (b?.title) one.title ??= b.title; return b; } };
}
/** Fabriken und Lieferungen gibt es oft: Gleiches soll nicht zweimal kurz hintereinander laufen. */
export const stale = (s: GameState, e: GameEvent): boolean => (s.reels ?? []).some(({ e: x }) => (e.type === 'cityBuilt' && x.type === 'cityBuilt' && x.b === e.b) || (e.type === 'trade' && x.type === 'trade' && x.r === e.r) || (e.type === 'promoted' && x.type === 'promoted'));
/** Film von damals, null: Er lässt sich nicht mehr erzählen. */
export function rerun(o: Studio, i: number, fdate: (day?: number) => string): Film | null {
  const x = o.s().reels?.[i];
  return x ? shortFilm({ ...o, again: true, date: () => fdate(x.day) }, x.e) : null;
}
/** Überschrift für übersprungene Filme: einmal still durchgehen. */
function titleOf(o: Studio, x: NonNullable<GameState['reels']>[number]): string {
  if (x.title) return x.title;
  const f = shortFilm({ ...o, again: true }, x.e);
  for (let b = f?.next(); b; b = f!.next()) if (b.title) return (x.title = b.title);
  return t('rl_some');
}
export function reelsHtml(c: WinCtx): string {
  const { esc, s } = c, list = s.reels ?? [], o = { s: () => s, name: c.name, fmt: c.fmt, date: () => c.fdate(), warScene: () => 'land' } as unknown as Studio;
  if (!list.length) return `<h3>${esc(t('rl_t'))}</h3><p class="hint">${esc(t('rl_0'))}</p>`;
  return `<h3>${esc(t('rl_t'))}</h3><div class="reels">${list.map((x, i) => `<button data-a="rerun" data-v="${i}">${c.icon('Play')}<span>${esc(titleOf(o, x))}<small>${esc(c.fdate(x.day))}</small></span></button>`).reverse().join('')}</div>`;
}
