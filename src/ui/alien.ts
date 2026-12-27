// Blip, der Besucher aus dem All: Absturz, zehn Nächte, neugierige Nachbarn, Abschied und Wiedersehen.

import { alienGiftFx, alienNight, alienOfferGold, alienPartGold, UFO_AGAIN, UFO_FIX, UFO_GIFT_IDS, UFO_GIVE_REL, UFO_KEEP_REL, UFO_LOVE, UFO_NIGHTS, UFO_PAL, UFO_SHOW_REL, type AlienAct, type GameState } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { t } from './i18n';
import { VISITOR_FILM } from './visitor';
import { flag, fxText, type WinCtx } from './windows';

export const ALIEN_ICON: Record<AlienAct, string> = { hello: 'Heart', army: 'Shield', fix: 'Cog', pal: 'Heart', hide: 'Lock', keep: 'Heart', show: 'Megaphone', give: 'Coins', drive: 'Rocket', fluff: 'Feather', shell: 'Shield', ok: 'Heart' };
/** Antworten, die gerade möglich sind */
export const alienActs = (s: GameState): readonly AlienAct[] => { const a = s.alien!; return a.card === 'crash' ? ['hello', 'army'] : a.card === 'night' ? (a.open ? ['fix', 'pal'] : ['fix', 'pal', 'hide']) : a.card === 'seen' ? (a.open ? ['keep', 'give'] : ['keep', 'show', 'give']) : a.card === 'bye' ? UFO_GIFT_IDS : ['ok']; };
/** Überschrift und Wirkung einer Antwort */
export function alienSay(s: GameState, fmt: (v: number) => string, name: (c: number) => string, act: AlienAct): { title: string; sub: string; off?: boolean } {
  const a = s.alien!, hush = (v: number): string => (a.open ? '' : ' · ' + t('ufo_hush_d', { n: (v > 0 ? '+' : '−') + Math.abs(v) }));
  if (act === 'fix' || act === 'pal' || act === 'hide') {
    const n = alienNight(s), g = alienPartGold(s), off = act === 'fix' && s.countries[s.player].treasury < g;
    if (act === 'fix') return { title: t('ufo_fix'), sub: off ? t('ufo_poor', { v: fmt(g) }) : t('ufo_fix_s', { n: n.fix[0], v: fmt(g) }) + hush(n.fix[1]), off };
    return act === 'pal' ? { title: t('ufo_' + n.id + '_p'), sub: t('ufo_pal_s', { n: n.pal[0] }) + hush(n.pal[1]) } : { title: t('ufo_' + n.id + '_v'), sub: t('ufo_hush_d', { n: '+' + n.hide }) };
  }
  if (act === 'keep' || act === 'show' || act === 'give') { const w = name(a.who!); return act === 'keep' ? { title: t('ufo_keep'), sub: t('ufo_keep_s', { c: w, n: Math.abs(UFO_KEEP_REL), h: UFO_AGAIN }) } : act === 'show' ? { title: t('ufo_show'), sub: t('ufo_show_s', { n: UFO_SHOW_REL }) } : { title: t('ufo_give', { c: w }), sub: t('ufo_give_s', { v: fmt(alienOfferGold(s)), n: UFO_GIVE_REL }) }; }
  if (act === 'drive' || act === 'fluff' || act === 'shell') return { title: t('ufo_g_' + act), sub: t('ufo_forever', { fx: fxText(alienGiftFx(s, act)) }) };
  return act === 'ok' ? { title: t('ufo_back_ok'), sub: t('ufo_back_ok_s') } : { title: t('ufo_' + act), sub: t(`ufo_${act}_s`) };
}
export function alienCard(c: WinCtx): string {
  const { s, esc, fmt } = c, a = s.alien!;
  const btn = (act: AlienAct, pic: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'alien', act }))}" ${off ? 'disabled' : ''}>${pic}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const wrap = (topic: string, head: string, body: string, btns: string, hint = '') => `<div class="offer dilemma waraim" role="dialog">${topicHtml(topic, `film:${VISITOR_FILM}`)}<div class="whois">${castHtml('blip')}<b>${esc(head)}</b></div>${body}<div class="aims">${btns}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>`;
  const dots = (n: number, of: number, cls: string): string => `<span class="ufodots ${cls}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const line = (icon: string, label: string, right: string): string => `<div>${c.icon(icon)}<em>${esc(label)}</em>${right}</div>`;
  const state = `<div class="ufostate">${line('Cog', t('ufo_fix_n', { n: a.fix ?? 0, m: UFO_FIX }), dots(a.fix ?? 0, UFO_FIX, ''))}${line('Heart', t('ufo_love_n', { n: a.love ?? 0, m: UFO_LOVE }), dots(a.love ?? 0, UFO_LOVE, 'love'))}${a.open ? line('Eye', t('ufo_open_n'), '') : line('Lock', t('ufo_hush_n', { n: a.hush ?? 0 }), `<span class="ufobar ${(a.hush ?? 0) < 25 ? 'low' : ''}"><b style="width:${a.hush ?? 0}%"></b></span>`)}</div>`;
  const pick = (act: AlienAct): string => { const x = alienSay(s, fmt, c.name, act); return btn(act, act === 'give' ? flag(c, a.who!) : c.icon(ALIEN_ICON[act]), x.title, x.sub, x.off); };
  const go = `<button data-a="film" data-v="${VISITOR_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('blp_go'))}</small></span></button>`, picks = go + alienActs(s).map(pick).join('');
  if (a.card === 'crash') return wrap('ufo_crash', t('ufo_crash_h'), `<p>${esc(t('ufo_crash_t'))}</p>`, picks, t('ufo_crash_n', { n: UFO_NIGHTS }));
  if (a.card === 'night') { const n = alienNight(s); return wrap('ufo_' + n.id, t('ufo_' + n.id + '_h'), `<p>${esc(t('ufo_' + n.id))}</p>${state}`, picks, t('ufo_night_n', { n: a.night! + 1, m: UFO_NIGHTS, p: UFO_PAL })); }
  if (a.card === 'seen') return wrap('ufo_seen', t('ufo_seen_h'), `<p>${esc(t('ufo_seen_t', { c: c.name(a.who!) }))}</p>${state}`, picks);
  if (a.card === 'bye') return wrap(a.late ? 'ufo_late' : 'ufo_bye', t(a.late ? 'ufo_late_h' : 'ufo_bye_h'), `<p>${esc(t(a.late ? 'ufo_late_t' : 'ufo_bye_t'))}</p>${state}`, picks, t(a.love! >= UFO_PAL ? 'ufo_bye_pal' : 'ufo_bye_n', { p: UFO_PAL }));
  return wrap('ufo_back', t('ufo_back_h'), `<p>${esc(t('ufo_back_t', { n: a.hit ?? 0 }))}</p>`, picks);
}
