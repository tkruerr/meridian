// Alle Spielbalance-Werte an einem Ort.

export const ARMY_SIZE = 20000; // Soldaten pro neu aufgestellter Armee
export const MIN_RECRUIT = 2000;
export const RECRUIT_COST_PER_1000 = 0.3; // Gold (× costFactor)
export const UPKEEP_PER_1000_PER_DAY = 0.0015; // Gold (× costFactor)

export const MANPOWER_BASE = 16000; // × (Einwohner in Mio.)^0.6
export const MANPOWER_REGEN_YEARS = 3; // so lange dauert es, die Reserve wieder aufzufüllen
export const OCCUPIED_INCOME = 0.5; // Einkommen aus besetzten (Nicht-Kern-)Gebieten
export const START_TREASURY_DAYS = 120; // Startkasse = so viele Tage Einkommen

export const SPEED_LAND = 0.6; // Zellen pro Tag
export const SPEED_SEA = 1.0;
export const RETREAT_SPEED_BONUS = 1.3;
export const SEA_PATH_COST = 1.6; // Wege über See werden etwas gemieden

export const DAMAGE_RATE = 0.02; // Anteil der eigenen Stärke, der pro Tag als Schaden ausgeteilt wird
export const DEFENDER_BONUS = 1.25; // im eigenen Kerngebiet
export const MORALE_LOSS_FACTOR = 3;
export const RETREAT_MORALE = 0.25;
export const RECOVER_MORALE = 0.6;
export const MIN_ARMY = 400;
export const CAPTURE_RADIUS = 1;
export const FLIP_INTERVAL = 3; // Tage zwischen Umklapp-Durchläufen (Frontglättung)
export const FLIP_NEIGHBORS = 5; // so viele von 8 Nachbarn müssen dem Gegner gehören

export const LABEL_INTERVAL = 10; // Tage zwischen Neuberechnung von Beschriftung/Nachbarn
export const TRUCE_DAYS = 730;
export const WAR_GRACE_DAYS = 90; // KI erklärt in den ersten Tagen keine Kriege
export const CAPITAL_LOOT = 0.3;

export const KM_PER_DEG = 111.32;

export function techFromDev(dev: number): number {
  return 0.45 + 0.35 * Math.log10(1 + dev);
}

export function costFactorFromDev(dev: number): number {
  return Math.min(3, Math.max(0.2, Math.sqrt(dev / 10)));
}

export function manpowerCapFromPop(pop: number): number {
  return MANPOWER_BASE * Math.pow(Math.max(0, pop) / 1e6, 0.6);
}

/** Grund-Einkommen einer Zelle pro Tag. */
export function cellIncomeOf(pop: number, dev: number): number {
  return (pop / 1e6) * Math.sqrt(Math.max(0.05, dev) / 10) * 0.01;
}
