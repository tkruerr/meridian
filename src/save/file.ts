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
  download(new Blob([bytes as BlobPart], { type: 'application/octet-stream' }), fileNameFor(readHeader(bytes)));
}
function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Speichert ein Bild: im Browser als Download, in der Windows-App über "Speichern unter" (Befehl export_picture). false: abgebrochen. */
export async function savePicture(blob: Blob, name: string): Promise<boolean> {
  if (!isDesktopApp()) { download(blob, name); return true; }
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<boolean>('export_picture', { fileName: name, data: Array.from(new Uint8Array(await blob.arrayBuffer())) });
}
const shareData = (blob: Blob, name: string): ShareData => ({ files: [new File([blob], name, { type: blob.type })] });
/** Ob das Gerät ein Bild an andere Apps geben kann (vor allem Handys). */
export function canSharePicture(blob: Blob, name: string): boolean {
  return !isDesktopApp() && typeof navigator.canShare === 'function' && navigator.canShare(shareData(blob, name));
}
export const sharePicture = (blob: Blob, name: string): Promise<void> => navigator.share(shareData(blob, name));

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
