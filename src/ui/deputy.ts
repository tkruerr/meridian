// Aufgaben abgeben: Schalter für vier Bereiche und das Protokoll der letzten Entscheidungen im Fenster „Staat“.

import { AREAS, deputyOn, DEPUTY_RESERVE, type DeputyArea } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON: Record<DeputyArea, string> = { eco: 'Coins', science: 'FlaskConical', home: 'Landmark', army: 'Swords' };
export const deputyText = (x: { topic: string; act: string; what?: string }): string => t(`dp_${x.topic}_${x.act}`, { what: x.what ? t(x.what) : '' });
export function deputyHtml(c: WinCtx): string {
  const { s, esc } = c, log = s.deputy?.log ?? [];
  const btns = AREAS.map((a) => { const on = deputyOn(s, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'deputy', area: a, on: !on }))}" aria-pressed="${on}">${c.icon(ICON[a])}<span>${esc(t('dp_a_' + a))}<small>${esc(t(on ? 'dp_on' : 'dp_s_' + a))}</small></span></button>`; }).join('');
  const rows = log.map((x) => `<li>${c.icon(ICON[x.area])}<span class="grow">${esc(deputyText(x))}</span><small class="hint">${esc(c.fdate(x.day))}</small></li>`).join('');
  return `<h3>${esc(t('dp_head'))}</h3><div class="talks deputy"><div class="aims two">${btns}</div></div>${rows ? `<ul class="rows">${rows}</ul>` : ''}<p class="hint">${esc(t('dp_hint', { n: DEPUTY_RESERVE }))}</p>`;
}
