// Rat zur laufenden Aufgabe der Kampagne: woran es gerade hakt, und Knöpfe, die gleich helfen.

import { atWar, canImproveRelations, FRIEND, improveCost, LIGHT_STAB, relation, sagaProgress, SEIZE_STAB, spyCost, stabTarget, WARY, type Command, type GameState } from '../sim';
import { calmRemedy, purseRemedy } from '../sim/remedy';
import { t } from './i18n';
import type { WinCtx } from './windows';

const SPY = ['trace', 'spies', 'bait', 'throne', 'scent', 'proof', 'hunt', 'vigil'], CALM: Record<string, number> = { vow: SEIZE_STAB, seize: SEIZE_STAB, court: SEIZE_STAB, light: LIGHT_STAB, stand: LIGHT_STAB };
const PALS: Record<string, number> = { witness: WARY, echo: WARY, hunt: WARY, pact: FRIEND, swing: FRIEND }, NEAR = 3;
/** Die Länder, die der verlangten Beziehung am nächsten sind. */
export function nearest(s: GameState, min: number): number[] {
  const p = s.player;
  return s.countries.filter((c) => c.alive && c.id !== p && c.overlord !== p && !atWar(s, p, c.id) && relation(s, p, c.id) < min && !s.alliances.some((a) => (a.a === p && a.b === c.id) || (a.b === p && a.a === c.id)))
    .sort((a, b) => relation(s, p, b.id) - relation(s, p, a.id) || a.id - b.id).slice(0, NEAR).map((c) => c.id);
}
type AidCtx = Pick<WinCtx, 's' | 'esc' | 'fmt' | 'name' | 'icon' | 'fdate'>;
export function sagaAid(c: AidCtx): string {
  const { s, esc, fmt } = c, q = sagaProgress(s), p = s.player, k = s.countries[p], st = s.stats[p];
  if (!q) return '';
  const say: string[] = [], act: string[] = [], cmd = (icon: string, label: string, x: Command) => act.push(`<button data-cmd="${esc(JSON.stringify(x))}">${c.icon(icon)}${esc(label)}</button>`);
  if (SPY.includes(q.id) && k.treasury < spyCost(s, p)) {
    const army = st.upkeep > 0.7 * st.income, fix = purseRemedy(s, p);
    say.push(t(army ? 'sg_brokeArmy' : 'sg_broke', { v: fmt(spyCost(s, p)) }));
    if (fix) cmd(fix.id === 'rest' ? 'Users' : 'Coins', t('sg_do_' + fix.id, { n: fix.n, v: fix.v }), fix.cmds[0]);
  }
  const need = CALM[q.id], now = Math.floor(k.stab ?? 60);
  if (need) {
    const goal = stabTarget(s, p), worst = goal.parts.filter((x) => x.v < 0).sort((a, b) => a.v - b.v)[0];
    if (now < need || goal.value < need) say.push(t(goal.value < need ? 'sg_calmLow' : 'sg_calmSoon', { v: now, z: need, t: Math.round(goal.value) }) + (goal.value < need && worst ? ' ' + t('sg_calmWhy', { p: t('sp_' + worst.key), v: worst.v }) : ''));
    const fix = calmRemedy(s, p, need);
    if (fix) cmd('Heart', t('sg_do_' + fix.id, { v: fix.v, g: fmt(fix.cost) }), fix.cmds[0]);
  }
  const min = PALS[q.id], list = min ? nearest(s, min) : (q.id === 'calm' || q.id === 'handshake') && s.countries[s.saga!.foe]?.alive ? [s.saga!.foe] : [];
  if (list.length) {
    const wait = k.nextImprove > s.day;
    say.push(t(min ? 'sg_closest' : 'sg_foeNow', { v: relation(s, p, list[0]) }) + ' ' + t(wait ? 'sg_visitWait' : 'sg_visit', { v: fmt(improveCost(s, p)), date: c.fdate(k.nextImprove) }));
    for (const id of list) { const r = Math.round(relation(s, p, id)); act.push(`<button data-a="improve" data-v="${id}" ${canImproveRelations(s, p, id) ? '' : 'disabled'}>${c.icon('Heart')}${esc(`${c.name(id)} ${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r)}`)}</button>`); }
  }
  return (say.length ? `<p class="hint">${esc(say.join(' '))}</p>` : '') + (act.length ? `<div class="row">${act.join('')}</div>` : '');
}
