// Der Augenblick für die Pause: Der Beifall schwillt an und ab, und unten schlägt der Applausmesser aus. Er liegt über dem Bild vom Rednerpult (podium in
// filmset.ts). 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; unter y 380 liegt am Rechner der Text.

import { CLAP_BEST, CLAP_OK } from '../sim/speech';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** clock.v: Lautstärke gerade eben (0 bis 1), way: Verlauf, hit: nach dem Tippen 0 bis 2 */
export interface ClapState { clock: { v: number }; way: number; hit?: number }
/** Je Verlauf: Länge einer Runde und die Wellen darin (Zeitpunkt, Lautstärke). Ein kleiner Beifall lockt, der große kommt später. */
const WAVES: readonly { len: number; at: readonly (readonly [number, number])[] }[] = [{ len: 4.6, at: [[1.1, 0.56], [3, 1]] }, { len: 5.6, at: [[1, 0.42], [2.2, 0.7], [4.1, 1]] }, { len: 6.2, at: [[1.2, 0.72], [3.1, 0.45], [4.8, 1]] }];
export const CLAP_WAYS = WAVES.length;
/** Wie laut ist es b Sekunden nach dem letzten Satz? */
export function clapLoud(way: number, b: number): number {
  const w = WAVES[way % CLAP_WAYS], u = b % w.len; let v = 0.08; for (const [p, h] of w.at) v = Math.max(v, h * Math.exp(-(((u - p) / 0.62) ** 2))); return Math.min(1, v);
}
const X0 = 292, STEP = 30, N = 14;
/** Ein Paar klatschende Hände; auf: wie weit sie gerade offen sind */
function hands(c: Ctx, x: number, y: number, k: number, on: number, skin: string, cuff: string): void {
  for (const d of [-1, 1]) { c.save(); c.translate(x + d * (5 + 15 * on) * k, y); c.scale(d * k, k); c.rotate(0.16 + 0.3 * on); box(c, cuff, -6, 20, 24, 20, 4); oval(c, skin, 5, 6, 12, 18); for (let i = 0; i < 4; i++) line(c, skin, 6.4, 0 + i * 4, -4, -1 + i * 5.4, -24 + Math.abs(i - 1.4) * 3); line(c, skin, 6.6, 0, 6, -8, -6); c.restore(); }
  if (on < 0.25) for (const a of [-2.2, -1.57, -0.94]) line(c, '#fff4c8', 4 * k, x + 38 * k * Math.cos(a), y - 8 * k + 38 * k * Math.sin(a), x + 52 * k * Math.cos(a), y - 8 * k + 52 * k * Math.sin(a));
}
export function drawClap(c: Ctx, s: ClapState, t: number, b: number): void {
  const live = s.hit === undefined, v = live ? clapLoud(s.way, b) : s.clock.v; if (live) s.clock.v = v; c.save(); c.lineCap = c.lineJoin = 'round';
  box(c, 'rgba(10,16,30,.86)', X0 - 18, 312, N * STEP + 32, 66, 18); for (let i = 0; i < N; i++) { const p = (i + 1) / N, h = 14 + 34 * p, on = p <= v + 0.02, big = p > CLAP_BEST; box(c, on ? (big ? '#ffd23f' : p > CLAP_OK ? '#8ad06a' : '#5ab0d8') : big ? 'rgba(255,210,63,.24)' : 'rgba(255,255,255,.14)', X0 + i * STEP, 370 - h, 22, h, 5); if (on && big) glow(c, 'rgba(255,210,63,.4)', X0 + i * STEP + 11, 370 - h / 2, 46); }
  { const x = X0 + CLAP_BEST * N * STEP - 5; line(c, '#fff', 3, x, 318, x, 372); const u = live ? 3 * Math.sin(t * 7) : 0; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 32, 310 - u); c.lineTo(x + 20, 292 - u); c.lineTo(x + 44, 292 - u); c.fill(); }
  const beat = 0.5 + 0.5 * Math.sin(b * 15), on = v < 0.2 && live ? 1 : beat * (0.5 + 0.5 * v); hands(c, 238, 330, 0.72 + 0.5 * v, on, '#e8b890', '#2f7ac8'); hands(c, 762, 330, 0.72 + 0.5 * v, 1 - on > 0.98 ? 1 : v < 0.2 && live ? 1 : 1 - on, '#9a6440', '#d8602f');
  if (s.hit === 0) for (let i = 0; i < 3; i++) oval(c, `rgba(255,255,255,${0.45 + 0.45 * Math.sin(t * 4 - i)})`, 556 + i * 20, 196, 6);
  c.restore();
}
