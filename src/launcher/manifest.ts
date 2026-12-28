// Beschreibung der neuesten Windows-Version (latest.json am Release "Windows-App").
// tools/build-manifest.mjs schreibt sie bei jedem Build auf main; der Launcher und das
// laufende Spiel lesen sie über die Tauri-Seite (src-tauri/src/update.rs).
import { isNewerBuild, type BuildInfo } from '../ui/update';

export type Text = { de: string; en: string };
/** Bilder für Neuigkeiten. Ältere Launcher kennen nur land, sea und air und zeigen bei allem anderen land. */
export const NEWS_IMAGES = ['land', 'sea', 'air', 'winter', 'beach', 'shield', 'desert', 'deep', 'flood', 'revolt', 'dawn', 'parade', 'defeat', 'vote', 'drop', 'launch', 'moon', 'strait', 'fort', 'city', 'ice'] as const;
export type SceneImage = (typeof NEWS_IMAGES)[number];
export interface NewsItem { id: string; date: string; image: SceneImage; title: Text; text: Text }
export interface Change { title: string; date: string; pr?: number }
export interface Manifest extends BuildInfo { news: NewsItem[]; changes: Change[] }

const isText = (v: unknown): v is Text => !!v && typeof (v as Text).de === 'string' && typeof (v as Text).en === 'string';
const isDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

/** Prüft eine geladene Beschreibung. Kaputte Einträge fallen einzeln weg, ohne Versionsangabe ist sie wertlos. */
export function parseManifest(raw: unknown): Manifest | null {
  const m = raw as Partial<Manifest> | null;
  if (!m || typeof m !== 'object' || typeof m.version !== 'string' || typeof m.build !== 'string' || !isDate(m.builtAt)) return null;
  return { version: m.version, build: m.build, builtAt: m.builtAt, news: parseNews(m.news), changes: parseChanges(m.changes) };
}

export function parseNews(raw: unknown): NewsItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((n) => n && typeof n.id === 'string' && isDate(n.date) && isText(n.title) && isText(n.text))
    .map((n) => ({ ...n, image: NEWS_IMAGES.includes(n.image) ? n.image : 'land' }))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** Mischt die Themen eines Tages: Nach „Kampagne: …“ kommt erst etwas anderes, sonst füllt ein Thema seitenweise die Karten. */
export function mixNews(list: NewsItem[], gap = 3): NewsItem[] {
  const topic = (n: NewsItem) => (n.title.de.includes(':') ? n.title.de.split(':')[0] : n.id), rest = [...list], out: NewsItem[] = [];
  while (rest.length) {
    const near = new Set(out.slice(1 - gap).map(topic)), i = rest.findIndex((n) => n.date !== rest[0].date || !near.has(topic(n)));
    out.push(...rest.splice(i < 0 || rest[i].date !== rest[0].date ? 0 : i, 1));
  }
  return out;
}

function parseChanges(raw: unknown): Change[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((c) => c && typeof c.title === 'string' && isDate(c.date)).map((c) => ({ title: c.title, date: c.date, pr: typeof c.pr === 'number' ? c.pr : undefined }));
}

export type Plan = 'current' | 'install' | 'offer';

/**
 * Was tun mit der gefundenen Version? Direkt nach einem Update (`justUpdated`) wird eine noch
 * neuere nur angeboten: Kommt ein Installer nicht durch, gäbe es sonst Neustart um Neustart.
 */
export function planUpdate(remote: BuildInfo | null, current: { build: string; builtAt: string }, auto: boolean, justUpdated: boolean): Plan {
  if (!remote || !isNewerBuild(remote, current)) return 'current';
  return auto && !justUpdated ? 'install' : 'offer';
}

/** Änderungen, die seit dem zuletzt gespielten Build dazugekommen sind. Ohne Vorgänger gilt nichts als neu. */
export function isNewSince(change: Change, since: string | null): boolean {
  const s = Date.parse(since ?? '');
  return !Number.isNaN(s) && Date.parse(change.date) > s;
}
