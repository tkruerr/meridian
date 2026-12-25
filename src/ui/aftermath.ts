// Kriegsbericht nach dem Frieden: Zahlen zum Krieg und die Wahl, was das Land daraus macht.

import { AFTER_COST, AFTER_IDS, HOME_SHARE, HOME_STAB, LESSON_XP, MEMORIAL_REL, MEMORIAL_WEARY, PARADE_STAB, PARADE_THREAT, afterBlock, afterCost, afterOutcome } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON = { parade: 'Flag', memorial: 'Landmark', home: 'Heart', lessons: 'GraduationCap' } as const;
const pct = (v: number) => Math.round(v * 100);
export function aftermathCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.aftermath!, how = afterOutcome(x), v = { stab: PARADE_STAB, threat: PARADE_THREAT, weary: pct(MEMORIAL_WEARY), rel: MEMORIAL_REL, men: pct(HOME_SHARE), hs: HOME_STAB, xp: pct(LESSON_XP) };
  const cell = (k: string, val: string, cls = '') => `<div><dt>${esc(t('af_' + k))}</dt><dd class="${cls}">${esc(val)}</dd></div>`;
  const facts = cell('battles', `${x.won} : ${x.lost}`, x.won > x.lost ? 'good' : x.won < x.lost ? 'bad' : '') + cell('land', `${x.cells > 0 ? '+' : x.cells < 0 ? '−' : ''}${fmt(Math.abs(x.cells))}`, x.cells > 0 ? 'good' : x.cells < 0 ? 'bad' : '') + cell('mine', fmt(x.mine)) + cell('theirs', fmt(x.theirs));
  const btns = AFTER_IDS.map((id) => {
    const b = afterBlock(s, id), cost = AFTER_COST[id] ? ` · ${t('afCost', { v: fmt(afterCost(s, id)) })}` : '';
    return `<button data-cmd="${esc(JSON.stringify({ t: 'aftermath', id }))}" ${b ? 'disabled' : ''}>${c.icon(ICON[id])}<span>${esc(t('af_' + id))}<small>${esc(b === 'won' ? t('afOnlyWon') : b === 'gold' ? t('bb_gold') + cost : t('afd_' + id, v) + cost)}</small></span></button>`;
  }).join('');
  return `<div class="offer envoy waraim after" role="dialog">${topicHtml('af_' + how)}<b class="from">${flagHtml(s.countries[x.foe], 'huge')}${esc(t('af_' + how))}</b><p>${esc(t('afText', { c: c.name(x.foe), n: x.days }))}</p><dl class="facts">${facts}</dl><p><strong>${esc(t('afPick'))}</strong></p><div class="aims">${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'aftermath', id: 'none' }))}">${esc(t('afNone'))}</button></div>`;
}
