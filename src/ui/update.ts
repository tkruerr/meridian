// Erkennt, dass online eine neuere Version des Spiels liegt.
//
// Jeder Build legt version.json neben index.html (siehe vite.config.ts). Das laufende Spiel
// fragt sie beim Start, alle 15 Minuten, beim Zurückkehren in den Tab und nach dem Wiederverbinden
// ab, am Service Worker und am HTTP-Cache vorbei. Ist sie neuer, ruft es onUpdate auf; das Spiel
// zeigt dann einen Knopf "Neue Version", der speichert und neu lädt. Der Service Worker liefert
// index.html "erst Netz", nach dem Neuladen läuft also sofort die neue Version.
//
// In der Windows-App liegt version.json in der .exe selbst und ändert sich nie. Dort kommt die Angabe
// vom Release (src-tauri/src/update.rs), und der Knopf führt zurück in den Launcher, der installiert.
import { BUILD_ID, BUILD_TIME } from '../save/version';
import { invoke } from '@tauri-apps/api/core';
import { isDesktopApp } from './platform';

export interface BuildInfo { version: string; build: string; builtAt: string }

const CHECK_EVERY_MS = 15 * 60 * 1000;

/** Ist der Build online neuer als der laufende? Ältere oder gleiche Builds lösen nichts aus. */
export function isNewerBuild(remote: Partial<BuildInfo> | null | undefined, current: { build: string; builtAt: string }): boolean {
  if (!remote || typeof remote.build !== 'string' || typeof remote.builtAt !== 'string') return false;
  if (remote.build === current.build) return false;
  const r = Date.parse(remote.builtAt), c = Date.parse(current.builtAt);
  if (Number.isNaN(r)) return false;
  return Number.isNaN(c) || r > c;
}

export async function fetchBuildInfo(url = './version.json'): Promise<BuildInfo | null> {
  try {
    const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as BuildInfo) : null;
  } catch {
    return null; // offline oder lokal ohne version.json
  }
}

export function watchForUpdates(onUpdate: (info: BuildInfo) => void): void {
  if (!import.meta.env.PROD) return;
  const latest = isDesktopApp() ? () => invoke<BuildInfo>('fetch_manifest').catch(() => null) : () => fetchBuildInfo();
  let found = false;
  const check = async () => {
    if (found || !navigator.onLine) return;
    const info = await latest();
    if (info && isNewerBuild(info, { build: BUILD_ID, builtAt: BUILD_TIME })) {
      found = true;
      onUpdate(info);
    }
  };
  setTimeout(check, 10_000);
  setInterval(check, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check(); });
  window.addEventListener('online', () => void check());
}

/** Neue Version holen: im Browser neu laden, in der App zurück in den Launcher. Vorher speichern! */
export async function goToUpdate(): Promise<void> {
  if (isDesktopApp()) await invoke('open_launcher');
  else location.reload();
}
