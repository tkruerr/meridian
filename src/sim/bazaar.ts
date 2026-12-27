// Der fliegende Basar (nur Spieler): Ein paar Mal in jeder Partie legt ein Zeppelin voller Wunderdinge am Palast an. Der Preis fällt jeden Tag, aber drei andere
// Länder schleichen um dasselbe Stück herum, und jedes greift zu, sobald es ihm billig genug ist. Jedes Wunderding gibt es nur einmal auf der Welt, und es steht
// in einer Stadt: Wer die Stadt hat, hat das Wunderding. Was ein anderer wegschnappt, kann man sich also noch holen. Ohne Zufallsstrom.

import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import type { Fx } from './mods';
import { dire, quiet } from './pace';
import { spyChance } from './spy';
import { atWar, updateStats } from './state';
import type { BazaarId, GameState } from './types';

export const BAZAAR_FX: Record<BazaarId, Fx> = {
  boots: { speed: 0.12 }, spoon: { food: 0.4, regen: 0.1 }, goose: { income: 0.05 }, horn: { def: 0.07 }, specs: { spy: 0.12, spyDef: 0.08 },
  pillow: { stab: 4, weary: -0.2 }, kettle: { research: 0.08 }, drum: { dmg: 0.05 }, compass: { trade: 0.25 }, hammer: { build: -0.12 },
};
export const BAZAAR_IDS = Object.keys(BAZAAR_FX) as BazaarId[];
export const BAZAAR_FIRST = 200, BAZAAR_GAP = 170, BAZAAR_SPREAD = 120, BAZAAR_DAYS = 24, BAZAAR_TOP = 60, BAZAAR_FALL = 0.036, BAZAAR_FLOOR = 0.25, BAZAAR_LOW = 0.28, BAZAAR_HIGH = 0.8, BAZAAR_FUSS = 3, BAZAAR_FUSS_DAYS = 6;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + s.player * 977 + key * 4591, 0x9e3779b1) ^ Math.imul((s.bazaar?.n ?? 0) * 71 + key + 5, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const bazaarOpen = (s: GameState): boolean => here(s) && !!s.bazaar?.lot;
/** Heutiger Preis: Er fällt jeden Tag um denselben Betrag, bis auf ein Viertel */
export function bazaarPrice(s: GameState, day = s.day): number { const l = s.bazaar!.lot!; return Math.max(1, Math.round(l.top * Math.max(BAZAAR_FLOOR, 1 - BAZAAR_FALL * Math.max(0, day - l.from)) * 10) / 10); }
export const bazaarFuss = (s: GameState): number => Math.max(1, Math.round(s.stats[s.player].income * BAZAAR_FUSS * 10) / 10);
/** Wem ein Wunderding gehört: dem Land, in dessen Stadt es steht */
export function bazaarOwner(s: GameState, cell: number): number { const o = s.owner[cell]; return s.countries[o]?.alive ? o : -1; }
export function* bazaarFx(s: GameState): Generator<[number, Fx]> { for (const a of s.bazaar?.arts ?? []) { const o = bazaarOwner(s, a.cell); if (o >= 0) yield [o, BAZAAR_FX[a.id]]; } }
/** Wie nah ein Mitbewerber am Zugreifen ist. Man sieht es ihm an, aber nicht auf den Tag genau. */
export function bazaarMood(s: GameState, i: number): 'away' | 'cool' | 'peek' | 'purse' {
  const l = s.bazaar!.lot!, r = l.who[i]; if ((r.off ?? 0) > s.day) return 'away';
  const v = bazaarPrice(s) / l.top - r.max + (odd(s, 60 + i * 9 + Math.floor((s.day - l.from) / 3)) - 0.5) * 0.12;
  return v > 0.28 ? 'cool' : v > 0.11 ? 'peek' : 'purse';
}
/** Mitbewerber: reiche Länder, am liebsten Feinde und Nachbarn. Von denen kann man sich das Stück später holen. */
function buyers(s: GameState, top: number): number[] {
  const p = s.player, near = new Set(s.stats[p].neighbors);
  return s.countries.filter((c) => c.id !== p && c.alive && c.treasury > top * 0.35 && s.owner[c.capital] === c.id).map((c) => ({ c: c.id, v: (atWar(s, p, c.id) ? 2 : near.has(c.id) ? 1 : c.continent === s.countries[p].continent ? 0.4 : 0) + odd(s, 200 + c.id) }))
    .sort((a, b) => b.v - a.v || a.c - b.c).slice(0, 3).map((x) => x.c);
}
function sold(s: GameState, c: number, price: number): void {
  const b = s.bazaar!, id = b.lot!.id, cell = s.countries[c].capital; s.countries[c].treasury = Math.max(0, s.countries[c].treasury - price);
  (b.arts ??= []).push({ id, cell, c }); if (c === s.player) bump(s, 'bazaar');
  s.events.push({ type: 'bazaar', how: c === s.player ? 'mine' : 'gone', id, c, gold: price }); leave(s); updateStats(s);
}
function leave(s: GameState): void { const b = s.bazaar!; delete b.lot; b.next = s.day + BAZAAR_GAP + Math.floor(odd(s, 3) * BAZAAR_SPREAD); }
export function buyBazaar(s: GameState): boolean {
  if (!bazaarOpen(s)) return false;
  const price = bazaarPrice(s); if (s.countries[s.player].treasury < price) return false;
  sold(s, s.player, price); return true;
}
/** Emil verwickelt einen Mitbewerber in ein Gespräch über Rabattmarken. Geht bei jedem nur einmal. */
export function fussBazaar(s: GameState, i: number): boolean {
  const l = s.bazaar?.lot, r = l?.who[i], k = s.countries[s.player]; if (!bazaarOpen(s) || !r || r.off !== undefined || k.treasury < bazaarFuss(s)) return false;
  k.treasury -= bazaarFuss(s); r.off = s.day + BAZAAR_FUSS_DAYS; return true;
}
// ---------- Heimlich holen ----------
export const SNEAK_DAYS = 12, SNEAK_REST = 150, SNEAK_PAY = 10, SNEAK_CAUGHT = -18, SNEAK_WARY = -5;
export const sneakCost = (s: GameState): number => Math.max(2, Math.round(s.stats[s.player].income * SNEAK_PAY * 10) / 10);
const artOf = (s: GameState, id: BazaarId) => s.bazaar?.arts?.find((a) => a.id === id);
export function sneakChance(s: GameState, id: BazaarId): number { const a = artOf(s, id), o = a ? bazaarOwner(s, a.cell) : -1; return o < 0 ? 0 : Math.max(0.15, Math.min(0.85, spyChance(s, s.player, o))); }
export function sneakBlock(s: GameState, id: BazaarId): '' | 'none' | 'friend' | 'busy' | 'rest' | 'gold' {
  const b = s.bazaar, a = artOf(s, id), o = a ? bazaarOwner(s, a.cell) : -1;
  if (!here(s) || !b || o < 0 || o === s.player) return 'none';
  return b.sneak ? 'busy' : linked(s, s.player, o) ? 'friend' : (b.rest ?? 0) > s.day ? 'rest' : s.countries[s.player].treasury < sneakCost(s) ? 'gold' : '';
}
export function sneakBazaar(s: GameState, id: BazaarId): boolean {
  if (sneakBlock(s, id)) return false;
  s.countries[s.player].treasury -= sneakCost(s); s.bazaar!.sneak = { id, until: s.day + SNEAK_DAYS }; return true;
}
function sneakEnd(s: GameState): void {
  const b = s.bazaar!, x = b.sneak!, p = s.player, a = artOf(s, x.id), o = a ? bazaarOwner(s, a.cell) : -1; delete b.sneak;
  if (!a || o < 0 || o === p || capitalLost(s)) return; // inzwischen erobert oder verloren
  b.rest = s.day + SNEAK_REST;
  if (odd(s, s.day * 3 + 77) < sneakChance(s, x.id)) { a.cell = s.countries[p].capital; a.c = p; addRelation(s, p, o, SNEAK_WARY); bump(s, 'bazaarLoot'); s.events.push({ type: 'bazaar', how: 'sneak', id: x.id, c: o }); updateStats(s); }
  else { addRelation(s, p, o, SNEAK_CAUGHT); s.events.push({ type: 'bazaar', how: 'caught', id: x.id, c: o }); }
}

// ---------- Jemand will ein Stück aus der eigenen Sammlung ----------
export type BidAct = 'sell' | 'swap' | 'more' | 'no';
export const BID_GAP = 260, BID_DAYS = 20, BID_DAYS_PAY = 38, BID_MORE = 1.3, BID_LUCK = 0.55, BID_THANKS = 8, BID_SULK = -4;
export const bidOpen = (s: GameState): boolean => here(s) && !!s.bazaar?.bid;
function bidStep(s: GameState): void {
  const b = s.bazaar!, p = s.player;
  if (b.bid) { if (s.day >= b.bid.until || bazaarOwner(s, artOf(s, b.bid.id)!.cell) !== p || atWar(s, p, b.bid.c)) { delete b.bid; b.bidAt = s.day + BID_GAP; } return; }
  const mine = (b.arts ?? []).filter((a) => bazaarOwner(s, a.cell) === p); if (!mine.length) return;
  b.bidAt ??= s.day + 90; if (s.day < b.bidAt || b.lot || !quiet(s)) return;
  // Wer am meisten Gold übrig hat, klopft an; wer selbst ein Wunderding besitzt, bietet lieber den Tausch
  const want = mine[Math.floor(odd(s, s.day + 5) * mine.length)], fair = s.stats[p].income * BID_DAYS_PAY * (0.8 + odd(s, s.day + 9) * 0.5), swap = (c: number) => b.arts!.find((a) => bazaarOwner(s, a.cell) === c)?.id;
  const c = s.countries.filter((k) => k.alive && k.id !== p && !atWar(s, p, k.id) && k.treasury > 1.5 * fair).map((k) => ({ c: k.id, v: (swap(k.id) ? 1 : 0) + (s.stats[p].neighbors.includes(k.id) ? 0.5 : 0) + odd(s, 400 + k.id + s.day) })).sort((x, y) => y.v - x.v || x.c - y.c)[0];
  if (!c) { b.bidAt = s.day + 30; return; }
  const sw = swap(c.c); b.bid = { c: c.c, id: want.id, gold: Math.max(5, Math.round(fair)), until: s.day + BID_DAYS, ...(sw ? { swap: sw } : {}) }; s.events.push({ type: 'bazaar', how: 'bid', id: want.id, c: c.c });
}
export function answerBid(s: GameState, act: BidAct): boolean {
  if (!bidOpen(s)) return false;
  const b = s.bazaar!, x = b.bid!, p = s.player, a = artOf(s, x.id)!, home = s.countries[x.c].capital, done = (how: 'sold' | 'swap' | 'walk'): true => { delete b.bid; b.bidAt = s.day + BID_GAP; s.events.push({ type: 'bazaar', how, id: x.id, c: x.c, gold: x.gold }); updateStats(s); return true; };
  if (act === 'more') {
    if (x.more || s.countries[x.c].treasury < x.gold * BID_MORE) return false;
    if (odd(s, s.day * 5 + 31) >= BID_LUCK) return done('walk');
    x.gold = Math.round(x.gold * BID_MORE); x.more = true; return true;
  }
  if (act === 'no') { addRelation(s, p, x.c, BID_SULK); delete b.bid; b.bidAt = s.day + BID_GAP; return true; }
  if (act === 'swap') { const y = x.swap && artOf(s, x.swap); if (!y || bazaarOwner(s, y.cell) !== x.c) return false; y.cell = s.countries[p].capital; y.c = p; a.cell = home; a.c = x.c; addRelation(s, p, x.c, BID_THANKS); return done('swap'); }
  if (act !== 'sell') return false;
  const gold = Math.min(x.gold, s.countries[x.c].treasury); s.countries[x.c].treasury -= gold; s.countries[p].treasury += gold; a.cell = home; a.c = x.c; addRelation(s, p, x.c, BID_THANKS); return done('sold');
}
export function bazaarStep(s: GameState): void {
  if (!here(s)) return;
  const b = (s.bazaar ??= { n: 0, next: s.day + BAZAAR_FIRST + Math.floor(odd(s, 1) * BAZAAR_SPREAD) }), p = s.player;
  // Ist eine Stadt gefallen, wechselt das Wunderding darin den Besitzer
  for (const a of b.arts ?? []) { const o = bazaarOwner(s, a.cell); if (o >= 0 && o !== a.c) { if (o === p || a.c === p) s.events.push({ type: 'bazaar', how: o === p ? 'loot' : 'lost', id: a.id, c: o === p ? a.c : o }); if (o === p) bump(s, 'bazaarLoot'); a.c = o; } }
  if (b.sneak && s.day >= b.sneak.until) sneakEnd(s);
  bidStep(s);
  if (!b.lot) {
    if (s.day < b.next || dire(s) || !quiet(s) || capitalLost(s)) return;
    const left = BAZAAR_IDS.filter((id) => !b.arts?.some((a) => a.id === id) && id !== b.last); if (!left.length) { b.next = s.day + 1e6; return; }
    b.n++; const top = Math.max(12, Math.round(s.stats[p].income * BAZAAR_TOP)), id = left[Math.floor(odd(s, 2) * left.length)];
    b.last = id; b.lot = { id, from: s.day, top, who: buyers(s, top).map((c, i) => ({ c, max: Math.round((BAZAAR_LOW + odd(s, 40 + i) * (BAZAAR_HIGH - BAZAAR_LOW)) * 100) / 100 })) };
    s.events.push({ type: 'bazaar', how: 'open', id }); return;
  }
  const l = b.lot, price = bazaarPrice(s), hit = l.who.filter((r) => (r.off ?? 0) <= s.day && s.countries[r.c].alive && price / l.top <= r.max && s.countries[r.c].treasury >= price).sort((x, y) => y.max - x.max || x.c - y.c)[0];
  if (hit) { sold(s, hit.c, price); return; }
  if (s.day - l.from >= BAZAAR_DAYS) { s.events.push({ type: 'bazaar', how: 'bye', id: l.id }); leave(s); }
}
const capitalLost = (s: GameState): boolean => s.owner[s.countries[s.player].capital] !== s.player;
/** Der Minister kauft, wenn jemand schon den Geldbeutel in der Hand hat und das Gold bequem reicht. */
export const bazaarAdvice = (s: GameState): boolean => bazaarOpen(s) && s.countries[s.player].treasury > 2 * bazaarPrice(s) && s.bazaar!.lot!.who.some((_, i) => bazaarMood(s, i) === 'purse');
