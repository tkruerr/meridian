// Blip, der Besucher aus dem All: Absturz, zehn Nächte, neugierige Nachbarn, Abschied und Wiedersehen.

import { alienGiftFx, alienNight, alienOfferGold, alienPartGold, UFO_AGAIN, UFO_FIX, UFO_GIFT_IDS, UFO_GIVE_REL, UFO_KEEP_REL, UFO_LOVE, UFO_NIGHTS, UFO_PAL, UFO_SHOW_REL, type AlienAct } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { t } from './i18n';
import { flag, fxText, type WinCtx } from './windows';

const GIFT_ICON = { drive: 'Rocket', fluff: 'Feather', shell: 'Shield' } as const;
export function alienCard(c: WinCtx): string {
  const { s, esc, fmt } = c, a = s.alien!, gold = s.countries[s.player].treasury;
  const btn = (act: AlienAct, pic: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'alien', act }))}" ${off ? 'disabled' : ''}>${pic}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const wrap = (topic: string, head: string, body: string, btns: string, hint = '') => `<div class="offer dilemma waraim" role="dialog">${topicHtml(topic)}<div class="whois">${castHtml('blip')}<b>${esc(head)}</b></div>${body}<div class="aims">${btns}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>`;
  const dots = (n: number, of: number, cls: string): string => `<span class="ufodots ${cls}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const line = (icon: string, label: string, right: string): string => `<div>${c.icon(icon)}<em>${esc(label)}</em>${right}</div>`;
  const state = `<div class="ufostate">${line('Cog', t('ufo_fix_n', { n: a.fix ?? 0, m: UFO_FIX }), dots(a.fix ?? 0, UFO_FIX, ''))}${line('Heart', t('ufo_love_n', { n: a.love ?? 0, m: UFO_LOVE }), dots(a.love ?? 0, UFO_LOVE, 'love'))}${a.open ? line('Eye', t('ufo_open_n'), '') : line('Lock', t('ufo_hush_n', { n: a.hush ?? 0 }), `<span class="ufobar ${(a.hush ?? 0) < 25 ? 'low' : ''}"><b style="width:${a.hush ?? 0}%"></b></span>`)}</div>`;
  const hush = (v: number): string => (a.open ? '' : ' · ' + t('ufo_hush_d', { n: (v > 0 ? '+' : '−') + Math.abs(v) }));
  if (a.card === 'crash') return wrap('ufo_crash', t('ufo_crash_h'), `<p>${esc(t('ufo_crash_t'))}</p>`, btn('hello', c.icon('Heart'), t('ufo_hello'), t('ufo_hello_s')) + btn('army', c.icon('Shield'), t('ufo_army'), t('ufo_army_s')), t('ufo_crash_n', { n: UFO_NIGHTS }));
  if (a.card === 'night') {
    const n = alienNight(s), g = alienPartGold(s), short = gold < g;
    return wrap('ufo_' + n.id, t('ufo_' + n.id + '_h'), `<p>${esc(t('ufo_' + n.id))}</p>${state}`,
      btn('fix', c.icon('Cog'), t('ufo_fix'), short ? t('ufo_poor', { v: fmt(g) }) : t('ufo_fix_s', { n: n.fix[0], v: fmt(g) }) + hush(n.fix[1]), short)
      + btn('pal', c.icon('Heart'), t('ufo_' + n.id + '_p'), t('ufo_pal_s', { n: n.pal[0] }) + hush(n.pal[1]))
      + (a.open ? '' : btn('hide', c.icon('Lock'), t('ufo_' + n.id + '_v'), t('ufo_hush_d', { n: '+' + n.hide }))), t('ufo_night_n', { n: a.night! + 1, m: UFO_NIGHTS, p: UFO_PAL }));
  }
  if (a.card === 'seen') {
    const w = c.name(a.who!);
    return wrap('ufo_seen', t('ufo_seen_h'), `<p>${esc(t('ufo_seen_t', { c: w }))}</p>${state}`,
      btn('keep', c.icon('Heart'), t('ufo_keep'), t('ufo_keep_s', { c: w, n: Math.abs(UFO_KEEP_REL), h: UFO_AGAIN }))
      + (a.open ? '' : btn('show', c.icon('Megaphone'), t('ufo_show'), t('ufo_show_s', { n: UFO_SHOW_REL })))
      + btn('give', flag(c, a.who!), t('ufo_give', { c: w }), t('ufo_give_s', { v: fmt(alienOfferGold(s)), n: UFO_GIVE_REL })));
  }
  if (a.card === 'bye') return wrap(a.late ? 'ufo_late' : 'ufo_bye', t(a.late ? 'ufo_late_h' : 'ufo_bye_h'), `<p>${esc(t(a.late ? 'ufo_late_t' : 'ufo_bye_t'))}</p>${state}`,
    UFO_GIFT_IDS.map((id) => btn(id, c.icon(GIFT_ICON[id]), t('ufo_g_' + id), t('ufo_forever', { fx: fxText(alienGiftFx(s, id)) }))).join(''), t(a.love! >= UFO_PAL ? 'ufo_bye_pal' : 'ufo_bye_n', { p: UFO_PAL }));
  return wrap('ufo_back', t('ufo_back_h'), `<p>${esc(t('ufo_back_t', { n: a.hit ?? 0 }))}</p>`, btn('ok', c.icon('Heart'), t('ufo_back_ok'), t('ufo_back_ok_s')));
}
