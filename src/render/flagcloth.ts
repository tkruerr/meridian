// Flaggen als schmale Bahnen, damit sie auf der Karte im Wind wehen können.

import { Assets, Rectangle, Texture } from 'pixi.js';
import { FLAG_H, FLAG_SHEET, FLAG_W, flagPlace } from '../ui/flags';

export const STRIPS = 8;
let sheet: Texture | null = null, asked = false;
const cache = new Map<string, Texture[]>();

/** Bahnen der Flagge von links nach rechts; undefined, solange das Bild lädt oder das Land keine Flagge im Bild hat. */
export function cloth(tag: string): Texture[] | undefined {
  if (!asked) { asked = true; Assets.load<Texture>(FLAG_SHEET).then((t) => { sheet = t; }, () => { /* dann bleibt die Fahne einfarbig */ }); }
  const at = flagPlace(tag);
  if (!sheet || !at) return undefined;
  let list = cache.get(tag);
  if (!list) {
    // Ein halber Bildpunkt Abstand zum Rand, sonst mischt die Grafikkarte die Nachbarflagge hinein
    const w = FLAG_W / STRIPS, source = sheet.source;
    cache.set(tag, (list = Array.from({ length: STRIPS }, (_, i) => new Texture({ source, frame: new Rectangle(at[0] + i * w + (i ? 0 : 0.5), at[1] + 0.5, w - (i % (STRIPS - 1) ? 0 : 0.5), FLAG_H - 1) }))));
  }
  return list;
}
