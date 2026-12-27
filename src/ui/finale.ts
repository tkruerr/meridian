// Weltordnung auf dem Schirm: die große Frage als Karte, die Wendung, der Stand im Missionsfenster und der Schluss.

import { LEAK_MORALE, MEN_ARMIES, MEN_STAB, MEND_TRUST, SHARE_STAB, SHARE_TRUST, STRIKE_STAB, WAGE_STAB, banLoss, FINALE_FX, finaleOpen, finaleProgress, finaleTwist, GOLD_BAN_DAYS, GOLD_BOOST, GOLD_BAN, PACT_THREAT, pathsLeft, PUSH_REST, PUSH_TRUST, finaleBlock, finaleCost, signers, TWIST_COLD, TWIST_STAB, TWIST_TRUST, twistCost, twistWho, WAR_KEEP, WAR_PREP, allianceOf, atWar, COAL_KEEP, type FinalePath, type GameState } from '../sim';
import type { SceneKind } from '../render/scenes';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { sceneHtml, topicHtml } from './art';
import { flag, fxText, signed, type WinCtx } from './windows';

export const FINALE_ICON: Record<FinalePath, string> = { war: 'Swords', pact: 'Handshake', gold: 'Coins' };
const PIC: Record<FinalePath | 'open', string> = { open: 'summit1', war: 'of_ultimatum', pact: 'of_alliance', gold: 'cab_eco' };
export const FINALE_SCENE: Record<FinalePath, SceneKind> = { war: 'parade', pact: 'dawn', gold: 'city' };
const pic = (x: FinalePath | 'open'): string => topicHtml('order_' + x, 'finale:' + x) || topicHtml(PIC[x], 'finale:' + x);
const pct = (v: number): string => (100 * v).toFixed(1);
const flags = (c: WinCtx, ids: number[]): string => `<div class="plotters">${ids.map((m) => `<button class="link" data-a="pick" data-v="${m}">${flag(c, m)}${c.esc(c.name(m))}</button>`).join('')}</div>`;

export const finaleCardOpen = (s: GameState): boolean => finaleOpen(s) || finaleTwist(s);
export function finaleCard(c: WinCtx): string {
  const { s, esc, fmt } = c, cmd = (act: string) => esc(JSON.stringify({ t: 'finale', act }));
  if (finaleOpen(s)) {
    const foes = allianceOf(s);
    const btns = pathsLeft(s).map((x) => `<button data-cmd="${cmd(x)}" ${x === 'war' && !foes.length ? 'disabled' : ''}>${c.icon(FINALE_ICON[x])}<span>${esc(t('fz_' + x))}<small>${esc(t(`fz_${x}_o`, { n: x === 'war' ? foes.length : '' }))}</small><small>${esc(t('fz_perk', { fx: fxText(FINALE_FX[x]) }))}</small></span></button>`).join('');
    return `<div class="offer dilemma waraim grand" role="dialog">${pic('open')}<b>${esc(t('fz'))}</b><p>${esc(t(s.orders?.length ? 'fz_openMore' : 'fz_openText'))}</p><button data-a="film" data-v="${DEAL_FILM.finale}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_finale'))}</small></span></button>${btns}<button data-cmd="${cmd('later')}">${c.icon('Hourglass')}<span>${esc(t('fz_later'))}<small>${esc(t('fz_laterSub'))}</small></span></button></div>`;
  }
  const x = s.finale!, path = x.path!, act = x.act ?? 0, who = twistWho(s), cost = twistCost(s), v = { c: who.length ? c.name(who[0]) : '', e: who.length > 1 ? c.name(who[1]) : '', n: who.length }, key = `fz_${path}${act ? act + 1 : ''}_`;
  const stab = (n: number) => `${signed(n)} ${t('awStab')}`, trust = (n: number) => t('fz_rel', { v: signed(n) }), banned = `${fxText(GOLD_BAN)}, ${t('fz_days', { n: GOLD_BAN_DAYS })}`;
  const SUBS: Record<FinalePath, readonly [string, string][]> = {
    war: [['', stab(TWIST_STAB)], [t('fz_morale', { v: signed(Math.round(100 * LEAK_MORALE)) }), stab(TWIST_STAB)], [`${t('fz_men', { n: MEN_ARMIES })}, ${stab(MEN_STAB)}`, stab(TWIST_STAB)]],
    pact: [[trust(TWIST_TRUST), trust(TWIST_COLD)], [trust(MEND_TRUST), trust(TWIST_COLD)], [`${trust(SHARE_TRUST)}, ${stab(SHARE_STAB)}`, `${trust(TWIST_COLD)}, ${stab(TWIST_STAB)}`]],
    gold: [['', banned], [stab(WAGE_STAB), stab(STRIKE_STAB)], [`${fxText(GOLD_BOOST)}, ${t('fz_days', { n: PUSH_REST })}`, banned]],
  };
  const sub = SUBS[path][act];
  const b = (a: 'pay' | 'refuse', i: number) => `<button data-cmd="${cmd(a)}" ${a === 'pay' && s.countries[s.player].treasury < cost ? 'disabled' : ''}>${c.icon(a === 'pay' ? (cost ? 'Coins' : 'Check') : 'Hand')}<span>${esc(t(key + a))}<small>${esc([sub[i], a === 'pay' && cost ? t('awCost', { v: fmt(cost) }) : ''].filter(Boolean).join(' · '))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('order_' + path, `finale:${path}${1 + (s.finale!.act ?? 0)}`, twistWho(s)[0])}<b>${esc(t(key + 'tw'))}</b><p>${esc(t(key + 'twt', v))}</p>${who.length ? flags(c, who.slice(0, 5)) : ''}<button data-a="film" data-v="${DEAL_FILM.finale}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_finale'))}</small></span></button>${b('pay', 0)}${b('refuse', 1)}</div>`;
}
const score = (path: FinalePath, v: number): string => (path === 'gold' ? pct(v) + percent() : String(v));
/** Abschnitt im Fenster „Missionen“. */
export function finaleHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, q = finaleProgress(s), done = s.orders ?? [];
  const got = done.map((x) => `<li>${c.icon(FINALE_ICON[x])}<span class="grow"><b>${esc(t(`fz_${x}_age`))}</b><small>${esc(fxText(FINALE_FX[x]))}</small></span></li>`).join('');
  const pax = (s.pax ?? 0) > s.day ? `<p class="hint">${esc(t('fz_pax', { date: c.fdate(s.pax!) }))}</p>` : '';
  if (!q) return got ? `<h3>${esc(t('fz'))}</h3><ul class="rows">${got}</ul>${pax}` : '';
  const x = s.finale!, prep = x.strike !== undefined;
  const state = prep ? t('fz_prep', { n: x.strike! - s.day }) : `${t(`fz_${q.path}_g`, { v: score(q.path, q.have), t: score(q.path, q.goal) })} · ${t('fz_left', { n: q.left })}`;
  const hold = q.hold > 0 ? `<span class="hint good">${esc(t('fz_hold', { v: q.hold, t: q.need }))}</span>` : '';
  let more = '';
  if (q.path === 'war') more = `<p class="hint">${esc(t('fz_warHint', { v: Math.round(WAR_KEEP * 100) }))}</p><ul class="rows">${x.foes!.map((f) => { const down = x.down!.includes(f); return `<li>${flag(c, f)}<span class="grow"><b>${esc(c.name(f))}</b><small>${esc(t(down ? 'fz_isDown' : atWar(s, f, s.player) ? 'fz_fights' : prep || x.wave !== undefined ? 'fz_arms' : 'fz_out', { n: fmt(s.stats[f].armyStrength) }))}</small></span>${down ? c.icon('Check') : ''}</li>`; }).join('')}</ul>`;
  else {
    const b = finaleBlock(s), sub = q.path === 'pact' ? t('fz_rel', { v: signed(PUSH_TRUST) }) : `${fxText(GOLD_BOOST)}, ${t('fz_days', { n: PUSH_REST })}`;
    more = `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'finale', act: 'push' }))}" ${b ? 'disabled' : ''}>${c.icon(FINALE_ICON[q.path])}${esc(t(`fz_${q.path}_push`))} (${esc(fmt(finaleCost(s)))})</button></div><p class="hint">${esc(b === 'wait' ? t('fz_wait', { date: c.fdate(x.push!) }) : sub)}</p>`;
    if (q.path === 'pact') more += `<p class="hint">${esc(t('fz_pactHint', { t: PACT_THREAT, v: Math.round(s.countries[s.player].threat), x: signed(x.trust ?? 0) }))}</p><ul class="rows">${signers(s).sort((a, z) => Number(a.yes) - Number(z.yes)).map((p) => `<li>${flag(c, p.id)}<span class="grow"><b>${esc(c.name(p.id))}</b><small>${esc(t(p.yes ? 'fz_signs' : 'fz_no'))}</small></span>${p.yes ? c.icon('Check') : ''}</li>`).join('')}</ul>`;
  }
  return `<h3>${esc(t('fz'))}: ${esc(t('fz_' + q.path))}</h3><div class="now order">${pic(q.path)}<b>${esc(state)}</b><span class="bar ok"><i style="width:${Math.round(Math.min(1, prep ? 1 - (x.strike! - s.day) / WAR_PREP : q.have / Math.max(1e-9, q.goal)) * 100)}%"></i></span>${hold}<span class="hint">${esc(t(`fz_${q.path}_t`))}</span></div>${more}${got ? `<ul class="rows">${got}</ul>` : ''}`;
}
/** Zeilen für die Lage: Weltordnung, Handelssperre und laufende Koalition. */
export function finaleSituation(c: WinCtx): { cls: string; text: string; w: 'missions' | 'state'; pg?: 'aims' }[] {
  const { s } = c, q = finaleProgress(s), out: { cls: string; text: string; w: 'missions' | 'state'; pg?: 'aims' }[] = [];
  if (q) {
    const prep = s.finale!.strike;
    out.push({ cls: prep !== undefined || q.left < 180 ? 'bad' : q.hold ? 'good' : '', text: `${t('fz')}: ${prep !== undefined ? t('fz_prep', { n: prep - s.day }) : `${t(`fz_${q.path}_g`, { v: score(q.path, q.have), t: score(q.path, q.goal) })}${q.hold ? `. ${t('fz_hold', { v: q.hold, t: q.need })}` : ''}`}`, w: 'missions', pg: 'aims' });
  }
  if (s.ban) out.push({ cls: 'bad', text: t('fz_ban', { n: s.ban.members.length, v: Math.round(100 * banLoss(s.ban.members.length)), d: s.ban.until - s.day }), w: 'state' });
  const f = s.coal?.foes;
  if (f) out.push({ cls: s.stats[s.player].cells < COAL_KEEP * (s.coal!.cells ?? 0) ? 'bad' : '', text: t('fz_coal', { n: f.filter((x) => s.countries[x].alive && atWar(s, x, s.player)).length, v: Math.round(COAL_KEEP * (s.coal!.cells ?? 0)), h: s.stats[s.player].cells }), w: 'state' });
  return out;
}
/** Kopf des Schlussbilds; Zahlen, Verlauf und Knöpfe kommen aus main.ts. */
export const finaleEndHead = (c: WinCtx, path: FinalePath, big: string): string => `<div class="reshead">${sceneHtml(FINALE_SCENE[path])}<div>${big}<h1>${c.esc(t(`fz_${path}_age`))}</h1><p>${c.esc(t(`fz_${path}_end`, { c: c.name(c.s.player) }))}</p></div></div><p class="hint good">${c.esc(t('fz_perk', { fx: fxText(FINALE_FX[path]) }))}. ${c.esc(t('fz_endPax'))}.</p>`;
