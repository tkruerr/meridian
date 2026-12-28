// Briefe von der Front (nur Spieler): Aus der Feldküche schreibt ein Mensch durch den ganzen Krieg hindurch. Was im Brief steht, richtet sich nach dem,
// was gerade geschieht, und jeder Brief erzählt, was aus der letzten Antwort wurde. Im Frieden gibt es ein Wiedersehen. Ohne Zufallsstrom.

import { CURL_LAT, curlSeason } from './curl';
import { costPay } from './dilemma-more';
import { cellLat } from './grid';
import { asking, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState, PenpalKind } from './types';
import { namesOf, voicesOf } from './units';

export const PENPAL_WAR = 6, PENPAL_GAP = 14, PENPAL_SPREAD = 8, PENPAL_DAYS = 14, PENPAL_REST = 150, PENPAL_AGAIN = 900, PENPAL_MAX = 6, PENPAL_LONG = 75, PENPAL_CALM = 6, PENPAL_PAY = 2, PENPAL_STAB = [0, 1, 2, 3] as const;
/** Reihenfolge im Abenteuerbuch */
export const PENPAL_TOUR: readonly PenpalKind[] = ['first', 'calm', 'lost', 'won', 'home'];
export const penpalAlive = (s: GameState): boolean => !!s.penpal && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Liegt ein Brief auf dem Tisch? */
export const penpalOpen = (s: GameState): boolean => penpalAlive(s) && !!s.penpal!.open;
export const penpalCost = (s: GameState): number => Math.ceil(PENPAL_PAY * costPay(s));
export const penpalScore = (gave: readonly { pick: number }[]): number => { const warm = gave.filter((g) => g.pick < 2).length; return !warm ? 1 : warm === gave.length ? 3 : 2; };
function letter(s: GameState, kind: PenpalKind): void { const x = s.penpal!; x.open = kind; x.until = s.day + PENPAL_DAYS; delete x.mood; if (!x.quick) asking(s); s.events.push({ type: 'penpal', how: 'start', kind }); }
export function openPenpal(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0), quick = false): void {
  const k = s.countries[s.player], taken = voicesOf(k), all = namesOf(k), free = all.filter((n) => !taken.includes(n)), list = free.length ? free : all;
  // Jeder zweite Krieg gehört demselben Menschen: Dann geht seine Geschichte weiter, statt von vorn zu beginnen
  const past = s.penpalPast, again = quick ? seed % 2 === 1 : (past?.n ?? 0) % 2 === 1;
  s.penpal = { name: (again && !quick && past?.name) || list[Math.abs(seed) % list.length], since: s.day, until: 0, next: 0, gave: [], ...(quick ? { quick } : {}), ...(again ? { again } : {}) }; letter(s, 'first');
}
/** Antwort 0 (kostet Gold), 1 (kostet nichts) oder 2 (das Büro schreibt). Beim Wiedersehen gibt es nur 0. */
export function penpalGo(s: GameState, pick: number): boolean {
  if (!penpalOpen(s) || (pick !== 0 && pick !== 1 && pick !== 2)) return false;
  const x = s.penpal!, kind = x.open!, k = s.countries[s.player];
  if (kind === 'home') { if (pick) return false; const n = penpalScore(x.gave); delete s.penpal;
    // Nach beiden Geschichten bleibt es lange still, damit sich die Briefe nicht bald wiederholen
    if (!x.quick) { const n = (s.penpalPast?.n ?? 0) + 1; s.penpalPast = { name: x.name, n }; s.penpalNext = s.day + (n % 2 ? PENPAL_REST : PENPAL_AGAIN); }
    addStab(s, s.player, PENPAL_STAB[n]); s.events.push({ type: 'penpal', how: 'done', n }); return true; }
  if (!pick) { const v = penpalCost(s); if (k.treasury < v) return false; k.treasury -= v; addStab(s, s.player, 1); }
  x.gave.push({ kind, pick }); delete x.open; x.next = s.day + PENPAL_GAP + jitter(s, 443 + x.gave.length, PENPAL_SPREAD);
  if (x.quick) letter(s, PENPAL_TOUR[x.gave.length]); return true;
}
/** Wovon der nächste Brief handelt: das Wiedersehen im Frieden, sonst was zuletzt geschah und noch nicht vorkam */
export function penpalNow(s: GameState): PenpalKind | undefined {
  const x = s.penpal!, p = s.player, had = (k: PenpalKind): boolean => x.gave.some((g) => g.kind === k);
  if (!enemiesOf(s, p).length) return 'home';
  if (x.gave.length >= PENPAL_MAX) return;
  if (x.mood && !had(x.mood)) return x.mood;
  if (!had('cold') && curlSeason(s) && cellLat((s.countries[p].capital / s.W) | 0, s.H) >= CURL_LAT) return 'cold';
  if (!had('long') && s.day - x.since >= PENPAL_LONG) return 'long';
  return !had('calm') && s.day - (x.hot ?? x.since) >= PENPAL_CALM ? 'calm' : undefined;
}
export function penpalStep(s: GameState): void {
  const p = s.player, x = s.penpal;
  if (x) {
    if (!penpalAlive(s)) { delete s.penpal; return; }
    for (const e of s.events) if (e.type === 'cityTaken' && (e.from === p || e.by === p)) { x.mood = e.from === p ? 'lost' : 'won'; x.hot = s.day; }
    if (x.open) { if (s.day > x.until) penpalGo(s, x.open === 'home' ? 0 : 2); return; }
    const free = enemiesOf(s, p).length === 0; if (free) x.next = Math.min(x.next, s.day + 3);
    if (s.day < x.next || s.day - (s.asked ?? -9) < 5 || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need) return;
    const kind = penpalNow(s); if (kind) letter(s, kind); return;
  }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.penpalNext ?? 0) || s.day - (s.asked ?? -9) < 4 || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need || s.coup?.night) return;
  if (s.wars.some((w) => (w.a === p || w.b === p) && s.day - w.start >= PENPAL_WAR)) openPenpal(s);
}
