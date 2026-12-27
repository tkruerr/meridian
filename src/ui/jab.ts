// Sticheleien des Widersachers: Karte mit der Frechheit, dem Gerücht über ihn und den drei Arten zu kontern.

import { JAB_AT, JAB_BOND, JAB_HIT, JAB_MISS, JAB_TONES, jabRumour, type JabTone } from '../sim';
import { topicHtml } from './art';
import { CHEEK_FILM } from './cheek';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

export const JAB_ICON: Record<JabTone, string> = { joke: 'Laugh', firm: 'Swords', cool: 'Hourglass' };
export function jabCard(c: WinCtx): string {
  const { s, esc } = c, f = s.feud!, x = f.jab!, id = x.card!, n = { c: c.name(f.foe), date: c.fdate(x.until), n: JAB_BOND, m: JAB_AT.length, i: x.n + 1, h: x.hits };
  // Was schon probiert wurde, steht gleich auf dem Knopf: So muss sich niemand etwas merken
  const btn = (a: JabTone) => `<button data-cmd="${esc(JSON.stringify({ t: 'jab', tone: a }))}">${c.icon(JAB_ICON[a])}<span>${esc(t(`jb_${id}_${a}`))}<small>${esc(t('jb_' + a) + ': ' + t(x.ok === a ? 'jb_ok' : x.bad?.includes(a) ? 'jb_bad' : 'jb_new'))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('jab_' + id, `film:${CHEEK_FILM}`)}<b>${esc(t('jb', n))}</b><p>${esc(t('jb_' + id, n))}</p><p>${esc(t('jb_r_' + jabRumour(s)))}</p><button class="link" data-a="pick" data-v="${f.foe}">${flag(c, f.foe)}${esc(c.name(f.foe))}</button><div class="aims"><button data-a="film" data-v="${CHEEK_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('chk_go'))}</small></span></button>${JAB_TONES.map(btn).join('')}</div><p class="hint">${esc(t('jb_h', { ...n, a: signed(JAB_HIT), b: signed(JAB_MISS) }))}</p></div>`;
}
