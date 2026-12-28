// Ottos Trickkiste (nur Spieler): Im Krieg hält der Spieler ein paar Trickkarten auf der Hand und spielt sie aus, wann er will. Neue zieht er
// für eroberte Städte, gewonnene Schlachten und nach einer Weile von allein. Zwischen zwei Karten liegen einige Tage. Ohne Zufallsstrom.

import { CP_MAX, cpOf } from './front';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { enemiesOf } from './state';
import type { Army, GameState, TrickId } from './types';
import { isFleet } from './units';

export const TRICK_IDS: readonly TrickId[] = ['soup', 'bus', 'fog', 'balloon', 'cake', 'alarm', 'band', 'moles', 'doves', 'skates', 'soap', 'socks', 'tramp'];
/** Karten mit Wirkung auf Zeit: Tage und Boni */
export const TRICK_FX: Partial<Record<TrickId, { days: number; fx: Fx }>> = { bus: { days: 14, fx: { speed: 0.6, hostile: 0.4 } }, fog: { days: 14, fx: { def: 0.25 } }, band: { days: 12, fx: { dmg: 0.15 } }, skates: { days: 12, fx: { speed: 0.3, dmg: 0.08 } }, soap: { days: 14, fx: { def: 0.15, dmg: 0.08 } }, socks: { days: 40, fx: { regen: 0.25, weary: -0.25 } }, tramp: { days: 16, fx: { siege: 0.5 } } };
export const TRICK_START = 3, TRICK_HAND = 4, TRICK_REST = 12, TRICK_EVERY = 75, TRICK_WINS = 3;
export const TRICK_SOUP = 0.25, TRICK_ALARM = 0.15, TRICK_STUN = 12, TRICK_CAKE = 0.25, TRICK_MOLES = 10, TRICK_DOVES = 25, TRICK_NEAR = 12;
/** So viele durchschaute Streiche, bis Baron Bluff (baron.ts) zu Otto überläuft, und die Pause danach */
export const BAR_WINS = 3, BAR_REST = 8;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 211 + 7, 0x9e3779b1) ^ Math.imul(s.player * 17 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const tricksOpen = (s: GameState): boolean => !!s.tricks && here(s) && enemiesOf(s, s.player).length > 0;
export const trickNow = (s: GameState): { id: TrickId; until: number }[] => (s.tricks?.fx ?? []).filter((x) => x.until > s.day);
export const trickFx = (s: GameState): Fx[] => trickNow(s).map((x) => TRICK_FX[x.id]!.fx);
const land = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && !isFleet(a));
/** Feindliche Landarmeen in der Nähe eigener Armeen oder auf eigenem Boden, die stärkste zuerst */
export function trickFoes(s: GameState): Army[] {
  const foes = new Set(enemiesOf(s, s.player)), own = land(s);
  return s.armies.filter((a) => foes.has(a.owner) && !isFleet(a) && (s.owner[a.cell] === s.player || own.some((o) => cellDistance(o.cell, a.cell, s.W) <= TRICK_NEAR))).sort((a, b) => b.strength - a.strength || a.id - b.id);
}
/** Hat Baron Bluff den Hut gezogen, packt er mit an: Dann ist die Kiste schneller wieder bereit */
export const trickRest = (s: GameState): number => ((s.baron?.wins ?? 0) >= BAR_WINS ? BAR_REST : TRICK_REST);
const sieges = (s: GameState): Army[] => land(s).filter((a) => (a.siege ?? 0) > 0);
export function trickBlock(s: GameState, id: TrickId): '' | 'peace' | 'rest' | 'foe' | 'siege' | 'none' {
  if (!s.tricks?.hand.includes(id)) return 'none';
  if (!tricksOpen(s)) return 'peace';
  if (s.day < s.tricks.next) return 'rest';
  if (id === 'moles') return sieges(s).length ? '' : 'siege';
  if (id === 'balloon' || id === 'cake' || id === 'alarm') return trickFoes(s).length ? '' : 'foe';
  return '';
}
/** Eine Karte ziehen: möglichst eine, die noch nicht auf der Hand ist und zuletzt nicht dran war */
export function drawTrick(s: GameState): boolean {
  const x = s.tricks;
  if (!x || x.hand.length >= TRICK_HAND) return false;
  const pool = TRICK_IDS.filter((id) => !x.hand.includes(id) && id !== x.last), id = pool[Math.floor(odd(s, 5 + x.n) * pool.length)];
  x.hand.push(id); x.n++;
  return true;
}
export function playTrick(s: GameState, id: TrickId): boolean {
  if (trickBlock(s, id)) return false;
  const x = s.tricks!, p = s.player, k = s.countries[p], t = TRICK_FX[id], foes = trickFoes(s);
  let n = 0, who = -1;
  if (t) x.fx = [...trickNow(s).filter((y) => y.id !== id), { id, until: s.day + t.days }];
  else if (id === 'soup') for (const a of land(s)) { a.morale = Math.min(1, a.morale + TRICK_SOUP); n++; }
  else if (id === 'alarm') for (const a of foes) { a.morale = Math.max(0, a.morale - TRICK_ALARM); n++; }
  else if (id === 'balloon') { const a = foes[0]; who = a.owner; n = Math.round(a.strength); a.wait = s.day + TRICK_STUN; delete a.siege; if (!a.retreating) { a.path = []; a.next = -1; a.progress = 0; } }
  else if (id === 'cake') { const a = foes[0]; who = a.owner; n = Math.round(a.strength * TRICK_CAKE); a.strength -= n; k.manpower = Math.min(Math.max(k.manpower, s.stats[p].manpowerCap), k.manpower + n); }
  else if (id === 'moles') for (const a of sieges(s)) { a.siege = a.siege! + TRICK_MOLES; n++; }
  else if (id === 'doves') k.cp = Math.min(CP_MAX, cpOf(s, p) + TRICK_DOVES);
  x.hand.splice(x.hand.indexOf(id), 1); x.last = id; x.next = s.day + trickRest(s);
  s.events.push({ type: 'trick', how: 'play', id, n, ...(who >= 0 ? { c: who } : {}) });
  return true;
}
/** Rat für die Heeresministerin: Karten spielen, wenn sie gerade am meisten nützen */
export function trickAdvice(s: GameState): TrickId | null {
  if (!tricksOpen(s) || s.day < s.tricks!.next) return null;
  const own = land(s), foes = trickFoes(s), tired = own.filter((a) => a.morale < 0.65).length > own.length / 3, fight = own.some((a) => a.battle), home = foes.some((a) => s.owner[a.cell] === s.player);
  const good: Record<TrickId, boolean> = { moles: true, soup: tired, balloon: home, cake: foes.length > 0, alarm: fight, band: fight, fog: home && fight, bus: !home && foes.length > 0, doves: cpOf(s, s.player) < 30, skates: !home && foes.length > 0, soap: fight, socks: (s.countries[s.player].weary ?? 0) > 0.25, tramp: sieges(s).length > 0 };
  return TRICK_IDS.find((id) => !trickBlock(s, id) && good[id]) ?? null;
}
export function tricksStep(s: GameState): void {
  if (!here(s)) { delete s.tricks; return; }
  const war = enemiesOf(s, s.player).length > 0;
  if (!war) { if (s.tricks?.war !== undefined) { delete s.tricks.war; delete s.tricks.fx; } return; }
  const x = (s.tricks ??= { hand: [], n: 0, next: 0 });
  if (x.war === undefined) { // Neuer Krieg: Hand auffüllen
    x.war = s.day; x.at = s.day; x.wins = 0; x.next = s.day;
    while (x.hand.length < TRICK_START && drawTrick(s));
    s.events.push({ type: 'trick', how: 'start' });
    return;
  }
}
/** Siege des Tages: Läuft am Ende des Tages, damit nichts verloren geht */
export function tricksNews(s: GameState): void {
  const x = s.tricks, p = s.player;
  if (!x || x.war === undefined || !tricksOpen(s)) return;
  let got = 0;
  for (const e of s.events) {
    if ((e.type === 'cityTaken' || e.type === 'capital') && e.by === p) got++;
    else if (e.type === 'battle' && e.winner === p && (x.wins = (x.wins ?? 0) + 1) % TRICK_WINS === 0) got++;
  }
  if (!got && s.day - x.at! >= TRICK_EVERY) got = 1;
  if (!got) return;
  x.at = s.day;
  if (drawTrick(s)) s.events.push({ type: 'trick', how: 'draw', id: x.hand[x.hand.length - 1] });
}
/** Zum Anzeigen: wie viele Tage bis zur nächsten Karte */
export const trickWait = (s: GameState): number => Math.max(0, (s.tricks?.next ?? 0) - s.day);
