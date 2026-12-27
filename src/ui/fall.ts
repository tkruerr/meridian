// Ein Großreich zerbricht: Karte mit den neuen Ländern und den vier Antworten.

import { FALL_ACTS, fallBlock, fallCost, YOUNG_ANGER, YOUNG_REL, GRAB_DAYS, GRAB_REL, PROP_REL, type FallAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<FallAct, string> = { help: 'HeartHandshake', free: 'Flag', grab: 'Swords', pass: 'Hourglass' };
export function fallCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.fall!, old = c.name(x.holder), young = x.lands.filter((k) => s.countries[k].alive);
  const btn = (a: FallAct) => {
    const no = fallBlock(s, a), v = fmt(fallCost(s, a)), n = { c: old, v, d: GRAB_DAYS, r: signed(a === 'help' ? PROP_REL : a === 'free' ? YOUNG_REL : GRAB_REL), m: signed(YOUNG_ANGER) };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'fall', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('zf_' + a, n))}<small>${esc(no === 'gold' ? t('pe_no_gold', { v }) : no ? t('zf_no_' + no, n) : t(`zf_${a}_s`, n))}</small></span></button>`;
  };
  const who = young.map((m) => `<button class="link" data-a="pick" data-v="${m}">${flag(c, m)}${esc(c.name(m))}</button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('fall', 'fall:ask', s.fall!.holder)}<b>${esc(t('zf', { c: old }))}</b><p>${esc(t('zf_t', { c: old }))}</p><div class="plotters">${who}</div><div class="aims"><button data-a="film" data-v="${DEAL_FILM.fall}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_fall'))}</small></span></button>${FALL_ACTS.map(btn).join('')}</div><p class="hint">${esc(t('zf_h', { date: c.fdate(x.until) }))}</p></div>`;
}
