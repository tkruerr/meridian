// Der beste Kopf im Geheimdienst (nur Spieler): sammelt mit jedem gelungenen Auftrag Erfahrung, meldet sich auf halbem
// Weg und fragt, wie weit er gehen soll. Fliegt er auf, entscheidet der Spieler über sein Schicksal.

import { addRelation } from './diplomacy';
import { mods } from './mods';
import { addStab } from './realm';
import { NAMES } from './units';
import type { CaughtAct, GameState, SpyTurn } from './types';

export const AGENT_XP = 0.04, AGENT_MAX = 5; // Erfolgschance je gelungenem Auftrag, höchstens fünfmal
export const ASK_BEFORE = 25; // so viele Tage vor dem Ende kommt die Nachricht
export const TURN_POWER: Record<SpyTurn, number> = { safe: 0.5, stay: 1, deep: 1.75 };
export const TURN_ODDS: Record<SpyTurn, number> = { safe: 0.35, stay: 0, deep: -0.18 };
export const CAUGHT_DAYS = 40, RANSOM_DAYS = 18, RANSOM_REL = 12, FREE_REL = -15, FREE_WIN = 6, FREE_LOSE = -6;

function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x51ed, 0x9e3779b1) ^ Math.imul(b + 0x2f6b, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0xc2b2ae3d);
  return (h ^ (h >>> 13)) >>> 0;
}
const live = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
function recruit(s: GameState, n: number): void {
  const names = NAMES[s.countries[s.player].continent];
  s.agent = { name: names[hash(s.player * 31 + n, 9) % names.length], xp: 0, n };
}
export const agentBonus = (s: GameState, c: number): number => (c === s.player && s.agent && !s.agent.caught ? AGENT_XP * Math.min(AGENT_MAX, s.agent.xp) : 0);
export const missionOdds = (s: GameState): number => TURN_ODDS[s.agent?.turn ?? 'stay'];
export const missionPower = (s: GameState): number => TURN_POWER[s.agent?.turn ?? 'stay'];
export function missionStart(s: GameState): void {
  if (!s.agent) recruit(s, 0);
  delete s.agent!.turn; delete s.agent!.ask;
}
export function missionEnd(s: GameState, ok: boolean, by: number): void {
  const a = s.agent;
  if (!a) return;
  delete a.ask; delete a.turn;
  if (a.caught) return; // der Auftrag lief über Ersatz, während er in Haft sitzt
  if (ok) { a.xp++; return; }
  a.caught = { by, until: s.day + CAUGHT_DAYS };
  s.events.push({ type: 'agent', how: 'caught', name: a.name, by });
}
export const turnOpen = (s: GameState): boolean => live(s) && !!s.agent?.ask && !!s.countries[s.player].spy;
export function setTurn(s: GameState, turn: SpyTurn): boolean {
  if (!turnOpen(s) || !(turn in TURN_POWER)) return false;
  s.agent!.turn = turn;
  delete s.agent!.ask;
  if (turn === 'safe') s.countries[s.player].spy!.done = s.day + 1;
  return true;
}
export const caughtOpen = (s: GameState): boolean => live(s) && !!s.agent?.caught;
export const ransomCost = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * RANSOM_DAYS;
export const freeChance = (s: GameState): number => Math.max(0.15, Math.min(0.85, 0.45 + 0.06 * Math.min(AGENT_MAX, s.agent!.xp) + mods(s, s.player).spy - mods(s, s.agent!.caught!.by).spyDef));
export function settleCaught(s: GameState, act: CaughtAct): boolean {
  if (!caughtOpen(s)) return false;
  const a = s.agent!, { by } = a.caught!, k = s.countries[s.player], { name } = a;
  let how: 'ransom' | 'deny' | 'freed' | 'failed';
  if (act === 'ransom') {
    if (k.treasury < ransomCost(s)) return false;
    k.treasury -= ransomCost(s);
    addRelation(s, s.player, by, RANSOM_REL);
    how = 'ransom';
  } else if (act === 'free') {
    how = (hash(s.day, a.n + by) % 1000) / 1000 < freeChance(s) ? 'freed' : 'failed';
    addRelation(s, s.player, by, FREE_REL);
    addStab(s, s.player, how === 'freed' ? FREE_WIN : FREE_LOSE);
  } else if (act === 'deny') how = 'deny';
  else return false;
  if (how === 'deny' || how === 'failed') recruit(s, a.n + 1); else delete a.caught;
  s.events.push({ type: 'agent', how, name, by });
  return true;
}
export function agentStep(s: GameState): void {
  const a = s.agent;
  if (!a || !live(s)) return;
  // Gibt es das Land nicht mehr, sind auch die Gefängnisse offen
  if (a.caught && !s.countries[a.caught.by].alive) { s.events.push({ type: 'agent', how: 'freed', name: a.name, by: a.caught.by }); delete a.caught; }
  if (a.caught && s.day > a.caught.until) settleCaught(s, 'deny');
  const m = s.countries[s.player].spy;
  if (m && !a.caught && !a.turn && !a.ask && m.done - s.day === ASK_BEFORE) {
    a.ask = s.day;
    s.events.push({ type: 'agent', how: 'ask', name: a.name, by: m.target });
  }
}
