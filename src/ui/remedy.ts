// Abhilfe per Klick für die Warnungen unter „Lage“: Rohstoffe einkaufen, das Land beruhigen, die Kasse sanieren.
// Jeder Vorschlag ist eine Liste von Befehlen, die sich jetzt auch wirklich ausführen lassen.

import { COURSES, MAX_IMPORTS, OCC, RALLY_AMOUNT, TAX, canCourse, canRally, courseCost, enemiesOf, foreignShare, goodsBlock, occOf, rallyCost, relation, resPrice, restBlock, stabTarget, surplus, type Command, type GameState, type Res } from '../sim';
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

/** Was hebt die Stabilität am meisten? v: so viele Punkte steigt der Zielwert. */
export function calmRemedy(s: GameState, p: number): Remedy | null {
  const k = s.countries[p], st = s.stats[p], list: Remedy[] = [];
  const add = (id: string, cmd: Command, v: number, cost = 0) => { if (Math.round(v) >= 3) list.push({ id, cmds: [cmd], v: Math.round(v), cost, n: 1 }); };
  const tax = k.tax ?? 0;
  if (tax > -1 && (k.nextPolicy ?? 0) <= s.day && k.treasury > 0 && st.upkeep < 0.85 * st.income) add('tax', { t: 'tax', v: tax - 1 }, (TAX[tax - 1].stab ?? 0) - (TAX[tax].stab ?? 0));
  if (s.cities && (k.occ ?? 'normal') !== 'autonomy' && (k.nextOcc ?? 0) <= s.day) add('occ', { t: 'occ', id: 'autonomy' }, (OCC.autonomy.stab - occOf(s, p).stab) * Math.min(1, 2 * foreignShare(s, p)));
  if (canRally(s, p)) add('rally', { t: 'rally' }, 30 * Math.min(RALLY_AMOUNT, k.weary ?? 0), rallyCost(s, p));
  if ((k.course ?? 'balance') !== 'welfare' && canCourse(s, p, 'welfare')) add('course', { t: 'course', id: 'welfare' }, (COURSES.welfare.stab ?? 0) - (COURSES[k.course ?? 'balance'].stab ?? 0), courseCost(s, p));
  // Beruhigt sich das Land schon von selbst, ist nichts zu tun
  if (stabTarget(s, p).value >= 55) return null;
  return list.sort((a, b) => b.v - a.v)[0] ?? null;
}

/** Zu viel Ausgaben: im Frieden das Heer in die Kaserne, sonst höhere Steuern, wenn das Land ruhig genug ist. */
export function purseRemedy(s: GameState, p: number): Remedy | null {
  const k = s.countries[p], tax = k.tax ?? 0;
  const n = enemiesOf(s, p).length ? 0 : s.armies.filter((a) => a.owner === p && restBlock(s, a) === '').length;
  const rest: Remedy | null = n ? { id: 'rest', cmds: [{ t: 'rest', on: true }], v: 0, cost: 0, n } : null;
  const up = tax < 1 && (k.nextPolicy ?? 0) <= s.day && (k.stab ?? 60) >= 50 && stabTarget(s, p).value >= 50;
  // Neben einem viel stärkeren Nachbarn bleibt das Heer lieber wach, solange Steuern reichen
  if (!up || (rest && !neighborRisk(s, p))) return rest;
  return { id: 'raise', cmds: [{ t: 'tax', v: tax + 1 }], v: Math.round(((TAX[tax + 1].income ?? 0) - (TAX[tax].income ?? 0)) * 100), cost: 0, n: 1 };
}
