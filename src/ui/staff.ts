// Lagebild des Heeres: wo eigene Armeen stehen und was sie gerade tun. Reine Rechnung, damit sie ohne Browser geprüft werden kann.

import { atWar, resting, type Army, type GameState, type UnitKind } from '../sim';
import { cellDistance } from '../sim/grid';

export type Duty = 'fight' | 'cut' | 'back' | 'march' | 'rest' | 'front' | 'hold';
const RANK: Duty[] = ['fight', 'cut', 'back', 'front', 'march', 'hold', 'rest'];
export interface Post { cell: number; ids: number[]; men: number; duty: Duty; to: number; kinds: Partial<Record<UnitKind, number>>; foes: number }
export const NEAR = 6; // so nah muss ein Feind stehen, damit eine Armee an der Front steht

/** Was eine Armee gerade tut; das Dringendste zuerst. */
export function dutyOf(s: GameState, a: Army): Duty {
  if (a.battle) return 'fight';
  if (a.cut) return 'cut';
  if (a.retreating) return 'back';
  if (a.next >= 0) return 'march';
  if (resting(a)) return 'rest';
  return s.armies.some((b) => atWar(s, a.owner, b.owner) && cellDistance(a.cell, b.cell, s.W) <= NEAR) ? 'front' : 'hold';
}

/** Armeen eines Landes, nach Standort und Tätigkeit zusammengefasst. Zuerst, was Aufmerksamkeit braucht, dann die größten. */
export function posts(s: GameState, p: number): Post[] {
  const by = new Map<string, Post>();
  for (const a of s.armies) {
    if (a.owner !== p) continue;
    const duty = dutyOf(s, a), to = a.next >= 0 ? a.path[a.path.length - 1] ?? a.next : -1, key = `${a.cell}|${duty}|${to}`, k = a.kind ?? 'inf';
    let x = by.get(key);
    if (!x) by.set(key, x = { cell: a.cell, ids: [], men: 0, duty, to, kinds: {}, foes: 0 });
    x.ids.push(a.id); x.men += a.strength; x.kinds[k] = (x.kinds[k] ?? 0) + 1;
  }
  const list = [...by.values()];
  for (const x of list) x.foes = s.armies.reduce((n, b) => n + (atWar(s, p, b.owner) && cellDistance(x.cell, b.cell, s.W) <= NEAR ? b.strength : 0), 0);
  return list.sort((a, b) => RANK.indexOf(a.duty) - RANK.indexOf(b.duty) || b.men - a.men || a.cell - b.cell);
}

/** Der Kriegsschauplatz für die Karte: alle Standorte in Reichweite des wichtigsten. */
export function theatre(s: GameState, list: Post[], reach = 42): Post[] {
  return list.length ? list.filter((x) => cellDistance(x.cell, list[0].cell, s.W) <= reach) : [];
}

export interface Odds { own: number; their: number; foe: number; friends: number }
/** Kräfte rund um die gewählten Armeen: alles auf unserer Seite gegen alle Feinde in der Nähe, Land und See getrennt. Ohne Feind null. */
export function odds(s: GameState, list: Army[]): Odds | null {
  if (!list.length) return null;
  const p = list[0].owner, sea = list.every((a) => a.kind === 'fleet');
  const near = (b: Army) => (b.kind === 'fleet') === sea && list.some((a) => (a.kind === 'fleet') === sea && cellDistance(a.cell, b.cell, s.W) <= NEAR);
  const by = new Map<number, number>();
  for (const b of s.armies) if (atWar(s, p, b.owner) && near(b)) by.set(b.owner, (by.get(b.owner) ?? 0) + b.strength);
  if (!by.size) return null;
  const foe = [...by].sort((a, b) => b[1] - a[1])[0][0];
  let own = 0, friends = 0;
  for (const b of s.armies) {
    if (b.owner === p && near(b)) own += b.strength;
    else if (b.owner !== p && atWar(s, b.owner, foe) && !atWar(s, p, b.owner) && near(b)) friends += b.strength;
  }
  return { own: own + friends, their: [...by.values()].reduce((x, v) => x + v, 0), foe, friends };
}
