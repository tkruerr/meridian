// Vorgaben für die Minister: wie viel Gold sie liegen lassen und was der Wirtschaftsminister in den Städten zuerst baut.

import { deputyOn, DEPUTY_KEEP, type DeputyLean } from '../sim';
import { t } from './i18n';
import { cmdBtn, type WinCtx } from './windows';

export function guideHtml(c: WinCtx): string {
  const { s, esc } = c;
  const keep = s.deputy?.keep ?? 0, lean = s.deputy?.lean ?? 'even', inc = Math.max(0.05, s.stats[s.player].income);
  return !s.deputy?.on.length ? '' : `<div class="row budget"><span class="lbl">${esc(t('dp_keep'))}</span>${DEPUTY_KEEP.map((d, i) => cmdBtn(c, `${esc(t('dp_keep_' + i))} <small>${esc(t('dp_keep_s', { v: c.fmt(d * inc) }))}</small>`, { t: 'guide', keep: i, lean }, '', '', '', i === keep)).join('')}</div>`
    + (deputyOn(s, 'eco') ? `<div class="row budget"><span class="lbl">${esc(t('dp_lean'))}</span>${(['even', 'gold', 'mind'] as DeputyLean[]).map((x) => cmdBtn(c, `${esc(t('dp_lean_' + x))} <small>${esc(t('dp_lean_s_' + x))}</small>`, { t: 'guide', keep, lean: x }, '', '', '', x === lean)).join('')}</div>` : '');
}
