// Aufgaben abgeben: Schalter für fünf Bereiche und das Protokoll der letzten Entscheidungen im Fenster „Staat“.

import { AREAS, deputyOn, DEPUTY_KEEP, type DeputyArea, type DeputyLean } from '../sim';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { cmdBtn, type WinCtx } from './windows';

const ICON: Record<DeputyArea, string> = { eco: 'Coins', science: 'FlaskConical', home: 'Landmark', army: 'Swords', abroad: 'Handshake' };
const LOOK: Record<DeputyArea, string> = { eco: 'trade', science: 'science', home: 'people', army: 'attack', abroad: 'trade' };
export const deputyText = (x: { topic: string; act: string; what?: string; c?: number }, name: (c: number) => string): string => {
  const c = x.c === undefined ? '' : name(x.c);
  return t(`dp_${x.topic}_${x.act}`, { what: x.what ? t(x.what, { c }) : '', c });
};
export function deputyHtml(c: WinCtx): string {
  const { s, esc } = c, log = s.deputy?.log ?? [];
  const btns = AREAS.map((a) => { const on = deputyOn(s, a); return `<button data-cmd="${esc(JSON.stringify({ t: 'deputy', area: a, on: !on }))}" aria-pressed="${on}">${portraitHtml(`amt${a}${s.countries[s.player].tag}`, LOOK[a], a === 'army' ? 3 : 0)}<span><b>${esc(t('dp_a_' + a))}</b><small>${esc(t(on ? 'dp_on' : 'dp_s_' + a))}</small></span><i class="switch"></i></button>`; }).join('');
  const rows = log.map((x) => `<li>${c.icon(ICON[x.area])}<span class="grow">${esc(deputyText(x, c.name))}</span><small class="hint">${esc(c.fdate(x.day))}</small></li>`).join('');
  const keep = s.deputy?.keep ?? 0, lean = s.deputy?.lean ?? 'even', inc = Math.max(0.05, s.stats[s.player].income);
  const guide = !s.deputy?.on.length ? '' : `<div class="row budget"><span class="lbl">${esc(t('dp_keep'))}</span>${DEPUTY_KEEP.map((d, i) => cmdBtn(c, `${esc(t('dp_keep_' + i))} <small>${esc(t('dp_keep_s', { v: c.fmt(d * inc) }))}</small>`, { t: 'guide', keep: i, lean }, '', '', '', i === keep)).join('')}</div>`
    + (deputyOn(s, 'eco') ? `<div class="row budget"><span class="lbl">${esc(t('dp_lean'))}</span>${(['even', 'gold', 'mind'] as DeputyLean[]).map((x) => cmdBtn(c, `${esc(t('dp_lean_' + x))} <small>${esc(t('dp_lean_s_' + x))}</small>`, { t: 'guide', keep, lean: x }, '', '', '', x === lean)).join('')}</div>` : '');
  return `<h3>${esc(t('dp_head'))}</h3><div class="desks">${btns}</div>${guide}${rows ? `<ul class="rows desklog">${rows}</ul>` : ''}<p class="hint">${esc(t('dp_hint', { n: DEPUTY_KEEP[keep] }))}</p>`;
}
