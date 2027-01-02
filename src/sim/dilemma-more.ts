// Weitere Entscheidungen, rein als Daten: Jede Wahl hat eine Liste von Wirkungen.
// gold in Tagen Einkommen, men als Anteil der Rekrutenobergrenze, rel zum beteiligten Nachbarn,
// research als Anteil der laufenden Forschung, dev als dauerhafter Einkommenszuwachs des Kerngebiets.

import { addRelation, addThreat } from './diplomacy';
import { addStab } from './realm';
import { LAGE, NOT_LAGE } from './dilemma-lage';
import { storyDef } from './story';
import { hasTech } from './tech';
import { isCore } from './state';
import type { GameState } from './types';

export type Effect = Partial<Record<'gold' | 'men' | 'stab' | 'rel' | 'weary' | 'threat' | 'research' | 'dev' | 'morale' | 'support', number>>; // support: Rückhalt der Exilregierung
export interface MoreDilemma { kind: string; other?: boolean; when?: (s: GameState, p: number) => boolean; who?: (s: GameState, p: number, n: number) => boolean; a: Effect; b: Effect }
const war = (s: GameState, p: number) => s.wars.some((w) => w.a === p || w.b === p);

export const MORE_DILEMMAS: readonly MoreDilemma[] = [
  { kind: 'strike', a: { gold: -20, stab: 8 }, b: { stab: -10, gold: 5 } },
  { kind: 'scandal', a: { stab: -6, gold: 10 }, b: { stab: 4, gold: -12 } },
  { kind: 'quake', a: { gold: -25, stab: 8 }, b: { stab: -12 } },
  { kind: 'startup', a: { gold: -20, research: 0.5 }, b: { gold: 12 } },
  { kind: 'brain', a: { gold: -15, research: 0.35, stab: 2 }, b: { research: -0.15 } },
  { kind: 'oilfind', a: { gold: 35, stab: -5 }, b: { stab: 8 } },
  { kind: 'olympics', a: { gold: -35, stab: 12, threat: -8 }, b: { stab: -2 } },
  { kind: 'press', a: { stab: 6, threat: -3 }, b: { stab: -4, men: 0.1 } },
  { kind: 'veterans', when: (s, p) => (s.countries[p].weary ?? 0) > 0.1, a: { gold: -15, weary: -0.2 }, b: { stab: -6 } },
  { kind: 'arms', a: { gold: 30, threat: 6 }, b: { threat: -6, stab: 3 } },
  { kind: 'border', other: true, a: { rel: -20, men: 0.12 }, b: { rel: 12, stab: -3 } },
  { kind: 'spyCaught', other: true, a: { rel: -20, stab: 5 }, b: { rel: 15, gold: 10 } },
  { kind: 'fishing', other: true, a: { rel: -15, gold: 15 }, b: { rel: 10 } },
  { kind: 'dam', other: true, a: { gold: -20, dev: 0.02, rel: -15 }, b: { rel: 8 } },
  { kind: 'student', other: true, a: { gold: -8, rel: 18, research: 0.15 }, b: {} },
  { kind: 'hacker', when: (s, p) => hasTech(s, p, 'intel'), a: { gold: -12, research: 0.2 }, b: { gold: -5, stab: -5 } },
  { kind: 'robots', when: (s, p) => hasTech(s, p, 'automation'), a: { dev: 0.03, stab: -10 }, b: { stab: 5 } },
  { kind: 'reactor', when: (s, p) => hasTech(s, p, 'energy'), a: { gold: -30, stab: 6 }, b: { stab: -8, gold: 10 } },
  { kind: 'satcrash', when: (s, p) => hasTech(s, p, 'satellite'), a: { gold: -15, threat: -4 }, b: { threat: 6 } },
  { kind: 'hero', when: war, a: { gold: -8, morale: 1, stab: 4 }, b: { men: 0.08 } },
  { kind: 'deserters', when: war, a: { stab: -5, men: 0.12 }, b: { stab: 3, weary: 0.05 } },
  { kind: 'peaceMarch', when: war, a: { stab: 6, weary: -0.1, men: -0.1 }, b: { stab: -8 } },
  { kind: 'farm', a: { gold: -25, dev: 0.02 }, b: { stab: -2, gold: 5 } },
  { kind: 'museum', a: { gold: -15, stab: 7 }, b: { gold: 8 } },
  { kind: 'volunteers', a: { men: 0.2, threat: 3 }, b: { research: 0.15 } },
  { kind: 'lottery', a: { gold: -10, stab: 5 }, b: { gold: 14, stab: -5 } },
];
export const moreDilemma = (kind: string): MoreDilemma | undefined => MORE_DILEMMAS.find((d) => d.kind === kind) ?? LAGE.find((d) => d.kind === kind) ?? NOT_LAGE.find((d) => d.kind === kind) ?? storyDef(kind);

/** Ein Tageseinkommen, in dem die Folgen rechnen; im Exil zählt das von früher. */
export const GAIN_FLOOR = 0.5, COST_FLOOR = 0.1;
export const dayPay = (s: GameState): number => Math.max(GAIN_FLOOR, s.exile?.base ?? s.stats[s.player].income);
/** Dasselbe für Preise: Arme Länder zahlen, was zu ihnen passt. Beschenkt werden sie weiter mindestens mit GAIN_FLOOR, sonst merkte man es nicht. */
export const costPay = (s: GameState): number => Math.max(COST_FLOOR, s.exile?.base ?? s.stats[s.player].income);
export function applyEffect(s: GameState, e: Effect, other: number): void {
  const p = s.player, k = s.countries[p], st = s.stats[p];
  if (e.gold) k.treasury += (e.gold < 0 ? costPay(s) : dayPay(s)) * e.gold;
  if (e.support && s.exile) s.exile.support = Math.max(0, Math.min(100, s.exile.support + e.support));
  if (e.men) k.manpower = Math.max(0, e.men > 0 ? Math.max(k.manpower, Math.min(st.manpowerCap, k.manpower + st.manpowerCap * e.men)) : k.manpower + st.manpowerCap * e.men);
  if (e.stab) addStab(s, p, e.stab);
  if (e.rel && other >= 0 && s.countries[other]?.alive) addRelation(s, p, other, e.rel);
  if (e.weary) k.weary = Math.max(0, Math.min(1, (k.weary ?? 0) + e.weary));
  if (e.threat) addThreat(s, p, e.threat);
  if (e.research && k.research) k.research.left = Math.max(0, Math.min(k.research.total, k.research.left - k.research.total * e.research));
  if (e.dev) for (const i of s.landCells) if (isCore(s, i, p)) s.cellIncome[i] *= 1 + e.dev;
  if (e.morale) for (const a of s.armies) if (a.owner === p) a.morale = 1;
}
