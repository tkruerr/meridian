// Karte „Die Kasse ist leer“: Wege aus den roten Zahlen, jeder mit seinem Preis.

import { DRY_HOME_STAB, DRY_TAX_STAB, dryActs, dryBlock, dryHome, dryLeft, dryLender, dryNet, dryRest, dryStretch, dryTax, warbondGold, type DryAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { percent, t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<DryAct, string> = { rest: 'Tent', stretch: 'Hourglass', home: 'Heart', bond: 'HeartHandshake', loan: 'Handshake', tax: 'Coins', wait: 'X' };
export function dryCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.stats[s.player], left = dryLeft(s), net = dryNet(s), gold = s.countries[s.player].treasury, m = dryRest(s), n = dryHome(s).length, l = dryLender(s);
  const title = (a: DryAct) => t(a === 'home' && n === 1 ? 'dry_home1' : a === 'rest' && m === 1 ? 'dry_rest1' : 'dry_' + a, { n: a === 'rest' ? m : n, c: l ? c.name(l.from) : '' });
  const sub = (a: DryAct) => { const no = dryBlock(s, a); return no ? t('dry_no_' + no) : t(`dry_${a}_s`, { v: a === 'stretch' ? fmt(dryStretch(s)) : a === 'home' ? signed(DRY_HOME_STAB) : a === 'tax' ? fmt(dryTax(s)) : a === 'loan' ? fmt(l!.gold) : a === 'bond' ? fmt(warbondGold(s)) : '', st: signed(DRY_TAX_STAB), z: `15${percent()}`, r: l ? `${Math.round(l.rate * 100)}${percent()}` : '' }); };
  const btn = (a: DryAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'dry', act: a }))}" ${dryBlock(s, a) ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(a === 'loan' && !l ? t('dry_loan0') : title(a))}<small>${esc(sub(a))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('dry', 'dry:ask')}<b>${esc(t('dry'))}</b><p>${esc(t(gold >= 0 && left > 60 ? 'dry_t2' : gold >= 0 && left > 0 ? 'dry_t' : net > 0 ? 'dry_t1' : 'dry_t0', { d: fmt(-gold), w: fmt(net), m: Math.ceil(-gold / Math.max(0.001, net) / 30), inc: fmt(x.income), up: fmt(x.income - dryNet(s)), n: Number.isFinite(left) ? Math.max(1, Math.round(left)) : 0 }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.dry}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_dry'))}</small></span></button>${dryActs(s).map(btn).join('')}</div><p class="hint">${esc(t('dry_until', { date: c.fdate(s.dry!) }))}</p></div>`;
}
