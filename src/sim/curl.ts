// Eisstockschießen (nur Spieler): Im Winter lädt ein Nachbar auf den zugefrorenen See ein. Drei Runden, je drei Stöcke pro Seite. Gezielt wird auf
// ein Feld, aber das Eis zieht in jeder Runde anders: Wer den ersten Wurf beobachtet, trifft danach. Der nächste Stock am Kreuz zählt. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { cellLat } from './grid';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const CURL_N = 5, CURL_ROUNDS = 3, CURL_STONES = 3, CURL_MID = 12, CURL_FIRST = 20, CURL_GAP = 270, CURL_SPREAD = 60, CURL_DAYS = 12, CURL_SLIP = 0.4;
/** Lohn: 1 verloren, 2 unentschieden, 3 gewonnen */
export const CURL_STAB = [0, 1, 2, 3] as const, CURL_REL = [0, 12, 10, 6] as const;
const hash = (...v: number[]): number => { let h = 0x3c6ef372; for (const x of v) { h = Math.imul(h ^ (x + 0x9e37), 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); } return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
/** So zieht das Eis in dieser Runde: Bahnen nach rechts, Reihen weiter (negativ) oder kürzer (positiv); nie genau geradeaus */
export function curlPull(seed: number, round: number): [number, number] { const l = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]; const a = Math.floor(hash(seed, 5) * 8); return l[(a + round * 3) % 8] as [number, number]; }
/** Ein Stock: Spalte, Reihe (0 ist hinten), liegt er noch auf dem Eis? */
export interface CurlStone { who: 0 | 1; x: number; y: number; on: boolean }
/** Wer wirft als Wievielter? In der ersten und dritten Runde fängt der Gast an, dann hat der Spieler den letzten Stock. 0 Spieler, 1 Gast */
export const curlTurn = (round: number, i: number): 0 | 1 => ((i + (round % 2 ? 0 : 1)) % 2) as 0 | 1;
/** Ein Wurf auf Feld `aim`: Der Stock gleitet von vorn in seine Bahn. Trifft er einen anderen, bleibt er dort liegen und schiebt ihn eine Reihe weiter. */
export function curlThrow(stones: readonly CurlStone[], who: 0 | 1, aim: number, pull: readonly [number, number]): CurlStone[] {
  const l = stones.map((s) => ({ ...s })), x = (aim % CURL_N) + pull[0], end = Math.min(CURL_N - 1, Math.floor(aim / CURL_N) + pull[1]), at = (y: number): CurlStone | undefined => l.find((s) => s.on && s.x === x && s.y === y);
  const me: CurlStone = { who, x, y: end, on: x >= 0 && x < CURL_N && end >= 0 };
  if (x >= 0 && x < CURL_N) for (let y = CURL_N - 1; y >= Math.max(0, end); y--) if (at(y)) {
    const row: CurlStone[] = []; for (let r = y, h = at(r); h; h = at(--r)) row.push(h);
    for (const h of row) { h.y--; h.on = h.y >= 0; } me.y = y; me.on = true; break;
  }
  l.push(me); return l;
}
const far = (s: CurlStone): number => (s.x - 2) ** 2 + (s.y - 2) ** 2;
/** Punkte: Wer am nächsten am Kreuz liegt, bekommt einen je Stock, der näher liegt als der beste des anderen. Gleich weit: niemand */
export function curlScore(stones: readonly CurlStone[]): { who: 0 | 1; n: number; which: number[] } {
  const best = [0, 1].map((w) => Math.min(99, ...stones.filter((s) => s.on && s.who === w).map(far))), who = best[0] < best[1] ? 0 : 1, which = best[0] === best[1] ? [] : stones.flatMap((s, i) => (s.on && s.who === who && far(s) < best[1 - who] ? [i] : []));
  return { who, n: which.length, which };
}
/** Alle Stände einer Runde: nach keinem, einem, zwei … Würfen */
export function curlRound(seed: number, round: number, aims: readonly number[]): CurlStone[][] { const pull = curlPull(seed, round), out: CurlStone[][] = [[]]; aims.forEach((a, i) => out.push(curlThrow(out[i], curlTurn(round, i), a, pull))); return out; }
/** Der beste Wurf für `who`, der das Eis schon kennt; der Gast verschätzt sich mit CURL_SLIP um ein Feld */
export function curlBest(seed: number, round: number, aims: readonly number[], who: 0 | 1, slip = CURL_SLIP): number {
  const now = curlRound(seed, round, aims).at(-1)!, pull = curlPull(seed, round); let best = CURL_MID, top = -Infinity;
  for (let a = 0; a < CURL_N * CURL_N; a++) { const l = curlThrow(now, who, a, pull), r = curlScore(l), me = l.at(-1)!, v = (r.who === who ? r.n : -r.n) * 10 - (me.on ? far(me) : 12) + hash(seed, round, aims.length, a); if (v > top) { top = v; best = a; } }
  if (hash(seed, round, aims.length, 77) >= slip) return best;
  const to = [-1, 1, -CURL_N, CURL_N].map((d) => best + d).filter((a) => a >= 0 && a < CURL_N * CURL_N && (Math.abs((a % CURL_N) - (best % CURL_N)) <= 1)); return to[Math.floor(hash(seed, round, aims.length, 78) * to.length)];
}
/** Der Gast wirft, solange er dran ist */
const guests = (seed: number, round: number, aims: number[]): void => { while (aims.length < CURL_STONES * 2 && curlTurn(round, aims.length)) aims.push(curlBest(seed, round, aims, 1)); };
/** Punktestand der fertigen Runden */
export function curlSum(seed: number, rounds: readonly (readonly number[])[]): [number, number] { const out: [number, number] = [0, 0]; rounds.forEach((a, i) => { if (a.length < CURL_STONES * 2) return; const r = curlScore(curlRound(seed, i, a).at(-1)!); out[r.who] += r.n; }); return out; }
export const CURL_LAT = 43;
/** Zugefrorene Seen gibt es von Ende November bis Ende Februar */
export function curlSeason(s: GameState): boolean { const d = new Date(s.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + s.day); const m = d.getUTCMonth(); return m < 2 || m === 11 || (m === 10 && d.getUTCDate() >= 20); }
export const curlOpen = (s: GameState): boolean => !!s.curl && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.curl.foe]?.alive && !atWar(s, s.player, s.curl.foe);
export function openCurl(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'curl'); s.curl = { until: s.day + CURL_DAYS, foe, seed, rounds: [[]] }; guests(seed, 0, s.curl.rounds[0]); s.curlNext = s.day + CURL_GAP + jitter(s, 383, CURL_SPREAD); s.events.push({ type: 'curl', how: 'start', foe });
}
/** aim: Feld 0 bis 24, der Gast wirft gleich nach; -1: höflich abgesagt */
export function curlGo(s: GameState, aim: number): boolean {
  if (!curlOpen(s)) return false;
  const g = s.curl!, round = g.rounds.length - 1, a = g.rounds[round]; if (aim === -1) { delete s.curl; return true; }
  if (!Number.isInteger(aim) || aim < 0 || aim >= CURL_N * CURL_N) return false;
  a.push(aim); guests(g.seed, round, a); if (a.length < CURL_STONES * 2) return true;
  if (round + 1 < CURL_ROUNDS) { const next: number[] = []; g.rounds.push(next); guests(g.seed, round + 1, next); return true; }
  const [me, he] = curlSum(g.seed, g.rounds), n = me > he ? 3 : me === he ? 2 : 1; delete s.curl; addStab(s, s.player, CURL_STAB[n]); addRelation(s, s.player, g.foe, CURL_REL[n]);
  s.events.push({ type: 'curl', how: 'done', foe: g.foe, n });
  return true;
}
export function curlStep(s: GameState): void {
  const p = s.player;
  if (s.curl) { if (!curlOpen(s) || s.day > s.curl.until) delete s.curl; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.curlNext ?? CURL_FIRST) || s.day % 5 !== 3 || !curlSeason(s) || !adventure(s, 'curl') || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.floe || s.still || s.span || s.coup?.night) return;
  if (cellLat((s.countries[p].capital / s.W) | 0, s.H) < CURL_LAT) return; // in Hanoi friert kein See zu
  const foe = kickFoe(s); if (foe >= 0) openCurl(s, foe);
}
