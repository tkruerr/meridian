// Kern-Datentypen der Simulation. Die Simulation ist deterministisch (eigener Zufallsgenerator,
// keine Uhrzeit, kein Math.random) – Voraussetzung für Speichern/Laden und späteren Mehrspieler-Lockstep.

export const NONE = 0xffff; // kein Besitzer (Wasser oder herrenloses Land)

export type Lang = 'de' | 'en';

export interface ScenarioCountry {
  tag: string;
  de: string;
  en: string;
  pop: number;
  gdp: number; // Mio. USD
  color: [number, number, number];
  capital: number; // Zellindex
  capitalName: string | null;
  cells: number;
}

export interface Scenario {
  id: string;
  width: number;
  height: number;
  startDate: string; // ISO-Datum des ersten Spieltags
  countries: ScenarioCountry[];
  grid: Uint16Array; // pro Zelle: Länder-ID, WATER oder EMPTY_LAND
}

export const SCN_WATER = 0xffff;
export const SCN_EMPTY_LAND = 0xfffe;

export interface Country {
  id: number;
  tag: string;
  name: { de: string; en: string };
  color: [number, number, number];
  capital: number; // Zellindex
  capitalName: string | null;
  treasury: number; // Gold
  manpower: number; // verfügbare Soldaten
  tech: number; // Kampfkraft-Faktor (≈0.5 … 1.1)
  dev: number; // Wohlstand pro Kopf (Tsd. USD) – bestimmt Einkommen der Kerngebiete
  costFactor: number; // Kostenfaktor für Armeen
  aggression: number; // KI-Persönlichkeit 0…1
  alive: boolean;
}

export interface CountryStats {
  cells: number;
  occupied: number; // davon erobert (nicht Kerngebiet)
  pop: number;
  area: number; // km²
  income: number; // Gold pro Tag
  upkeep: number; // Gold pro Tag
  manpowerCap: number;
  armyStrength: number; // Soldaten
  armies: number;
  // aktualisiert alle LABEL_INTERVAL Tage:
  labelX: number;
  labelY: number;
  labelW: number; // Breite der größten zusammenhängenden Fläche (Zellen)
  labelCells: number;
  samples: number[]; // Stichprobe eigener Zellen (KI-Ziele)
  neighbors: number[]; // Landnachbarn
}

export interface Army {
  id: number;
  owner: number;
  cell: number;
  next: number; // nächste Zelle oder -1
  progress: number; // 0…1 auf dem Weg zu next
  path: number[]; // verbleibende Zellen nach next
  strength: number; // Soldaten
  morale: number; // 0…1
  battle: boolean;
  retreating: boolean;
  wait?: number; // KI: bis zu diesem Tag keinen neuen Weg suchen
  siege?: number; // Tage, die die Armee schon eine feindliche Hauptstadt belagert
}

export interface War {
  a: number; // Angreifer
  b: number; // Verteidiger
  start: number; // Spieltag
  takenA: number; // von a eroberte Zellen
  takenB: number;
  cellsA0: number; // Größe zu Kriegsbeginn
  cellsB0: number;
  lastOffer: number; // Tag des letzten KI-Friedensangebots an den Spieler
}

export interface Truce {
  a: number;
  b: number;
  until: number;
}

export type GameEvent =
  | { type: 'war'; a: number; b: number }
  | { type: 'peace'; a: number; b: number }
  | { type: 'peaceOffer'; from: number; to: number }
  | { type: 'peaceRejected'; from: number; to: number }
  | { type: 'capital'; country: number; by: number }
  | { type: 'eliminated'; country: number; by: number }
  | { type: 'armyDestroyed'; owner: number; armyId: number }
  | { type: 'recruitFailed'; country: number; reason: 'money' | 'manpower' }
  | { type: 'noPath'; owner: number };

export interface Settings {
  aiAggression: number; // 0.5 niedrig, 1 normal, 1.6 hoch
}

export interface GameState {
  version: number;
  scenarioId: string;
  startDate: string;
  W: number;
  H: number;
  day: number;
  rng: number;
  terrain: Uint8Array; // 0 Wasser, 1 Land
  landCells: Int32Array; // Indizes aller Landzellen
  owner: Uint16Array;
  core: Uint16Array; // ursprünglicher Besitzer (Kerngebiet)
  pop: Float32Array; // Einwohner pro Zelle
  cellIncome: Float32Array; // Grund-Einkommen pro Tag (ohne Besatzungsabzug)
  countries: Country[];
  stats: CountryStats[];
  armies: Army[];
  nextArmyId: number;
  wars: War[];
  truces: Truce[];
  warMatrix: Uint8Array; // n*n, 1 = Krieg (abgeleitet aus wars)
  player: number; // -1 = Zuschauer
  settings: Settings;
  events: GameEvent[]; // für die Oberfläche; wird nicht gespeichert
  ownerVersion: number; // erhöht sich bei jeder Grenzänderung (für den Renderer)
  warVersion: number;
}
