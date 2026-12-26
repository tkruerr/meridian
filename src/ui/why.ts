// Warum geht das nicht? Wer einen grauen Knopf antippt, bekommt den Grund in einer Sprechblase direkt daneben.
// Der Grund steht in data-why, sonst im Tooltip des Knopfes.

export const WHY_MS = 4200;

/** Text für die Blase; leer, wenn der Knopf nichts Neues zu sagen hat. */
export function whyText(b: { dataset: { why?: string }; title: string; textContent: string | null }): string {
  const text = (b.dataset.why || b.title || '').trim();
  return text && !(b.textContent ?? '').includes(text) ? text[0].toLocaleUpperCase() + text.slice(1) : '';
}

/** Lage der Blase: über dem Knopf, sonst darunter, immer ganz im Bild. `tip` ist die Stelle des Pfeils ab dem linken Rand. */
export function whySpot(b: { left: number; top: number; bottom: number; width: number }, w: number, h: number, vw: number, vh: number): { x: number; y: number; below: boolean; tip: number } {
  const mid = b.left + b.width / 2, x = Math.max(8, Math.min(vw - w - 8, mid - w / 2)), below = b.top - h - 10 < 8;
  return { x, y: below ? Math.min(vh - h - 8, b.bottom + 10) : b.top - h - 10, below, tip: Math.max(14, Math.min(w - 14, mid - x)) };
}

let box: HTMLElement | null = null, timer = 0;
const hide = (): void => { if (box) box.hidden = true; clearTimeout(timer); };

function show(b: HTMLButtonElement, text: string): void {
  if (!box) { box = document.createElement('div'); box.className = 'whytip'; box.setAttribute('role', 'status'); document.body.append(box); }
  box.hidden = false;
  box.textContent = text;
  const q = whySpot(b.getBoundingClientRect(), box.offsetWidth, box.offsetHeight, innerWidth, innerHeight);
  box.style.left = `${q.x}px`; box.style.top = `${q.y}px`; box.style.setProperty('--tip', `${q.tip}px`);
  box.classList.toggle('below', q.below);
  box.getAnimations().forEach((a) => { a.cancel(); a.play(); });
  clearTimeout(timer);
  timer = window.setTimeout(hide, WHY_MS + text.length * 25);
}

/** Graue Knöpfe lösen kein Klick-Ereignis aus. Deshalb zählt das Loslassen an derselben Stelle. */
export function bindWhy(ui: HTMLElement, sound: () => void): void {
  let from: { x: number; y: number } | null = null;
  window.addEventListener('pointerdown', (e) => { hide(); from = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener('pointercancel', () => { from = null; }, true);
  window.addEventListener('wheel', hide, { capture: true, passive: true });
  window.addEventListener('pointerup', (e) => {
    const start = from;
    from = null;
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return; // gewischt, nicht getippt
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('button');
    if (!b?.disabled || !ui.contains(b)) return;
    const text = whyText(b);
    if (text) { show(b, text); sound(); }
  }, true);
}
