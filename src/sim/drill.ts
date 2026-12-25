// Manöver im Frieden (nur Spieler): 30 Tage üben alle Landarmeen. Still bringt am meisten Erfahrung, eine Machtprobe schreckt
// Angreifer ab und verärgert die Nachbarn, mit Verbündeten übt auch deren Heer. Ein Kriegsausbruch beendet das Manöver.

import { heatUp } from './cold';
import { addRelation, addThreat, alliesOf } from './diplomacy';
import { enemiesOf } from './state';
import type { DrillKind, GameState } from './types';
import { isFleet } from './units';

export const DRILL_DAYS = 30, DRILL_GAP = 240, DRILL_CAP = 0.5;
/** pay: Tage Einkommen; xp: Erfahrung über das ganze Manöver; awe: so viel stärker wirken wir danach auf mögliche Angreifer. */
export const DRILLS: Record<DrillKind, { pay: number; xp: number; awe: number }> = {
  quiet: { pay: 10, xp: 0.25, awe: 1 },
  show: { pay: 8, xp: 0.12, awe: 1.35 },
  joint: { pay: 14, xp: 0.18, awe: 1.15 },
};
export const DRILL_IDS = Object.keys(DRILLS) as DrillKind[];
export const SHOW_REL = -8, SHOW_THREAT = 5, JOINT_REL = 8;
const SHOW_HEAT = 6; // Startwelt „Kalter Krieg“
const SHOW_FRIEND = 40; // Freunde stören sich nicht an einer Machtprobe

export const drillCost = (s: GameState, id: DrillKind): number => Math.max(0.05, s.stats[s.player].income) * DRILLS[id].pay;
export function drillBlock(s: GameState, id: DrillKind): '' | 'on' | 'wait' | 'war' | 'army' | 'ally' | 'gold' {
  const p = s.player;
  if (s.drill) return 'on';
  if (enemiesOf(s, p).length) return 'war';
  if ((s.drillNext ?? 0) > s.day) return 'wait';
  if (!s.armies.some((a) => a.owner === p && !isFleet(a))) return 'army';
  if (id === 'joint' && !alliesOf(s, p).length) return 'ally';
  return s.countries[p].treasury < drillCost(s, id) ? 'gold' : '';
}
export function startDrill(s: GameState, id: DrillKind): boolean {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p].alive || !Object.keys(DRILLS).includes(id) || drillBlock(s, id)) return false;
  s.countries[p].treasury -= drillCost(s, id);
  s.drill = { id, until: s.day + DRILL_DAYS };
  s.drillNext = s.day + DRILL_GAP;
  if (id === 'show') {
    addThreat(s, p, SHOW_THREAT);
    heatUp(s, SHOW_HEAT);
    for (const n of s.stats[p].neighbors) if (s.relations[p * s.countries.length + n] < SHOW_FRIEND) addRelation(s, p, n, SHOW_REL);
  }
  s.events.push({ type: 'drill', how: 'start', id });
  return true;
}
/** Faktor, um den ein möglicher Angreifer unser Heer nach einem Manöver höher einschätzt. */
export function drillAwe(s: GameState, c: number): number {
  if (c !== s.player) return 1;
  // Schon das laufende Manöver beeindruckt, darum hilft eine Machtprobe auch gegen einen Aufmarsch
  if (s.drill) return DRILLS[s.drill.id].awe;
  return s.drillAwe && s.drillAwe.until > s.day ? DRILLS[s.drillAwe.id].awe : 1;
}

export function drillStep(s: GameState): void {
  const d = s.drill, p = s.player;
  if (s.drillAwe && s.drillAwe.until <= s.day) delete s.drillAwe;
  if (!d || p < 0) return;
  if (!s.countries[p].alive) { delete s.drill; return; }
  if (enemiesOf(s, p).length) { delete s.drill; s.events.push({ type: 'drill', how: 'stop', id: d.id }); return; }
  const allies = alliesOf(s, p), who = new Set(d.id === 'joint' ? [p, ...allies] : [p]), gain = DRILLS[d.id].xp / DRILL_DAYS;
  for (const a of s.armies) if (who.has(a.owner) && !isFleet(a) && !a.rest && (a.xp ?? 0) < DRILL_CAP) a.xp = Math.min(DRILL_CAP, (a.xp ?? 0) + gain);
  if (s.day < d.until) return;
  delete s.drill;
  if (DRILLS[d.id].awe > 1) s.drillAwe = { id: d.id, until: s.day + DRILL_GAP };
  if (d.id === 'joint') for (const x of allies) addRelation(s, p, x, JOINT_REL);
  s.events.push({ type: 'drill', how: 'done', id: d.id });
}
