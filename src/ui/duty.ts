// Zollpolitik im Handelsfenster: drei Kurse mit ihrer Wirkung und dem, was jeder für dich am Tag ausmachen würde.

import { DUTY, DUTY_DAYS, dutyGain, dutyOf, pactsOf, type Duty } from '../sim';
import { planHtml } from './art';
import { percent, t } from './i18n';
import { cmdBtn, hint, signed, type WinCtx } from './windows';

const ALL: Duty[] = [-1, 0, 1], pct = (v: number): string => signed(Math.round(v * 100)) + percent();
/** Wirkung eines Kurses in Worten. */
export function dutyText(d: Duty): string {
  const x = DUTY[d], out: string[] = [];
  if (x.pact) out.push(t('du_pact', { v: pct(x.pact) }));
  if (x.city) out.push(t('du_city', { v: pct(x.city) }));
  if (x.goods) out.push(t('du_goods', { v: pct(x.goods) }));
  if (x.income) out.push(t('du_income', { v: pct(x.income) }));
  if (x.rel) out.push(t('du_rel', { v: signed(x.rel) }));
  return out.join(', ') || t('fxNone');
}
/** Kleiner Vermerk hinter einem Handelspartner, der anders als normal verzollt. */
export function dutyTag(c: WinCtx, o: number): string {
  const d = dutyOf(c.s, o);
  return d ? ` <span class="fx ${d < 0 ? 'good' : 'bad'}">${c.esc(t('du_' + d))}</span>` : '';
}
export function dutyHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player, now = dutyOf(s, p), next = s.countries[p].nextDuty ?? 0, wait = next > s.day ? t('policyWait', { date: c.fdate(next) }) : '';
  const btns = ALL.map((d) => {
    const v = d === now ? 0 : dutyGain(s, p, d), sum = Math.abs(v) < 0.005 ? '' : ` <b class="${v > 0 ? 'good' : 'bad'}">${esc(t('du_day', { v: (v > 0 ? '+' : '−') + fmt(Math.abs(v)) }))}</b>`;
    return cmdBtn(c, `${planHtml('duty_' + d)}<span><b>${esc(t('du_' + d))}</b><small>${esc(dutyText(d))}${sum}</small></span>`, { t: 'duty', v: d }, d === now ? '' : wait, '', 'opt', d === now);
  }).join('');
  const walls = pactsOf(s, p).filter((x) => dutyOf(s, x.a === p ? x.b : x.a) === 1).length;
  return `<h3>${esc(t('du'))}</h3><div class="row duty">${btns}</div>${hint(c, t('du_hint', { n: DUTY_DAYS }) + (walls ? ' ' + t('du_walls', { n: walls }) : '') + (wait ? ' ' + wait : ''))}`;
}
