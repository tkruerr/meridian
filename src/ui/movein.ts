// Der erste Morgen im Amt: Fünf Bilder zum Spielstart, jede neue Partie beginnt mit einem anderen
// (1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440).

import type { CastId } from './cast';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const MOVEINS = 5;
/** m1: Schlüsselbund, m2: Schreibtisch viel zu groß, m3: Porträt wird aufgehängt, m4: roter Knopf, m5: Umzugskisten */
export type MoveInId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5';
export interface MoveInShot { id: MoveInId; tint: string }
export interface MoveInArt { cast: (id: CastId, x: number, y: number, k: number) => void; own: (x: number, y: number, k: number, mood: number) => void; flag: (x: number, y: number, w: number, h: number) => void }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function room(c: Ctx, a: string, b: string, floor: string): void {
  const g = c.createLinearGradient(0, -20, 0, 420); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, 480); for (let i = 0; i < 8; i++) { box(c, 'rgba(255,240,210,.07)', i * 144 - 30, 40, 108, 270, 5); box(c, 'rgba(0,0,0,.06)', i * 144 - 20, 52, 88, 246, 4); }
  box(c, floor, -60, 392, 1120, 360, 0); box(c, 'rgba(255,235,200,.35)', -60, 386, 1120, 8, 0);
}
function sunny(c: Ctx, x: number, w: number): void { box(c, '#e8d2a0', x - 8, 62, w + 16, 226, 5); const g = c.createLinearGradient(0, 62, 0, 288); g.addColorStop(0, '#7fb8dc'); g.addColorStop(1, '#fbe3b6'); c.fillStyle = g; c.fillRect(x, 70, w, 210); oval(c, '#fff2c0', x + w * 0.62, 216, 24); line(c, '#e8d2a0', 6, x + w / 2, 70, x + w / 2, 280); line(c, '#e8d2a0', 6, x, 176, x + w, 176); glow(c, 'rgba(255,232,170,.4)', x + w / 2, 190, 190); }
function bust(c: Ctx, draw: (x: number, y: number, k: number) => void, x: number, y: number, k: number, low: number): void { c.save(); c.beginPath(); c.rect(x - 70 * k, y - 110 * k, 140 * k, low - y + 110 * k); c.clip(); draw(x, y, k); c.restore(); }
const own = (c: Ctx, art: MoveInArt, x: number, y: number, k: number, mood: number, low: number): void => bust(c, (a, b, d) => art.own(a, b, d, mood), x, y, k, low);
const who = (c: Ctx, art: MoveInArt, id: CastId, x: number, y: number, k: number, low = y): void => bust(c, (a, b, d) => art.cast(id, a, b, d), x, y, k, low);
const key = (c: Ctx, a: number, k: number, f: string): void => { c.save(); c.rotate(a); c.scale(k, k); c.strokeStyle = f; c.lineWidth = 7; c.beginPath(); c.arc(0, 24, 11, 0, 7); c.stroke(); line(c, f, 7, 0, 35, 0, 78); line(c, f, 6, 0, 76, 13, 76); line(c, f, 6, 0, 63, 10, 63); c.restore(); };

function keys(c: Ctx, _s: MoveInShot, t: number, _b: number, art: MoveInArt): void {
  room(c, '#7a4b46', '#a8705a', '#5a3a30'); sunny(c, 440, 120); who(c, art, 'emil', 372, 404, 2.15, 404); own(c, art, 640, 226, 2.05, 0.7, 404); box(c, '#4a2f26', -60, 402, 1120, 340, 0); box(c, '#6e4938', -60, 402, 1120, 9, 0);
  c.save(); c.translate(500, 262 + 3 * Math.sin(t * 2)); const sw = 0.1 * Math.sin(t * 2.4); c.strokeStyle = '#d9b04a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 6, 31, 0, 7); c.stroke(); for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.29; c.save(); c.translate(-Math.sin(a) * 31, 6 + Math.cos(a) * 31); c.translate(0, -12); key(c, a * 0.8 + sw * (1 + (i % 3)), 0.72 + (i % 3) * 0.14, ['#c9ccd2', '#d9b04a', '#b5763a'][i % 3]); c.restore(); } c.restore();
  line(c, '#5a3440', 17, 416, 392, 448, 330, 480, 268); oval(c, '#e3b18e', 482, 264, 12); 
}
function desk(c: Ctx, s: MoveInShot, t: number, _b: number, art: MoveInArt): void {
  room(c, '#3d5a5a', '#6e8a78', '#4a382c'); sunny(c, 560, 120); art.flag(318, 110, 92, 62); line(c, '#c9a040', 5, 315, 104, 315, 380); box(c, s.tint, 424, 112, 152, 230, 26); box(c, 'rgba(0,0,0,.22)', 438, 126, 124, 210, 18); for (let i = 0; i < 6; i++) oval(c, '#e0b84e', 462 + (i % 2) * 76, 146 + ((i / 2) | 0) * 26, 3); // Lehne ragt weit über den Kopf
  const sink = 5 * Math.max(0, Math.sin(t * 0.9)); own(c, art, 500, 236 + sink, 1.06, -0.1, 318); for (const d of [-1, 1]) { line(c, '#6a5a3a', 9, 500 + d * 26, 312 + sink, 500 + d * 62, 316); oval(c, '#e8b98c', 500 + d * 64, 314, 8); }
  box(c, '#7c4a2c', 226, 316, 548, 22, 6); box(c, '#5e3621', 246, 338, 508, 300, 4); for (const x of [262, 594]) for (let i = 0; i < 2; i++) { box(c, '#734429', x, 350 + i * 40, 144, 32, 4); oval(c, '#d9b04a', x + 72, 366 + i * 40, 7, 4); } box(c, '#4b2a1a', 418, 338, 164, 300, 0);
  for (const d of [-13, 13]) { const a = 0.35 * Math.sin(t * 3 + d); c.save(); c.translate(500 + d, 346); c.rotate(a); line(c, '#20283c', 10, 0, 0, 0, 38); box(c, '#14161f', -6, 36, 20, 9, 4); c.restore(); } // Die Füße baumeln
  for (let i = 0; i < 9; i++) box(c, i % 2 ? '#f3eee0' : '#e4dcc6', 286 + (i % 3) * 3, 310 - i * 7, 76, 7, 1); box(c, '#b3262e', 646, 286, 64, 26, 8); box(c, '#8a1a22', 640, 278, 76, 11, 6); box(c, '#2b303c', 596, 300, 26, 16, 3); line(c, '#f3eee0', 3, 602, 300, 598, 272);
}
function picture(c: Ctx, _s: MoveInShot, t: number, b: number, art: MoveInArt): void {
  room(c, '#8a7650', '#b09a6c', '#5a4230'); for (const [x, y, w] of [[282, 78, 92], [626, 78, 92]] as const) { box(c, '#6e4a26', x, y, w, 118, 4); box(c, '#3c3a44', x + 9, y + 9, w - 18, 100, 2); const h = x < 500 ? '#c9c4ba' : '#6a3a20'; oval(c, '#d3a27c', x + w / 2, y + 52, 17, 21); c.fillStyle = h; c.beginPath(); c.ellipse(x + w / 2, y + 42, 19, 17, 0, Math.PI, 0); c.fill(); box(c, x < 500 ? '#4a2d3a' : '#2f4a5c', x + w / 2 - 28, y + 78, 56, 31, 10); line(c, h, 5, x + w / 2 - 11, y + 62, x + w / 2 + 11, y + 62); }
  box(c, 'rgba(255,244,210,.35)', 414, 62, 172, 206, 3); const a = 0.1 * Math.cos(t * 1.5) * (1 - ease(b, 2.4, 3.4)) + 0.05; c.save(); c.translate(500, 60); line(c, '#4a3a24', 3, -38, 24, 0, 0, 38, 24); c.rotate(a); box(c, '#d9a83c', -84, 18, 168, 194, 5); box(c, '#a87a22', -76, 26, 152, 178, 3); box(c, '#4a5f7c', -70, 32, 140, 166, 2); c.beginPath(); c.rect(-70, 32, 140, 166); c.clip(); art.own(0, 62, 1.62, 0.9); c.restore();
  for (const d of [-1, 1]) line(c, '#a9743c', 9, 660 + d * 24, 262, 660 + d * 46, 420); for (let i = 0; i < 4; i++) line(c, '#a9743c', 7, 634 - i * 4, 286 + i * 34, 686 + i * 4, 286 + i * 34); who(c, art, 'emil', 660, 284, 1.02, 296); line(c, '#5a3440', 11, 634, 268, 606, 232, 594, 206); oval(c, '#e3b18e', 593, 202, 8); who(c, art, 'waldi', 376, 418, 1.5, 418); box(c, '#5a4230', -60, 416, 1120, 330, 0);
}
function button(c: Ctx, _s: MoveInShot, t: number, _b: number, art: MoveInArt): void {
  room(c, '#2c3a55', '#4f6480', '#2a2634'); for (let i = 0; i < 4; i++) { box(c, '#1a2334', 282 + i * 112, 78, 98, 72, 6); box(c, '#3f7f8a', 289 + i * 112, 85, 84, 58, 3); for (let k = 0; k < 6; k++) box(c, 'rgba(200,250,240,.6)', 296 + i * 112 + k * 12, 136 - 8 - 26 * Math.abs(Math.sin(t * 0.9 + k * 1.3 + i)), 7, 8 + 26 * Math.abs(Math.sin(t * 0.9 + k * 1.3 + i)), 1); }
  own(c, art, 630, 216, 1.85, 0.1, 380); who(c, art, 'waldi', 372, 384, 1.75, 384); box(c, '#5a3b2a', -60, 376, 1120, 370, 0); box(c, '#7a5038', -60, 376, 1120, 10, 0);
  const p = 0.5 + 0.5 * Math.sin(t * 3.4); glow(c, `rgba(255,80,60,${0.25 + 0.35 * p})`, 500, 340, 110); box(c, '#c9ccd2', 446, 358, 108, 30, 7); box(c, '#8a909c', 446, 380, 108, 9, 4); oval(c, '#8a1a1e', 500, 358, 38, 14); box(c, '#d8302c', 465, 334, 70, 24, 12); oval(c, '#ff5a48', 500, 336, 35, 12); oval(c, 'rgba(255,255,255,.5)', 488, 332, 11, 4);
  c.save(); c.translate(500, 414); c.rotate(-0.04); box(c, '#ffe88a', -62, -20, 124, 42, 2); for (const [i, w] of [92, 64].entries()) line(c, '#6a5a2a', 4, -46, -7 + i * 15, -46 + w, -7 + i * 15); line(c, '#c22a2a', 5, 30, 2, 44, 16); line(c, '#c22a2a', 5, 44, 2, 30, 16); c.restore(); line(c, '#c07a3c', 13, 412, 382, 436 + 7 * Math.sin(t * 2), 366); oval(c, '#e2a25c', 438 + 7 * Math.sin(t * 2), 364, 9, 7);
}
function boxes(c: Ctx, s: MoveInShot, t: number, _b: number, art: MoveInArt): void {
  room(c, '#a88a68', '#cdb48c', '#7a5638'); sunny(c, 300, 110); art.flag(612, 96, 100, 66); line(c, '#c9a040', 5, 609, 90, 609, 330); const crate = (x: number, y: number, w: number, h: number): void => { box(c, '#c99a5c', x, y, w, h, 3); box(c, '#dcb174', x, y, w, h * 0.16, 2); box(c, 'rgba(240,224,190,.8)', x + w * 0.42, y, w * 0.16, h, 0); };
  crate(268, 296, 110, 104); crate(286, 214, 84, 82); own(c, art, 672, 226, 1.9, 0.8, 392); who(c, art, 'trude', 468, 398, 2.05, 398); const sw = 0.05 * Math.sin(t * 1.8); // Trude mit Zimmerpalme
  c.save(); c.translate(578, 398); poly(c, '#b5553a', -28, -52, 28, -52, 21, 0, -21, 0); box(c, '#c9674a', -32, -60, 64, 12, 3); c.translate(0, -58); for (let i = 0; i < 7; i++) { c.save(); c.rotate(-1.02 + i * 0.34 + sw * (i - 3)); oval(c, i % 2 ? '#3f7a40' : '#5a9a50', 0, -48, 9, 48); line(c, 'rgba(20,60,24,.5)', 2, 0, 0, 0, -90); c.restore(); } c.restore();
  crate(372, 372, 96, 74); crate(618, 362, 118, 84); oval(c, s.tint, 660, 356, 27, 18); oval(c, '#f3eee0', 700, 350, 12, 20); box(c, '#d8c9a2', 694, 326, 12, 12, 2); box(c, '#7a5638', -60, 444, 1120, 320, 0); const j = Math.abs(Math.sin(t * 4)) * 5; who(c, art, 'waldi', 420, 378 - j, 0.95, 376);
}
const ART: Record<MoveInId, (c: Ctx, s: MoveInShot, t: number, b: number, art: MoveInArt) => void> = { m1: keys, m2: desk, m3: picture, m4: button, m5: boxes };
export function drawMoveIn(c: Ctx, s: MoveInShot, t: number, b: number, art: MoveInArt): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, s, t, b, art); c.restore(); }
