// Geistesblitze zum Greifen nah: Welche offene Bedingung lässt sich mit einem Befehl erfüllen, und wie viele Tage Forschung spart das?
// Genannt wird nur, was bald dran ist: die laufende Forschung, die Warteliste und alles, was höchstens einen Zwischenschritt entfernt ist.

import { investCost, type Command } from './actions';
import { bestPact } from './advice';
import { BUILD_DAYS, buildBlock, buildCost, citiesOf } from './cities';
import { INSIGHT_INTERVAL, INSIGHT_SHARE, INSIGHTS, headStart, insightProgress } from './insight';
import { hasTech, researchRate, techCost, techPath } from './tech';
import { TECHS } from './techtree';
import type { BuildingId, GameState } from './types';
import { canPlan, planned } from './worklist';

export const SPARK_TOP = 3, SPARK_STEPS = 2, SPARK_MIN = 10; // so viele Vorschläge, so viele fehlende Stufen höchstens, so viele Tage Ersparnis mindestens
export const SPARK_PAY = 0.35; // Tage Einkommen, die ein gesparter Forschungstag dem Minister wert ist, wie bei den Bauplänen
/** what: Art des Befehls; days: gesparte Tage Forschung; cost: Gold für alles, was noch fehlt; need: so viele Schritte fehlen. */
export interface Spark { id: string; what: 'build' | 'invest' | 'pact' | 'tax' | 'budget'; b?: BuildingId; days: number; cost: number; need: number; cmd: Command }

const BUILT: Record<string, BuildingId> = { artillery: 'fort', mech: 'factory', industry: 'factory', automation: 'factory', education: 'university', health: 'barracks', digital: 'university', ai: 'university', navy: 'port', flight: 'barracks' };

/** Der günstigste Bau dieser Art: sofort, sonst auf der Bauliste. */
function site(s: GameState, p: number, b: BuildingId): { cmd: Command; cost: number; ready: number } | null {
  let best: { cmd: Command; cost: number; ready: number } | null = null, top = Infinity;
  for (const i of citiesOf(s, p)) {
    const now = buildBlock(s, p, i, b) === '';
    if (!now && !canPlan(s, i, b)) continue;
    const cost = buildCost(s, p, i, b), v = cost * (now ? 1 : 4);
    if (v < top) { top = v; best = { cmd: now ? { t: 'city', city: i, b } : { t: 'plan', city: i, b }, cost, ready: BUILD_DAYS + 60 * (s.cities![i].b[b] ?? 0) }; }
  }
  return best;
}

/** Die lohnendsten Geistesblitze für den Spieler, der beste zuerst. */
export function sparks(s: GameState, most = SPARK_TOP): Spark[] {
  const p = s.player, k = s.countries[p];
  if (p < 0 || !k?.alive || !s.cities) return [];
  const inc = Math.max(0.05, s.stats[p].income), have = insightProgress(s, p), out: (Spark & { v: number })[] = [];
  const time = (points: number, id: string): number => points / Math.max(0.01, researchRate(s, p, id));
  // Wann die laufende und die vorgemerkten Technologien fertig werden: Danach nützt der Geistesblitz nichts mehr
  const end = new Map<string, number>();
  let at = 0;
  if (k.research) end.set(k.research.id, (at = time(k.research.left, k.research.id)));
  for (const id of k.resQueue ?? []) if (INSIGHTS[id] && !end.has(id)) end.set(id, (at += time(techCost(s, id) * (1 - headStart(s, p, id)), id)));
  for (const { id } of TECHS) {
    if (hasTech(s, p, id) || k.insights?.includes(id)) continue;
    if (!end.has(id) && techPath(s, p, id).length > 2) continue;
    const b = BUILT[id], { have: got, goal } = have[id];
    let need = goal - got, x: { what: Spark['what']; cmd: Command; cost: number; ready: number } | null = null;
    if (b) {
      need -= citiesOf(s, p).reduce((n, i) => n + (s.cities![i].job?.b === b ? 1 : 0) + planned(s, i, b), 0); // was im Bau ist, kommt von allein
      const y = need > 0 && need <= SPARK_STEPS ? site(s, p, b) : null;
      if (y) x = { what: 'build', ...y, cost: y.cost * need };
    } else if (id === 'agrar' && need > 0 && (k.nextInvest ?? 0) <= s.day && k.treasury >= investCost(s, p)) x = { what: 'invest', cmd: { t: 'invest' }, cost: investCost(s, p), ready: 0 };
    else if (id === 'trade' && need > 0 && need <= SPARK_STEPS) { const c = bestPact(s, p); if (c >= 0) x = { what: 'pact', cmd: { t: 'pact', target: c }, cost: 0, ready: 0 }; }
    else if (id === 'welfare' && need > 0 && (k.nextPolicy ?? 0) <= s.day) x = { what: 'tax', cmd: { t: 'tax', v: -1 }, cost: 0, ready: 0 };
    else if (id === 'satellite' && need > 0) x = { what: 'budget', cmd: { t: 'resBudget', level: 2 }, cost: 0, ready: 0 };
    if (!x) continue;
    const days = Math.floor(Math.min(time(techCost(s, id) * INSIGHT_SHARE, id), (end.get(id) ?? Infinity) - x.ready - INSIGHT_INTERVAL));
    if (days < SPARK_MIN) continue;
    out.push({ id, what: x.what, ...(b ? { b } : {}), days, cost: x.cost, need, cmd: x.cmd, v: (days * (end.has(id) ? 2 : 1)) / (x.cost / inc + 10) });
  }
  return out.sort((q, w) => w.v - q.v).slice(0, most).map(({ v: _, ...x }) => x);
}
/** Was der Forschungsminister selbst bauen lässt: nur, wenn die gesparte Zeit den Preis wert ist. */
export const sparkCounsel = (s: GameState): Spark | null =>
  sparks(s, 9).find((x) => x.cmd.t === 'city' && x.cost <= x.days * SPARK_PAY * Math.max(0.05, s.stats[s.player].income)) ?? null;
