// Das Hauptmenü steht schon, während die Weltkarte noch entsteht. Wer in dieser Zeit klickt, bekommt seinen Klick, sobald alles bereit ist.

/** Merkt sich den letzten Druck auf einen Knopf in root. Der Rückgabewert beendet das Warten und löst ihn aus. */
export function holdClicks(root: HTMLElement): () => void {
  let want: HTMLElement | null = null;
  const hold = (e: Event): void => {
    const b = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-a]') : null;
    if (!b || !root.contains(b)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    want?.removeAttribute('aria-busy');
    want = b;
    b.setAttribute('aria-busy', 'true');
  };
  window.addEventListener('click', hold, true);
  return () => {
    window.removeEventListener('click', hold, true);
    if (!want) return;
    want.removeAttribute('aria-busy');
    // Das Menü kann inzwischen neu gebaut sein, etwa weil ein Spielstand gefunden wurde
    const { a, v, id } = want.dataset, now = want.isConnected ? want : [...root.querySelectorAll<HTMLElement>('[data-a]')].find((x) => x.dataset.a === a && x.dataset.v === v && x.dataset.id === id);
    now?.click();
  };
}

/** Wartet, bis der Browser das Gezeigte wirklich gemalt hat. In einem verdeckten Tab malt er nicht, dort geht es gleich weiter. */
export const painted = (): Promise<void> => new Promise((done) => {
  if (document.hidden) { done(); return; }
  const late = setTimeout(done, 200);
  requestAnimationFrame(() => setTimeout(() => { clearTimeout(late); done(); }));
});
