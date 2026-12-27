// Wirbelstürme: Ein paar Mal im Jahr zieht irgendwo auf der Welt ein Sturm vom Meer an Land. Wo er wütet, kommen Heere und Flotten bei allen Ländern kaum
// voran und treffen schlecht, Schiffe gehen verloren, und Städte brauchen danach Geld. Quaki, der Wetterfrosch, sagt den Weg voraus und liegt meistens richtig.
// Zieht der Sturm auf eigene Städte zu, wählt der Spieler: Sandsäcke, Windräder oder abwarten. Danach kann er anderen helfen. Ohne Zufallsstrom.

import { seaPort } from './cities';
import { bump } from './counters';
import { addRelation, alliesOf, relation } from './diplomacy';
import { cellDistance } from './grid';
import { dire } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { Army, GameState } from './types';

export const STORM_FIRST = 70, STORM_GAP = 110, STORM_SPREAD = 90, STORM_NAMES = 12, STORM_LEAD = 24, STORM_AFTER = 26, STORM_FADE = 0.055, STORM_TRUE = 0.7;
export const STORM_SPEED = 0.45, STORM_HIT = 0.75, STORM_WET = 0.008, STORM_CITY = 2.5, STORM_CITIES = 4, STORM_STAB = -2;
export const STORM_BAGS = 3, STORM_MILLS = 3, STORM_WIND = 12, STORM_BRAVE = 2, STORM_AID = 5, STORM_AID_BIG = 12, STORM_AID_REL = 18, STORM_AID_BIG_REL = 35, STORM_AID_STAB = 1, STORM_AID_DAYS = 14, STORM_FRIEND = 30, STORM_FRIEND_DAYS = 4;
export type StormAct = 'bags' | 'mills' | 'wait' | 'aid' | 'big' | 'no';

function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 7001, 0x9e3779b1) ^ Math.imul((s.storm?.n ?? 0) * 83 + key + 29, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const here = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const stormOn = (s: GameState): boolean => s.storm?.path !== undefined;
export const stormCell = (s: GameState): number => s.storm!.path![s.storm!.at!];
export const stormSize = (s: GameState): number => 4 + 1.6 * s.storm!.power!;
export const stormName = (s: GameState): number => (s.storm!.n + Math.floor((s.relSeed ?? 0) % STORM_NAMES)) % STORM_NAMES;
export const inStorm = (s: GameState, cell: number): boolean => s.storm?.path !== undefined && cellDistance(cell, stormCell(s), s.W) <= stormSize(s);
export const stormSpeed = (s: GameState, a: Army): number => (inStorm(s, a.cell) ? STORM_SPEED : 1);
export const stormHit = (s: GameState, a: Army): number => (inStorm(s, a.cell) ? STORM_HIT : 1);
const pay = (s: GameState, days: number): number => Math.max(1, Math.round(s.stats[s.player].income * days * 10) / 10);
export const stormCost = (s: GameState, act: StormAct): number => (act === 'bags' ? pay(s, STORM_BAGS) : act === 'mills' ? pay(s, STORM_MILLS) : act === 'aid' ? pay(s, STORM_AID) : act === 'big' ? pay(s, STORM_AID_BIG) : 0);
export const stormWind = (s: GameState): number => pay(s, STORM_WIND);
/** Eigene Städte auf dem vorhergesagten Weg, die nächste zuerst: Stadt und Tage bis dahin */
export function stormAhead(s: GameState, c = s.player): { city: number; days: number }[] {
  const r = s.storm; if (!r?.path || c < 0) return [];
  const out: { city: number; days: number }[] = [], size = stormSize(s) * 0.55;
  s.cities!.forEach((x, i) => { if (s.owner[x.cell] !== c || r.hit!.includes(i)) return; for (let k = r.at!; k < r.path!.length; k++) if (cellDistance(x.cell, r.path![k], s.W) <= size) { out.push({ city: i, days: k - r.at! }); break; } });
  return out.sort((a, b) => a.days - b.days || s.cities![b.city].pop - s.cities![a.city].pop);
}
export const stormWarn = (s: GameState): boolean => here(s) && stormOn(s) && s.storm!.card === 'warn';
export const stormHelp = (s: GameState): boolean => here(s) && !!s.storm?.need;

/** Weg vom Punkt (x, y) in Richtung a, leicht gebogen */
function track(s: GameState, x: number, y: number, a: number, bend: number, n: number): number[] {
  const l: number[] = [];
  for (let i = 0; i < n; i++) { if (y < 6 || y >= s.H - 6) break; l.push(Math.floor(y) * s.W + (((Math.floor(x) % s.W) + s.W) % s.W)); x += Math.cos(a); y += Math.sin(a); a += bend; }
  return l;
}
/** Wohin er zieht: meistens in die Gegend des Spielers, sonst irgendwohin, wo Menschen am Meer wohnen */
function brew(s: GameState): boolean {
  const r = s.storm!, near = here(s) && odd(s, 2) < 0.7, cap = near ? s.countries[s.player].capital : 0, coast = s.cities!.map((_, i) => i).filter((i) => seaPort(s, i) >= 0 && s.countries[s.owner[s.cities![i].cell]] && (!near || cellDistance(s.cities![i].cell, cap, s.W) <= 30));
  if (!coast.length) return false;
  const own = coast.filter((i) => s.owner[s.cities![i].cell] === s.player), pool = near && own.length && odd(s, 3) < 0.6 ? own : coast, goal = s.cities![pool[Math.floor(odd(s, 4) * pool.length)]].cell, gx = (goal % s.W) + 0.5, gy = Math.floor(goal / s.W) + 0.5;
  for (let k = 0; k < 24; k++) {
    const a = (Math.floor(odd(s, 5) * 24) + k * 5) * (Math.PI / 12), bend = (odd(s, 6) - 0.5) * 0.03, back = track(s, gx, gy, a + Math.PI, -bend, STORM_LEAD + 1);
    if (back.length <= STORM_LEAD || s.terrain[back[STORM_LEAD]] !== 0 || back.filter((c) => s.terrain[c] === 0).length < STORM_LEAD * 0.6) continue;
    r.path = [...back.reverse(), ...track(s, gx, gy, a, bend, STORM_AFTER).slice(1)]; Object.assign(r, { at: 0, power: 2 + odd(s, 7) * 1.4, hit: [] });
    if (near && (stormAhead(s)[0]?.days ?? 99) < 8) { delete r.path; continue; } // Sonst bliebe keine Zeit zum Vorbereiten
    if (odd(s, 8) >= STORM_TRUE) r.veer = 7 + Math.floor(odd(s, 9) * 6);
    return true;
  }
  return false;
}
/** Quaki hat sich geirrt: Der Sturm biegt vorher ab */
function veer(s: GameState): void {
  const r = s.storm!, c = stormCell(s), b = r.path![Math.min(r.path!.length - 1, r.at! + 3)], W = s.W; delete r.veer;
  let dx = (b % W) - (c % W); if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
  const a = Math.atan2(Math.floor(b / W) - Math.floor(c / W), dx), side = odd(s, 10) < 0.5 ? -1 : 1;
  r.path = [...r.path!.slice(0, r.at!), ...track(s, (c % W) + 0.5, Math.floor(c / W) + 0.5, a + side * 1.1, side * 0.02, STORM_LEAD + 8)];
}
export function stormAct(s: GameState, act: StormAct): boolean {
  const r = s.storm, p = s.player; if (p < 0 || !r) return false;
  const k = s.countries[p], cost = stormCost(s, act); if (k.treasury < cost) return false;
  if (act === 'bags' || act === 'mills' || act === 'wait') { if (!stormWarn(s)) return false; k.treasury -= cost; if (act !== 'wait') r.pick = act; delete r.card; return true; }
  if (!stormHelp(s)) return false;
  const c = r.need!.c; delete r.need; if (act === 'no') return true;
  k.treasury -= cost; s.countries[c].treasury += cost; addRelation(s, p, c, act === 'big' ? STORM_AID_BIG_REL : STORM_AID_REL); addStab(s, p, STORM_AID_STAB); bump(s, 'stormAid'); s.events.push({ type: 'storm', how: 'aid', c, gold: cost }); return true;
}
function wreck(s: GameState, i: number): void {
  const r = s.storm!, o = s.owner[s.cities![i].cell], k = s.countries[o]; r.hit!.push(i); if (!k?.alive) return;
  const list = (r.toll ??= []), t = list.find((x) => x[0] === o) ?? (list.push([o, 0, 0]), list[list.length - 1]); if (++t[1] > STORM_CITIES) return;
  const mine = o === s.player;
  if (mine && t[1] === 1) { s.events.push({ type: 'storm', how: r.pick ?? 'hit', city: i, ...(r.pick === 'mills' ? { gold: stormWind(s) } : {}) }); if (r.pick === 'bags') { addStab(s, o, STORM_BRAVE); bump(s, 'stormSafe'); } else if (r.pick === 'mills') k.treasury += stormWind(s); }
  if (mine && r.pick === 'bags') return;
  const v = Math.min(k.treasury, s.stats[o].income * STORM_CITY); k.treasury -= Math.max(0, v); t[2] += Math.max(0, v); addStab(s, o, STORM_STAB);
}
function calm(s: GameState): void {
  const r = s.storm!, p = s.player, toll = r.toll ?? [], next: NonNullable<GameState['storm']> = { n: r.n + 1, next: s.day + STORM_GAP + Math.floor(odd(s, 1) * STORM_SPREAD) };
  if (here(s)) {
    const lost = toll.find((x) => x[0] === p)?.[2] ?? 0;
    // Wer selbst etwas abbekommen hat, bekommt Hilfe von seinem besten Freund; sonst kann er selbst helfen
    if (lost > 0) { const f = alliesOf(s, p).filter((c) => s.countries[c].alive && c !== p && s.countries[c].treasury > lost && relation(s, p, c) >= STORM_FRIEND).sort((a, b) => relation(s, p, b) - relation(s, p, a) || a - b)[0]; if (f !== undefined) { const v = Math.round(Math.min(lost, s.stats[p].income * STORM_FRIEND_DAYS) * 10) / 10; s.countries[f].treasury -= v; s.countries[p].treasury += v; s.events.push({ type: 'storm', how: 'friend', c: f, gold: v }); } }
    else if (!dire(s)) { const w = toll.filter((x) => x[0] !== p && x[1] >= 2 && s.countries[x[0]].alive && !atWar(s, p, x[0])).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; if (w) { next.need = { c: w[0], cities: Math.min(w[1], STORM_CITIES), until: s.day + STORM_AID_DAYS, name: stormName(s) }; s.events.push({ type: 'storm', how: 'need', c: w[0] }); } }
  }
  s.storm = next;
}
export function stormStep(s: GameState): void {
  if (!s.cities) return;
  const r = (s.storm ??= { n: 0, next: s.day + STORM_FIRST + Math.floor(odd(s, 1) * STORM_SPREAD) });
  if (r.need && s.day >= r.need.until) delete r.need;
  if (!r.path) { if (s.day < r.next || r.need) return; if (!brew(s)) { r.n++; r.next = s.day + 20; return; } if (stormAhead(s).length) { r.card = 'warn'; s.events.push({ type: 'storm', how: 'warn' }); } return; }
  r.at!++; if (r.at! >= r.path.length) { calm(s); return; }
  const c = stormCell(s); if (s.terrain[c] !== 0) r.power = r.power! - STORM_FADE; if (r.power! < 0.8) { calm(s); return; }
  if (r.veer !== undefined && r.at! >= r.veer) {
    const was = here(s) && stormAhead(s).length > 0; veer(s); const now = here(s) && stormAhead(s).length > 0;
    if (was && !now) s.events.push({ type: 'storm', how: 'veer' }); else if (now && !was && !r.pick) { r.card = 'warn'; s.events.push({ type: 'storm', how: 'warn' }); }
  }
  const size = stormSize(s) * 0.55; s.cities.forEach((x, i) => { if (!r.hit!.includes(i) && cellDistance(x.cell, c, s.W) <= size) wreck(s, i); });
  for (const a of s.armies) if (s.terrain[a.cell] === 0 && inStorm(s, a.cell)) a.strength *= 1 - STORM_WET;
  // Zu spät für Sandsäcke, oder er zieht vorbei
  if (r.card && (!stormAhead(s).length || r.hit!.some((i) => s.owner[s.cities![i].cell] === s.player))) delete r.card;
}
/** Der Minister geht auf Nummer sicher */
export function stormAdvice(s: GameState): StormAct { return stormWarn(s) ? (s.countries[s.player].treasury > 2 * stormCost(s, 'bags') ? 'bags' : 'wait') : s.countries[s.player].treasury > 6 * stormCost(s, 'aid') ? 'aid' : 'no'; }
