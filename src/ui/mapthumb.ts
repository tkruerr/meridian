// Kleine Vorschau je Kartenansicht: der Ausschnitt um die eigene Hauptstadt in den Farben der Ansicht.

import { NONE, type GameState } from '../sim';
import type { MapMode } from '../render/map';

const CW = 46, CH = 26, Q = 4; // Zellen im Ausschnitt, Bildpunkte je Zelle

/** Linke obere Zelle des Ausschnitts; der Rand oben und unten bleibt auf der Karte. */
export function thumbOrigin(W: number, H: number, cell: number): { x: number; y: number } {
  return { x: (((cell % W) - (CW >> 1)) % W + W) % W, y: Math.max(0, Math.min(H - CH, Math.floor(cell / W) - (CH >> 1))) };
}

type RGB = readonly number[];
/** Farben aus der Karte; von außen gereicht, damit dieses Modul ohne Zeichenfläche prüfbar bleibt. */
export interface MapInk { look: (s: GameState, mode: MapMode) => RGB[] | null; relief: RGB[]; res: RGB[] }
const cache = new Map<MapMode, { key: string; url: string }>();
export function mapThumb(s: GameState, mode: MapMode, ink: MapInk): string {
  const home = s.countries[s.player]?.capital ?? Math.floor(s.H * 0.22) * s.W + Math.floor(s.W * 0.53);
  const key = `${s.scenarioId}|${s.player}|${home}|${s.ownerVersion}|${Math.floor(s.day / 30)}`, old = cache.get(mode);
  if (old?.key === key) return old.url;
  const { x: x0, y: y0 } = thumbOrigin(s.W, s.H, home), look = ink.look(s, mode) ?? s.countries.map((c) => c.color);
  const cv = Object.assign(document.createElement('canvas'), { width: CW * Q, height: CH * Q }), g = cv.getContext('2d')!;
  g.fillStyle = '#17344c'; g.fillRect(0, 0, cv.width, cv.height);
  const at = (x: number, y: number) => (y0 + y) * s.W + ((x0 + x) % s.W);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const c = at(x, y), o = s.owner[c];
    if (!s.terrain[c]) continue;
    const col = mode === 'terrain' ? ink.relief[s.relief?.[c] ?? 0] : o === NONE ? [90, 98, 110] : look[o];
    g.fillStyle = `rgb(${col.map(Math.round).join()})`; g.fillRect(x * Q, y * Q, Q, Q);
  }
  g.fillStyle = 'rgba(8,15,27,.75)';
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { // Grenzen und Küsten
    const c = at(x, y), o = s.terrain[c] ? s.owner[c] : -1;
    if (x < CW - 1) { const n = at(x + 1, y); if ((s.terrain[n] ? s.owner[n] : -1) !== o) g.fillRect((x + 1) * Q - 1, y * Q, 1, Q); }
    if (y < CH - 1) { const n = at(x, y + 1); if ((s.terrain[n] ? s.owner[n] : -1) !== o) g.fillRect(x * Q, (y + 1) * Q - 1, Q, 1); }
  }
  if (mode === 'resources') for (const [r, c] of s.deposits ?? []) {
    const x = ((c % s.W) - x0 + s.W) % s.W, y = Math.floor(c / s.W) - y0;
    if (x >= CW || y < 0 || y >= CH) continue;
    g.save(); g.translate((x + 0.5) * Q, (y + 0.5) * Q); g.rotate(Math.PI / 4); g.fillStyle = '#f4efe3'; g.fillRect(-6, -6, 12, 12); g.fillStyle = `rgb(${ink.res[r].join()})`; g.fillRect(-4.5, -4.5, 9, 9); g.restore();
  }
  const url = cv.toDataURL('image/webp', 0.9);
  cache.set(mode, { key, url });
  return url;
}
