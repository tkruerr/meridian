// Abhilfe per Klick für die Warnungen unter „Lage“: Rohstoffe einkaufen, das Land beruhigen, die Kasse sanieren.
// Jeder Vorschlag ist eine Liste von Befehlen, die sich jetzt auch wirklich ausführen lassen.

import { canRally, rallyCost, type Command } from './actions';
import { RALLY_AMOUNT } from './balance';
import { resPrice } from './cities';
import { relation } from './diplomacy';
import { creditsOf, loanBlock, loanRate, loanSum, shaky } from './loan';
import { WONDERS, stability, COURSES, TAX } from './mods';
import { OCC, foreignShare, occOf } from './occupation';
import { PROJECTS, canBuild, projectCost } from './projects';
import { canCourse, courseCost, stabTarget } from './realm';
import { massed, restBlock } from './rest';
import { enemiesOf } from './state';
import { RES_BUDGET } from './tech';
import { MINE_MAX, mineBlock, mineCost } from './mine';
import { MAX_IMPORTS, goodsBlock, surplus } from './trade';
import type { ProjectId, GameState, Res } from './types';
import { WONDER_DAYS, rivalDone, wonderBlock, wonderCost } from './wonders';
import { neighborRisk } from './advice';

export interface Remedy { id: string; cmds: Command[]; v: number; cost: number; n: number }

/** Einkauf gegen den Mangel: bei den Ländern mit dem größten Überschuss. null: niemand liefert, oder es wäre zu teuer. */
export function buyRemedy(s: GameState, p: number): Remedy | null {
  const st = s.stats[p], cmds: Command[] = [];
  let cost = 0, room = MAX_IMPORTS - (s.trades ?? []).filter((t) => t.b === p && t.r >= 0).length;
  for (const r of [0, 1, 2] as Res[]) {
    let need = -surplus(s, p, r);
    if (need <= 0) continue;
    const price = resPrice(s, r);
    const sellers = s.countries.filter((c) => goodsBlock(s, c.id, p, r, false) === '').sort((a, b) => surplus(s, b.id, r) - surplus(s, a.id, r) || relation(s, p, b.id) - relation(s, p, a.id) || a.id - b.id);
    for (const c of sellers) for (let k = surplus(s, c.id, r); k > 0 && need > 0 && room > 0; k--) {
      // Nahrung geht vor: Hunger kostet mehr als ein kleines Minus in der Kasse
      if (r !== 0 && st.upkeep + cost + price > st.income) break;
      cmds.push({ t: 'deal', target: c.id, r, sell: false });
      cost += price; need--; room--;
    }
  }
  return cmds.length ? { id: 'buy', cmds, v: 0, cost, n: cmds.length } : null;
}

/** Verkauft, was übrig ist, an Länder in Not, die besten Freunde zuerst. `keep` Einheiten je Rohstoff bleiben als Reserve im Land.
 * Seltene Erden verkauft nur der Spieler selbst, denn sie beschleunigen die Forschung. `cost` ist negativ: Gold am Tag. */
export function sellRemedy(s: GameState, p: number, keep = 0): Remedy | null {
  const cmds: Command[] = [], took = new Map<number, number>();
  let gain = 0;
  if (!s.countries[p]?.alive) return null;
  for (const r of [0, 1, 2] as Res[]) {
    let left = surplus(s, p, r) - keep;
    if (left <= 0) continue;
    const buyers = s.countries.filter((c) => goodsBlock(s, p, c.id, r, true) === '').sort((a, b) => relation(s, p, b.id) - relation(s, p, a.id) || a.id - b.id);
    for (const c of buyers) {
      const room = MAX_IMPORTS - (s.trades ?? []).filter((t) => t.b === c.id && t.r >= 0).length - (took.get(c.id) ?? 0), n = Math.min(left, room, -surplus(s, c.id, r));
      for (let k = 0; k < n; k++) { cmds.push({ t: 'deal', target: c.id, r, sell: true }); gain += resPrice(s, r); }
      if (n > 0) { left -= n; took.set(c.id, (took.get(c.id) ?? 0) + n); }
    }
  }
  return cmds.length ? { id: 'sell', cmds, v: 0, cost: -gain, n: cmds.length } : null;
}

/** Verkauft niemand, hilft das eigene Land: So viele Vorkommen ausbauen, wie fehlen und wie die Kasse hergibt. */
export function mineRemedy(s: GameState, p: number): Remedy | null {
  const cmds: Command[] = [], price = mineCost(s, p);
  let gold = s.countries[p].treasury;
  for (const r of [0, 1, 2] as Res[]) {
    if (mineBlock(s, p, r) !== '') continue;
    let room = MINE_MAX * new Set(s.deposits!.filter(([x, c]) => x === r && s.owner[c] === p).map(([, c]) => c)).size - s.deposits!.filter(([x, c]) => x === r && s.owner[c] === p).length;
    for (let need = -surplus(s, p, r); need > 0 && room > 0 && gold >= price; need--, room--) { cmds.push({ t: 'mine', r }); gold -= price; }
  }
  return cmds.length ? { id: 'mine', cmds, v: 0, cost: price * cmds.length, n: cmds.length } : null;
}

/** Was hebt die Stabilität am meisten? v: so viele Punkte steigt der Zielwert. */
export function calmRemedy(s: GameState, p: number, min = 55): Remedy | null {
  const k = s.countries[p], st = s.stats[p], list: Remedy[] = [];
  const add = (id: string, cmd: Command, v: number, cost = 0) => { if (Math.round(v) >= 3) list.push({ id, cmds: [cmd], v: Math.round(v), cost, n: 1 }); };
  const tax = k.tax ?? 0;
  if (tax > -1 && (k.nextPolicy ?? 0) <= s.day && k.treasury > 0 && st.upkeep < 0.85 * st.income) add('tax', { t: 'tax', v: tax - 1 }, (TAX[tax - 1].stab ?? 0) - (TAX[tax].stab ?? 0));
  if (s.cities && (k.occ ?? 'normal') !== 'autonomy' && (k.nextOcc ?? 0) <= s.day) add('occ', { t: 'occ', id: 'autonomy' }, (OCC.autonomy.stab - occOf(s, p).stab) * Math.min(1, 2 * foreignShare(s, p)));
  if (canRally(s, p)) add('rally', { t: 'rally' }, 30 * Math.min(RALLY_AMOUNT, k.weary ?? 0), rallyCost(s, p));
  if ((k.course ?? 'balance') !== 'welfare' && canCourse(s, p, 'welfare')) add('course', { t: 'course', id: 'welfare' }, (COURSES.welfare.stab ?? 0) - (COURSES[k.course ?? 'balance'].stab ?? 0), courseCost(s, p));
  // Beruhigt sich das Land schon von selbst, ist nichts zu tun
  if (stabTarget(s, p).value >= min) return null;
  return list.sort((a, b) => b.v - a.v)[0] ?? null;
}

/** Zu viel Ausgaben: im Frieden das Heer in die Kaserne, sonst höhere Steuern, wenn das Land ruhig genug ist. */
export function purseRemedy(s: GameState, p: number): Remedy | null {
  const k = s.countries[p], tax = k.tax ?? 0;
  const n = enemiesOf(s, p).length || (p === s.player && massed(s)) ? 0 : s.armies.filter((a) => a.owner === p && restBlock(s, a) === '').length;
  const rest: Remedy | null = n ? { id: 'rest', cmds: [{ t: 'rest', on: true }], v: 0, cost: 0, n } : null;
  const up = tax < 1 && (k.nextPolicy ?? 0) <= s.day && (k.stab ?? 60) >= 50 && stabTarget(s, p).value >= 50;
  // Neben einem viel stärkeren Nachbarn bleibt das Heer lieber wach, solange Steuern reichen
  if (!up || (rest && !neighborRisk(s, p))) return rest;
  return { id: 'raise', cmds: [{ t: 'tax', v: tax + 1 }], v: Math.round(((TAX[tax + 1].income ?? 0) - (TAX[tax].income ?? 0)) * 100), cost: 0, n: 1 };
}

export const SPEND_LOANS = 3; // mehr Schuldner auf einmal schlägt die Lage nicht vor
export const SPEND_DAYS = 45; // ab so vielen Tagen Einkommen in der Kasse liegt Gold brach
const PROJECT_ORDER: readonly ProjectId[] = ['trade', 'reform', 'academy', 'fortress', 'levy'];
const WONDER_FIRST = ['expo', 'canal']; // bringen selbst wieder Gold
export interface Spend { id: 'research' | 'project' | 'wonder' | 'loan'; what: string; target: number; cmds: Command[]; cost: number; gain: number }
/** Wohin mit dem übrigen Gold? Forschung, ein Großprojekt, ein Weltwunder, zuletzt ein Kredit mit Zinsen. */
export function bestSpend(s: GameState, p: number, only?: readonly Spend['id'][]): Spend | null {
  const may = (id: Spend['id']) => !only || only.includes(id);
  const k = s.countries[p], st = s.stats[p], inc = Math.max(0.05, st.income);
  if (!s.cities || k.treasury < SPEND_DAYS * inc || enemiesOf(s, p).length) return null;
  const b = k.resBudget ?? 0;
  if (may('research') && k.research && b < RES_BUDGET.length - 1 && st.upkeep + (RES_BUDGET[b + 1].cost - RES_BUDGET[b].cost) * inc < 0.85 * inc) return { id: 'research', what: '', target: -1, cmds: [{ t: 'resBudget', level: b + 1 }], cost: (RES_BUDGET[b + 1].cost - RES_BUDGET[b].cost) * inc, gain: Math.round((RES_BUDGET[b + 1].f / RES_BUDGET[b].f - 1) * 100) };
  const pr = PROJECT_ORDER.find((x) => may('project') && PROJECTS.includes(x) && canBuild(s, p, x));
  if (pr) return { id: 'project', what: pr, target: -1, cmds: [{ t: 'build', project: pr }], cost: projectCost(s, p), gain: 0 };
  // Kein Wunder, das ein anderer sicher früher fertig hat: Dann wäre das Gold weg
  const w = WONDERS.filter((x) => may('wonder') && wonderBlock(s, p, x.id) === '' && rivalDone(s, p, x.id) > s.day + WONDER_DAYS).sort((x, y) => Number(WONDER_FIRST.includes(y.id)) - Number(WONDER_FIRST.includes(x.id)))[0];
  if (w) return { id: 'wonder', what: w.id, target: -1, cmds: [{ t: 'wonder', id: w.id }], cost: wonderCost(s, p), gain: 0 };
  if (!may('loan') || creditsOf(s, p).length >= SPEND_LOANS) return null;
  let best: Spend | null = null;
  for (const c of s.countries) for (const size of [2, 1, 0]) {
    if (c.id === p || !c.alive || stability(s, c.id) < 50 || relation(s, p, c.id) < 0 || shaky(s, c.id) || enemiesOf(s, c.id).length || loanBlock(s, p, c.id, size) !== '') continue;
    const sum = loanSum(s, c.id, size), gain = sum * loanRate(s, p, c.id, size);
    if (sum > 0.5 * k.treasury || (best && gain <= best.gain)) continue;
    best = { id: 'loan', what: '', target: c.id, cmds: [{ t: 'lend', target: c.id, size }], cost: sum, gain };
  }
  return best && best.gain >= 5 * inc ? best : null;
}
