/**
 * „Nur die Karte“: blendet die ganze Oberfläche aus, damit man die Welt in Ruhe anschauen kann. Das Spiel läuft weiter.
 * Zurück geht es mit dem Knopf unten, mit Esc oder K und von selbst, sobald eine Entscheidung wartet oder das Spiel anhält.
 */
let bar: HTMLElement | null = null;

export const bareOn = (): boolean => document.body.classList.contains('bare');

export function setBare(on: boolean, ui: HTMLElement, back = ''): void {
  if (on === bareOn()) return;
  document.body.classList.toggle('bare', on);
  ui.inert = on; // ausgeblendete Knöpfe sollen auch mit der Tastatur nicht erreichbar sein
  bar?.remove(); bar = null;
  if (!on) return;
  bar = Object.assign(document.createElement('div'), { className: 'barebar' });
  bar.innerHTML = back;
  bar.querySelector('button')?.addEventListener('click', () => setBare(false, ui));
  document.body.append(bar);
}
