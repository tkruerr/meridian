// Grenzbefestigungen (nur Spieler): An der Grenze zu einem Nachbarn entstehen Stellungen. Bunker schützen die eigenen
// Armeen, Minen bremsen und kosten den Gegner Leute, Geschütze treffen ihn täglich. Eine Linie hat nur zwei Bauplätze.

import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import { neighbor } from './grid';
import { atWar } from './state';
import { NONE, type Army, type GameState, type Wall, type WallWork } from './types';

export const WALL_WORKS: readonly WallWork[] = ['bunker', 'mines', 'guns'];
export const WALL_MAX = 2, WALL_SLOTS = 2, WALL_DAYS = 60, WALL_RENT = 0.012, WALL_REL = -8;
export const WALL_COVER = 0.25, WALL_SLOW = 0.5, WALL_MINE = 0.04, WALL_GUNS = 0.012, WALL_BREAK = 0.5;
const PAY_BASE = 6, PAY_CELL = 0.3, PAY_MIN = 8, PAY_MAX = 40, AWE = 0.15, MONTH = 30;
/** So viel Umweg nimmt ein Gegner je Ausbau einer Zelle in Kauf, bevor er durch die Linie geht. */
export const WALL_DETOUR = 1.5;

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const wallOf = (s: GameState, foe: number): Wall | undefined => s.walls?.find((w) => w.foe === foe);
const rims = new WeakMap<GameState, { key: string; by: Map<number, number[]> }>();
/** Eigene Zellen, die an das Land `foe` grenzen. Ein Gang über das Land sammelt alle Nachbarn auf einmal: Fenster fragen für jedes Land einzeln, mehrmals je Sekunde. */
export function borderCells(s: GameState, foe: number): number[] {
  const p = s.player, key = `${s.ownerVersion}.${p}`;
  let hit = rims.get(s);
  if (hit?.key !== key) {
    const by = new Map<number, number[]>();
    for (const i of s.landCells) {
      if (s.owner[i] !== p) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const c = neighbor(i, dx, dy, s.W, s.H), o = c >= 0 && s.terrain[c] !== 0 ? s.owner[c] : p;
        if (o === p) continue;
        const list = by.get(o) ?? [];
        if (!list.length) by.set(o, list);
        if (list[list.length - 1] !== i) list.push(i);
      }
    }
    rims.set(s, (hit = { key, by }));
  }
  return [...(hit.by.get(foe) ?? [])];
}
function touches(s: GameState, i: number, ok: (o: number) => boolean): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const c = neighbor(i, dx, dy, s.W, s.H);
    if (c >= 0 && s.terrain[c] !== 0 && ok(s.owner[c])) return true;
  }
  return false;
}
/** Preis eines Ausbaus: lange Grenzen kosten mehr. */
export const wallPay = (s: GameState, cells: number): number => Math.min(PAY_MAX, Math.max(PAY_MIN, PAY_BASE + PAY_CELL * cells)) * inc(s);
/** Unterhalt am Tag für alle fertigen Ausbauten. */
export const wallRent = (s: GameState): number => (s.walls ? WALL_RENT * inc(s) * s.walls.reduce((n, w) => n + w.works.length, 0) : 0);

export type WallBlock = '' | 'none' | 'friend' | 'war' | 'full' | 'slots' | 'busy' | 'gold';
export function wallBlock(s: GameState, foe: number): WallBlock {
  const p = s.player;
  if (!s.cities || p < 0 || foe === p || !s.countries[foe]?.alive || !s.countries[p].alive || s.exile || !s.stats[p].neighbors.includes(foe)) return 'none';
  const w = wallOf(s, foe);
  if (atWar(s, p, foe)) return 'war';
  if (linked(s, p, foe)) return 'friend';
  if (w?.doing) return 'busy';
  if (w && w.works.length >= WALL_SLOTS) return 'slots';
  if (!w && (s.walls?.length ?? 0) >= WALL_MAX) return 'full';
  return s.countries[p].treasury < wallPay(s, (w?.cells ?? borderCells(s, foe)).length) ? 'gold' : '';
}
export function buildWall(s: GameState, foe: number, id: WallWork): boolean {
  if (wallBlock(s, foe) || !WALL_WORKS.includes(id)) return false;
  const old = wallOf(s, foe), cells = old?.cells ?? borderCells(s, foe);
  if (!cells.length || old?.works.includes(id)) return false;
  s.countries[s.player].treasury -= wallPay(s, cells.length);
  addRelation(s, s.player, foe, WALL_REL);
  const next: Wall = { ...(old ?? { foe, cells, full: cells.length, works: [], hurt: 0 }), doing: { id, until: s.day + WALL_DAYS } };
  s.walls = [...(s.walls ?? []).filter((w) => w !== old), next];
  s.events.push({ type: 'wall', how: 'start', foe, id });
  return true;
}
export function dropWall(s: GameState, foe: number): boolean {
  const w = wallOf(s, foe);
  if (!w) return false;
  remove(s, w);
  addRelation(s, s.player, foe, -WALL_REL / 2);
  s.events.push({ type: 'wall', how: 'drop', foe });
  return true;
}
function remove(s: GameState, w: Wall): void {
  s.walls = s.walls!.filter((x) => x !== w);
  if (!s.walls.length) delete s.walls;
}

// Zelle → Ausbauten. Die Liste s.walls wird bei jeder Änderung ersetzt, darum reicht sie als Schlüssel.
const cache = new WeakMap<readonly Wall[], Map<number, Wall>>();
function wallMap(s: GameState): Map<number, Wall> {
  let m = cache.get(s.walls!);
  if (!m) { cache.set(s.walls!, (m = new Map())); for (const w of s.walls!) if (w.works.length) for (const c of w.cells) if (!m.has(c)) m.set(c, w); }
  return m;
}
const wallAt = (s: GameState, cell: number): Wall | undefined => (s.walls && s.owner[cell] === s.player ? wallMap(s).get(cell) : undefined);
const near = (s: GameState, cell: number, id: WallWork): Wall | undefined => {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const c = neighbor(cell, dx, dy, s.W, s.H), w = c < 0 ? undefined : wallAt(s, c);
    if (w?.works.includes(id)) return w;
  }
  return undefined;
};
/** Eine befestigte Zelle fällt nur, wenn eine Armee sie selbst betritt. */
export const walled = (s: GameState, cell: number): boolean => !!s.walls && !!wallAt(s, cell);
export const wallCover = (s: GameState, a: Army): number => (s.walls && a.owner === s.player && a.kind !== 'fleet' && near(s, a.cell, 'bunker') ? 1 - WALL_COVER : 1);
export const wallSlow = (s: GameState, a: Army): number => (s.walls && a.owner !== s.player && wallAt(s, a.next)?.works.includes('mines') ? WALL_SLOW : 1);
/** Umweg für die Wegsuche: Kosten je Zelle, oder nichts, wenn es keine Linien gibt. */
export function wallCosts(s: GameState, who: number): ((cell: number) => number) | null {
  if (!s.walls || who < 0 || who === s.player || !atWar(s, who, s.player)) return null;
  const map = wallMap(s), owner = s.owner, p = s.player; // einmal nachschlagen: Die Suche fragt zigtausend Zellen ab
  return map.size ? (cell) => (owner[cell] === p ? (map.get(cell)?.works.length ?? 0) * WALL_DETOUR : 0) : null;
}
/** Bots greifen eine befestigte Grenze seltener an. */
export const wallAwe = (s: GameState, id: number, target: number): number => (s.walls && target === s.player ? 1 + AWE * (wallOf(s, id)?.works.length ?? 0) : 1);

function hurt(s: GameState, w: Wall, a: Army, share: number): void {
  const n = a.strength * share;
  a.strength -= n;
  w.hurt += n;
  bump(s, 'wall', n);
}
/** Eine feindliche Armee betritt eine Zelle (vor der Besetzung aufrufen). */
export function wallEnter(s: GameState, a: Army): void {
  if (!s.walls || a.owner === s.player || a.kind === 'fleet' || !atWar(s, a.owner, s.player)) return;
  const w = wallAt(s, a.cell);
  if (w?.works.includes('mines')) hurt(s, w, a, WALL_MINE);
}

export function wallStep(s: GameState): void {
  const p = s.player;
  if (!s.walls || p < 0) return;
  if (!s.countries[p].alive || s.exile) { delete s.walls; return; }
  if (s.wars.length) for (const a of s.armies) {
    if (a.owner === p || a.kind === 'fleet' || a.retreating || !atWar(s, a.owner, p)) continue;
    const w = near(s, a.cell, 'guns');
    if (w) hurt(s, w, a, WALL_GUNS);
  }
  for (const w of [...s.walls]) {
    const cells = w.cells.filter((c) => s.owner[c] === p);
    if (cells.length <= w.full * (1 - WALL_BREAK)) { remove(s, w); s.events.push({ type: 'wall', how: 'broken', foe: w.foe }); continue; }
    // Kein fremdes Land mehr davor: Die Linie hat ausgedient
    if (s.day % MONTH === 0 && !cells.some((c) => touches(s, c, (o) => o !== p && o !== NONE))) { remove(s, w); continue; }
    const done = w.doing && w.doing.until <= s.day ? w.doing.id : undefined;
    if (cells.length === w.cells.length && !done) continue;
    const next: Wall = { ...w, cells, works: done ? [...w.works, done] : w.works };
    if (done) { delete next.doing; s.events.push({ type: 'wall', how: 'done', foe: w.foe, id: done }); }
    s.walls = s.walls!.map((x) => (x === w ? next : x));
  }
}
