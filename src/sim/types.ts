// Kern-Datentypen der Simulation. Die Simulation ist deterministisch (eigener Zufallsgenerator,
// keine Uhrzeit, kein Math.random) – Voraussetzung für Speichern/Laden und späteren Mehrspieler-Lockstep.

export const NONE = 0xffff; // kein Besitzer (Wasser oder herrenloses Land)

export type Lang = 'de' | 'en';

/** Kontinente (nach Natural Earth; Russland zählt zu Europa). */
export type Continent = 'AF' | 'AS' | 'EU' | 'NA' | 'SA' | 'OC';
export const CONTINENTS: Continent[] = ['EU', 'AS', 'AF', 'NA', 'SA', 'OC'];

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
  continent: Continent;
  overlord: number; // Lehnsherr (Länder-ID) oder -1
  fellOn?: number; // Spieltag, an dem das Land erobert wurde (Eingliederung seiner Gebiete)
  weary?: number; // Kriegsmüdigkeit 0…1
  nextSubsidy?: number; // ab diesem Tag ist wieder Kriegshilfe möglich
  incitedUntil?: number; // bis zu diesem Tag schürt ein Rivale Aufstände in diesem Land
  unrestUntil?: number; // (erobertes Land) an diesem Tag bricht ein angekündigter Aufstand los
  unrestFrom?: number; // gegen diesen Eroberer
  lastRevolt?: number; // Spieltag des letzten Aufstands gegen dieses Land
  nextDemand?: number; // frühester Spieltag für die nächste Tributforderung
  projects?: ProjectId[]; // fertige Großprojekte
  building?: { id: ProjectId; done: number }; // laufendes Großprojekt
  nextRally?: number; // frühester Spieltag für „Moral stärken“
  mercRefill?: number; // Spieltag, an dem der Söldnermarkt wieder voll ist
  vassalSince?: number; // Spieltag, seit dem das Land Vasall ist (für die Eingliederung)
  threat: number; // Bedrohung 0…100: steigt durch Eroberung und Kriegserklärungen, sinkt mit der Zeit
  heldForeign?: number; // gehaltenes fremdes Kerngebiet inkl. untergegangener Länder (für Bedrohungsabbau bei Verlusten)
  foreignCells: number; // gehaltenes fremdes Kerngebiet beim letzten Bedrohungs-Durchlauf (−1 = noch nicht gemessen)
  nextImprove: number; // frühester Spieltag für den nächsten Befehl „Beziehungen verbessern“
  invested?: number; // so oft wurde die Wirtschaft ausgebaut (fehlt in alten Spielständen = 0)
  nextInvest?: number; // frühester Spieltag für den nächsten Ausbau
}

export interface CountryStats {
  cells: number;
  occupied: number; // davon erobert (nicht Kerngebiet)
  pop: number;
  area: number; // km²
  income: number; // Gold pro Tag
  upkeep: number; // Gold pro Tag (Armeen und Verwaltung)
  weary?: number; // davon Kriegsmüdigkeit, Gold pro Tag
  admin?: number; // davon Verwaltung großer Reiche, Gold pro Tag
  incOther?: number; // davon aus besetztem oder noch nicht eingegliedertem Gebiet
  upMerc?: number; // davon Söldnerunterhalt
  integrating?: number; // Gebiete eroberter Länder, die noch eingegliedert werden
  integration?: number; // Fortschritt dieser Eingliederung, 0..1 (Mittel)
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
  merc?: boolean; // Söldner: höherer Unterhalt
  retreating: boolean;
  wait?: number; // KI: bis zu diesem Tag keinen neuen Weg suchen
  siege?: number; // Tage, die die Armee schon eine feindliche Hauptstadt belagert
  auto?: boolean; // Spieler: rückt im Krieg selbstständig gegen den Feind vor
  focus?: number; // Spieler: rückt selbstständig nur gegen dieses Land vor
}

export interface War {
  a: number; // Angreifer
  b: number; // Verteidiger
  start: number; // Spieltag
  takenA: number; // von a eroberte Zellen
  takenB: number;
  cellsA0: number; // Größe zu Kriegsbeginn
  cellsB0: number;
  capA0?: number; // Hauptstadt-Zelle zu Kriegsbeginn (fehlt in alten Spielständen)
  capB0?: number;
  lastOffer: number; // Tag des letzten KI-Friedensangebots an den Spieler
}

/** Verteidigungsbündnis zwischen zwei Ländern. */
export interface Alliance {
  a: number;
  b: number;
  since: number; // Spieltag
}

export interface Truce {
  a: number;
  b: number;
  until: number;
}

export type GameEvent =
  | { type: 'war'; a: number; b: number; rel?: number } // rel: Beziehung vor der Kriegserklärung
  | { type: 'peace'; a: number; b: number }
  | { type: 'peaceOffer'; from: number; to: number }
  | { type: 'peaceRejected'; from: number; to: number }
  | { type: 'capital'; country: number; by: number }
  | { type: 'eliminated'; country: number; by: number }
  | { type: 'armyDestroyed'; owner: number; armyId: number }
  | { type: 'battle'; winner: number; loser: number; cell: number; lost: number } // eine Armee flieht geschlagen
  | { type: 'recruitFailed'; country: number; reason: 'money' | 'manpower' | 'besieged' | 'mercs' }
  | { type: 'noPath'; owner: number }
  | { type: 'allianceFormed'; a: number; b: number }
  | { type: 'allianceBroken'; a: number; b: number; by: number }
  | { type: 'allianceOffer'; from: number; to: number }
  | { type: 'allianceRejected'; from: number; to: number }
  | { type: 'callToArms'; ally: number; helps: number; against: number }
  | { type: 'coalition'; country: number; against: number }
  | { type: 'vassalDemand'; from: number; to: number }
  | { type: 'vassalized'; vassal: number; overlord: number }
  | { type: 'independence'; vassal: number; overlord: number }
  | { type: 'relationsImproved'; a: number; b: number }
  | { type: 'invested'; country: number }
  | { type: 'annexed'; vassal: number; overlord: number }
  | { type: 'guarantee'; by: number; of: number; on: boolean }
  | { type: 'reparations'; from: number; to: number; gold: number; cells: number }
  | { type: 'revolt'; country: number; from: number }
  | { type: 'dilemma'; kind: string; other: number }
  | { type: 'envoy'; from: number; to: number; good: boolean }
  | { type: 'dilemmaDone'; kind: string; opt: number; other: number }
  | { type: 'unrest'; country: number; from: number; until: number }
  | { type: 'revoltQuelled'; country: number; from: number }
  | { type: 'incited'; by: number; target: number }
  | { type: 'subsidy'; by: number; to: number; gold: number }
  | { type: 'worldEvent'; kind: WorldEventKind; continent?: Continent; on: boolean }
  | { type: 'tributeDemand'; from: number; to: number }
  | { type: 'tribute'; from: number; to: number; gold: number; paid: boolean }
  | { type: 'project'; country: number; project: ProjectId; done: boolean }
  | { type: 'victory'; won: boolean; goal: VictoryGoalType };

export type WorldEventKind = 'crisis' | 'plague' | 'boom';

export type ProjectId = 'trade' | 'fortress' | 'academy' | 'reform' | 'levy';

/** Wählbare Siegziele; „endless“ ist die Sandbox ohne Ende. */
export type VictoryGoalType = 'endless' | 'domination' | 'continent' | 'prosperity' | 'survival' | 'timeLimit';

export interface VictoryGoal {
  type: VictoryGoalType;
  continent?: Continent; // nur für 'continent'
  years?: number; // für 'survival' und 'timeLimit'
}

export interface GameResult {
  won: boolean;
  goal: VictoryGoalType;
  day: number;
  resigned?: boolean; // der Spieler hat aufgegeben
}

export interface Settings {
  aiAggression: number; // 0.5 niedrig, 1 normal, 1.6 hoch
  victory: VictoryGoal;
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
  alliances: Alliance[];
  guarantees?: { by: number; of: number; since: number }[]; // Unabhängigkeitsgarantien (by steht of bei Angriffen bei)
  relations: Int8Array; // n*n, symmetrisch, −100 … 100
  warMatrix: Uint8Array; // n*n, 1 = Krieg (abgeleitet aus wars)
  accessMatrix: Uint8Array; // n*n, 1 = Durchmarschrecht (Bündnis oder Lehnsverhältnis), abgeleitet
  result: GameResult | null; // Ausgang für den Spieler, sobald ein Ziel erreicht oder das Land verloren ist
  holdDays?: number; // Tage in Folge, die das Siegziel Vorherrschaft/Kontinent schon erfüllt ist
  prosperityDays: number; // Tage in Folge mit dem höchsten Einkommen der Welt (Ziel Wohlstand)
  /** Chronik des Spielerlandes für den Endbildschirm (von der Oberfläche geführt, gespeichert mit dem Spielstand). */
  chronicle?: { day: number; key: string; ids: Record<string, number>; keys?: Record<string, string>; gold?: number; cls: string }[];
  worldEvent?: { kind: WorldEventKind; until: number; continent?: Continent }; // laufendes Weltereignis
  dilemma?: { kind: 'harvest' | 'refugees' | 'festival' | 'reform' | 'incident' | 'trade'; other: number; until: number }; // offene Entscheidung des Spielers
  nextDilemma?: number;
  relSeed?: number; // legt die Grundhaltungen der Länder zueinander fest
  tributeDemands?: { from: number; to: number; until: number }[]; // offene Forderungen an den Spieler
  replay?: string[]; // Kartenwiedergabe, siehe replay.ts
  history?: number[]; // Verlauf des Spielerlandes alle 30 Tage: [Tag, Zellen, Einkommen×100, Soldaten/1000] hintereinander
  player: number; // -1 = Zuschauer
  settings: Settings;
  events: GameEvent[]; // für die Oberfläche; wird nicht gespeichert
  ownerVersion: number; // erhöht sich bei jeder Grenzänderung (für den Renderer)
  warVersion: number;
}
