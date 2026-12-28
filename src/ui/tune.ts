// Putschnacht im Radiokeller: Der Oberst stört die Sender. In fünf Fenstern des großen Radios sieht man, wo sein Megafon dazwischenbrüllt, und nur ein
// Sender bleibt die ganze Zeit frei. 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; unter y 380 liegt am Rechner der Text.

import { TUNES } from '../sim/coup';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** free: der freie Sender, pick: gewählt */
export interface TuneState { free: number; pick?: number }
const W = 104, H = 196, Y = 104, X = (i: number): number => 226 + i * 111;
export const tuneSpot = (i: number): [number, number, number, number] => [X(i), Y, W, H];
/** Wie laut stört der Oberst auf Sender i? Zwei brüllt er dauernd zu, auf zweien taucht er nur ab und zu auf. */
export function tuneNoise(free: number, i: number, t: number): number {
  const k = (i - free + TUNES) % TUNES; if (!k) return 0;
  if (k === 1 || k === 3) return 0.78 + 0.2 * Math.sin(t * 7 + i * 2);
  const len = k === 2 ? 2.7 : 3.3, u = ((t + k * 0.6) % len) - (len - 1.1); return u < 0 ? 0 : Math.min(1, u / 0.18, (1.1 - u) / 0.18);
}
function colonel(c: Ctx, x: number, y: number, k: number, t: number, loud: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); box(c, '#4b5a3a', -34, 26, 68, 60, 16); for (let i = 0; i < 3; i++) box(c, ['#e0a03a', '#d8553f', '#4a90c8'][i], -26 + i * 9, 42, 7, 13, 1); oval(c, '#e0ae84', 0, 0, 25, 29); box(c, '#3f4c30', -31, -34, 62, 17, 7); c.fillStyle = '#3f4c30'; c.beginPath(); c.ellipse(0, -32, 34, 15, 0, Math.PI, 0); c.fill(); box(c, '#151b10', -25, -20, 50, 6, 3); oval(c, '#ffd36b', 0, -34, 6);
  for (const d of [-1, 1]) box(c, '#12161f', d * 11 - 9, -12, 18, 12, 4); line(c, '#12161f', 3, -4, -8, 4, -8); line(c, '#3a2a22', 7, -12, 9, 12, 9); const m = loud ? 5 + 4 * Math.abs(Math.sin(t * 13)) : 2; oval(c, '#6a1f1c', 0, 17, 8, m);
  c.fillStyle = '#f2ead8'; c.beginPath(); c.moveTo(10, 14); c.lineTo(44, -8); c.lineTo(44, 44); c.lineTo(10, 24); c.fill(); oval(c, '#d8cbb0', 44, 18, 7, 26); oval(c, '#e0ae84', 16, 32, 9, 8); c.restore();
}
function pane(c: Ctx, i: number, v: number, t: number, glad: boolean, hot: boolean): void {
  const x = X(i), m = x + W / 2; box(c, hot ? '#ffd36b' : '#c8a060', x - 5, Y - 5, W + 10, H + 10, 16); c.save(); c.beginPath(); c.roundRect(x, Y, W, H, 12); c.clip();
  box(c, v > 0.3 ? '#5a1c22' : glad ? '#1f5a4a' : '#14264a', x, Y, W, H, 0); oval(c, '#fff0c0', x + 78, Y + 28, 12); oval(c, v > 0.3 ? '#5a1c22' : glad ? '#1f5a4a' : '#14264a', x + 73, Y + 24, 11);
  for (let q = 0; q < 4; q++) { const h = 34 + ((q * 29 + i * 17) % 36); box(c, '#0d1830', x + q * 27, Y + H - 44 - h, 25, h, 1); for (let w = 0; w < 4; w++) if (glad ? true : (q * 3 + w * 5 + i) % 4 === 0) box(c, '#ffd98a', x + 4 + q * 27 + (w % 2) * 10, Y + H - 38 - h + (w >> 1) * 13, 6, 8, 1); }
  if (v > 0.02) { colonel(c, m - 8, Y + 82 + 150 * (1 - v), 0.92, t, v > 0.5); for (let q = 0; q < 3; q++) { const u = (t * 1.6 + q / 3) % 1; c.strokeStyle = `rgba(255,120,90,${v * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.arc(m + 26, Y + 96, 12 + 40 * u, -0.9, 0.9); c.stroke(); } }
  box(c, '#0a1322', x, Y + H - 42, W, 42, 0); c.strokeStyle = v > 0.3 ? '#ff7a5a' : '#6fe09a'; c.lineWidth = 4; c.beginPath(); for (let q = 0; q <= 26; q++) { const a = v > 0.05 ? v * 16 * Math.sin(q * 2.3 + t * 31) * (0.5 + 0.5 * Math.sin(q * 1.1 + t * 9)) : (glad ? 9 : 3) * Math.sin(q * 0.55 - t * 5); c.lineTo(x + (q * W) / 26, Y + H - 21 + a); } c.stroke();
  if (glad) for (let q = 0; q < 3; q++) { const u = (t * 0.45 + q / 3) % 1; c.globalAlpha = 1 - u; c.fillStyle = '#ffd36b'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.fillText('♪♫♪'[q], x + 26 + q * 26, Y + 126 - 90 * u); c.globalAlpha = 1; } c.restore(); poly(c, x, i);
}
const poly = (c: Ctx, x: number, i: number): void => { box(c, '#f5e6c4', x + W / 2 - 17, Y + H - 8, 34, 26, 7); c.fillStyle = '#5a3422'; c.font = '700 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x + W / 2, Y + H + 6); c.textBaseline = 'alphabetic'; };
export function drawTune(c: Ctx, s: TuneState, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; box(c, '#3a2638', -60, -60, 1120, 760, 0); for (let i = 0; i < 10; i++) for (let r = 0; r < 5; r++) box(c, (i + r) % 2 ? '#432d42' : '#3d293c', -20 + i * 106, -50 + r * 86, 100, 80, 7); glow(c, 'rgba(255,200,120,.35)', 500, 190, 460);
  for (const d of [-1, 1]) line(c, '#c9d2dc', 5, 500 + d * 120, 60, 500 + d * (230 + 4 * Math.sin(t * 2)), -50); box(c, '#6a3f26', 178, 46, 644, 312, 44); box(c, '#8a5636', 188, 54, 624, 294, 38); box(c, '#a86c44', 200, 60, 600, 10, 5); for (let i = 0; i < 22; i++) line(c, '#5a3420', 4, 290 + i * 20, 80, 290 + i * 20, 92); const ok = s.pick !== undefined && s.pick === s.free;
  for (let i = 0; i < TUNES; i++) { const v = s.pick === undefined ? tuneNoise(s.free, i, b) : ok ? (i === s.pick ? 0 : Math.max(0, tuneNoise(s.free, i, 0.2) * (1 - ease(b, 0.3, 1)))) : Math.max(i === s.free ? 0 : 0.6, ease(b, 0.05 + Math.abs(i - s.pick!) * 0.16, 0.4 + Math.abs(i - s.pick!) * 0.16)); pane(c, i, v, t, ok && (i === s.pick || b > 0.9), i === s.pick); }
  for (const x of [250, 750]) { oval(c, '#3a2216', x, 334, 21, 21); oval(c, '#e8c48a', x, 331, 17, 17); line(c, '#5a3422', 5, x, 331, x + 13 * Math.cos(t * (s.pick === undefined ? 0.8 : 0) + x), 331 + 13 * Math.sin(t * (s.pick === undefined ? 0.8 : 0) + x)); } box(c, '#4a2c1c', -60, 356, 1120, 420, 0); box(c, '#6a4329', -60, 356, 1120, 14, 0); c.restore();
}
