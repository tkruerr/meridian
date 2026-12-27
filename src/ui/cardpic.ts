// Kleines Bild oben auf einer Entscheidungskarte: dieselbe Zeichnung wie im Film dazu, als Streifen.
// Gemalt wird nebenbei, damit die Karte sofort steht; danach kommt das Bild aus dem Vorrat.

import { later, ready } from './art';
import { drawDeal, type DealShot } from './dealart';
import { cloth, withFlags, type Land } from './filmset';

const W = 340, H = 140, K = 2, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/** art: Bildname für den Film (data-art). id: Zeichnung aus dealart.ts, etwa case:harvest */
export function cardPic(art: string, id: string, own: Land, foe?: Land): string {
  const key = `card-${id}-${own.tag}-${foe?.tag ?? ''}`, img = (src: string, more = ''): string => `<img class="topic fresh" alt="" data-art="${art}" ${src}${more}>`;
  const url = ready(key); if (url) return img(`src="${url}"`);
  // Aus der 280 breiten Zeichnung der Streifen, in dem Köpfe und Hände sind
  withFlags(() => later(key, W, H, K, (c) => {
    const k = W / 236; c.save(); c.scale(k, k); c.translate(-22, -30); c.scale(280 / 1040, 280 / 1040); c.translate(20, 8);
    drawDeal(c, { k: 'question', what: 'one', id, own, foe } as DealShot, 2.4, { flag: (l, x, y, w, h) => cloth(c, l, x, y, w, h, 2.4) }); c.restore();
  }, (u) => { for (const e of document.querySelectorAll<HTMLImageElement>(`img[data-card="${key}"]`)) { e.src = u; e.removeAttribute('data-card'); } }));
  return img(`src="${BLANK}"`, ` data-card="${key}"`);
}
