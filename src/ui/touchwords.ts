// Am Handy wird getippt, nicht geklickt. Die Texte sind für die Maus geschrieben; hier wird das Wort ausgetauscht.

/** Geräte, die nur mit dem Finger bedient werden. */
export const touchUI = (): boolean => { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch { return false; } };

const SWAP: [RegExp, string][] = [
  [/\bklicken\b/g, 'tippen'], [/\bKlicken\b/g, 'Tippen'], [/\bklicke\b/g, 'tippe'], [/\bKlicke\b/g, 'Tippe'], [/\bklick\b/g, 'tipp'], [/\bKlick\b/g, 'Fingertipp'],
  [/\bclicking\b/g, 'tapping'], [/\bClicking\b/g, 'Tapping'], [/\bclick\b/g, 'tap'], [/\bClick\b/g, 'Tap'],
];
/** Sätze über die rechte oder linke Maustaste bleiben, wie sie sind: Für sie gibt es eigene Fassungen. */
export function tapWords(x: string): string {
  if (!/klick|click/i.test(x) || /maustaste|(left|right)-click/i.test(x)) return x;
  for (const [a, b] of SWAP) x = x.replace(a, b);
  return x;
}
