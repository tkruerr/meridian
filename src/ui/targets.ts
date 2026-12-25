// Zielwahl im Fenster: Statt „Wähle auf der Karte ein Land“ stehen passende Länder gleich als Kacheln da.

import { relation } from '../sim';
import { capitalPic, flag, type WinCtx } from './windows';

export const TARGETS = 5;
/** Die ersten passenden Länder, Feinde (foe) mit der schlechtesten, Partner mit der besten Beziehung zuerst. */
export function fitting(c: WinCtx, foe: boolean, fits: (id: number) => boolean, from?: readonly number[]): number[] {
  const { s } = c, p = s.player, sign = foe ? 1 : -1, out: number[] = [];
  const list = (from ?? s.countries.map((k) => k.id)).filter((x) => x !== p && s.countries[x]?.alive).sort((a, b) => sign * (relation(s, p, a) - relation(s, p, b)) || a - b);
  for (const x of list) { if (out.length >= TARGETS) break; if (fits(x)) out.push(x); }
  return out;
}
export function targetRow(c: WinCtx, list: readonly number[]): string {
  if (!list.length) return '';
  const all = c.sel >= 0 && c.s.countries[c.sel]?.alive && c.sel !== c.s.player && !list.includes(c.sel) ? [...list.slice(0, TARGETS - 1), c.sel] : list;
  return `<div class="raise pick lands">${all.map((x) => `<button data-a="spyPick" data-v="${x}" aria-pressed="${x === c.sel}">${capitalPic(c.s, x)}${flag(c, x)}<b>${c.esc(c.name(x))}</b></button>`).join('')}</div>`;
}
