// Der Kessel: Ist eine eigene Armee eingeschlossen, fragt General Otto, wie sie da wieder herauskommt: nachts hinausschleichen, durchhalten, aus der Luft
// versorgen oder die weiße Fahne. Sitzt eine fremde Armee im Kessel des Spielers, wählt er zwischen Suppe, Schlagermusik, einem offenen Ausgang und Abwarten.
// Die Bots brechen selbst aus (ai-front.ts). Ohne Zufallsstrom.

import { teleportHome } from './actions';
import { bump } from './counters';
import { addRelation } from './diplomacy';
import { POCKET_DAYS, POCKET_MORE, SUPPLY_LOSS, supplied, supplyMap } from './front';
import { cellDistance, neighbor } from './grid';
import { noteVictory } from './legend';
import { addStab } from './realm';
import { atWar } from './state';
import { hasTech } from './tech';
import type { Army, GameState } from './types';
import { isFleet } from './units';

export const KSL_AFTER = 3, KSL_OPEN = 12, KSL_GAP = 14, KSL_MEN = 3000, KSL_BIG = 5000, KSL_REACH = 14, KSL_HUNGRY = 3;
export const KSL_LOST = 0.1, KSL_CAUGHT = 0.25, KSL_AIR = 6, KSL_AIR_MIN = 6, KSL_AIR_DAYS = 25, KSL_FLAG_MEN = 0.5, KSL_FLAG_STAB = -3, KSL_FLAG_REL = 10, KSL_HERO_STAB = 4, KSL_HERO_XP = 0.3;
export const KSL_SONG = 2, KSL_SONG_MIN = 2, KSL_SONG_MORALE = 0.35, KSL_LOOT = 0.4, KSL_FED = 0.3, KSL_GAP_LOSS = 0.3, KSL_GAP_REL = 18, KSL_GAP_STAB = 2;
export type KesselAct = 'night' | 'hold' | 'air' | 'flag' | 'soup' | 'song' | 'gap' | 'wait';

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + s.player * 977 + key * 6421, 0x9e3779b1) ^ Math.imul((s.kessel?.n ?? 0) * 71 + key + 17, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const kesselArmy = (s: GameState): Army | undefined => (s.kessel?.card ? s.armies.find((a) => a.id === s.kessel!.id) : undefined);
export const kesselOpen = (s: GameState): boolean => here(s) && !!kesselArmy(s);
/** So viele Tage reicht das Essen noch. */
export const kesselFood = (a: Army): number => Math.ceil((a.sup ?? 1) / (SUPPLY_LOSS * (a.ration ? 0.5 : 1)));
/** So viele Tage, bis sich der Kessel ergibt. */
export const kesselLeft = (a: Army): number => Math.max(1, POCKET_DAYS + (a.ration ? POCKET_MORE : 0) - (a.cut ?? 0));
/** Feindliche Landarmeen rund um die Armee. */
const ring = (s: GameState, a: Army): Army[] => s.armies.filter((b) => !isFleet(b) && !b.retreating && atWar(s, a.owner, b.owner) && cellDistance(a.cell, b.cell, s.W) < 2.9);
/** Steht überhaupt jemand ringsum? Sonst ist nur der Weg nach Hause versperrt, etwa auf einer Insel. */
export const kesselRing = (s: GameState, a: Army): boolean => ring(s, a).length > 0;
/** Gegner, der den Kessel hält: der stärkste ringsum, sonst irgendein Kriegsgegner in der Nähe. */
export function kesselFoe(s: GameState, a: Army): number {
  const l = ring(s, a).sort((x, y) => y.strength - x.strength || x.id - y.id); if (l.length) return l[0].owner;
  const o = s.owner[a.cell]; if (s.countries[o]?.alive && atWar(s, a.owner, o)) return o;
  const w = s.wars.find((x) => x.a === a.owner || x.b === a.owner); return w ? (w.a === a.owner ? w.b : w.a) : -1;
}
/** Nächstes eigenes Feld mit Verbindung nach Hause, das niemand besetzt hält. */
export function kesselHome(s: GameState, a: Army): number {
  const map = supplyMap(s), foes = s.armies.filter((b) => !isFleet(b) && atWar(s, a.owner, b.owner) && cellDistance(a.cell, b.cell, s.W) <= KSL_REACH + 2);
  let best = -1, far = Infinity;
  for (let y = -KSL_REACH; y <= KSL_REACH; y++) for (let x = -KSL_REACH; x <= KSL_REACH; x++) {
    const c = neighbor(a.cell, x, y, s.W, s.H); if (c < 0 || c === a.cell || s.terrain[c] === 0 || s.owner[c] !== a.owner) continue;
    const d = cellDistance(a.cell, c, s.W); if (d >= far || d > KSL_REACH || foes.some((b) => cellDistance(b.cell, c, s.W) < 1.6) || !supplied(s, { ...a, cell: c }, map)) continue;
    far = d; best = c;
  }
  return best;
}
/** Chance, nachts unbemerkt hinauszukommen: weit ist schlecht, viele Wachen sind schlecht, ein General hilft. */
export function kesselNight(s: GameState): number {
  const a = kesselArmy(s), home = s.kessel?.home ?? -1; if (!a || home < 0) return 0;
  const men = ring(s, a).reduce((n, b) => n + b.strength, 0);
  return clamp(0.95 - 0.04 * cellDistance(a.cell, home, s.W) - 0.35 * (men / (men + a.strength)) - 0.15 * (1 - (a.sup ?? 1)) + (a.gen ? 0.1 : 0), 0.15, 0.92);
}
/** Chance, dass eine hungrige fremde Armee Suppe gegen Waffen tauscht. */
export function kesselSoup(s: GameState): number {
  const a = kesselArmy(s); if (!a) return 0;
  const men = ring(s, a).filter((b) => b.owner === s.player).reduce((n, b) => n + b.strength, 0);
  return clamp(0.05 + 0.55 * (1 - (a.sup ?? 1)) + 0.25 * (men / (men + a.strength)) + 0.3 * (1 - a.morale), 0.1, 0.92);
}
const pay = (s: GameState, days: number, least: number): number => Math.max(least, days * s.stats[s.player].income);
export const kesselAirCost = (s: GameState): number => pay(s, KSL_AIR, KSL_AIR_MIN);
export const kesselSongCost = (s: GameState): number => pay(s, KSL_SONG, KSL_SONG_MIN);
export const kesselLoot = (a: Army): number => (a.strength / 1000) * KSL_LOOT;
export function kesselBlock(s: GameState, act: KesselAct): '' | 'none' | 'far' | 'tech' | 'gold' {
  const k = s.kessel, gold = s.countries[s.player]?.treasury ?? 0; if (!kesselOpen(s)) return 'none';
  if ((k!.card === 'in') !== (act === 'night' || act === 'hold' || act === 'air' || act === 'flag')) return 'none';
  if (act === 'night') return (k!.home ?? -1) < 0 ? 'far' : '';
  if (act === 'air') return !hasTech(s, s.player, 'flight') ? 'tech' : gold < kesselAirCost(s) ? 'gold' : '';
  return act === 'song' && gold < kesselSongCost(s) ? 'gold' : '';
}
const drop = (s: GameState, a: Army): void => { s.armies = s.armies.filter((x) => x !== a); };
function close(s: GameState): void { const k = s.kessel!; s.kessel = { n: k.n + 1, next: s.day + KSL_GAP, seen: k.seen }; }
export function kesselAct(s: GameState, act: KesselAct): boolean {
  if (kesselBlock(s, act)) return false;
  const p = s.player, a = kesselArmy(s)!, k = s.countries[p], foe = kesselFoe(s, a), luck = odd(s, 5);
  const say = (how: 'out' | 'caught' | 'hold' | 'air' | 'flag' | 'soup' | 'soupNo' | 'song' | 'gap', n = 0): void => { s.events.push({ type: 'kessel', how, c: a.owner === p ? foe : a.owner, n: Math.round(n) }); };
  if (act === 'night') {
    if (luck < kesselNight(s)) { Object.assign(a, { cell: s.kessel!.home!, next: -1, path: [], progress: 0, battle: false, retreating: false }); a.strength *= 1 - KSL_LOST; delete a.cut; delete a.dig; delete a.ration; bump(s, 'sneak'); say('out', a.strength); }
    else { a.strength *= 1 - KSL_CAUGHT; a.morale = Math.max(0.1, a.morale - 0.2); say('caught', a.strength); }
  } else if (act === 'hold') { a.ration = true; a.stance = 'hold'; a.dig = 1; say('hold', kesselLeft(a)); }
  else if (act === 'air') { k.treasury -= kesselAirCost(s); a.op = { id: 'airlift', until: s.day + KSL_AIR_DAYS }; say('air', KSL_AIR_DAYS); }
  else if (act === 'flag') { const men = a.strength * KSL_FLAG_MEN; k.manpower += men; addStab(s, p, KSL_FLAG_STAB); if (foe >= 0) addRelation(s, p, foe, KSL_FLAG_REL); drop(s, a); say('flag', men); }
  else if (act === 'soup') {
    if (luck < kesselSoup(s)) { k.treasury += kesselLoot(a); bump(s, 'pockets'); noteVictory(s, a); drop(s, a); say('soup', a.strength); }
    else { a.sup = Math.min(1, (a.sup ?? 1) + KSL_FED); say('soupNo'); }
  } else if (act === 'song') { k.treasury -= kesselSongCost(s); a.morale = Math.max(0.1, a.morale - KSL_SONG_MORALE); say('song'); }
  else if (act === 'gap') { a.strength *= 1 - KSL_GAP_LOSS; a.morale = 0.3; a.battle = false; delete a.cut; delete a.dig; teleportHome(s, a); addRelation(s, p, a.owner, KSL_GAP_REL); addStab(s, p, KSL_GAP_STAB); say('gap', a.strength); }
  close(s);
  return true;
}
/** Was ein Minister wählen würde. */
export function kesselAdvice(s: GameState): KesselAct {
  if (s.kessel?.card === 'foe') return kesselSoup(s) >= 0.5 ? 'soup' : 'wait';
  return !kesselBlock(s, 'night') && kesselNight(s) >= 0.55 ? 'night' : !kesselBlock(s, 'air') ? 'air' : 'hold';
}
export function kesselStep(s: GameState): void {
  if (!here(s)) { delete s.kessel; return; }
  const p = s.player;
  // Durchgehalten: Der Kessel ist wieder offen, und die Armee ist berühmt
  for (const a of s.armies) if (a.ration && !a.cut) { delete a.ration; if (a.owner !== p) continue; a.xp = Math.min(1, (a.xp ?? 0) + KSL_HERO_XP); a.morale = 1; addStab(s, p, KSL_HERO_STAB); bump(s, 'relief'); s.events.push({ type: 'kessel', how: 'free', c: p, n: Math.round(a.strength) }); }
  if (s.kessel?.card) { const a = kesselArmy(s); if (!a || !a.cut || s.day > s.kessel.open!) close(s); return; }
  if (s.day % 2 || s.day < (s.kessel?.next ?? 0) || !s.wars.some((w) => w.a === p || w.b === p)) return;
  const seen = (s.kessel?.seen ?? []).filter((id) => s.armies.some((a) => a.id === id && a.cut));
  const ripe = s.armies.filter((a) => (a.cut ?? 0) >= KSL_AFTER && !isFleet(a) && !a.retreating && !seen.includes(a.id)).sort((x, y) => y.strength - x.strength || x.id - y.id);
  // Ohne Feinde ringsum, etwa gleich nach einer Landung, ist es noch kein Kessel: Otto fragt erst, wenn das Essen knapp wird
  const mine = ripe.find((a) => a.owner === p && !a.op && a.strength >= KSL_MEN && (kesselRing(s, a) || kesselFood(a) <= KSL_HUNGRY)), a = mine ?? ripe.find((b) => b.strength >= KSL_BIG && atWar(s, p, b.owner) && ring(s, b).some((x) => x.owner === p));
  if (!a) { if (s.kessel) s.kessel.seen = seen; return; }
  s.kessel = { n: s.kessel?.n ?? 0, next: s.day, seen: [...seen, a.id], card: mine ? 'in' : 'foe', id: a.id, open: s.day + KSL_OPEN, home: mine ? kesselHome(s, a) : -1 };
  s.events.push({ type: 'kessel', how: mine ? 'in' : 'foe', c: mine ? kesselFoe(s, a) : a.owner, n: Math.round(a.strength) });
}
