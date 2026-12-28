// Siegziel: die Kurzform für die Kopfzeile und die ausführliche Karte unter „Aufträge“.

import { challengeDef, dayDef, goalContinent, goalProgress, goalYears, hasHighestIncome, isDay, ranking, type GameState } from '../sim';
import { planHtml } from './art';
import { challengeName, challengeText } from './challenge';
import { percent, t } from './i18n';
import { bar, hint, type WinCtx } from './windows';

const pct = (v: number): string => Math.round(v * 100) + percent();

export interface GoalText {
  label: string;
  value: string;
  about: string; // was zu tun ist
  part: number; // Anteil des Weges, 0 bis 1
  short: string; // für schmale Kopfzeilen: nur Platz oder Stand, sonst leer
}
export function goalText(s: GameState, fmt: (v: number) => string): GoalText | null {
  const gp = goalProgress(s);
  if (!gp) return null;
  const g = s.settings.victory, land = gp.type === 'domination' || gp.type === 'continent', wait = Math.max(0, (gp.holdTarget ?? 0) - (gp.hold ?? 0));
  const label = gp.type === 'challenge' ? challengeName(g.id) : t('goal_' + gp.type) + (gp.type === 'continent' ? ' ' + t('cont_' + goalContinent(s, g)) : '');
  let value: string, part = gp.value / Math.max(1e-9, gp.target), short = '';
  if (s.saga?.end) value = t('sg_e_' + s.saga.end);
  else if (gp.type === 'campaign') {
    value = t('sg_chip', { n: gp.chapter }) + (gp.target > 1 ? ` · ${gp.value}/${gp.target}` : '');
  } else if (s.result) value = t(s.result.won ? 'won' : 'lost');
  else if (land && gp.hold) { value = t('prog_hold', { n: fmt(wait) }); part = gp.hold / Math.max(1, gp.holdTarget ?? 1); }
  else if (land) value = t('prog_share', { v: pct(gp.value), t: pct(gp.target) });
  else if (gp.type === 'challenge') {
    const left = fmt(Math.max(0, (gp.until ?? 0) - s.day));
    const goal = gp.target + (isDay(g.id) && ['land', 'gold'].includes(dayDef(g.id).day) ? percent() : '');
    if (challengeDef(g.id)?.rate) value = t('prog_days', { n: left });
    else if (gp.hold) value = t('prog_hold', { n: fmt(wait) });
    else { value = t('prog_challenge', { v: gp.value, t: goal, n: left }); short = t('prog_share', { v: gp.value, t: goal }); }
  } else if (gp.type === 'space') value = t('prog_space', { v: pct(gp.value) });
  else if (gp.type === 'wonders') value = t('prog_wonders', { v: gp.value, t: gp.target });
  else if (gp.type === 'prosperity') value = t('prog_years', { v: fmt(gp.value / 365), t: (gp.target / 365).toFixed(0) });
  else {
    if (gp.rank) short = t('prog_rank', { r: gp.rank });
    value = t('prog_days', { n: fmt(Math.max(0, gp.target - gp.value)) }) + (short && ' · ' + short);
  }
  return { label, value, about: gp.type === 'challenge' ? challengeText(g.id) : t('goalDesc_' + gp.type), part, short };
}

/** Wer gerade vorn liegt, wenn das Ziel ein Wettlauf ist. */
function rivalLine(c: WinCtx): string {
  const { s, fmt } = c, p = s.player, type = s.settings.victory.type;
  if (s.result) return '';
  if (type === 'prosperity') {
    if (hasHighestIncome(s, p)) return t('gc_lead');
    const top = s.countries.filter((k) => k.alive && k.id !== p).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income)[0];
    return top ? t('sit_prosperity', { c: c.name(top.id), v: fmt(s.stats[top.id].income), mine: fmt(s.stats[p].income) }) : '';
  }
  if (type !== 'timeLimit') return '';
  const top = ranking(s)[0];
  return top.id === p ? t('gc_first') : t('gc_top', { c: c.name(top.id) });
}

/** Karte unter „Aufträge“: Ziel, Erklärung und Stand. Die Kampagne hat dafür ihre eigene Seite. */
export function goalHtml(c: WinCtx): string {
  const { s, esc } = c, type = s.settings.victory.type, g = type === 'campaign' || s.player < 0 ? null : goalText(s, c.fmt);
  if (!g) return '';
  const more = rivalLine(c), years = type === 'survival' || type === 'timeLimit' ? ` ${t('gc_until', { date: c.fdate(goalYears(s.settings.victory) * 365) })}` : '';
  return `<h3>${esc(t('gc_h'))}</h3><div class="now pic goalcard">${planHtml(type === 'challenge' ? 'g_timeLimit' : 'g_' + type)}<b>${esc(g.label)}</b><span>${esc(g.value)}</span>${bar(g.part, s.result && !s.result.won ? '' : 'ok')}</div>${hint(c, g.about + years)}${more ? `<p>${esc(more)}</p>` : ''}`;
}
