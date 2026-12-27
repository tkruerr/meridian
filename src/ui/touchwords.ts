// Am Handy wird getippt, nicht geklickt. Die Texte sind für die Maus geschrieben; hier wird das Wort ausgetauscht.

/** Geräte, die nur mit dem Finger bedient werden. */
export const touchUI = (): boolean => { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch { return false; } };

const SWAP: [RegExp, string][] = [
  [/\bklicken\b/g, 'tippen'], [/\bKlicken\b/g, 'Tippen'], [/\bklicke\b/g, 'tippe'], [/\bKlicke\b/g, 'Tippe'], [/\bklick\b/g, 'tipp'], [/\bKlick\b/g, 'Fingertipp'],
  [/\bclicking\b/g, 'tapping'], [/\bClicking\b/g, 'Tapping'], [/\bclick\b/g, 'tap'], [/\bClick\b/g, 'Tap'],
];
/** Am Handy gibt es keine Leertaste: Der Satz nennt stattdessen den Knopf oder lässt die Taste weg. */
const KEYS: [RegExp, string][] = [
  [/Leertaste spielt weiter\./g, 'Tippe oben auf 1×, dann geht es weiter.'], [/ \(Leertaste spielt weiter\)/g, '. Tippe oben auf 1×, dann geht es weiter.'], [/Drück die Leertaste oder oben auf/g, 'Tippe oben auf'], [/ \(Leertaste\)| oder (?:auf die |drücke die )?Leertaste/g, ''],
  [/Press space to continue\./g, 'Tap 1× at the top to continue.'], [/ \(space to continue\)/g, '. Tap 1× at the top to continue.'], [/Press the space bar or pause at the top/g, 'Tap pause at the top'], [/ \(space bar\)| or press (?:the space bar|Space)| or the space bar/g, ''],
];
/** Sätze über die rechte oder linke Maustaste bleiben, wie sie sind: Für sie gibt es eigene Fassungen. */
export function tapWords(x: string): string {
  if (/leertaste|\bspace\b/i.test(x)) for (const [a, b] of KEYS) x = x.replace(a, b);
  if (!/klick|click/i.test(x) || /maustaste|(left|right)-click/i.test(x)) return x;
  for (const [a, b] of SWAP) x = x.replace(a, b);
  return x;
}
