// Dein Palast (nur Spieler): ein Haus mit zwölf Räumen, drei Stockwerke zu je vier. Alle paar Monate bringt die Architektin drei Pläne, einer wird
// gebaut. Jeder Raum hat einen Wunsch und etwas, das er nicht leiden kann: ein Nachbar oder ein Stockwerk. Zufriedene Räume wirken doppelt,
// beleidigte gar nicht. Wer umräumt, macht mehr daraus. Ohne Zufallsstrom.

import type { Fx } from './mods';
import { enemiesOf } from './state';
import type { GameState, RoomId } from './types';

export const HSE_COLS = 4, HSE_ROWS = 3, HSE_SLOTS = HSE_COLS * HSE_ROWS, HSE_FIRST = 75, HSE_EVERY = 70, HSE_PLANS = 3, HSE_MOVES = 2, HSE_MOVES_MAX = 4, HSE_DREAM = 10;
/** Wunsch: ein anderer Raum daneben, 'top' ganz oben oder 'low' ganz unten */
export type RoomWish = RoomId | 'top' | 'low';
export const ROOMS: Record<RoomId, { fx: Fx; like: RoomWish; hate: RoomWish }> = {
  kitchen: { fx: { food: 0.04 }, like: 'hall', hate: 'bed' }, hall: { fx: { trade: 0.04 }, like: 'music', hate: 'books' }, books: { fx: { research: 0.03 }, like: 'bed', hate: 'music' }, music: { fx: { stab: 1 }, like: 'hall', hate: 'bed' },
  bed: { fx: { stab: 1 }, like: 'top', hate: 'work' }, vault: { fx: { income: 0.01 }, like: 'low', hate: 'pool' }, pool: { fx: { regen: 0.04 }, like: 'gym', hate: 'books' }, stars: { fx: { research: 0.03 }, like: 'top', hate: 'kitchen' },
  arms: { fx: { dmg: 0.01 }, like: 'gym', hate: 'play' }, gym: { fx: { manpower: 0.03 }, like: 'pool', hate: 'top' }, play: { fx: { stab: 1 }, like: 'zoo', hate: 'low' }, green: { fx: { food: 0.04 }, like: 'top', hate: 'arms' },
  work: { fx: { build: -0.02 }, like: 'low', hate: 'music' }, maps: { fx: { def: 0.015 }, like: 'arms', hate: 'pool' }, mail: { fx: { spy: 0.04 }, like: 'maps', hate: 'kitchen' }, zoo: { fx: { stab: 1 }, like: 'green', hate: 'vault' },
};
export const ROOM_IDS = Object.keys(ROOMS) as RoomId[];
export const HSE_DREAM_FX: Fx = { stab: 5, income: 0.02 };

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 149 + 23, 0x9e3779b1) ^ Math.imul(s.player * 43 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const houseOpen = (s: GameState): boolean => !!s.house?.open && here(s);
export const houseCost = (s: GameState): number => Math.max(4, s.stats[s.player].income * (6 + 1.5 * s.house!.rooms.filter(Boolean).length));
const row = (at: number): number => Math.floor(at / HSE_COLS);
export function roomNext(at: number): number[] {
  const r = row(at), c = at % HSE_COLS, out: number[] = [];
  if (c > 0) out.push(at - 1); if (c < HSE_COLS - 1) out.push(at + 1); if (r > 0) out.push(at - HSE_COLS); if (r < HSE_ROWS - 1) out.push(at + HSE_COLS);
  return out;
}
/** 0 oben, 2 unten */
const meets = (rooms: readonly (RoomId | null)[], at: number, w: RoomWish): boolean => (w === 'top' ? row(at) === 0 : w === 'low' ? row(at) === HSE_ROWS - 1 : roomNext(at).some((i) => rooms[i] === w));
/** Laune des Raums: 1 zufrieden, 0 geht so, −1 beleidigt. Stört etwas, hilft auch der erfüllte Wunsch nicht. */
export function roomMood(rooms: readonly (RoomId | null)[], at: number): -1 | 0 | 1 {
  const id = rooms[at]; if (!id) return 0;
  return meets(rooms, at, ROOMS[id].hate) ? -1 : meets(rooms, at, ROOMS[id].like) ? 1 : 0;
}
export const houseHappy = (rooms: readonly (RoomId | null)[]): number => rooms.reduce((n, id, i) => n + (id && roomMood(rooms, i) > 0 ? 1 : 0), 0);
const worth = (rooms: readonly (RoomId | null)[]): number => rooms.reduce((n, id, i) => n + (id ? roomMood(rooms, i) + 1 : 0), 0);
export function houseFx(s: GameState): Fx[] {
  const h = s.house!, out: Fx[] = [];
  h.rooms.forEach((id, i) => { const m = id ? roomMood(h.rooms, i) + 1 : 0; if (m) out.push(m === 1 ? ROOMS[id!].fx : Object.fromEntries(Object.entries(ROOMS[id!].fx).map(([k, v]) => [k, v! * m]))); });
  if (h.dream) out.push(HSE_DREAM_FX);
  return out;
}
function plans(s: GameState): void {
  const h = s.house!, left = ROOM_IDS.filter((id) => !h.rooms.includes(id)), out: RoomId[] = [];
  while (out.length < HSE_PLANS && left.length) out.push(left.splice(Math.floor(odd(s, h.n * 7 + out.length) * left.length), 1)[0]);
  h.plans = out; h.n++; h.moves = Math.min(HSE_MOVES_MAX, h.moves + HSE_MOVES);
}
function judge(s: GameState): void { const h = s.house!; if (!h.dream && houseHappy(h.rooms) >= HSE_DREAM) { h.dream = true; s.events.push({ type: 'house', how: 'dream' }); } }
export function buildRoom(s: GameState, id: RoomId, at: number): boolean {
  if (!houseOpen(s)) return false;
  const h = s.house!, k = s.countries[s.player], cost = houseCost(s);
  if (!h.plans.includes(id) || !Number.isInteger(at) || at < 0 || at >= HSE_SLOTS || h.rooms[at] || k.treasury < cost) return false;
  k.treasury -= cost; h.rooms[at] = id; h.plans = []; h.next = s.day + HSE_EVERY; h.last = at;
  s.events.push({ type: 'house', how: h.rooms.every(Boolean) ? 'full' : 'room', id, mood: roomMood(h.rooms, at) });
  judge(s); return true;
}
/** Zwei Räume tauschen oder einen auf einen freien Platz schieben */
export function moveRoom(s: GameState, from: number, to: number): boolean {
  if (!houseOpen(s)) return false;
  const h = s.house!, ok = (i: number): boolean => Number.isInteger(i) && i >= 0 && i < HSE_SLOTS;
  if (h.moves < 1 || !ok(from) || !ok(to) || from === to || !h.rooms[from]) return false;
  const a = h.rooms[from]; h.rooms[from] = h.rooms[to]; h.rooms[to] = a; h.moves--; h.last = to;
  judge(s); return true;
}
/** Rat für den Minister: der Plan und der Platz, bei denen das ganze Haus am zufriedensten ist */
export function houseAdvice(s: GameState): { id: RoomId; at: number } | null {
  const h = s.house!; let best: { id: RoomId; at: number } | null = null, top = -1;
  for (const id of h.plans) for (let at = 0; at < HSE_SLOTS; at++) { if (h.rooms[at]) continue; const r = [...h.rooms]; r[at] = id; const v = worth(r); if (v > top) { top = v; best = { id, at }; } }
  return best;
}
export function houseStep(s: GameState): void {
  if (!here(s)) return;
  if (!s.house) { if (s.day < 5) return; s.house = { n: 0, next: Math.max(s.day + 15, HSE_FIRST), rooms: Array.from({ length: HSE_SLOTS }, () => null), plans: [], moves: 0 }; return; }
  const h = s.house;
  if (h.plans.length || s.day < h.next || h.rooms.every(Boolean) || (!h.open && enemiesOf(s, s.player).length)) return;
  plans(s);
  s.events.push({ type: 'house', how: h.open ? 'plans' : 'open' }); h.open = true;
}
