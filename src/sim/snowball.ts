// Schneeballschlacht, im Sommer Wasserbomben am Strand (nur Spieler, im Frieden): Die Delegationen toben im Garten. Der Gast versteckt sich hinter einer von vier
// Schneemauern, die übrigen Mützen stecken auf Stöcken. Fünf Würfe, jedes Mal verrät etwas anderes, wo er steckt. Ohne Zufallsstrom.

import { CURL_LAT, curlSeason } from './curl';
import { cellLat } from './grid';
import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const SNOWBALL_WALLS = 4;
/** Was den Gast verrät: der Stock der anderen, Atem, Fußspuren, ein Sprint, ein Hund mit Mütze */
export const SNOWBALL_CLUES = ['stick', 'breath', 'tracks', 'run', 'dog'] as const;
export type SnowballClue = (typeof SNOWBALL_CLUES)[number];
export const SNOWBALL_FIRST = 20, SNOWBALL_GAP = 420, SNOWBALL_SPREAD = 160, SNOWBALL_DAYS = 14;
export const SNOWBALL_STAB = [1, 1, 2, 3] as const, SNOWBALL_REL = 8;
/** at: Versteck, from: wo der Sprint beginnt, via: Zwischenhalt, dog: Mauer mit dem Hund; at, from und dog sind verschieden */
export interface SnowballSpot { at: number; from: number; via: number; dog: number }
export function snowballSpot(seed: number, round: number): SnowballSpot {
  let q = 0; const roll = (m: number): number => { let h = Math.imul(seed + round * 131 + 5, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  const l = [0, 1, 2, 3], take = (): number => l.splice(roll(l.length), 1)[0], at = take(), from = take(), dog = take(); return { at, from, via: l[0], dog };
}
export const snowballScore = (hits: number): number => (hits > 3 ? 3 : hits > 1 ? 2 : 1);
export const snowballOpen = (s: GameState): boolean => !!s.snowball && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.snowball.foe]?.alive && !atWar(s, s.player, s.snowball.foe);
/** 0: Schnee, 1: Badewetter, -1: weder noch */
export function snowballKit(s: GameState): number {
  const lat = cellLat((s.countries[s.player].capital / s.W) | 0, s.H); if (curlSeason(s) && lat >= CURL_LAT) return 0;
  const d = new Date(s.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + s.day); const m = d.getUTCMonth(); return (lat < 0 ? m === 11 || m < 2 : m > 4 && m < 8) ? 1 : -1;
}
export function openSnowball(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0), kit = 0): void {
  began(s, 'snowball'); s.snowball = { ...(kit ? { kit } : {}), until: s.day + SNOWBALL_DAYS, foe, seed, round: 0, hits: 0 }; s.snowballNext = s.day + SNOWBALL_GAP + jitter(s, 457, SNOWBALL_SPREAD); s.events.push({ type: 'snowball', how: 'start', foe, kit });
}
/** Wurf auf eine Mauer, -1: lieber drinnen bleiben */
export function snowballGo(s: GameState, at: number): boolean {
  if (!snowballOpen(s)) return false;
  const x = s.snowball!; if (at === -1) { delete s.snowball; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= SNOWBALL_WALLS) return false;
  if (snowballSpot(x.seed, x.round).at === at) x.hits++;
  if (++x.round < SNOWBALL_CLUES.length) return true;
  const n = snowballScore(x.hits); delete s.snowball; addStab(s, s.player, SNOWBALL_STAB[n]); addRelation(s, s.player, x.foe, SNOWBALL_REL); s.events.push({ type: 'snowball', how: 'done', foe: x.foe, n, kit: x.kit }); return true;
}
export function snowballStep(s: GameState): void {
  const p = s.player;
  if (s.snowball) { if (!snowballOpen(s) || s.day > s.snowball.until) delete s.snowball; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.snowballNext ?? SNOWBALL_FIRST) || s.day % 5 !== 2 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'snowball')) return;
  const kit = snowballKit(s); if (kit < 0) return; // wo kein Schnee liegt, fliegt auch keiner
  const foe = kickFoe(s); if (foe >= 0) openSnowball(s, foe, undefined, kit);
}
