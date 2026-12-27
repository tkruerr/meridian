// Putsch: Karte mit den Gerüchten, Nacht der Entscheidung, Abschnitt im Staatsfenster und Zeile unter „Lage“.

import { COUP_ACTS, COUP_SAFE, COUPS, coupBlock, coupChance, coupCost, coupGuard, coupNight, coupOpen, coupDeal, DEAL_STAB, JUNTA_FX, type CoupAct, type CoupNight } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { bar, fxText, type WinCtx } from './windows';

const ICON: Record<CoupAct | CoupNight, string> = { pay: 'Coins', medal: 'Medal', shuffle: 'ArrowLeftRight', watch: 'Eye', radio: 'Megaphone', guard: 'Shield', deal: 'Handshake' };
const pct = (v: number): number => Math.round(v * 100);
const row = (c: WinCtx, act: CoupAct | CoupNight, sub: string, off = false): string => `<button data-cmd="${c.esc(JSON.stringify({ t: 'coup', act }))}" ${off ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${c.esc(t('pu_' + act))}<small>${c.esc(sub)}</small></span></button>`;
const acts = (c: WinCtx): string => `<div class="aims">${COUP_ACTS.filter((a) => coupBlock(c.s, a) !== 'done').map((a) => {
  const gold = coupCost(c.s, a);
  return row(c, a, `${t('pu_s_' + a, { n: COUPS[a].v })}${gold ? ` ${t('pu_gold', { v: c.fmt(gold) })}` : ''}`, coupBlock(c.s, a) !== '');
}).join('')}</div>`;
const gauge = (c: WinCtx): string => { const x = c.s.coup!; return `<p><b>${c.esc(t('pu_v', { v: Math.floor(x.v), n: COUP_SAFE }))}</b></p>${bar(x.v / COUP_SAFE, x.v < COUP_SAFE * 0.6 ? 'low' : '')}`; };
export function coupCard(c: WinCtx): string {
  const { esc } = c, x = c.s.coup!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('coup', 'coup:ask')}<b>${esc(t('pu'))}</b><p>${esc(t('pu_t', { date: c.fdate(x.until), n: COUP_SAFE }))}</p>${gauge(c)}<div class="aims"><button data-a="film" data-v="${DEAL_FILM.coup}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_coup'))}</small></span></button></div>${acts(c)}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'coup', act: 'later' }))}">${esc(t('pu_later'))}</button></div>`;
}
export function coupNightCard(c: WinCtx): string {
  const { s, esc } = c;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('coupNight', 'coup:ask')}<b>${esc(t('pu_night'))}</b><p>${esc(t('pu_night_t'))}</p><div class="aims">${
    row(c, 'radio', t('pu_s_radio', { n: pct(coupChance(s, 'radio')) }))}${
    row(c, 'guard', t('pu_s_guard', { n: pct(coupChance(s, 'guard')), v: pct(coupGuard(s)) }))}${
    row(c, 'deal', t('pu_s_deal', { v: c.fmt(coupDeal(s)), n: -DEAL_STAB }))}</div><p class="hint">${esc(t('pu_lose', { fx: fxText(JUNTA_FX) }))}</p></div>`;
}
export function coupHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (s.junta !== undefined && s.junta > s.day) return `<section class="cold waraim"><h3>${esc(t('pu_junta'))}</h3><p class="bad">${esc(t('pu_junta_t', { date: c.fdate(s.junta), fx: fxText(JUNTA_FX) }))}</p></section>`;
  return coupOpen(s) ? `<section class="cold waraim"><h3>${esc(t('pu'))}</h3><p>${esc(t('pu_now', { date: c.fdate(s.coup!.until), n: COUP_SAFE }))}</p>${gauge(c)}${acts(c)}</section>` : '';
}
export function coupSituation(c: WinCtx): { cls: string; text: string; w: 'state'; pg: 'rule' }[] {
  const { s } = c, at = { w: 'state', pg: 'rule' } as const;
  if (coupNight(s)) return [];
  if (coupOpen(s)) return [{ cls: 'bad', text: t('sit_pu', { v: Math.floor(s.coup!.v), n: COUP_SAFE, date: c.fdate(s.coup!.until) }), ...at }];
  return s.junta !== undefined && s.junta > s.day ? [{ cls: 'bad', text: t('sit_pu_junta', { date: c.fdate(s.junta) }), ...at }] : [];
}
