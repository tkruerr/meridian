// Vermitteln: Knopf im Länderblatt und die Verhandlungskarte mit der Bereitschaft beider Seiten.

import { DONE_STAB, DONE_THREAT, FRIEND_BIG, FRIEND_EVEN, moveBlock, PAY_WILL, payCostTalk, PRESS_REL, PRESS_THREAT, pressWill, talkBlock, talkCost, talkHint, talkHolder, talkReady, talkThanks, talkWars, talkWill, TALK_GAP, TALK_MOVES, TALK_NEED, TERMS, TROOP_WILL, TROOP_YEARS, troopMen, type GameState, type MediateMove, type MediateTerms } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { SALON_FILM } from './salon';
import { flag, signed, type WinCtx } from './windows';

/** Kleine Lageskizze: links der Besatzer, rechts das andere Land, dazwischen die alte Grenze und der umkämpfte Streifen. */
function sketch(c: WinCtx, terms: MediateTerms): string {
  const x = c.s.talks!, h = talkHolder(c.s), l = h === x.b ? x.b : x.a, r = l === x.a ? x.b : x.a, col = (k: number) => `rgb(${c.s.countries[k].color.map(Math.round).join()})`;
  const at = h < 0 || terms === 'status' ? 45 : terms === 'split' ? 57 : 69, edge = (d: number) => `L${d + 4} 9 L${d - 3} 18 L${d + 5} 28 L${d} 40`;
  return `<svg class="sketch" viewBox="0 0 90 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H90V40H0Z" fill="${col(r)}"/><path d="M0 0H${at} ${edge(at)} H0Z" fill="${col(l)}"/><path d="M45 0 ${edge(45)}" class="old"/><path d="M${at} 0 ${edge(at)}" class="new"/></svg>`;
}
export function mediateButtons(c: WinCtx, on: number): string {
  const { s, esc } = c, v = c.fmt(talkCost(s));
  return talkWars(s, on).slice(0, 2).map((e) => {
    const no = talkBlock(s, on, e), tip = no ? t('vm_no_' + no, { v, date: c.fdate(s.talksNext ?? 0) }) : t('vm_tip', { n: Math.round(TALK_GAP / 30) });
    return `<button data-cmd="${esc(JSON.stringify({ t: 'mediate', a: on, b: e }))}" ${no ? 'disabled' : ''} title="${esc(tip)}">${c.icon('Scale')}${esc(t('vm_go', { c: c.name(e), v }))}</button>`;
  }).join('');
}
/** Womit sich die Bedingungen für dich lohnen */
export function talkGain(s: GameState, fmt: (v: number) => string, name: (c: number) => string, id: MediateTerms): string {
  const to = talkThanks(s, id); return talkHolder(s) < 0 ? t('vm_status_none') : id === 'split' ? t('vm_even', { r: signed(FRIEND_EVEN) }) : t('vm_thanks', { c: name(to.to), r: signed(FRIEND_BIG), v: fmt(to.gold) });
}
export function mediateCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.talks!, ready = talkReady(s), h = talkHolder(s);
  const side = (k: number) => { const w = talkWill(s, k); return `<div class="racer"><span>${flag(c, k)}</span><b>${esc(c.name(k))}</b><small class="${w >= TALK_NEED ? 'good' : 'bad'}">${esc(t(w >= TALK_NEED ? 'vm_yes' : 'vm_nay', { v: w }))}</small><span class="bar goal ${w >= TALK_NEED ? 'ok' : 'low'}"><i style="width:${w}%"></i></span></div>`; };
  const cmd = (o: object) => esc(JSON.stringify({ t: 'talks', ...o }));
  const thanks = (id: MediateTerms) => talkGain(s, fmt, c.name, id);
  const terms = (h < 0 ? TERMS.slice(0, 1) : TERMS).map((id) => `<button data-cmd="${cmd({ act: 'terms', id })}" aria-pressed="${x.terms === id}" title="${esc(thanks(id))}">${sketch(c, id)}<span>${esc(t('vm_' + id))}</span></button>`).join('');
  const act = (m: MediateMove, on: number, icon: string, head: string, sub: string) => { const no = moveBlock(s, m, on); return `<button data-cmd="${cmd({ act: m, ...(on >= 0 ? { id: on } : {}) })}" ${no ? 'disabled' : ''}>${c.icon(icon)}<span>${esc(head)}<small>${esc(no && no !== 'done' ? t('vm_x_' + no) : sub)}</small></span></button>`; };
  const left = TALK_MOVES - x.moves;
  const moves = left <= 0 ? '' : `<div class="aims two">${[x.a, x.b].map((k) => `<span class="head">${flag(c, k)}${esc(c.name(k))}</span>`).join('')}${[x.a, x.b].map((k) => act('press', k, 'Swords', t('vm_press'), t('vm_press_s', { w: signed(pressWill(s, k)), r: signed(PRESS_REL), h: signed(PRESS_THREAT) }))).join('')}${[x.a, x.b].map((k) => act('pay', k, 'Coins', t('vm_pay'), t('vm_pay_s', { w: signed(PAY_WILL), v: fmt(payCostTalk(s, k)) }))).join('')}</div>${x.troops ? '' : `<div class="aims">${act('troops', -1, 'Shield', t('vm_troops'), t('vm_troops_s', { w: signed(TROOP_WILL), v: fmt(troopMen(s)), n: TROOP_YEARS }))}</div>`}`;
  return `<div class="offer dilemma waraim summit talks" role="dialog"><div class="salon">${topicHtml('of_alliance', 'crisis:mediate')}${flagHtml(s.countries[x.a], 'big')}${flagHtml(s.countries[x.b], 'big')}</div><b>${esc(t('vm_title', { a: c.name(x.a), b: c.name(x.b) }))}</b>
    <div class="aims"><button data-a="film" data-v="${SALON_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('sln_go'))}</small></span></button></div><div class="race">${side(x.a)}${side(x.b)}</div><small class="hint">${esc(t('vm_land'))}</small><div class="terms">${terms}</div><small class="hint thanks">${esc(thanks(x.terms))}</small>
    <div class="aims"><button class="primary" data-cmd="${cmd({ act: 'sign' })}" ${ready ? '' : 'disabled'}>${c.icon('Handshake')}<span>${esc(t('vm_sign'))}<small>${esc(t(ready ? 'vm_sign_s' : 'vm_sign_no', { s: signed(DONE_STAB), h: signed(DONE_THREAT), v: TALK_NEED }))}</small></span></button></div>
    <small class="hint">${esc(t(left > 0 ? 'vm_left' : 'vm_none', { n: left }))}</small>${moves}
    <button class="link" data-cmd="${cmd({ act: 'leave' })}">${esc(t('vm_leave', { date: c.fdate(x.until) }))}</button></div>`;
}
/** Hinweis in der Lage: ein Krieg nebenan, in dem man vermitteln könnte. */
export function mediateSituation(c: WinCtx): { cls: string; text: string; c: number; k: string }[] {
  const w = talkHint(c.s);
  return w ? [{ cls: 'good', text: t('vm_hint', { a: c.name(w.a), b: c.name(w.b) }), c: w.a, k: 'mediate' }] : [];
}
