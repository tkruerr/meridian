// Karte „Die Kasse ist leer“: Wege aus den roten Zahlen, jeder mit seinem Preis.

import { DRY_ACTS, DRY_HOME_STAB, DRY_TAX_STAB, dryBlock, dryHome, dryLeft, dryLender, dryNet, dryRest, dryTax, type DryAct } from '../sim';
import { topicHtml } from './art';
import { percent, t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<DryAct, string> = { rest: 'Tent', home: 'Heart', loan: 'Handshake', tax: 'Coins', wait: 'Hourglass' };
export function dryCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.stats[s.player], left = dryLeft(s), m = dryRest(s), n = dryHome(s).length, l = dryLender(s);
  const title = (a: DryAct) => t(a === 'home' && n === 1 ? 'dry_home1' : a === 'rest' && m === 1 ? 'dry_rest1' : 'dry_' + a, { n: a === 'rest' ? m : n, c: l ? c.name(l.from) : '' });
  const sub = (a: DryAct) => { const no = dryBlock(s, a); return no ? t('dry_no_' + no) : t(`dry_${a}_s`, { v: a === 'home' ? signed(DRY_HOME_STAB) : a === 'tax' ? fmt(dryTax(s)) : a === 'loan' ? fmt(l!.gold) : '', st: signed(DRY_TAX_STAB), r: l ? `${Math.round(l.rate * 100)}${percent()}` : '' }); };
  const btn = (a: DryAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'dry', act: a }))}" ${dryBlock(s, a) ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(a === 'loan' && !l ? t('dry_loan0') : title(a))}<small>${esc(sub(a))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('dry')}<b>${esc(t('dry'))}</b><p>${esc(t(left > 0 ? 'dry_t' : 'dry_t0', { inc: fmt(x.income), up: fmt(x.income - dryNet(s)), n: Math.max(1, Math.round(left)) }))}</p><div class="aims">${DRY_ACTS.filter((a) => a !== (m ? 'home' : 'rest')).map(btn).join('')}</div><p class="hint">${esc(t('dry_until', { date: c.fdate(s.dry!) }))}</p></div>`;
}
