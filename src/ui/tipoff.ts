// Wie die Verschwörung auffliegt: Fünf Spuren, die Maras Leute zum geheimen Treffen führen
// (1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440).

import type { CastId } from './cast';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const TIPOFFS = 5;
/** t1: Zeitungen mit Gucklöchern, t2: verirrte Brieftaube, t3: Waldi gräbt eine Karte aus, t4: Pizza für Niemand, t5: Mäntel und falsche Bärte */
export type TipoffId = 't1' | 't2' | 't3' | 't4' | 't5';
export interface TipoffShot { id: TipoffId }
export interface TipoffArt { cast: (id: CastId, x: number, y: number, k: number) => void }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const back = (c: Ctx, a: string, b: string): void => { const g = c.createLinearGradient(0, -20, 0, 520); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830); };
function bust(c: Ctx, art: TipoffArt, id: CastId, x: number, y: number, k: number, low: number): void { c.save(); c.beginPath(); c.rect(x - 70 * k, y - 160 * k, 140 * k, low - y + 160 * k); c.clip(); art.cast(id, x, y, k); c.restore(); }
/** Umriss des eigenen Landes auf Papier, mit Kreuz und Pfeilen */
function plan(c: Ctx, k: number, q: number): void {
  c.save(); c.scale(k, k); box(c, '#efe2bd', -60, -40, 120, 80, 4); line(c, 'rgba(120,90,50,.35)', 2, -20, -40, -20, 40); line(c, 'rgba(120,90,50,.35)', 2, 20, -40, 20, 40); poly(c, '#a9c08a', -34, -20, -10, -28, 14, -22, 32, -8, 26, 16, 4, 26, -20, 18, -36, 4);
  if (q > 0) { line(c, '#c22a2a', 5, -8, -8, 8, 8); line(c, '#c22a2a', 5, 8, -8, -8, 8); for (const [a, b] of [[-52, -30], [52, -26], [50, 30], [-50, 28]]) { line(c, '#c22a2a', 3.4, a, b, a * 0.45, b * 0.45); poly(c, '#c22a2a', a * 0.36, b * 0.36, a * 0.52 - b * 0.12, b * 0.52 + a * 0.1, a * 0.52 + b * 0.12, b * 0.52 - a * 0.1); } } c.restore();
}
function papers(c: Ctx, t: number, _b: number, art: TipoffArt): void {
  back(c, '#6a4a3a', '#2e2230'); for (let i = 0; i < 5; i++) { box(c, '#8a6448', 60 + i * 200, 60, 120, 130, 8); box(c, '#f0cf94', 70 + i * 200, 70, 100, 110, 4); line(c, '#8a6448', 5, 120 + i * 200, 70, 120 + i * 200, 180); } box(c, '#55382c', -60, 262, 1120, 400, 0); for (const x of [250, 500, 750]) { line(c, '#2a1c18', 4, x, -40, x, 70); poly(c, '#c9553c', x - 34, 96, x + 34, 96, x + 18, 66, x - 18, 66); glow(c, 'rgba(255,220,150,.45)', x, 104, 110); }
  const peek = Math.sin(t * 0.9) * 5; for (const [i, x] of [336, 446, 556, 666].entries()) {
    box(c, ['#3a4356', '#4a3a4e', '#39483f', '#54443a'][i], x - 42, 262, 84, 120, 20); poly(c, '#1e222c', x - 38, 196, x + 38, 196, x + 26, 178, x - 26, 178); box(c, '#1e222c', x - 25, 144, 50, 40, 9); box(c, '#a03a34', x - 25, 172, 50, 7, 0); // Hut
    const y = 200 + 2 * Math.sin(t * 1.4 + i); box(c, '#e9e3d2', x - 49, y, 98, 122, 3); line(c, 'rgba(90,80,64,.5)', 1.6, x, y, x, y + 122); box(c, '#4d483e', x - 40, y + 104, 80, 11, 1); for (let r = 0; r < 5; r++) for (const d of [-41, 7]) box(c, 'rgba(90,82,68,.55)', x + d, y + 52 + r * 9, 34 - ((r * 7 + i * 5) % 12), 3.4, 1); box(c, '#a9b0a6', x + 7, y + 8, 34, 30, 1);
    for (const d of [-15, 15]) { oval(c, '#241c1c', x + d, y + 26, 11, 9); oval(c, '#f7f2e4', x + d, y + 26, 8.4, 6.6); oval(c, '#1a1420', x + d + peek * 0.7, y + 26, 3.4); } for (const d of [-49, 49]) oval(c, '#d3a27c', x + d, y + 78, 8, 11);
  }
  box(c, '#7c4f34', 270, 348, 460, 20, 8); box(c, '#5e3a28', 480, 366, 40, 200, 0); for (const x of [336, 446, 556, 666]) { box(c, '#f3eee2', x - 13, 330, 26, 19, 5); oval(c, '#5a3420', x, 331, 12, 3.5); } box(c, '#43302a', -60, 436, 1120, 300, 0); bust(c, art, 'mara', 500, 440, 1.3, 440);
}
function pigeon(c: Ctx, t: number, b: number, art: TipoffArt): void {
  back(c, '#33405e', '#1c2134'); box(c, '#cbb58c', 372, 30, 300, 330, 6); const g = c.createLinearGradient(0, 40, 0, 350); g.addColorStop(0, '#5f86b8'); g.addColorStop(1, '#f0c9a0'); c.fillStyle = g; c.fillRect(386, 44, 272, 302); for (let i = 0; i < 6; i++) box(c, '#6d6a86', 388 + i * 46, 270 - ((i * 37) % 50), 38, 90 + ((i * 37) % 50), 0); line(c, '#cbb58c', 8, 522, 44, 522, 346);
  box(c, '#e6d3a8', 352, 346, 340, 22, 4); const q = ease(b, 0, 1.4), x = 740 - 170 * q, y = 180 + 148 * q, fly = q < 1 ? Math.sin(t * 22) : 0; c.save(); c.translate(x, y); oval(c, '#aeb6c6', 0, -18, 38, 23, -0.12); poly(c, '#8e97ab', 24, -22, 62, -8, 26, -4); oval(c, '#7f8aa2', 4, -18 - 14 * fly, 26, q < 1 ? 20 : 12, 0.15); oval(c, '#5f8a82', -28, -32, 13, 16, 0.3); oval(c, '#aeb6c6', -32, -50, 14, 13); oval(c, '#f2a03c', -35, -52, 4.4); oval(c, '#1a1420', -35.5, -52, 2.2); poly(c, '#4a4e5c', -45, -52, -60, -47, -45, -44); for (const d of [-7, 7]) line(c, '#d86a5a', 3.6, d, 0, d - 2, 18); box(c, '#f4ead0', -2, 4, 19, 11, 3); line(c, '#c22a2a', 2.4, 7, 4, 7, 15); c.restore();
  if (q >= 1) { const w = 0.5 + 0.5 * Math.sin(t * 3); line(c, `rgba(255,240,200,${0.4 + 0.4 * w})`, 3, 578, 300, 590, 288); }
  box(c, '#4a2f26', -60, 404, 1120, 340, 0); box(c, '#62402f', -60, 404, 1120, 9, 0); bust(c, art, 'mara', 384, 406, 2.1, 406); const p = ease(b, 1.8, 2.7); c.save(); c.translate(604, 452 - 60 * p); c.rotate(0.06 * Math.sin(t)); c.globalAlpha = p; plan(c, 1.12, p); c.restore(); box(c, '#3c4a66', 210, 380, 70, 26, 4); line(c, '#2a344a', 8, 222, 374, 268, 374);
}
function dig(c: Ctx, t: number, b: number, art: TipoffArt): void {
  back(c, '#8fc0de', '#e9e2bc'); for (let i = 0; i < 10; i++) oval(c, i % 2 ? '#5d8f48' : '#4d7f40', i * 116 - 20, 288, 76, 50); box(c, '#7fae5a', -60, 290, 1120, 460, 0); for (let i = 0; i < 24; i++) line(c, '#5d9149', 3, (i * 83) % 1000, 316 + ((i * 47) % 110), ((i * 83) % 1000) + 5, 304 + ((i * 47) % 110));
  for (let i = 0; i < 6; i++) { const x = 300 + i * 26; oval(c, ['#e2583c', '#f5c23a', '#d86aa0'][i % 3], x, 302 + (i % 2) * 5, 7); } oval(c, '#6b4427', 520, 424, 172, 26); oval(c, '#4a2d1a', 500, 418, 96, 17); oval(c, '#83562f', 640, 402, 62, 32);
  for (let i = 0; i < 9; i++) { const p = (t * 0.9 + i / 9) % 1, x = 540 + 130 * p + (i % 3) * 14; oval(c, `rgba(107,68,39,${1 - p * 0.7})`, x, 404 - 190 * p * (1 - p) * 2.1 - (i % 2) * 14, 7 - 3 * p); }
  const up = ease(b, 0.8, 1.9), w = 3 * Math.sin(t * 9); bust(c, art, 'waldi', 440 + w * 0.6, 416 - Math.abs(w), 1.95, 418); for (const d of [-26, 30]) oval(c, '#b06a34', 440 + d, 414 + 3 * Math.sin(t * 12 + d), 15, 9); c.save(); c.translate(610, 410 - 122 * up); c.rotate(0.12 + 0.03 * Math.sin(t * 2)); if (up > 0) { plan(c, 1.25, 1); oval(c, 'rgba(90,58,32,.6)', -48, 34, 14, 8); oval(c, 'rgba(90,58,32,.6)', 52, -34, 11, 7); } c.restore();
  line(c, '#7a5230', 7, 742, 420, 742, 250); poly(c, '#8a909c', 724, 250, 760, 250, 756, 204, 742, 192, 728, 204);
}
function pizza(c: Ctx, t: number, b: number, art: TipoffArt): void {
  back(c, '#2a3046', '#141826'); for (let r = 0; r < 12; r++) for (let i = 0; i < 12; i++) box(c, (r * 5 + i * 3) % 7 ? '#3a4160' : '#454d70', i * 96 - 60 + (r % 2) * 48, r * 36 - 40, 90, 31, 3); const open = ease(b, 0.7, 1.7); box(c, '#241a16', 548, 96, 150, 320, 6); box(c, '#0e0b10', 558, 106, 130, 310, 3); glow(c, `rgba(255,190,90,${0.55 * open})`, 600, 270, 150);
  for (const d of [-11, 11]) { oval(c, `rgba(255,248,220,${open})`, 600 + d, 206, 7.5, 5.5); oval(c, `rgba(20,14,20,${open})`, 600 + d - 2 + 2 * Math.sin(t * 1.3), 206, 3); } const w = 130 * (1 - 0.62 * open); poly(c, '#6a4028', 688, 106, 688 - w, 106 + 14 * open, 688 - w, 416 + 14 * open, 688, 416); oval(c, '#e0b84e', 688 - w + 12, 270, 6);
  line(c, '#2a2f44', 6, 622, -30, 622, 46); poly(c, '#d9a040', 598, 66, 646, 66, 636, 44, 608, 44); glow(c, 'rgba(255,215,140,.5)', 622, 74, 130); box(c, '#1b2030', -60, 414, 1120, 330, 0); box(c, '#2b3148', -60, 414, 1120, 6, 0); bust(c, art, 'mara', 400, 402, 2.05, 414);
  poly(c, '#d8342c', 352, 236, 448, 236, 440, 206, 360, 206); poly(c, '#b3262e', 340, 238, 412, 238, 410, 246, 336, 246); oval(c, '#fff3c0', 402, 220, 10); poly(c, '#d8342c', 396, 226, 408, 226, 402, 212); const sway = 2 * Math.sin(t * 1.7); for (let i = 0; i < 6; i++) { const y = 398 - i * 17, x = 462 + sway * i * 0.5; box(c, '#e8d3a6', x - 50, y - 15, 104, 15, 2); box(c, '#c9553c', x - 50, y - 6, 104, 3, 0); } oval(c, '#e3b18e', 416, 398, 12, 8); oval(c, '#e3b18e', 510, 398, 12, 8);
  for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; line(c, `rgba(255,255,255,${0.35 * (1 - p)})`, 4, 440 + i * 24, 290 - 50 * p, 446 + i * 24, 278 - 50 * p, 440 + i * 24, 266 - 50 * p); }
}
function coats(c: Ctx, t: number, b: number, art: TipoffArt): void {
  back(c, '#4d4356', '#241f2e'); for (let i = 0; i < 9; i++) box(c, 'rgba(0,0,0,.12)', i * 130 - 60, -60, 6, 460, 0); box(c, '#6e4a32', 270, 116, 470, 20, 5); const lamp = 14 * Math.sin(t * 1.2); line(c, '#1b1720', 3, 500, -40, 500 + lamp, 48); glow(c, 'rgba(255,222,150,.5)', 500 + lamp, 58, 190); oval(c, '#ffe9b0', 500 + lamp, 58, 13);
  for (let i = 0; i < 6; i++) { const x = 304 + i * 78; line(c, '#c9a040', 5, x, 134, x, 150); box(c, '#a08a62', x - 27, 158, 54, 158, 12); poly(c, '#8a744e', x - 27, 172, x, 206, x + 27, 172, x + 14, 154, x - 14, 154); box(c, '#6d5a3a', x - 27, 236, 54, 9, 0); line(c, 'rgba(60,46,26,.6)', 2, x, 206, x, 316); poly(c, '#2a2430', x - 28, 152, x + 28, 152, x + 18, 144, x - 18, 144); box(c, '#2a2430', x - 18, 122, 36, 25, 7);
    const d = Math.sin(t * 1.6 + i); c.save(); c.translate(x, 340); c.rotate(0.08 * d); line(c, '#c9a040', 1.5, -18, -16, 0, -26, 18, -16); poly(c, ['#3a2a20', '#b8863a', '#6a321c', '#c9c4ba', '#1c1a1a', '#8a5a34'][i], -22, -14, -8, -9, 0, -13, 8, -9, 22, -14, 16, 14, 0, 28, -16, 14); oval(c, '#24202c', 0, -4, 7, 3); c.restore(); }
  box(c, '#382c34', -60, 402, 1120, 340, 0); box(c, '#4d3d46', -60, 402, 1120, 7, 0); const q = ease(b, 0.8, 1.8); bust(c, art, 'mara', 500, 440 + 90 * (1 - q), 1.75, 440); c.save(); c.translate(500, 366 + 90 * (1 - q)); if (q > 0) poly(c, '#b8863a', -30, -10, -10, -4, 0, -9, 10, -4, 30, -10, 22, 20, 0, 40, -22, 20); c.restore(); box(c, '#382c34', -60, 440, 1120, 300, 0);
}
const ART: Record<TipoffId, (c: Ctx, t: number, b: number, art: TipoffArt) => void> = { t1: papers, t2: pigeon, t3: dig, t4: pizza, t5: coats };
export function drawTipoff(c: Ctx, s: TipoffShot, t: number, b: number, art: TipoffArt): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, t, b, art); c.restore(); }
