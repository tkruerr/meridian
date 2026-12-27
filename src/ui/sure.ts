// Zugeständnisse brauchen zwei Tipps: Der erste fragt nach, erst der zweite gilt. Ändert sich inzwischen der Preis, beginnt es von vorn.

export const SURE_MS = 8000, SURE_REST = 350; // so lange gilt die Nachfrage; ein versehentlicher Doppeltipp zählt nicht
let key = '', at = 0;

export const sureAsked = (k: string, now: number): boolean => key === k && now - at < SURE_MS;
/** Diese Schritte lassen sich nicht zurücknehmen oder kosten Stabilität und Vertrauen. */
const CMDS = new Set(['cancelTrade', 'fire', 'leagueQuit', 'default', 'breakAlliance']), ACTS = new Set(['disband', 'unally', 'independence']);
/** Angefangenes, in dem schon Gold und Zeit stecken: Grenzwall, Stützpunkt, Handelsweg, Landung, Kriegsplan, Umsturz, Ring, Werben um eine Region. „Aufgeben“ im Exil beendet sogar die Partie. */
const LOSES = /^\{"t":"(?:wall|upset|beach|prep|road|ring|hearts)".*"(?:act|id)":"drop"|^\{"t":"base".*"on":false|^\{"t":"exile","act":"quit"/;
/** Wonach ein Knopf vorher fragt; leer, wenn er sofort gilt. */
export function sureKey(d: { sure?: string; cmd?: string; a?: string; v?: string }, picked = ''): string {
  if (d.sure) return d.sure;
  if (d.cmd) return CMDS.has(/^\{"t":"(\w+)"/.exec(d.cmd)?.[1] ?? '') || LOSES.test(d.cmd) ? d.cmd : '';
  return d.a && ACTS.has(d.a) ? `${d.a}:${d.v ?? picked}` : '';
}
/** Schreibt die Nachfrage auf den Knopf, der gerade wartet. */
export function markSure(root: HTMLElement, picked: string, label: string, now: number): HTMLElement | null {
  if (now - at >= SURE_MS || !key) return null;
  for (const b of root.querySelectorAll<HTMLButtonElement>('button')) {
    if (b.dataset.sure || !b.dataset.a && !b.dataset.cmd || sureKey(b.dataset, picked) !== key) continue;
    const box = [...b.querySelectorAll('span')].find((x) => x.textContent?.trim()) ?? b, text = [...box.childNodes].find((n) => n.nodeType === 3 && n.textContent?.trim());
    if (text) text.textContent = label; else box.append(label);
    b.classList.add('asked');
    return b;
  }
  return null;
}
/** Wahr, sobald derselbe Knopf bewusst ein zweites Mal gedrückt wurde. */
export function sureTap(k: string, now: number): boolean {
  if (!sureAsked(k, now)) { key = k; at = now; return false; }
  if (now - at < SURE_REST) return false;
  key = '';
  return true;
}
