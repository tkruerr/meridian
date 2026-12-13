// Migrationen für Spielstände.
//
// Regel: Ändert sich das gespeicherte Format, steigt SAVE_VERSION in src/sim/state.ts um 1,
// und hier kommt ein Eintrag `migrations[alt]` dazu, der einen Stand von `alt` auf `alt + 1` hebt.
// Jede Migration ist eine reine Funktion auf dem rohen JSON-Objekt (vor loadGame).
// Zusätzlich gehört ein Beispielstand der alten Version nach tests/fixtures/saves/.

import { SAVE_VERSION } from '../sim/state';
import { SaveError } from './errors';

export type RawSave = { version: number } & Record<string, unknown>;
export type Migration = (save: RawSave) => RawSave;

export const migrations: Record<number, Migration> = {
  // Beispiel für später:
  // 1: (s) => ({ ...s, version: 2, countries: (s.countries as any[]).map((c) => ({ ...c, stability: 50 })) }),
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
