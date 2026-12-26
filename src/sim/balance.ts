// Alle Spielbalance-Werte an einem Ort.

export const ARMY_SIZE = 20000; // Soldaten pro neu aufgestellter Armee
export const MIN_RECRUIT = 2000;
export const MERC_SIZE = 10000; // Söldnertrupp: ohne Rekruten, nur gegen Gold
export const MERC_COST_FACTOR = 8; // so viel teurer als eigene Rekruten
export const MERC_UPKEEP_FACTOR = 3; // und so viel teurer im Unterhalt
export const MERC_POOL = 3; // so viele Söldnertrupps stehen bereit …
export const MERC_REGEN_DAYS = 120; // … und jeder angeworbene ist nach so vielen Tagen wieder verfügbar
export const REINFORCE_PER_DAY = 0.02; // Armeen im eigenen Kerngebiet füllen sich um diesen Anteil von ARMY_SIZE pro Tag auf (Rekruten und Gold wie beim Aufstellen)
export const RECRUIT_COST_PER_1000 = 0.6; // Gold (× costFactor)
export const UPKEEP_PER_1000_PER_DAY = 0.0045; // Gold (× costFactor): ein großes Heer frisst einen spürbaren Teil des Einkommens
// Verwaltung großer Reiche: je Verdopplung der Fläche gegenüber dem Ursprungsland kostet sie diesen Anteil
// des Einkommens, höchstens ADMIN_MAX. Wachsen lohnt sich weiter, aber immer weniger (Bremse gegen den Schneeball).
export const ADMIN_PER_DOUBLING = 0.15;
export const ADMIN_MAX = 0.5;

export const MANPOWER_BASE = 16000; // × (Einwohner in Mio.)^0.6
export const MANPOWER_REGEN_YEARS = 3; // so lange dauert es, die Reserve wieder aufzufüllen
export const OCCUPIED_INCOME = 0.5; // Einkommen aus besetzten (Nicht-Kern-)Gebieten
export const INTEGRATE_DAYS = 730; // so lange dauert es, bis ein erobertes Land volles Einkommen bringt
export const BASE_INCOME = 0.1; // Grundeinkommen je Land und Tag (× costFactor): auch Kleinstaaten können eine Armee halten
export const START_TREASURY_DAYS = 120; // Startkasse = so viele Tage Einkommen
export const START_ARMIES_MAX = 4; // Startarmeen: 1 + log2(1 + Mio. Einwohner) / 2, höchstens so viele

export const SPEED_LAND = 0.6; // Zellen pro Tag
export const SPEED_SEA = 1.0;
export const SPEED_HOSTILE = 0.15; // Vormarsch durch Feindesland: jede Zelle muss erst besetzt werden (≈ 7 km am Tag)
export const RETREAT_SPEED_BONUS = 1.3;
export const SEA_PATH_COST = 1.6; // Wege über See werden etwas gemieden

export const DAMAGE_RATE = 0.02; // Anteil der eigenen Stärke, der pro Tag als Schaden ausgeteilt wird
export const DEFENDER_BONUS = 1.25; // im eigenen Kerngebiet
export const MORALE_LOSS_FACTOR = 3;
export const RETREAT_MORALE = 0.25;
export const RECOVER_MORALE = 0.6;
export const ROUT_LOSS = 0.12; // Verfolgung: wer geschlagen flieht, verliert sofort diesen Anteil
export const RETREAT_DAMAGE = 0.4; // Fliehende erleiden nur noch diesen Anteil des Schadens
export const FLANK_BONUS = 0.2; // je weitere Angriffsrichtung +20 % Schaden (höchstens +40 %)
export const LANDING_PENALTY = 0.5; // wer vom Meer aus angreift, kämpft nur mit halber Kraft
export const RETREAT_SEARCH = 8; // Umkreis, in dem eine geschlagene Armee einen sicheren Ort sucht
export const MIN_ARMY = 400;
export const CAPTURE_RADIUS = 1;
export const GUARD_RADIUS = 2; // Kontrollzone: Zellen in diesem Umkreis um eine eigene Armee fallen nicht
export const DEFEND_RADIUS = 10; // untätige Armeen greifen Eindringlinge im eigenen Kerngebiet in diesem Umkreis an (≈ 450 km)
export const DEFEND_INTERVAL = 5; // Tage zwischen zwei Prüfungen
export const SIEGE_DAYS_BASE = 30; // Belagerung einer Hauptstadt: 30 Tage + 6 × log2(1 + Einwohner in Mio.)
export const SIEGE_DAYS_PER_LOG_POP = 6;
export const FLIP_INTERVAL = 3; // Tage zwischen Umklapp-Durchläufen (Frontglättung)
export const FLIP_NEIGHBORS = 5; // so viele von 8 Nachbarn müssen dem Gegner gehören

export const LABEL_INTERVAL = 10; // Tage zwischen Neuberechnung von Beschriftung/Nachbarn
export const TRUCE_DAYS = 730;
export const WAR_GRACE_DAYS = 90; // KI erklärt in den ersten Tagen keine Kriege
export const CAPITAL_LOOT = 0.3;
export const LOOT_DAYS = 250; // höchstens so viele Tage eigenes Einkommen
export const INVEST_GAIN = 0.1; // „Wirtschaft ausbauen“: +10 % Einkommen der Kerngebiete
export const INVEST_COST_DAYS = 120; // kostet so viele Tage Einkommen, je früherem Ausbau INVEST_PRICE_STEP mehr
export const INVEST_PRICE_STEP = 0.35;
export const INVEST_COOLDOWN_DAYS = 60; // kurz: der steigende Preis begrenzt den Ausbau, nicht das Warten
export const ANNEX_DAYS = 1095; // so lange muss ein Land Vasall sein, bevor es eingegliedert werden kann
export const ANNEX_COST_DAYS = 365; // kostet so viele Tage Einkommen des Vasallen
export const CAPITAL_WAR_SCORE = 0.4; // Kriegsbilanz für das Halten der gegnerischen Hauptstadt
export const WAR_GOAL = 0.3; // KI ist zufrieden, wenn sie so viel vom Kleineren erobert hat (Anteil an dessen Startgröße)
export const COLD_BOTS = 150; // dasselbe zwischen zwei Bots: Sie starren sich nicht ein Jahr lang an
export const COLD_DAYS = 240; // so lange ohne Kampf und Landgewinn: Der Krieg ist eingeschlafen, beide wollen Frieden
export const COLD_WEARY = 0.25; // so viel langsamer steigt die Müdigkeit dann noch
export const WAR_TIRED_DAYS = 540; // danach reicht der KI auch ein kleiner Gewinn
export const AI_MAX_ARMIES = 30;
export const OVEREXTENSION_LIMIT = 0.5; // KI erklärt keine Kriege mehr, wenn erobertes Land diesen Anteil am Kerngebiet erreicht

/** Überdehnung: erobertes Land im Verhältnis zum eigenen Kerngebiet (0 = keine). */
export function overextension(cells: number, occupied: number): number {
  return occupied / Math.max(1, cells - occupied);
}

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

// ---------- Diplomatie ----------
export const DIPLO_INTERVAL = 30; // Tage zwischen Beziehungs- und Bedrohungs-Durchläufen
export const REL_DECAY = 2; // Beziehungen nähern sich je Durchlauf um so viel der 0
export const REL_ALLY_DRIFT = 3; // Verbündete und Lehnsverhältnisse nähern sich je Durchlauf +50
export const REL_WAR_TARGET = -60; // Kriegserklärung: Angreifer ↔ Opfer
export const REL_WAR_ALLY = -30; // Angreifer ↔ Verbündete des Opfers
export const REL_WAR_NEIGHBOR = -10; // Angreifer ↔ Nachbarn des Opfers
export const REL_BREAK_ALLIANCE = -40;
export const REL_BASE_SPREAD = 20; // Grundhaltung zweier Länder zueinander: fest zwischen −20 und +20, Ziel der Drift
export const REL_ENVOY = 10; // Gesandte: freundliche Länder suchen die Nähe des Spielers, verfeindete Nachbarn verurteilen ihn
export const ENVOY_CHANCE = 0.5; // je Durchlauf (30 Tage)
export const ENVOY_RANGE = 90; // Zellen zwischen den Hauptstädten (gut 2000 km)
export const REL_COMMON_ENEMY = 2; // je Durchlauf, wenn zwei Länder denselben bedrohlichen Nachbarn haben
export const REL_IMPROVE = 20; // Beziehungen verbessern (Spielerbefehl); zweimal reicht für ein Bündnis (+25)
export const IMPROVE_COST_DAYS = 20; // kostet so viele Tage eigenes Einkommen
export const IMPROVE_COOLDOWN_DAYS = 90; // je Land, damit Gold nicht alles kauft
export const THREAT_GROWTH = 40; // Bedrohung je 100 % Wachstum durch Eroberung fremden Kerngebiets
export const THREAT_WAR = 4; // je Kriegserklärung
export const RECONQUEST_MIN_CELLS = 5; // Krieg um eigenes Kernland ab so vielen Feldern: keine Bedrohung
export const THREAT_VASSAL = 12; // je unterworfenem Vasallen
export const THREAT_DECAY_PER_YEAR = 10;
export const THREAT_LOSS_FACTOR = 0.5; // Verlust eroberten Landes senkt die Bedrohung halb so stark, wie der Gewinn sie hob
export const THREAT_NOTICE = 20; // ab hier verschlechtern sich die Beziehungen der Nachbarn
export const REPARATION_DAYS = 180; // „Land gegen Gold“: der Verlierer zahlt bis zu so viele Tage Einkommen
export const THREAT_COALITION = 50; // ab hier schließen sich Nachbarn gegen ein Land zusammen
export const MAX_ALLIANCES = 3;
// Kriegsmüdigkeit (0…1): steigt im Krieg, schneller bei besetztem Kernland, klingt im Frieden ab
export const WEARY_PER_DAY = 1 / 1000; // ~3 Jahre Krieg bis zur vollen Müdigkeit
export const WEARY_OCCUPIED_PER_DAY = 1 / 250; // zusätzlich, voll besetztes Kernland
export const WEARY_DECAY_PER_DAY = 1 / 365; // ein Jahr Frieden baut alles ab
export const WEARY_MAX_COST = 0.25; // Anteil am Einkommen bei voller Müdigkeit
export const RALLY_COST_DAYS = 45; // „Moral stärken“ kostet so viele Tage Einkommen
export const RALLY_AMOUNT = 0.3;
export const RALLY_COOLDOWN_DAYS = 90;
// Aufstände in eroberten, noch nicht eingegliederten Ländern (Prüfung alle 30 Tage)
export const REVOLT_BASE = 0.01; // Grundchance
export const REVOLT_WEARY = 0.08; // dazu je voller Kriegsmüdigkeit des Eroberers
export const REVOLT_WAR = 0.02; // dazu, solange der Eroberer Krieg führt
export const REVOLT_MIN_CELLS = 8;
export const UNREST_DAYS = 60; // so lange wird ein Aufstand vorher angekündigt
export const UNREST_GARRISON = 0.5; // so viele Armeen (in ARMY_SIZE) im Gebiet schlagen ihn nieder
// Weltereignisse
export const WORLD_EVENT_CHANCE = 0.35; // je Jahr (ab dem zweiten)
export const WORLD_EVENT_DAYS = 365;
export const WORLD_CRISIS = 0.15; // Wirtschaftskrise: −15 % Einkommen überall
export const WORLD_BOOM = 0.15; // Aufschwung: +15 % auf einem Kontinent
export const WORLD_PLAGUE_LOSS = 0.4; // Seuche: so viele Rekruten gehen sofort verloren, Nachschub halb so schnell
export const INCITE_BONUS = 0.08; // „Aufstände schüren“: zusätzliche Chance je Prüfung
export const INCITE_DAYS = 365;
export const INCITE_COST_DAYS = 90; // Tage eigenes Einkommen
export const REL_INCITE = -20;
export const REVOLT_GAP_DAYS = 240; // höchstens ein Aufstand je Eroberer in dieser Zeit // so viel Kerngebiet muss der Eroberer noch halten
// Tributforderung
export const TRIBUTE_DAYS = 120; // gefordert werden so viele Tage Einkommen (höchstens der halbe Schatz)
export const TRIBUTE_POWER_RATIO = 0.4; // gezahlt wird, wenn die eigene Verteidigung darunter liegt
export const TRIBUTE_ANSWER_DAYS = 30; // so lange hat der Spieler Zeit zu antworten
export const DEMAND_COOLDOWN_DAYS = 365; // ein Land fordert höchstens einmal im Jahr
export const REL_TRIBUTE = -30;
export const REL_TRIBUTE_REFUSED = -15;
export const THREAT_TRIBUTE = 5;
// Großprojekte
export const PROJECT_COST_DAYS = 240; // Tage Einkommen für das erste Projekt
export const PROJECT_PRICE_STEP = 0.5; // jedes weitere kostet 50 % mehr
export const PROJECT_DAYS = 365; // Bauzeit
export const PROJECT_TRADE_GAIN = 0.15; // Handelsnetz: +15 % Einkommen im Kerngebiet
export const PROJECT_FORTRESS_SIEGE = 1.5; // Festungsring: Belagerung der Hauptstadt dauert länger
export const PROJECT_ACADEMY_TECH = 0.06; // Akademie: +6 % Kampfkraft
export const PROJECT_REFORM_ADMIN = 0.5; // Verwaltungsreform: halbe Verwaltungskosten
export const PROJECT_LEVY_MANPOWER = 1.25; // Wehrreform: +25 % Rekrutenobergrenze
export const MAX_GUARANTEES = 3; // so viele Länder kann man gleichzeitig schützen
export const REL_GUARANTEE = 15; // Beziehungsgewinn beim Garantieren (und Verlust beim Zurückziehen)
export const REL_BREAK_GUARANTEE = -60; // wer ein garantiertes Land selbst angreift
export const ALLIANCE_MIN_REL = 25; // so gut müssen die Beziehungen für ein Bündnis sein (mit gemeinsamem Feind: 0)
export const TRIBUTE_SHARE = 0.2; // Anteil am Einkommen, den ein Vasall täglich abgibt
export const VASSAL_DEMAND_SCORE = 0.5; // so hoch muss die Kriegsbilanz für eine Unterwerfung sein
export const INDEPENDENCE_RATIO = 0.8; // KI-Vasall erklärt sich unabhängig ab dieser Stärke relativ zum Lehnsherrn

// ---------- Siegziele ----------
export const DOMINATION_SHARE = 0.4; // Anteil aller Länderzellen
export const DOMINATION_HOLD_DAYS = 365; // Vorherrschaft muss ein Jahr gehalten werden
export const CONTINENT_HOLD_DAYS = 90; // ein Kontinent ein Vierteljahr
export const PROSPERITY_DAYS = 3650; // 10 Jahre höchstes Einkommen in Folge
export const SURVIVAL_YEARS = 25;
export const TIME_LIMIT_YEARS = 50;

// Kriegshilfe: Gold an ein Land im Krieg, das bessert die Beziehung und stärkt es gegen seinen Gegner
export const SUBSIDY_DAYS = 60; // Tage eigenes Einkommen
export const REL_SUBSIDY = 15;
export const REL_SUBSIDY_ENEMY = -10; // beim Gegner des Empfängers
export const SUBSIDY_COOLDOWN_DAYS = 90;

// Stolz: Erzfeinde (Beziehung bis −60) verweigern Tribut oft trotz Unterlegenheit
export const TRIBUTE_PRIDE_REL = -60;
export const TRIBUTE_PRIDE_CHANCE = 0.5;
export const PAL_REL = 45; // so viel besser bleibt die Grundhaltung einer eingesetzten, befreundeten Regierung (upset.ts)
