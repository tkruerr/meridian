// Seekarte im Handelsfenster: die großen Handelswege und die acht Meerengen. Küsten kommen aus dem Gelände der Partie.

import { onSight } from './lazypic';
import { hasStraits, isShut, straitOwner, STRAIT_IDS, STRAITS, type GameState, type StraitId } from '../sim';

type P = readonly [lon: number, lat: number];
interface Leg { via?: StraitId; pts: readonly P[] }
/** Wege über See; `via`: führt durch diese Meerenge. */
export const LEGS: readonly Leg[] = [
  { via: 'sund', pts: [[29, 59.9], [24, 59.5], [20, 57.6], [17.5, 55.3], [13.5, 54.9], [12.6, 56], [11, 57.6], [7.5, 57.6], [4, 54], [2, 51.5]] },
  { pts: [[2, 51.5], [-2, 50], [-6.5, 48.6]] },
  { pts: [[-73, 40], [-50, 43], [-22, 48], [-6.5, 48.6]] },
  { via: 'gibraltar', pts: [[-6.5, 48.6], [-10.5, 43.5], [-10, 37.2], [-5.6, 35.95], [0, 36.9], [10, 38], [13, 36.2], [22, 34.6], [32.4, 32.2]] },
  { via: 'bosporus', pts: [[31, 45.6], [30.4, 43], [29, 41.1], [26, 39.6], [25.2, 36.6], [28.4, 34.6], [32.4, 32.2]] },
  { via: 'suez', pts: [[32.4, 32.2], [32.5, 29.8], [35, 25.6], [38, 20.5], [41.2, 15.5]] },
  { via: 'bab', pts: [[41.2, 15.5], [43.4, 12.5], [48, 12.2], [60, 11.5]] },
  { via: 'hormuz', pts: [[49.6, 28.8], [52.4, 26.6], [56.4, 26.4], [59.6, 24], [61, 18], [60, 11.5]] },
  { via: 'malacca', pts: [[60, 11.5], [73, 6.8], [80, 5], [94, 6.4], [99.6, 3.6], [103.8, 1.2], [107, 4.6], [112, 12], [119, 21.5], [123.4, 29.4]] },
  { pts: [[123.4, 29.4], [130, 30.4], [139.6, 34]] },
  { pts: [[139.6, 34], [160, 40], [180, 42]] },
  { pts: [[-180, 42], [-150, 41], [-128, 37], [-119.5, 33.2]] },
  { via: 'panama', pts: [[-73, 40], [-72, 30], [-74.2, 20], [-79.6, 9.3], [-80.4, 6.2], [-95, 11], [-112, 21], [-119.5, 33.2]] },
];
/** Umweg um Afrika, wenn Suez, Gibraltar oder das Tor der Tränen dicht ist. */
const CAPE: readonly P[] = [[-6.5, 48.6], [-13, 40], [-19, 28], [-20, 13], [-10, 1], [4, -14], [14, -32], [22, -36.5], [34, -32], [50, -14], [73, 6.8]];

const W = 900, H = 450, TOP = 42, TALL = 290;
const at = ([lon, lat]: P): [number, number] => [(lon + 180) / 0.4, (90 - lat) / 0.4];
/** Weiche Linie durch alle Punkte. */
function curve(pts: readonly P[]): string {
  const q = pts.map(at), n = (v: number) => v.toFixed(1);
  let d = `M${n(q[0][0])} ${n(q[0][1])}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i - 1] ?? q[i], b = q[i], c = q[i + 1], e = q[i + 2] ?? c;
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}

const cache = new Map<string, { key: unknown; url: string }>();
/** Farbe als eine Zahl für Uint32Array: spart je Bildpunkt ein Feld. */
const ink = (r: number, g: number, b: number, a = 255): number => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
/** Zellen als weich vergrößertes Bild mit scharfem Rand. Besitz ändert sich im Krieg ständig, deshalb PNG: Das packt flache Farben zehnmal so schnell wie WebP. */
function layer(name: string, key: unknown, s: GameState, test: (cell: number) => boolean, paint: (inside: boolean, rim: boolean, x: number, y: number) => number, Q = 1.6): string {
  const old = () => { const x = cache.get(name); return x && x.key === key ? x.url : undefined; };
  return old() ?? onSight(() => old() ?? drawLayer(name, key, s, test, paint, Q));
}
function drawLayer(name: string, key: unknown, s: GameState, test: (cell: number) => boolean, paint: (inside: boolean, rim: boolean, x: number, y: number) => number, Q: number): string {
  const w = Math.round(W * Q), h = Math.round(TALL * Q), thick = Q > 2 ? 2 : 1, small = Object.assign(document.createElement('canvas'), { width: W, height: TALL }), k = small.getContext('2d')!, raw = k.createImageData(W, TALL);
  for (let y = 0; y < TALL; y++) for (let x = 0; x < W; x++) if (test((y + TOP) * s.W + x)) raw.data[(y * W + x) * 4 + 3] = 255;
  k.putImageData(raw, 0, 0);
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = cv.getContext('2d', { willReadFrequently: true })!;
  // Erst klein weichzeichnen, dann vergrößern: In voller Größe kostete das beim ersten Öffnen des Fensters doppelt so viel Zeit
  const soft = Object.assign(document.createElement('canvas'), { width: W, height: TALL }), f = soft.getContext('2d')!; f.filter = 'blur(0.55px)'; f.drawImage(small, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(soft, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data, px = new Uint32Array(d.buffer), m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  for (let i = 0; i < m.length; i++) { const rim = i % w >= thick && i >= w * thick && (m[i] !== m[i - thick] || m[i] !== m[i - w * thick]); px[i] = paint(!!m[i], rim, i % w, (i / w) | 0); }
  g.putImageData(img, 0, 0);
  const url = cv.toDataURL('image/png');
  cache.set(name, { key, url });
  return url;
}

const GOLD = ink(214, 176, 92, 150), FOE = ink(210, 88, 70, 140), RIM = ink(116, 146, 176), LAND = ink(38, 57, 82), LINE = ink(24, 44, 70), SEA = ink(14, 29, 49);
const land = (s: GameState): string => layer('land', s.terrain, s, (c) => !!s.terrain[c], (on, rim, x, y) => (rim ? RIM : on ? LAND : (y + 49) % 90 < 2 || x % 112.5 < 2 ? LINE : SEA), 2);

/** Weltkarte als Bild mit dem eigenen Land in Gold und auf Wunsch einem zweiten in Rot, auch für das Handelsnetz. Leer, wenn die Karte ein anderes Raster hat. */
export function worldPics(s: GameState, foe = -1): string {
  if (s.W !== W || s.H !== H) return '';
  const p = s.player;
  const base = land(s);
  const own = layer('own', `${p}|${s.scenarioId}|${s.ownerVersion}`, s, (c) => s.owner[c] === p, (on) => (on ? GOLD : 0));
  const pic = (url: string) => `<image href="${url}" x="0" y="${TOP}" width="${W}" height="${TALL}" preserveAspectRatio="none"/>`;
  const other = foe < 0 ? '' : pic(layer('foe', `${foe}|${s.scenarioId}|${s.ownerVersion}`, s, (c) => s.owner[c] === foe, (on) => (on ? FOE : 0)));
  return pic(base) + pic(own) + other;
}

export function seaChart(s: GameState, label: (id: StraitId) => string, esc: (v: unknown) => string, alt: string): string {
  if (!hasStraits(s) || s.W !== W || s.H !== H) return '';
  const p = s.player, state = (id: StraitId) => (straitOwner(s, id) === p ? 'mine' : isShut(s, id, p) ? 'shut' : 'open');
  const pics = worldPics(s);
  const detour = (['suez', 'bab', 'gibraltar'] as const).some((id) => state(id) === 'shut');
  const legs = LEGS.map((l) => `<path class="${l.via ? state(l.via) : 'open'}" d="${curve(l.pts)}"/>`).join('');
  // Beschriftung links oder rechts, damit sich die Namen am Roten Meer nicht überdecken
  const left: Partial<Record<StraitId, true>> = { suez: true, gibraltar: true, bab: true, sund: true };
  const marks = STRAIT_IDS.map((id) => {
    const c = STRAITS[id].cell, x = (c % W) + 0.5, y = Math.floor(c / W) + 0.5, st = state(id);
    const sign = st === 'shut' ? `M-3.6 -3.6L3.6 3.6M3.6 -3.6L-3.6 3.6` : 'M-2.6 -4.4V4.4M2.6 -4.4V4.4';
    return `<g class="mark ${st}" data-a="goCell" data-v="${c}" role="button" tabindex="0" aria-label="${esc(label(id))}" transform="translate(${x} ${y})"><circle class="hit" r="17"/><circle r="8.5"/><path d="${sign}"/><text x="${left[id] ? -13 : 13}" y="5" text-anchor="${left[id] ? 'end' : 'start'}">${esc(label(id))}</text></g>`;
  }).join('');
  return `<svg class="seachart" viewBox="0 ${TOP} ${W} ${TALL}" role="group" aria-label="${esc(alt)}">${pics}<g class="lanes">${detour ? `<path class="detour" d="${curve(CAPE)}"/>` : ''}${legs}</g>${marks}</svg>`;
}
