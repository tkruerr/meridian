// Warum geht das nicht? Wer einen grauen Knopf antippt, bekommt den Grund in einer Sprechblase direkt daneben.
// Der Grund steht in data-why, sonst im Tooltip des Knopfes.
// Mit dem Finger gibt es keine Tooltips: Gedrückt halten zeigt sie an jedem Knopf, ein Antippen an allem, was selbst nichts tut.

export const WHY_MS = 4200, HOLD_MS = 420;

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

function show(b: HTMLElement, text: string): void {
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
  let from: { x: number; y: number } | null = null, hold = 0, held = false;
  const at = (x: number, y: number): HTMLElement | null => { const e = document.elementFromPoint(x, y)?.closest<HTMLElement>('button,a,input,select,label,summary,[title]'); return e && ui.contains(e) && (e.offsetHeight ?? 0) < 200 ? e : null; }; // große Flächen erklären nichts Bestimmtes
  const drop = () => { from = null; clearTimeout(hold); };
  window.addEventListener('pointerdown', (e) => {
    hide(); from = { x: e.clientX, y: e.clientY }; held = false; clearTimeout(hold);
    if (e.pointerType !== 'touch') return;
    hold = window.setTimeout(() => {
      const b = from && at(from.x, from.y), text = b ? whyText(b as HTMLButtonElement) : '';
      if (b && text) { held = true; from = null; show(b, text); }
    }, HOLD_MS);
  }, true);
  window.addEventListener('pointermove', (e) => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) clearTimeout(hold); }, { capture: true, passive: true });
  window.addEventListener('pointercancel', drop, true);
  // Wer nur nachlesen wollte, löst beim Loslassen nichts aus
  window.addEventListener('click', (e) => { if (!held) return; held = false; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  window.addEventListener('wheel', hide, { capture: true, passive: true });
  window.addEventListener('pointerup', (e) => {
    const start = from;
    drop();
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return; // gewischt, nicht getippt
    const b = at(e.clientX, e.clientY), grey = b instanceof HTMLButtonElement && b.disabled;
    if (!b || !(grey || (e.pointerType === 'touch' && !b.matches('button,a,input,select,label,summary')))) return;
    const text = whyText(b as HTMLButtonElement);
    if (text) { show(b, text); if (grey) sound(); }
  }, true);
}
