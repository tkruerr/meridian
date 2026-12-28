// Missionen: drei laufende Aufträge für den Spieler mit Belohnung. Sie zeigen nebenbei alle Systeme des Spiels.
// Auswahl ohne Zufallsstrom der Simulation, damit KI und Kriege unverändert bleiben.

import { talkHint } from './mediate';
import { counter } from './counters';
import { power } from './ai-diplomacy';
import { STRAIT_IDS, straitOwner, straitsOf } from './strait';
import { alliesOf, vassalsOf } from './diplomacy';
import { pactsOf } from './trade';
import type { GameState, Mission } from './types';
import { addMen } from './volunteers';

export const MISSION_SLOTS = 3;
interface Def { id: string; reward: 'gold' | 'men' | 'research' | 'stab'; goal: (s: GameState, p: number, lvl: number) => number; now: (s: GameState, p: number) => number; delta?: boolean; when?: (s: GameState, p: number) => boolean }
const coastal = (s: GameState, p: number) => (s.stats[p].cityCount ?? 0) > 0;

export const MISSIONS: readonly Def[] = [
  { id: 'tech', reward: 'gold', goal: (_s, _p, l) => 2 + Math.min(3, l), now: (s, p) => s.countries[p].techs?.length ?? 0, delta: true, when: (s, p) => (s.countries[p].techs?.length ?? 0) < 28 },
  { id: 'build', reward: 'gold', goal: (_s, _p, l) => 2 + l, now: (s) => counter(s, 'built'), delta: true, when: coastal },
  { id: 'income', reward: 'research', goal: (s, p) => s.stats[p].income * 1.25, now: (s, p) => s.stats[p].income },
  { id: 'army', reward: 'gold', goal: (s, p) => Math.ceil(s.stats[p].armies * 1.3) + 1, now: (s, p) => s.stats[p].armies },
  { id: 'stab', reward: 'men', goal: () => 75, now: (s, p) => s.countries[p].stab ?? 60, when: (s, p) => (s.countries[p].stab ?? 60) < 70 },
  { id: 'pacts', reward: 'gold', goal: () => 2, now: (s, p) => pactsOf(s, p).length, when: (s, p) => pactsOf(s, p).length < 2 },
  { id: 'ally', reward: 'research', goal: (s, p) => alliesOf(s, p).length + 1, now: (s, p) => alliesOf(s, p).length, when: (s, p) => alliesOf(s, p).length < 3 && s.countries[p].overlord < 0 },
  { id: 'cells', reward: 'men', goal: (s, p, l) => Math.max(10, Math.min(150, Math.round(s.stats[p].cells * 0.1))) + 5 * l, now: (s) => counter(s, 'cells'), delta: true, when: (s) => s.day > 200 },
  { id: 'battles', reward: 'men', goal: (_s, _p, l) => 2 + l, now: (s) => counter(s, 'battles'), delta: true, when: (s) => s.day > 200 },
  { id: 'pocket', reward: 'men', goal: () => 1, now: (s) => counter(s, 'pockets'), delta: true, when: (s, p) => s.wars.some((w) => w.a === p || w.b === p) },
  { id: 'ops', reward: 'men', goal: (_s, _p, l) => 2 + l, now: (s) => counter(s, 'ops'), delta: true, when: (s, p) => s.wars.some((w) => w.a === p || w.b === p) },
  { id: 'treaty', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'treaties') + counter(s, 'ultimata'), delta: true, when: (s) => s.day > 200 },
  { id: 'cities', reward: 'gold', goal: (_s, _p, l) => 2 + l, now: (s) => counter(s, 'cities'), delta: true, when: (s) => s.day > 200 },
  { id: 'general', reward: 'men', goal: () => 1, now: (s) => counter(s, 'generals'), delta: true, when: (s, p) => s.armies.some((a) => a.owner === p && !a.gen) },
  { id: 'spy', reward: 'research', goal: () => 1, now: (s) => counter(s, 'spy'), delta: true },
  { id: 'votes', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'votes'), delta: true, when: (s) => s.day > 150 },
  { id: 'wedge', reward: 'stab', goal: () => 1, now: (s) => counter(s, 'wedges'), delta: true, when: (s) => !!s.wedge },
  { id: 'forge', reward: 'research', goal: () => 1, now: (s) => counter(s, 'designs'), delta: true, when: (s, p) => s.day > 120 && !s.forge && s.countries[p].treasury > 10 * s.stats[p].income },
  { id: 'mediate', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'mediated'), delta: true, when: (s) => !!talkHint(s) },
  { id: 'convoy', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'convoys'), delta: true, when: (s) => !!s.convoy },
  { id: 'bubble', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'gains'), delta: true, when: (s) => !!s.bubble && s.bubble.crash - s.day > 60 },
  { id: 'squeeze', reward: 'gold', goal: () => 1, now: (s) => counter(s, 'squeezes'), delta: true, when: (s, p) => s.day > 300 && s.countries[p].overlord < 0 && !s.wars.some((w) => w.a === p || w.b === p) },
  { id: 'wonder', reward: 'stab', goal: (s, p) => (s.countries[p].wonders?.length ?? 0) + 1, now: (s, p) => s.countries[p].wonders?.length ?? 0, when: (s) => s.day > 1000 },
  { id: 'strait', reward: 'gold', goal: (s, p) => straitsOf(s, p).length + 1, now: (s, p) => straitsOf(s, p).length, when: (s, p) => s.day > 400 && s.countries[p].overlord < 0 && STRAIT_IDS.some((id) => s.stats[p].neighbors.includes(straitOwner(s, id)) && power(s, straitOwner(s, id)) < 0.8 * power(s, p)) },
  { id: 'vassal', reward: 'gold', goal: (s, p) => vassalsOf(s, p).length + 1, now: (s, p) => vassalsOf(s, p).length, when: (s, p) => s.day > 700 && s.countries[p].overlord < 0 },
];
export const missionDef = (id: string): Def => MISSIONS.find((m) => m.id === id)!;
export function missionProgress(s: GameState, m: Mission): { have: number; goal: number } {
  const now = missionDef(m.id).now(s, s.player);
  return { have: Math.max(0, Math.min(m.goal, now - m.from)), goal: m.goal };
}
export const missionGold = (s: GameState): number => Math.max(1, s.stats[s.player].income) * 45;

function mix(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function draw(s: GameState): Mission | null {
  const p = s.player, have = new Set(s.missions!.map((m) => m.id)), lvl = Math.floor((s.missionsDone ?? 0) / 6);
  const pool = MISSIONS.filter((d) => !have.has(d.id) && (!d.when || d.when(s, p)) && d.id !== s.lastMission);
  if (!pool.length) return null;
  const d = (s.missionsDone ?? 0) === 0 && s.missions!.length < 2 ? pool[s.missions!.length] ?? pool[0] : pool[Math.floor(mix(s.day * 13 + s.missions!.length, p + 41 + (s.relSeed ?? 0)) * pool.length)];
  return { id: d.id, goal: d.goal(s, p, lvl), from: d.delta ? d.now(s, p) : 0 };
}
export function missionStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) return;
  s.missions ??= [];
  const k = s.countries[p];
  for (const m of [...s.missions]) {
    const { have, goal } = missionProgress(s, m);
    if (have < goal) continue;
    const { reward } = missionDef(m.id);
    if (reward === 'gold') k.treasury += missionGold(s);
    else if (reward === 'men') addMen(k, s.stats[p].manpowerCap * 0.2);
    else if (reward === 'research') { if (k.research) k.research.left = Math.max(0, k.research.left - k.research.total * 0.5); }
    else k.stab = Math.min(100, (k.stab ?? 60) + 15);
    s.missions.splice(s.missions.indexOf(m), 1);
    s.missionsDone = (s.missionsDone ?? 0) + 1;
    s.lastMission = m.id;
    s.events.push({ type: 'mission', id: m.id, reward });
  }
  while (s.missions.length < MISSION_SLOTS) { const m = draw(s); if (!m) break; s.missions.push(m); }
}
/** Eine Mission gegen eine andere tauschen (einmal alle 60 Tage). */
export function swapMission(s: GameState, i: number): boolean {
  if (!s.missions?.[i] || (s.missionSwap ?? 0) > s.day) return false;
  s.lastMission = s.missions[i].id;
  s.missions.splice(i, 1);
  s.missionSwap = s.day + 60;
  missionStep(s);
  return true;
}
