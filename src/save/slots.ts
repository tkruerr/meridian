// Speichern und Laden über Slots: manuelle Stände, rotierende Autosaves, Sicherungskopien vor Migrationen.

import type { GameState } from '../sim';
import { SAVE_VERSION } from '../sim/state';
import { SaveError } from './errors';
import { decodeSave, encodeSave, readHeader } from './format';
import type { SaveEntry, SaveKind, SaveStore } from './store';

export const AUTOSAVE_SLOTS = 3;

export async function saveToSlot(store: SaveStore, id: string, s: GameState, name: string, kind: SaveKind = 'manual', hurry = kind === 'manual') {
  const { header, bytes } = await encodeSave(s, name, hurry);
  const entry: SaveEntry = { ...header, id, kind, size: bytes.length };
  await store.put(entry, bytes);
  return entry;
}

/** Schreibt in den ältesten der Autosave-Slots auto-1 … auto-N. */
export async function autosave(store: SaveStore, s: GameState, slots = AUTOSAVE_SLOTS, before?: () => void, hurry = false) {
  const ids = Array.from({ length: slots }, (_, i) => `auto-${i + 1}`);
  const existing = new Map((await store.list()).filter((e) => e.kind === 'auto').map((e) => [e.id, e.savedAt]));
  const target = ids.find((id) => !existing.has(id)) ?? ids.reduce((a, b) => (existing.get(a)! <= existing.get(b)! ? a : b));
  before?.(); // das Spiel läuft weiter, während die Liste geladen wird: erst jetzt den laufenden Tag abschließen
  return saveToSlot(store, target, s, `Autosave ${target.slice(5)}`, 'auto', hurry);
}

/**
 * Lädt einen Slot. Musste der Stand migriert werden, bleibt die alte Fassung einmalig
 * als Kopie `<id>@v<alt>` liegen, bevor der Slot je überschrieben wird.
 */
export async function loadFromSlot(store: SaveStore, id: string) {
  const bytes = await store.load(id);
  if (!bytes) throw new SaveError('not-found', `Spielstand ${id} nicht gefunden`);
  const header = readHeader(bytes);
  if (header.saveVersion < SAVE_VERSION) {
    const backupId = `${id}@v${header.saveVersion}`;
    if (!(await store.get(backupId))) {
      await store.put({ ...header, id: backupId, kind: 'backup', size: bytes.length }, bytes);
    }
  }
  return decodeSave(bytes);
}
