// Kriegsbericht nach dem Frieden: Zahlen zum Krieg und die Wahl, was das Land daraus macht.

import { AFTER_COST, AFTER_IDS, HOME_SHARE, HOME_STAB, LESSON_XP, MEMORIAL_REL, MEMORIAL_WEARY, PARADE_STAB, PARADE_THREAT, afterBlock, afterCost, afterOutcome, afterShrunk } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { landMap } from './planmap';
import type { WinCtx } from './windows';

const ICON = { parade: 'Flag', memorial: 'Landmark', home: 'Heart', lessons: 'GraduationCap' } as const;
const pct = (v: number) => Math.round(v * 100);
const AFTER_PIC = { won: 'grand:warwon', draw: 'grand:peace2', lost: 'grand:toolate' } as const; // Bild auf der Karte
export function aftermathCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.aftermath!, how = afterOutcome(x), v = { stab: PARADE_STAB, threat: PARADE_THREAT, weary: pct(MEMORIAL_WEARY), rel: MEMORIAL_REL, men: pct(HOME_SHARE), hs: HOME_STAB, xp: pct(LESSON_XP) };
  const cell = (k: string, val: string, cls = '') => `<div><dt>${esc(t('af_' + k))}</dt><dd class="${cls}">${esc(val)}</dd></div>`;
  const facts = cell('battles', `${x.won} : ${x.lost}`, x.won > x.lost ? 'good' : x.won < x.lost ? 'bad' : '') + cell('land', `${x.cells > 0 ? '+' : x.cells < 0 ? '−' : ''}${fmt(Math.abs(x.cells))}`, x.cells > 0 ? 'good' : x.cells < 0 ? 'bad' : '') + cell('mine', fmt(x.mine)) + cell('theirs', fmt(x.theirs));
  // Was gerade nicht geht, steht unten
  const ids = [...AFTER_IDS].sort((a, b) => Number(!!afterBlock(s, a)) - Number(!!afterBlock(s, b)));
  const btns = ids.map((id) => {
    const b = afterBlock(s, id), cost = AFTER_COST[id] ? ` · ${t('afCost', { v: fmt(afterCost(s, id)) })}` : '';
    return `<button data-cmd="${esc(JSON.stringify({ t: 'aftermath', id }))}" ${b ? 'disabled' : ''}>${c.icon(ICON[id])}<span>${esc(t('af_' + id))}<small>${esc(b === 'won' ? t('afOnlyWon') : b === 'gold' ? t('bb_gold') + cost : t('afd_' + id, v) + cost)}</small></span></button>`;
  }).join('');
  // Was der Krieg verschoben hat: fremdes Kernland in deiner Hand und eigenes in der des Gegners
  const gain: number[] = [], loss: number[] = [];
  for (const i of s.landCells) { if (s.owner[i] === s.player && s.core[i] === x.foe) gain.push(i); else if (s.owner[i] === x.foe && s.core[i] === s.player) loss.push(i); }
  const map = gain.length + loss.length ? `<img class="landmap" alt="" src="${landMap(s, x.foe, gain, loss, c.lang)}">` : '';
  const all = (x.now ?? x.size) - x.size, vassal = s.countries[x.foe].alive && s.countries[x.foe].overlord === s.player;
  const note = vassal ? t('afVassal', { c: c.name(x.foe) }) : afterShrunk(x) && x.cells >= 0 ? t('afShrunk', { n: fmt(-all) }) : x.cells < 0 && all > 0 ? t(all === 1 ? 'afGrown1' : 'afGrown', { n: fmt(all) }) : '';
  return `<div class="offer envoy waraim after" role="dialog">${topicHtml('af_' + how, AFTER_PIC[how], x.foe)}<b class="from">${flagHtml(s.countries[x.foe], 'huge')}${esc(t('af_' + how, { c: c.name(x.foe) }))}</b><p>${esc(t('afText', { c: c.name(x.foe), n: x.days }))}${note ? ` ${esc(note)}` : ''}</p><dl class="facts">${facts}</dl>${map}<p><strong>${esc(t('afPick'))}</strong></p><div class="aims">${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'aftermath', id: 'none' }))}">${esc(t('afNone'))}</button></div>`;
}
