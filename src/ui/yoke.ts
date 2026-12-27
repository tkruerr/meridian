// Abrüstungsvertrag: Karte mit den Antworten, solange der Vertrag läuft; wer heimlich aufrüstet, sieht den Verdacht des Siegers steigen.

import { FINE_REL, HEAT_FULL, LOW_DAYS, YOKE_CLAIM, YOKE_KEEP_REL, YOKE_TEAR_REL, YOKE_TEAR_STAB, yokeActs, yokeBlock, yokeCost, yokeTerms, type YokeAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<YokeAct, string> = { keep: 'HeartHandshake', buy: 'Coins', hide: 'Eye', tear: 'Swords', lull: 'Coins', low: 'Hourglass', dare: 'Swords', pay: 'Coins', stand: 'Flag' };
export function yokeCard(c: WinCtx): string {
  const { s, esc, fmt } = c, y = s.yoke!, k = y.card!, who = c.name(y.foe), { until, cap } = yokeTerms(s);
  const n = { c: who, date: c.fdate(until), m: Math.round(cap / 1000), d: YOKE_CLAIM, l: LOW_DAYS, r: signed(YOKE_KEEP_REL), a: signed(YOKE_TEAR_REL), f: signed(FINE_REL), st: signed(YOKE_TEAR_STAB) };
  const btn = (a: YokeAct) => {
    const no = yokeBlock(s, a), v = fmt(yokeCost(s, a));
    return `<button data-cmd="${esc(JSON.stringify({ t: 'yoke', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('yk_' + a))}<small>${esc(no ? t('pe_no_gold', { v }) : t(`yk_${a}_s`, { ...n, v }))}</small></span></button>`;
  };
  const heat = Math.round((100 * (y.heat ?? 0)) / HEAT_FULL), bar = k === 'doubt' ? `<p><b>${esc(t('yk_heat', { c: who, n: heat }))}</b></p>` : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('yoke', 'yoke:' + k, y.foe)}<b>${esc(t('yk_' + k))}</b><p>${esc(t(`yk_${k}_t`, n))}</p>${bar}<div class="aims"><button data-a="film" data-v="${DEAL_FILM.yoke}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_yoke'))}</small></span></button>${yokeActs(s).map(btn).join('')}</div><p class="hint">${esc(t('yk_h_' + k, { date: c.fdate(y.until), c: who }))}</p></div>`;
}
