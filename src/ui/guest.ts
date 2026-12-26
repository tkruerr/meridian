// Sprechstunde als Karte: für alle, die Zwischensequenzen abgeschaltet oder auf später gelegt haben.

import { guestBlock, guestGood, type GuestPick } from '../sim';
import { GUEST_ICON, GUEST_LOOK, guestText } from './films';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { wideArt } from './art';
import type { WinCtx } from './windows';

export const GUEST_FILM = 10; // Platz in FILMS (main.ts)
export function guestCard(c: WinCtx): string {
  const { s, esc } = c, g = s.guest!, o = { s: () => s, fmt: c.fmt }, [kind, trait] = GUEST_LOOK[g.id], back = g.back;
  const btn = (i: GuestPick, label: string) => `<button data-cmd="${esc(JSON.stringify({ t: 'guest', pick: i }))}" ${guestBlock(s, i) ? 'disabled' : ''}>${c.icon(GUEST_ICON[i])}<span>${esc(label)}<small>${esc(guestText(o, i))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${wideArt(kind)}<div class="genline">${trait ? portraitHtml(g.name, trait, 3) : ''}<span><b>${esc(t(back === undefined ? 'gu_t' : 'gu_t2', { n: g.name }))}</b><small>${esc(t('gu_w_' + g.id))}</small></span></div>
    <p>${esc(t(back === undefined ? 'gu_q_' + g.id : `gu_b${'abc'[back]}_${g.id}`))}</p>
    <div class="aims">${back === undefined ? ([0, 1, 2] as const).map((i) => btn(i, t(`gu_${'abc'[i]}_${g.id}`))).join('') : btn(0, t('gu_ok'))}</div>
    <button class="link" data-a="film" data-v="${GUEST_FILM}">${esc(t('fm_watch'))}</button><small class="hint">${esc(t('gu_until', { date: c.fdate(g.until) }))}</small></div>`;
}
/** Abschnitt im Fenster „Staat“: wen du empfangen hast, was du gesagt hast und was daraus wurde. */
export function guestsHtml(c: WinCtx): string {
  const { esc } = c, met = c.s.guests?.met ?? [];
  if (!met.length) return `<h3>${esc(t('gu_met'))}</h3><p class="hint">${esc(t('gu_met_0'))}</p>`;
  return `<h3>${esc(t('gu_met'))}</h3>${[...met].reverse().map((m) => { const [kind, trait] = GUEST_LOOK[m.id]; return `<div class="genline guest">${trait ? portraitHtml(m.name, trait, 3) : wideArt(kind)}<span><b>${esc(m.name)}</b><small>${esc(`${t('gu_w_' + m.id)}. ${t('gu_you', { a: t(`gu_${'abc'[m.pick]}_${m.id}`) })}`)}</small><small class="${m.done ? (guestGood(m.id, m.pick) ? 'good' : '') : 'hint'}">${esc(t(m.done ? `gu_b${'abc'[m.pick]}_${m.id}` : 'gu_wait'))}</small>${m.done && guestGood(m.id, m.pick) ? `<small>${esc(`${t('gu_gift')}: ${t('gu_g_' + m.id)}`)}</small>` : ''}</span></div>`; }).join('')}`;
}
