// Passkontrolle (nur Spieler, im Frieden wie im Krieg): Sechs Reisende zeigen ihren Pass. Passt alles zusammen, geht es weiter. Drei oder vier haben einen fremden Pass:
// Haare, Brille, Bart, Koffer oder Stempel stimmen dann nicht. Der Befehl nennt nur, ob jemand durch darf. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const PASSES_N = 6, PASSES_FIRST = 55, PASSES_GAP = 520, PASSES_SPREAD = 160, PASSES_DAYS = 12, PASSES_STAB = [0, 1, 2, 4] as const, PASSES_LIES = ['hair', 'glasses', 'beard', 'bags', 'stamp'] as const;
export type PassLie = (typeof PASSES_LIES)[number];
/** Aussehen in Nummern: Haarfarbe 0 bis 3, Haut 0 bis 3, Frisur 0 kurz, 1 lang, 2 Dutt, Mantel 0 bis 4; stamp ist die Form des Stempels */
export interface PassLook { hair: number; skin: number; cut: number; coat: number; glasses: boolean; beard: boolean; bags: number; stamp: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4c3, 0x9e3779b1) ^ Math.imul(b + 0x71d, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffled = <T>(list: readonly T[], k: number): T[] => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = mix(k, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Der Stempel, der heute gilt: Stern, Mond oder Herz */
export const passesStamp = (seed: number): number => mix(seed, 900) % 3;
/** face steht vor dir, pass liegt auf dem Tisch; lie sagt, was nicht stimmt */
export function passesCase(seed: number, r: number): { face: PassLook; pass: PassLook; lie?: PassLie } {
  const n = 3 + (mix(seed, 901) % 2), at = shuffled(Array.from({ length: PASSES_N }, (_, i) => i), seed * 7 + 3).indexOf(r), lie = at < n ? shuffled(PASSES_LIES, seed * 11 + 5)[at] : undefined, k = seed * 29 + r * 139;
  const cut = lie === 'beard' ? 0 : mix(k, 1) % 3, face: PassLook = { hair: (mix(seed, 902) + r) % 4, skin: mix(k, 2) % 4, cut, coat: (mix(seed, 903) + r * 2) % 5, glasses: mix(k, 3) % 2 === 0, beard: cut === 0 && mix(k, 4) % 2 === 0, bags: 1 + (mix(k, 5) % 3), stamp: passesStamp(seed) }, pass = { ...face };
  if (lie === 'hair') pass.hair = (face.hair + 1 + (mix(k, 6) % 3)) % 4; else if (lie === 'glasses') pass.glasses = !face.glasses; else if (lie === 'beard') pass.beard = !face.beard; else if (lie === 'bags') pass.bags = 1 + ((face.bags + (mix(k, 7) % 2)) % 3); else if (lie === 'stamp') pass.stamp = (face.stamp + 1 + (mix(k, 8) % 2)) % 3;
  return { face, pass, ...(lie ? { lie } : {}) };
}
export const passesSum = (got: readonly boolean[]): number => got.filter(Boolean).length;
export const passesScore = (sum: number): number => (sum >= PASSES_N ? 3 : sum >= 4 ? 2 : 1);
export const passesOpen = (s: GameState): boolean => !!s.passes && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openPasses(s: GameState, seed = (s.day * 127 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'passes'); s.passes = { until: s.day + PASSES_DAYS, seed, got: [] }; s.passesNext = s.day + PASSES_GAP + jitter(s, 503, PASSES_SPREAD); s.events.push({ type: 'passes', how: 'start' });
}
/** ok: durchgelassen; null vor dem ersten Pass abgesagt */
export function passesGo(s: GameState, ok: boolean | null): boolean {
  if (!passesOpen(s)) return false; const x = s.passes!; if (ok === null) { if (x.got.length) return false; delete s.passes; return true; }
  if (typeof ok !== 'boolean') return false; x.got.push(ok === !passesCase(x.seed, x.got.length).lie); if (x.got.length < PASSES_N) return true;
  const n = passesScore(passesSum(x.got)); x.done = n; delete s.passes; addStab(s, s.player, PASSES_STAB[n]); s.events.push({ type: 'passes', how: 'done', n }); return true;
}
export function passesStep(s: GameState): void {
  const p = s.player;
  if (s.passes) { if (!passesOpen(s) || s.day > s.passes.until) delete s.passes; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.passesNext ?? PASSES_FIRST) || s.day % 5 !== 0 || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'passes')) return;
  openPasses(s);
}
