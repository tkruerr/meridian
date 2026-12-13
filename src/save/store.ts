// Ablage für Spielstände. Die Schnittstelle ist bewusst klein, damit eine spätere
// Desktop-Version (Tauri/Electron) sie mit echten Dateien umsetzen kann.

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SaveHeader } from './format';

export type SaveKind = 'manual' | 'auto' | 'backup';

export interface SaveEntry extends SaveHeader {
  id: string;
  kind: SaveKind;
  size: number; // Byte
}

export interface SaveStore {
  list(): Promise<SaveEntry[]>; // neueste zuerst
  get(id: string): Promise<SaveEntry | undefined>;
  load(id: string): Promise<Uint8Array | undefined>;
  put(entry: SaveEntry, bytes: Uint8Array): Promise<void>;
  delete(id: string): Promise<void>;
}

export const DB_NAME = 'meridian-saves'; // eindeutig, weil sich Spiele auf itch.io eine Herkunft teilen können

interface SaveDB extends DBSchema {
  index: { key: string; value: SaveEntry };
  data: { key: string; value: Uint8Array };
}

export class IdbSaveStore implements SaveStore {
  private db: Promise<IDBPDatabase<SaveDB>>;

  constructor(name = DB_NAME) {
    this.db = openDB<SaveDB>(name, 1, {
      upgrade(db, oldVersion) {
        // Schema-Änderungen der Datenbank hier je Version ergänzen.
        if (oldVersion < 1) {
          db.createObjectStore('index', { keyPath: 'id' });
          db.createObjectStore('data');
        }
      },
    });
  }

  async list() {
    const all = await (await this.db).getAll('index');
    return all.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  }

  async get(id: string) {
    return (await this.db).get('index', id);
  }

  async load(id: string) {
    return (await this.db).get('data', id);
  }

  async put(entry: SaveEntry, bytes: Uint8Array) {
    const tx = (await this.db).transaction(['index', 'data'], 'readwrite');
    await Promise.all([tx.objectStore('data').put(bytes, entry.id), tx.objectStore('index').put(entry), tx.done]);
  }

  async delete(id: string) {
    const tx = (await this.db).transaction(['index', 'data'], 'readwrite');
    await Promise.all([tx.objectStore('data').delete(id), tx.objectStore('index').delete(id), tx.done]);
  }
}

/** Bittet den Browser, die Daten nicht bei Platzmangel zu löschen. Nach dem ersten Speichern aufrufen. */
export async function requestPersistence(): Promise<boolean> {
  const sm = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  if (!sm?.persist) return false;
  if (await sm.persisted?.()) return true;
  try {
    return await sm.persist();
  } catch {
    return false;
  }
}
