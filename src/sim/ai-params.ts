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
  armyWar: 1.006, burn: 61.6, tankShare: 0.276, artShare: 0.139, mtnShare: 0.131, attRatio: 2.365,
  defRatio: 0.751, spreadOut: 0.694, landing: 1.778, fleeRatio: 0.372, gather: 4.175, assaultAt: 1.562,
  holdAt: 0.647, cpKeep: 34, restMorale: 0.379, restStrength: 0.149, homeGuard: 5.86, wCapital: 3.481,
  wCity: 3.867, wHunt: 1.099, wLand: 0.464, wDefend: 2.949, distBase: 3.146, smallFoe: 0.283,
  relief: 0.03, persist: 0.284,
  reserveWar: 184, peaceLosing: -0.047, peaceGoal: 0.585,
};

export const DEFAULT_PARAMS: AiParams = Object.fromEntries(AI_KEYS.map((k) => [k, TRAINED[k] ?? AI_RANGES[k][2]])) as AiParams;

/** Können der Bots: Einsteiger entscheiden seltener und unvorsichtiger. Niemand bekommt Extragold oder Boni. */
const EASY: AiParams = { ...DEFAULT_PARAMS, tempo: 0, attRatio: 0.85, spreadOut: 0, fleeRatio: 0.2, gather: 10, assaultAt: 3, holdAt: 0.2, cpKeep: 101, restMorale: 0.4, restStrength: 0.1, homeGuard: 4, relief: 0, wDefend: 2, armyPeace: DEFAULT_PARAMS.armyPeace * 0.7, armyDanger: 0.04, armyWar: DEFAULT_PARAMS.armyWar * 0.7, burn: 60, payback: DEFAULT_PARAMS.payback * 2 };
/**
 * Meister führen ihre Truppen im Krieg fast täglich statt nur bei den Beratungen alle fünf Tage. Dafür sind ihre Werte
 * eigens trainiert (TEMPO=2). Gewertet werden Gebiet und Hauptstädte: Zählt nur Gebiet, opfert das Training die eigene.
 */
export const MASTER: AiParams = {
  ...DEFAULT_PARAMS, tempo: 2,
  armyWar: 0.776, burn: 96.4, tankShare: 0.287, artShare: 0.489, mtnShare: 0.687, attRatio: 1.86, defRatio: 0.922,
  spreadOut: 0.661, landing: 2.97, fleeRatio: 0.529, gather: 6.41, assaultAt: 1.95, holdAt: 0.508, cpKeep: 39.9,
  restMorale: 0.382, restStrength: 0.171, homeGuard: 4.86, wCapital: 6.83, wCity: 0.508, wHunt: 1.03, wLand: 2.49,
  wDefend: 2.45, distBase: 2.2, smallFoe: 0.178, relief: 0.0128, persist: 0.228, reserveWar: 221, peaceLosing: -0.0876,
  peaceGoal: 0.53,
};
export const SKILLS: readonly AiParams[] = [EASY, DEFAULT_PARAMS, MASTER];

/** Nur für Werkzeuge: andere Werte je Land, oder null für die eingefrorene alte KI. */
let source: ((c: number) => AiParams | null) | null = null;
export function setParamSource(f: typeof source): void { source = f; }
export function paramsOf(s: GameState, c: number): AiParams | null { return source ? source(c) : styled(SKILLS[s.settings.aiSkill ?? 1] ?? DEFAULT_PARAMS, styleOf(s, c)); }
