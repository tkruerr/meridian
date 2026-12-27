// Stärken der Truppengattungen als kleine Striche: Angriff, Abwehr, Tempo und Belagerung im Vergleich zur Infanterie.

import { UNITS, type UnitKind } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const SIDES = [['atk', 'Swords'], ['def', 'Shield'], ['speed', 'Footprints'], ['siege', 'Castle']] as const;
/** 1 schwach, 2 wie Infanterie, 3 stark, 4 sehr stark, 0 gar nicht. */
export const grade = (v: number): number => (v <= 0 ? 0 : v < 0.9 ? 1 : v < 1.1 ? 2 : v < 1.4 ? 3 : 4);
export function traitsHtml(c: WinCtx, u: UnitKind): string {
  return `<span class="traits">${SIDES.map(([k, icon]) => { const n = grade(UNITS[u][k]); return n ? `<span class="g${n}" role="img" aria-label="${c.esc(t('tr_' + k))} ${n}/4" title="${c.esc(t('tr_' + k))} ${n}/4">${c.icon(icon)}${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>` : ''; }).join('')}</span>`;
}
/** Was die Symbole heißen, einmal über der Liste. */
export const traitsKey = (c: WinCtx): string => `<p class="traitkey">${SIDES.map(([k, icon]) => `<span>${c.icon(icon)}${c.esc(t('tr_' + k))}</span>`).join('')}</p>`;
