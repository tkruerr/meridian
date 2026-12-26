// Wegerecht für Eingeschlossene: Liegt eine Armee oder die Hauptstadt eines Landes nach einem Frieden in einem Zipfel, den
// neutrales Gebiet rundum vom Rest des Landes trennt, dürfen die Truppen durch dieses Gebiet marschieren. Sonst säßen sie
// (und alle neu aufgestellten Armeen) für immer fest. Ohne Zufallsstrom.

import { atWar, rebuildAccessMatrix } from './state';
import { NONE, type GameState } from './types';
import { isFleet } from './units';

export const CORRIDOR_EVERY = 10, CORRIDOR_HALF = 0.5;
let seen = new Uint32Array(0), gen = 0;

/** Neutrale Nachbarn des Zipfels um `from`, oder nichts, wenn es einen Ausgang gibt oder der Zipfel das Hauptland ist. */
export function pocket(s: GameState, c: number, from: number): number[] {
  if (seen.length !== s.owner.length) { seen = new Uint32Array(s.owner.length); gen = 0; }
  const { W, H, owner, terrain } = s, none = NONE, half = CORRIDOR_HALF * s.stats[c].cells, mark = ++gen;
  const stack = [from], out = new Set<number>();
  seen[from] = mark;
  let size = 0;
  while (stack.length) {
    const i = stack.pop()!, x = i % W, y = (i - x) / W;
    if (++size >= half) return [];
    for (let k = 0; k < 4; k++) {
      const j = k === 0 ? (x ? i - 1 : i + W - 1) : k === 1 ? (x < W - 1 ? i + 1 : i - W + 1) : k === 2 ? (y ? i - W : -1) : y < H - 1 ? i + W : -1;
      if (j < 0 || seen[j] === mark) continue;
      if (terrain[j] === 0) return [];
      seen[j] = mark;
      const o = owner[j];
      if (o === c || o === none) stack.push(j);
      else if (atWar(s, c, o)) return []; // durch Feindesland darf man sich durchschlagen
      else out.add(o);
    }
  }
  return [...out];
}
export function corridorStep(s: GameState): void {
  if (s.day % CORRIDOR_EVERY !== 7) return;
  const n = s.countries.length, old = new Set(s.transit), now = new Set<number>(), done = new Set<number>();
  const check = (c: number, cell: number) => { const key = c * s.owner.length + cell; if (!done.has(key)) { done.add(key); for (const o of pocket(s, c, cell)) now.add(c * n + o); } };
  for (const a of s.armies) {
    if (isFleet(a) || s.terrain[a.cell] === 0) continue;
    const o = s.owner[a.cell], key = a.owner * n + o;
    if (o === a.owner) check(a.owner, a.cell);
    else if (o !== NONE && old.has(key) && !atWar(s, a.owner, o)) now.add(key); // unterwegs: Das Recht gilt, bis alle durch sind
  }
  for (const c of s.countries) if (c.alive && s.owner[c.capital] === c.id && s.stats[c.id].armies > 0) check(c.id, c.capital);
  const list = [...now].sort((a, b) => a - b);
  if (list.length === old.size && list.every((k) => old.has(k))) return;
  for (const k of list) if (!old.has(k) && Math.floor(k / n) === s.player) s.events.push({ type: 'corridor', host: k % n });
  if (list.length) s.transit = list; else delete s.transit;
  rebuildAccessMatrix(s);
}
