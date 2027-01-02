import type { KeepId } from './vitrine';
import type { CupId } from './cup';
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
  relief?: Uint8Array; // Gelände je Zelle: 0 Ebene, 1 Gebirge, 2 Wüste, 3 Dschungel, 4 Tundra
  cities?: [string, string, number, number][]; // [de, en, Zelle, Tsd. Einwohner]
  deposits?: [number, number][]; // [Rohstoff, Zelle]
}

export const SCN_WATER = 0xffff;
export const SCN_EMPTY_LAND = 0xfffe;

export interface Country {
  plan?: { target: number; cell: number; until: number; seen?: number; met?: boolean }; // KI: vorbereiteter Krieg, Truppen sammeln sich bei cell
  cover?: { by: number; until: number }; // schützt auf Bitte zuerst dieses Land (cover.ts)
  nextYield?: number; // frühester Spieltag für das nächste Angebot zur Unterwerfung (surrender.ts)
  nextPlea?: number; // frühester Spieltag für die nächste Bitte um Kriegshilfe (plea.ts)
  courting?: number; // zuletzt umworbenes Land (court.ts)
  shun?: { who: number; until: number }; // Kriegsziel, dessen Sammelplatz unerreichbar war
  nextAlert?: number; // Meldung an den Spieler, dass dieses Land seinen Aufmarsch bemerkt hat (ai-alert.ts)
  nextCourt?: number; // frühester Tag für das nächste Abwerben (court.ts)
  rival?: number; // KI: Erzrivale (rival.ts)
  id: number;
  tag: string;
  name: { de: string; en: string };
  color: [number, number, number];
  capital: number; // Zellindex
  capitalName: string | null;
  treasury: number; // Gold
  manpower: number; // verfügbare Soldaten
  guests?: number; // Männer aus dem Ausland, die über die eigene Obergrenze hinaus in der Reserve stehen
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
  rule?: VassalRule; // Vasall des Spielers: wie er geführt wird (vassal.ts)
  nextRule?: number;
  vassalSince?: number; // Spieltag, seit dem das Land Vasall ist (für die Eingliederung)
  threat: number; // Bedrohung 0…100: steigt durch Eroberung und Kriegserklärungen, sinkt mit der Zeit
  heldForeign?: number; // gehaltenes fremdes Kerngebiet inkl. untergegangener Länder (für Bedrohungsabbau bei Verlusten)
  foreignCells: number; // gehaltenes fremdes Kerngebiet beim letzten Bedrohungs-Durchlauf (−1 = noch nicht gemessen)
  nextImprove: number; // frühester Spieltag für den nächsten Befehl „Beziehungen verbessern“
  adUntil?: number; // Reisewerbung läuft bis zu diesem Tag (tourism.ts)
  crews?: number; // angeworbene Bautrupps, je eine Baustelle mehr (crew.ts)
  invested?: number; // so oft wurde die Wirtschaft ausgebaut (fehlt in alten Spielständen = 0)
  nextInvest?: number; // frühester Spieltag für den nächsten Ausbau
  techs?: string[]; // erforschte Technologien
  labs?: string[]; // Durchbrüche danach (lab.ts)
  research?: { id: string; left: number; total: number; prize?: true };
  resQueue?: string[]; // vom Spieler vorgemerkte Technologien
  prints?: string[]; // gekaufte Baupläne noch nicht erforschter Technologien (blueprint.ts)
  insights?: string[]; // Technologien mit Geistesblitz (insight.ts)
  resBudget?: number; // 0 normal, 1 erhöht, 2 maximal
  stab?: number; // Stabilität 0…100 (fehlt = 60)
  tax?: number; // -1 niedrig, 0 normal, 1 hoch
  draft?: number; // -1 Berufsheer, 0 Wehrpflicht, 1 Mobilmachung
  course?: CourseId; // Staatskurs
  nextCourse?: number;
  duty?: -1 | 1; // Zollpolitik: -1 Freihandel, 1 Schutzzölle (duty.ts)
  nextDuty?: number;
  badDebt?: number; // hat einen Kredit platzen lassen: bis zu diesem Tag leiht ihm kein Computerland mehr
  wonders?: string[]; // fertige Weltwunder
  wonder?: { id: string; done: number; paid: number; race?: number[]; pact?: number[]; pushed?: boolean }; // race, pact, pushed: Wettlauf (race.ts)
  air?: number; // Luftgeschwader
  airReady?: number; // ab diesem Tag wieder einsatzbereit
  missiles?: number;
  nukes?: number;
  nukedBy?: number; // hat dieses Land atomar angegriffen
  spy?: { op: SpyOp; target: number; done: number };
  blockade?: number; // 0…0.25: Einkommensverlust durch feindliche Flotten
  prey?: number; // Beute eigener Kaperflotten in Gold am Tag
  supply?: number[]; // Versorgungsgrad 0…1 bei Nahrung, Öl, Eisen (täglich festgehalten, gilt für den nächsten Kampftag)
  strikeDay?: number; // letzter Generalstreik
  nextPolicy?: number; // ab diesem Tag lassen sich Steuern und Wehrform wieder ändern
  msReady?: number; // ab diesem Tag ist wieder ein Raketenstart möglich
  occ?: OccId; // Besatzungspolitik (fehlt = normal), siehe occupation.ts
  nextOcc?: number;
  neutral?: number; // neutral seit diesem Tag (shield.ts)
  nextNeutral?: number;
  quarter?: { id: QuarterId; grow: number }; // Viertel im Bau und seine Tage (quarter.ts)
  quarters?: QuarterId[]; // fertige Viertel
  perks?: string[]; // dauerhafte Vorteile aus erreichten Reichszielen (ambition.ts)
  aid?: number; // Beitrag zum Klimafonds 0…2 (crisis.ts)
  nextUlt?: number; // frühester Tag für das nächste Ultimatum
  bluff?: number; // bis zu diesem Tag wirken Drohungen schwächer
  cp?: number; // Befehlspunkte 0…100
  spyNext?: number; // ab diesem Tag ist wieder ein Geheimdienstauftrag möglich
}

// ---------- Erweiterung: Forschung, Staat, Städte, Rohstoffe, Truppengattungen ----------

/** Truppengattung; fehlt sie an einer Armee, ist es Infanterie. */
export type UnitKind = 'inf' | 'tank' | 'art' | 'mtn' | 'fleet';
export type BuildingId = 'factory' | 'barracks' | 'fort' | 'university' | 'port' | 'airbase';
/** Rohstoffe: 0 Nahrung, 1 Öl, 2 Eisen, 3 Seltene Erden */
export type Res = 0 | 1 | 2 | 3;
export type CourseId = 'balance' | 'military' | 'trade' | 'science' | 'welfare' | 'expansion' | 'isolation';
export type SpyOp = 'steal' | 'sabotage' | 'unrest' | 'smear';
export type StrikeKind = 'air' | 'missile' | 'nuke';
export type GeneralTrait = 'attack' | 'defence' | 'march' | 'siege' | 'morale';
export type MotionKind = 'sanction' | 'aid' | 'freetrade' | 'science' | 'health' | 'disarm' | 'nonuke';

export type CityRole = 'bulwark' | 'depot' | 'market' | 'campus' | 'meeting';
export type PolarCard = 'storm' | 'gap' | 'camp' | 'depot' | 'sick' | 'radio';
export type PolarPick = 'station' | 'mine' | 'treaty';
export type PolarAct = 'big' | 'small' | 'no' | 'steady' | 'fast' | 0 | 1 | PolarPick;
/** Expedition zum Südpol: at und foeAt = Weg in Prozent, food = Vorräte, team = Kräfte, next = Tag der nächsten Etappe. */
export interface Polar { phase: 'offer' | 'way' | 'pole' | 'done'; foe: number; at: number; foeAt: number; food: number; team: number; pace: 'steady' | 'fast'; next: number; seen: PolarCard[]; card?: PolarCard; legs?: number; first?: boolean; pick?: PolarPick; bridge?: number[] /* Schneebrücke: gewählte Platten */ }
export type RingWant = 'grudge' | 'gold' | 'sure';
/** Gegenbündnis: due = aufgeflogen, bis dahin losschlagen; hit = Tag des Angriffs; cells = Größe des Ziels an diesem Tag. */
export interface Ring { foe: number; since: number; members: number[]; no?: number[]; talk?: { with: number; until: number; pay: number }; due?: number; hit?: number; cells?: number }
export type FrostPick = 'gear' | 'camp' | 'rush' | 'none';
export type QuarterId = 'bank' | 'campus' | 'old';
export type SiteKind = 'mine' | 'port' | 'heart' | 'near';
export type CityCharter = 'trade' | 'science' | 'fortress';
export interface City {
  de: string;
  en: string;
  was?: { de: string; en: string }; // ursprünglicher Name einer umbenannten Stadt (christen.ts)
  cell: number;
  pop: number; // Tsd. Einwohner
  from?: number; // Einwohner, bevor die Stadt zu wachsen begann (bloom.ts)
  mark?: number; // höchste gefeierte runde Einwohnerzahl
  b: Partial<Record<BuildingId, number>>; // Stufen 1…3
  job?: { b: BuildingId; done: number; night?: true }; // laufender Ausbau; night: Nachtschicht bezahlt
  role?: CityRole; // Aufgabe der Stadt, siehe role.ts
  roleAt?: number; // Tag der Vergabe
  near?: number[]; // fremde Länder um eine Messestadt
  expo?: number; // Tag, an dem hier eine Weltausstellung eröffnet wurde (expo.ts)
  grand?: { id: GrandId; done: number }; // Prachtbau und Tag der Fertigstellung (grand.ts)
  grow?: number; // vom Spieler gegründet: Tage gewachsen (found.ts)
  site?: SiteKind;
  charter?: CityCharter;
  plan?: number[]; // vom Spieler gezeichneter Stadtkern (town.ts)
}

export type GrandId = 'opera' | 'bourse' | 'planet' | 'fair' | 'gate';
/** Weltausstellung: Ausschreibung, Bau, Eröffnung. rivals: andere Bewerber; mine: Gebot des Spielers; guest: Der Spieler zeigt einen Pavillon. */
export interface Expo { phase: 'bid' | 'build' | 'open'; until: number; rivals: number[]; mine?: { tier: number; gold: number }; host?: number; city?: number; guest?: true }
/** Großauftrag: Besteller, Rohstoff, Menge, letzter Tag. */
export interface Bulk { c: number; r: Res; n: number; until: number }
export type StoreAct = 'build' | 'fill' | 'sell';
export interface Trade {
  a: number; // Verkäufer (bei einem Handelsabkommen gleichgestellt)
  b: number; // Käufer
  r: Res | -1; // -1: Handelsabkommen
  since: number;
  p?: number; // vereinbarter Preis am Tag, gilt ein Jahr (market.ts)
}

export interface General { name: string; trait: GeneralTrait; xp: number; extra?: GeneralTrait[]; picks?: number } // xp in Kampftagen; extra, picks: Laufbahn (career.ts)

export interface Mission { id: string; goal: number; from: number; arg?: number }

/** Patent: Technologie, Erfinderland, letzter Tag, bisher eingenommene Lizenzen, ihre Zahl und der höchste Ertrag. */
export interface Patent { id: string; by: number; until: number; got: number; n: number; top: number }
export interface Sister { mine: number; theirs: number; since: number } // Partnerstädte: Nummern beider Städte, Beginn

export interface CountryStats {
  cityCount?: number;
  cityIncome?: number; // davon Fabriken und Häfen
  tradeIncome?: number; // davon Handel (netto nur Einnahmen)
  tradeCost?: number; // Ausgaben für Rohstoffeinfuhr
  resCost?: number; // Ausgaben für das Forschungsbudget
  rel?: number[]; // was das Vorratslager heute zulegt (store.ts), nur Spieler
  sup?: number[]; // Rohstoffe: Angebot je Art (Förderung + Einfuhr − Ausfuhr)
  dem?: number[]; // Bedarf je Art
  kinds?: Partial<Record<UnitKind, number>>; // Armeen je Gattung
  cells: number;
  occupied: number; // davon erobert (nicht Kerngebiet)
  pop: number;
  area: number; // km²
  income: number; // Gold pro Tag
  upkeep: number; // Gold pro Tag (Armeen und Verwaltung)
  weary?: number; // davon Kriegsmüdigkeit, Gold pro Tag
  admin?: number; // davon Verwaltung großer Reiche, Gold pro Tag
  gross?: number; // Einkommen aus Land und Städten vor allen Zuschlägen und Abzügen (für lawshift.ts)
  pay?: number; // Unterhalt des Heeres vor allen Zuschlägen und Abzügen
  incOther?: number; // davon aus besetztem oder noch nicht eingegliedertem Gebiet
  asleep?: number; // Männer in der Kaserne, siehe rest.ts
  visit?: number; // Einnahmen durch Besucher (tourism.ts), im Einkommen enthalten
  road?: number; // Einnahmen der großen Handelsroute (road.ts), im Einkommen enthalten
  toll?: number; // Zoll aus Meerengen (strait.ts), im Einkommen enthalten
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
  ownStance?: boolean; // Spieler: Haltung hat die selbstständige Armee gewählt, nicht der Spieler
  led?: boolean; // Spieler: der laufende Marsch kam vom Oberkommando, nicht vom Spieler (standing)
  focus?: number; // Spieler: rückt selbstständig nur gegen dieses Land vor
  kind?: UnitKind;
  xp?: number; // Erfahrung 0…1
  gen?: General;
  stance?: Stance; // Haltung, siehe front.ts
  dig?: number; // 0…1 eingegraben
  sup?: number; // 0…1 Nachschub (fehlt = voll)
  thin?: 1; // eine feindliche Flotte liegt davor: Nur ein Teil des Nachschubs kommt durch
  cut?: number; // Tage ohne Verbindung zum eigenen Land
  op?: { id: OpId; until: number }; // laufende Operation
  ration?: true; // hält im Kessel mit halben Portionen durch (kessel.ts)
  rest?: number; // Kaserne (rest.ts): -1 ruht, sonst der Tag, an dem sie wieder bereit ist
  hon?: { n: number; d: Partial<Record<LoreId, number>>; at: number }; // Siege und wie sie errungen wurden (legend.ts)
  lore?: Lore; // Name und Tradition
  job?: FleetJob; // Auftrag einer Flotte, siehe navy.ts (fehlt = blockieren)
}

export type StandingId = 'near' | 'guard' | 'attack';
export type CampaignAct = 'tour' | 'gifts' | 'flag' | 'smear';
export type StraitId = 'suez' | 'malacca' | 'hormuz' | 'panama' | 'bosporus' | 'gibraltar' | 'bab' | 'sund';
export type FerryAct = 'fee' | 'wave' | 'block';
export type StraitMode = 'free' | 'toll' | 'high';
export type PrepId = 'scout' | 'stock' | 'ruse' | 'cause' | 'isolate' | 'hide';
export type MateDeal = 'gold' | 'promise';
export type MateAct = 'pay' | 'lie';
export type DeputyLean = 'even' | 'gold' | 'mind'; // was der Wirtschaftsminister zuerst baut
export type DeputyArea = 'eco' | 'science' | 'home' | 'army' | 'abroad';
export type SpaceAct = 'go' | 'rush' | 'no' | 'launch' | 'test' | 'steal' | 'joint' | 'mourn' | 'hush' | 'halt' | 'shut' | 'open';
export type FirmKind = 'food' | 'arms' | 'motor' | 'chips' | 'ship' | 'energy';
export type FirmAct = 'found' | 'home' | 'lab' | 'branch' | 'cash' | 'sell' | 'half' | 'no' | 'bail' | 'cut' | 'merge' | 'skip';
/** Heimische Firma (firm.ts): city ist ihr Sitz, edge ihr Vorsprung, out sind Länder mit Filialen, half der Miteigentümer. */
export type PlotKind = 'war' | 'ban' | 'stir';
export type FinalePath = 'war' | 'pact' | 'gold';
export interface Finale { open?: boolean; path?: FinalePath; since: number; until?: number; cells?: number; goal?: number; foes?: number[]; caps?: number[]; down?: number[]; strike?: number; wave?: number; hold?: number; push?: number; trust?: number; twist?: 1 | 2; act?: number; turn?: number; ban?: number }
export interface Firm { kind: FirmKind; name: string; city: number; level: number; edge: number; out: number[]; half?: number; since: number; seen: number }
export type LostAct = 'coal' | 'renew' | 'defy';
export type MediateTerms = 'status' | 'split' | 'hold';
export type MediateMove = 'press' | 'pay' | 'troops';
export type LoreId = 'guard' | 'storm' | 'lion' | 'scout' | 'breach' | 'chase';
export type FallenAct = 'raise' | 'oath' | 'mourn';
/** Tradition einer Armee: Stadt des Ruhms, Siege, Tag der Verleihung. Siehe legend.ts. */
export interface Lore { id: LoreId; city: number; n: number; since: number }
export type PostId = 'eco' | 'war' | 'dip';
export type MinisterId = 'banker' | 'planner' | 'merchant' | 'scholar' | 'farmer' | 'hawk' | 'mason' | 'drill' | 'admiral' | 'miser' | 'mediator' | 'shadow' | 'tribune' | 'trader' | 'victor';
export type AffairAct = 'back' | 'drop' | 'hush';
export interface Cabinet { in: Partial<Record<PostId, { id: MinisterId; name: string; since: number; trouble?: number }>>; n: number; next: number; last?: MinisterId; calm?: number; affair?: { post: PostId; kind: number; until: number } }
export type SpyTurn = 'safe' | 'stay' | 'deep';
export type CaughtAct = 'ransom' | 'deny' | 'free';
/** Bester Kopf im Geheimdienst des Spielers, siehe agent.ts. */
export interface Agent { name: string; xp: number; n: number; ask?: number; turn?: SpyTurn; safe?: number[]; code?: number; /* Tresor: gedrehte Zahlen und die richtige */ caught?: { by: number; until: number } }
/** Selbst befehligen (lead.ts): Zahl der Soldaten, Panzer, Geschütze in einem Abschnitt */
export type LeadLane = [number, number, number];
export type LeadGround = 'wood' | 'plain' | 'hill';
export interface Lead { seed: number; round: number; score: number; ground: LeadGround[]; mine: LeadLane; foe: LeadLane; spot: number; plan: LeadLane[]; seen: LeadLane[]; log: { mine: LeadLane[]; foe: LeadLane[]; res: (-1 | 0 | 1)[] }[]; done?: boolean }
export type ClashAct = 'reserve' | 'flank' | 'pull' | 'go';
export type ProxyAct = 'counter' | 'cut' | 'vow' | 'take' | 'arms' | 'proud';
export type FeudAct = 'calm' | 'arm' | 'claim';
export type LoomAct = 'buy' | 'call' | 'show' | 'none';
export type NextAct = 'take' | 'wing' | 'home' | 'no';
export type SpoilsDeal = 'half' | 'mine' | 'keep';
export type SpoilsAct = SpoilsDeal | 'ask' | 'off' | 'take' | 'waive';
export type GivebackAct = 'sell' | 'ally' | 'gift' | 'no';
export type RegainAct = 'vow' | 'grow' | 'peace' | 'strike' | 'buy' | 'later';
export type AmassAct = 'go' | 'wait' | 'off';
export type TideAct = 'peace' | 'push' | 'no';
export type NapAct = 'card' | 'gold' | 'raid' | 'no';
export type PhoenixPlan = 'sleeves' | 'friends' | 'home';
export type HandsAct = 'build' | 'gold' | 'men';
export type HandsWish = 'peace' | 'feast' | 'build';
export type LastAct = 'shield' | 'hills' | 'deal';
export type RefillMode = 'all' | 'half' | 'none';
export type DryAct = 'rest' | 'stretch' | 'home' | 'bond' | 'loan' | 'tax' | 'wait';
/** Zeitmaschine (clock.ts): Einträge im Notizbuch und Mitbringsel der Zeitreise */
export interface ClockNote { day: number; k: 'war' | 'peace' | 'vassal' | 'fall' | 'city' | 'world'; a: number; b: number; city?: number; id?: WorldEventKind; cont?: Continent; me?: boolean; ok?: boolean }
export type ClockGift = 'dino' | 'twin' | 'sock' | 'paper' | 'nap';
/** Ein eigener Drache (dragon.ts) */
export type DragonKind = 'fire' | 'water' | 'stone';
/** Drachenduell (joust.ts) */
export type JoustMove = 'spit' | 'ram' | 'loop';
export type JoustAct = 'yes' | 'no' | 'ok' | JoustMove;
export type DragonJob = 'raid' | 'guard' | 'show';
export type DragonAct = 'hatch' | 'museum' | 'ok' | 'snack' | DragonKind | DragonJob;
/** Räume im Palast (house.ts) */
export type RoomId = 'kitchen' | 'hall' | 'books' | 'music' | 'bed' | 'vault' | 'pool' | 'stars' | 'arms' | 'gym' | 'play' | 'green' | 'work' | 'maps' | 'mail' | 'zoo';
/** Besucher aus dem All (alien.ts) */
export type AlienGift = 'drive' | 'fluff' | 'shell';
export type AlienAct = 'hello' | 'army' | 'fix' | 'pal' | 'hide' | 'keep' | 'show' | 'give' | 'ok' | AlienGift;
/** Maklerin (broker.ts): Gebote, Tee und so tun, als ginge man */
export type BrokerAct = 'pick' | 'low' | 'mid' | 'pay' | 'tea' | 'walk' | 'no' | 'ok';
/** Baron Bluff (baron.ts), der Trickser der Feinde */
export type BaronAct = 'guess' | 'wait' | 'ok';
/** Der Weltrichter (judge.ts): Urteile und Zeugen, kinA und kinB sind mit einer Seite verwandt */
export type JudgeAct = 'hear' | 'a' | 'b' | 'split' | 'take' | 'ok';
export type JudgeVoice = 'prof' | 'child' | 'nun' | 'post' | 'cook' | 'sailor' | 'kinA' | 'kinB';
/** Emils Ideenkarten im Frieden (ideas.ts), vier je Farbe */
/** Wunderdinge des fliegenden Basars (bazaar.ts) */
export type BazaarId = 'boots' | 'spoon' | 'goose' | 'horn' | 'specs' | 'pillow' | 'kettle' | 'drum' | 'compass' | 'hammer';
/** Was aus einem geborgenen Stern wird (meteor.ts) */
export type MeteorUse = 'lab' | 'lamp' | 'sell' | 'back';
/** Rätsel des Papageis (pirate.ts): Worin sich der nächste Hafen von den anderen unterscheidet */
export type PirateHint = 'cold' | 'warm' | 'crowd' | 'quiet' | 'east' | 'west' | 'far' | 'near';
/** Was Grummel fehlen kann (grum.ts) */
export type GrumNeed = 'brush' | 'cake' | 'scarf' | 'song';
/** Die Tipprunde (oracle.ts): Fragen zum Weltgeschehen. a und b Länder, cell Hauptstadt, n Platz oder Zähler, tips von Mara, Emil und Otto, me eigener Tipp, got Ergebnis, off geplatzt. */
export type OracleKind = 'war' | 'city' | 'rich' | 'news' | 'climb';
export type OracleTip = 'a' | 'b' | 'peace' | 'yes' | 'no';
export interface OracleQ { kind: OracleKind; a?: number; b?: number; cell?: number; n?: number; ask: number; due: number; tips: [OracleTip, OracleTip, OracleTip]; me?: OracleTip; joker?: true; got?: OracleTip; off?: true }
/** Regeln der Weltmaschine (gears.ts) */
export type GearId = 'wind' | 'gold' | 'mud' | 'brain' | 'glass' | 'small' | 'dig' | 'spy' | 'dove' | 'blind' | 'drum';
export type IdeaSuit = 'gold' | 'heart' | 'brain' | 'star';
export type StarId = 'copy' | 'magnet' | 'alarm' | 'scare' | 'rainbow' | 'gnome' | 'jam' | 'twin';
export type IdeaId = 'market' | 'boots' | 'pig' | 'sale' | 'ice' | 'party' | 'cake' | 'open' | 'night' | 'contest' | 'crane' | 'tidy' | StarId;
/** Ottos Trickkarten im Krieg (tricks.ts) */
export type TrickId = 'soup' | 'bus' | 'fog' | 'balloon' | 'cake' | 'alarm' | 'band' | 'moles' | 'doves' | 'skates' | 'soap' | 'socks' | 'tramp';
/** Der Palastkurier (gazette.ts): eine Meldung mit bis zu zwei Ländern, x Forschung, Weltwunder, Stadt oder Nummer der bunten Meldung */
export type GazetteTone = 'fact' | 'side' | 'loud';
export type GazetteAct = 'pick' | 'back' | 'ok' | GazetteTone;
export interface GazetteTale { k: 'war' | 'peace' | 'pact' | 'fall' | 'bond' | 'free' | 'marvel' | 'pride' | 'tech' | 'built' | 'win' | 'fun'; a?: number; b?: number; city?: number; x?: string; day: number }
/** Jagd auf die Meisterdiebin (thief.ts): v ist je nach Hinweis ein Land, eine Stadt oder Millionen Einwohner */
export type ThiefAct = 'hunt' | 'no' | 'ask' | 'go' | 'jail' | 'hire' | 'pay' | 'bye';
export interface ThiefClue { k: 'north' | 'south' | 'east' | 'west' | 'warm' | 'cold' | 'sea' | 'near' | 'land' | 'many' | 'few' | 'letter'; v?: number }
/** In 80 Tagen um die Welt (voyage.ts) */
export type VoyageMode = 'plane' | 'train' | 'camel';
export type VoyageAct = 'pack' | 'grand' | 'no' | 'go' | 'home' | 'show' | 'sell';
export interface VoyageStop { city: number; mode: VoyageMode; kind: 'fest' | 'market' | 'brain' }
/** Fini, die Praktikantin (fini.ts) */
export type FiniTrait = 'brave' | 'wit' | 'heart';
export type FiniJob = FiniTrait | 'vice';
/** Weltspiele (worldgames.ts) */
export type WorldSport = 'tub' | 'pull' | 'cheese' | 'stairs' | 'boot' | 'cycle' | 'sack' | 'stilt' | 'chair' | 'waiter';
export type WorldgamesAct = 'bid' | 'lavish' | 'back' | 'skip' | 'steady' | 'coach' | 'soup' | 'play' | 'safe' | 'bold' | 'done';
/** Bestmarken und Wetten auf der Rangliste (ladder.ts) */
export type LadderAct = 'feast' | 'fund' | 'brains' | 'near' | 'far' | 'no' | 'pay' | 'silly' | 'dodge';
/** Forderungen des Lehnsherrn und Antworten darauf (liege.ts) */
export type LiegeId = 'cook' | 'parade' | 'stamp' | 'birthday' | 'aunt' | 'flag' | 'portrait' | 'medal' | 'poem' | 'dog' | 'clock' | 'beach';
export type LiegeAct = 'bow' | 'trick' | 'refuse' | 'friend' | 'own' | 'rise' | 'talk' | 'wait';
/** Antworten, wenn die Kriegsanleihe fällig ist (warbond.ts) */
export type WarbondAct = 'full' | 'half' | 'late' | 'none';
export type CabalAct = 'join' | 'gold' | 'warn' | 'pass';
/** Vorteile für eine volle Reihe Glückssterne (luck.ts) */
export type LuckId = 'purse' | 'men' | 'trust' | 'peers' | 'mind' | 'build' | 'sword' | 'wall';
/** Antworten auf einen Abrüstungsvertrag (yoke.ts) */
export type YokeAct = 'keep' | 'buy' | 'hide' | 'tear' | 'lull' | 'low' | 'dare' | 'pay' | 'stand';
/** Sticheleien des Widersachers (jab.ts) */
export type JabId = 'cow' | 'team' | 'map' | 'song' | 'fish' | 'balloon' | 'statue' | 'cake' | 'gnome' | 'parrot' | 'stamp' | 'sign' | 'pink' | 'duck' | 'pizza' | 'hole';
export type JabTone = 'joke' | 'firm' | 'cool';
export type FallAct = 'help' | 'free' | 'grab' | 'pass';
export type GiantAct = 'woo' | 'rumor' | 'awe' | 'wait' | 'stand' | 'yield';
export type GavelAct = 'bid' | 'jump' | 'pass';
/** Mitbieter einer Versteigerung: max ist die verborgene Schmerzgrenze. */
export interface GavelBid { c: number; max: number; stone?: true; out?: true }
export type CallAct = 'now' | 'flow' | 'hire' | 'stay';
export type PerilAct = 'relief' | 'watch' | 'clear' | 'none';
export type ColdAct = 'talk' | 'arms' | 'smear';
export type CrisisAct = 'mediate' | 'loyal' | 'out' | 'none';
export type ColdCase = 'plane' | 'missile' | 'shots' | 'defector' | 'games' | 'orbit' | 'wheat';
export type DrillKind = 'quiet' | 'show' | 'joint';
export type VassalRule = 'normal' | 'tax' | 'levy' | 'free' | 'bind';
/** Kleine Panne mitten im Gipfel und wie du reagierst: lachen, höflich bleiben, auftrumpfen. */
export type SlipId = 'coffee' | 'mic' | 'dark' | 'dog' | 'words' | 'phone' | 'wasp' | 'cake' | 'bird' | 'wind' | 'button' | 'band' | 'ducks' | 'vacuum' | 'hiccup' | 'foam';
export type FieldId = 'fog' | 'mud' | 'snow' | 'cows' | 'map' | 'song' | 'bridge' | 'sun' | 'hare' | 'mail' | 'balloon' | 'corn' | 'bees' | 'wind';
/** Bilder, die eine Silvesterrakete malt (year.ts) */
export type SkyId = 'heart' | 'cat' | 'star' | 'fish' | 'flower' | 'duck';
export type OmenId = 'crown' | 'bread' | 'sword' | 'star' | 'heart' | 'house' | 'dove' | 'clover';
export type TellId = 'sweat' | 'gas' | 'glass' | 'notes' | 'tea' | 'nod' | 'watch' | 'cat';
export type FindId = 'balloon' | 'chest' | 'sheep' | 'ufo' | 'bones' | 'kite' | 'bottle' | 'whale' | 'duck' | 'wreck' | 'gnome' | 'piano' | 'sock' | 'booth' | 'shroom' | 'key' | 'robot' | 'turtle' | 'islet' | 'crate';
export type HeckleId = 'tomato' | 'sign' | 'pigeon' | 'baby' | 'band' | 'liar' | 'kid' | 'rain' | 'phone' | 'snore' | 'goose' | 'ice' | 'mic' | 'bride' | 'hat' | 'kite' | 'bees' | 'desk';
export type SlipAct = 'laugh' | 'polite' | 'bold';
export type DoorId = 'rain' | 'hat' | 'car' | 'lift' | 'spin';
export type HelloId = 'dish' | 'dance' | 'hat' | 'goat' | 'choir' | 'gong' | 'guard' | 'tree' | 'robot' | 'statue' | 'camel' | 'carpet' | 'pillow' | 'snail'; // Empfang beim Staatsbesuch
export type TripId = 'lake' | 'cook' | 'bowl' | 'opera' | 'stars' | 'train' | 'karaoke' | 'wheel' | 'clay' | 'sled' | 'sauna' | 'cinema' | 'camp' | 'maze'; // Der gemeinsame Abend beim Gipfel
export type SummitTone = 'firm' | 'gift' | 'yield' | 'secret' | 'honour';
export type GuestId = 'baker' | 'inventor' | 'child' | 'veteran' | 'farmer' | 'teacher' | 'youth' | 'doctor' | 'rich' | 'bridge' | 'front' | 'mayor' | 'strike' | 'fisher' | 'ruins' | 'club' | 'stars' | 'hacker' | 'granny' | 'zoo' | 'clown' | 'postman' | 'tram' | 'lotto' | 'bees' | 'ghost' | 'snail' | 'twins' | 'clock' | 'rooster' | 'river' | 'nurse' | 'cook' | 'reporter' | 'sister' | 'helmets' | 'runaway' | 'courier' | 'radio' | 'turncoat' | 'driver' | 'lessons';
export type SpeechTone = 'fire' | 'truth' | 'hope' | 'unity';
/** Wunsch zur Sitzordnung: feud will nicht nebeneinander sitzen, pal unbedingt, host neben dem Spieler. */
export interface FeastWish { k: 'feud' | 'pal' | 'host'; a: number; b?: number }
/** Landefähre: Höhe der Felsen je Spalte, Landeplatz, Ort und Schwung, Treibstoff, geflogener Weg. */
export interface Lander { until: number; rock: number[]; pad: number; x: number; y: number; vx: number; vy: number; fuel: number; way: [number, number][] }
/** Spürratte: Minen, aufgedeckte Felder, ausgelöste Minen, Züge, Tipp genommen. */
export interface RatHunt { /** 0 Wiese, 1 Strand, 2 Bolzplatz */ site?: number; until: number; mines: number[]; open: number[]; hit: number[]; n: number; tip?: boolean }
/** Falsches Bild: Gemälde, gefälschte Felder, gefundene und vergeblich getippte, Irrtümer. */
export interface Fake { until: number; pic: number; cells: number[]; found: number[]; tried: number[]; miss: number }
/** Staatsorchester: Melodie, geschaffte Runden, Töne in dieser Runde, Patzer. */
export interface Band { /** 1: die Stadtmusikanten (Esel, Hund, Katze, Hahn) */ team?: number; until: number; tune: number[]; round: number; pos: number; miss: number }
/** Waldbrand: Art und Zustand je Feld, Windrichtung je Runde, gespielte Runden. */
export interface Blaze { until: number; kind: number[]; st: number[]; wind: number[]; round: number }
/** Verteilerkasten: grid Anschlüsse je Kabelstück als Bits, par Drehungen reichen, n sind verbraucht. */
export interface Outage { /** 1: Rohre statt Kabel */ kit?: number; until: number; grid: number[]; par: number; n: number }
export interface Feast { /** 0 Ballsaal, 1 Schlossgarten, 2 Schiff */ site?: number; until: number; guests: number[]; wishes: FeastWish[] }
/** Elfmeterschießen: mine und theirs sagen je Schuss, ob er drin war. */
export interface KickMatch { /** 1: Elefanten in der Savanne */ kit?: number; foe: number; until: number; seed: number; mine: boolean[]; theirs: boolean[] }
export type MoleClue = 'hat' | 'glass' | 'brolly';
export type MoleRole = 'car' | 'cook' | 'word' | 'garden' | 'files' | 'coat' | 'band' | 'pane' | 'mail' | 'comb';
export type MailWhy = 'war' | 'win' | 'peace' | 'ally' | 'wonder' | 'weak' | 'rich' | 'rise' | 'hit' | 'chat';
export type MailTone = 'friend' | 'even' | 'foe';
export type MailAnswer = 'warm' | 'cool' | 'cheeky';
export interface Letter { id: number; day: number; c: number; why: MailWhy; tone: MailTone; about?: number; ans?: MailAnswer; v?: number }
/** Post der Mächte (post.ts); foes bis rank halten fest, wie es am Vortag stand. */
export interface Mail { list: Letter[]; n: number; next: number; said: Partial<Record<MailWhy, number>>; foes: number[]; own: number[]; allies: number[]; works: number; rank: number }
export type SpeechWhy = 'first' | 'war' | 'defend' | 'unrest' | 'holiday';
export type SummitAsk = 'friend' | 'peace' | 'fund' | 'ally';
export type ChanceId = 'land' | 'weak' | 'brain' | 'arms' | 'vassal' | 'invite' | 'asylum' | 'flood' | 'sale' | 'games';
export type FleetJob = 'raid' | 'guard';
export type Stance = 'assault' | 'hold' | 'mobile';
export type OpId = 'blitz' | 'barrage' | 'laststand' | 'regroup' | 'airlift' | 'partisans' | 'feint' | 'ambush';

export type AfterId = 'parade' | 'memorial' | 'home' | 'lessons';
export interface Aftermath { foe: number; day: number; days: number; size: number; cells: number; won: number; lost: number; mine: number; theirs: number; aims: number; fate?: number; now?: number; deal?: boolean }

export type CoupAct = 'pay' | 'medal' | 'shuffle' | 'watch';
export type CoupNight = 'radio' | 'guard' | 'deal';
export type UpsetStep = 'fund' | 'radio' | 'guard' | 'hide';
export type UpsetAct = UpsetStep | 'start' | 'go' | 'drop' | 'rush' | 'pull' | 'dare' | 'friend' | 'lord' | 'free';
export type GoldenId = 'trade' | 'mind' | 'build' | 'pride';
export type NeedId = 'levy' | 'world' | 'gamble';
export type CourtAct = 'feast' | 'ban' | 'pay';
export type HeartsAct = 'start' | 'push' | 'drop' | 'calm' | 'pay' | 'defy' | 'join' | 'buy' | 'waive';
export type FameId = 'iron' | 'kind' | 'sly' | 'builder' | 'friend';
export type CaptureId = 'plunder' | 'mercy' | 'arms';
export type WarAimId = 'land' | 'capital' | 'army' | 'hold';
export interface WarAim {
  foe: number;
  state: 'run' | 'won' | 'over'; // läuft, erreicht (man darf nachsetzen), abgeschlossen
  since: number; // gewählt oder erreicht an diesem Tag
  credit: number; // Punkte für den Friedensvertrag
  id?: WarAimId;
  until?: number;
  need?: number;
  base?: number;
  done?: WarAimId[];
}

/** Warum ein Bot angreifen will (siehe `warMotive`). */
export type WarMotive = 'land' | 'rival' | 'busy' | 'hate' | 'weak' | 'gain';

export interface War {
  a: number; // Angreifer
  log?: { won: number; lost: number; mine: number; theirs: number; land: number }; // Schlachten und Verluste, nur Kriege des Spielers
  b: number; // Verteidiger
  start: number; // Spieltag
  hot?: number; // letzter Kampf oder Landgewinn (fehlt: noch keiner)
  takenA: number; // von a eroberte Zellen
  takenB: number;
  cellsA0: number; // Größe zu Kriegsbeginn
  cellsB0: number;
  capA0?: number; // Hauptstadt-Zelle zu Kriegsbeginn (fehlt in alten Spielständen)
  capB0?: number;
  deal?: { from: number; by: number; list: string[]; rump?: true }; // Friedensvertrag, den `from` dem Spieler anbietet (siehe treaty.ts)
  lastOffer: number; // Tag des letzten KI-Friedensangebots an den Spieler
  help?: number; // `a` führt diesen Krieg nur, um diesem Land beizustehen
  terms?: true; // hat dem Spieler nach abgelehnter Unterwerfung schon harte Bedingungen gestellt (ai.ts)
}

/** Verteidigungsbündnis zwischen zwei Ländern. */
export interface Alliance {
  a: number;
  b: number;
  since: number; // Spieltag
}

export type MottoId = 'work' | 'unity' | 'guard' | 'mind';
export interface YearMark { rank: number; cells: number; income: number; army: number; techs: number }
export type ForgeKind = 'inf' | 'art' | 'tank' | 'fleet';
export type ConvoyAct = 'direct' | 'detour' | 'escort' | 'decoy' | 'home' | 'lane0' | 'lane1' | 'lane2' | 'split';
export type BubbleAct = 'buy' | 'guard' | 'sell' | 'half' | 'wait';
export type SneakId = 'dog' | 'snore' | 'lamp' | 'cards' | 'truck' | 'creak';
export type SneakAct = 'soft' | 'lure' | 'dash';
/** Was der gefangene General in den Taschen hat; jedes Ding widerlegt eine Behauptung (captive.ts) */
export type FibId = 'map' | 'ship' | 'key' | 'whistle' | 'cake' | 'glass' | 'cards' | 'clock';
export type CaptiveAct = 'pay' | 'raid' | 'sneak' | 'hero' | 'sell' | 'quiz' | 'free' | 'swap' | 'wait' | 'ask';
/** Gefangener General: `land` hält ihn (eigener) oder ist seine Heimat (fremder); ask: Frist der offenen Karte. */
export interface Captive { gen: General; land: number; ask?: number; sneak?: { ids: SneakId[]; at: number; sum: number; last?: number } } // sneak: der Trupp ist unterwegs
export type WedgeAct = 'buy' | 'rumor' | 'blow';
export type PinchAct = 'yield' | 'route' | 'back' | 'wait';
export type SqueezeAim = 'repar' | 'allies' | 'disarm';
export type SqueezeAnswer = 'bear' | 'aid' | 'let' | 'buy' | 'warn';
/** Handelskrieg des Spielers, siehe tradewar.ts. p: Druck 0…100; grip, cost: Einbußen des Gegners und eigene; leak: Lieferant (-1: keiner mehr). */
export interface Squeeze { foe: number; aim: SqueezeAim; since: number; p: number; helpers: number[]; grip: number; cost: number; hit?: boolean; hurt?: boolean; leak?: number; ask?: { kind: 'hit' | 'leak'; until: number } }
export type ShowdownStake = 'border' | 'market' | 'sphere';
/** Machtprobe mit `foe`; `nerve` ist seine verborgene Entschlossenheit. */
export interface Showdown { foe: number; stake: ShowdownStake; third: number; round: number; nerve: number; since: number; until: number; scouted?: boolean; noDeal?: boolean; /** Blickduell: wie weit die Augen beim Tippen zu waren, -1 weggesehen */ stare?: number }
/** Kredit von a an b: `pay` Gold am Tag, noch `left` Tage. */
export interface Loan { a: number; b: number; sum: number; rate: number; pay: number; left: number; slow?: boolean /* schon einmal gestreckt */; seized?: boolean /* Zahlung eingestellt, der Geldgeber pfändet */ }
export interface Truce {
  a: number;
  b: number;
  until: number;
}

export type GameEvent =
  | { type: 'war'; a: number; b: number; rel?: number } // rel: Beziehung vor der Kriegserklärung
  | { type: 'peace'; a: number; b: number }
  | { type: 'follow'; foes: number[] }
  | { type: 'volunteers'; by: number; men: number; foe: number }
  | { type: 'corps'; men: number; foe: number }
  | { type: 'homeStay'; ally: number; foe: number; far: boolean } // ein Bündnis, dem der Spieler nicht folgt: zu fern oder aussichtslos
  | { type: 'peaceOffer'; from: number; to: number }
  | { type: 'peaceRejected'; from: number; to: number }
  | { type: 'capital'; country: number; by: number; /** wo sie lag: Beim Anzeigen ist sie schon verlegt */ cell?: number }
  | { type: 'eliminated'; country: number; by: number }
  | { type: 'armyDestroyed'; owner: number; armyId: number }
  | { type: 'battle'; winner: number; loser: number; cell: number; lost: number } // eine Armee flieht geschlagen
  | { type: 'recruitFailed'; country: number; reason: 'money' | 'manpower' | 'besieged' | 'mercs' | 'treaty' }
  | { type: 'noPath'; owner: number; gate?: StraitId; by?: number; long?: true } // gate: Diese gesperrte Meerenge versperrt den Weg; long: sie gehen außen herum
  | { type: 'regroup'; owner: number }
  | { type: 'stray'; how: 'start' | 'again' | 'feast' | 'ban' | 'pay' | 'stay' | 'gone'; by: number; city: number }
  | { type: 'coup'; how: 'start' | 'night' | 'calm' | 'won' | 'deal' | 'lost' | 'free' }
  | { type: 'upset'; how: 'start' | 'step' | 'ready' | 'out' | 'won' | 'lost' | 'drop' | 'pull' | 'off' | 'stale' | 'friend' | 'lord' | 'free'; foe: number; id?: UpsetStep }
  | { type: 'golden'; how: 'ask' | 'start' | 'won' | 'lost'; id?: GoldenId }
  | { type: 'joint'; how: 'start' | 'won' | 'late'; city: number; foe: number; by: number[] }
  | { type: 'ferry'; how: 'start' | FerryAct; id: StraitId; who: number; foe: number }
  | { type: 'mail'; how: 'new' | 'answer'; c: number; id: number; v?: number }
  | { type: 'hearts'; how: 'start' | 'protest' | 'vote' | 'calm' | 'pay' | 'defy' | 'join' | 'buy' | 'waive' | 'lost' | 'world'; foe: number; city: number; by?: number }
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
  | { type: 'league'; phase: 'found' | 'join' | 'leave' | 'end' | 'union'; by: number; country: number }
  | { type: 'neutral'; country: number; on: boolean }
  | { type: 'reparations'; from: number; to: number; gold: number; cells: number }
  | { type: 'revolt'; country: number; from: number }
  | { type: 'dilemma'; kind: string; other: number }
  | { type: 'envoy'; from: number; to: number; good: boolean }
  | { type: 'dilemmaDone'; kind: string; opt: number; other: number }
  | { type: 'unrest'; country: number; from: number; until: number }
  | { type: 'revoltQuelled'; country: number; from: number }
  | { type: 'incited'; by: number; target: number }
  | { type: 'promoted'; name: string; pick: GeneralTrait | 'honour'; by?: number }
  | { type: 'answer'; kind: WorldEventKind; id: string }
  | { type: 'aftermath'; how: AfterId; foe: number }
  | { type: 'warAim'; how: 'set' | 'won' | 'lost'; foe: number; id: WarAimId }
  | { type: 'year'; from: number; to: number }
  | { type: 'showdown'; how: 'start' | 'raised' | 'noDeal' | 'won' | 'lost' | 'deal' | 'war' | 'off'; foe: number; third: number; stake: ShowdownStake }
  | { type: 'loan'; how: 'claim' | 'new' | 'done' | 'default' | 'forgive' | 'void'; a: number; b: number; gold: number }
  | { type: 'subsidy'; by: number; to: number; gold: number }
  | { type: 'worldEvent'; kind: WorldEventKind; continent?: Continent; on: boolean }
  | { type: 'tributeDemand'; from: number; to: number }
  | { type: 'tribute'; from: number; to: number; gold: number; paid: boolean }
  | { type: 'project'; country: number; project: ProjectId; done: boolean }
  | { type: 'victory'; won: boolean; goal: VictoryGoalType }
  | { type: 'tech'; country: number; tech: string }
  | { type: 'cityBuilt'; country: number; city: number; b: BuildingId; level: number }
  | { type: 'feast'; how: 'start' | 'done'; n?: number }
  | { type: 'tvduel'; how: 'start' | 'done'; n?: number }
  | { type: 'lander'; how: 'start' | 'done'; n?: number }
  | { type: 'cogs'; how: 'start' | 'done'; tech: string; n?: number; kit?: number }
  | { type: 'album'; gold: number }
  | { type: 'penpal'; how: 'start'; kind: PenpalKind }
  | { type: 'penpal'; how: 'done'; n: number }
  | { type: 'heist'; how: 'start'; step: number }
  | { type: 'heist'; how: 'done'; n: number }
  | { type: 'pancake'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'praline'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'snowball'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'dud'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'seek'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'morse'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'bike'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'sheep'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'circus'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'loaf'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'barter'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'dark'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'pet'; how: 'start' | 'home' | 'stroke'; kind?: PetKind; called?: number; tale?: PetTale }
  | { type: 'prank'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'incog'; how: 'start' | 'done'; n?: number }
  | { type: 'movie'; how: 'start' | 'done'; n?: number }
  | { type: 'dive'; how: 'start' | 'done'; n?: number }
  | { type: 'capsule'; how: 'start' | 'sunk' | 'due' | 'done'; kept?: boolean }
  | { type: 'magic'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'cake'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'zodiac'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'shadow'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'tower'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'parcel'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'tug'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'angling'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'passes'; how: 'start' | 'done'; n?: number }
  | { type: 'atlas'; how: 'start' | 'done'; n?: number }
  | { type: 'marbles'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'suitcase'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'fireworks'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'soapbox'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'geese'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'canteen'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'rope'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'golf'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'roof'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'conga'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'maze'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'pong'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'mosaic'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'gridlock'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'paddock'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'orchard'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'anagram'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'junction'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'fair'; how: 'start' | 'done'; n?: number }
  | { type: 'cave'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'cargo'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'soda'; how: 'start' | 'done'; n?: number }
  | { type: 'gourd'; how: 'start' | 'done'; n?: number }
  | { type: 'egg'; how: 'start' | 'done'; n?: number }
  | { type: 'curl'; how: 'start' | 'done'; foe: number; n?: number }
  | { type: 'span'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'still'; how: 'start' | 'done'; foe: number; n?: number }
  | { type: 'floe'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'four'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'quiz'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'flee'; n: number }
  | { type: 'exact'; act: ExileAct; n: number } // Aktion der Exilregierung, zum wievielten Mal
  | { type: 'radio'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'raft'; how: 'start' | 'done'; n?: number }
  | { type: 'glyph'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'veil'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'coin'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'sweep'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'quest'; how: 'start' | 'done'; n?: number; gold?: number }
  | { type: 'lamp'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'sock'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'dog'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'boat'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'train'; how: 'start' | 'done'; c: number; n?: number }
  | { type: 'crane'; how: 'start' | 'done'; wonder: string; n?: number }
  | { type: 'balloon'; how: 'start' | 'done'; foe: number; n?: number; kit?: number }
  | { type: 'photo'; how: 'start' | 'done'; foe: number; n?: number }
  | { type: 'crest'; how: 'start' | 'done'; foe: number; n?: number }
  | { type: 'museum'; kit?: number; how: 'start' | 'done'; foe: number; city: number; n?: number }
  | { type: 'town'; how: 'start' | 'done'; city: number; n?: number }
  | { type: 'salvo'; how: 'start' | 'done'; by: number; city: number; n?: number }
  | { type: 'shred'; how: 'start' | 'done'; n?: number; kit?: number }
  | { type: 'coon'; how: 'start' | 'done'; n?: number; who?: number }
  | { type: 'lion'; how: 'start' | 'done'; n?: number; who?: number }
  | { type: 'rat'; how: 'start' | 'done'; n?: number; site?: number }
  | { type: 'fake'; how: 'start' | 'done'; n?: number }
  | { type: 'band'; how: 'start' | 'done'; n?: number; team?: number }
  | { type: 'blaze'; how: 'start' | 'done' | 'paid'; n?: number }
  | { type: 'outage'; how: 'start' | 'done' | 'paid'; n?: number; kit?: number }
  | { type: 'kick'; kit?: number; how: 'start' | 'won' | 'lost' | 'draw'; foe: number; a?: number; b?: number }
  | { type: 'cipher'; how: 'start' | 'cracked' | 'lost'; foe: number }
  | { type: 'mole'; how: 'start' | 'caught' | 'wrong' | 'skip'; by: number }
  | { type: 'demand'; f: FactionId; id: string; how: 'new' | 'kept' | 'broken' | 'refused' | 'advance'; gold: number; paid?: number }
  | { type: 'era'; what: 'title' | 'legacy' | 'even' | 'miss'; id: TitleId; country: number; place: number }
  | { type: 'exile'; what: 'start' | 'back' | 'end'; by: number }
  | { type: 'roleTaken'; city: number; role: CityRole; from: number; by: number; gold: number }
  | { type: 'cityTaken'; city: number; from: number; by: number }
  | { type: 'wonder'; country: number; wonder: string; done: boolean }
  | { type: 'race'; act: 'push' | 'sabotage' | 'deal'; rival: number; wonder: string; ok: boolean }
  | { type: 'racePush'; by: number; wonder: string }
  | { type: 'need'; how: 'start' | NeedId; foe: number }
  | { type: 'coal'; how: 'ban' | 'stir' | 'broken' | 'over' | 'free'; n: number }
  | { type: 'finale'; how: 'open' | 'start' | 'twist' | 'strike' | 'down' | 'won' | 'lost'; path?: FinalePath; c?: number; n?: number }
  | { type: 'plot'; what: 'start' | 'join' | 'left' | 'end'; country: number }
  | { type: 'clash'; how: 'start' | 'reserve' | 'flankWin' | 'flankLose' | 'pull' | 'leadWin' | 'leadEven' | 'leadLose'; foe: number; cell: number }
  | { type: 'cold'; how: ColdAct | Exclude<CrisisAct, 'none'> | 'case' | 'brink' | 'hot' | 'over' | 'thaw' | 'fall'; on: number; id?: ColdCase }
  | { type: 'doze'; foe: number }
  | { type: 'cabal'; how: 'start' | 'join' | 'gold' | 'warn' | 'leak' | 'off' | 'strike'; foe: number; n?: number }
  | { type: 'luck'; how: 'star'; n: number; need: number }
  | { type: 'luck'; how: 'pick'; id: LuckId }
  | { type: 'trust'; how: 'up' | 'down'; v: number }
  | { type: 'dragon'; how: 'egg' | 'hatch' | 'grown' | 'sold' | 'go' | 'hit' | 'miss' | 'show' | 'guard' | 'duel' | 'won' | 'lost'; c: number; n?: number; act?: DragonJob }
  | { type: 'house'; how: 'open' | 'plans' | 'room' | 'full' | 'dream'; id?: RoomId; mood?: number }
  | { type: 'alien'; how: 'crash' | 'seen' | 'home' | 'sold' | 'back'; c: number }
  | { type: 'broker'; how: 'open' | 'sold' | 'lost'; c: number; n: number }
  | { type: 'tinker'; how: 'open' | 'find' | 'boom' | 'tier' | 'all' | 'full'; id?: string }
  | { type: 'clock'; how: 'meet' | 'gear' | 'ready' | 'jump' | 'true' | 'other' }
  | { type: 'baron'; how: 'plan' | 'clue' | 'foil' | 'hit' | 'hat'; c: number }
  | { type: 'judge'; how: 'case' | 'right' | 'wrong' | 'split' | 'caught'; c: number; on: number }
  | { type: 'bazaar'; how: 'open' | 'mine' | 'gone' | 'loot' | 'lost' | 'bye' | 'bid' | 'sold' | 'swap' | 'walk' | 'sneak' | 'caught'; id: BazaarId; c?: number; gold?: number }
  | { type: 'storm'; how: 'warn' | 'bags' | 'mills' | 'hit' | 'veer' | 'aid' | 'friend' | 'need'; c?: number; city?: number; gold?: number }
  | { type: 'nextdoor'; how: 'start' | NextAct | 'safe' | 'thanks' | 'fight'; v: number; foe: number; n: number }
  | { type: 'amass'; how: 'start' | 'saw' | 'ready' | AmassAct; foe: number; n: number }
  | { type: 'spoils'; how: 'cut' | 'take' | 'waive'; ally: number; foe: number; n: number }
  | { type: 'giveback'; how: 'start' | GivebackAct; foe: number; n: number; gold: number }
  | { type: 'regain'; how: 'start' | 'chance' | 'won' | 'lost' | RegainAct; foe: number; n: number }
  | { type: 'tide'; how: 'start' | 'won' | TideAct; foe: number; n: number }
  | { type: 'nap'; how: 'start' | 'fail' | NapAct; foe: number; n: number }
  | { type: 'phoenix'; how: 'start' | 'go' | 'won' | 'late'; plan?: PhoenixPlan }
  | { type: 'hands'; how: 'open' | HandsAct | 'kept' | 'broke'; v: number; wish?: HandsWish }
  | { type: 'last'; how: 'start' | LastAct; c: number }
  | { type: 'ambush'; by: number; on: number; n: number }
  | { type: 'kessel'; how: 'in' | 'foe' | 'out' | 'caught' | 'hold' | 'air' | 'flag' | 'free' | 'soup' | 'soupNo' | 'song' | 'gap'; c: number; n: number }
  | { type: 'meteor'; how: 'fall' | 'meet' | 'won' | 'lost' | 'gone'; c?: number }
  | { type: 'pirate'; how: 'come' | 'raid' | 'share' | 'trap' | 'miss' | 'guard' | 'found' | 'won' | 'gone'; c?: number; gold?: number }
  | { type: 'grum'; how: 'wake' | 'sit' | 'right' | 'wrong' | 'pal' | 'win' | 'gone'; c?: number }
  | { type: 'oracle'; how: 'ask' | 'right' | 'wrong' | 'end' | 'cup' | 'hat'; n?: number; who?: 'mara' | 'emil' | 'otto' }
  | { type: 'gears'; how: 'ask' | 'theirs' | 'set' | 'on' | 'off'; id?: GearId; c?: number }
  | { type: 'idea'; how: 'start' | 'draw' | 'play' | 'pay' | 'gift' | 'mix'; id?: IdeaId; n?: number; run?: number; c?: number }
  | { type: 'trick'; how: 'start' | 'draw' | 'play'; id?: TrickId; n?: number; c?: number }
  | { type: 'gazette'; how: 'open' | 'oops' | 'rank'; n?: number }
  | { type: 'thief'; how: 'offer' | 'right' | 'wrong' | 'caught' | 'gone' | 'jail' | 'hire' | 'pay'; city?: number; gold?: number }
  | { type: 'voyage'; how: 'offer' | 'start' | 'stop' | 'home' | 'late' | 'done'; city?: number; n?: number; gold?: number }
  | { type: 'fini'; how: 'meet' | 'lesson' | 'quest' | 'job' | 'start' | 'won' | 'lost'; job?: FiniJob }
  | { type: 'worldgames'; how: 'bid' | 'train' | 'start' | 'end' | 'host' | 'steady' | 'coach' | 'soup' | 'medal' | 'scandal' | 'off' | 'done'; c?: number; n?: number; gold?: number; sport?: WorldSport }
  | { type: 'ladder'; how: 'top' | 'ask' | 'debt' | 'won' | 'off' | LadderAct; foe?: number; gold?: number; n?: number }
  | { type: 'liege'; how: 'start' | 'caught' | 'fine' | LiegeAct; lord: number; id?: LiegeId | 'free' | 'rise'; gold?: number }
  | { type: 'warbond'; how: 'start' | WarbondAct }
  | { type: 'yoke'; how: 'ask' | 'doubt' | 'found' | YokeAct; foe: number }
  | { type: 'jab'; how: 'start' | 'hit' | 'miss'; foe: number; id: JabId; tone?: JabTone }
  | { type: 'fall'; how: 'start' | 'help' | 'free' | 'grab'; foe: number; n: number }
  | { type: 'giant'; how: 'start' | 'round' | 'last' | 'left' | 'join' | 'caught' | 'awe' | 'broke' | 'yield' | 'off' | 'war' | 'won' | 'over'; foe?: number; n?: number }
  | { type: 'gavel'; how: 'start' | 'won' | 'lost' | 'none'; lot: string; by?: number; gold?: number; share?: number }
  | { type: 'dry'; how: 'start' | DryAct; n?: number }
  | { type: 'call'; how: 'start' | CallAct; n?: number; push?: boolean }
  | { type: 'peril'; how: 'start' | PerilAct; city: number; foe: number }
  | { type: 'squeeze'; how: 'start' | 'join' | 'hit' | 'leak' | 'cowed' | 'defied' | 'won' | 'stop' | 'fail' | 'off'; foe: number; by?: number }
  | { type: 'bubble'; how: 'start' | 'sign' | 'crash' | 'crashSafe' | Exclude<BubbleAct, 'wait'>; idea: string; gold?: number; paid?: number }
  | { type: 'road'; how: 'plan' | 'section' | 'goal' | 'broken' | 'again' | 'ask' | 'drop' | 'lost'; c: number }
  | { type: 'beach'; how: 'sail' | 'fooled' | 'leak' | 'hit' | 'held' | 'lost' | 'fail'; foe: number; cell: number }
  | { type: 'polar'; how: 'offer' | 'go' | 'card' | 'good' | 'bad' | 'lost' | 'pole' | 'second' | 'fail' | 'done'; foe: number }
  | { type: 'ring'; how: 'plan' | 'join' | 'out' | 'strike' | 'drop' | 'off' | 'won' | 'over' | 'left'; foe: number; by?: number }
  | { type: 'frost'; how: 'ask' | 'pick' | 'start' | 'won' | 'over'; id?: FrostPick; own?: number; foe?: number }
  | { type: 'quarter'; how: 'new' | 'grown' | 'done'; id: QuarterId }
  | { type: 'found'; how: 'new' | 'grown' | 'done' | 'charter' | 'seat'; city: number }
  | { type: 'wall'; how: 'start' | 'done' | 'drop' | 'broken'; foe: number; id?: WallWork }
  | { type: 'corridor'; host: number } // eingeschlossene Truppen des Spielers dürfen durchziehen (corridor.ts)
  | { type: 'base'; how: 'rent' | 'ready' | 'left' | 'out' | 'lost'; city: number; host: number }
  | { type: 'strait'; how: 'got' | 'lost' | 'taken' | 'shut' | 'open'; id: StraitId; by: number }
  | { type: 'mate'; how: 'ask' | 'join' | 'off' | 'none' | 'due' | 'paid' | 'lied'; c: number; foe: number }
  | { type: 'scheme'; how: 'start' | 'step' | 'out' | 'hit' | 'over' | 'drop' | 'off' | 'stale'; foe: number; id?: PrepId; by?: number }
  | { type: 'deputy'; area: DeputyArea; topic: string; act: string; what?: string; c?: number }
  | { type: 'space'; how: 'offer' | 'start' | 'pad' | 'first' | 'second' | 'burst' | 'wreck' | 'hushed' | 'leak' | 'foeFirst' | 'foeSecond' | 'foeFail'; stage: number; by?: number }
  | { type: 'firm'; how: 'open' | 'found' | 'ask' | 'home' | 'top' | 'branch' | 'bid' | 'sold' | 'half' | 'slump' | 'cut' | 'bust' | 'seized' | 'fled' | 'lost'; kind?: FirmKind; name?: string; by?: number; gold?: number }
  | { type: 'vote'; how: 'start' | 'strong' | 'narrow' | 'lost' | 'delay' | 'hold' | LostAct; v: number }
  | { type: 'talks'; how: 'done' | 'fail'; a: number; b: number }
  | { type: 'lore'; how: 'named' | 'cadre' | 'great' | 'lost' | 'kept' | 'broken' | FallenAct; id: LoreId; city: number }
  | { type: 'captive'; how: 'lost' | 'caught' | 'home' | 'left' | 'dead' | Exclude<CaptiveAct, 'wait' | 'ask' | 'sneak'>; name: string; c: number }
  | { type: 'forge'; how: 'start' | 'test' | 'serial'; kind: ForgeKind; name: number }
  | { type: 'rest'; how: 'alarm' | 'ready' | 'rouse' | 'warn'; n: number }
  | { type: 'convoy'; how: 'start' | 'spotted' | 'sail' | 'home' | 'lost' | 'fought' | 'trap' | 'calm' | 'caught' | 'missed'; by?: ConvoyAct; foe: number; gold?: number }
  | { type: 'wedge'; how: 'start' | 'rumor' | 'blow' | 'out' | 'fail'; by?: WedgeAct; foe: number; lead: number }
  | { type: 'pinch'; how: 'start' | 'over' | 'off' | 'yield' | 'route' | 'back'; by: number }
  | { type: 'proxy'; how: 'foe' | 'us' | 'pay' | 'kept' | 'broken' | ProxyAct; foe: number; by: number; gold?: number; us?: boolean }
  | { type: 'feud'; how: 'start' | 'calm' | 'arm' | 'claim' | 'war' | 'stood' | 'bond' | 'brag' | 'lure'; foe: number; by?: number }
  | { type: 'loom'; act: LoomAct; on: number }
  | { type: 'drill'; how: 'start' | 'done' | 'stop'; id: DrillKind }
  | { type: 'guest'; how: 'start' | 'said' | 'done' | 'left'; id: GuestId; name: string }
  | { type: 'speech'; how: 'start' | 'great' | 'good' | 'flat' | 'skip'; why: SpeechWhy; foe: number }
  | { type: 'summit'; how: 'start' | 'leave' | 'fail' | SummitAsk; on: number }
  | { type: 'chance'; how: 'open' | 'a' | 'b'; id: ChanceId; on: number }
  | { type: 'agent'; how: 'ask' | 'caught' | 'ransom' | 'deny' | 'freed' | 'failed'; name: string; by: number }
  | { type: 'cabinet'; how: 'in' | 'fired' | 'retired' | 'veteran' | 'affair' | AffairAct | 'leak'; post: PostId; name: string }
  | { type: 'cup'; how: 'won' | 'lost'; foe: number }
  | { type: 'keep'; id: KeepId; n: number; mark: boolean; gold: number }
  | { type: 'fame'; id: FameId; lvl: number }
  | { type: 'capture'; how: CaptureId; city: number }
  | { type: 'opening'; wonder: string; id: string }
  | { type: 'wonderLost'; country: number; wonder: string; by: number }
  | { type: 'mine'; r: Res }
  | { type: 'market'; r: Res; up: boolean }
  | { type: 'grand'; country: number; from: number; city: number; id: GrandId } // from -1: fertig gebaut, sonst erobert
  | { type: 'bloom'; city: number; n: number } // eigene Stadt erreicht n Tsd. Einwohner (bloom.ts)
  | { type: 'print'; from: number; to: number; tech: string; gold: number } // Bauplan verkauft (blueprint.ts)
  | { type: 'patent'; how: 'mine' | 'paid' | 'end' | 'free'; tech: string; by: number; gold: number } // Patente (patent.ts), nur mit Beteiligung des Spielers
  | { type: 'sister'; how: 'on' | 'off' | 'lost'; mine: number; theirs: number } // Partnerstädte (sister.ts), Nummern der Städte
  | { type: 'scholar'; how: 'on' | 'off' | 'lost'; by: number; n: number } // n: gesparte Forschungstage
  | { type: 'duty'; country: number; how: 'up' | 'down' }
  | { type: 'expo'; how: 'call' | 'won' | 'lost' | 'host' | 'open' | 'close' | 'off'; c: number; city?: number } // Weltausstellung (expo.ts)
  | { type: 'bulk'; how: 'ask' | 'sent' | 'gift' | 'gone'; c: number; r: Res; n: number; gold: number } // Großaufträge (bulk.ts)
  | { type: 'store'; how: StoreAct | 'low' | 'empty'; r: Res; n: number }
  | { type: 'pactSwap'; by: number; out: number }
  | { type: 'trade'; a: number; b: number; r: number; on: boolean }
  | { type: 'tradeRejected'; from: number; to: number }
  | { type: 'strike'; kind: StrikeKind; by: number; on: number; cell: number; lost: number; shot: boolean }
  | { type: 'spy'; by: number; target: number; op: SpyOp; ok: boolean; tech?: string }
  | { type: 'strikeHome'; country: number; gold: number }
  | { type: 'motion'; kind: MotionKind; target: number }
  | { type: 'resolution'; kind: MotionKind; target: number; passed: boolean; yes: number }
  | { type: 'mission'; id: string; reward: string }
  | { type: 'insight'; tech: string }
  | { type: 'op'; by: number; op: OpId; target: number; n: number; quiet?: true }
  | { type: 'contain'; by: number; of: number; against: number } // eine Großmacht schützt einen Nachbarn des Spielers vor ihm
  | { type: 'woo'; from: number; to: number; foe: number; phase: 'ask' | 'more' | 'gone' } // eine Großmacht wirbt um den Spieler, legt nach oder zieht ab
  | { type: 'leagueAsk'; from: number; to: number } // ein Staatenbund lädt den Spieler ein
  | { type: 'yieldAsk'; from: number; to: number } // ein geschlagener Gegner bietet dem Spieler die Unterwerfung an
  | { type: 'pleaAsk'; from: number; to: number; foe: number } // ein Verbündeter bittet den Spieler um Kriegshilfe
  | { type: 'alert'; by: number; to: number } // ein Land hat den Aufmarsch des Spielers bemerkt
  | { type: 'court'; by: number; to: number; ally: number; left: boolean } // ein Rivale umwirbt einen Verbündeten des Spielers
  | { type: 'rival'; from: number; to: number; on: boolean } // ein Bot erklärt den Spieler zum Erzrivalen oder legt die Rivalität bei
  | { type: 'massing'; from: number; to: number; on: boolean; why?: WarMotive } // Bot sammelt Truppen an der Grenze oder bläst es ab
  | { type: 'pocket'; owner: number; cell: number; men: number; by: number } // by -1: eingeschlossen, sonst ergeben
  | { type: 'treaty'; by: number; on: number; list: string[] }
  | { type: 'nation'; id: string; crown: boolean }
  | { type: 'saga'; how: 'chapter' | 'scene' | 'pick' | 'task' | 'won' | 'lost' | 'soon' | 'clue' | 'hint' | 'end' | 'mail'; id: string; opt?: number }
  | { type: 'ambition'; id: string; phase: 'offer' | 'start' | 'won' | 'lost' }
  | { type: 'crisis'; kind: CrisisKind; phase: 'start' | 'won' | 'lost'; arg: number }
  | { type: 'treatyEnd'; kind: string; by: number; on: number }
  | { type: 'freed'; country: number; by: number; from: number }
  | { type: 'ultimatum'; from: number; to: number; what: string; phase: 'sent' | 'yes' | 'no' | 'bluff' }
  | { type: 'course'; country: number; course: CourseId };

export type FactionId = 'army' | 'trade' | 'people' | 'science';
/** Was auf dem Wahlplakat hinter dem Kopf zu sehen ist, und wovon der Spruch handelt (election.ts) */
export type PlacardTheme = 'bread' | 'tree' | 'gear' | 'book' | 'boat' | 'dog';
export interface Factions { mood: Record<FactionId, number>; next: number; last?: string; past?: string[]; demand?: { f: FactionId; id: string; goal: number; until: number; yes?: boolean; paid?: number; /** Plauderei davor: 1 richtig erkannt, 0 danebengegriffen */ chat?: number } }
/** Tagesform eines Besuchs und was ihm dann guttut (faction.ts) */
export type ChatForm = 'hum' | 'party' | 'rush' | 'bags' | 'cold' | 'tired';
export type ChatAct = 'joke' | 'quick' | 'tea';
export type TitleId = 'power' | 'growth' | 'lore' | 'fame' | 'works';
export interface Era { n: number; from: number; base: number[]; focus?: TitleId; titles?: Partial<Record<TitleId, number>>; legacy?: TitleId[] }
export type ExileAct = 'appeal' | 'cells' | 'arms' | 'sabotage';
export interface Exile { from: number; base: number; support: number; arms: number; next: number; did?: Partial<Record<ExileAct, number>> }
export type LeagueFocus = 'trade' | 'defence' | 'science';
/** Staatenbund (league.ts); members[0] führt ihn. */
export interface League { members: number[]; since: Record<number, number>; focus: LeagueFocus; coh: number; nextInvite?: number; nextFocus?: number; nextUnion?: number; nextFund?: Record<number, number> }
export type OccId = 'normal' | 'harsh' | 'settle' | 'autonomy';
export type CrisisKind = 'climate' | 'uprising' | 'hegemon';
export type WorldEventKind = 'crisis' | 'plague' | 'boom' | 'oilshock' | 'drought' | 'breakthrough' | 'pirates';

export type ProjectId = 'trade' | 'fortress' | 'academy' | 'reform' | 'levy';

/** Wählbare Siegziele; „endless“ ist die Sandbox ohne Ende. */
export type NationBranch = 'might' | 'wealth' | 'voice';
export type VictoryGoalType = 'endless' | 'domination' | 'continent' | 'prosperity' | 'survival' | 'timeLimit' | 'space' | 'wonders' | 'challenge' | 'campaign';

export interface VictoryGoal {
  type: VictoryGoalType;
  continent?: Continent; // nur für 'continent'
  years?: number; // für 'survival' und 'timeLimit'
  id?: string; // für 'challenge', siehe challenge.ts; bei 'campaign' das Land (saga.ts)
}

export interface GameResult {
  won: boolean;
  goal: VictoryGoalType;
  day: number;
  resigned?: boolean; // der Spieler hat aufgegeben
}

export interface Settings {
  aiAggression: number; // 0.5 niedrig, 1 normal, 1.6 hoch
  aiSkill?: number; // Können der Bots: 0 Einsteiger, 1 normal (fehlt = 1), 2 Meister
  asks?: 0 | 1 | 2; // wie oft der Spieler gefragt wird: selten, normal (fehlt = 1), oft (pace.ts)
  victory: VictoryGoal;
  mode?: StartMode;
}

/** Startszenario: heutige Welt, gleiche Chancen, Pulverfass (viele Rivalitäten), Zeitalter der Technik (Forschungsvorsprung) */
export type StartMode = 'modern' | 'equal' | 'powder' | 'future' | 'cold';

/** `path`: Länder ab dem eigenen bis zum Ziel; `built`: fertige Abschnitte; `share`: Länder mit größerem Anteil; `calm`: bis dahin fordert ein Land nichts. */
export interface Road { path: number[]; built: number; since: number; doing?: number; was?: number; share: number[]; calm: Record<number, number>; asked?: number; ask?: { c: number; until: number }; shut?: { c: number; until: number } }
export type WallWork = 'bunker' | 'mines' | 'guns';
export interface Wall { foe: number; cells: number[]; full: number; works: WallWork[]; doing?: { id: WallWork; until: number }; hurt: number }
export type Suspect = 'mara' | 'emil' | 'otto';
export type SagaTone = 'might' | 'voice' | 'shade';
export type SagaEnd = 'peace' | 'seat' | 'iron' | 'law' | 'master' | 'ash' | 'truth' | 'drawer' | 'bird' | 'cat' | 'song' | 'goat' | 'tick' | 'call' | 'zero';
/** Kampagne: `at` ist die laufende oder nächste Szene oder Aufgabe, `open` heißt, sie wartet auf eine Wahl; `clear`: entlastete Verdächtige; `land`: Felder zu Kriegsbeginn; `seven`: was aus Nummer Sieben wurde; `tail`: wen der Spieler beschatten ließ; `bird`: der Papagei des Vorgängers ist noch im Büro; `tape`: das Band aus dem Flugschreiber wird gereinigt; `code`: das Versteck aus dem Notizbuch ist gefunden; `bug`: der Zirkel wird über seine eigene Wanze gefoppt; `chess`: die Schachpartie mit dem Marschall läuft; `mask`: Maske für den Ball; `lie`: was der Doppelagent dem Zirkel weismacht; `mercy`: Milde vor Gericht; `pal`: mit wem er seinen freien Abend verbrachte, `bond`: wem er dabei half; `seat`: Hauptstadt des Gegenspielers zu Beginn des letzten Kriegs. */
export interface Saga {
  ch: number; at: string; due?: number; open?: true; foe: number; marshal: string; mole: Suspect; clear: Suspect[]; /** Szene, die jemanden entlastet hat */ why?: Partial<Record<Suspect, string>>; tone: Record<SagaTone, number>;
  /** richtig gelöste Rätsel, fürs Album */
  wise?: string[];
  log: { id: string; opt: number; day: number }[]; task?: { id: string; from?: number; until: number; goal: number; base: number; held?: number; down?: number; soon?: true };
  trusted?: Suspect; leak?: true; blamed?: Suspect; found?: true; turned?: boolean; land?: number;
  fate?: 'peace' | 'tried' | 'talked' | 'serves' | 'fled' | 'sold'; seven?: 'safe' | 'spy' | 'used'; tail?: Suspect; pal?: Suspect; bond?: Suspect; seat?: number; voss?: 'joined' | 'named' | 'seized'; bird?: true; tape?: true; folk?: true; /** Szene, die nach einem späten Zwischenspiel folgt */ after?: string; /** ab einem Kapitel neu erzählt: Kennung der Partie, aus der der Stand stammt */ root?: string; code?: true; bug?: true; chess?: true; mask?: 'lion' | 'owl' | 'fox'; lie?: 'place' | 'date' | 'weak'; mercy?: true; end?: SagaEnd; mail?: { id: string; day: number }[]; mailNext?: number; known?: string[]; // known: Zwischenspiele aus früheren Partien, die neuen kommen zuerst. Post nach dem Ende: angekommen, Tag der nächsten
}
/** Erfinderwerkstatt: fertige Forschung, gesetzte Räder, Fehlgriffe und was an dieser Achse schon nicht passte (cogs.ts) */
export interface CogJob { /** 1: Laternendrache */ kit?: number; until: number; tech: string; seed: number; step: number; miss: number; bad: number[] }
/** Briefe von der Front: wovon ein Brief handelt, der offene Brief, Antworten bisher, zuletzt Geschehenes (penpal.ts) */
export type PenpalKind = 'first' | 'calm' | 'lost' | 'won' | 'cold' | 'long' | 'home';
export interface PenpalJob { name: string; since: number; open?: PenpalKind; until: number; next: number; gave: { kind: PenpalKind; pick: number }[]; mood?: 'lost' | 'won'; hot?: number; quick?: boolean; again?: boolean }
/** Die gestohlene Krone: Kapitel, Tag des nächsten (0: wartet auf den Spieler), Durchsuchtes, Spuren (heist.ts) */
export interface HeistJob { until: number; seed: number; step: number; next: number; tried: number[]; clue: boolean[]; quick?: boolean }
/** Pfannkuchen-Frühstück: Runde, Wendungen, Stapel von oben nach unten (pancake.ts) */
export interface PancakeJob { /** 1: Matratzen für die Prinzessin */ kit?: number; until: number; seed: number; round: number; n: number; l: number[] }
/** Das letzte Praliné: Gast, Runde, gewonnene Runden, übrige Pralinen (praline.ts) */
export interface PralineJob { /** 1: Geisterstunde */ kit?: number; until: number; foe: number; seed: number; round: number; won: number; left: number }
/** Schneeballschlacht: Gast, Wurf, Treffer (snowball.ts) */
export interface SnowballJob { /** 1: Wasserbomben am Strand */ kit?: number; until: number; foe: number; seed: number; round: number; hits: number }
/** Blindgänger: Zünder, richtige Schnitte (dud.ts) */
export interface DudJob { /** 1: Dracheneier */ kit?: number; until: number; seed: number; round: number; ok: number }
/** Wo ist Oma?: Kind, gefundene Leute, gestellte Fragen (seek.ts) */
export interface SeekJob { /** 1: Tierheim */ kit?: number; until: number; seed: number; round: number; ok: number; asked: number[] }
/** Blinkzeichen: Wort, Buchstabe, Irrtümer (morse.ts) */
export interface MorseJob { /** 1: der Wal im Hafen */ kit?: number; until: number; seed: number; round: number; pos: number; miss: number; oops: number }
/** Das große Radrennen: Nachbar, Tempo je Abschnitt (bike.ts) */
export interface BikeJob { /** 1: Straußenrennen */ kit?: number; until: number; foe: number; seed: number; paces: number[] }
/** Schafe auf der Landebahn: Wiese, Beller darauf, geschaffte Wiesen und Umwege (sheep.ts) */
export interface SheepJob { /** 1: Pinguine auf der Eisbahn */ kit?: number; until: number; seed: number; round: number; barks: number[]; home: number; extra: number }
/** Der Tierturm: welcher Turm, Tiere darin von unten nach oben, Stürze (circus.ts) */
export interface CircusJob { /** 1: Monster in der Küche */ kit?: number; until: number; seed: number; round: number; order: number[]; falls: number }
/** Brot für alle: welches Dorf, Weg des Lieferwagens, wie oft umgekehrt (loaf.ts) */
export interface LoafJob { /** 1: der Schulhof wird bunt */ kit?: number; until: number; seed: number; round: number; path: number[]; backs: number }
/** Das Palasttier: Art, Name (Nummer), Zuneigung, offenes Erlebnis und was schon war (pet.ts) */
export type PetKind = 'cat' | 'dog' | 'goose' | 'penguin' | 'hedgehog';
export type PetTale = 'nap' | 'sausage' | 'paws' | 'anthem' | 'vase' | 'car' | 'lost' | 'photo' | 'sneeze' | 'mud' | 'spy' | 'smoke' | 'dig';
export interface PetLife { kind?: PetKind; called?: number; love: number; next: number; since?: number; until?: number; tale?: PetTale; seen?: PetTale[]; count?: number; last?: 'hero' | 'day'; stroke?: number }
/** Der Tauschmarkt: welcher Markt, besuchte Stände, Fehlversuche (barter.ts) */
export interface BarterJob { /** 1: im Zauberturm */ kit?: number; until: number; seed: number; round: number; way: number[]; fails: number }
/** Licht aus!: welches Dorf, Klopfer bisher, wie oft das Flugzeug schneller war (dark.ts) */
export interface DarkJob { /** 1: Froschkonzert */ kit?: number; until: number; seed: number; round: number; taps: number[]; fails: number }
/** Wer ist da?: ein Anruf, says/truth je Frage eine Landesnummer (Hauptstadt von, Nachbar, Kontinent von), checked: im Lexikon nachgeschlagen (prank.ts) */
export interface PrankCall { c: number; real: boolean; says: [number, number, number]; truth: [number, number, number]; asked: number[]; checked?: number }
export interface PrankJob { /** 1: Maskenball */ kit?: number; until: number; calls: PrankCall[]; round: number; good: number; book?: boolean }
/** Inkognito: Verkleidung (-1 noch keine), Begegnung, Herzen, Verdacht; done nur im Film nach dem Ende (incog.ts) */
export interface IncogJob { until: number; seed: number; look: number; at: number; hearts: number; sus: number; done?: number }
/** Film ab!: Art jeder gedrehten Szene, 0 lustig, 1 spannend, 2 fürs Herz; done nur im Film nach dem Ende (movie.ts) */
export interface MovieJob { until: number; seed: number; cuts: number[]; done?: number }
/** Schatztauchen: Tiefe, ob der Fund hier schon entschieden ist, Netz; done und lost nur im Film nach dem Ende (dive.ts) */
export interface DiveJob { until: number; seed: number; deep: number; seen: boolean; bag: number[]; lost?: number[]; done?: number }
/** Die Zeitkapsel: Versprechen, Ding, Dauer (Nummern) und die Zahlen vom Tag des Vergrabens (capsule.ts) */
export interface CapsuleThen { day: number; area: number; income: number; stab: number; friends: number }
export interface Capsule { next: number; count: number; until?: number; vow?: number; thing?: number; years?: number; then?: CapsuleThen }
/** Zaubershow: Trick und Treffer; done nur im Film nach dem Ende (magic.ts) */
export interface MagicJob { /** 1: Zaubershow im Riff */ kit?: number; until: number; seed: number; round: number; hits: number; done?: number }
/** Tortenkrimi: Fall, Punkte, schon falsch beschuldigter Platz; done nur im Film nach dem Ende (cake.ts) */
export interface CakeJob { /** 1: Kritzelkrimi im Museum */ kit?: number; until: number; seed: number; round: number; pts: number; tried?: number; done?: number }
/** Sternwarte: Bild, Punkte, verbundene Sterne, Fehler im Bild; done nur im Film nach dem Ende (zodiac.ts) */
export interface ZodiacJob { /** 1: Bienentanz */ kit?: number; until: number; seed: number; round: number; pts: number; pos: number; slips: number; done?: number }
/** Schattentheater: Rätsel und Treffer; done nur im Film nach dem Ende (shadow.ts) */
export interface ShadowJob { /** 1: Krokodil beim Röntgen */ kit?: number; until: number; seed: number; round: number; hits: number; done?: number }
/** Fluglotse: Anflug, gerufene Maschinen und Landungen; done nur im Film nach dem Ende (tower.ts) */
export interface TowerJob { /** 1: ein Klohäuschen für alle */ kit?: number; until: number; seed: number; round: number; order: number[]; hits: number; done?: number }
/** Hilfe aus der Luft: Punkte je Abwurf; done nur im Film nach dem Ende (parcel.ts) */
export interface ParcelJob { /** 1: Forschungsinsel statt Bergdorf */ kit?: number; until: number; seed: number; got: number[]; done?: number }
/** Tauziehen: Gäste und Güte jedes Zugs; done nur im Film nach dem Ende (tug.ts) */
export interface TugJob { /** 1: Spaghetti-Ziehen */ kit?: number; until: number; foe: number; seed: number; hits: number[]; done?: number }
/** Wettangeln: Güte jedes Wurfs; done nur im Film nach dem Ende (angling.ts) */
export interface AnglingJob { /** 1: Eisangeln an der Polarstation */ kit?: number; until: number; seed: number; got: number[]; done?: number }
/** Passkontrolle: richtige Entscheidungen; done nur im Film nach dem Ende (passes.ts) */
export interface PassesJob { until: number; seed: number; got: boolean[]; done?: number }
/** Die neue Landkarte: Farbe je Land, fixes so oft übermalt; done nur im Film nach dem Ende (atlas.ts) */
export interface AtlasJob { until: number; seed: number; round: number; ink: number[]; fixes: number; done?: number }
/** Murmelbahn: getroffene Bretter; done nur im Film nach dem Ende (marbles.ts) */
export interface MarblesJob { /** 1: Hamster in Röhren */ kit?: number; until: number; seed: number; got: boolean[]; done?: number }
/** Kofferpacken: Feld je Teil, outs so oft wieder herausgenommen; done nur im Film nach dem Ende (suitcase.ts) */
export interface SuitcaseJob { /** 1: Katzen im Korb */ kit?: number; until: number; seed: number; round: number; spots: number[]; outs: number; done?: number }
/** Kettenfeuerwerk: lit Anfänge in dieser Runde, got leuchtende Laternen je Runde; done nur im Film nach dem Ende (fireworks.ts) */
export interface FireworksJob { /** 1: ansteckendes Lachen */ kit?: number; until: number; seed: number; lit: number[]; got: number[]; done?: number }
/** Seifenkistenrennen: nächste Reihe, Spur, Sterne und Ballen bisher; done nur im Film nach dem Ende (soapbox.ts) */
export interface SoapboxJob { /** 1: Schlittenfahrt */ kit?: number; until: number; seed: number; row: number; lane: number; got: number; hits: number; slow?: boolean; done?: number }
/** Gänsealarm im Palastgarten; done nur im Film nach dem Ende (geese.ts) */
export interface GeeseJob { /** 1: Möwen auf dem Fischmarkt */ kit?: number; until: number; seed: number; done?: number }
/** Radio Heimat; done nur im Film nach dem Ende (radio.ts) */
export interface RadioJob { /** 1: Kuchen am Fallschirm */ kit?: number; until: number; seed: number; nth: number; done?: number }
/** Die Feldküche; done nur im Film nach dem Ende (canteen.ts) */
export interface CanteenJob { /** 1: Mitternachtsimbiss für Gespenster */ kit?: number; until: number; seed: number; done?: number }
/** Der Drahtseilakt; done nur im Film nach dem Ende (rope.ts) */
export interface RopeJob { /** 1: zwischen zwei Schiffsmasten */ kit?: number; until: number; seed: number; done?: number }
/** Minigolf; done nur im Film nach dem Ende (golf.ts) */
export interface GolfJob { /** 1: Mondbahn im Planetarium */ kit?: number; until: number; seed: number; done?: number }
/** Jagd über die Dächer; done nur im Film nach dem Ende (roof.ts) */
export interface RoofJob { /** 1: Ziegenjagd am Hafen */ kit?: number; until: number; seed: number; done?: number }
/** Verwehte Buchstaben ordnen; done nur im Film nach dem Ende (anagram.ts) */
export interface AnagramJob { /** 1: Buchstabensuppe */ kit?: number; until: number; seed: number; done?: number }
/** Obst in Gruppen abräumen; done nur im Film nach dem Ende (orchard.ts) */
export interface OrchardJob { /** 1: Luftballons */ kit?: number; until: number; seed: number; done?: number }
/** Käsekästchen um eine Weide; done nur im Film nach dem Ende (paddock.ts) */
export interface PaddockJob { /** 1: Strand */ kit?: number; until: number; seed: number; done?: number }
/** Schiebespiel im Stau; done nur im Film nach dem Ende (gridlock.ts) */
export interface GridlockJob { /** 1: Hafen */ kit?: number; until: number; seed: number; done?: number }
/** Zahlenbild im Palastkeller; done nur im Film nach dem Ende (mosaic.ts) */
export interface MosaicJob { /** 1: Leuchtbild am Hochhaus */ kit?: number; until: number; seed: number; done?: number }
/** Tischtennis gegen den Staatsgast; done nur im Film nach dem Ende (pong.ts) */
export interface PongJob { /** 1: Oma Hilde im Seniorenheim */ kit?: number; until: number; seed: number; done?: number }
/** Heckenlabyrinth nach dem Gipfel; done nur im Film nach dem Ende (maze.ts) */
export interface MazeJob { /** 1: Schulklasse im Maisfeld */ kit?: number; until: number; seed: number; done?: number }
/** Polonaise auf dem Staatsball; done nur im Film nach dem Ende (conga.ts) */
export interface CongaJob { /** 1: Entenküken im Stadtpark */ kit?: number; until: number; seed: number; done?: number }
/** Stellwerk: Gegner, Runde, Fehlfahrten, Weichen, Ziel je Zug (junction.ts) */
export interface JunctionJob { /** 1: Rohrpost mit Liebesbriefen */ kit?: number; until: number; foe: number; seed: number; round: number; miss: number; sw: number[]; to: number[] }
/** Jahrmarkt: Punkte je Bude (fair.ts) */
export interface FairJob { until: number; got: number[]; seed?: number }
/** Kristallhöhle: Runde, geöffnete Gänge, gesicherte Steine je Höhle (cave.ts) */
export interface CaveJob { /** 1: Naschen in der Nacht */ kit?: number; until: number; seed: number; round: number; deep: number; got: number[] }
/** Frachtflug: Gegner, Runde, Gewichte vom Heck zur Nase, Tausche (cargo.ts) */
export interface CargoJob { /** 1: der Zoo zieht mit dem Schiff um */ kit?: number; until: number; foe: number; seed: number; round: number; l: number[]; n: number }
/** Limonadenstand: Umgießen von Glas zu Glas (soda.ts) */
export interface SodaJob { until: number; seed: number; log: [number, number][]; again?: boolean }
/** Kürbisfest: gewogene Paare (gourd.ts) */
export interface GourdJob { until: number; seed: number; weighed: [number, number][] }
/** Ostereier suchen: geöffnete Verstecke (egg.ts) */
export interface EggJob { until: number; seed: number; tried: number[] }
/** Eisstockschießen: Ziele aller Würfe je Runde (curl.ts) */
export interface CurlJob { until: number; foe: number; seed: number; rounds: number[][] }
/** Brückenbau: Fluss, gelegte Teile, Missgeschicke (span.ts) */
export interface SpanJob { /** 1: Dackelbrücke */ kit?: number; until: number; foe: number; seed: number; round: number; laid: number[]; oops: number }
/** Stille Nacht: Gegner im Krieg und verschenkte Dinge (still.ts) */
export interface StillJob { until: number; foe: number; seed: number; picks: number[] }
/** Durchs Packeis: Feld, Gerettete als Bits, Fahrten (floe.ts) */
export interface FloeJob { /** 1: Weltraumtaxi */ kit?: number; until: number; foe: number; seed: number; at: number; got: number; moves: number }
/** Spieleabend: Gast und Zugfolge, Spalten 0 bis 6, der Spieler fängt an (four.ts) */
export interface FourJob { /** 1: Eisdiele */ kit?: number; until: number; foe: number; seed: number; moves: number[]; deep?: number }
/** Eine Frage der Schulklasse: Es geht um Land c, picks sind die drei Antworten, ok die Stelle der richtigen (quiz.ts) */
/** Berühmte Orte, die die Klasse an die Tafel malt */
export type SightId = 'tower' | 'pyramid' | 'bell' | 'arena' | 'wall' | 'torch' | 'mill' | 'roo' | 'taj' | 'peak' | 'arms' | 'llama' | 'onion' | 'spires';
export interface QuizAsk { kind: 'flag' | 'shape' | 'city' | 'near' | 'size' | 'rich' | 'north' | 'sight'; sight?: SightId; c: number; picks: number[]; ok: number }
export interface QuizJob { /** 1: Fernsehquiz */ kit?: number; until: number; asks: QuizAsk[]; picks: number[] }
/** Flucht bei Nacht: Etappe, Feld, Züge in der Etappe und insgesamt, wie oft erwischt (flee.ts) */
export interface FleeJob { until: number; seed: number; stage: number; at: number; step: number; moves: number; caught: number }
/** Der Zoo zieht um: Besetzung, Ufer von Räuber, Pflanzenfresser, Futter und Boot, Fahrten, Missgeschicke (raft.ts) */
export interface RaftJob { until: number; cast: number; side: number[]; trips: number; oops: number }
/** Die alte Inschrift: Antworten der Reihe nach (glyph.ts) */
export interface GlyphJob { /** 1: Besuch aus dem All */ kit?: number; until: number; seed: number; picks: number[] }
/** Tarnnetze: gewählte Netze der Reihe nach (veil.ts) */
export interface VeilJob { /** 1: Chamäleons */ kit?: number; until: number; seed: number; foe: number; picks: number[] }
/** Falschgeld: Beutel, richtig erkannte, Wägungen dieses Beutels (coin.ts) */
export interface CoinJob { /** 1: leere Eier im Hühnerstall */ kit?: number; until: number; seed: number; round: number; right: number; log: { l: number[]; r: number[]; tilt: -1 | 0 | 1 }[] }
/** Konfetti-Alarm: Häuser, geputzte Felder der Reihe nach (letztes: Kehrmaschine), Versuche dieser Runde, Neustarts (sweep.ts) */
export interface SweepJob { /** 1: Seifenschaum statt Konfetti */ kit?: number; until: number; seed: number; round: number; house: number[]; done: number[]; tries: number; resets: number }
/** Alte Schatzkarte: gesuchte Länder mit Antworten, Zettel, Hinweise, Fehler und falsche Antworten dieses Zettels (quest.ts) */
export interface QuestJob { until: number; stops: { c: number; opts: number[] }[]; at: number; hint: number; faults: number; bad: number[] }
/** Leuchtturm: Meer dieser Runde, Zeile der Lampe, wenigste Drehungen, bisherige und überzählige (lamp.ts) */
export interface LampJob { /** 1: Scheinwerfer auf der Theaterbühne */ kit?: number; until: number; seed: number; round: number; sea: number[]; row: number; best: number; turns: number; over: number }
/** Sockensalat: Muster hinter den Türen, gefundene Paare, offene Tür (sock.ts) */
export interface SockJob { /** 1: Handschuhe für die Eishockeymannschaft */ kit?: number; until: number; lay: number[]; won: number[]; open: number; tries: number }
/** Spürhund Bello: Feld der Kinder und abgesuchte Felder (dog.ts) */
export interface DogJob { /** 1: Schneesturm in den Bergen */ kit?: number; until: number; at: number; seen: number[] }
/** Hochwasser: Plätze von Startpunkt und Häusern, Minuten je Dach, Uhr, Boot, geholte und verpasste Häuser (boat.ts) */
export interface BoatJob { /** 1: Eiswagen in der Hitzewelle */ kit?: number; until: number; start: number; at: number[]; left: number[]; clock: number; pos: number; got: number[]; gone: number[] }
/** Jungfernfahrt: Wagen je Gleis von links nach rechts, Züge bisher und nötige Züge (train.ts) */
export interface TrainJob { until: number; c: number; yard: number[][]; n: number; par: number }
/** Schlussstein am Weltwunder: Steine mit Lage und Breite, danebengegangene (crane.ts) */
export interface CraneJob { until: number; id: string; rows: [number, number][]; miss: number }
/** Ballonrennen: Windstärke je Höhe und Spalte, Lage beider Ballons, Runden (balloon.ts) */
export interface BalloonRace { /** 1: Schildkrötenrennen */ kit?: number; foe: number; until: number; wind: number[][]; par: number; me: [number, number]; them: [number, number]; n: number }
/** Friedensfoto auf der Grenzbrücke: Zeitpunkte der gemachten Bilder in Zehntelsekunden (photo.ts) */
export interface PhotoJob { site?: number; foe: number; until: number; seed: number; at: number[] }
/** Entwurf der Bündnisflagge: Muster, Zeichen, Wahlspruch, soweit gewählt (crest.ts) */
export interface CrestJob { foe: number; until: number; seed: number; pick: number[] }
/** Kunstschätze in einer eroberten Hauptstadt; until erst, wenn gefragt wurde (museum.ts) */
export interface MuseumJob { /** 1: Arche für den Zoo */ kit?: number; city: number; foe: number; from: number; until?: number; seed: number }
/** Stadtplanung nach der Gründung: Felder mit Bauten, 8 Teich, -1 frei (town.ts) */
export interface TownJob { city: number; until: number; seed: number; cells: number[] }
/** Raketenabwehr: Rakete von `by` auf cell, shots: gewählte Viertel (salvo.ts) */
export interface SalvoJob { by: number; city: number; cell: number; until: number; seed: number; shots: number[] }
/** Zerschnittener Bauplan: Streifen je Platz, Tausche bisher und mindestens (shred.ts) */
export interface ShredJob { /** 1: Kinderbild vom Malwettbewerb */ kit?: number; until: number; plan: number; order: number[]; n: number; par: number }
/** Wer war am Schreibtisch: angetippte Plätze je Nacht (coon.ts) */
export interface CoonJob { /** 0 Waschbär, 1 Elster, 2 Äffchen */ who?: number; until: number; seed: number; picks: number[] }
/** Löwe Leo im Stadtpark: Feld, Bäume, Gitter, Gitterzahl des Musterspielers (lion.ts) */
export interface LionHunt { /** 0 Löwe, 1 Pinguin, 2 Elefantin */ who?: number; until: number; at: number; trees: number[]; bars: number[]; par: number; tip?: boolean }
/** TV-Duell: Nummern der Sticheleien, laufende Runde, was saß (tvduel.ts) */
export interface TvDuel { seed: number; jabs: number[]; at: number; good: boolean[] }
/** Gründe für ein verändertes Einkommen, siehe shift.ts. */
export type ShiftBonus = 'gears' | 'grum' | 'answer' | 'faction' | 'role' | 'cabinet' | 'golden' | 'mandate' | 'firm' | 'idea';
export type ShiftFx = 'law' | 'tech' | 'calm' | 'crash' | 'bonus' | 'stop' | ShiftBonus;
export type ShiftAdd = 'trade' | 'visit' | 'route' | 'credit' | 'other';
export type ShiftKey = 'land' | 'world' | 'city' | ShiftFx | ShiftAdd;
export interface IncomeSnap { day: number; income: number; land: number; world: number; city: number; fx: Record<ShiftFx, number>; add: Record<ShiftAdd, number> }
export interface GameState {
  version: number;
  scenarioId: string;
  allyAsk?: { by: number; foe: number; at: number }; // letztes Bündnisangebot an den Spieler: von wem, gegen wen, wann
  game?: string; // Kennung der Partie, vergibt die Speicherschicht (das Spiel selbst liest sie nie)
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
  leagues?: League[];
  guarantees?: { by: number; of: number; since: number; fee?: number; until?: number }[]; // fee: bezahlter Schutz (shield.ts); Unabhängigkeitsgarantien (by steht of bei Angriffen bei)
  relations: Int8Array; // n*n, symmetrisch, −100 … 100
  warMatrix: Uint8Array; // n*n, 1 = Krieg (abgeleitet aus wars)
  accessMatrix: Uint8Array; // n*n, 1 = Durchmarschrecht (Bündnis oder Lehnsverhältnis), abgeleitet
  result: GameResult | null; // Ausgang für den Spieler, sobald ein Ziel erreicht oder das Land verloren ist
  holdDays?: number; // Tage in Folge, die das Siegziel Vorherrschaft/Kontinent schon erfüllt ist
  prosperityDays: number; // Tage in Folge mit dem höchsten Einkommen der Welt (Ziel Wohlstand)
  /** Chronik des Spielerlandes für den Endbildschirm (von der Oberfläche geführt, gespeichert mit dem Spielstand). */
  chronicle?: { day: number; key: string; ids: Record<string, number>; keys?: Record<string, string>; gold?: number; cls: string }[];
  vote?: { on: number; foe: { name: string; f: FactionId }; plus: Partial<Record<FactionId, number>>; all: number; used: string[]; promise?: { f: FactionId; id: string; goal: number }; smear?: 'hit' | 'back'; shut?: boolean; lost?: { v: number; until: number }; tv?: TvDuel; aired?: boolean; /** eigenes Wahlplakat: Treffer 0 bis 2, -1 ohne */ placard?: number }; // Wahlkampf (election.ts)
  voteNext?: number;
  /** Wettlauf ins All (space.ts): at und foeAt zählen geschaffte Etappen, won merkt sich Platz 1 oder 2, gain senkt das Risiko. */
  space?: { at: number; phase: 'offer' | 'plan' | 'build' | 'pad' | 'wreck' | 'rest' | 'done'; from?: number; until: number; rush?: boolean; foe: number; foeAt: number; foeNext: number; won: number[]; fails: number; gain: number; tests: number; stolen?: 'yes' | 'caught'; joint?: number; shut?: boolean; count?: number[] }; // count: Handgriffe im Countdown, 0 daneben bis 2 genau getroffen
  spaceOff?: boolean;
  // Meerengen (strait.ts): Besitzer, ausgesperrte Länder, Handelsstrom, Einbußen je Land und die Regeln des Spielers
  straits?: { own: Partial<Record<StraitId, number>>; shut: Partial<Record<StraitId, number[]>>; flow: Partial<Record<StraitId, number>>; loss?: Record<number, number>; rule?: Partial<Record<StraitId, { mode: StraitMode; at?: number; bar?: number[] }>>; stop?: Partial<Record<StraitId, Record<number, number>>>; pass?: Partial<Record<StraitId, { by: number; until: number }>> }; // stop: vom Spieler bis zu diesem Tag abgewiesen; pass: gekaufte Durchfahrt (ferry.ts)
  ferry?: { id: StraitId; who: number; foe: number; until: number }; // Bitte um Durchfahrt an den Spieler
  ferryNext?: number;
  joint?: { city: number; foe: number; by: number[]; until: number }; // gemeinsames Ziel mit Verbündeten im Krieg
  jointNext?: number;
  golden?: { since?: number; ask?: number; mute?: number; cur?: GoldenId; until?: number; next?: number; done?: GoldenId[] }; // Goldenes Zeitalter (golden.ts)
  road?: Road; // große Handelsroute des Spielers (road.ts)
  // Große Landung (beach.ts): Strände, gewählter und Scheinstrand; ids und until ab der Abfahrt, hit nach der Landung
  beach?: { foe: number; spots: { cell: number; days: number }[]; at: number; feint: number; ids?: number[]; until?: number; fooled?: boolean; hit?: number; steer?: number[] }; // steer: je Minenreihe 1 frei durchgekommen, 0 getroffen
  polar?: Polar; // Expedition zum Südpol (polar.ts)
  polarNext?: number;
  ring?: Ring; // Gegenbündnis (ring.ts)
  ringNext?: number;
  frost?: { north: boolean; start: number; own: number; foe: number; pick?: FrostPick }; // Winterkrieg (frost.ts)
  frostLast?: number;
  founded?: number; // Zahl der gegründeten Städte (found.ts)
  foundNext?: number;
  seatNext?: number; // vorher kein weiterer Umzug der Hauptstadt
  walls?: Wall[]; // Grenzbefestigungen des Spielers (wall.ts)
  stray?: { by: number; city: number; since: number; v: number; ask?: number; again?: boolean; ban?: boolean }; // ein Nachbar wirbt um eine Region des Spielers (courted.ts)
  strayNext?: number;
  hearts?: { foe: number; city: number; since: number; v: number; push?: number; rest?: number; act?: 'calm' | 'pay' | 'defy'; ask?: 'protest' | 'vote'; until?: number }; // Werben um eine Region (hearts.ts); city −1: Grenzland
  mail?: Mail;
  heartsNext?: number; // frühester Tag fürs nächste Werben
  heartsWorld?: number; // frühester Tag, an dem anderswo eine Region überläuft
  feud?: { foe: number; since: number; until: number; why: WarMotive; act?: FeudAct | 'none'; jab?: { n: number; hits: number; until: number; card?: JabId; ok?: JabTone; bad?: JabTone[] } }; // Widersacher des Spielers (feud.ts)
  proxy?: { foe: number; by: number; side: 'foe' | 'us'; since: number; left: number; next?: number; vow?: number; act?: ProxyAct | 'none' }; // fremdes Gold im Krieg des Spielers (proxy.ts)
  proxyNext?: number;
  proxyArms?: number; // bis zu diesem Tag helfen fremde Waffen
  feudNext?: number;
  /** Eingeweiht (cabal.ts): Länder ids schlagen am Tag until gegen foe los; ask wartet auf den Spieler. */
  cabal?: { foe: number; ids: number[]; until: number; ask?: true; join?: true; warned?: true };
  cabalNext?: number;
  /** Drache (dragon.ts): egg wird bebrütet, n Mahlzeiten bisher, food je Sorte, want worauf er Appetit hat, love 0…10, kind und pow erst ausgewachsen, rest ruht bis, job laufender Auftrag, hits getroffene Soldaten. */
  dragon?: { next: number; card?: 'egg' | 'feed' | 'grown'; until?: number; egg?: boolean; sold?: boolean; n?: number; food?: [number, number, number]; last?: number; want?: number; liked?: boolean; love?: number; kind?: DragonKind; pow?: number; rest?: number; snack?: number; job?: { act: DragonJob; from: number; until: number; cell: number; army?: number; foe?: number }; jobs?: number; hits?: number; duel?: number; fights?: number; wins?: number; joust?: { foe: number; kind: DragonKind; round: number; until: number; hp?: [number, number]; his?: JoustMove; tell?: JoustMove; last?: { mine: JoustMove; his: JoustMove; res: -1 | 0 | 1 }; end?: 'won' | 'lost'; gold?: number } };
  /** Palast (house.ts): rooms zwölf Plätze, oben links zuerst; plans zur Wahl, moves Umzüge, dream Traumhaus erreicht. */
  house?: { n: number; next: number; open?: boolean; rooms: (RoomId | null)[]; plans: RoomId[]; moves: number; last?: number; dream?: boolean };
  /** Besucher aus dem All (alien.ts): night Nächte bisher, fix Teile, love Freundschaft, hush Heimlichkeit 0…100, had gesehene Nächte, open alle wissen Bescheid, who wer ihn haben will, pal kommt in Not zurück. */
  alien?: { next: number; cell?: number; card?: 'crash' | 'night' | 'seen' | 'bye' | 'back'; until?: number; night?: number; fix?: number; love?: number; hush?: number; scene?: number; had?: number[]; did?: AlienAct; who?: number; seen?: number; open?: boolean; late?: boolean; end?: 'home' | 'sold'; gift?: AlienGift; pal?: boolean; hit?: number };
  /** Maklerin (broker.ts): list Verkäufer, pick mit wem verhandelt wird, first erster und ask jetziger Preis, mood Geduld, face letzte Miene, cells gekaufte Felder. */
  broker?: { n: number; next: number; bought?: number; card?: 'list' | 'deal' | 'done'; until?: number; list?: number[]; pick?: number; first?: number; ask?: number; mood?: number; face?: 'near' | 'mid' | 'far' | 'soft' | 'calm' | 'hard' | 'cold' | 'back'; tea?: boolean; walk?: boolean; won?: boolean; cells?: number };
  /** Tüfteltisch (tinker.ts): ideas Versuche, got Erfindungen, tried schon versuchte Paare, last letzter Versuch. */
  tinker?: { from: number; open?: boolean; ideas: number; next: number; got: string[]; tried: string[]; last?: { a: string; b: string; id?: string } };
  /** Zeitmaschine (clock.ts): gears Zahnräder, last Tag des letzten, log was zuletzt geschah, memo was nach einem Sprung noch kommt (ok eingetroffen oder nicht), from Tag vor dem Sprung. */
  clock?: { next: number; gears: number; built?: boolean; last?: number; jumps?: number; card?: 'meet' | 'back'; until?: number; from?: number; gift?: ClockGift; log?: ClockNote[]; memo?: ClockNote[] };
  /** Baron Bluff (baron.ts): wins durchschaute Streiche, id was er plant, cand die vier Verdächtigungen, bits Reihenfolge der Hinweise und known wie viele bekannt sind, look Tag des nächsten Hinweises, slow bis wann ein Streich bremst, at Kriegsbeginn. */
  baron?: { n: number; next: number; wins: number; at?: number; slow?: number; card?: 'plan' | 'end' | 'hat'; until?: number; id?: number; bits?: number[]; known?: number; cand?: number[]; foe?: number; look?: number; pick?: number; out?: 'fast' | 'right' | 'hit' };
  /** Weltrichter (judge.ts): wise kluge Urteile, a und b die Streitenden, truth wer recht hat, heard gehörte Zeugen, bribe wer einen Umschlag schickt, verdict 0, 1 oder 2 für halbe-halbe. */
  judge?: { n: number; next: number; wise: number; card?: 'case' | 'end'; until?: number; topic?: number; a?: number; b?: number; truth?: 0 | 1; voices?: JudgeVoice[]; heard?: number[]; bribe?: 0 | 1; paid?: boolean; verdict?: 0 | 1 | 2; out?: 'right' | 'wrong' | 'split'; caught?: boolean };
  /** Fliegender Basar (bazaar.ts): lot liegt gerade aus (top Anfangspreis, who Mitbewerber mit verborgener Schmerzgrenze max als Anteil davon, off abgelenkt bis), arts verkaufte Stücke mit Standort und letztem Besitzer. */
  bazaar?: { n: number; next: number; last?: BazaarId; lot?: { id: BazaarId; from: number; top: number; who: { c: number; max: number; off?: number }[] }; arts?: { id: BazaarId; cell: number; c: number }[]; sneak?: { id: BazaarId; until: number } /* Nachtschicht: jemand holt ein Stück heimlich */; rest?: number; bid?: { c: number; id: BazaarId; gold: number; swap?: BazaarId; more?: true; until: number }; bidAt?: number };
  /** Wirbelsturm (storm.ts): path vorhergesagter Weg, at wo er gerade ist, power Stärke, veer Schritt, an dem er überraschend abbiegt (geheim), hit getroffene Städte, toll je Land Zahl der Städte und verlorenes Gold, pick Vorbereitung des Spielers, need Land, das danach Hilfe braucht. */
  storm?: { n: number; next: number; path?: number[]; at?: number; power?: number; veer?: number; hit?: number[]; toll?: [number, number, number][]; card?: 'warn'; pick?: 'bags' | 'mills'; need?: { c: number; cities: number; until: number; name: number } };
  /** Der Kessel (kessel.ts): card eigene oder fremde Armee id, offen bis open, home Ziel des Ausbruchs (-1: keins), seen schon gefragte Armeen. */
  kessel?: { n: number; next: number; seen: number[]; card?: 'in' | 'foe'; id?: number; open?: number; home?: number };
  /** Der Stern im Meer (meteor.ts): cell Fundstelle bis until, teams Länder der Bots mit ihrer Flotte, work wer wie viel geschafft hat, sent eigene Flotten, boat Ankunft des gemieteten Boots, foe getroffenes Land, pal Partner, pushed wer wie lange pausiert, own wer einen Stern besitzt. */
  meteor?: { n: number; next: number; cell?: number; until?: number; teams?: [number, number][]; work?: [number, number][]; sent?: number[]; boat?: number; foe?: number; pal?: number; pushed?: [number, number][]; card?: 'fall' | 'meet' | 'won'; open?: number; own?: { c: number; until: number; kind: 'lab' | 'lamp'; half?: true }[] };
  /** Käpt’n Karamell (pirate.ts): cell wo ihr Schiff ist, to nächster Hafen (geheim), path Seeweg, opts die drei Häfen zur Auswahl, hint das Rätsel, trap wo die Falle steht, sail unterwegs, hull Schiff 0…100, loot Truhe, hits wen sie beraubt hat, hire Kaperbrief gegen, hunt Flotten auf der Jagd, pal Freundin bis. */
  pirate?: { n: number; next: number; cell?: number; to?: number; path?: number[]; step?: number; seen?: number[]; opts?: number[]; hint?: PirateHint; trap?: number; sail?: true; hull?: number; loot?: number; hits?: [number, number][]; hire?: { c: number }; hunt?: number[]; until?: number; card?: 'come' | 'ask' | 'won'; open?: number; pal?: number };
  /** Grummel, der laufende Berg (grum.ts): cell wo er steht, to Stadt, zu der er stapft, seen besuchte Städte, mad Wut 0…100, want was ihm fehlt, hint welcher Hinweis, off zuletzt falsch geraten, kind und hard was Trost und Heer geschafft haben, step nächster Schritt, rest sitzt bis, act ab wann der Spieler wieder etwas tun kann, until geht wieder schlafen, pal liegt als Freund vor der Tür bis. */
  grum?: { n: number; next: number; cell?: number; to?: number; seen?: number[]; mad?: number; want?: GrumNeed; hint?: number; off?: GrumNeed; army?: true /* Das Heer hat den Befehl, ihn zurückzuschieben */; kind?: number; hard?: number; step?: number; rest?: number; act?: number; open?: number; until?: number; lured?: number; card?: 'wake' | 'ask'; pal?: number };
  /** Tipprunde (oracle.ts): n Fragen überhaupt, asked in dieser Runde, pts Punkte von Spieler, Mara, Emil, Otto, joker schon gesetzt, end Frist der Siegerehrung, cups gewonnene Pokale. */
  oracle?: { n: number; next: number; season: number; asked: number; q: OracleQ[]; pts: number[]; joker?: true; end?: number; cups?: number };
  /** Weltmaschine (gears.ts): n Durchgänge, next ab wann die nächste Frage kommt, ask offene Wahl (der erste Hebel fällt von selbst), cur gewählte Regel mit Laufzeit, past die letzten Regeln. */
  gears?: { n: number; next: number; past?: GearId[]; ask?: { by: number; ids: GearId[]; until: number }; cur?: { id: GearId; by: number; from: number; until: number; top?: number[] } }; // top: die Großen beim Umlegen
  /** Ideenkarten (ideas.ts): hand, n gezogene Karten, next ab wann die nächste gespielt werden darf, at letzte neue Karte, suit und run die laufende Serie, best die längste, fx laufende Wirkungen mit Stärke m, pig Sparschwein, base letzte gewöhnliche Karte, stars eigene Sternkarten, gifts wie oft es welche zur Auswahl gab, offer die drei zur Wahl bis until, wild volle Serie für die nächste Karte, twin doppelte Wirkung, free Karten ohne Pause, found entdeckte Kombis, mix eben entdeckte Kombi mit Lohn v bis until. */
  ideas?: { hand: IdeaId[]; n: number; next: number; at: number; last?: IdeaId; suit?: IdeaSuit; run?: number; best?: number; played?: number; sites?: number; fx?: { id: IdeaId; until: number; m: number }[]; pig?: { due: number; v: number }; base?: IdeaId; stars?: StarId[]; gifts?: number; offer?: { ids: StarId[]; until: number }; wild?: true; twin?: true; free?: number; found?: number[]; mix?: { i: number; v: number; until: number } };
  /** Trickkarten (tricks.ts): hand, n gezogene Karten, next ab wann die nächste gespielt werden darf, war Kriegsbeginn, at letzte neue Karte, wins gewonnene Schlachten, fx laufende Wirkungen. */
  tricks?: { hand: TrickId[]; n: number; next: number; war?: number; at?: number; wins?: number; last?: TrickId; fx?: { id: TrickId; until: number }[] };
  /** Palastkurier (gazette.ts): fans Auflage in Tausend, news gesammelte Meldungen, desk Auswahl, last letzte Sparte, lies Übertreibungen in Folge, oops Tag, an dem eine auffliegt, gain und gold der gedruckten Ausgabe. */
  gazette?: { n: number; next: number; fans: number; news: GazetteTale[]; card?: 'desk' | 'tone' | 'page'; until?: number; desk?: GazetteTale[]; pick?: number; tone?: GazetteTone; last?: 'world' | 'own' | 'fun'; lies?: number; oops?: number; gain?: number; gold?: number };
  /** Meisterdiebin (thief.ts): n das wievielte Mal, next Ankunft oder nächster Diebstahl, left Tage Vorsprung, hop gefundene Verstecke, opts mögliche Städte, aim die richtige, miss zuletzt vergeblich besucht, hired Ende ihres Vertrags. */
  thief?: { n: number; next: number; card?: 'offer' | 'trail' | 'end'; until?: number; home?: number; at?: number; to?: number; from?: number; left?: number; hop?: number; path?: number[]; opts?: number[]; aim?: number; clues?: ThiefClue[]; miss?: number; gone?: boolean; hired?: number };
  /** Tante Trudes Weltreise (voyage.ts): n das wievielte Mal, next Ankunft oder nächstes Angebot, left Reisetage bis zur Frist, path besuchte Städte, lands Stempel. */
  voyage?: { n: number; next: number; card?: 'offer' | 'stop' | 'end'; until?: number; grand?: boolean; home?: number; at?: number; to?: number; from?: number; mode?: VoyageMode; kind?: VoyageStop['kind']; left?: number; path?: number[]; lands?: Continent[]; opts?: VoyageStop[]; bags?: Record<VoyageStop['kind'], number>; late?: boolean };
  /** Fini, die Praktikantin (fini.ts): step der Stand im Ablauf, brave, wit und heart ihre Stärken, job ihr Posten. */
  fini?: { next: number; step: number; met?: boolean; card?: 'meet' | 'lesson' | 'quest' | 'job'; until?: number; job?: FiniJob } & Record<FiniTrait, number>;
  /** Weltspiele (worldgames.ts): n das wievielte Mal, phase was als Nächstes kommt, next ab wann, form der Trainingsstand, i der Wettkampf, mine und foes die Punkte. */
  worldgames?: { n: number; phase: 'idle' | 'train' | 'run'; next: number; card?: 'bid' | 'train' | 'event' | 'end'; until?: number; cand?: [number, number]; host?: number; form: number; soup?: boolean; scandal?: boolean; list?: WorldSport[]; i: number; last?: number; mine: number; foes?: { c: number; p: number }[] };
  /** Rangliste (ladder.ts): best die beste belohnte Stufe, next ab wann wieder jemand wettet, near und far die Angebote, bet die laufende Wette. */
  ladder?: { best: number; next: number; card?: 'top' | 'ask' | 'debt'; until?: number; near?: number; far?: number; bet?: { foe: number; until: number; win: number; lose: number } };
  /** Der Spieler ist Vasall (liege.ts): Vertrauen des Lehnsherrn, Mut im Volk, n Forderungen bisher, next Tag der nächsten. */
  liege?: { lord: number; since: number; trust: number; nerve: number; n: number; next: number; card?: LiegeId | 'free' | 'rise'; until?: number };
  /** Kriegsanleihe (warbond.ts): sum ist zurückzuzahlen, due ab wann gefragt wird, open bis wann die Karte wartet, late schon einmal aufgeschoben. */
  warbond?: { sum: number; due?: number; open?: number; late?: boolean }; warbondBan?: number;
  /** Abrüstungsvertrag des Spielers (yoke.ts): hide seit wann heimlich aufgerüstet wird, heat der Verdacht (0 bis 100), low so lange hält er still. */
  yoke?: { foe: number; until: number; card?: 'ask' | 'doubt' | 'found'; hide?: number; heat?: number; low?: number; dared?: boolean; done?: boolean };
  /** Ein Großreich ist zerbrochen (fall.ts): lands sind die neu erstandenen Länder; wartet bis until auf den Spieler. */
  fall?: { holder: number; lands: number[]; until: number };
  fallNext?: number;
  /** Glückssterne (luck.ts): Sterne in der Reihe, wie oft sie voll war, offene Wahl, Vorteile auf Zeit. */
  luck?: { n: number; times: number; pick?: LuckId[]; fx?: { id: LuckId; until: number }[] };
  /** Vertrauen im Volk (realm.ts): verschiebt, wohin sich die Stabilität bewegt. told = was zuletzt gemeldet wurde. */
  trust?: { v: number; told: number };
  /** Bund der Nachbarn (giant.ts): men sind die eigens aufgestellten Armeen, next der Tag der nächsten Runde, last das Ultimatum, war der laufende Krieg. */
  giant?: { foes: number[]; round: number; next: number; men: number[]; cells: number; ask?: true; awe?: number; out?: number[]; last?: true; war?: true };
  giantDue?: true; // nach einem überstandenen Widersacher ist der Bund an der Reihe
  feudGuard?: number; // bis zu diesem Tag hält die befestigte Grenze
  transit?: number[]; // Wegerecht für Eingeschlossene, a * Länder + b (corridor.ts)
  bases?: { city: number; host: number; ready: number }[]; // Stützpunkte im Ausland (base.ts)
  scheme?: { foe: number; since: number; done: PrepId[]; doing?: { id: PrepId; until: number; sus: number; who?: number; gold?: number }; sus: number; out?: number; hit?: number; bought?: number; kept?: number[] }; // geheimer Kriegsplan (warplan.ts)
  schemeNext?: number;
  upset?: { foe: number; since: number; v: number; sus: number; guards: number; doing?: { id: UpsetStep; until: number; v: number; sus: number }; ask?: number; out?: number; won?: number }; // Umsturz (upset.ts)
  upsetNext?: number;
  coup?: { until: number; v: number; done: CoupAct[]; seen?: boolean; night?: boolean; /** Radiokeller: 1 freien Sender gefunden, 0 gestört, -1 nicht gesucht */ tune?: number }; // Putsch (coup.ts)
  coupNext?: number;
  grudge?: number; // Tage, die das Militär schon murrt
  junta?: number; // bis zu diesem Tag regiert ein Militärrat mit
  pals?: number[]; // Länder, in denen der Spieler eine befreundete Regierung eingesetzt hat
  mate?: { c: number; foe: number; deal: MateDeal; gold: number; on?: number; size?: number; left?: number; due?: { gold: number; until: number } }; // Mitstreiter im Kriegsplan (mate.ts)
  mateLied?: number; // Tag, an dem der Spieler einen Mitstreiter um seinen Anteil gebracht hat
  deputy?: { on: DeputyArea[]; keep?: number; lean?: DeputyLean; log: { day: number; area: DeputyArea; topic: string; act: string; what?: string; c?: number }[] }; // abgegebene Aufgaben (deputy.ts)
  firms?: Firm[];
  firmAsk?: { how: 'found' | 'grow' | 'bid' | 'slump'; i: number; until: number; opts?: { kind: FirmKind; name: string; city: number }[]; by?: number };
  firmNext?: number;
  voteMark?: { rank: number; income: number; cells: number }; // Stand bei der letzten Wahl
  delayed?: boolean; // Wahl wegen Krieg schon verschoben
  mandate?: { kind: 'strong' | 'narrow' | 'coal'; until: number; v: number; f?: FactionId; name?: string };
  talks?: { a: number; b: number; terms: MediateTerms; until: number; moves: number; plusA: number; plusB: number; paidA?: number; paidB?: number; troops?: true }; // Vermittlung in einem fremden Krieg (mediate.ts)
  talksNext?: number;
  legend?: { lost?: Lore & { by: number; until: number }; oath?: { foe: number; id: LoreId; city: number; until: number; n: number }; next?: number }; // untergegangene Tradition und Schwur (legend.ts)
  need?: { foe: number; until: number }; // Stunde der Not (need.ts)
  needNext?: number;
  spoils?: { deals: { ally: number; foe: number; deal: SpoilsDeal; had: number[]; mine: number }[]; ask?: { ally: number; foe: number }; cut?: { ally: number; foe: number; cells: number[]; all: number; until: number } }; // Wer bekommt die Beute? (spoils.ts)
  giveback?: { at: Record<number, number>; foe?: number; until?: number; next?: number }; // Der Besiegte klopft an (giveback.ts); at: ab wann wer wieder fragt
  regain?: { foe: number; from: number; ask?: number; grown?: number; goal?: number; land?: number[]; until?: number; chance?: number; busy?: boolean; next?: number }; // Verlorenes Land zurückholen (regain.ts)
  amass?: { foe: number; day: number; ids: number[]; auto?: number[]; seen?: boolean; until?: number; again?: number }; // Erst aufmarschieren (amass.ts)
  tide?: { next: number; foe?: number; until?: number; fx?: number; hope?: number }; // Der Krieg kippt (tide.ts)
  nap?: { next: number; foe?: number; until?: number; had?: number; day?: number; raid?: number; on?: number }; // Der vergessene Krieg (nap.ts)
  phoenix?: { next: number; high?: number; calm?: number; until?: number; plan?: PhoenixPlan; base?: number; goal?: number; due?: number; heirs?: PhoenixPlan[] }; // Neuanfang nach schwerer Niederlage (phoenix.ts)
  nextdoor?: { next: number; until?: number; v?: number; foe?: number; had?: number; day?: number }; // Krieg nebenan (nextdoor.ts): Nachbar v gegen foe, had zuletzt gefragter Nachbar
  hands?: { n: number; next: number; rest?: number; until?: number; wish?: HandsWish; due?: number; mark?: number; done?: number }; // Bitte ans Volk (hands.ts): n Aufpreis, until offene Karte, wish/due offener Wunsch
  last?: { next: number; until?: number; foe?: number; fx?: number }; // der letzte Zug (last.ts): offen bis until, fx Kampf aus den Bergen bis zu diesem Tag
  needFx?: { id: NeedId; until: number };
  plot?: { members: number[]; day: number; out?: number[]; done?: string[]; quiet?: boolean; kind?: PlotKind; seed?: number }; // Koalition berät sich gegen den Spieler (plot.ts)
  plotNext?: number;
  coal?: { n: number; beat: number; foes?: number[]; cells?: number }; // bisherige Koalitionen gegen den Spieler (coalition.ts)
  ban?: { until: number; members: number[] }; // gemeinsame Handelssperre gegen den Spieler
  finale?: Finale; // Weltordnung (finale.ts)
  finaleNext?: number;
  orders?: FinalePath[]; // vollendete Wege
  pax?: number; // bis dahin keine Koalitionen
  guardUntil?: number; // Befestigungen gegen die Koalition halten bis dahin
  clash?: { cell: number; foe: number; until: number; field?: FieldId; lead?: Lead; /** Schleichweg zur Flanke: 1 frei, 0 bewacht, -1 nicht gesucht */ path?: number }; // große Schlacht, die auf einen Befehl wartet (clash.ts)
  clashNext?: number;
  askedWas?: number; // die Frage davor, falls ein Minister die heutige beantwortet
  adventure?: number; tales?: string[]; // Tag des letzten kleinen Abenteuers, schon erlebte (pace.ts)
  given?: string[]; // Erfolge, die das Land schon beim Start erfüllte: Dafür gibt es keinen Orden (achievements.ts)
  asked?: number; // Tag der letzten Frage an den Spieler (pace.ts)
  bigAsk?: number; // Tag der letzten großen Entscheidung (pace.ts)
  summit?: { with: number; mood: number; said: SummitTone[]; wishes: SummitTone[]; until: number; last?: number; slip?: SlipId; calm?: SlipAct; grip?: number; trip?: TripId | 'home'; away?: true; hello?: HelloId; hi?: SlipAct; /** abgelehnte Bitte, um die es an der Tür noch einmal geht */ door?: SummitAsk }; // Gipfeltreffen (summit.ts)
  doorNth?: number; // wie viele Gäste schon an der Tür standen: jedes Mal eine andere Lage
  summitNext?: number;
  summitSeen?: number; // Tag des letzten Gipfels oder der letzten Einladung dazu (chance.ts)
  speech?: { why: SpeechWhy; foe: number; crowd: number; said: SpeechTone[]; wishes: SpeechTone[]; until: number; last?: number; heckle?: HeckleId; calm?: SlipAct; /** wie laut der Beifall bei der Pause war, -1 ohne Pause weitergeredet */ pause?: number }; // Rede an die Nation (speech.ts)
  heckles?: number; // so viele Zwischenfälle gab es schon bei Reden
  speechNext?: number;
  guest?: { id: GuestId; name: string; back?: 0 | 1 | 2; until: number }; // Besuch in der Sprechstunde, back: Wiedersehen nach dieser Antwort (audience.ts)
  mole?: { by: number; who: number; looks: number[]; roles: MoleRole[]; asked: MoleClue[]; until: number }; moleNext?: number; // Der Maulwurf (mole.ts)
  finds?: { next: number; got: FindId[]; now?: { id: FindId; cell: number; until: number } }; // Fundstücke auf der Karte (finds.ts)
  guests?: { next: number; last?: number; seen: GuestId[]; due: { id: GuestId; name: string; pick: 0 | 1 | 2; at: number }[]; met?: { id: GuestId; name: string; pick: 0 | 1 | 2; done?: boolean }[] };
  reels?: { day: number; e: GameEvent; title?: string }[]; // gesehene kurze Filme zum Wiederansehen, setzt nur die Oberfläche (ui/reels.ts)
  speechLast?: number;
  drill?: { id: DrillKind; until: number }; // Manöver des Spielers (drill.ts)
  cold?: { heat: number; lead: [number, number]; seen: number; next: number; wait?: number; talks?: number; hot?: boolean; crisis?: number; calm?: number }; // crisis: bis zu diesem Tag kann der Spieler in der Krise handeln; Weltspannung (cold.ts)
  drillNext?: number;
  drillAwe?: { id: DrillKind; until: number };
  chance?: { id: ChanceId; on: number; until: number }; // Gelegenheit (chance.ts)
  chanceNext?: number;
  chanceLast?: ChanceId;
  chancePast?: ChanceId[]; // die letzten, damit sich nichts zu schnell wiederholt
  agent?: Agent;
  cabinet?: Cabinet; // Minister des Spielers (cabinet.ts)
  fame?: { p: Partial<Record<FameId, number>>; id?: FameId; lvl?: number }; // Ruf des Herrschers (fame.ts)
  capture?: { city: number; foe: number; until: number; capital?: boolean }; // eroberte Großstadt wartet auf eine Entscheidung (capture.ts)
  captureNext?: number;
  peril?: { city: number; foe: number; until: number }; // Feind vor unverteidigter Großstadt (peril.ts)
  perilNext?: number;
  saved?: { city: number; until: number }; // verteidigte Stadt: Hält sie bis dahin, zählt sie als gerettet
  squeeze?: Squeeze; // laufender Handelskrieg (tradewar.ts)
  squeezeNext?: number;
  squeezed?: number[]; // wer in einem Handelskrieg eingelenkt hat
  /** Börsenfieber (bubble.ts): crash ist der verborgene Tag des Einbruchs, line der Kursverlauf, parts der eigene Anteil. */
  bubble?: { idea: string; from: number; crash: number; price: number; line: number[]; parts: number; paid: number; back?: number; buys: number; signs: number[]; guard?: true; ask?: number };
  bubbleNext?: number;
  slump?: { until: number; safe?: true };
  captives?: { own?: Captive; foe?: Captive; home?: General[]; next?: number }; // gefangene Generäle (captive.ts); home: befreit, noch ohne Armee
  wedge?: { foe: number; lead: number; until: number; act?: 'rumor' | 'blow'; odds?: number; need?: number; won?: number }; // einen Gegner aus dem Bündnis brechen (wedge.ts)
  wedgeNext?: number;
  /** Geleitzug (convoy.ts): lane ist der verborgene Seeweg, storm, radio und boat sind die Meldungen dazu. */
  convoy?: { side: 'own' | 'foe'; foe: number; gold: number; until: number; act?: ConvoyAct; risk?: number; lane?: number; storm?: number; radio?: number; boat?: number; shots?: number[] }; // shots: Felder, auf die der Spieler selbst geschossen hat
  convoyNext?: number;
  feast?: Feast; feastNext?: number; feastSite?: number; // Staatsbankett (feast.ts)
  boat?: BoatJob; boatNext?: number; boatKit?: number; // Hochwasser (boat.ts)
  cogs?: CogJob; cogsNext?: number; cogsKit?: number; // Erfinderwerkstatt (cogs.ts)
  album?: { got: Partial<Record<'curl' | 'egg' | 'soda' | 'gourd', number>>; full?: number }; // Jahreszeiten-Album: Tag je Bild, Tag des letzten vollen Albums (album.ts)
  penpal?: PenpalJob; penpalNext?: number; penpalPast?: { name: string; n: number }; // Briefe von der Front (penpal.ts)
  heist?: HeistJob; heistNext?: number; // Die gestohlene Krone (heist.ts)
  pancake?: PancakeJob; pancakeNext?: number; pancakeKit?: number; // Pfannkuchen-Frühstück (pancake.ts)
  praline?: PralineJob; pralineNext?: number; pralineKit?: number; // Das letzte Praliné (praline.ts)
  snowball?: SnowballJob; snowballNext?: number; // Schneeballschlacht (snowball.ts)
  dud?: DudJob; dudNext?: number; dudKit?: number; // Der Blindgänger (dud.ts)
  seek?: SeekJob; seekNext?: number; seekKit?: number; // Wo ist Oma? (seek.ts)
  morse?: MorseJob; morseNext?: number; morseKit?: number; // Blinkzeichen (morse.ts)
  bike?: BikeJob; bikeNext?: number; bikeKit?: number; // Das große Radrennen (bike.ts)
  sheep?: SheepJob; sheepNext?: number; sheepKit?: number; // Schafe auf der Landebahn (sheep.ts)
  circus?: CircusJob; circusNext?: number; circusKit?: number; // Der Tierturm (circus.ts)
  loaf?: LoafJob; loafNext?: number; loafKit?: number; // Brot für alle (loaf.ts)
  barter?: BarterJob; barterNext?: number; barterKit?: number; // Der Tauschmarkt (barter.ts)
  dark?: DarkJob; darkNext?: number; darkKit?: number; // Licht aus! (dark.ts)
  pet?: PetLife; // Palasttier (pet.ts)
  prank?: PrankJob; prankNext?: number; prankKit?: number; // Wer ist da? (prank.ts)
  incog?: IncogJob; incogNext?: number; // Inkognito (incog.ts)
  movie?: MovieJob; movieNext?: number; // Film ab! (movie.ts)
  dive?: DiveJob; diveNext?: number; // Schatztauchen (dive.ts)
  capsule?: Capsule; // Zeitkapsel (capsule.ts)
  magic?: MagicJob; magicNext?: number; magicKit?: number; // Zaubershow (magic.ts)
  cake?: CakeJob; cakeNext?: number; cakeKit?: number; // Tortenkrimi (cake.ts)
  zodiac?: ZodiacJob; zodiacNext?: number; zodiacKit?: number; // Sternwarte (zodiac.ts)
  shadow?: ShadowJob; shadowNext?: number; shadowKit?: number; // Schattentheater (shadow.ts)
  tower?: TowerJob; towerNext?: number; towerKit?: number; // Fluglotse (tower.ts)
  parcel?: ParcelJob; parcelNext?: number; parcelKit?: number; // Hilfe aus der Luft (parcel.ts)
  tug?: TugJob; tugNext?: number; tugKit?: number; // Tauziehen (tug.ts)
  angling?: AnglingJob; anglingNext?: number; anglingKit?: number; // Wettangeln (angling.ts)
  passes?: PassesJob; passesNext?: number; // Passkontrolle (passes.ts)
  atlas?: AtlasJob; atlasNext?: number; // Die neue Landkarte (atlas.ts)
  marbles?: MarblesJob; marblesNext?: number; marblesKit?: number; // Murmelbahn (marbles.ts)
  suitcase?: SuitcaseJob; suitcaseNext?: number; suitcaseKit?: number; // Kofferpacken (suitcase.ts)
  fireworks?: FireworksJob; fireworksNext?: number; fireworksKit?: number; // Kettenfeuerwerk (fireworks.ts)
  soapbox?: SoapboxJob; soapboxNext?: number; soapboxKit?: number; // Seifenkistenrennen (soapbox.ts)
  geese?: GeeseJob; geeseNext?: number; geeseKit?: number; // Gänsealarm (geese.ts)
  canteen?: CanteenJob; canteenNext?: number; canteenKit?: number; // Feldküche (canteen.ts)
  rope?: RopeJob; ropeNext?: number; ropeKit?: number; // Drahtseilakt (rope.ts)
  golf?: GolfJob; golfNext?: number; golfKit?: number; // Minigolf (golf.ts)
  roof?: RoofJob; roofNext?: number; roofKit?: number; // Jagd über die Dächer (roof.ts)
  anagram?: AnagramJob; anagramNext?: number; anagramKit?: number; // Der Buchstabensturm (anagram.ts)
  orchard?: OrchardJob; orchardNext?: number; orchardKit?: number; // Die Obstwand (orchard.ts)
  paddock?: PaddockJob; paddockNext?: number; paddockKit?: number; // Der Zaunkönig (paddock.ts)
  gridlock?: GridlockJob; gridlockNext?: number; gridlockKit?: number; // Stau an der Grenze (gridlock.ts)
  mosaic?: MosaicJob; mosaicNext?: number; mosaicKit?: number; // Das alte Mosaik (mosaic.ts)
  pong?: PongJob; pongNext?: number; pongKit?: number; // Tischtennis (pong.ts)
  maze?: MazeJob; mazeNext?: number; mazeKit?: number; // Heckenlabyrinth (maze.ts)
  conga?: CongaJob; congaNext?: number; congaKit?: number; // Polonaise (conga.ts)
  junction?: JunctionJob; junctionNext?: number; junctionKit?: number; // Stellwerk im Krieg (junction.ts)
  fair?: FairJob; fairNext?: number; // Jahrmarkt (fair.ts)
  cave?: CaveJob; caveNext?: number; caveKit?: number; // Kristallhöhle (cave.ts)
  cargo?: CargoJob; cargoNext?: number; cargoKit?: number; // Frachtflug im Krieg (cargo.ts)
  soda?: SodaJob; sodaNext?: number; // Limonadenstand (soda.ts)
  gourd?: GourdJob; gourdNext?: number; // Kürbisfest (gourd.ts)
  egg?: EggJob; eggNext?: number; // Ostereier suchen (egg.ts)
  curl?: CurlJob; curlNext?: number; // Eisstockschießen im Winter (curl.ts)
  span?: SpanJob; spanNext?: number; spanKit?: number; // Brückenbau im Krieg (span.ts)
  still?: StillJob; stillNext?: number; // Stille Nacht an der Front (still.ts)
  floe?: FloeJob; floeNext?: number; floeKit?: number; // Durchs Packeis (floe.ts)
  four?: FourJob; fourNext?: number; fourKit?: number; fourWon?: boolean; // Spieleabend (four.ts)
  quiz?: QuizJob; quizNext?: number; quizKit?: number; // Die Schulklasse (quiz.ts)
  flee?: FleeJob; // Flucht bei Nacht (flee.ts)
  radio?: RadioJob; radioNext?: number; radioKit?: number; radioCount?: number; // Radio Heimat im Exil (radio.ts)
  raft?: RaftJob; raftNext?: number; raftCast?: number; // Der Zoo zieht um (raft.ts)
  glyph?: GlyphJob; glyphNext?: number; glyphKit?: number; // Die alte Inschrift (glyph.ts)
  veil?: VeilJob; veilNext?: number; veilKit?: number; // Tarnnetze (veil.ts)
  coin?: CoinJob; coinNext?: number; coinKit?: number; // Falschgeld (coin.ts)
  sweep?: SweepJob; sweepNext?: number; sweepKit?: number; // Konfetti-Alarm (sweep.ts)
  quest?: QuestJob; questNext?: number; // Alte Schatzkarte (quest.ts)
  lamp?: LampJob; lampNext?: number; lampKit?: number; // Leuchtturm im Sturm (lamp.ts)
  sock?: SockJob; sockNext?: number; sockKit?: number; // Sockensalat (sock.ts)
  dog?: DogJob; dogNext?: number; dogKit?: number; // Spürhund Bello (dog.ts)
  train?: TrainJob; // erster Zug auf der Handelsroute (train.ts)
  crane?: CraneJob; // Schlussstein am Weltwunder (crane.ts)
  balloon?: BalloonRace; balloonNext?: number; balloonKit?: number; // Ballonrennen gegen ein Nachbarland (balloon.ts)
  photo?: PhotoJob; photoNext?: number; photoSite?: number; // Friedensfoto nach einem Friedensschluss (photo.ts)
  crest?: CrestJob; crestNext?: number; crests?: Record<number, number[]>; // Bündnisflaggen je Land (crest.ts)
  museum?: MuseumJob; museumNext?: number; museumKit?: number; // Kunstschätze retten (museum.ts)
  salvo?: SalvoJob; salvoNext?: number; // Raketenabwehr (salvo.ts)
  shred?: ShredJob; shredNext?: number; shredKit?: number; // zerschnittener Bauplan (shred.ts)
  coon?: CoonJob; coonNext?: number; coonWho?: number; // Dieb am Schreibtisch (coon.ts)
  hellos?: HelloId[]; // Empfänge, die schon dran waren
  trips?: TripId[]; // Lieblingsabende, die schon dran waren (summit.ts)
  slips?: SlipId[]; // Pannen beim Gipfel, die schon dran waren (summit.ts)
  cups?: Record<number, { w: number; l: number }>; cupsWon?: number; cupNext?: number; cupOff?: boolean; cupLast?: { id: CupId; foe: number; w: number; l: number; how: 'won' | 'lost' | 'draw'; end?: 'won' | 'lost' }; // Nachbarschaftspokal: Stand je Land, zuletzt gespielt, aus beim Üben (cup.ts)
  keeps?: Partial<Record<KeepId, number>>; // Erinnerungsstücke in der Vitrine und seit wann (vitrine.ts)
  town?: TownJob; // Stadtplanung (town.ts)
  lion?: LionHunt; lionNext?: number; lionWho?: number; // ausgebüxter Löwe (lion.ts)
  lander?: Lander; // Mondlandung (lander.ts)
  rat?: RatHunt; ratNext?: number; ratSite?: number; // Spürratte (rat.ts)
  fake?: Fake; fakeNext?: number; // Falsches Bild im Museum (fake.ts)
  band?: Band; bandNext?: number; bandTeam?: number; // Staatsorchester (band.ts)
  blaze?: Blaze; blazeNext?: number; // Waldbrand (blaze.ts)
  outage?: Outage; outageNext?: number; outageKit?: number; // Stromausfall (outage.ts)
  kick?: KickMatch; kickNext?: number; kickKit?: number; // Länderspiel (kick.ts)
  cipher?: { foe: number; until: number; code: number[]; tries: number[][] }; cipherNext?: number; cipherFx?: { foe: number; until: number }; // Geheimcode (cipher.ts)
  /** Konstruktionsbüro (forge.ts): laufender Entwurf; test ist das Ergebnis des Probelaufs ({} heißt: alles in Ordnung). */
  forge?: { kind: ForgeKind; pts: number[]; name: number; until: number; test?: { at: number; v: number } | Record<string, never>; fixed?: true; laps?: number; broke?: true }; // laps: gelungene Extrarunden, broke: dabei liegen geblieben
  designs?: Partial<Record<ForgeKind, { name: number; pts: number[]; since: number }>>;
  convoySide?: 'own' | 'foe';
  pinch?: { by: number; loss: number; until: number; ask?: number; back?: number }; // Handelssperre gegen den Spieler (pinch.ts); ask: Frist der Karte, back: Einbuße des anderen
  pinchNext?: number;
  cleared?: { city: number; until: number }; // geräumte Stadt: Beim Fall ist nichts mehr zu zerstören
  opening?: { id: string; until: number }; // fertiges Weltwunder wartet auf die Einweihung (race.ts)
  worldEvent?: { kind: WorldEventKind; until: number; continent?: Continent; from?: number; answer?: string }; // laufendes Weltereignis, answer: Antwort des Spielers
  dilemma?: { kind: string; other: number; until: number }; // offene Entscheidung des Spielers
  nextDilemma?: number;
  lastDilemma?: string; // nur in alten Spielständen
  seen?: string[]; // zuletzt gestellte Entscheidungen, damit sich nichts bald wiederholt
  cash?: { sum: number; m: { at: number; v: Partial<Record<string, [number, number]>>; by?: Partial<Record<string, [number, number]>> }[]; last: [number, string, number, string?][] }; // Kassenbuch des Spielers (cashbook.ts)
  works?: { city: number; b: BuildingId }[]; // Bauliste des Spielers (worklist.ts)
  story?: { kind: string; other: number; day: number }; // vorgemerkte Fortsetzung (story.ts)
  told?: string[]; // schon erzählte Geschichten
  relSeed?: number; // legt die Grundhaltungen der Länder zueinander fest
  relief?: Uint8Array; // Gelände, siehe Scenario
  settled?: Uint8Array; // je Zelle: wie weit sich besetztes Land lebender Länder eingelebt hat (occupation.ts)
  cities?: City[];
  deposits?: [number, number][];
  trades?: Trade[];
  market?: { p: number[]; h: number[][]; told: number[] }; // Weltmarkt je Rohstoff: Preis als Vielfaches, Verlauf in Monaten, nächste Meldung (market.ts)
  printNext?: number; // frühester nächster Verkauf eines Bauplans durch den Spieler (blueprint.ts)
  patents?: Patent[]; // laufende Patente aller Länder (patent.ts)
  sisters?: Sister[]; // Partnerstädte des Spielers (sister.ts)
  scholar?: { by: number; since: number; got: number; next: number }; // Forschungsbund des Spielers: Partner oder -1, Beginn, gesparte Tage, frühester nächster (scholar.ts)
  expo?: Expo; // laufende Weltausstellung (expo.ts)
  expoNext?: number; // Tag der nächsten Ausschreibung
  bulk?: Bulk; // offener Großauftrag an den Spieler (bulk.ts)
  bulkNext?: number; // Tag des nächsten Großauftrags
  store?: { lv: number; v: number[]; next: number[] }; // Vorratslager des Spielers: Stufe, Bestand und nächster Verkauf je Rohstoff (store.ts)
  loans?: Loan[]; // Kredite des Spielers, genommen und vergeben
  loanBan?: number; // bis zu diesem Tag leiht dem Spieler niemand Gold
  council?: { kind: MotionKind; target: number; until: number; vote?: number; lobby?: number };
  nextMotion?: number; // Tag der nächsten Sitzung des Weltrats
  resolutions?: { kind: MotionKind; target: number; until: number }[];
  exile?: Exile; // Exilregierung des Spielers, siehe exile.ts
  exiles?: number;
  era?: Era; // laufende Epoche, siehe era.ts
  factions?: Factions; // Kräfte im Land des Spielers, siehe faction.ts
  missions?: Mission[];
  missionsDone?: number;
  lastMission?: string;
  missionSwap?: number; // ab diesem Tag lässt sich wieder eine Mission tauschen
  spaceWinner?: number; // Land, das als erstes die Mondbasis gebaut hat
  counters?: Record<string, number>; // Zähler des Spielers für Missionen und Erfolge
  calm?: number; // 0 … 1: so lange herrscht schon Ruhe auf der Welt (ai-war.ts)
  woo?: { from: number; foe: number; gold: number; round: number; until: number }; // eine Großmacht wirbt um den Spieler (woo.ts)
  nextWoo?: number;
  side?: { to: number; foe: number; until: number }; // wem der Spieler seine Zusage gegeben hat
  leagueAsk?: { from: number; until: number }; // Einladung in einen Staatenbund (league.ts)
  nextLeagueAsk?: number;
  yieldAsk?: { from: number; until: number }; // ein geschlagener Gegner bietet die Unterwerfung an (surrender.ts)
  pleaAsk?: { from: number; foe: number; until: number }; // ein Verbündeter bittet den Spieler um Kriegshilfe (plea.ts)
  nextAsk?: number; // frühester Tag für die nächste solche Bitte
  tributeDemands?: { from: number; to: number; until: number }[]; // offene Forderungen an den Spieler
  ambition?: { id: string; from: number; goal: number; until: number; arg?: number }; // laufendes Reichsziel des Spielers
  ambitionOffer?: string[];
  nation?: { done: string[]; cur?: string; part?: Record<string, number> }; // Nationaler Weg des Spielers (nation.ts)
  saga?: Saga; // Kampagne (saga.ts)
  nextAmbition?: number;
  lastAmbition?: string;
  crisis?: { kind: CrisisKind; since: number; until: number; arg?: number; fund?: number; goal?: number }; // laufende Krise
  nextCrisis?: number;
  lastCrisis?: CrisisKind;
  squads?: number[][]; // gemerkte Gruppen eigener Armeen, nur für die Auswahl (ui/squads.ts)
  hush?: Record<string, number>; // Vorschläge unter „Lage“, die der Spieler bis zu diesem Tag nicht sehen will
  /** Versteigerung (gavel.ts): price ist das höchste Gebot, lead wer es hält (−1: noch niemand); lots gehören dem Spieler, lotsGone anderen. */
  gavel?: { lot: string; price: number; lead: number; bids: GavelBid[]; turn: number; until: number }; gavelNext?: number; lots?: string[]; lotsGone?: string[];
  refill?: RefillMode; fillPay?: number; // Auffüllen der Armeen: Vorgabe des Spielers (fehlt: 'half') und das Gold, das gestern dafür weg war (fill.ts)
  dry?: number; dryNext?: number; tightAt?: number; // Karte „Die Kasse ist leer“: offen bis, nächste frühestens (dry.ts)
  call?: number; callNext?: number; callPush?: boolean; pushNext?: number; // Karte „Zu wenige Soldaten“: offen bis, nächste frühestens; push: Frage nach Nachschub beim eigenen Angriff (muster.ts)
  muster?: boolean; // im Krieg laufend neue Armeen aufstellen (muster.ts)
  standing?: StandingId; // was Armeen des Spielers ohne Befehl im Krieg tun; fehlt = guard (ai.ts)
  treaties?: { kind: 'repar' | 'disarm'; by: number; on: number; until: number; cap?: number }[]; // laufende Vertragspflichten
  year?: { prev?: YearMark; now: YearMark; start: number; motto?: MottoId; last?: MottoId; skip?: boolean; omen?: OmenId; told?: { id: OmenId; won: boolean }; /** Silvesterfeuerwerk: 2 mit dem Wunsch des Kindes, 1 ohne, 0 nur zugeschaut */ sky?: number }; // Jahresbilanz und Losung
  wild?: [number, number][]; // fast menschenleere Länder und was ein Feld davon für Eroberer zählt (wild.ts)
  aftermath?: Aftermath; // Bericht über den letzten Krieg, solange die Entscheidung offen ist
  waraims?: WarAim[]; // Kriegsziele des Spielers, eines je Krieg
  showdown?: Showdown; // laufende Machtprobe des Spielers
  nextShowdown?: number;
  ultimata?: { from: number; to: number; what: string; until: number }[]; // offene Ultimaten
  claims?: { a: number; b: number; until: number; vow?: boolean }[]; // Kriegsgrund von a gegen b; vow: gedroht (abgelehntes Ultimatum), wer dann nicht handelt, verliert Ansehen
  replay?: string[]; // Kartenwiedergabe, siehe replay.ts
  history?: number[]; // Verlauf des Spielerlandes alle 30 Tage: [Tag, Zellen, Einkommen×100, Soldaten/1000] hintereinander
  snaps?: IncomeSnap[]; // woraus das Einkommen des Spielers zuletzt bestand, siehe shift.ts
  player: number; // -1 = Zuschauer
  settings: Settings;
  events: GameEvent[]; // für die Oberfläche; wird nicht gespeichert
  ownerVersion: number; // erhöht sich bei jeder Grenzänderung (für den Renderer)
  warVersion: number;
}
