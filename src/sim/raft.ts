// Der Zoo zieht um (nur Spieler): Ein Räuber, ein Pflanzenfresser und sein Futter müssen über den Fluss, das Boot trägt nur eins davon.
// Allein gelassen frisst der eine den anderen an. Das alte Rätsel in vier Besetzungen. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const RAFT_TRIPS = 15, RAFT_OOPS = 3, RAFT_BEST = 7, RAFT_FIRST = 55, RAFT_GAP = 540, RAFT_SPREAD = 160, RAFT_DAYS = 12, RAFT_STAB = [1, 1, 2, 3] as const, RAFT_MOOD = 3, RAFT_CASTS = 4;
/** Ufer (0 alt, 1 neu) von Räuber, Pflanzenfresser, Futter und Boot */
export type RaftSide = readonly number[];
export const RAFT_START: RaftSide = [0, 0, 0, 0];
/** Wer frisst nach dieser Lage ohne Aufsicht? 0 der Räuber, 1 der Pflanzenfresser, -1 niemand */
export const raftEat = (x: RaftSide): -1 | 0 | 1 => (x[1] === x[3] ? -1 : x[0] === x[1] ? 0 : x[2] === x[1] ? 1 : -1);
/** Was gerade mit ins Boot kann; 3 heißt allein fahren */
export const raftPicks = (x: RaftSide): number[] => [...[0, 1, 2].filter((i) => x[i] === x[3]), 3];
/** Die Lage nach der Fahrt mit dieser Fracht */
export const raftMove = (x: RaftSide, pick: number): number[] => x.map((v, i) => (i === 3 || i === pick ? 1 - v : v));
export const raftHome = (x: RaftSide): boolean => x[0] + x[1] + x[2] === 3;
/** Die nächste Fracht auf dem kürzesten sicheren Weg, 3 heißt allein; -1, wenn alles drüben ist */
export function raftTip(from: RaftSide): number {
  if (raftHome(from)) return -1;
  const by = new Map([[from.join(''), -1]]), line: RaftSide[] = [from];
  for (const x of line) for (const i of raftPicks(x)) {
    const n = raftMove(x, i), k = n.join(''), was = by.get(x.join(''))!, first = was < 0 ? i : was; if (raftEat(n) >= 0) continue;
    if (raftHome(n)) return first; if (!by.has(k)) { by.set(k, first); line.push(n); }
  }
  return -1;
}
export const raftOpen = (s: GameState): boolean => !!s.raft && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openRaft(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'raft'); s.raftCast = ((s.raftCast ?? Math.abs(Math.floor(seed))) + 1) % RAFT_CASTS; s.raft = { until: s.day + RAFT_DAYS, cast: s.raftCast, side: [...RAFT_START], trips: 0, oops: 0 }; s.raftNext = s.day + RAFT_GAP + jitter(s, 311, RAFT_SPREAD); s.events.push({ type: 'raft', how: 'start' });
}
/** 3: alles drüben ohne Missgeschick, 2: mit einem oder nach Umwegen, 1: gerade noch, 0: Der große Kahn musste helfen */
export const raftScore = (home: boolean, trips: number, oops: number): number => (!home ? 0 : oops > 1 ? 1 : oops || trips > RAFT_BEST + 2 ? 2 : 3);
/** pick: Fracht 0 bis 2, 3 allein, -1 den Pflegern überlassen. Wird jemand angeknabbert, zählt die Fahrt, aber alle kehren zurück. */
export function raftGo(s: GameState, pick: number): boolean {
  if (!raftOpen(s)) return false;
  const x = s.raft!; if (pick === -1) { delete s.raft; return true; }
  if (!raftPicks(x.side).includes(pick)) return false;
  const next = raftMove(x.side, pick); x.trips++; if (raftEat(next) >= 0) x.oops++; else x.side = next;
  const home = raftHome(x.side); if (!home && x.oops < RAFT_OOPS && x.trips < RAFT_TRIPS) return true;
  const n = raftScore(home, x.trips, x.oops); delete s.raft; addStab(s, s.player, RAFT_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + RAFT_MOOD);
  s.events.push({ type: 'raft', how: 'done', n: Math.max(1, n) });
  return true;
}
export function raftStep(s: GameState): void {
  const p = s.player;
  if (s.raft) { if (!raftOpen(s) || s.day > s.raft.until) delete s.raft; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.raftNext ?? RAFT_FIRST) || s.day % 5 !== 3 || !adventure(s, 'raft') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.coup?.night) return;
  openRaft(s);
}
