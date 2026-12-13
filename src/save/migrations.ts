// Migrationen für Spielstände.
//
// Regel: Ändert sich das gespeicherte Format, steigt SAVE_VERSION in src/sim/state.ts um 1,
// und hier kommt ein Eintrag `migrations[alt]` dazu, der einen Stand von `alt` auf `alt + 1` hebt.
// Jede Migration ist eine reine Funktion auf dem rohen JSON-Objekt (vor loadGame).
// Zusätzlich gehört ein Beispielstand der alten Version nach tests/fixtures/saves/.

import { CONTINENT_BY_TAG } from '../sim/continents';
import { SAVE_VERSION } from '../sim/state';
import { SaveError } from './errors';

export type RawSave = { version: number } & Record<string, unknown>;
export type Migration = (save: RawSave) => RawSave;

type RawCountry = Record<string, unknown> & { tag: string };

export const migrations: Record<number, Migration> = {
  // 1 → 2: Diplomatie (Beziehungen, Bedrohung, Bündnisse, Vasallen) und Siegziele.
  // Alte Stände starten neutral: alle Beziehungen 0, keine Bündnisse, Ziel „Endlos“.
  1: (s) => {
    const countries = (s.countries as RawCountry[]).map((c) => ({
      ...c,
      continent: CONTINENT_BY_TAG[c.tag] ?? 'EU',
      overlord: -1,
      threat: 0,
      foreignCells: -1, // erst messen, sonst zählten alte Eroberungen als neue Bedrohung
      nextImprove: 0,
    }));
    const n = countries.length;
    return {
      ...s,
      version: 2,
      countries,
      alliances: [],
      relations: btoa('\0'.repeat(n * n)),
      result: null,
      prosperityDays: 0,
      settings: { ...(s.settings as object), victory: { type: 'endless' } },
    };
  },
};

export function migrate(save: RawSave, target = SAVE_VERSION, table: Record<number, Migration> = migrations): RawSave {
  if (typeof save.version !== 'number' || !Number.isInteger(save.version) || save.version < 1) {
    throw new SaveError('corrupt', 'Spielstand hat keine gültige Version');
  }
  if (save.version > target) {
    throw new SaveError('newer', `Spielstand stammt aus einer neueren Version (${save.version} > ${target})`);
  }
  let s = save;
  while (s.version < target) {
    const step = table[s.version];
    if (!step) throw new SaveError('missing-migration', `Keine Migration von Version ${s.version}`);
    const from = s.version;
    s = step(s);
    if (s.version !== from + 1) {
      throw new SaveError('missing-migration', `Migration ${from} setzt version nicht auf ${from + 1}`);
    }
  }
  return s;
}
