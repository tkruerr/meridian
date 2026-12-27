// Karte „Bitte um Durchfahrt“ und der Knopf, mit dem man sich selbst eine gesperrte Meerenge öffnen lässt.

import { FERRY_ACTS, FERRY_REL, ferryFee, isShut, passBlock, passCost, PASS_REL, styleOf, summitName, type FerryAct, type StraitId } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { LOOK } from './summit';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<FerryAct, string> = { fee: 'Coins', wave: 'Hand', block: 'Shield' };
export function ferryCard(c: WinCtx): string {
  const { s, esc } = c, x = s.ferry!, who = summitName(s, x.who), n = { c: c.name(x.who), e: c.name(x.foe), what: t('sz_' + x.id) };
  const btn = (a: FerryAct) => `<button data-cmd="${esc(JSON.stringify({ t: 'ferry', act: a }))}">${c.icon(ICON[a])}<span>${esc(t('fy_' + a))}<small>${esc(t(`fy_${a}_s`, { ...n, v: c.fmt(ferryFee(s)), a: signed(FERRY_REL[a][0]), b: signed(FERRY_REL[a][1]) }))}</small></span></button>`;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('strait', 'ferry:ask', s.ferry!.who)}<b>${esc(t('fy', n))}</b><div class="genline">${portraitHtml(who, LOOK[styleOf(s, x.who)], 4)}<span><b>${esc(who)}</b><small>${flag(c, x.who)}${esc(c.name(x.who))}</small></span></div><p>${esc(t('fy_t', n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.ferry}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_ferry'))}</small></span></button>${FERRY_ACTS.map(btn).join('')}</div></div>`;
}
/** Knopf bei einer Meerenge, die uns versperrt ist. */
export function passHtml(c: WinCtx, id: StraitId): string {
  const { s, esc } = c, why = passBlock(s, id);
  if (!isShut(s, id, s.player) || why === 'none' || why === 'war') return '';
  return `<button data-cmd="${esc(JSON.stringify({ t: 'pass', id }))}" ${why ? 'disabled' : ''}>${c.icon('Ship')}<span>${esc(t('fy_buy', { what: t('sz_' + id), v: c.fmt(passCost(s, id)) }))}<small>${esc(t(why ? 'fy_poor' : 'fy_buy_s', { r: signed(PASS_REL) }))}</small></span></button>`;
}
