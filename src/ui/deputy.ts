// Aufgaben abgeben: Schalter für fünf Bereiche und das Protokoll der letzten Entscheidungen im Fenster „Staat“.

import { AREAS, deputyOn, DEPUTY_KEEP, type DeputyArea } from '../sim';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import type { WinCtx } from './windows';

const ICON: Record<DeputyArea, string> = { eco: 'Coins', science: 'FlaskConical', home: 'Landmark', army: 'Swords', abroad: 'Handshake' };
const LOOK: Record<DeputyArea, string> = { eco: 'trade', science: 'science', home: 'people', army: 'attack', abroad: 'trade' };
const SHOWN = 8; // so viele Entscheidungen stehen offen da, ältere sind aufklappbar
export const deputyText = (x: { topic: string; act: string; what?: string; c?: number }, name: (c: number) => string): string => {
  const c = x.c === undefined ? '' : name(x.c);
  return t(`dp_${x.topic}_${x.act}`, { what: x.what ? t(x.what, { c }) : '', c });
};
export function deputyHtml(c: WinCtx, guide: string): string {
  const { s, esc } = c, log = s.deputy?.log ?? [];
  const btns = AREAS.map((a) => { const on = deputyOn(s, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'deputy', area: a, on: !on }))}" aria-pressed="${on}">${portraitHtml(`amt${a}${s.countries[s.player].tag}`, LOOK[a], a === 'army' ? 3 : 0)}<span><b>${esc(t('dp_a_' + a))}</b><small>${esc(t(on ? 'dp_on' : 'dp_s_' + a))}</small></span><i class="switch"></i></button>`; }).join('');
  const rows = log.map((x) => `<li>${c.icon(ICON[x.area])}<span class="grow">${esc(deputyText(x, c.name))}</span><small class="hint">${esc(c.fdate(x.day))}</small></li>`);
  const list = (l: string[]): string => `<ul class="rows desklog">${l.join('')}</ul>`, older = rows.slice(SHOWN);
  return `<h3>${esc(t('dp_head'))}</h3><div class="desks">${btns}</div>${guide}${rows.length ? list(rows.slice(0, SHOWN)) : ''}${older.length ? `<details><summary>${esc(t('dp_older', { n: older.length }))}</summary>${list(older)}</details>` : ''}<p class="hint">${esc(t('dp_hint', { n: DEPUTY_KEEP[s.deputy?.keep ?? 0] }))}</p>`;
}
