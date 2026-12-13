// Registriert den Service Worker (public/sw.js) für Offline-Spielen, nur im fertigen Build.
// In der Windows-App nicht nötig: dort liegen alle Dateien ohnehin in der .exe.
import { isDesktopApp } from './platform';

export function registerOffline(): void {
  if (!import.meta.env.PROD || isDesktopApp() || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Offline-Modus nicht verfügbar', e));
  });
}
