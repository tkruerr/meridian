// Goldenes Zeitalter (nur Spieler): Ist das Volk lange rundum zufrieden, setzt der Spieler diese Stimmung für eine Blütezeit
// ein. Sie kostet Stabilität und endet vorzeitig, wenn die Stimmung kippt. Wer sie zu Ende bringt, behält für immer ein Erbe.

import type { Fx } from './mods';
import { asking, quiet } from './pace';
import { addStab } from './realm';
import type { GameState, GoldenId } from './types';

export const GOLDEN_IDS: readonly GoldenId[] = ['trade', 'mind', 'build', 'pride'];
export const GOLDEN_AT = 90, GOLDEN_HOLD = 60, GOLDEN_COST = 25, GOLDEN_DAYS = 540, GOLDEN_BREAK = 50, GOLDEN_ASK = 60, GOLDEN_REST = 540, GOLDEN_AGAIN = 365;
const SLACK = 5; // kleine Schwankungen setzen die Wartezeit nicht zurück
export const GOLDEN_FX: Record<GoldenId, Fx> = { trade: { income: 0.12, trade: 0.4 }, mind: { research: 0.35 }, build: { build: -0.3, income: 0.05 }, pride: { dmg: 0.08, def: 0.08, upkeep: -0.12 } };
export const HEIR_FX: Record<GoldenId, Fx> = { trade: { income: 0.03, trade: 0.1 }, mind: { research: 0.08 }, build: { build: -0.08 }, pride: { dmg: 0.02, def: 0.03 } };

const DRAIN = 10, DRAIN_MORE = 22; // Je länger die Blüte dauert, desto mehr erwarten die Menschen
/** Wie stark die Erwartungen gerade auf die Stabilität drücken. */
export const goldenDrain = (s: GameState): number => (s.golden?.cur ? DRAIN + Math.round(DRAIN_MORE * Math.min(1, 1 - (s.golden.until! - s.day) / GOLDEN_DAYS)) : 0);
const stab = (s: GameState): number => s.countries[s.player].stab ?? 60;
const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export function goldenBlock(s: GameState, id: GoldenId): '' | 'none' | 'busy' | 'had' | 'wait' | 'low' | 'soon' {
  const g = s.golden;
  if (!fit(s) || !GOLDEN_IDS.includes(id)) return 'none';
  if (g?.cur) return 'busy';
  if (g?.done?.includes(id)) return 'had';
  if (s.day < (g?.next ?? 0)) return 'wait';
  if (stab(s) < GOLDEN_AT) return 'low';
  return g?.since !== undefined && s.day >= g.since + GOLDEN_HOLD ? '' : 'soon';
}
/** Liegt die Frage nach einem Goldenen Zeitalter auf dem Tisch? */
export const goldenOpen = (s: GameState): boolean => fit(s) && s.golden?.ask !== undefined && !s.golden.cur && GOLDEN_IDS.some((id) => goldenBlock(s, id) === '');
export function setGolden(s: GameState, id: GoldenId | 'later'): boolean {
  if (id === 'later') {
    if (!goldenOpen(s)) return false;
    delete s.golden!.ask; s.golden!.mute = s.day + GOLDEN_AGAIN;
    return true;
  }
  if (goldenBlock(s, id) !== '') return false;
  const g = (s.golden ??= {});
  delete g.ask; delete g.since; delete g.mute;
  g.cur = id; g.until = s.day + GOLDEN_DAYS;
  addStab(s, s.player, -GOLDEN_COST);
  s.events.push({ type: 'golden', how: 'start', id });
  return true;
}
export function goldenStep(s: GameState): void {
  if (!fit(s)) return;
  const g = s.golden, v = stab(s);
  if (g?.cur) {
    const id = g.cur, won = s.day >= g.until!;
    if (!won && v >= GOLDEN_BREAK) return;
    delete g.cur; delete g.until;
    g.next = s.day + GOLDEN_REST;
    if (won) g.done = [...(g.done ?? []), id];
    s.events.push({ type: 'golden', how: won ? 'won' : 'lost', id });
    return;
  }
  if ((g?.done?.length ?? 0) >= GOLDEN_IDS.length) return;
  if (v < GOLDEN_AT) { if (g && v < GOLDEN_AT - SLACK) { delete g.since; delete g.ask; } return; }
  if (g?.ask !== undefined) { if (s.day >= g.ask) { delete g.ask; g.mute = s.day + GOLDEN_AGAIN; } return; }
  const x = (s.golden ??= {});
  x.since ??= s.day;
  if (s.day - x.since < GOLDEN_HOLD || s.day < (x.next ?? 0) || s.day < (x.mute ?? 0) || !quiet(s)) return;
  x.ask = s.day + GOLDEN_ASK;
  s.events.push({ type: 'golden', how: 'ask' });
  asking(s);
}
/** Laufende Blüte und das Erbe früherer. */
export const goldenFx = (s: GameState): Fx[] => [...(s.golden?.cur ? [GOLDEN_FX[s.golden.cur], { stab: -goldenDrain(s) }] : []), ...(s.golden?.done ?? []).map((id) => HEIR_FX[id])];
