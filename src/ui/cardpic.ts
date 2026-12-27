// Kleines Bild oben auf einer Entscheidungskarte: dieselbe Szene wie im Film dazu, im selben Stil, als Streifen.
// Gemalt wird nebenbei, damit die Karte sofort steht; danach kommt das Bild aus dem Vorrat.

import { later, ready } from './art';
import type { Film } from './cinema';
import { drawDeal, type DealShot } from './dealart';
import { cloth, FilmSet, withFlags, type Land, type Shot } from './filmset';
import { dress } from './tone';

const W = 340, H = 140, K = 2, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
let set: FilmSet | null = null;
function card(art: string, key: string, paint: (c: CanvasRenderingContext2D) => void, more = ''): string {
  const img = (src: string): string => `<img class="topic fresh" alt="" data-art="${art}"${more} ${src}>`, url = ready(key); if (url) return img(`src="${url}"`);
  withFlags(() => later(key, W, H, K, paint, (u) => { for (const e of document.querySelectorAll<HTMLImageElement>(`img[data-card="${key}"]`)) { e.src = u; e.removeAttribute('data-card'); } }));
  return img(`src="${BLANK}" data-card="${key}"`);
}
/** art: Bildname für den Film (data-art). id: Zeichnung aus dealart.ts, etwa case:harvest */
export const cardPic = (art: string, id: string, own: Land, foe?: Land): string => card(art, `card-${id}-${own.tag}-${foe?.tag ?? ''}`, (c) => {
  // Aus der 280 breiten Zeichnung der Streifen, in dem Köpfe und Hände sind
  const k = W / 236; c.save(); c.scale(k, k); c.translate(-22, -30); c.scale(280 / 1040, 280 / 1040); c.translate(20, 8);
  dress(c, 'question', () => drawDeal(c, { k: 'question', what: 'one', id, own, foe } as DealShot, 2.4, { flag: (l, x, y, w, h) => cloth(c, l, x, y, w, h, 2.4) })); c.restore();
}, ` data-pic="${id}"${foe ? ` data-foe="${foe.tag}"` : ''}`); // cardFilm in films.ts zeigt dieselbe Zeichnung groß
/** Kurzer Name für den Inhalt einer Szene, damit das Bild wechselt, wenn sie sich ändert */
const mark = (v: string): string => { let h = 7; for (let i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
let busy = false;
/** Erstes Bild des Films, zu dem die Karte einlädt; leer, wenn er gerade nichts zeigt. busy: Manche Filme lesen selbst Karten. */
export function filmPic(art: string, id: string, film: () => Film): string {
  if (busy) return ''; busy = true;
  try { const shot = film().next()?.shot; return shot ? playPic(art, `${id}-${mark(JSON.stringify(shot))}`, () => shot) : ''; } finally { busy = false; }
}
/** Einladung zu einem Abenteuer: die Spielszene selbst */
export const playPic = (art: string, key: string, shot: () => Shot): string => card(art, `card-${key}`, (c) => { (set ??= new FilmSet()).paint(c, shot(), { w: W, h: H, k: K, talk: false, t: 2.4, b: 1, still: false }); set.clear(); });
