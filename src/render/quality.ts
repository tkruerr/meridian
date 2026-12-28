// Grafikstufe: 2 voll, 1 geringere Auflösung, 0 einfache Zeichnung, darunter (-1) auch ohne Städtebilder, Flüsse, Straßen und Wald. „auto“ misst die Bildzeiten und geht bei Bedarf eine Stufe zurück.

export type GfxMode = 'auto' | 'high' | 'low';
export const GFX_MODES: readonly GfxMode[] = ['auto', 'high', 'low'];
const KEY = 'meridian.gfx', KEY_AUTO = 'meridian.gfxLevel', KEY_AT = 'meridian.gfxAt';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ohne Speicher gilt es nur bis zum Schließen */ } };

let mode: GfxMode = GFX_MODES.find((m) => m === read(KEY)) ?? 'auto';
const BARE = -1, RETRY = 7 * 86_400_000;
/** Stufe vom letzten Mal. Vielleicht war das Gerät damals nur beschäftigt: Nach einer Woche versucht es das Spiel eine Stufe höher, die Messung nimmt sie notfalls wieder zurück. */
export function startLevel(saved: string | null, at: string | null, now: number): number {
  const v = saved !== null && ['-1', '0', '1'].includes(saved) ? Number(saved) : 2;
  return v < 2 && now - Number(at ?? 0) > RETRY ? v + 1 : v;
}
const saved = read(KEY_AUTO);
let auto = startLevel(saved, read(KEY_AT), Date.now());
const keepAuto = (): void => { write(KEY_AUTO, String(auto)); write(KEY_AT, String(Date.now())); };
if (saved !== null && String(auto) !== saved) keepAuto();
let changed: () => void = () => {};

export const gfxMode = (): GfxMode => mode;
export const gfxLevel = (): number => (mode === 'high' ? 2 : mode === 'low' ? 0 : Math.max(0, auto));
/** Auch das ruhige Beiwerk weglassen? Von Hand gewählte einfache Grafik soll so schnell wie möglich sein. */
export const gfxBare = (): boolean => mode === 'low' || (mode === 'auto' && auto === BARE);
export function onGfx(f: () => void): void { changed = f; }
export function setGfx(m: GfxMode): void {
  mode = m;
  write(KEY, m);
  if (m === 'auto') { auto = 2; keepAuto(); times.length = sum = slowRuns = 0; } // wer „automatisch“ neu wählt, bekommt eine neue Messung
  changed();
}

const SAMPLES = 90, SLOW_MS = 25; // unter rund 40 Bildern je Sekunde gilt das Gerät als überfordert
const ENOUGH_MS = 4000, FEW = 6; // langsame Geräte müssen nicht erst 90 Bilder abwarten: vier Sekunden mit mindestens sechs Bildern genügen
const CRAWL_MS = 120; // unter acht Bildern je Sekunde gleich auf die einfachste Stufe
const GAP_MS = 4000; // längere Lücken: Fenster war verdeckt oder angehalten
const times: number[] = [];
let slowRuns = 0, last = 0, sum = 0;

/** Mittlere Bildzeit ohne Ausreißer; einzelne lange Bilder (Speichern, Ladepausen) zählen so nicht. */
export function median(v: readonly number[]): number { return [...v].sort((a, b) => a - b)[v.length >> 1] ?? 0; }

/** Einmal je gezeichnetem Bild aufrufen; skip lässt ein Bild aus der Messung. */
export function gfxFrame(now: number, skip = false): void {
  const dt = now - last;
  last = now;
  if (skip || mode !== 'auto' || auto === BARE || dt <= 0 || dt > GAP_MS) return;
  times.push(dt); sum += dt;
  if (times.length < SAMPLES && (times.length < FEW || sum < ENOUGH_MS)) return;
  const mid = median(times);
  slowRuns = mid > SLOW_MS ? slowRuns + 1 : 0;
  times.length = sum = 0;
  if (slowRuns < 2) return; // erst nach zwei langsamen Messungen hintereinander
  slowRuns = 0;
  auto = mid > CRAWL_MS ? BARE : auto - 1;
  keepAuto();
  changed();
}
