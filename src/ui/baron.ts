// Baron Bluff: vier Verdächtigungen als Bildkarten, dazu die Hinweise der Wachen. Danach zeigt sich, was er wirklich vorhatte.

import { BAR_CP, BAR_DAYS, BAR_IDS, BAR_SHOCK, BAR_SLOW, BAR_STRIKE, BAR_TIRED, BAR_WINS, baronClues, type BaronAct, type GameState } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { BLUFF_FILM } from './bluff';
import { baronIntro } from './films';
import { percent, t } from './i18n';
import { fxText, type WinCtx } from './windows';

const pct = (v: number): string => `${Math.round(v * 100)}${percent()}`;
/** Tageszeit, Lautstärke und Ort eines Streichs in Worten */
export const traits = (id: number): string => [1, 2, 4].map((b) => t(`bar_b${b}${id & b ? 1 : 0}`)).join(', ');
/** Was der Ausgang bringt oder kostet */
export function baronNews(s: GameState): string {
  const b = s.baron!, camp = !!(b.id! & 4), v = { v: pct(camp ? BAR_TIRED : 0), d: BAR_DAYS, fx: fxText(BAR_SLOW), m: pct(BAR_SHOCK), n: BAR_CP };
  return b.out === 'hit' ? t(camp ? 'bar_hit_camp' : 'bar_hit_road', v) : t(b.out === 'fast' ? 'bar_fast' : 'bar_right', v);
}
export function baronCard(c: WinCtx): string {
  const { s, esc } = c, b = s.baron!, key = BAR_IDS[b.id!];
  const cmd = (act: BaronAct, at = 0) => esc(JSON.stringify({ t: 'baron', act, at }));
  const bar = `<div class="thlead"><span>${esc(t('bar_wins', { n: b.wins, m: BAR_WINS }))}</span><i><u style="width:${Math.min(100, Math.round((b.wins / BAR_WINS) * 100))}%"></u></i></div>`;
  const wrap = (head: string, body: string, btns: string, hint: string) => `<div class="offer dilemma waraim baron" role="dialog"><div class="whois">${castHtml('bluff')}<b>${esc(head)}</b></div>${body}<div class="aims"><button data-a="film" data-v="${BLUFF_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t(b.card === 'plan' ? 'blf_go' : 'blf_go_end'))}</small></span></button>${btns}</div>${bar}<p class="hint">${esc(hint)}</p></div>`;
  const ok = (k: string) => `<button data-cmd="${cmd('ok')}">${c.icon('Check')}<span>${esc(t(k))}<small>${esc(t(k + '_s'))}</small></span></button>`;
  if (b.card !== 'plan') {
    const hit = b.out === 'hit', what = baronNews(s);
    return wrap(t(b.card === 'hat' ? 'bar_hat_h' : hit ? 'bar_hit_h' : 'bar_foil_h'), `${topicHtml('bar_' + key)}<p>${esc(t(`bar_${key}_${hit ? 'hit' : 'foil'}`))}</p><p><strong>${esc(what)}</strong></p>${b.card === 'hat' ? `<p>${esc(t('bar_hat_t'))}</p>` : ''}`, ok(b.card === 'hat' ? 'bar_ok_hat' : hit ? 'bar_ok_hit' : 'bar_ok'), t('bar_end_n'));
  }
  const waits = b.look !== undefined;
  const cards = b.cand!.map((id) => `<button class="trick" data-cmd="${cmd('guess', id)}">${topicHtml('bar_' + BAR_IDS[id])}<b>${esc(t('bar_' + BAR_IDS[id]))}</b><small>${esc(traits(id))}</small></button>`).join('');
  const clues = baronClues(s).map((x) => `<li class="said"><q>${esc(t(`bar_c${x.bit}${x.on ? 1 : 0}_${b.n % 2}`))}</q></li>`).join('');
  const wait = b.known === 1 ? `<button data-cmd="${cmd('wait')}" ${waits ? 'disabled' : ''}>${c.icon('Hourglass')}<span>${esc(t(waits ? 'bar_waits' : 'bar_wait'))}<small>${esc(t('bar_wait_s', { p: pct(BAR_STRIKE) }))}</small></span></button>` : '';
  return wrap(t('bar_h'), `<p>${esc(t(baronIntro(b), { c: c.name(b.foe!) }))}</p><ul class="jdgwit">${clues}</ul><p><strong>${esc(t('bar_q'))}</strong></p><div class="hand">${cards}</div>`, wait, t(b.known === 1 ? 'bar_note' : 'bar_note2', { date: c.fdate(b.until!), m: pct(BAR_SHOCK), n: BAR_CP }));
}
