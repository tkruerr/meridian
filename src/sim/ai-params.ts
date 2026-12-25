// Stellschrauben der KI. Die Startwerte wurden in vielen simulierten Partien trainiert (npm run ai:train):
// Länder mit veränderten Werten spielen in derselben Welt gegen Länder mit den bisherigen, bessere Werte bleiben.

import { styled, styleOf } from './ai-style';
import type { GameState } from './types';

export const AI_RANGES = {
  // Heer: Anteil des Einkommens, der in den Unterhalt von Armeen fließen darf
  armyPeace: [0.08, 0.5, 0.2],
  armyDanger: [0, 0.4, 0.12], // zusätzlich bei starken, unfreundlichen Nachbarn
  armyWar: [0.3, 1.2, 0.75],
  burn: [40, 600, 180], // im Krieg darf der Schatz in so vielen Tagen aufgebraucht werden
  tankShare: [0, 0.8, 0.35],
  artShare: [0, 0.5, 0.15],
  mtnShare: [0, 0.8, 0.35],
  // Feldzug
  attRatio: [0.8, 2.5, 1.3], // so viel stärker muss ein Verband für einen Angriff sein
  defRatio: [0.5, 2, 0.95], // im eigenen Kernland
  spreadOut: [0, 1, 1], // ab 0.5: gemeinsame Angriffe aus mehreren Richtungen
  landing: [1, 3, 1.6], // Aufschlag für Angriffe übers Meer
  fleeRatio: [0.2, 0.9, 0.5], // darunter weicht eine Armee aus
  gather: [2, 10, 4], // so nah müssen Armeen beisammen sein, bevor sie gemeinsam losschlagen
  assaultAt: [0.7, 3, 1.3], // Übermacht, ab der gestürmt wird
  holdAt: [0.2, 1.5, 0.9],
  cpKeep: [20, 80, 35], // Befehlspunkte, ab denen Operationen laufen
  restMorale: [0.3, 0.9, 0.65],
  restStrength: [0.05, 0.6, 0.3],
  homeGuard: [4, 24, 11], // Feinde in diesem Umkreis der Hauptstadt binden Verteidiger
  wCapital: [1, 14, 6],
  wCity: [0.2, 6, 1.6],
  wHunt: [0.2, 6, 1.5],
  wLand: [0.2, 3, 1],
  wDefend: [1, 14, 6],
  distBase: [2, 20, 6],
  smallFoe: [0.05, 1, 0.25], // kleinste Dringlichkeit eines schwachen Eindringlings
  relief: [0, 1, 0.4], // so stark zählt Entsatz in der Nähe eines Ziels
  persist: [0.2, 1, 0.55], // Beharrlichkeit: eingeschlagene Wege gelten als kürzer
  // Kriegserklärung
  warRatio: [0.35, 1, 0.7], // höchstes Kräfteverhältnis Gegner / wir
  warBusy: [0, 0.8, 0.45], // so stark zählt, dass der Gegner schon anderswo kämpft
  warDist: [0, 2, 0.7],
  warGain: [0, 2, 0.8],
  warThreat: [0, 1.5, 0.6],
  // Wirtschaft
  reservePeace: [5, 120, 35],
  reserveWar: [0, 400, 100],
  saveMax: [100, 700, 300],
  payback: [0.00005, 0.0006, 0.0002], // geringster Ertrag je Tag Einkommen, für den sich ein Ausbau lohnt
  res1: [10, 250, 30],
  res2: [40, 500, 120],
  taxHigh: [45, 85, 62],
  // Wert der Boni in Anteilen Einkommen
  wDmg: [0, 2, 0.5],
  wDef: [0, 2, 0.35],
  wRes: [0, 1, 0.25],
  wMan: [0, 1, 0.2],
  wStab: [0, 0.02, 0.004],
  wUnlock: [0, 0.3, 0.06],
  // Frieden
  peaceLosing: [-0.6, 0.05, -0.08], // ab dieser Kriegsbilanz bitten wir um Frieden
  peaceGoal: [0.15, 0.9, 0.4],
} as const satisfies Record<string, readonly [number, number, number]>;

export type AiKey = keyof typeof AI_RANGES;
/** tempo: wie oft das Oberkommando im Krieg neu entscheidet (0 selten, 2 auch zwischen den Beratungen, sonst bei jedem Nachdenken). */
export type AiParams = Record<AiKey, number> & { tempo?: number };
export const AI_KEYS = Object.keys(AI_RANGES) as AiKey[];

/** Ergebnis des Trainings; fehlende Werte kommen aus AI_RANGES. */
export const TRAINED: Partial<AiParams> = {
  armyWar: 0.742, burn: 50.5, tankShare: 0.356, artShare: 0.0375, mtnShare: 0.582, attRatio: 2.41,
  defRatio: 0.867, spreadOut: 0.887, landing: 2.1, fleeRatio: 0.607, gather: 4.31, assaultAt: 1.58,
  holdAt: 0.755, cpKeep: 35.9, restMorale: 0.522, restStrength: 0.195, homeGuard: 4.73, wCapital: 4.03,
  wCity: 1.7, wHunt: 0.464, wLand: 1.67, wDefend: 4.82, distBase: 5.65, smallFoe: 0.404,
  relief: 0.0754, persist: 0.482,
  reserveWar: 101, peaceLosing: -0.0434, peaceGoal: 0.45,
};

export const DEFAULT_PARAMS: AiParams = Object.fromEntries(AI_KEYS.map((k) => [k, TRAINED[k] ?? AI_RANGES[k][2]])) as AiParams;

/** Können der Bots: Einsteiger entscheiden seltener und unvorsichtiger. Niemand bekommt Extragold oder Boni. */
const EASY: AiParams = { ...DEFAULT_PARAMS, tempo: 0, attRatio: 0.85, spreadOut: 0, fleeRatio: 0.2, gather: 10, assaultAt: 3, holdAt: 0.2, cpKeep: 101, restMorale: 0.4, restStrength: 0.1, homeGuard: 4, relief: 0, wDefend: 2, armyPeace: DEFAULT_PARAMS.armyPeace * 0.7, armyDanger: 0.04, armyWar: DEFAULT_PARAMS.armyWar * 0.7, burn: 60, payback: DEFAULT_PARAMS.payback * 2 };
/**
 * Meister führen ihre Truppen im Krieg fast täglich statt nur bei den Beratungen alle fünf Tage. Dafür sind ihre Werte
 * eigens trainiert (TEMPO=2). Der Schutz des eigenen Landes und das Gewicht der Hauptstädte bleiben wie bei Normal:
 * Das Training belohnt nur Gebiet und hätte dafür die eigene Hauptstadt geopfert.
 */
export const MASTER: AiParams = {
  ...DEFAULT_PARAMS, tempo: 2,
  armyWar: 0.604, burn: 59.5, tankShare: 0.516, artShare: 0.233, mtnShare: 0.704, attRatio: 1.8, spreadOut: 0.809,
  landing: 2.03, fleeRatio: 0.625, gather: 6.74, assaultAt: 2.58, holdAt: 0.765, cpKeep: 44.2, restMorale: 0.44,
  restStrength: 0.194, wCity: 0.93, wHunt: 0.207, wLand: 2.68, distBase: 2.25, smallFoe: 0.174, relief: 0.0297,
  persist: 0.219, reserveWar: 264.0, peaceLosing: -0.161, peaceGoal: 0.644,
};
export const SKILLS: readonly AiParams[] = [EASY, DEFAULT_PARAMS, MASTER];

/** Nur für Werkzeuge: andere Werte je Land, oder null für die eingefrorene alte KI. */
let source: ((c: number) => AiParams | null) | null = null;
export function setParamSource(f: typeof source): void { source = f; }
export function paramsOf(s: GameState, c: number): AiParams | null { return source ? source(c) : styled(SKILLS[s.settings.aiSkill ?? 1] ?? DEFAULT_PARAMS, styleOf(s, c)); }
