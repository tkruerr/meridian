// Läuft das Spiel als Windows-App (Tauri, siehe src-tauri/) statt im Browser?
// Tauri setzt dieses Objekt vor dem ersten Skript in jedes Fenster.
export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/** Vollbild umschalten: in der App über das Fenster, im Browser über die Fullscreen-API. */
export async function toggleFullscreen(): Promise<void> {
  try {
    if (isDesktopApp()) {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const w = getCurrentWindow();
      await w.setFullscreen(!(await w.isFullscreen()));
    } else if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (e) { console.warn('Vollbild nicht möglich', e); }
}
