// Drachenduell (nur Spieler, mit ausgewachsenem Drachen): Ein anderes Land hat auch einen Drachen und fordert ihn heraus. Spucken schlägt Rempeln, Rempeln schlägt
// Ausweichen, Ausweichen schlägt Spucken. Vor jeder Runde verrät der Gegner sich ein wenig, meistens stimmt das. Der Lieblingszug eines Drachen trifft doppelt.
// Freundschaftlich: Niemand kommt zu Schaden, aber wer gewinnt, beeindruckt die Welt. Ohne Zufallsstrom.

import { linked, addRelation } from './diplomacy';
import { asking, grim, quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { DragonKind, GameState, JoustAct, JoustMove } from './types';
import { ranking } from './victory';

export const JOUST_MOVES: readonly JoustMove[] = ['spit', 'ram', 'loop'], JOUST_FIRST = 90, JOUST_GAP = 480, JOUST_SPREAD = 200, JOUST_OPEN = 25, JOUST_HP = 4, JOUST_LOVE = 8, JOUST_TELL = 0.6, JOUST_HABIT = 0.1, JOUST_STAB = 3, JOUST_REL = 8, JOUST_AWE = 0.03;
/** Welchen Zug schlägt dieser? */
export const JOUST_BEATS: Record<JoustMove, JoustMove> = { spit: 'ram', ram: 'loop', loop: 'spit' };
/** Lieblingszug: trifft doppelt */
export const JOUST_BEST: Record<DragonKind, JoustMove> = { fire: 'spit', stone: 'ram', water: 'loop' };
const KINDS: readonly DragonKind[] = ['fire', 'water', 'stone'];

function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 277 + 53, 0x9e3779b1) ^ Math.imul(s.player * 43 + key + (s.dragon!.fights ?? 0) * 1009, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const joustOpen = (s: GameState): boolean => !!s.dragon?.joust && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const joustGold = (s: GameState): number => Math.round(Math.max(5, s.stats[s.player].income * 15) * 10) / 10;
/** Was der Gegner diese Runde macht und was er sich anmerken lässt */
function plan(s: GameState): void {
  const j = s.dragon!.joust!, k = 100 + j.round * 5, r = odd(s, k), his = r < JOUST_HABIT ? JOUST_BEST[j.kind] : JOUST_MOVES[Math.floor(odd(s, k + 1) * 3)];
  j.his = his; j.tell = odd(s, k + 2) < JOUST_TELL ? his : JOUST_MOVES.filter((m) => m !== his)[Math.floor(odd(s, k + 3) * 2)];
}
export function joustMove(s: GameState, act: JoustAct): boolean {
  if (!joustOpen(s)) return false;
  const d = s.dragon!, j = d.joust!, p = s.player;
  if (j.end) { if (act !== 'ok') return false; delete d.joust; return true; }
  if (j.round < 0) {
    if (act === 'no') { delete d.joust; addRelation(s, p, j.foe, -3); return true; }
    if (act !== 'yes') return false;
    j.round = 0; j.hp = [JOUST_HP + (d.love! >= JOUST_LOVE ? 1 : 0), JOUST_HP]; plan(s); return true;
  }
  const mine = act as JoustMove; if (!JOUST_MOVES.includes(mine)) return false;
  const his = j.his!, res = mine === his ? 0 : JOUST_BEATS[mine] === his ? 1 : -1;
  j.last = { mine, his, res }; if (res > 0) j.hp![1] = Math.max(0, j.hp![1] - (JOUST_BEST[d.kind!] === mine ? 2 : 1)); else if (res < 0) j.hp![0] = Math.max(0, j.hp![0] - (JOUST_BEST[j.kind] === his ? 2 : 1));
  j.round++;
  if (j.hp![0] > 0 && j.hp![1] > 0) { plan(s); return true; }
  const won = j.hp![0] > 0; j.end = won ? 'won' : 'lost'; d.fights = (d.fights ?? 0) + 1; j.until = s.day + JOUST_OPEN;
  if (won) { d.wins = (d.wins ?? 0) + 1; s.countries[p].treasury += (j.gold = joustGold(s)); addStab(s, p, JOUST_STAB); addRelation(s, p, j.foe, JOUST_REL); d.love = Math.min(10, d.love! + 2); }
  else { addRelation(s, p, j.foe, JOUST_REL); d.love = Math.max(0, d.love! - 1); }
  s.events.push({ type: 'dragon', how: j.end, c: j.foe }); return true;
}
/** Rat für den Minister: dem Hinweis glauben und den passenden Gegenzug machen */
export function joustAdvice(s: GameState): JoustAct {
  const j = s.dragon!.joust!; if (j.end) return 'ok'; if (j.round < 0) return 'yes';
  return JOUST_MOVES.find((m) => JOUST_BEATS[m] === j.tell)!;
}
/** Wer hat noch einen Drachen? Der Erzrivale, sonst ein starkes Land, das kein Freund ist */
function rivalOf(s: GameState): number {
  const p = s.player, ok = (c: number): boolean => c !== p && s.countries[c]?.alive && !atWar(s, p, c) && !linked(s, p, c);
  const angry = s.stats[p].neighbors.filter((n) => ok(n) && s.countries[n].rival === p); if (angry.length) return angry[0];
  const l = ranking(s).map((r) => r.id).filter(ok).slice(0, 12); return l[Math.floor(odd(s, 7) * l.length)] ?? -1;
}
export function joustStep(s: GameState): void {
  const d = s.dragon; if (!d?.kind || d.sold || d.card) return;
  if (d.joust) { if (!joustOpen(s)) delete d.joust; else if (s.day >= d.joust.until) { if (d.joust.round < 0) delete d.joust; else for (let i = 0; i < 60 && d.joust; i++) joustMove(s, joustAdvice(s)); } return; }
  d.duel ??= s.day + JOUST_FIRST;
  if (s.day < d.duel || d.job || enemiesOf(s, s.player).length || grim(s) || !quiet(s)) return;
  const foe = rivalOf(s); d.duel = s.day + JOUST_GAP + Math.floor(odd(s, 3) * JOUST_SPREAD); if (foe < 0) return;
  d.joust = { foe, kind: KINDS[Math.floor(odd(s, 5) * 3)], round: -1, until: s.day + JOUST_OPEN }; asking(s); s.events.push({ type: 'dragon', how: 'duel', c: foe });
}
