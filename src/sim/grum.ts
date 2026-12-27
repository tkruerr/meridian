// Grummel, der laufende Berg (nur Spieler): Alle paar Jahre wacht in der Nähe ein Berg auf, streckt sich und stapft von Stadt zu Stadt. In wessen Land er steht,
// dort wackeln die Tassen. Böse ist er nicht, ihm fehlt nur etwas. Der Spieler kann erraten, was es ist, ihn mit Kuchenduft in ein anderes Land locken
// oder das Heer schicken. Wer ihn beruhigt, dem legt er sich als Schutzwall vor die Haustür. Ohne Zufallsstrom.

import { moveArmies } from './actions';
import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import { cellDistance, dxWrap, neighbor } from './grid';
import type { Fx } from './mods';
import { dire, quiet } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { Army, GameState, GrumNeed } from './types';

export const GRUM_FIRST = 300, GRUM_SPREAD = 220, GRUM_AGAIN = 900, GRUM_DAYS = 130, GRUM_GAP = 9, GRUM_OPEN = 9, GRUM_STEP = 4, GRUM_REST = 14, GRUM_MAD = 100;
export const GRUM_RIGHT = 34, GRUM_WRONG = 8, GRUM_PAY = 12, GRUM_LURE_PAY = 18, GRUM_LURE_REL = -8, GRUM_FAR = 28, GRUM_NEAR = 1.6, GRUM_LOSS = 0.008, GRUM_LOOT = 25, GRUM_HERO = 5, GRUM_SIT = -3, GRUM_PAL_DAYS = 450;
export const GRUM_NEEDS: readonly GrumNeed[] = ['brush', 'cake', 'scarf', 'song'];
export const GRUM_HERE: Fx = { income: -0.08, speed: -0.1 }, GRUM_PAL: Fx = { def: 0.1, stab: 4, trade: 0.1 };
/** So viele verschiedene Hinweise gibt es je Wunsch */
export const GRUM_HINTS = 3;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + s.player * 977 + key * 6151, 0x9e3779b1) ^ Math.imul((s.grum?.n ?? 0) * 53 + key + 11, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
/** Er ist wach und stapft herum */
export const grumHere = (s: GameState): boolean => here(s) && s.grum?.cell !== undefined;
export const grumOpen = (s: GameState): boolean => grumHere(s) && !!s.grum!.card;
export const grumReady = (s: GameState): boolean => grumHere(s) && s.day >= s.grum!.act!;
/** In wessen Land er steht, oder -1: Er watet auch durchs Meer, da gehört das Feld niemandem */
export function grumLand(s: GameState): number { const o = s.grum?.cell === undefined ? -1 : s.owner[s.grum.cell]; return s.countries[o] ? o : -1; }
export const grumPal = (s: GameState): boolean => here(s) && (s.grum?.pal ?? 0) > s.day;
const pay = (s: GameState, days: number): number => Math.max(2, Math.round(s.stats[s.player].income * days * 10) / 10);
export const grumCost = (s: GameState): number => pay(s, GRUM_PAY), grumLureCost = (s: GameState): number => pay(s, GRUM_LURE_PAY), grumLoot = (s: GameState): number => Math.max(15, Math.round(s.stats[s.player].income * GRUM_LOOT));
export function grumFx(s: GameState): [number, Fx][] {
  const l: [number, Fx][] = [], c = grumLand(s);
  if (c >= 0) l.push([c, GRUM_HERE]);
  if (grumPal(s)) l.push([s.player, GRUM_PAL]);
  return l;
}
const dist = (s: GameState, a: number, b: number): number => cellDistance(a, b, s.W);
/** Tage, bis er bei der nächsten Stadt ist */
export function grumEta(s: GameState): number {
  const g = s.grum!, W = s.W, a = g.cell!, b = s.cities![g.to!].cell, n = Math.max(Math.abs(dxWrap(a % W, b % W, W)), Math.abs(Math.floor(a / W) - Math.floor(b / W)));
  return Math.max(1, (n - 1) * GRUM_STEP + Math.max(0, g.step! - s.day));
}

/** Schlafplatz: ein Feld an Land, ein gutes Stück von der eigenen Hauptstadt und möglichst weit weg von allen Städten */
function bed(s: GameState): number {
  const cap = s.countries[s.player].capital, ring = s.landCells.filter((i) => { const d = dist(s, i, cap); return d >= 7 && d <= 14; });
  let best = -1, far = 0;
  for (let k = 0; k < 40 && ring.length; k++) { const c = ring[Math.floor(odd(s, 100 + k) * ring.length)], d = Math.min(5, ...s.cities!.map((x) => dist(s, x.cell, c))); if (d > far) { far = d; best = c; } }
  return best;
}
/** Die nächste Stadt, bei der er noch nicht war; beim ersten Mal eine eigene des Spielers */
function goal(s: GameState, own: boolean): number {
  const g = s.grum!; let best = -1, near = Infinity;
  s.cities!.forEach((x, i) => { const o = s.owner[x.cell]; if (!s.countries[o] || g.seen!.includes(i) || (own && o !== s.player)) return; const d = dist(s, x.cell, g.cell!); if (d < near) { near = d; best = i; } });
  return best;
}
/** Wohin man ihn locken kann: Feinde zuerst, dann die nächsten fremden Länder, nie die eigenen Freunde */
export function grumLures(s: GameState): { c: number; city: number }[] {
  if (!grumHere(s)) return [];
  const g = s.grum!, p = s.player, m = new Map<number, { city: number; d: number }>();
  s.cities!.forEach((x, i) => { const o = s.owner[x.cell]; if (!s.countries[o] || o === p || o === grumLand(s) || linked(s, p, o)) return; const d = dist(s, x.cell, g.cell!); if (d <= GRUM_FAR && d < (m.get(o)?.d ?? Infinity)) m.set(o, { city: i, d }); });
  return [...m].sort((a, b) => Number(atWar(s, p, b[0])) - Number(atWar(s, p, a[0])) || a[1].d - b[1].d || a[0] - b[0]).slice(0, 3).map(([c, x]) => ({ c, city: x.city }));
}
const troops = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && a.kind !== 'fleet' && !a.retreating);
/** Armeen, die gerade gegen seinen großen Zeh drücken. Erst nach dem Befehl: Wer nur zufällig danebensteht, schaut zu. */
export const grumPush = (s: GameState): Army[] => (grumHere(s) && s.grum!.army ? troops(s).filter((a) => !a.battle && dist(s, a.cell, s.grum!.cell!) <= GRUM_NEAR) : []);
/** Welche Armeen losgeschickt würden: die drei nächsten, die gerade nichts Wichtigeres tun. Nur im eigenen Land oder beim Feind. */
export function grumSend(s: GameState): Army[] {
  const c = grumLand(s); if (!grumHere(s) || (c !== s.player && !(c >= 0 && atWar(s, s.player, c)))) return [];
  return troops(s).filter((a) => !a.battle && dist(s, a.cell, s.grum!.cell!) <= 20).sort((a, b) => dist(s, a.cell, s.grum!.cell!) - dist(s, b.cell, s.grum!.cell!) || a.id - b.id).slice(0, 3);
}
/** Wie viel Wut die Armeen am Tag aus ihm herausschieben: Das ganze Heer schafft gut fünf Punkte, die Hälfte die Hälfte. */
export function grumDaily(s: GameState, l = grumPush(s)): number {
  return l.length ? Math.min(5, (5 * l.reduce((n, a) => n + a.strength, 0)) / Math.max(20000, s.stats[s.player].armyStrength * 0.8)) : 0;
}
const say = (s: GameState, how: 'wake' | 'sit' | 'right' | 'wrong' | 'pal' | 'win' | 'gone', c?: number): void => { s.events.push({ type: 'grum', how, ...(c === undefined || c < 0 ? {} : { c }) }); };
const next = (s: GameState): void => { const g = s.grum!; delete g.card; g.act = s.day + GRUM_GAP; };
function end(s: GameState, how: 'pal' | 'win' | 'gone'): void {
  const g = s.grum!, p = s.player;
  if (how === 'pal') { g.pal = s.day + GRUM_PAL_DAYS; bump(s, 'grumPal'); }
  else if (how === 'win') { s.countries[p].treasury += grumLoot(s); for (const c of s.stats[p].neighbors) if (s.countries[c].alive) addRelation(s, p, c, GRUM_HERO); bump(s, 'grumWin'); }
  say(s, how); s.grum = { n: g.n + 1, next: s.day + GRUM_AGAIN + Math.floor(odd(s, 3) * GRUM_SPREAD), ...(g.pal ? { pal: g.pal } : {}) };
}
export function helpGrum(s: GameState, need: GrumNeed): boolean {
  const g = s.grum, k = s.countries[s.player]; if (!g || !grumReady(s) || !GRUM_NEEDS.includes(need) || k.treasury < grumCost(s)) return false;
  k.treasury -= grumCost(s);
  const good = need === g.want; next(s); delete g.off;
  if (good) {
    g.mad = Math.max(0, g.mad! - GRUM_RIGHT); g.kind = (g.kind ?? 0) + GRUM_RIGHT;
    if (g.mad <= 0) { end(s, g.kind >= (g.hard ?? 0) ? 'pal' : 'win'); return true; }
    const left = GRUM_NEEDS.filter((x) => x !== need); g.want = left[Math.floor(odd(s, s.day) * left.length)];
  } else { g.mad = Math.min(GRUM_MAD, g.mad! + GRUM_WRONG); g.off = need; }
  g.hint = Math.floor(odd(s, s.day + 1) * GRUM_HINTS); say(s, good ? 'right' : 'wrong'); return true;
}
export function lureGrum(s: GameState, to: number): boolean {
  const g = s.grum, k = s.countries[s.player], x = grumLures(s).find((l) => l.c === to); if (!g || !x || !grumReady(s) || k.treasury < grumLureCost(s)) return false;
  k.treasury -= grumLureCost(s); g.to = x.city; g.lured = to; delete g.rest; next(s);
  if (!atWar(s, s.player, to)) addRelation(s, s.player, to, GRUM_LURE_REL);
  bump(s, 'grumLure'); return true;
}
export function pushGrum(s: GameState): boolean {
  const l = grumSend(s); if (!l.length) return false;
  if (grumOpen(s)) next(s);
  s.grum!.army = true;
  return moveArmies(s, s.player, l.map((a) => a.id), s.grum!.cell!);
}
/** Karte weglegen: Er stapft weiter, und die nächste Frage kommt nach ein paar Tagen. */
export function skipGrum(s: GameState): boolean { if (!grumOpen(s)) return false; next(s); return true; }

export function grumStep(s: GameState): void {
  if (!here(s)) return;
  const g = (s.grum ??= { n: 0, next: s.day + GRUM_FIRST + Math.floor(odd(s, 1) * GRUM_SPREAD) });
  if (g.cell === undefined) {
    if (s.day < g.next || dire(s) || !quiet(s)) return;
    const c = bed(s); if (c < 0) { g.next = s.day + GRUM_AGAIN; return; }
    Object.assign(g, { cell: c, seen: [], mad: GRUM_MAD, want: GRUM_NEEDS[Math.floor(odd(s, 7) * 4)], hint: Math.floor(odd(s, 8) * GRUM_HINTS), step: s.day + 2 * GRUM_STEP, until: s.day + GRUM_DAYS, act: s.day, card: 'wake', open: s.day + 2 * GRUM_OPEN });
    g.to = goal(s, true); if (g.to < 0) g.to = goal(s, false);
    say(s, 'wake', grumLand(s)); return;
  }
  if (s.day >= g.until!) { end(s, 'gone'); return; }
  const l = grumPush(s), hit = grumDaily(s, l);
  if (hit > 0) {
    g.mad = g.mad! - hit; g.hard = (g.hard ?? 0) + hit; for (const a of l) a.strength *= 1 - GRUM_LOSS;
    if (g.mad <= 0) { end(s, (g.kind ?? 0) > g.hard ? 'pal' : 'win'); return; }
  }
  if (g.rest !== undefined && s.day >= g.rest) { delete g.rest; g.to = goal(s, false); if (g.to < 0) { end(s, 'gone'); return; } g.step = s.day; }
  if (g.rest === undefined && s.day >= g.step!) {
    const W = s.W, to = s.cities![g.to!].cell, dx = Math.sign(dxWrap(g.cell % W, to % W, W)), dy = Math.sign(Math.floor(to / W) - Math.floor(g.cell / W));
    g.cell = neighbor(g.cell, dx, dy, W, s.H); g.step = s.day + GRUM_STEP;
    if (g.cell === to) { const o = s.owner[to]; g.seen!.push(g.to!); g.rest = s.day + GRUM_REST; delete g.lured; if (s.countries[o]) addStab(s, o, GRUM_SIT); say(s, 'sit', grumLand(s)); }
  }
  if (g.card) { if (s.day >= g.open!) next(s); }
  else if (s.day >= g.act! && quiet(s) && !dire(s)) { g.card = 'ask'; g.open = s.day + GRUM_OPEN; }
}
/** Was der Minister tun würde: Er hat das Bilderbuch über Berge gelesen und weiß meistens, was fehlt. */
export function grumAdvice(s: GameState): GrumNeed | null { return grumOpen(s) && s.countries[s.player].treasury > 2 * grumCost(s) ? s.grum!.want! : null; }
