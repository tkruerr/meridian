// Antwort auf Weltereignisse (nur Spieler): Seuche, Dürre oder Aufschwung treffen alle, aber jeder entscheidet selbst,
// wie er damit umgeht. Die Wirkung hält, solange das Ereignis läuft; Kosten und Folgen treten sofort ein.

import { addRelation, addThreat } from './diplomacy';
import type { Fx } from './mods';
import { addStab } from './realm';
import { updateStats } from './state';
import type { GameState, WorldEventKind } from './types';

/** `cost` in Tagen Einkommen (negativ: Einnahme), `rel` Beziehung zu allen Nachbarn. */
export interface Answer { id: string; cost?: number; fx?: Fx; stab?: number; rel?: number; threat?: number }
export const ANSWERS: Record<WorldEventKind, readonly Answer[]> = {
  crisis: [{ id: 'spend', cost: 35, fx: { income: 0.12, stab: 4 } }, { id: 'save', fx: { upkeep: -0.25, build: 0.15 }, stab: -5 }],
  plague: [{ id: 'close', fx: { regen: 0.8, income: -0.06 } }, { id: 'open', fx: { income: 0.07, regen: -0.3 }, stab: -5 }],
  boom: [{ id: 'build', fx: { build: -0.25 } }, { id: 'feast', cost: 10, fx: { stab: 10 } }],
  oilshock: [{ id: 'ration', fx: { oil: -0.4, speed: -0.1 } }, { id: 'drill', cost: 20, fx: { trade: 0.4, oil: -0.15 } }],
  drought: [{ id: 'relief', cost: 25, fx: { food: 0.5, stab: 3 } }, { id: 'share', cost: 20, rel: 12, stab: -3 }],
  breakthrough: [{ id: 'labs', cost: 25, fx: { research: 0.25 } }, { id: 'apply', fx: { income: 0.06, research: -0.1 } }],
  pirates: [{ id: 'convoy', cost: 15, fx: { income: 0.05, fleet: 0.15 } }, { id: 'raid', cost: -30, rel: -10, threat: 5 }],
};
export const ANSWER_DAYS = 60;

export const answersFor = (s: GameState): readonly Answer[] => (s.worldEvent ? ANSWERS[s.worldEvent.kind] : []);
/** Läuft ein Ereignis, das den Spieler betrifft und auf das er noch nicht geantwortet hat? */
export function answerOpen(s: GameState): boolean {
  const w = s.worldEvent, p = s.player;
  return !!w && !!s.cities && w.from !== undefined && !w.answer && p >= 0 && s.countries[p].alive && !s.exile && s.day <= w.from + ANSWER_DAYS && (w.kind !== 'boom' || w.continent === s.countries[p].continent);
}
export const answerGold = (s: GameState, a: Answer): number => (a.cost ?? 0) * Math.max(0.05, s.stats[s.player].income);
export function answerEvent(s: GameState, id: string): boolean {
  if (!answerOpen(s)) return false;
  const w = s.worldEvent!, p = s.player, k = s.countries[p];
  if (id === 'none') { w.answer = 'none'; return true; }
  const a = ANSWERS[w.kind].find((x) => x.id === id);
  if (!a) return false;
  const gold = answerGold(s, a);
  if (gold > 0 && k.treasury < gold) return false;
  k.treasury -= gold;
  w.answer = id;
  if (a.stab) addStab(s, p, a.stab);
  if (a.threat) addThreat(s, p, a.threat);
  if (a.rel) for (const n of s.stats[p].neighbors) if (s.countries[n].alive) addRelation(s, p, n, a.rel);
  s.events.push({ type: 'answer', kind: w.kind, id });
  updateStats(s);
  return true;
}
export function answerFx(s: GameState): Fx | undefined {
  const w = s.worldEvent;
  return w?.answer ? ANSWERS[w.kind].find((x) => x.id === w.answer)?.fx : undefined;
}
