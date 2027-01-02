// Nach der Niederlage nur noch zuschauen: Was dem Spieler gehörte oder auf ihn wartete, gibt es ohne ihn nicht mehr.

import { markGiven, type GameState } from '../sim';

type Must = { [K in keyof GameState]-?: Record<never, never> extends Pick<GameState, K> ? never : K }[keyof GameState];
// Pflichtfelder hat jede Partie. Fehlt hier ein neues, meldet es die Typprüfung.
const MUST: Record<Must, 1> = {
  version: 1, scenarioId: 1, startDate: 1, W: 1, H: 1, day: 1, rng: 1, terrain: 1, landCells: 1, owner: 1, core: 1, pop: 1, cellIncome: 1, countries: 1, stats: 1, armies:
  1, nextArmyId: 1, wars: 1, truces: 1, alliances: 1, relations: 1, warMatrix: 1, accessMatrix: 1, result: 1, prosperityDays: 1, player: 1, settings: 1, events: 1,
  ownerVersion: 1, warVersion: 1,
};
// Dazu gehört zur Welt, was alle Länder betrifft. Alles Übrige ist Sache des Spielers (Regierung, Vorhaben, Fragen, Chronik) und geht mit ihm.
const WORLD = ['expo', 'patents', 'leagues', 'guarantees', 'straits', 'spaceWinner', 'relSeed', 'relief', 'settled', 'cities', 'deposits', 'trades', 'loans', 'market', 'council', 'resolutions', 'era', 'calm', 'tributeDemands', 'crisis',
  'lastCrisis', 'worldEvent', 'treaties', 'ultimata', 'claims', 'replay', 'heartsWorld', 'cold'] as const satisfies readonly (keyof GameState)[];
/** Termine (…Next, next…) bleiben, sonst stünde alles auf einmal an. */
const stays = (k: string): boolean => k in MUST || (WORLD as readonly string[]).includes(k) || /Next$|^next/.test(k);
function dropOwn(s: GameState): void {
  for (const k of Object.keys(s) as (keyof GameState)[]) if (!stays(k)) delete (s as Partial<GameState>)[k];
}

/** Macht aus der Partie eine Welt ohne Spieler. */
export function watchOnly(s: GameState): void {
  // Kredite der anderen laufen weiter, die des Spielers gehen mit ihm
  s.loans = s.loans?.filter((l) => l.a !== s.player && l.b !== s.player);
  if (!s.loans?.length) delete s.loans;
  s.player = -1;
  dropOwn(s);
}

/** Aus dem Zuschauen heraus ein Land übernehmen, wie es gerade dasteht. */
export function takeOver(s: GameState, c: number): boolean {
  if (s.player >= 0 || !s.countries[c]?.alive) return false;
  dropOwn(s);
  if (s.settings.victory.type === 'campaign') delete s.settings.asks; // die Kampagne hatte die Fragen abgestellt
  s.settings.victory = { type: 'endless' };
  s.result = null; s.prosperityDays = 0;
  s.player = c;
  s.history = [s.day, s.stats[c].cells, Math.round(s.stats[c].income * 100), Math.round(s.stats[c].armyStrength / 1000)];
  markGiven(s);
  return true;
}
