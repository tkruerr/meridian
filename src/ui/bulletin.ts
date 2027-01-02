// Eilmeldung: ein bewegtes Bild mit Schlagzeile für die großen Augenblicke (Krieg, gefallene Hauptstadt, Atomschlag, Frieden).
// Liegt außerhalb von #ui, damit der Neuaufbau der Oberfläche die Szene nicht unterbricht.

import { Scene, type SceneKind } from '../render/scenes';
import { enqueue, joinAwards, readMs } from './notices';

export interface Bulletin { scene: SceneKind; title: string; text: string; flags: string; bad: boolean; /** Thema: eine neue Meldung dazu löst die alte ab */ sub?: string; /** kann warten: Orden */ late?: boolean; /** Kennungen der Orden auf dieser Meldung */ awards?: readonly string[]; /** Datum des Ereignisses, steht dabei, wenn die Meldung warten musste */ date?: string; /** Ort zum Hinsehen: Klick auf die Meldung fährt dorthin, sie bleibt dabei stehen */ go?: () => void; /** Aufschrift des Knopfs, wenn es nicht auf die Karte geht */ goText?: string }

const el = Object.assign(document.createElement('div'), { className: 'bulletin', hidden: true });
el.setAttribute('role', 'status');
const queue: Bulletin[] = [];
let raf = 0, left = 0, full = 1, over = false, scene: Scene | null = null, now: Bulletin | undefined;

export function mountBulletin(closeLabel: () => string, closeIcon: string, nextLabel: (n: number) => string, showLabel: () => string, showIcon: string): void {
  document.body.append(el);
  // Nur die Knöpfe schließen: Ein Klick, der eigentlich der Karte galt, soll keine Meldung kosten
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (b?.dataset.b === 'all') clearBulletins(); else if (now?.go && (!b || b.dataset.b === 'show')) now.go(); else if (b) next();
  });
  // Wer mit der Maus darauf bleibt, liest noch
  el.addEventListener('pointerenter', (e) => { over = e.pointerType === 'mouse'; });
  el.addEventListener('pointerleave', () => { over = false; });
  el.dataset.icon = closeIcon;
  label = closeLabel;
  more = nextLabel; look = showLabel; pin = showIcon;
}
let look = () => '', pin = '', label = () => '', more = (_n: number) => '';

/** hold: solange true, bleibt die Meldung stehen (das Spiel ist angehalten). */
let hold = () => false;
export const bulletinHold = (f: () => boolean) => { hold = f; };

/** Baut aus mehreren Orden eine Meldung. */
let join: ((ids: string[]) => Bulletin) | undefined;
export const bulletinAwards = (f: (ids: string[]) => Bulletin) => { join = f; };
const wait = (b: Bulletin): void => { if (!join || !joinAwards(queue, b, join)) enqueue(queue, b); };

export function showBulletin(b: Bulletin): void {
  if (!el.hidden && b.sub && b.sub === now?.sub) { queue.unshift(b); next(); return; } // die offene Meldung ist überholt
  if (!el.hidden && now?.late && !b.late) { const was = now, seen = left < full / 2; queue.unshift(b); next(); if (!seen) wait(was); syncMore(); return; } // der Orden kommt danach noch einmal, wenn er kaum zu sehen war
  if (!el.hidden && b.date) b = { ...b, text: `${b.date}: ${b.text}` }; // bis sie drankommt, ist die Zeit weitergelaufen
  wait(b);
  if (el.hidden) next(); else syncMore();
}
/** Zu diesem Thema gibt es Neueres (etwa einen Film vom Friedensschluss): die alte Meldung weg. */
export function dropBulletin(sub: string, waiting = false): void { // waiting: nur, was noch nicht zu sehen ist
  if (!sub) return;
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].sub === sub) queue.splice(i, 1);
  if (!waiting && !el.hidden && now?.sub === sub) next(); else syncMore();
}
export function clearBulletins(): void { queue.length = 0; next(); }

/** „Weiter (2)“ zeigt, dass noch etwas kommt. */
function syncMore(): void {
  const b = el.querySelector<HTMLButtonElement>('.more');
  if (b) { b.hidden = !queue.length; b.textContent = more(queue.length); }
}

function next(): void {
  cancelAnimationFrame(raf);
  const b = now = queue.shift();
  el.hidden = !b;
  scene = null;
  if (!b) return;
  el.className = `bulletin${b.bad ? ' badnews' : ''}${b.go ? ' goes' : ''}`;
  el.innerHTML = `<canvas></canvas><div><span class="flags">${b.flags}</span><h2></h2><p></p></div><button data-b="all"></button><button class="more"></button>${b.go ? '<button class="show" data-b="show"></button>' : ''}<i class="time"></i>`;
  el.querySelector('h2')!.textContent = b.title;
  el.querySelector('p')!.textContent = b.text;
  if (b.go) { // am Rechner ein eigener Knopf, auf schmalen Meldungen die Nadel am Titel
    const g = el.querySelector('.show')!; g.innerHTML = pin; g.append(b.goText ?? look());
    el.querySelector('h2')!.insertAdjacentHTML('beforeend', pin);
  }
  syncMore();
  const bar = el.querySelector<HTMLElement>('.time')!, total = readMs(b);
  const x = el.querySelector('button')!;
  x.innerHTML = el.dataset.icon ?? ''; x.setAttribute('aria-label', label());
  const cv = el.querySelector('canvas')!, k = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d')!;
  const t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  left = full = total;
  let last = 0, before = t0;
  const loop = (at: number) => {
    if (at - last < 30) { raf = requestAnimationFrame(loop); return; } // 30-mal je Sekunde reicht, auch fürs Messen
    last = at;
    const w = cv.clientWidth, h = cv.clientHeight, dt = Math.min(250, Math.max(0, at - before));
    before = at;
    // Die Uhr steht, solange das Spiel angehalten ist, jemand darauf zeigt oder ein Fenster die Meldung verdeckt
    if (!hold() && !over && w && h && getComputedStyle(el).visibility !== 'hidden') left -= dt;
    if (left <= 0) { next(); return; }
    raf = requestAnimationFrame(loop);
    if (!w || !h) return;
    if (still && scene) return;
    bar.style.transform = `scaleX(${left / total})`;
    if (!scene) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); scene = new Scene(b.scene, w, h, k, 0.8, 0.72); }
    c.setTransform(k, 0, 0, k, 0, 0);
    scene.draw(c, 5 + (at - t0) / 1000);
  };
  raf = requestAnimationFrame(loop);
}
