// Der Weltrichter: Streitfall mit vier Zeugen und drei Urteilen, danach die Wahrheit.

import { JDG_HEAR, JDG_RANKS, JDG_REL, JDG_SHAME, judgeActs, judgeFx, judgeGold, judgeRank, judgeSays, type JudgeAct } from '../sim';
import { topicHtml } from './art';
import { COURT_FILM } from './court';
import { t } from './i18n';
import { flag, fxText, signed, type WinCtx } from './windows';

/** Was ein Zeuge sagt, passt zu ihm; jeder hat drei Sätze */
export const judgeWord = (v: string, n: number): string => `jdg_w_${v}${n % 3}`;

export function judgeCard(c: WinCtx): string {
  const { s, esc, fmt } = c, j = s.judge!, a = c.name(j.a!), b = c.name(j.b!), sides = [j.a!, j.b!], n = { a, b, date: c.fdate(j.until!), h: JDG_HEAR, v: fmt(judgeGold(s)), st: JDG_SHAME };
  const btn = (act: JudgeAct, at: number, pic: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'judge', act, at }))}" ${off ? 'disabled' : ''}>${pic}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const next = JDG_RANKS[judgeRank(s)], bar = `<div class="thlead"><span>${esc(t('jdg_wise', { n: j.wise }))}</span><i><u style="width:${Math.min(100, Math.round((j.wise / (next?.from ?? Math.max(1, j.wise))) * 100))}%"></u></i><b>${esc(next ? t('jdg_next', { n: next.from, fx: fxText(next.fx) }) : fxText(judgeFx(s)))}</b></div>`;
  const vs = `<div class="jdgvs">${flag(c, j.a!)}<b>${esc(a)}</b><i>${esc(t('jdg_vs'))}</i><b>${esc(b)}</b>${flag(c, j.b!)}</div>`;
  const wrap = (head: string, body: string, btns: string, hint: string) => `<div class="offer dilemma waraim" role="dialog">${topicHtml('jdg_' + j.topic, `film:${COURT_FILM}`)}<b>${esc(head)}</b>${vs}${body}<div class="aims"><button data-a="film" data-v="${COURT_FILM}">${c.icon('Play')}<span>${esc(t(j.card === 'end' ? 'crt_see' : 'crt_go'))}<small>${esc(t(j.card === 'end' ? 'crt_see_s' : 'crt_go_s'))}</small></span></button>${btns}</div>${bar}<p class="hint">${esc(hint)}</p></div>`;
  if (j.card === 'end') {
    const right = c.name(sides[j.truth!]);
    return wrap(t('jdg_end_h'), `<p>${esc(t('jdg_true' + j.topic, { c: right }))} ${esc(t('jdg_out_' + j.out!, n))}${j.caught ? ` ${esc(t('jdg_caught', n))}` : ''}</p>`, btn('ok', 0, c.icon('Check'), t('jdg_ok'), t('jdg_ok_s')), t('jdg_end_n'));
  }
  const full = j.heard!.length >= JDG_HEAR;
  const list = j.voices!.map((v, i) => {
    const who = t('jdg_v_' + v, { c: v === 'kinA' ? a : b });
    return j.heard!.includes(i) ? `<li class="said"><b>${esc(who)}</b><q>${esc(t(judgeWord(v, j.n), { c: c.name(sides[judgeSays(s, i)]) }))}</q></li>` : full ? '' : `<li><button data-cmd="${esc(JSON.stringify({ t: 'judge', act: 'hear', at: i }))}">${c.icon('Megaphone')}<span>${esc(who)}</span></button></li>`;
  }).join('');
  const verdict = judgeActs(s).map((act) => act === 'a' || act === 'b' ? btn(act, 0, flag(c, sides[act === 'b' ? 1 : 0]), t('jdg_for', { c: act === 'a' ? a : b }), t('jdg_for_s', { r: signed(JDG_REL.right) }))
    : act === 'split' ? btn(act, 0, c.icon('Scale'), t('jdg_split'), t('jdg_split_s', { r: signed(JDG_REL.split) })) : btn(act, 0, c.icon('Coins'), t('jdg_take', { v: fmt(judgeGold(s)) }), t('jdg_take_s', { c: c.name(sides[j.bribe!]) }))).join('');
  return wrap(t('jdg_h' + j.topic), `<p>${esc(t('jdg_t' + j.topic))}</p><p><strong>${esc(t(full ? 'jdg_heard' : 'jdg_ask', { n: JDG_HEAR - j.heard!.length }))}</strong></p><ul class="jdgwit">${list}</ul>${j.bribe !== undefined && !full ? `<p>${esc(t('jdg_bribe', { c: c.name(sides[j.bribe]) }))}</p>` : ''}`, verdict, t('jdg_note', n));
}
