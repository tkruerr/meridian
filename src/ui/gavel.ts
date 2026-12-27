// Karte zur Versteigerung: das Stück, die Gesichter der Mitbieter und drei Knöpfe. Dazu die Liste der ersteigerten Stücke im Staatsfenster.

import { GAVEL_ACTS, GAVEL_SHARE, gavelBlock, gavelCost, gavelMood, gavelShare, LOTS, type GavelAct } from '../sim';
import { topicHtml } from './art';
import { HALL_FILM } from './sale';
import { percent, t } from './i18n';
import { moodPortrait } from './portrait';
import { flag, fxText, type WinCtx } from './windows';

const ICON: Record<GavelAct, string> = { bid: 'Hand', jump: 'ArrowUp', pass: 'X' };
const FACE = { calm: 0.9, think: -0.2, sweat: -0.9, stone: 0, out: -0.5 } as const;
export function gavelCard(c: WinCtx): string {
  const { s, esc, fmt } = c, g = s.gavel!, share = Math.round(GAVEL_SHARE * 100) + percent();
  const rows = g.bids.map((b) => {
    const m = gavelMood(s, b);
    return `<li class="${m === 'out' ? 'gone' : g.lead === b.c ? 'lead' : ''}">${moodPortrait('gvl' + s.countries[b.c].tag, 'trade', FACE[m], m === 'sweat')}<b>${flag(c, b.c)}<span>${esc(c.name(b.c))}</span></b><small>${esc(t('gvl_' + m))}</small>${g.lead === b.c ? `<em>${esc(t('gvl_leads', { v: fmt(g.price) }))}</em>` : ''}</li>`;
  }).join('');
  const btn = (a: GavelAct) => {
    const no = gavelBlock(s, a), v = a === 'pass' ? fmt(gavelShare(s)) : fmt(gavelCost(s, a));
    return `<button data-cmd="${esc(JSON.stringify({ t: 'gavel', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('gvl_do_' + a, { v }))}<small>${esc(no ? t('pe_no_gold', { v }) : t('gvl_do_' + a + '_s', { v, n: share }))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim gavel" role="dialog">${topicHtml('gavel', 'play:gavel')}<b>${esc(t('gvl', { lot: t('lot_' + g.lot) }))}</b><p>${esc(t(g.turn ? 'gvl_now' : 'gvl_t', { v: fmt(g.price) }))} ${esc(g.turn ? '' : t('lot_' + g.lot + '_t'))}</p><p class="good">${esc(t('gvl_fx', { fx: fxText(LOTS[g.lot]) }))}</p><ul class="bidders">${rows}</ul><div class="aims"><button data-a="film" data-v="${HALL_FILM}">${c.icon('Play')}<span>${esc(t('aku_go'))}<small>${esc(t('aku_go_s'))}</small></span></button>${GAVEL_ACTS.map(btn).join('')}</div><p class="hint">${esc(t('gvl_rule'))}</p></div>`;
}
export function lotsHtml(c: WinCtx): string {
  const { s, esc } = c;
  return s.lots?.length ? `<section class="cold"><h3>${esc(t('gvl_have'))}</h3>${s.lots.map((id) => `<p><b>${esc(t('lot_' + id))}</b> <span class="good">${esc(fxText(LOTS[id] ?? {}))}</span></p>`).join('')}</section>` : '';
}
