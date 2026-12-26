// Was aus einer Verschwörung gegen den Spieler wird (plot.ts): erst ein gemeinsamer Krieg, beim nächsten Mal eine
// Handelssperre, danach bezahlte Aufstände, dann wieder Krieg. Eine abgewehrte Koalition zerbricht: Die Welt traut sich
// jahrelang keine neue zu. Ohne Zufallsstrom.

import { canDeclareWar, declareWar } from './actions';
import { INTEGRATE_DAYS, THREAT_COALITION, UNREST_DAYS } from './balance';
import { conquered } from './crisis';
import { relation } from './diplomacy';
import type { Fx } from './mods';
import { plotStep } from './plot';
import { addStab } from './realm';
import { atWar } from './state';
import type { GameState, PlotKind } from './types';

export const PLOT_KINDS: readonly PlotKind[] = ['war', 'ban', 'stir'];
export const COAL_KEEP = 0.9; // so viel Land muss man behalten, damit die Koalition als abgewehrt gilt
export const COAL_THREAT = 30, COAL_STAB = 6, COAL_CALM = 1095, COAL_LOST = 540;
export const BAN_DAYS = 365, BAN_BASE = 0.05, BAN_EACH = 0.03, BAN_MAX = 0.2, BAN_THREAT = 30, STIR_LANDS = 3, STIR_SHARE = 0.15;

/** Eroberte Länder, die sich aufwiegeln lassen. Große sind zu gut bewacht: Ein einzelner Aufstand soll das Reich nicht halbieren. */
function lands(s: GameState): number[] {
  const size = new Map<number, number>();
  for (const i of s.landCells) if (s.owner[i] === s.player) size.set(s.core[i], (size.get(s.core[i]) ?? 0) + 1);
  return (conquered(s).get(s.player) ?? []).filter((x) => s.countries[x].unrestUntil === undefined && size.get(x)! <= STIR_SHARE * s.stats[s.player].cells).slice(0, STIR_LANDS);
}
/** Was die nächste Koalition versucht. Ohne eroberte Völker lässt sich niemand aufwiegeln. */
export function plotKind(s: GameState): PlotKind {
  const k = PLOT_KINDS[(s.coal?.n ?? 0) % PLOT_KINDS.length];
  return k === 'stir' && !lands(s).length ? 'ban' : k;
}
export const banLoss = (n: number): number => Math.min(BAN_MAX, BAN_BASE + BAN_EACH * n);
export const banFx = (s: GameState): Fx | undefined => (s.ban ? { income: -banLoss(s.ban.members.length) } : undefined);

function strike(s: GameState, ids: number[], kind: PlotKind): void {
  const p = s.player, c = (s.coal ??= { n: 0, beat: 0 });
  c.n++;
  if (kind === 'ban') {
    s.ban = { until: s.day + BAN_DAYS, members: ids };
    s.plotNext = s.day + BAN_DAYS + COAL_LOST;
    s.events.push({ type: 'coal', how: 'ban', n: ids.length });
  } else if (kind === 'stir') {
    const list = lands(s);
    for (const x of list) {
      const k = s.countries[x];
      k.fellOn = Math.max(k.fellOn!, s.day - Math.floor(INTEGRATE_DAYS / 2));
      k.unrestUntil = s.day + UNREST_DAYS;
      k.unrestFrom = p;
      s.events.push({ type: 'unrest', country: x, from: p, until: k.unrestUntil });
    }
    s.warVersion++;
    s.plotNext = s.day + COAL_LOST;
    s.events.push({ type: 'coal', how: 'stir', n: list.length });
  } else {
    const foes = ids.filter((id) => canDeclareWar(s, id, p));
    for (const id of foes) { s.events.push({ type: 'coalition', country: id, against: p }); declareWar(s, id, p); }
    if (foes.length) { c.foes = foes; c.cells = s.stats[p].cells; }
  }
}
export function coalitionStep(s: GameState): void {
  const p = s.player;
  if (p < 0) return;
  const kind = s.plot?.kind ?? 'war', ids = plotStep(s);
  if (ids.length) strike(s, ids, kind);
  const c = s.coal, b = s.ban;
  if (c?.foes && !c.foes.some((x) => s.countries[x].alive && atWar(s, x, p))) {
    const won = s.countries[p].alive && s.stats[p].cells >= COAL_KEEP * (c.cells ?? 0);
    delete c.foes; delete c.cells;
    s.plotNext = s.day + (won ? COAL_CALM : COAL_LOST);
    if (won) {
      c.beat++;
      // Unter die Grenze, sonst käme sofort die nächste
      s.countries[p].threat = Math.max(0, Math.min(s.countries[p].threat - COAL_THREAT, THREAT_COALITION - 10));
      addStab(s, p, COAL_STAB);
    }
    s.events.push({ type: 'coal', how: won ? 'broken' : 'over', n: c.beat });
  }
  if (b) {
    b.members = b.members.filter((x) => s.countries[x].alive && s.countries[x].overlord !== p && relation(s, x, p) < 0);
    if (!b.members.length || s.day >= b.until || s.countries[p].threat < BAN_THREAT) { delete s.ban; s.events.push({ type: 'coal', how: 'free', n: 0 }); }
  }
}
