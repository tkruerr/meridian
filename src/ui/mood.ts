// Stimmungsleiter im Staatsfenster: vier Gesichter zeigen, was die Stabilität bewirkt und wo das Land gerade steht.

import { percent, t } from './i18n';
import { signed, type WinCtx } from './windows';

/** Untergrenzen der vier Stufen, von oben nach unten. */
const STEPS = [60, 40, 15, 0];
/** Stufe zu einer Stabilität: 0 zufrieden, 1 mürrisch, 2 wütend, 3 kurz vor dem Generalstreik. */
export const moodStep = (v: number): number => STEPS.findIndex((x) => v >= x || !x);
const MOUTH = ['M8 14.2q4 4.6 8 0', 'M8.4 15.6h7.2', 'M8 17q4-4 8 0', 'M8.4 17.4q3.6-4.6 7.2 0z'];
const face = (i: number): string => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.6 9.6v.8M15.4 9.6v.8${i > 1 ? 'M6.8 7.2l3 1.4M17.2 7.2l-3 1.4' : ''}${MOUTH[i]}"/></svg>`;

export function moodHtml(c: WinCtx, now: number): string {
  const { esc } = c, at = moodStep(now), pay = Math.round((now - 60) / 4);
  const li = STEPS.map((from, i) => `<li class="m${i}${i === at ? ' on' : ''}"${i === at ? ' aria-current="true"' : ''}>${face(i)}<b>${esc(t('md_' + i))}</b><small>${esc(i ? i > 2 ? t('md_under', { v: STEPS[2] }) : t('md_span', { a: from, b: STEPS[i - 1] - 1 }) : t('md_from', { v: from }))}</small><span>${esc(t(`md_${i}_s`))}</span></li>`).join('');
  return `<ol class="mood">${li}</ol><p class="hint">${esc(pay ? t('md_now', { v: signed(pay) + percent() }) : t('md_even'))} ${esc(t('md_rule'))}</p>`;
}
