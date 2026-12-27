// Baron Bluff (nur Spieler): Auch der Feind hat einen Trickser. Im Krieg plant er immer wieder einen Streich, und der Spieler rät anhand von
// Hinweisen, welcher es wird. Sofort handeln ist ein Wagnis und bringt mehr, warten bringt einen Hinweis, aber vielleicht schlägt der Baron
// vorher zu. Nach drei durchschauten Streichen zieht er den Hut und packt künftig bei General Otto mit an. Ohne Zufallsstrom.

import { CP_MAX, cpOf } from './front';
import type { Fx } from './mods';
import { asking, quiet } from './pace';
import { enemiesOf } from './state';
import { BAR_WINS, drawTrick, trickFoes } from './tricks';
import type { BaronAct, GameState } from './types';
import { isFleet } from './units';

/** Acht Streiche: Bit 1 nachts statt tags, Bit 2 laut statt leise, Bit 4 im Lager statt an der Straße */
export const BAR_IDS = ['signs', 'glue', 'sheep', 'ghost', 'beard', 'laces', 'bugle', 'frogs'] as const;
export const BAR_FIRST = 18, BAR_EVERY = 55, BAR_THINK = 12, BAR_WAIT = 4, BAR_STRIKE = 0.35, BAR_PATIENCE = 20;
export const BAR_SLOW: Fx = { speed: -0.25 }, BAR_DAYS = 14, BAR_TIRED = 0.15, BAR_SHOCK = 0.15, BAR_CP = 15;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 137 + 31, 0x9e3779b1) ^ Math.imul(s.player * 23 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const baronOpen = (s: GameState): boolean => !!s.baron?.card && here(s);
export const baronFriend = (s: GameState): boolean => (s.baron?.wins ?? 0) >= BAR_WINS;
export const baronFx = (s: GameState): Fx | null => (s.baron?.slow ?? 0) > s.day ? BAR_SLOW : null;
/** Bekannte Hinweise: welches Merkmal und ob es zutrifft */
export const baronClues = (s: GameState): { bit: number; on: boolean }[] => s.baron!.bits!.slice(0, s.baron!.known).map((bit) => ({ bit, on: !!(s.baron!.id! & bit) }));
/** Passt der Streich zu allen Hinweisen? */
export const baronFits = (s: GameState, id: number): boolean => baronClues(s).every((c) => !!(id & c.bit) === c.on);

function open(s: GameState): void {
  const b = s.baron!, k = b.n * 9, id = Math.floor(odd(s, k) * 8), out = Math.floor(odd(s, k + 1) * 3), bits = [1, 2, 4].filter((_, i) => i !== out);
  if (odd(s, k + 2) < 0.5) bits.reverse();
  const cand = [0, bits[0], bits[1], bits[0] | bits[1]].map((m) => id ^ m), turn = Math.floor(odd(s, k + 3) * 4);
  cand.sort((x, y) => x - y);
  Object.assign(b, { card: 'plan', id, bits, known: 1, cand: cand.map((_, i) => cand[(i + turn) % 4]), foe: trickFoes(s)[0].owner, until: s.day + BAR_THINK });
  delete b.pick; delete b.out;
  asking(s);
  s.events.push({ type: 'baron', how: 'plan', c: b.foe! });
}
function finish(s: GameState, how: 'fast' | 'right' | 'hit'): void {
  const b = s.baron!, p = s.player, own = s.armies.filter((a) => a.owner === p && !isFleet(a)), foe = b.foe!;
  if (how === 'hit') {
    if (b.id! & 4) for (const a of own) a.morale = Math.max(0, a.morale - BAR_TIRED);
    else b.slow = s.day + BAR_DAYS;
  } else {
    b.wins++; drawTrick(s);
    if (how === 'fast') {
      for (const a of trickFoes(s)) a.morale = Math.max(0, a.morale - BAR_SHOCK);
      s.countries[p].cp = Math.min(CP_MAX, cpOf(s, p) + BAR_CP);
    }
  }
  const won = how !== 'hit' && b.wins === BAR_WINS;
  b.out = how; b.card = won ? 'hat' : 'end'; b.until = s.day + 30;
  s.events.push({ type: 'baron', how: won ? 'hat' : how === 'hit' ? 'hit' : 'foil', c: foe });
}
function close(s: GameState): void { const b = s.baron!; s.baron = { n: b.n + 1, next: s.day + BAR_EVERY, wins: b.wins, ...(b.slow !== undefined ? { slow: b.slow } : {}) }; }
export function meetBaron(s: GameState, act: BaronAct, at = -1): boolean {
  const b = s.baron;
  if (!baronOpen(s) || !b) return false;
  if (b.card !== 'plan') { if (act !== 'ok') return false; close(s); return true; }
  if (act === 'wait') {
    if (b.known! > 1 || b.look !== undefined) return false;
    b.look = s.day + BAR_WAIT; return true;
  }
  if (act !== 'guess' || !b.cand!.includes(at)) return false;
  b.pick = at;
  finish(s, at !== b.id ? 'hit' : b.known === 1 ? 'fast' : 'right');
  return true;
}
/** Rat: erst den zweiten Hinweis abwarten, dann den einzigen passenden Streich nennen. Solange gewartet wird, gibt es nichts zu tun. */
export function baronAdvice(s: GameState): [BaronAct, number] | null {
  const b = s.baron!;
  if (b.card !== 'plan') return ['ok', 0];
  if (b.known === 1) return b.look === undefined ? ['wait', 0] : null;
  return ['guess', b.cand!.find((id) => baronFits(s, id))!];
}
export function baronStep(s: GameState): void {
  if (!here(s)) { delete s.baron; return; }
  const war = enemiesOf(s, s.player), b = s.baron;
  if (!war.length) { if (b && (b.card || b.at !== undefined)) { if (b.card === 'plan') close(s); delete s.baron!.at; } if (s.baron?.card && s.day >= s.baron.until!) close(s); return; }
  if (!b) { s.baron = { n: 0, next: s.day + BAR_FIRST, wins: 0, at: s.day }; return; }
  if (b.at === undefined) { b.at = s.day; b.next = Math.max(b.next, s.day + BAR_FIRST); }
  if (b.card && b.card !== 'plan') { if (s.day >= b.until!) close(s); return; }
  if (b.card === 'plan') {
    if (!war.includes(b.foe!)) { close(s); return; } // dieser Feind hat Frieden geschlossen
    if (b.look !== undefined && s.day >= b.look) {
      delete b.look;
      if (odd(s, b.n * 9 + 5) < BAR_STRIKE) finish(s, 'hit');
      else { b.known = 2; b.until = Math.max(b.until!, s.day + 6); s.events.push({ type: 'baron', how: 'clue', c: b.foe! }); }
    } else if (s.day >= b.until!) finish(s, 'hit');
    return;
  }
  if (baronFriend(s) || s.day < b.next || !trickFoes(s).length || (s.day < b.next + BAR_PATIENCE && !quiet(s))) return;
  open(s);
}
