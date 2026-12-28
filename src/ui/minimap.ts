// Kleine Weltkarte unten links am Rechner: wo in der Welt du gerade hinschaust, wer Freund und Feind ist und wo gekämpft wird.
// Ein Klick oder Ziehen bewegt die große Karte dorthin. Gemalt wird höchstens einmal je Sekunde, nur der Rahmen geht mit der Karte mit.

import { NONE, type GameState } from '../sim';
import { t } from './i18n';

type RGB = readonly number[];
const SEA: RGB = [18, 38, 60], EMPTY: RGB = [92, 100, 112];

/** Ein Bildpunkt je Rasterfeld: Land in der Farbe seines Besitzers. `cols` × `rows` Punkte, vier Werte je Punkt. */
export function miniPixels(s: Pick<GameState, 'W' | 'H' | 'terrain' | 'owner'>, look: RGB[], cols: number, rows: number, out = new Uint8ClampedArray(cols * rows * 4)): Uint8ClampedArray {
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = Math.floor(((y + 0.5) * s.H) / rows) * s.W + Math.floor(((x + 0.5) * s.W) / cols), o = s.owner[c], k = !s.terrain[c] ? SEA : o === NONE ? EMPTY : look[o] ?? EMPTY, i = (y * cols + x) * 4;
    out[i] = k[0]; out[i + 1] = k[1]; out[i + 2] = k[2]; out[i + 3] = 255;
  }
  return out;
}
/** Rahmen des sichtbaren Ausschnitts in Anteilen der Welt, an den Rändern abgeschnitten. */
export function miniFrame(v: { left: number; top: number; w: number; h: number }, W: number, H: number): { x: number; y: number; w: number; h: number } {
  const x = Math.max(0, Math.min(1, v.left / W)), y = Math.max(0, Math.min(1, v.top / H));
  return { x, y, w: Math.max(0, Math.min(1, (v.left + v.w) / W) - x), h: Math.max(0, Math.min(1, (v.top + v.h) / H) - y) };
}

const KEY = 'meridian.mini';
let on = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
export const miniOn = (): boolean => on;
export function setMini(v: boolean): void { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* egal */ } }

export interface MiniHost {
  s: () => GameState; live: () => boolean; look: () => RGB[];
  /** Sichtbarer Ausschnitt und Größe der Welt in denselben Einheiten. */
  sight: () => { left: number; top: number; w: number; h: number; W: number; H: number };
  go: (fx: number, fy: number) => void;
}
const COLS = 216;
/** Legt die Übersichtskarte unter die Oberfläche. Zurück kommt eine Funktion für jedes Bild. */
const SMALL = 14; // so viele Punkte braucht ein Land, um auf der kleinen Karte von selbst aufzufallen
export function mountMini(host: MiniHost, before: HTMLElement): () => void {
  const el = Object.assign(document.createElement('div'), { className: 'mini', hidden: true }), cv = document.createElement('canvas'), box = document.createElement('i');
  el.append(cv, box); before.before(el);
  const g = cv.getContext('2d')!;
  let land: ImageData | null = null, key = '', at = -1e9, last = '', beat = false, hold = false;
  const wide = matchMedia('(min-width:1000px) and (min-height:700px), (min-width:740px) and (min-height:960px)');
  const move = (e: PointerEvent) => { const q = cv.getBoundingClientRect(); if (q.width) host.go(Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)), Math.max(0, Math.min(1, (e.clientY - q.top) / q.height))); };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; hold = true; el.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
  el.addEventListener('pointermove', (e) => { if (hold) move(e); });
  for (const n of ['pointerup', 'pointercancel'] as const) el.addEventListener(n, () => { hold = false; });
  el.addEventListener('wheel', (e) => { e.preventDefault(); document.querySelector('#map canvas')?.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false });
  return () => {
    const v = host.sight(), f = miniFrame(v, v.W, v.H), show = on && wide.matches && host.live() && (hold || f.w < 0.9 || f.h < 0.8); // die ganze Welt im Bild braucht keine zweite
    if (el.hidden === show) { el.hidden = !show; at = -1e9; }
    if (!show) return;
    const now = performance.now(), s = host.s();
    if (now - at > 1000) {
      at = now; beat = !beat;
      const rows = Math.round((COLS * s.H) / s.W), look = host.look(), k = `${s.scenarioId}|${s.player}|${s.ownerVersion}|${look.map((c) => c[0] ^ (c[1] << 3) ^ (c[2] << 6)).join()}`;
      if (cv.height !== rows || cv.width !== COLS) { cv.width = COLS; cv.height = rows; land = null; }
      const fresh = k !== key || !land;
      if (fresh) { key = k; land ??= g.createImageData(COLS, rows); miniPixels(s, look, COLS, rows, land.data); el.title = t('mini_hint'); }
      const fights = s.armies.filter((a) => a.battle);
      if (fresh || fights.length || cv.dataset.hot) {
        g.putImageData(land!, 0, 0); cv.dataset.hot = fights.length ? '1' : '';
        const me = s.player >= 0 && s.countries[s.player].alive ? s.stats[s.player] : null;
        if (me && me.labelCells * (COLS / s.W) ** 2 < SMALL) { // kleines Land: ein goldener Punkt, sonst fände man es nicht
          g.beginPath(); g.arc((me.labelX / s.W) * COLS, (me.labelY / s.H) * rows, 2.6, 0, 7); g.fillStyle = '#ffd766'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#0a1422'; g.stroke();
        }
        const done = new Set<number>();
        for (const a of fights) { // eigene Kämpfe schlagen größer aus
          const x = Math.round(((a.cell % s.W) / s.W) * COLS), y = Math.round((Math.floor(a.cell / s.W) / s.H) * rows), own = a.owner === s.player, id = (y >> 1) * COLS + (x >> 1);
          if (done.has(id) && !own) continue; done.add(id);
          g.beginPath(); g.arc(x, y, own ? (beat ? 4 : 2.6) : 1.6, 0, 7); g.fillStyle = own ? '#ff5a3c' : '#ffb09a'; g.fill(); if (own) { g.lineWidth = 1; g.strokeStyle = '#fff'; g.stroke(); }
        }
      }
    }
    const m = `${(f.x * 100).toFixed(1)}%,${(f.y * 100).toFixed(1)}%,${(f.w * 100).toFixed(1)}%,${(f.h * 100).toFixed(1)}%`;
    if (m !== last) { last = m; [box.style.left, box.style.top, box.style.width, box.style.height] = m.split(','); }
  };
}
