// Drachenduell: zwei Drachen gegenüber, oben die Herzen, darunter die letzte Runde und was sich der Gegner anmerken lässt.

import { JOUST_BEATS, JOUST_BEST, JOUST_HP, JOUST_MOVES, JOUST_REL, JOUST_STAB, joustGold, type DragonKind, type JoustAct, type JoustMove } from '../sim';
import { drake } from '../render/drake';
import { make } from './art';
import { ARENA_FILM } from './drakeden';
import { t } from './i18n';
import { box, glow, line } from './slips';
import { flag, type WinCtx } from './windows';

export const JOUST_ICON: Record<JoustMove, string> = { spit: 'Flame', ram: 'Shield', loop: 'RefreshCw' };
const POSE: Record<JoustMove | 'none', [dx: number, dy: number, turn: number]> = { none: [0, 0, 0], spit: [-4, 0, -0.08], ram: [16, 0, 0.2], loop: [-6, -20, -0.5] };
const arena = (a: DragonKind, b: DragonKind, mine: JoustMove | 'none', his: JoustMove | 'none'): string => `<img class="jstpic" alt="" src="${make(`jst-${a}-${b}-${mine}-${his}`, 260, 112, 2.5, (c) => {
  box(c, '#35497a', 0, 0, 260, 112, 0); glow(c, 'rgba(255,220,150,.6)', 130, 62, 120); c.fillStyle = '#24345c'; c.beginPath(); c.moveTo(0, 78); for (const [x, y] of [[26, 58], [52, 74], [88, 50], [124, 72], [160, 52], [198, 74], [232, 56], [260, 72]]) c.lineTo(x, y); c.lineTo(260, 112); c.lineTo(0, 112); c.fill();
  box(c, '#7a8a4e', 0, 92, 260, 20, 0); for (let i = 0; i < 9; i++) { const x = 8 + i * 30; line(c, '#2a2038', 1.4, x, 93, x, 82); c.fillStyle = ['#e0523a', '#f0b83a', '#3f9ad6'][i % 3]; c.beginPath(); c.moveTo(x, 82); c.lineTo(x + 9, 85); c.lineTo(x, 88); c.fill(); }
  const put = (k: DragonKind, m: JoustMove | 'none', x: number, q: number): void => { const [dx, dy, r] = POSE[m]; c.save(); c.translate(x + q * dx, 104 + dy); c.scale(q * 0.98, 0.98); c.rotate(r); drake(c, k, m === 'spit'); c.restore(); };
  put(b, his, 200, -1); put(a, mine, 60, 1);
})}">`;
const hp = (n: number, of: number, c: WinCtx): string => `<span class="dgnlove">${Array.from({ length: Math.max(of, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}">${c.icon('Heart')}</i>`).join('')}</span>`;
export function joustCard(c: WinCtx): string {
  const { s, esc, fmt } = c, d = s.dragon!, j = d.joust!, who = c.name(j.foe), last = j.last;
  const btn = (act: JoustAct, icon: string, title: string, sub: string): string => `<button data-cmd="${esc(JSON.stringify({ t: 'joust', act }))}">${c.icon(icon)}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const wrap = (head: string, body: string, btns: string, hint = '', row = ''): string => `<div class="offer dilemma waraim jst" role="dialog">${arena(d.kind!, j.kind, j.round < 0 ? 'none' : last?.mine ?? 'none', j.round < 0 ? 'none' : last?.his ?? 'none')}<b>${esc(head)}</b>${body}${j.end ? '' : `<div class="aims"><button data-a="film" data-v="${ARENA_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t(j.round < 0 ? 'dkn_go_joust' : 'dkn_go_on'))}</small></span></button></div>`}<div class="aims${row}">${btns}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>`;
  if (j.round < 0) return wrap(t('jst_h'), `<p>${esc(t('jst_t', { c: who, x: t('dgn_n_' + j.kind) }))}</p>`, btn('yes', 'Swords', t('jst_yes'), t('jst_yes_s', { v: fmt(joustGold(s)), n: JOUST_STAB })) + btn('no', 'X', t('jst_no'), t('jst_no_s')), t('jst_rule'));
  const bars = `<div class="jsthp"><span>${esc(t('jst_you'))}${hp(j.hp![0], JOUST_HP, c)}</span><span>${flag(c, j.foe)}${hp(j.hp![1], JOUST_HP, c)}</span></div>`;
  const was = last ? `<p class="${last.res > 0 ? 'good' : last.res < 0 ? 'bad' : ''}">${esc(t('jst_r' + (last.res + 1), { a: t('jst_' + last.mine), b: t('jst_' + last.his) }))}</p>` : '';
  if (j.end) return wrap(t('jst_' + j.end), `${bars}${was}<p>${esc(t(`jst_${j.end}_t`, { c: who }))}</p>`, btn('ok', 'Heart', t('jst_ok'), t(j.end === 'won' ? 'jst_won_s' : 'jst_lost_s', { v: fmt(j.gold ?? 0), n: JOUST_STAB, r: JOUST_REL })));
  return wrap(t('jst_round', { n: j.round + 1 }), `${bars}${was}<p class="jsttell">${c.icon('Eye')}<span>${esc(t(`jst_tell_${j.tell}`))}</span></p>`,
    JOUST_MOVES.map((m) => btn(m, JOUST_ICON[m], t('jst_' + m), t('jst_beats', { x: t('jst_' + JOUST_BEATS[m]) }) + (JOUST_BEST[d.kind!] === m ? ' · ' + t('jst_two') : ''))).join(''), t('jst_note'), ' jst3');
}
