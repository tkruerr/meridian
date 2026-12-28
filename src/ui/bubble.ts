// Börsenfieber: Karte beim Start und bei Warnzeichen, Abschnitt im Handelsfenster mit Kursverlauf, Zeile in der Lage.

import { bubbleBlock, bubbleOn, bubbleSigns, bubbleWorth, guardCost, SLUMP, SLUMP_DAYS, slumpLoss, stakeCost, STAKES, type BubbleAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<BubbleAct, string> = { buy: 'Coins', guard: 'Shield', sell: 'Download', half: 'Scale', wait: 'Eye' };
/** Kursverlauf seit dem Start als Linie; die gestrichelte Linie ist der Startkurs. */
export function chart(line: number[], label: string): string {
  const W = 300, H = 70, hi = Math.max(1.2, ...line), lo = Math.min(0.9, ...line), x = (i: number) => (line.length < 2 ? 0 : (i / (line.length - 1)) * W), y = (v: number) => H - 4 - ((v - lo) / (hi - lo)) * (H - 8);
  const pts = line.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="kurs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${label}"><line x1="0" x2="${W}" y1="${y(1)}" y2="${y(1)}"/><polygon points="0,${H} ${pts} ${W},${H}"/><polyline points="${pts}"/></svg>`;
}
function body(c: WinCtx, acts: BubbleAct[]): string {
  const { s, esc, fmt } = c, x = s.bubble!, worth = bubbleWorth(s), signs = bubbleSigns(s), up = Math.round((x.price - 1) * 100), own = x.paid - (x.back ?? 0);
  const n = { v: fmt(stakeCost(s)), g: fmt(guardCost(s)), w: fmt(worth), h: fmt(worth / 2), k: x.buys, max: STAKES, l: Math.round(SLUMP * 100), m: Math.round(SLUMP_DAYS / 30) };
  const btns = acts.map((a) => {
    const no = bubbleBlock(s, a);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'bubble', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t(a === 'buy' && x.buys ? 'bu_more' : 'bu_' + a))}<small>${esc(no === 'gold' ? t('pe_no_gold', { v: a === 'buy' ? n.v : n.g }) : no === 'full' ? t('bu_full_' + a) : t(`bu_${a}_s`, n))}</small></span></button>`;
  }).join('');
  const have = x.parts > 0 ? `<p>${esc(t('bu_have', { w: fmt(worth), p: fmt(x.paid) }))} <b class="${worth >= own ? 'good' : 'bad'}">${signed(Math.round(((worth + (x.back ?? 0)) / x.paid - 1) * 100))}${percent()}</b></p>` : '';
  return `${x.line.length < 3 ? '' : chart(x.line, esc(t('bu_chart', { n: signed(up) })))}<p class="hint">${esc(t('bu_chart', { n: signed(up) }))} <span class="${signs ? 'bad' : ''}">${esc(t(signs === 1 ? 'bu_sign1' : signs ? 'bu_signs' : 'bu_sign0', { n: signs }))}</span></p>${have}<div class="aims">${btns}</div>`;
}
export function bubbleCard(c: WinCtx): string {
  const { s, esc } = c, x = s.bubble!, n = { idea: t('bi_' + x.idea) }, inn = x.parts > 0;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('bubble', x.parts > 0 ? 'bubble:in' : 'bubble:ask')}<b>${esc(t(inn ? 'bu_warn' : 'bu', n))}</b><p>${esc(t(inn ? 'bu_warn_t' : 'bu_t', n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.bubble}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_bubble'))}</small></span></button></div>${body(c, inn ? ['sell', 'half', 'wait'] : ['buy', 'guard', 'wait'])}${inn ? '' : `<p class="hint">${esc(t('bu_where'))}</p>`}</div>`;
}
export function bubbleHtml(c: WinCtx): string {
  if (!bubbleOn(c.s)) return '';
  const x = c.s.bubble!;
  return `<section class="cold waraim"><h3>${c.esc(t('bu', { idea: t('bi_' + x.idea) }))}</h3>${body(c, x.parts > 0 ? ['buy', 'half', 'sell', 'guard'] : ['buy', 'guard'])}</section>`;
}
export function bubbleSituation(c: WinCtx): { cls: string; text: string; w: 'trade'; pg: 'money' }[] {
  const { s } = c, x = s.bubble;
  if (s.slump && slumpLoss(s, s.player)) return [{ cls: 'bad', text: t('sit_slump', { n: Math.round(SLUMP * 100), date: c.fdate(s.slump.until) }), w: 'trade', pg: 'money' }];
  if (!x || !bubbleOn(s)) return [];
  const signs = bubbleSigns(s), v = { idea: t('bi_' + x.idea), n: signed(Math.round((x.price - 1) * 100)), k: signs, w: c.fmt(bubbleWorth(s)) };
  return [{ cls: signs && x.parts ? 'bad' : '', text: t(x.parts ? 'sit_bu_in' : 'sit_bu', v) + (signs ? ' ' + t(signs === 1 ? 'bu_sign1' : 'bu_signs', { n: signs }) : ''), w: 'trade', pg: 'money' }];
}
