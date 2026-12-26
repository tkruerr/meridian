// Sprechstunde als Karte: für alle, die Zwischensequenzen abgeschaltet oder auf später gelegt haben.

import { guestBlock, type GuestPick } from '../sim';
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
