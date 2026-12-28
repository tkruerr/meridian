// Dateiformat eines Spielstands (gleich für IndexedDB und exportierte .meridian-Dateien):
//
//   "MRDN"  4 Byte Kennung
//   u32 LE  Länge des Kopfs in Byte
//   Kopf    JSON (UTF-8), siehe SaveHeader
//   Inhalt  gzip(JSON aus saveGame)
//
// Der Kopf ist unkomprimiert, damit Ladeliste und Import ihn lesen können, ohne den
// ganzen Stand zu entpacken. Die Prüfsumme (SHA-256) gilt für den komprimierten Inhalt.

import { dateOf, loadGame, saveGameParts, type GameState } from '../sim';
import { SaveError } from './errors';
import { migrate, type RawSave } from './migrations';
import { GAME_VERSION } from './version';

export const FILE_FORMAT = 1;
export const FILE_EXTENSION = '.meridian';
const MAGIC = [0x4d, 0x52, 0x44, 0x4e]; // "MRDN"

export interface SaveHeader {
  format: number;
  saveVersion: number;
  gameVersion: string;
  name: string;
  savedAt: string; // ISO-Zeitpunkt (echte Zeit)
  gameDate: string; // Datum im Spiel, z. B. "2031-05-14"
  scenarioId: string;
  player: string | null; // Länderkürzel des Spielers, null = Zuschauer
  game?: string; // Kennung der Partie, gleich in allen ihren Ständen
  checksum: string; // SHA-256 (hex) des komprimierten Inhalts
}

const enc = new TextEncoder();
const dec = new TextDecoder();

async function pipe(data: Uint8Array | string[], stream: CompressionStream | DecompressionStream, rest?: () => Promise<void> | void): Promise<Uint8Array> {
  // Stücke wandern einzeln in den Packer, statt vorher zu einem einzigen großen Text zu werden
  let i = 0;
  const from = Array.isArray(data) ? new ReadableStream<BufferSource>({ async pull(c) { await rest?.(); if (i < data.length) c.enqueue(enc.encode(data[i++])); else c.close(); } }, { highWaterMark: 0 }) : new Blob([data as BlobPart]).stream();
  const out = from.pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export const gzip = (data: Uint8Array | string[], rest?: () => Promise<void> | void) => pipe(data, new CompressionStream('gzip'), rest);
export const gunzip = (data: Uint8Array) => pipe(data, new DecompressionStream('gzip'));

async function sha256(data: Uint8Array): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', data as BufferSource));
  return Array.from(h, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Gibt dem Spiel zwischendurch ein Bild frei, wenn gerade zu viel Zeit am Stück verbraucht wurde. Im Hintergrund wird ohne Pause gespeichert, denn der Browser kann die Seite dort jederzeit anhalten. */
function breather(): () => Promise<void> | void {
  let since = performance.now();
  return () => {
    if (performance.now() - since < 5 || typeof document === 'undefined' || document.visibilityState === 'hidden') return;
    return new Promise((ok) => setTimeout(() => { since = performance.now(); ok(); }));
  };
}

/** `hurry`: Jemand wartet auf das Ergebnis. Dann ohne Atempausen, denn jede kostet ein ganzes Bild und auf langsamen Geräten zusammen Sekunden. */
export async function encodeSave(s: GameState, name: string, hurry = false): Promise<{ header: SaveHeader; bytes: Uint8Array }> {
  // Alles Zustandsabhängige synchron erfassen, bevor gewartet wird: das Spiel läuft beim Autosave weiter.
  const rest = hurry ? () => {} : breather(), packing = saveGameParts(s, rest), saveVersion = s.version;
  const meta = {
    gameDate: dateOf(s),
    scenarioId: s.scenarioId,
    player: s.player >= 0 ? (s.countries[s.player]?.tag ?? null) : null,
    ...(s.game ? { game: s.game } : {}),
  };
  const payload = await gzip(await packing, rest);
  const header: SaveHeader = {
    format: FILE_FORMAT,
    saveVersion,
    gameVersion: GAME_VERSION,
    name,
    savedAt: new Date().toISOString(),
    ...meta,
    checksum: await sha256(payload),
  };
  const head = enc.encode(JSON.stringify(header));
  const bytes = new Uint8Array(8 + head.length + payload.length);
  bytes.set(MAGIC, 0);
  new DataView(bytes.buffer).setUint32(4, head.length, true);
  bytes.set(head, 8);
  bytes.set(payload, 8 + head.length);
  return { header, bytes };
}

function split(bytes: Uint8Array): { header: SaveHeader; payload: Uint8Array } {
  if (bytes.length < 8 || MAGIC.some((b, i) => bytes[i] !== b)) {
    throw new SaveError('not-a-save', 'Keine Meridian-Spielstanddatei');
  }
  const len = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true);
  if (8 + len > bytes.length) throw new SaveError('corrupt', 'Spielstand ist abgeschnitten');
  let header: SaveHeader;
  try {
    header = JSON.parse(dec.decode(bytes.subarray(8, 8 + len)));
  } catch {
    throw new SaveError('corrupt', 'Kopf des Spielstands ist unlesbar');
  }
  if (header.format > FILE_FORMAT) {
    throw new SaveError('newer', 'Spielstand-Datei stammt aus einer neueren Version');
  }
  return { header, payload: bytes.subarray(8 + len) };
}

/** Liest nur den Kopf, ohne zu entpacken (für Ladeliste und Import-Vorschau). */
export function readHeader(bytes: Uint8Array): SaveHeader {
  return split(bytes).header;
}

/** Prüft, entpackt, migriert und lädt einen Spielstand. */
export async function decodeSave(bytes: Uint8Array): Promise<{ header: SaveHeader; state: GameState; migrated: boolean }> {
  const { header, payload } = split(bytes);
  if ((await sha256(payload)) !== header.checksum) {
    throw new SaveError('corrupt', 'Prüfsumme stimmt nicht, der Spielstand ist beschädigt');
  }
  let raw: RawSave;
  try {
    raw = JSON.parse(dec.decode(await gunzip(payload)));
  } catch {
    throw new SaveError('corrupt', 'Inhalt des Spielstands ist unlesbar');
  }
  const from = raw.version;
  const current = migrate(raw);
  let state: GameState;
  try {
    // loadGame erwartet JSON; der Umweg über stringify hält src/sim unverändert.
    state = loadGame(JSON.stringify(current));
  } catch (e) {
    throw new SaveError('corrupt', `Spielstand passt nicht zum Spiel: ${(e as Error).message}`);
  }
  return { header, state, migrated: current.version !== from };
}
