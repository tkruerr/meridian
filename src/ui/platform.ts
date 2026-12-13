// Läuft das Spiel als Windows-App (Tauri, siehe src-tauri/) statt im Browser?
// Tauri setzt dieses Objekt vor dem ersten Skript in jedes Fenster.
export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}
