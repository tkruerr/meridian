// Käpt’n Karamell (nur Spieler): Alle paar Jahre segelt eine Piratin von Hafen zu Hafen und nascht aus den Kassen. Ihre Truhe wird dabei immer voller.
// Der Spieler errät mit den Rätseln ihres Papageis, wohin sie als Nächstes fährt, und stellt ihr dort eine Falle, schickt seine Flotte hinterher oder gibt ihr
// einen Kaperbrief gegen ein anderes Land. Wer sie erwischt, entscheidet über die Truhe. Ohne Zufallsstrom.

import { getPathFinder, orderMove } from './actions';
import { harborCell } from './cities';
import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import { cellDistance, dxWrap } from './grid';
import type { Fx } from './mods';
import { quiet } from './pace';
import { navalOf } from './path';
import { addStab } from './realm';
import { atWar } from './state';
import type { Army, GameState, PirateHint } from './types';

export const PIRATE_FIRST = 420, PIRATE_SPREAD = 260, PIRATE_AGAIN = 700, PIRATE_DAYS = 240, PIRATE_STEP = 2, PIRATE_REST = 12, PIRATE_OPEN = 9, PIRATE_RANGE = 34, PIRATE_HULL = 100;
export const PIRATE_TRAP = 50, PIRATE_GUARD = 25, PIRATE_GUARD_NEAR = 3, PIRATE_NEAR = 2.5, PIRATE_HIT = 3, PIRATE_LOSS = 0.012, PIRATE_TAKE = 14, PIRATE_SHARE = 0.35, PIRATE_CHEST = 14, PIRATE_MOST = 25, PIRATE_WAY = 42, PIRATE_TRAP_PAY = 3, PIRATE_HIRE_PAY = 14, PIRATE_FOUND = 0.2;
export const PIRATE_FOUND_REL = -20, PIRATE_BACK_REL = 14, PIRATE_BACK_STAB = 4, PIRATE_PAL_DAYS = 900, PIRATE_PAL: Fx = { fleet: 0.15, trade: 0.12 };
export const PIRATE_HINTS: readonly PirateHint[] = ['cold', 'warm', 'crowd', 'quiet', 'east', 'west', 'far', 'near'];

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + s.player * 977 + key * 5407, 0x9e3779b1) ^ Math.imul((s.pirate?.n ?? 0) * 61 + key + 17, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const dist = (s: GameState, a: number, b: number): number => cellDistance(a, b, s.W);
/** Wem der Hafen dieser Stadt gehört, oder -1 */
export function portOwner(s: GameState, city: number): number { const o = s.owner[s.cities![city].cell]; return s.countries[o]?.alive ? o : -1; }
export const pirateHere = (s: GameState): boolean => here(s) && s.pirate?.cell !== undefined;
export const pirateWon = (s: GameState): boolean => here(s) && s.pirate?.card === 'won';
export const pirateOpen = (s: GameState): boolean => pirateHere(s) && !!s.pirate!.card && s.pirate!.card !== 'won';
export const piratePal = (s: GameState): boolean => here(s) && (s.pirate?.pal ?? 0) > s.day;
/** Rätsel offen: Sie liegt noch vor Anker, und es steht noch keine Falle. Ist sie erst unterwegs, sieht jeder, wohin es geht. */
export const pirateGuess = (s: GameState): boolean => pirateHere(s) && !s.pirate!.hire && s.pirate!.card !== 'won' && s.pirate!.trap === undefined && !s.pirate!.sail && !!s.pirate!.opts;
const pay = (s: GameState, days: number): number => Math.max(2, Math.round(s.stats[s.player].income * days * 10) / 10);
export const pirateTrapCost = (s: GameState): number => pay(s, PIRATE_TRAP_PAY), pirateHireCost = (s: GameState): number => pay(s, PIRATE_HIRE_PAY);
/** Der eigene Hafen, in dem sie als Freundin ankert; -1: keiner */
export function pirateHome(s: GameState): number { let best = -1, near = Infinity; s.cities!.forEach((x, i) => { const h = portOwner(s, i) === s.player ? harborCell(s, i) : -1; if (h < 0) return; const d = dist(s, x.cell, s.countries[s.player].capital); if (d < near) { near = d; best = h; } }); return best; }
export function pirateFx(s: GameState): [number, Fx][] { return piratePal(s) ? [[s.player, PIRATE_PAL]] : []; }
/** Tage bis zum nächsten Hafen */
export const pirateEta = (s: GameState): number => Math.max(1, (s.pirate!.path!.length - 1) * PIRATE_STEP + Math.max(0, s.pirate!.step! - s.day));

// ---------- Die Rätsel des Papageis ----------
/** Zahl, in der sich die Häfen für diesen Hinweis unterscheiden, und wie deutlich der Abstand sein muss */
function trait(s: GameState, hint: PirateHint, city: number): number {
  const x = s.cities![city], at = s.pirate!.cell!, W = s.W, pole = Math.abs(Math.floor(x.cell / W) + 0.5 - s.H / 2), side = dxWrap(at % W, x.cell % W, W);
  switch (hint) {
    case 'cold': return pole / 3; case 'warm': return -pole / 3;
    case 'crowd': return Math.log(x.pop + 1) / 0.25; case 'quiet': return -Math.log(x.pop + 1) / 0.25;
    case 'east': return side / 3; case 'west': return -side / 3;
    case 'far': return dist(s, x.cell, at) / 4; default: return -dist(s, x.cell, at) / 4;
  }
}
/** Welcher der Häfen ist mit diesem Hinweis gemeint? -1: nicht eindeutig genug */
export function pirateMeans(s: GameState, hint: PirateHint, opts: readonly number[]): number {
  const l = opts.map((c) => ({ c, v: trait(s, hint, c) })).sort((a, b) => b.v - a.v);
  return l.length > 1 && l[0].v - l[1].v < 1 ? -1 : l[0]?.c ?? -1;
}
const wayTo = (s: GameState, city: number): number[] | null => {
  const h = harborCell(s, city); if (h < 0) return null;
  const w = getPathFinder(s).find(s, s.pirate!.cell!, h, navalOf(s.player), 20000); return w && w.length <= PIRATE_WAY ? w : null;
};
/** Die nächsten Häfen: drei zur Auswahl, einer davon möglichst beim Spieler. Mit Kaperbrief geht es ohne Rätsel zum vereinbarten Land. */
function plan(s: GameState): boolean {
  const r = s.pirate!, near = s.cities!.map((_, i) => i).filter((i) => { const o = portOwner(s, i), h = o < 0 ? -1 : harborCell(s, i); if (h < 0) return false; const d = dist(s, h, r.cell!); return d >= 4 && d <= PIRATE_RANGE; });
  const order = (l: number[]): number[] => l.map((i) => ({ i, v: dist(s, s.cities![i].cell, r.cell!) / PIRATE_RANGE + odd(s, s.day + 100 + i) * 0.9 + (r.seen!.includes(i) ? 2 : 0) })).sort((a, b) => a.v - b.v || a.i - b.i).map((x) => x.i);
  delete r.opts; delete r.hint; delete r.trap; delete r.sail;
  if (r.hire) for (const i of order(near.filter((i) => portOwner(s, i) === r.hire!.c)).slice(0, 4)) { const w = wayTo(s, i); if (w?.length) { r.to = i; r.path = w; return true; } }
  delete r.hire;
  const all = order(near), mine = all.find((i) => portOwner(s, i) === s.player), opts: number[] = [], ways = new Map<number, number[]>();
  for (const i of [...(mine === undefined ? [] : [mine]), ...all]) {
    if (opts.length === 3) break; if (opts.includes(i) || opts.some((o) => dist(s, s.cities![o].cell, s.cities![i].cell) < 3)) continue;
    const w = wayTo(s, i); if (w?.length) { opts.push(i); ways.set(i, w); }
  }
  if (!opts.length) return false;
  const good = PIRATE_HINTS.map((h) => ({ h, c: pirateMeans(s, h, opts) })).filter((x) => x.c >= 0);
  // Erst der Hafen, dann eines der Rätsel, die auf ihn passen: Sonst käme sie zu oft dorthin, worauf viele Rätsel passen
  const goals = [...new Set(good.map((x) => x.c))].sort((a, b) => a - b), to = goals.length ? goals[Math.floor(odd(s, s.day + 7) * goals.length)] : opts[0], fit = good.filter((x) => x.c === to);
  r.opts = opts.sort((a, b) => odd(s, s.day + 300 + a) - odd(s, s.day + 300 + b)); r.to = to; r.path = ways.get(to)!;
  if (fit.length && opts.length > 1) r.hint = fit[Math.floor(odd(s, s.day + 9) * fit.length)].h;
  return true;
}

// ---------- Was der Spieler tun kann ----------
export function trapPirate(s: GameState, city: number): boolean {
  const k = s.countries[s.player]; if (!pirateGuess(s) || !s.pirate!.opts!.includes(city) || k.treasury < pirateTrapCost(s)) return false;
  k.treasury -= pirateTrapCost(s); s.pirate!.trap = city; delete s.pirate!.card; return true;
}
/** Die drei nächsten Flotten, die nicht gerade kämpfen */
export function pirateFleets(s: GameState): Army[] {
  return pirateHere(s) ? s.armies.filter((a) => a.owner === s.player && a.kind === 'fleet' && !a.battle && !a.retreating).sort((a, b) => dist(s, a.cell, s.pirate!.cell!) - dist(s, b.cell, s.pirate!.cell!) || a.id - b.id).slice(0, 3) : [];
}
export function huntPirate(s: GameState): boolean {
  const l = pirateFleets(s), r = s.pirate; if (!r || r.hire || r.card === 'won' || !l.length) return false;
  const go = l.filter((a) => dist(s, a.cell, r.cell!) <= 1 || orderMove(s, a, r.cell!)); if (!go.length) return false;
  for (const a of go) { delete a.auto; delete a.job; } r.hunt = go.map((a) => a.id); delete r.card; return true;
}
export function haltPirate(s: GameState): boolean { if (!pirateHere(s) || !s.pirate!.hunt) return false; delete s.pirate!.hunt; return true; }
/** Schiffe, die gerade auf Konfettikanonenweite heran sind */
export const pirateClose = (s: GameState): Army[] => (pirateHere(s) && s.pirate!.hunt ? s.armies.filter((a) => s.pirate!.hunt!.includes(a.id) && a.owner === s.player && !a.battle && !a.retreating && dist(s, a.cell, s.pirate!.cell!) <= PIRATE_NEAR) : []);
export const pirateDaily = (s: GameState, l = pirateClose(s)): number => Math.min(2, l.reduce((n, a) => n + a.strength, 0) / 10000) * PIRATE_HIT;
/** Gegen wen ein Kaperbrief möglich ist: Kriegsgegner zuerst, dann die nächsten Küstenländer, nie Freunde */
export function pirateMarks(s: GameState): number[] {
  if (!pirateHere(s) || s.pirate!.hire) return [];
  const m = new Map<number, number>(), p = s.player;
  s.cities!.forEach((_, i) => { const o = portOwner(s, i), h = o < 0 ? -1 : harborCell(s, i); if (h < 0 || o === p || linked(s, p, o)) return; const d = dist(s, h, s.pirate!.cell!); if (d >= 4 && d <= PIRATE_RANGE && d < (m.get(o) ?? Infinity)) m.set(o, d); });
  return [...m].sort((a, b) => Number(atWar(s, p, b[0])) - Number(atWar(s, p, a[0])) || a[1] - b[1] || a[0] - b[0]).slice(0, 3).map((x) => x[0]);
}
export function hirePirate(s: GameState, c: number): boolean {
  const r = s.pirate, k = s.countries[s.player]; if (!r || r.card === 'won' || !pirateMarks(s).includes(c) || k.treasury < pirateHireCost(s)) return false;
  const was = { ...r }; r.hire = { c }; if (!plan(s) || !r.hire) { s.pirate = was; return false; }
  k.treasury -= pirateHireCost(s); delete r.card; delete r.hunt; bump(s, 'pirateHire'); return true;
}
export function skipPirate(s: GameState): boolean { if (!pirateOpen(s)) return false; delete s.pirate!.card; return true; }
/** Die Truhe: behalten, allen zurückgeben oder die Piratin zur Admiralin machen */
export function endPirate(s: GameState, act: 'keep' | 'back' | 'join'): boolean {
  const r = s.pirate!, p = s.player, k = s.countries[p]; if (!pirateWon(s)) return false;
  const loot = r.loot ?? 0;
  if (act === 'keep') k.treasury += loot;
  else if (act === 'join') k.treasury += loot / 2;
  else { for (const [c, v] of r.hits ?? []) { s.countries[c].treasury += v; if (c !== p && s.countries[c].alive) addRelation(s, p, c, PIRATE_BACK_REL); } addStab(s, p, PIRATE_BACK_STAB); }
  leave(s, act === 'join'); return true;
}
const say = (s: GameState, how: 'come' | 'raid' | 'share' | 'trap' | 'miss' | 'guard' | 'found' | 'won' | 'gone', c?: number, gold?: number): void => { s.events.push({ type: 'pirate', how, ...(c === undefined || c < 0 ? {} : { c }), ...(gold === undefined ? {} : { gold }) }); };
function leave(s: GameState, pal = false): void {
  const r = s.pirate!; s.pirate = { n: r.n + 1, next: s.day + PIRATE_AGAIN + (pal ? PIRATE_PAL_DAYS : 0) + Math.floor(odd(s, 3) * PIRATE_SPREAD), ...(pal ? { pal: s.day + PIRATE_PAL_DAYS } : {}) };
}
function caught(s: GameState): void { const r = s.pirate!; r.hull = 0; delete r.hunt; delete r.opts; delete r.trap; r.card = 'won'; r.open = s.day + 3 * PIRATE_OPEN; bump(s, 'pirateWon'); say(s, 'won', undefined, r.loot ?? 0); }

/** Startplatz: vor einem fremden Hafen, ein Stück von der eigenen Hauptstadt entfernt */
function dawn(s: GameState): number {
  const cap = s.countries[s.player].capital, l = s.cities!.map((_, i) => harborCell(s, i)).filter((h) => h >= 0 && dist(s, h, cap) >= 8 && dist(s, h, cap) <= 40);
  return l.length ? l[Math.floor(odd(s, 5) * l.length)] : -1;
}
function arrive(s: GameState): void {
  const r = s.pirate!, i = r.to!, o = portOwner(s, i), p = s.player, trapped = r.trap === i, missed = r.trap !== undefined && !trapped;
  r.seen!.push(i);
  if (trapped) { r.hull = r.hull! - PIRATE_TRAP; say(s, 'trap'); }
  else if (o >= 0) {
    if (missed) say(s, 'miss');
    const ward = s.armies.some((a) => a.owner === o && a.kind === 'fleet' && !a.retreating && a.strength > 3000 && dist(s, a.cell, r.cell!) <= PIRATE_GUARD_NEAR);
    if (ward && !r.hire) { r.hull = Math.max(o === p ? 0 : 10, r.hull! - PIRATE_GUARD); if (o === p) say(s, 'guard'); }
    else {
      const k = s.countries[o], gold = Math.round(Math.max(0, Math.min(k.treasury * PIRATE_SHARE, s.stats[o].income * PIRATE_TAKE, Math.max(8, s.stats[p].income * PIRATE_MOST))) * 10) / 10, cut = r.hire ? Math.round(gold * 5) / 10 : 0;
      k.treasury -= gold; s.countries[p].treasury += cut; r.loot = (r.loot ?? 0) + gold - cut;
      const h = (r.hits ??= []).find((x) => x[0] === o); if (h) h[1] += gold - cut; else r.hits.push([o, gold - cut]);
      say(s, cut ? 'share' : 'raid', o, cut || gold);
      if (r.hire && odd(s, s.day + 21) < PIRATE_FOUND) { addRelation(s, p, o, PIRATE_FOUND_REL); delete r.hire; say(s, 'found', o); }
    }
  }
  if (r.hull! <= 0) { caught(s); return; }
  r.step = s.day + PIRATE_REST; if (!plan(s)) { say(s, 'gone', undefined, r.loot); leave(s); return; }
  if (r.opts) { r.card = 'ask'; r.open = r.step; }
}
export function pirateStep(s: GameState): void {
  if (!here(s)) return;
  const r = (s.pirate ??= { n: 0, next: s.day + PIRATE_FIRST + Math.floor(odd(s, 1) * PIRATE_SPREAD) });
  if (r.cell === undefined) {
    if (s.day < r.next || !quiet(s)) return;
    const c = dawn(s); if (c < 0) { r.next = s.day + PIRATE_AGAIN; return; }
    Object.assign(r, { cell: c, seen: [], hull: PIRATE_HULL, loot: Math.round(s.stats[s.player].income * PIRATE_CHEST), step: s.day + PIRATE_REST, until: s.day + PIRATE_DAYS });
    if (!plan(s)) { s.pirate = { n: r.n, next: s.day + PIRATE_AGAIN, ...(r.pal ? { pal: r.pal } : {}) }; return; }
    r.card = 'come'; r.open = r.step; say(s, 'come'); return;
  }
  if (r.card === 'won') { if (s.day >= r.open!) endPirate(s, 'keep'); return; }
  if (s.day >= r.until!) { say(s, 'gone', undefined, r.loot); leave(s); return; }
  if (r.hunt) {
    const l = pirateClose(s), v = pirateDaily(s, l);
    if (v > 0) { r.hull = r.hull! - v; for (const a of l) a.strength *= 1 - PIRATE_LOSS; if (r.hull <= 0) { caught(s); return; } }
    const alive = s.armies.filter((a) => r.hunt!.includes(a.id) && a.owner === s.player); if (!alive.length) delete r.hunt;
    else if (s.day % 3 === 0) for (const a of alive) if (!a.battle && !a.retreating && dist(s, a.cell, r.cell) > 1.5) orderMove(s, a, r.cell, 30000);
  }
  if (s.day >= r.step!) {
    r.cell = r.path!.shift() ?? r.cell; r.step = s.day + PIRATE_STEP; r.sail = true; if (r.card) delete r.card;
    if (!r.path!.length) { delete r.card; arrive(s); return; }
  }
}
/** Der Minister hört dem Papagei genau zu */
export function pirateAdvice(s: GameState): number { const r = s.pirate; return pirateOpen(s) && pirateGuess(s) && s.countries[s.player].treasury > 2 * pirateTrapCost(s) ? (r!.hint ? pirateMeans(s, r!.hint, r!.opts!) : -1) : -1; }
