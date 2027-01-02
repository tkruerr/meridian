// Herzen gewinnen: Seite im Städtefenster, Karten für Protest und Abstimmung und eine Zeile in der Lage.

import { HEARTS_ASK, HEARTS_FROM, HEARTS_BUY_REL, HEARTS_CALM, HEARTS_CALM_REL, HEARTS_DEFY, HEARTS_DEFY_REL, HEARTS_JOIN_REL, HEARTS_JOIN_THREAT, HEARTS_PUSH_GAIN, HEARTS_REST, HEARTS_WAIVE_REL, HEARTS_WAIVE_STAB, HEARTS_TRUCE, heartsActBlock, heartsBlock, heartsChoices, heartsCost, heartsLand, heartsNear, heartsPace, heartsWhy, power, type HeartsAct } from '../sim';
import { topicHtml, wideArt } from './art';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { landMap } from './planmap';
import { fitting, targetRow } from './targets';
import { cityName, flag, signed, type WinCtx } from './windows';

const ICON: Partial<Record<HeartsAct, string>> = { push: 'Users', drop: 'X', calm: 'HeartHandshake', pay: 'Coins', defy: 'Flag', join: 'Flag', buy: 'Coins', waive: 'HeartHandshake' };
const region = (c: WinCtx, city: number): string => (city >= 0 ? cityName(c.s, city, c.lang) : t('hw_border'));
const months = (c: WinCtx, foe: number, city: number, v = 0): number => Math.max(1, Math.round((100 - v) / heartsPace(c.s, foe, city) / 30));
function btn(c: WinCtx, act: HeartsAct): string {
  const { s, esc } = c, x = s.hearts!, no = heartsActBlock(s, act);
  const n = { c: c.name(x.foe), v: c.fmt(heartsCost(s, act)), g: HEARTS_PUSH_GAIN, d: HEARTS_CALM, y: HEARTS_TRUCE / 365, p: Math.round((HEARTS_DEFY - 1) * 100), th: signed(HEARTS_JOIN_THREAT), st: signed(HEARTS_WAIVE_STAB), date: c.fdate(Math.max(x.push ?? 0, x.rest ?? 0)),
    r: signed({ calm: HEARTS_CALM_REL, defy: HEARTS_DEFY_REL, join: HEARTS_JOIN_REL, buy: HEARTS_BUY_REL, waive: HEARTS_WAIVE_REL }[act as 'calm'] ?? 0) };
  return `<button data-cmd="${esc(JSON.stringify({ t: 'hearts', act }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[act]!)}<span>${esc(t('hw_' + act, n))}<small>${esc(t(no === 'gold' ? 'hw_gold' : no === 'wait' ? 'hw_wait' : `hw_${act}_s`, n))}</small></span></button>`;
}
/** Was die Leute überzeugt und was sie abhält. */
function reasons(c: WinCtx, foe: number, city: number): string {
  return `<ul class="rows">${heartsWhy(c.s, foe, city).filter((x) => Math.abs(x.v) >= 0.01).map((x) => `<li class="${x.v > 0 ? 'good' : 'bad'}">${c.icon(x.v > 0 ? 'Check' : 'X')}<span class="grow">${c.esc(t(`hw_w_${x.id}_${x.v > 0 ? 'up' : 'down'}`, { c: c.name(foe) }))}</span></li>`).join('')}</ul>`;
}
const map = (c: WinCtx, foe: number, city: number) => `<img class="planmap" alt="" src="${landMap(c.s, foe, heartsLand(c.s, foe, city), [], c.lang)}">`;
export function heartsHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.hearts, p = s.player;
  if (!s.cities || p < 0) return '';
  if (x) {
    const v = Math.round(x.v), n = { c: c.name(x.foe), city: region(c, x.city), n: months(c, x.foe, x.city, x.v), date: c.fdate(x.rest ?? 0) };
    return `<section class="cold waraim">${map(c, x.foe, x.city)}<h3>${esc(t('hw_at', n))}</h3><div class="heat squeeze" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('hw_v'))}"><i style="left:${v}%"></i></div><div class="heatends"><span>${esc(t('hw_v'))} ${v}${percent()}</span><span>${esc(t((x.rest ?? 0) > s.day ? 'hw_resting' : 'hw_left', n))}</span></div>${reasons(c, x.foe, x.city)}<div class="aims">${x.ask ? '' : btn(c, 'push')}${btn(c, 'drop')}</div></section>`;
  }
  const why = heartsBlock(s, c.sel), near = targetRow(c, fitting(c, false, (y) => heartsBlock(s, y) === '', heartsNear(s)));
  const head = `${why ? `<div class="exhead">${wideArt('woo')}</div>` : ''}<h3>${esc(t('hw'))}</h3><p class="hint">${esc(t('hw_t'))}</p>`;
  // Vor dem ersten Mal und nach jedem Versuch ruht das Werben überall. Das ist der Grund, auch wenn noch kein Land gewählt ist
  const from = Math.max(HEARTS_FROM, s.heartsNext ?? 0);
  if (from > s.day) return `${head}<p class="hint">${esc(t(s.heartsNext ? 'hw_no_rest' : 'hw_soon', { date: c.fdate(from) }))}</p>`;
  if (!near && why) return `${head}<p class="hint">${esc(t('hw_nobody'))}</p>`;
  if (why) return `${head}${near}${why === 'none' ? '' : `<p class="hint">${esc(t('hw_no_' + why, { c: c.name(c.sel) }))}</p>`}`;
  const poor = s.countries[p].treasury < heartsCost(s, 'start'), list = heartsChoices(s, c.sel);
  return `${head}${near}<section class="cold waraim">${map(c, c.sel, list[0])}${reasons(c, c.sel, list[0])}<div class="aims">${list.map((i) => `<button data-cmd="${esc(JSON.stringify({ t: 'hearts', act: 'start', foe: c.sel, city: i }))}" ${poor ? 'disabled' : ''}>${c.icon('HeartHandshake')}<span>${esc(t('hw_go', { city: region(c, i) }))}<small>${esc(t(poor ? 'hw_gold' : 'hw_go_s', { v: c.fmt(heartsCost(s, 'start')), n: months(c, c.sel, i), k: heartsLand(s, c.sel, i).length }))}</small></span></button>`).join('')}</div></section>`;
}
export function heartsCard(c: WinCtx): string {
  const { s, esc } = c, x = s.hearts!, vote = x.ask === 'vote', ratio = power(s, x.foe) / Math.max(1, power(s, s.player));
  const n = { c: c.name(x.foe), city: region(c, x.city), k: heartsLand(s, x.foe, x.city).length, v: (Math.round(ratio * 10) / 10).toLocaleString(c.lang), d: HEARTS_ASK, y: Math.round(HEARTS_REST / 36.5) / 10 };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(vote ? 'vote' : 'of_ultimatum', 'hearts:' + x.ask, x.foe)}<b>${esc(t(vote ? 'hw_vote' : 'hw_protest', n))}</b><p>${esc(t(vote ? 'hw_vote_t' : 'hw_protest_t', n))} ${esc(t(ratio >= 1.1 ? 'hw_strong' : ratio > 1 / 1.1 ? 'hw_even' : 'hw_weak', n))}</p><button class="link" data-a="pick" data-v="${x.foe}">${flag(c, x.foe)}${esc(c.name(x.foe))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.hearts}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_hearts'))}</small></span></button>${(vote ? ['join', 'buy', 'waive'] as const : ['calm', 'pay', 'defy'] as const).map((a) => btn(c, a)).join('')}</div></div>`;
}
export function heartsSituation(c: WinCtx): { cls: string; text: string; w: 'cities'; pg: 'hearts' }[] {
  const x = c.s.hearts;
  return x ? [{ cls: 'good', text: t((x.rest ?? 0) > c.s.day ? 'sit_hw_rest' : 'sit_hw', { city: region(c, x.city), v: Math.round(x.v), n: months(c, x.foe, x.city, x.v), date: c.fdate(x.rest ?? 0) }), w: 'cities', pg: 'hearts' }] : [];
}
