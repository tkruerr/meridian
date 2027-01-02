// Länderspiel (nur Spieler): Ein Nachbar lädt zum Freundschaftsspiel ein, und es kommt zum Elfmeterschießen. Der Spieler schießt und hält
// abwechselnd. Torwart und Schütze verraten sich oft, aber nicht immer. Verlieren kostet nichts, Freunde werden beide. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { cupRivals } from './cup';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce } from './state';
import type { GameState, KickMatch } from './types';

export const KICK_FIRST = 20, KICK_GAP = 380, KICK_SPREAD = 160, KICK_DAYS = 20, KICK_ROUNDS = 3, KICK_MAX = 5;
export const KICK_STAB = 3, KICK_MOOD = 5, KICK_REL = 6, KICK_REL_LOST = 10, KICK_MIN = -60;
/** Wie oft stimmt, was man sieht: beim fremden Torwart, beim fremden Schützen. */
export const KICK_TELL = [0.65, 0.6] as const;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x2b7, 0x9e3779b1) ^ Math.imul(b + 0x5d3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const kickOpen = (s: GameState): boolean => !!s.kick && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.kick.foe]?.alive && !atWar(s, s.player, s.kick.foe);
/** Schießt gerade der Spieler? Er fängt an, dann geht es abwechselnd. */
export const kickMine = (m: KickMatch): boolean => m.mine.length <= m.theirs.length;
/** go: Ecke, in die der Gegner springt oder schießt, lean: wohin er vorher schaut (0 links, 1 Mitte, 2 rechts). */
export function kickPlan(m: KickMatch): { go: number; lean: number } {
  const n = m.mine.length + m.theirs.length, go = Math.floor(frac(m.seed, n * 7) * 3), odd = frac(m.seed, n * 7 + 1) < KICK_TELL[kickMine(m) ? 0 : 1] ? 0 : 1 + Math.floor(frac(m.seed, n * 7 + 2) * 2);
  return { go, lean: (go + odd) % 3 };
}
const sum = (l: readonly boolean[]): number => l.filter(Boolean).length;
export const kickScore = (m: KickMatch): [number, number] => [sum(m.mine), sum(m.theirs)];
/** Steht der Ausgang fest? Nach drei Runden entscheidet jede weitere, nach fünf ist es ein Unentschieden. */
export function kickOver(m: KickMatch): boolean {
  const [a, b] = kickScore(m), x = m.mine.length, y = m.theirs.length;
  if (x <= KICK_ROUNDS && y <= KICK_ROUNDS && (a > b + KICK_ROUNDS - y || b > a + KICK_ROUNDS - x)) return true;
  return x === y && x >= KICK_ROUNDS && (a !== b || x >= KICK_MAX);
}
export function openKick(s: GameState, foe: number): void {
  const kit = (s.kickKit = s.kickKit === 0 ? 1 : 0); // Stadion und Savanne wechseln sich ab
  s.kick = { ...(kit ? { kit } : {}), foe, until: s.day + KICK_DAYS, seed: s.day * 31 + foe + (s.relSeed ?? 0), mine: [], theirs: [] };
  s.kickNext = s.day + KICK_GAP + jitter(s, 97, KICK_SPREAD);
  began(s, 'kick');
  s.events.push({ type: 'kick', how: 'start', foe, kit });
}
export function kickAt(s: GameState, at: number): boolean {
  if (!kickOpen(s)) return false;
  const m = s.kick!, p = s.player;
  if (at === -1 && !m.mine.length) { delete s.kick; return true; } // höflich abgesagt
  if (at !== 0 && at !== 1 && at !== 2) return false;
  const { go } = kickPlan(m);
  if (kickMine(m)) m.mine.push(at !== go); else m.theirs.push(at !== go);
  if (!kickOver(m)) return true;
  const [a, b] = kickScore(m), how = a > b ? 'won' : a < b ? 'lost' : 'draw';
  delete s.kick;
  addRelation(s, p, m.foe, how === 'won' ? KICK_REL : KICK_REL_LOST);
  if (how === 'won') { addStab(s, p, KICK_STAB); if (s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + KICK_MOOD); }
  s.events.push({ type: 'kick', how, foe: m.foe, a, b, kit: m.kit });
  return true;
}
/** Wer einlädt: ein Nachbar, mit dem schon länger Frieden herrscht (kurz nach einem Krieg spielt niemand Fußball), sonst das Land, das uns am liebsten mag. */
export function kickFoe(s: GameState): number {
  const p = s.player, ok = (c: number) => c !== p && !!s.countries[c]?.alive && !atWar(s, p, c) && !hasTruce(s, p, c) && relation(s, p, c) >= KICK_MIN, near = s.stats[p].neighbors.filter(ok);
  const open = frac(s.day, p + 91) < 0.7 ? cupRivals(s, near) : [], from = open.length ? open : near; // wer noch um den Pokal spielt, will eher die Revanche
  if (near.length) return from[Math.floor(frac(s.day, p) * from.length)];
  return s.countries.map((_, i) => i).filter(ok).sort((a, b) => relation(s, p, b) - relation(s, p, a) || a - b)[0] ?? -1;
}
export function kickStep(s: GameState): void {
  const p = s.player;
  if (s.kick) { if (!kickOpen(s) || s.day > s.kick.until) delete s.kick; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.kickNext ?? KICK_FIRST) || s.day % 5 !== 1 || !adventure(s, 'kick') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || enemiesOf(s, p).length) return;
  const foe = kickFoe(s);
  if (foe >= 0) openKick(s, foe);
}
