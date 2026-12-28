// Tischtennis-Diplomatie (nur Spieler, im Frieden): Der Staatsgast hat seinen Schläger dabei. Der Ball kommt links, in der Mitte oder rechts, wer rechtzeitig dort ist, spielt ihn zurück,
// und wer genau im richtigen Augenblick trifft, schmettert. Der Ablauf steht je Ball fest, der Film meldet nur den Endstand. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const PONG_WIN = 4, PONG_NICE = 0.14, PONG_LATE = 0.2, PONG_SLOW = 1.5, PONG_FIRST = 105, PONG_GAP = 540, PONG_SPREAD = 170, PONG_DAYS = 12, PONG_STAB = [0, 1, 2, 4] as const;
/** zone: 0 links, 1 Mitte, 2 rechts; fly: Sekunden bis zum Schläger; from: wo der Gast steht; spin: der Ball zieht erst in eine andere Richtung */
export interface PongBall { zone: number; fly: number; from: number; spin: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x71f, 0x9e3779b1) ^ Math.imul(b + 0x2b3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Der wievielte Ballwechsel (rally) und der wievielte Schlag darin (hit) */
export function pongBall(seed: number, rally: number, hit: number, slow = false): PongBall {
  const v = mix(seed, rally * 64 + hit), zone = v % 3, spin = rally > 1 && (v >>> 7) % 4 === 0 ? (zone === 1 ? ((v >>> 11) % 2 ? 1 : -1) : zone === 0 ? 1 : -1) : 0;
  return { zone, from: (v >>> 4) % 3, spin, fly: Math.max(0.8, 1.6 - 0.08 * hit - 0.045 * rally + (spin ? 0.16 : 0)) * (slow ? PONG_SLOW : 1) };
}
/** Was aus deinem Schlag wird: 0 daneben, 1 zurückgespielt, 2 geschmettert; at sind die Sekunden seit dem Aufschlag des Gastes */
export const pongHit = (b: PongBall, zone: number, at: number): 0 | 1 | 2 => (zone !== b.zone || at > b.fly + PONG_LATE ? 0 : Math.abs(at - b.fly) <= PONG_NICE ? 2 : 1);
/** Erwischt der Gast deinen Ball noch? Lange Ballwechsel machen müde, Schmetterbälle sind schwer zu holen */
export const pongReach = (seed: number, rally: number, hit: number, smash: boolean): boolean => mix(seed + 977, rally * 64 + hit) % 100 >= Math.min(90, (smash ? 40 : 10) + 8 * hit);
export const pongScore = (a: number, b: number): number => (a > b ? 3 : a >= 2 ? 2 : 1);
export const pongOpen = (s: GameState): boolean => !!s.pong && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openPong(s: GameState, seed = (s.day * 223 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'pong'); const kit = (s.pongKit = s.pongKit === 0 ? 1 : 0); // Staatsgast und Oma Hilde wechseln sich ab
  s.pong = { ...(kit ? { kit } : {}), until: s.day + PONG_DAYS, seed }; s.pongNext = s.day + PONG_GAP + jitter(s, 563, PONG_SPREAD); s.events.push({ type: 'pong', how: 'start', kit });
}
/** a: deine Punkte, null abgesagt; b: Punkte des Gastes; slow: gemütlich gespielt, dann höchstens die mittlere Belohnung */
export function pongGo(s: GameState, a: number | null, b: number, slow = false): boolean {
  if (!pongOpen(s)) return false; const x = s.pong!; if (a === null) { delete s.pong; return true; }
  if (![a, b].every((v) => Number.isInteger(v) && v >= 0 && v <= PONG_WIN) || (a === PONG_WIN) === (b === PONG_WIN)) return false;
  const n = (x.done = Math.min(slow ? 2 : 3, pongScore(a, b))); delete s.pong; addStab(s, s.player, PONG_STAB[n]); s.events.push({ type: 'pong', how: 'done', n, kit: x.kit }); return true;
}
export function pongStep(s: GameState): void {
  const p = s.player;
  if (s.pong) { if (!pongOpen(s) || s.day > s.pong.until) delete s.pong; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.pongNext ?? PONG_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'pong')) return;
  openPong(s);
}
