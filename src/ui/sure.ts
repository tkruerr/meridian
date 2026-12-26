// Zugeständnisse brauchen zwei Tipps: Der erste fragt nach, erst der zweite gilt. Ändert sich inzwischen der Preis, beginnt es von vorn.

export const SURE_MS = 8000, SURE_REST = 350; // so lange gilt die Nachfrage; ein versehentlicher Doppeltipp zählt nicht
let key = '', at = 0;

export const sureAsked = (k: string, now: number): boolean => key === k && now - at < SURE_MS;
/** Wahr, sobald derselbe Knopf bewusst ein zweites Mal gedrückt wurde. */
export function sureTap(k: string, now: number): boolean {
  if (!sureAsked(k, now)) { key = k; at = now; return false; }
  if (now - at < SURE_REST) return false;
  key = '';
  return true;
}
