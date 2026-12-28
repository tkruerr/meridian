// Große Schlacht (nur Spieler): Treffen ähnlich starke Heere aufeinander, hält das Spiel kurz an und fragt nach einem
// Befehl: Reserven werfen, die Flanke suchen, geordnet zurückgehen oder die Truppen machen lassen.

import { recruitCost } from './actions';
import { ARMY_SIZE } from './balance';
import { cellLat } from './grid';
import { cellDistance } from './grid';
import { atWar } from './state';
import { generalLevel, isFleet } from './units';
import { startRetreat } from './war';
import type { Army, ClashAct, FieldId, GameState } from './types';

export const CLASH_GAP = 75, CLASH_DAYS = 8, CLASH_MIN = 30000, CLASH_SMALL = 15000, CLASH_RANGE = 2;
export const RESERVE_SHARE = 0.3, RESERVE_MORALE = 0.12, FLANK_HIT = -0.35, FLANK_MISS = -0.2, PULL_MORALE = 0.1;
/** Was an diesem Tag auf dem Schlachtfeld anders ist: Zuschlag auf die Flankenchance und auf die Moral durch Reserven. */
export const FIELDS: Record<FieldId, { flank: number; morale: number }> = {
  fog: { flank: 0.15, morale: 0 }, mud: { flank: -0.15, morale: 0.04 }, snow: { flank: -0.1, morale: 0.06 }, cows: { flank: 0.12, morale: 0 },
  map: { flank: 0.2, morale: 0 }, song: { flank: 0, morale: 0.08 }, bridge: { flank: 0.05, morale: -0.06 }, sun: { flank: 0.1, morale: 0.02 },
  hare: { flank: 0.08, morale: 0 }, mail: { flank: 0, morale: 0.07 }, balloon: { flank: 0.12, morale: 0 }, corn: { flank: 0.16, morale: 0 }, bees: { flank: -0.12, morale: 0.05 }, wind: { flank: 0.1, morale: -0.03 },
};
export const FIELD_IDS = Object.keys(FIELDS) as FieldId[], FIELD_SNOW = 44;
/** Schnee liegt nur im Winter der jeweiligen Halbkugel und weit genug vom Äquator. */
export function snowTime(s: GameState, cell: number): boolean {
  const lat = cellLat((cell / s.W) | 0, s.H), m = new Date(Date.parse(s.startDate + 'T00:00:00Z') + s.day * 864e5).getUTCMonth();
  return lat > FIELD_SNOW ? m === 11 || m < 2 : lat < -FIELD_SNOW && m > 4 && m < 8;
}
function fieldOf(s: GameState, cell: number): FieldId {
  const snow = snowTime(s, cell), l = FIELD_IDS.filter((x) => (x === 'snow' ? snow : !snow || (x !== 'mud' && x !== 'corn' && x !== 'bees')));
  let h = Math.imul(s.day + 11, 0x9e3779b1) ^ Math.imul(cell + 5, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return l[((h ^ (h >>> 13)) >>> 0) % l.length];
}
export const reserveMorale = (s: GameState): number => RESERVE_MORALE + (s.clash?.field ? FIELDS[s.clash.field].morale : 0);

export interface Sides { mine: Army[]; foes: Army[]; own: number; their: number }
/** Beide Heere rund um die Schlacht. */
export function clashSides(s: GameState, cell: number, foe: number): Sides {
  const near = (o: number) => s.armies.filter((a) => a.owner === o && !a.retreating && !isFleet(a) && s.terrain[a.cell] !== 0 && cellDistance(a.cell, cell, s.W) <= CLASH_RANGE);
  const mine = near(s.player), foes = near(foe), sum = (l: Army[]) => l.reduce((x, a) => x + a.strength, 0);
  return { mine, foes, own: sum(mine), their: sum(foes) };
}
export const clashOpen = (s: GameState): boolean => !!s.clash && s.player >= 0 && !!s.countries[s.player]?.alive;
export function clashStep(s: GameState): void {
  const p = s.player, c = s.clash;
  if (!s.cities || p < 0 || !s.countries[p].alive) return;
  if (c) {
    const x = clashSides(s, c.cell, c.foe);
    if (c.lead?.done && s.day <= c.until) return; // das Ergebnis bleibt lesbar, auch wenn die Schlacht vorbei ist
    if (s.day > c.until || !x.own || !x.their || !atWar(s, p, c.foe)) delete s.clash;
    return;
  }
  if ((s.clashNext ?? 0) > s.day) return;
  // Für kleine Länder zählt schon ein Treffen, in dem fast ihr halbes Heer steht
  let all = 0;
  for (const a of s.armies) if (a.owner === p && !isFleet(a)) all += a.strength;
  for (const a of s.armies) {
    if (a.owner !== p || !a.battle || a.retreating || isFleet(a) || a.morale < 0.45 || s.terrain[a.cell] === 0) continue;
    const b = s.armies.find((x) => x.battle && !x.retreating && atWar(s, p, x.owner) && cellDistance(x.cell, a.cell, s.W) < 1.5);
    if (!b) continue;
    const x = clashSides(s, a.cell, b.owner), r = x.own / Math.max(1, x.their);
    const min = x.own >= all * 0.45 ? CLASH_SMALL : CLASH_MIN;
    if (x.own < min || x.their < min || r < 0.5 || r > 2) continue;
    s.clash = { cell: a.cell, foe: b.owner, until: s.day + CLASH_DAYS, field: fieldOf(s, a.cell) };
    s.clashNext = s.day + CLASH_GAP;
    s.events.push({ type: 'clash', how: 'start', foe: b.owner, cell: a.cell });
    return;
  }
}
export const reserveMen = (s: GameState): number => Math.round(Math.min(s.countries[s.player].manpower, clashSides(s, s.clash!.cell, s.clash!.foe).own * RESERVE_SHARE));
export const reserveCost = (s: GameState): number => (recruitCost(s, s.player) * reserveMen(s)) / ARMY_SIZE;
/** Gute Generäle und Überzahl machen das Manöver sicherer, Eingegrabene erschweren es. */
export function flankChance(s: GameState): number {
  const x = clashSides(s, s.clash!.cell, s.clash!.foe);
  const gen = Math.max(0, ...x.mine.map((a) => (a.gen ? 1 + generalLevel(a.gen.xp) : 0)));
  const dig = x.foes.reduce((v, a) => Math.max(v, a.dig ?? 0), 0);
  return Math.max(0.15, Math.min(0.85, 0.42 + 0.07 * gen + 0.25 * (x.own / Math.max(1, x.own + x.their) - 0.5) * 2 - 0.12 * dig + (s.clash!.field ? FIELDS[s.clash!.field].flank : 0) + (s.clash!.path === 1 ? TRAIL_GOOD : s.clash!.path === 0 ? -TRAIL_BAD : 0)));
}
// ---------- Der Schleichweg: nur in der Szene, vor dem Stoß in die Flanke ----------
export const TRAILS = 3, TRAIL_GOOD = 0.12, TRAIL_BAD = 0.1;
export const trailOpen = (s: GameState): boolean => clashOpen(s) && !s.clash!.lead && s.clash!.path === undefined;
export const trailSeed = (s: GameState): number => (s.clash ? Math.abs(s.clash.cell * 7 + Math.floor(s.clash.until) * 3 + s.clash.foe) : 0);
export const trailFree = (s: GameState): number => trailSeed(s) % TRAILS;
export function scoutClash(s: GameState, n: number): boolean {
  if (!trailOpen(s) || !Number.isInteger(n) || n < -1 || n >= TRAILS) return false;
  s.clash!.path = n < 0 ? -1 : n === trailFree(s) ? 1 : 0; return true;
}
export function settleClash(s: GameState, act: ClashAct): boolean {
  if (!clashOpen(s) || s.clash!.lead) return false; // wer selbst befehligt, bleibt dabei
  const { cell, foe } = s.clash!, x = clashSides(s, cell, foe), k = s.countries[s.player];
  let how: 'reserve' | 'flankWin' | 'flankLose' | 'pull' | '' = '';
  const shift = (l: Army[], d: number) => { for (const a of l) a.morale = Math.max(0, Math.min(1, a.morale + d)); };
  if (act === 'reserve') {
    const men = reserveMen(s), cost = reserveCost(s);
    if (men < 1000 || k.treasury < cost) return false;
    k.treasury -= cost; k.manpower -= men;
    for (const a of x.mine) a.strength += (men * a.strength) / Math.max(1, x.own);
    shift(x.mine, reserveMorale(s));
    how = 'reserve';
  } else if (act === 'flank') {
    let h = Math.imul(s.day * 131 + cell, 0x9e3779b1) ^ Math.imul(foe + 77, 0x85ebca77);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    const win = (((h ^ (h >>> 13)) >>> 0) % 1000) / 1000 < flankChance(s);
    shift(win ? x.foes : x.mine, win ? FLANK_HIT : FLANK_MISS);
    how = win ? 'flankWin' : 'flankLose';
  } else if (act === 'pull') {
    for (const a of x.mine) { a.morale = Math.min(1, a.morale + PULL_MORALE); startRetreat(s, a); }
    how = 'pull';
  } else if (act !== 'go') return false;
  delete s.clash;
  if (how) s.events.push({ type: 'clash', how, foe, cell });
  return true;
}
