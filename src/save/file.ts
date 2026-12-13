// Export und Import als .meridian-Datei. Das ist die eigentliche Sicherung,
// denn Browser dürfen IndexedDB unter Umständen leeren.

import { FILE_EXTENSION, readHeader, type SaveHeader } from './format';
import type { SaveEntry, SaveStore } from './store';
import { isDesktopApp } from '../ui/platform';

export function fileNameFor(header: Pick<SaveHeader, 'name' | 'gameDate'>): string {
  const base = `${header.name} ${header.gameDate}`.replace(/[^\p{L}\p{N}\- ]+/gu, '').trim().replace(/\s+/g, '-');
  return (base || 'spielstand') + FILE_EXTENSION;
}

/**
 * Bietet einen gespeicherten Slot im Browser als Download an. In der Windows-App
 * öffnet sich stattdessen der Dialog "Speichern unter" (Befehl export_save in src-tauri/src/lib.rs).
 */
export async function exportSlot(store: SaveStore, id: string): Promise<void> {
  const bytes = await store.load(id);
  if (!bytes) throw new Error(`Spielstand ${id} nicht gefunden`);
  if (isDesktopApp()) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke<boolean>('export_save', { fileName: fileNameFor(readHeader(bytes)), data: Array.from(bytes) });
    return;
  }
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileNameFor(readHeader(bytes));
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Liest eine Datei (Dateiauswahl oder Drag-and-drop) und legt sie als neuen manuellen Slot ab.
 * Wirft SaveError, wenn es keine gültige Meridian-Datei ist. Migriert wird erst beim Laden.
 */
export async function importFile(store: SaveStore, file: Blob): Promise<SaveEntry> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const header = readHeader(bytes);
  const entry: SaveEntry = { ...header, id: `import-${Date.now().toString(36)}`, kind: 'manual', size: bytes.length };
  await store.put(entry, bytes);
  return entry;
}
