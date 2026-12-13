// Registriert den Service Worker (public/sw.js) für Offline-Spielen, nur im fertigen Build.
export function registerOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Offline-Modus nicht verfügbar', e));
  });
}
