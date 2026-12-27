// Staat: Stabilität, Steuern, Wehrform und Staatskurs.

import { overextension } from './balance';
import { occStab } from './occupation';
import { supplyRatio } from './cities';
import { COURSE_IDS, mods } from './mods';
import { updateStats } from './state';
import type { CourseId, GameState } from './types';

export const STAB_INTERVAL = 10;
export const STAB_STEP = 2;
export const POLICY_DAYS = 60;
export const COURSE_DAYS = 365;
export const COURSE_COST_DAYS = 15;
export const STRIKE_BELOW = 15; // darunter droht ein Generalstreik
export const UNREST_BELOW = 40; // darunter steigt die Aufstandsgefahr
// Vertrauen im Volk: Was der Spieler tut, wirkt nach, statt nach zwei Wochen vergessen zu sein.
export const TRUST_SHARE = 0.4; // so viel jeder Änderung bleibt hängen
export const TRUST_BITE = 6; // größere Sprünge zählen nur bis hierhin
export const TRUST_MAX = 15;
export const TRUST_MIN = -12;
export const TRUST_FADE = 0.97; // je STAB_INTERVAL, nach gut sieben Monaten ist die Hälfte vergessen
// Gewöhnung: Geht es den Leuten schon lange richtig gut, zählt jede weitere Wohltat nur noch zum Teil.
export const HABIT_FREE = 20, HABIT_SHARE = 0.5;
export const TRUST_NEWS = 5; // ab hier spricht man darüber

/** Zielwert der Stabilität mit seinen Bestandteilen (für die Anzeige). */
export function stabTarget(s: GameState, c: number): { value: number; parts: { key: string; v: number }[] } {
  const k = s.countries[c], st = s.stats[c];
  const parts = [
    { key: 'base', v: 60 },
    { key: 'policy', v: mods(s, c).stab },
    { key: 'weary', v: -30 * (k.weary ?? 0) },
    { key: 'over', v: -25 * Math.min(1, overextension(st.cells, st.occupied)) - 10 * Math.min(1, (st.integrating ?? 0) / Math.max(1, st.cells)) },
    { key: 'occ', v: occStab(s, c) },
    { key: 'food', v: -20 * (1 - supplyRatio(s, c, 0)) },
    { key: 'debt', v: k.treasury < 0 ? -15 : 0 },
    { key: 'blockade', v: -40 * (k.blockade ?? 0) },
    { key: 'habit', v: c === s.player && s.cities ? -HABIT_SHARE * Math.max(0, mods(s, c).stab - HABIT_FREE) : 0 },
    { key: 'trust', v: c === s.player ? s.trust?.v ?? 0 : 0 },
  ].map((p) => ({ key: p.key, v: Math.round(p.v) })).filter((p) => p.v !== 0);
  return { value: Math.max(0, Math.min(100, parts.reduce((a, p) => a + p.v, 0))), parts };
}

export function addStab(s: GameState, c: number, d: number): void {
  const k = s.countries[c];
  k.stab = Math.max(0, Math.min(100, (k.stab ?? 60) + d));
  if (c === s.player && s.cities && d) remember(s, d);
}

/** Ein Teil bleibt im Gedächtnis. Je näher am Rand, desto weniger kommt dazu; der Weg zurück geht immer voll. */
function remember(s: GameState, d: number): void {
  const x = (s.trust ??= { v: 0, told: 0 }), bite = Math.max(-TRUST_BITE, Math.min(TRUST_BITE, d)) * TRUST_SHARE;
  const room = d > 0 ? 1 - Math.max(0, x.v) / TRUST_MAX : 1 - Math.min(0, x.v) / TRUST_MIN;
  x.v = Math.round((x.v + bite * room) * 100) / 100;
}
/** Vertrauen verblasst; kippt es deutlich, gibt es eine Meldung. */
function trustStep(s: GameState): void {
  const x = s.trust;
  if (!x) return;
  x.v = Math.round(x.v * TRUST_FADE * 100) / 100;
  const now = x.v >= TRUST_NEWS ? 1 : x.v <= -TRUST_NEWS ? -1 : Math.abs(x.v) < TRUST_NEWS / 2 ? 0 : x.told;
  if (now && now !== x.told) s.events.push({ type: 'trust', how: now > 0 ? 'up' : 'down', v: Math.round(x.v) });
  x.told = now;
}

export function stabStep(s: GameState): void {
  trustStep(s);
  for (const k of s.countries) {
    if (!k.alive) continue;
    const t = stabTarget(s, k.id).value, now = k.stab ?? 60;
    k.stab = now < t ? Math.min(t, now + STAB_STEP) : Math.max(t, now - STAB_STEP);
    if (k.stab < STRIKE_BELOW && (k.strikeDay ?? -999) + 180 <= s.day) {
      // Generalstreik: kostet Gold, danach beruhigt sich die Lage etwas
      k.strikeDay = s.day;
      const gold = Math.max(0, Math.min(k.treasury * 0.5, s.stats[k.id].income * 15));
      k.treasury -= gold;
      k.stab += 8;
      s.events.push({ type: 'strikeHome', country: k.id, gold });
    }
  }
}

export function setTax(s: GameState, c: number, v: number): boolean { return policy(s, c, 'tax', v); }
export function setDraft(s: GameState, c: number, v: number): boolean { return policy(s, c, 'draft', v); }
function policy(s: GameState, c: number, key: 'tax' | 'draft', v: number): boolean {
  const k = s.countries[c];
  if (![-1, 0, 1].includes(v) || (k[key] ?? 0) === v || (k.nextPolicy ?? 0) > s.day) return false;
  k[key] = v;
  k.nextPolicy = s.day + POLICY_DAYS;
  if (c === s.player) updateStats(s); // für die Anzeige sofort, sonst rechnet der nächste Tag damit
  return true;
}

export const courseCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * COURSE_COST_DAYS;
export function canCourse(s: GameState, c: number, id: CourseId): boolean {
  const k = s.countries[c];
  return COURSE_IDS.includes(id) && (k.course ?? 'balance') !== id && (k.nextCourse ?? 0) <= s.day && k.treasury >= courseCost(s, c);
}
export function setCourse(s: GameState, c: number, id: CourseId): boolean {
  if (!canCourse(s, c, id)) return false;
  const k = s.countries[c];
  k.treasury -= courseCost(s, c);
  k.course = id;
  k.nextCourse = s.day + COURSE_DAYS;
  if (c === s.player) updateStats(s); // für die Anzeige sofort, sonst rechnet der nächste Tag damit
  s.events.push({ type: 'course', country: c, course: id });
  return true;
}
