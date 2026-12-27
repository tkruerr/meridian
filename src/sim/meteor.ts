// Ein Stern fällt ins Meer: Etwa einmal im Jahr stürzt eine Sternschnuppe vor eine Küste. Flotten mehrerer Länder fahren um die Wette hin, auch die der Bots,
// und wer den Stern zuerst aus dem Wasser hat, darf ihn behalten. Der Spieler schickt eine Flotte, mietet ein Forscherboot oder tut sich mit einem anderen Land
// zusammen. Trifft er an der Fundstelle auf ein fremdes Team, kann er teilen oder rempeln. Ohne Zufallsstrom.

import { getPathFinder, orderMove } from './actions';
import { seaPort } from './cities';
import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { dire, quiet } from './pace';
import { navalOf } from './path';
import { addStab } from './realm';
import { atWar } from './state';
import type { Army, GameState, MeteorUse } from './types';

export const METEOR_FIRST = 170, METEOR_GAP = 330, METEOR_SPREAD = 160, METEOR_DAYS = 130, METEOR_WORK = 12, METEOR_NEAR = 2, METEOR_RANGE = 70, METEOR_TEAMS = 3, METEOR_CROWD = 0.6, METEOR_LEAD = 4, METEOR_ANGRY = -40, METEOR_MOST = 1.5;
export const METEOR_BOAT = 0.6, METEOR_BOAT_WAIT = 6, METEOR_BOAT_PAY = 8, METEOR_REL = 14, METEOR_PUSH_REL = -12, METEOR_PUSH_DAYS = 6, METEOR_SELL = 22, METEOR_BACK_REL = 12, METEOR_BACK_STAB = 4, METEOR_USE_DAYS = 900, METEOR_OPEN = 14;
export const METEOR_FX: Record<'lab' | 'lamp', Fx> = { lab: { research: 0.12 }, lamp: { stab: 5, trade: 0.08 } };
export type MeteorAct = 'fleet' | 'boat' | 'skip' | 'share' | 'push' | 'race' | MeteorUse;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + s.player * 977 + key * 6421, 0x9e3779b1) ^ Math.imul((s.meteor?.n ?? 0) * 71 + key + 13, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const dist = (s: GameState, a: number, b: number): number => cellDistance(a, b, s.W);
export const meteorOn = (s: GameState): boolean => s.meteor?.cell !== undefined;
export const meteorFell = (s: GameState): boolean => here(s) && s.meteor?.card === 'fall';
export const meteorMeet = (s: GameState): boolean => here(s) && s.meteor?.card === 'meet';
export const meteorWon = (s: GameState): boolean => here(s) && s.meteor?.card === 'won';
/** Diese Flotte ist zum Stern unterwegs und soll nicht nach Hause geschickt werden */
export const meteorCrew = (s: GameState, id: number): boolean => meteorOn(s) && s.meteor!.teams!.some((x) => x[1] === id);
const pay = (s: GameState, c: number, days: number): number => Math.max(2, Math.round(s.stats[c].income * days * 10) / 10);
export const meteorBoatCost = (s: GameState): number => pay(s, s.player, METEOR_BOAT_PAY);
export const meteorGold = (s: GameState, c = s.player): number => pay(s, c, METEOR_SELL);
export const meteorDone = (s: GameState, c: number): number => s.meteor?.work?.find((x) => x[0] === c)?.[1] ?? 0;
/** Wirkung des Sterns, geteilt nur halb */
export const meteorUse = (kind: 'lab' | 'lamp', half?: true): Fx => (half ? (Object.fromEntries(Object.entries(METEOR_FX[kind]).map(([k, v]) => [k, v / 2])) as Fx) : METEOR_FX[kind]);
/** Teilen wollen die anderen nur, solange sie nicht schon weit vorn liegen und dich nicht zu sehr ablehnen */
export const meteorShare = (s: GameState): boolean => meteorMeet(s) && meteorDone(s, s.meteor!.foe!) - meteorDone(s, s.player) <= METEOR_LEAD && relation(s, s.player, s.meteor!.foe!) >= METEOR_ANGRY;
export function meteorFx(s: GameState): [number, Fx][] { return (s.meteor?.own ?? []).filter((x) => x.until > s.day).map((x) => [x.c, meteorUse(x.kind, x.half)]); }

const idle = (a: Army): boolean => a.kind === 'fleet' && !a.battle && !a.retreating;
/** Die nächste eigene Flotte und ihr Seeweg */
export function meteorFleet(s: GameState): { a: Army; days: number } | null {
  if (!meteorOn(s)) return null;
  for (const a of s.armies.filter((x) => x.owner === s.player && idle(x)).sort((x, y) => dist(s, x.cell, s.meteor!.cell!) - dist(s, y.cell, s.meteor!.cell!) || x.id - y.id).slice(0, 2)) {
    if (dist(s, a.cell, s.meteor!.cell!) <= METEOR_NEAR) return { a, days: 0 };
    const w = getPathFinder(s).find(s, a.cell, s.meteor!.cell!, navalOf(a.owner), 40000); if (w?.length) return { a, days: w.length };
  }
  return null;
}
/** Tage, bis ein gemietetes Boot dort ist: vom nächsten eigenen Hafen aus, ohne Küste etwas länger */
export function meteorBoatDays(s: GameState): number {
  let d = Infinity; s.cities!.forEach((x, i) => { if (s.owner[x.cell] === s.player) { const h = seaPort(s, i); d = Math.min(d, h >= 0 ? dist(s, h, s.meteor!.cell!) : dist(s, x.cell, s.meteor!.cell!) + 10); } });
  return Math.min(60, METEOR_BOAT_WAIT + Math.ceil(d));
}
/** Wer gerade an der Fundstelle arbeitet und wie viel er am Tag schafft */
export function meteorPower(s: GameState): [number, number][] {
  const r = s.meteor!, m = new Map<number, number>();
  for (const a of s.armies) if (idle(a) && dist(s, a.cell, r.cell!) <= METEOR_NEAR && (a.owner === s.player || r.teams!.some((x) => x[1] === a.id))) m.set(a.owner, Math.min(METEOR_MOST, (m.get(a.owner) ?? 0) + a.strength / 20000));
  if (r.boat !== undefined && s.day >= r.boat) m.set(s.player, Math.min(METEOR_MOST, (m.get(s.player) ?? 0) + METEOR_BOAT));
  for (const [c, day] of r.pushed ?? []) if (s.day < day) m.delete(c);
  // Zusammen stört man sich nicht, sonst wird es eng im Wasser
  const sides = new Set([...m.keys()].map((c) => (c === r.pal ? s.player : c))).size;
  return [...m].map(([c, v]) => [c, sides > 1 ? v * METEOR_CROWD : v]);
}
/** Alle, die mitmachen: erst der Weiteste, bei Gleichstand der Nähere */
export function meteorRace(s: GameState): { c: number; done: number; days: number }[] {
  const r = s.meteor!, l = new Map<number, number>();
  for (const [c, id] of r.teams!) { const a = s.armies.find((x) => x.id === id); if (a && s.countries[c].alive) l.set(c, Math.max(0, Math.ceil(dist(s, a.cell, r.cell!)) - METEOR_NEAR)); }
  if (here(s)) { const mine = s.armies.filter((a) => r.sent?.includes(a.id)).map((a) => Math.max(0, Math.ceil(dist(s, a.cell, r.cell!)) - METEOR_NEAR)); if (r.boat !== undefined) mine.push(Math.max(0, r.boat - s.day)); if (mine.length) l.set(s.player, Math.min(...mine)); }
  return [...l].map(([c, days]) => ({ c, days, done: meteorDone(s, c) })).sort((a, b) => b.done - a.done || a.days - b.days || a.c - b.c);
}

/** Fundstelle: offenes Meer, ein Stück vor einer Küste, meistens in der Gegend des Spielers */
function spot(s: GameState): number {
  const near = here(s), cap = near ? s.countries[s.player].capital : -1, W = s.W, l: number[] = [];
  s.cities!.forEach((_, i) => { const h = seaPort(s, i); if (h >= 0 && (!near || dist(s, h, cap) <= 40)) l.push(h); });
  for (let k = 0; k < 40 && l.length; k++) {
    const h = l[Math.floor(odd(s, 40 + k) * l.length)], y = Math.floor(h / W) + Math.round((odd(s, 90 + k) - 0.5) * 16), x = ((h % W) + Math.round((odd(s, 140 + k) - 0.5) * 20) + W) % W, c = y * W + x;
    if (y < 8 || y >= s.H - 8 || dist(s, c, h) < 5 || s.terrain[c] !== 0) continue;
    let open = true; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (s.terrain[c + dy * W + dx] !== 0) open = false;
    if (open && getPathFinder(s).find(s, h, c, navalOf(Math.max(0, s.player)), 20000)) return c;
  }
  return -1;
}
/** Welche Länder ihre Flotte losschicken: die nächsten mit Schiffen, die gerade keinen Krieg führen */
function muster(s: GameState): [number, number][] {
  const best = new Map<number, Army>(), at = s.meteor!.cell!;
  for (const a of s.armies) { if (a.owner === s.player || !idle(a) || a.strength < 5000 || dist(s, a.cell, at) > METEOR_RANGE || !s.countries[a.owner]?.alive || s.countries.some((x) => x.alive && atWar(s, a.owner, x.id))) continue; const b = best.get(a.owner); if (!b || dist(s, a.cell, at) < dist(s, b.cell, at)) best.set(a.owner, a); }
  const out: [number, number][] = [];
  for (const a of [...best.values()].sort((a, b) => dist(s, a.cell, at) - dist(s, b.cell, at) || a.id - b.id)) { if (out.length === METEOR_TEAMS) break; if (odd(s, 200 + a.owner) < 0.8 && (dist(s, a.cell, at) <= 1 || orderMove(s, a, at, 40000))) out.push([a.owner, a.id]); }
  return out;
}
export function meteorAct(s: GameState, act: MeteorAct): boolean {
  const r = s.meteor, p = s.player; if (!r || !here(s)) return false; const k = s.countries[p];
  if (act === 'lab' || act === 'lamp' || act === 'sell' || act === 'back') {
    if (!meteorWon(s)) return false; const half = r.pal !== undefined; delete r.card; delete r.pal;
    if (act === 'sell') k.treasury += meteorGold(s) / (half ? 2 : 1);
    else if (act === 'back') { for (const c of s.stats[p].neighbors) if (s.countries[c].alive) addRelation(s, p, c, METEOR_BACK_REL); addStab(s, p, METEOR_BACK_STAB); }
    else r.own = [...(r.own ?? []).filter((x) => x.c !== p), { c: p, until: s.day + METEOR_USE_DAYS, kind: act, ...(half ? { half } : {}) }];
    return true;
  }
  if (!meteorOn(s)) return false;
  if (act === 'fleet') { const f = meteorFleet(s); if (!f || r.sent?.includes(f.a.id) || (f.days > 0 && !orderMove(s, f.a, r.cell!, 40000))) return false; delete f.a.auto; delete f.a.job; (r.sent ??= []).push(f.a.id); if (r.card === 'fall') delete r.card; return true; }
  if (act === 'boat') { const v = meteorBoatCost(s); if (r.boat !== undefined || k.treasury < v) return false; k.treasury -= v; r.boat = s.day + meteorBoatDays(s); if (r.card === 'fall') delete r.card; return true; }
  if (act === 'skip') { if (r.card !== 'fall') return false; delete r.card; return true; }
  if (r.card !== 'meet' || r.foe === undefined) return false;
  if (act === 'share' && !meteorShare(s)) return false;
  const c = r.foe; delete r.card;
  if (act === 'share') { r.pal = c; addRelation(s, p, c, METEOR_REL); const w = r.work!.find((x) => x[0] === c), mine = r.work!.find((x) => x[0] === p); if (w && mine) { mine[1] += w[1]; w[1] = 0; } }
  else if (act === 'push') { (r.pushed ??= []).push([c, s.day + METEOR_PUSH_DAYS]); addRelation(s, p, c, METEOR_PUSH_REL); }
  return true;
}
const say = (s: GameState, how: 'fall' | 'meet' | 'won' | 'lost' | 'gone', c?: number): void => { s.events.push({ type: 'meteor', how, ...(c === undefined ? {} : { c }) }); };
function finish(s: GameState, c: number): void {
  const r = s.meteor!, mine = here(s) && c === s.player, joined = here(s) && (r.boat !== undefined || !!r.sent?.length), pal = r.pal;
  s.meteor = { n: r.n + 1, next: s.day + METEOR_GAP + Math.floor(odd(s, 1) * METEOR_SPREAD), own: (r.own ?? []).filter((x) => x.until > s.day) };
  for (const [, id] of r.teams!) { const a = s.armies.find((x) => x.id === id); if (a) delete a.wait; }
  if (c < 0) { if (joined) say(s, 'gone'); return; }
  if (mine) { Object.assign(s.meteor, { card: 'won', open: s.day + METEOR_OPEN, ...(pal === undefined ? {} : { pal }) }); if (pal !== undefined && s.countries[pal].alive) s.countries[pal].treasury += meteorGold(s, pal) / 2; bump(s, 'meteor'); say(s, 'won'); return; }
  // Bots stellen ihn ins Labor, wenn sie gern forschen, sonst auf den Turm
  s.meteor.own = [...s.meteor.own!.filter((x) => x.c !== c), { c, until: s.day + METEOR_USE_DAYS, kind: odd(s, 300 + c) < 0.5 ? 'lab' : 'lamp' }]; if (here(s)) say(s, 'lost', c);
}
export function meteorStep(s: GameState): void {
  if (!s.cities) return;
  const r = (s.meteor ??= { n: 0, next: s.day + METEOR_FIRST + Math.floor(odd(s, 1) * METEOR_SPREAD) });
  if (r.cell === undefined) {
    if (r.card === 'won') { if (!here(s)) delete r.card; else if (s.day >= r.open!) meteorAct(s, meteorAdvice(s)); return; }
    if (s.day < r.next || dire(s) || (here(s) && !quiet(s))) return;
    const c = spot(s); if (c < 0) { r.next = s.day + METEOR_GAP; r.n++; return; }
    Object.assign(r, { cell: c, until: s.day + METEOR_DAYS, work: [], teams: [] }); r.teams = muster(s);
    if (here(s)) { r.card = 'fall'; r.open = s.day + METEOR_OPEN; say(s, 'fall'); } return;
  }
  if (s.day >= r.until!) { finish(s, -1); return; }
  if (r.card && s.day >= r.open!) delete r.card;
  for (const [c, id] of r.teams!) { const a = s.armies.find((x) => x.id === id); if (a && c === a.owner && a.next < 0 && idle(a) && dist(s, a.cell, r.cell) > 1.5 && (s.day + id) % 5 === 0) orderMove(s, a, r.cell, 40000); }
  // Wer untergeht oder in den Krieg ziehen muss, ist raus
  if (s.day % 5 === 0) r.teams = r.teams!.filter(([c, id]) => s.countries[c].alive && s.armies.some((a) => a.id === id) && !s.countries.some((x) => x.alive && atWar(s, c, x.id)));
  const l = meteorPower(s), p = s.player;
  for (const [c, v] of l) { const who = c === r.pal ? p : c, w = r.work!.find((x) => x[0] === who); if (w) w[1] += v; else r.work!.push([who, v]); }
  if (!l.length) return;
  const top = [...r.work!].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; if (top[1] >= METEOR_WORK) { finish(s, top[0]); return; }
  if (here(s) && r.foe === undefined && l.some((x) => x[0] === p)) { const f = l.filter((x) => x[0] !== p && !atWar(s, p, x[0])).sort((a, b) => meteorDone(s, b[0]) - meteorDone(s, a[0]) || a[0] - b[0])[0]; if (f) { r.foe = f[0]; r.card = 'meet'; r.open = s.day + METEOR_OPEN; say(s, 'meet', f[0]); } }
}
/** Was der Minister täte */
export function meteorAdvice(s: GameState): MeteorAct {
  const k = s.countries[s.player];
  if (meteorWon(s)) return (k.stab ?? 60) < 45 ? 'lamp' : 'lab';
  if (meteorMeet(s)) return meteorDone(s, s.player) > meteorDone(s, s.meteor!.foe!) + 3 ? 'race' : meteorShare(s) ? 'share' : 'push';
  const f = meteorFleet(s), busy = s.countries.some((x) => x.alive && atWar(s, s.player, x.id));
  return f && !busy ? 'fleet' : k.treasury > 3 * meteorBoatCost(s) ? 'boat' : 'skip';
}
