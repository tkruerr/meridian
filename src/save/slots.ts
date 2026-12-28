// Speichern und Laden über Slots: manuelle Stände, rotierende Autosaves, Sicherungskopien vor Migrationen.

import type { GameState } from '../sim';
import { SAVE_VERSION } from '../sim/state';
import { SaveError } from './errors';
import { decodeSave, encodeSave, readHeader } from './format';
import type { SaveEntry, SaveKind, SaveStore } from './store';

export const AUTOSAVE_SLOTS = 3, KEPT_GAMES = 6; // je Partie; so viele andere Partien behalten ihren letzten Stand

export async function saveToSlot(store: SaveStore, id: string, s: GameState, name: string, kind: SaveKind = 'manual', hurry = kind === 'manual') {
  s.game ??= Date.now().toString(36) + Math.random().toString(36).slice(2, 7); // daran erkennt man später, welche Stände zusammengehören
  const { header, bytes } = await encodeSave(s, name, hurry);
  const entry: SaveEntry = { ...header, id, kind, size: bytes.length };
  await store.put(entry, bytes);
  return entry;
}

/** Kampagne: Zu Beginn jedes Kapitels bleibt ein Stand liegen, damit man von dort ein anderes Ende suchen kann. Es gibt je Kapitel nur einen, den jüngsten.
 *  Als Sicherungskopie taucht er weder unter „Fortsetzen“ noch in der Liste der Spielstände auf. */
export const chapterOf = (id: string): number => Number(/^saga-(\d)$/.exec(id)?.[1] ?? 0);
export const saveChapter = (store: SaveStore, s: GameState, ch: number) => saveToSlot(store, `saga-${ch}`, s, `Saga ${ch}`, 'backup', true);
/** Von einem Kapitel aus beginnt eine eigene Partie: Ihre Autosaves verdrängen die der alten nicht. */
export async function loadChapter(store: SaveStore, id: string) { const r = await loadFromSlot(store, id); if (r.state.saga && r.state.game) r.state.saga.root = r.state.game; delete r.state.game; return r; }
/** Der jüngste Kapitelanfang dieser Kampagne, auch wenn sie selbst schon ab einem Kapitel neu erzählt wird. */
export function lastChapter(list: readonly SaveEntry[], s: GameState): SaveEntry | undefined {
  const own = [s.game, s.saga?.root].filter(Boolean);
  return list.filter((e) => chapterOf(e.id) && chapterOf(e.id) <= (s.saga?.ch ?? 0) && own.includes(e.game)).sort((a, b) => chapterOf(b.id) - chapterOf(a.id))[0];
}

const autos = async (store: SaveStore) => (await store.list()).filter((e) => e.kind === 'auto').sort((a, b) => b.savedAt.localeCompare(a.savedAt));
/** Stände ohne Kennung stammen aus der Zeit, als alle Partien sich drei Plätze teilten. */
const gameOf = (e: SaveEntry) => e.game ?? `${e.scenarioId}:${e.player}`;

/**
 * Jede Partie hat eigene Plätze und überschreibt nur ihren ältesten. Von anderen Partien bleibt der letzte Stand liegen,
 * damit ein neues Spiel nie das alte verdrängt.
 */
export async function autosave(store: SaveStore, s: GameState, slots = AUTOSAVE_SLOTS, before?: () => void, hurry = false) {
  const all = await autos(store), own = all.filter((e) => s.game && e.game === s.game), taken = new Set(all.map((e) => e.id));
  let n = 1;
  while (taken.has(`auto-${n}`)) n++;
  const old = own[own.length - 1]?.id, target = own.length < slots ? `auto-${n}` : old!;
  before?.(); // das Spiel läuft weiter, während die Liste geladen wird: erst jetzt den laufenden Tag abschließen
  const put = (id: string) => saveToSlot(store, id, s, `Autosave ${id.slice(5)}`, 'auto', hurry);
  let entry: SaveEntry;
  try { entry = await put(target); } catch (e) {
    if (!old || old === target) throw e;
    entry = await put(old); // der Platz ist voll: dann einen eigenen älteren Stand ersetzen
  }
  const seen = new Set<string>();
  for (const e of await autos(store)) {
    if (e.game === s.game) continue;
    const g = gameOf(e);
    if (seen.has(g) || seen.size >= KEPT_GAMES) await store.delete(e.id); else seen.add(g);
  }
  return entry;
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

/** Weiterspielen: Ist der Stand beschädigt, nimmt es den nächstälteren heilen derselben Partie (`older`). Gibt es keinen, gilt der erste Fehler. */
export async function loadNewest(store: SaveStore, id: string) {
  try { return { ...await loadFromSlot(store, id), older: false }; } catch (first) {
    const all = await store.list(), bad = all.find((e) => e.id === id);
    if (!bad || !(first instanceof SaveError) || first.code !== 'corrupt') throw first;
    for (const e of all) {
      if (e.id === id || e.kind === 'backup' || e.savedAt > bad.savedAt || gameOf(e) !== gameOf(bad)) continue;
      try { return { ...await loadFromSlot(store, e.id), older: true }; } catch { /* auch dieser ist beschädigt */ }
    }
    throw first;
  }
}
