// Die Zeitkapsel (nur Spieler): Im Palastgarten vergräbt er mit dem Kind Mila eine Kiste mit einem Versprechen und einem Ding. Nach ein, zwei oder vier Jahren
// wird sie geöffnet: Mila ist gewachsen, das Bäumchen darüber auch, und das Spiel vergleicht damals mit heute. Je länger die Zeit, desto mehr zählt das Versprechen.

import { alliesOf } from './diplomacy';
import { asking, grim, quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { CapsuleThen, GameState } from './types';

/** 0 Frieden, 1 Größe, 2 Zufriedenheit, 3 Wohlstand */
export const CAPSULE_VOWS = 4, CAPSULE_THINGS = 3, CAPSULE_YEARS = [1, 2, 4] as const, CAPSULE_PAY = [3, 5, 8] as const, CAPSULE_SORRY = 1;
export const CAPSULE_FIRST = 80, CAPSULE_DAYS = 25, CAPSULE_NO = 500, CAPSULE_AGAIN = 200, CAPSULE_LATE = 60, CAPSULE_GROW = 1.1, CAPSULE_STAB = 75, CAPSULE_RICH = 1.3;
const free = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !s.result;
export const capsuleNow = (s: GameState): CapsuleThen => { const p = s.player, x = s.stats[p]; return { day: s.day, area: Math.round(x.area), income: Math.round(x.income * 10) / 10, stab: Math.round(s.countries[p].stab ?? 50), friends: alliesOf(s, p).length }; };
/** Fragt gerade jemand: vor dem Vergraben (ask) oder zum Öffnen (open)? */
export const capsuleOpen = (s: GameState): boolean => free(s) && !!s.capsule && s.capsule.until !== undefined;
/** Hält das Versprechen heute? */
export function capsuleKept(s: GameState): boolean {
  const x = s.capsule; if (!x?.then) return false; const a = x.then, b = capsuleNow(s);
  return x.vow === 0 ? !enemiesOf(s, s.player).length : x.vow === 1 ? b.area >= a.area * CAPSULE_GROW : x.vow === 2 ? b.stab >= CAPSULE_STAB : b.income >= a.income * CAPSULE_RICH;
}
export function openCapsule(s: GameState): void { const x = (s.capsule ??= { next: 0, count: 0 }); x.until = s.day + CAPSULE_DAYS; s.events.push({ type: 'capsule', how: x.then ? 'due' : 'start' }); asking(s); }
/** Der Reihe nach: Versprechen, Ding, Dauer; später 0: öffnen. -1: diesmal keine Kapsel */
export function capsuleGo(s: GameState, v: number): boolean {
  if (!capsuleOpen(s) || !Number.isInteger(v)) return false;
  const x = s.capsule!;
  if (x.then) {
    if (v !== 0) return false;
    const kept = capsuleKept(s), n = kept ? CAPSULE_PAY[x.years!] : CAPSULE_SORRY; addStab(s, s.player, n); s.events.push({ type: 'capsule', how: 'done', kept });
    s.capsule = { next: s.day + CAPSULE_AGAIN, count: x.count + 1 }; return true;
  }
  if (v === -1) { s.capsule = { next: s.day + CAPSULE_NO, count: x.count }; return true; }
  if (x.vow === undefined) { if (v < 0 || v >= CAPSULE_VOWS) return false; x.vow = v; return true; }
  if (x.thing === undefined) { if (v < 0 || v >= CAPSULE_THINGS) return false; x.thing = v; return true; }
  if (v < 0 || v >= CAPSULE_YEARS.length) return false;
  x.years = v; x.then = capsuleNow(s); x.next = s.day + CAPSULE_YEARS[v] * 365; delete x.until; s.events.push({ type: 'capsule', how: 'sunk' }); return true;
}
export function capsuleStep(s: GameState): void {
  if (!free(s)) return;
  const x = s.capsule;
  if (x?.until !== undefined) { if (s.day <= x.until) return; if (x.then) { delete x.until; x.next = s.day + CAPSULE_LATE; } else s.capsule = { next: s.day + CAPSULE_NO, count: x.count }; return; }
  if (s.day < (x ? x.next : CAPSULE_FIRST) || s.day % 5 !== 4 || (!x?.then && enemiesOf(s, s.player).length > 0) || grim(s) || !quiet(s) || s.guest || s.dilemma || s.speech || s.summit || s.showdown || s.clash || s.need || s.coup?.night || s.events.some((e) => (e.type === 'guest' || e.type === 'pet') && e.how === 'start')) return;
  openCapsule(s);
}
