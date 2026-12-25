// Eilmeldung: ein bewegtes Bild mit Schlagzeile für die großen Augenblicke (Krieg, gefallene Hauptstadt, Atomschlag, Frieden).
// Liegt außerhalb von #ui, damit der Neuaufbau der Oberfläche die Szene nicht unterbricht.

import { Scene, type SceneKind } from '../render/scenes';

export interface Bulletin { scene: SceneKind; title: string; text: string; flags: string; bad: boolean }
const SHOW_MS = 7500;

const el = Object.assign(document.createElement('div'), { className: 'bulletin', hidden: true });
el.setAttribute('role', 'status');
const queue: Bulletin[] = [];
let raf = 0, until = 0, scene: Scene | null = null;

export function mountBulletin(closeLabel: () => string, closeIcon: string): void {
  document.body.append(el);
  el.addEventListener('click', () => next());
  el.dataset.icon = closeIcon;
  label = closeLabel;
}
let label = () => '';

/** hold: solange true, bleibt die Meldung stehen (das Spiel ist angehalten). */
let hold = () => false;
export const bulletinHold = (f: () => boolean) => { hold = f; };

export function showBulletin(b: Bulletin): void {
  if (queue.length >= 3) return; // in einem Weltkrieg nicht mit Meldungen überhäufen
  queue.push(b);
  if (el.hidden) next();
}
export function clearBulletins(): void { queue.length = 0; next(); }

function next(): void {
  cancelAnimationFrame(raf);
  const b = queue.shift();
  el.hidden = !b;
  scene = null;
  if (!b) return;
  el.className = `bulletin${b.bad ? ' badnews' : ''}`;
  el.innerHTML = `<canvas></canvas><div><span class="flags">${b.flags}</span><h2></h2><p></p></div><button></button>`;
  el.querySelector('h2')!.textContent = b.title;
  el.querySelector('p')!.textContent = b.text;
  const x = el.querySelector('button')!;
  x.innerHTML = el.dataset.icon ?? ''; x.setAttribute('aria-label', label());
  const cv = el.querySelector('canvas')!, k = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d')!;
  const t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  until = t0 + SHOW_MS;
  let last = 0;
  const loop = (now: number) => {
    if (hold()) until = Math.max(until, now + 2500);
    if (now > until) { next(); return; }
    raf = requestAnimationFrame(loop);
    // Solange ein Fenster die Meldung verdeckt, hat sie keine Größe: Sie wartet und zeichnet erst danach
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) { until = Math.max(until, now + SHOW_MS); return; }
    if (now - last < 30 || (still && last)) return;
    last = now;
    if (!scene) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); scene = new Scene(b.scene, w, h, k, 0.8, 0.72); }
    c.setTransform(k, 0, 0, k, 0, 0);
    scene.draw(c, 5 + (now - t0) / 1000);
  };
  raf = requestAnimationFrame(loop);
}
