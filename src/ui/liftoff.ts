// Nach dem Countdown: Vier Arten, wie ein Start ohne Besatzung danebengeht (f1 bis f4), und drei Bilder vom Gelingen im All
// (o_sat, o_human, o_lab). 1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440.

import { rocket } from './countdown';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const FLOPS = 4;
/** f1: kopfüber im Ententeich, f2: nur die Spitze springt ab, f3: saust wie ein Luftballon umher, f4: wird zum Feuerwerk mit Herz */
export type LiftId = 'f1' | 'f2' | 'f3' | 'f4' | 'o_sat' | 'o_human' | 'o_lab';
export interface LiftShot { id: LiftId; color: readonly number[] }

const TAU = 6.2832, GROUND = 398, poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const rnd = (i: number): number => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
const puff = (c: Ctx, x: number, y: number, t: number, n: number, k = 1): void => { for (let i = 0; i < n; i++) { const p = (t * 0.35 + i / n) % 1; oval(c, `rgba(214,212,222,${0.65 * (1 - p)})`, x + 26 * Math.sin(i * 2.3 + t) * p * k, y - 120 * p * k, (10 + 30 * p) * k); } };
function dusk(c: Ctx, a: string, m: string, z: string, hill: string, floor: string): void {
  const g = c.createLinearGradient(0, -20, 0, GROUND); g.addColorStop(0, a); g.addColorStop(0.65, m); g.addColorStop(1, z); c.fillStyle = g; c.fillRect(-60, -60, 1120, 500); for (let i = 0; i < 40; i++) oval(c, 'rgba(240,244,255,.4)', rnd(i) * 1000, rnd(i + 70) * 170, 1.3);
  c.fillStyle = hill; c.beginPath(); c.moveTo(-60, 410); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 356 - 24 * Math.sin(x * 0.011) - 8 * Math.sin(x * 0.05)); c.lineTo(1060, 410); c.fill(); c.fillStyle = floor; c.fillRect(-60, GROUND - 6, 1120, 420);
}
/** Kopf mit Bauhelm und großen Augen, unten bei y */
function helper(c: Ctx, x: number, y: number, t: number, coat: string, lx: number, ly: number): void {
  box(c, coat, x - 25, y - 40, 50, 60, 16); oval(c, '#e6b08a', x, y - 58, 21, 23); for (const d of [-8, 8]) { oval(c, '#fff', x + d, y - 59, 6.4, 7.4); oval(c, '#1a1420', x + d + 2.6 * lx, y - 59 + 2.8 * ly, 3); } oval(c, '#5a2a22', x, y - 44, 5, 5.6 + Math.sin(t * 2 + x)); c.fillStyle = '#f2c12e'; c.beginPath(); c.arc(x, y - 66, 24, Math.PI, 0); c.fill(); box(c, '#f2c12e', x - 30, y - 69, 60, 7, 3);
}
function duck(c: Ctx, x: number, y: number, d: number, t: number): void { c.save(); c.translate(x, y + 2 * Math.sin(t * 2 + x)); c.scale(d, 1); oval(c, '#f5d34e', 0, -9, 24, 13); poly(c, '#f5d34e', -18, -12, -34, -24, -14, -20); oval(c, '#e0b530', -4, -10, 12, 7); oval(c, '#f5d34e', 17, -28, 12, 12); poly(c, '#e8792c', 27, -31, 41, -26, 27, -22); oval(c, '#1a1420', 20, -31, 2.6); c.restore(); }

function pond(c: Ctx, t: number, b: number, col: string): void {
  dusk(c, '#2a3a6a', '#7a6a94', '#f0a878', '#5a4a6c', '#4c6a4a'); oval(c, '#3f7f9c', 500, 420, 330, 52); oval(c, '#5aa0ba', 500, 416, 310, 42);
  const q = ease(b, 0, 0.5), y = 402 - 420 * (1 - q); c.save(); c.beginPath(); c.rect(-60, -60, 1120, 468); c.clip(); c.translate(500, y); c.rotate(Math.PI + 0.13 + (q >= 1 ? 0.12 * Math.exp(-(b - 0.5) * 2) * Math.sin((b - 0.5) * 14) : 0)); c.translate(0, 126); rocket(c, col, 0, 0, t, 0); c.restore();
  if (q >= 1) { puff(c, 518, 276, t, 5, 0.9); for (let i = 0; i < 12; i++) { const p = b - 0.5, a = -Math.PI * (0.12 + 0.76 * (i / 11)), v = 240 + 120 * rnd(i); if (p < 1.6) oval(c, `rgba(190,230,245,${1 - p / 1.6})`, 500 + v * p * Math.cos(a), 408 + v * p * Math.sin(a) + 210 * p * p, 9 - 3 * p); } }
  for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; c.strokeStyle = `rgba(230,246,252,${0.7 * (1 - p)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(500, 414, 40 + 120 * p, 8 + 22 * p, 0, 0, 7); c.stroke(); }
  duck(c, 376, 424, 1, t); duck(c, 326, 412, 1, t + 1); duck(c, 640, 428, -1, t + 2); for (const x of [250, 268, 730, 752]) { line(c, '#4f7a48', 4, x, 420, x + 5, 340); oval(c, '#7a4a2a', x + 5, 340, 6, 17); }
}
function cork(c: Ctx, t: number, b: number, col: string): void {
  dusk(c, '#22305c', '#5f5a88', '#e79a70', '#463e62', '#23263a'); for (const x of [366, 390]) line(c, '#8a3f34', 6, x, GROUND - 8, x, 100); for (let i = 0; i < 7; i++) line(c, '#8a3f34', 3, 366, 116 + i * 40, 390, 156 + i * 40); box(c, '#3a4058', 420, GROUND - 14, 160, 22, 3);
  c.save(); c.beginPath(); c.rect(300, 174, 400, 400); c.clip(); rocket(c, col, 500, GROUND - 22, t, 0); c.restore();
  const q = ease(b, 0.2, 0.7), h = q * (66 + 14 * Math.sin(t * 6) * Math.exp(-Math.max(0, b - 0.7) * 0.5)), sw = 9 * Math.sin(t * 3) * q; c.strokeStyle = '#c9d2dc'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 48; i++) c.lineTo(500 + sw * (i / 48) + 20 * Math.sin(i * 0.9), 176 - h * (i / 48)); c.stroke(); box(c, '#5c6c80', 474, 170, 52, 9, 3);
  c.save(); c.translate(500 + sw, 176 - h); c.rotate(sw * 0.02); c.fillStyle = col; c.beginPath(); c.moveTo(-27, 0); c.quadraticCurveTo(-24, -42, 0, -66); c.quadraticCurveTo(24, -42, 27, 0); c.fill(); poly(c, 'rgba(255,255,255,.25)', -18, -4, -14, -34, -8, -44, -8, -4); c.restore();
  if (b > 0.3) for (let i = 0; i < 40; i++) { const p = (b * 0.24 + rnd(i)) % 1, x = 500 + (rnd(i + 5) - 0.5) * 420 * Math.sqrt(p); c.save(); c.translate(x, 150 - 110 * Math.sin(p * 3.1) + 240 * p); c.rotate(t * 2 + i); c.globalAlpha = Math.min(1, (1 - p) * 3); box(c, ['#f2c12e', '#e8583f', '#5bb8d8', '#8fd06a', '#e58ac0'][i % 5], -6, -3, 12, 6, 1); c.restore(); }
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; oval(c, `rgba(230,230,238,${0.6 * (1 - p)})`, 500 + d * (40 + 70 * p), 380 - 12 * p, 10 + 18 * p); } helper(c, 338, 426, t, '#3f7f9c', 0.7, -0.8); helper(c, 662, 426, t, '#c9713c', -0.7, -0.8);
}
function balloon(c: Ctx, t: number, b: number, col: string): void {
  dusk(c, '#26407a', '#7d7ca6', '#f3b487', '#54507a', '#3a4658'); const at = (p: number): [number, number] => [500 + 178 * Math.sin(p * 1.7) + 26 * Math.sin(p * 5), 196 + 96 * Math.sin(p * 2.6 + 0.6)], now = b * 1.9;
  for (let i = 46; i > 0; i--) { const p = now - i * 0.055; if (p < 0) continue; const [x, y] = at(p); oval(c, `rgba(240,236,240,${0.62 * (1 - i / 47)})`, x, y, 9 + i * 0.36); }
  const [x, y] = at(now), [u, v] = at(now + 0.03); c.save(); c.translate(x, y); c.rotate(Math.atan2(v - y, u - x) + Math.PI / 2); c.scale(0.42, 0.42); c.translate(0, 120); rocket(c, col, 0, 0, t, 0.8); c.restore();
  const look = Math.max(-1, Math.min(1, (x - 500) / 150)); box(c, '#2b3345', 280, 424, 440, 300, 0); for (const [i, h] of [336, 446, 556, 664].entries()) helper(c, h, 430 + (y > 230 && Math.abs(x - h) < 90 ? 16 : 0), t, ['#3f7f9c', '#c9713c', '#6a5a9c', '#4f8f5c'][i], look, -0.6); box(c, '#465069', 270, 422, 460, 12, 4);
}
function heart(c: Ctx, t: number, b: number, col: string): void {
  dusk(c, '#0f1838', '#2c3360', '#7a5470', '#2a2746', '#181b2c'); const q = ease(b, 0, 0.8), p = Math.max(0, b - 0.8); if (q < 1) { rocket(c, col, 500, 420 - 170 * q, t, 1); } else {
    const g = ease(p, 0, 1), f = 0.72 + 0.28 * Math.sin(t * 3); glow(c, `rgba(255,130,120,${0.34 * f})`, 500, 200, 260); for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, k = (8.6 - r * 2) * g, x = 500 + k * 16 * Math.sin(a) ** 3, y = 196 - k * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); const s = 0.6 + 0.4 * Math.sin(t * 7 + i * 1.7 + r); oval(c, [`rgba(255,96,96,${s})`, `rgba(255,170,150,${s})`, `rgba(255,222,150,${s})`][r], x, y, 5.6 - r); }
    for (let i = 0; i < 16; i++) { const e = (t * 0.22 + rnd(i)) % 1; line(c, `rgba(255,200,130,${0.8 * (1 - e)})`, 2.4, 350 + i * 20, 250 + 130 * e, 350 + i * 20, 262 + 130 * e); } }
  const red = q < 1 ? 0 : 0.35; helper(c, 392, 432, t, '#3f7f9c', 0.3, -1); helper(c, 500, 436, t, '#c9713c', 0, -1); helper(c, 608, 432, t, '#6a5a9c', -0.3, -1); c.fillStyle = `rgba(255,110,90,${red * 0.35})`; c.fillRect(-60, 330, 1120, 500);
}
/** Weltall mit großer Erdkugel unten */
function space(c: Ctx, t: number, ey: number, r: number): void {
  c.fillStyle = '#0a1128'; c.fillRect(-60, -60, 1120, 830); for (let i = 0; i < 90; i++) oval(c, `rgba(240,244,255,${0.35 + 0.35 * Math.sin(t * 1.3 + i * 2)})`, rnd(i) * 1000, rnd(i + 70) * 460, 1 + rnd(i + 30) * 1.4);
  glow(c, 'rgba(110,190,255,.5)', 500, ey, r * 1.12); c.save(); c.beginPath(); c.arc(500, ey, r, 0, 7); c.clip(); c.fillStyle = '#3f86c0'; c.fillRect(-300, ey - r, 1600, 2 * r); const m = (t * 5) % 700; for (let k = -1; k < 3; k++) { const x = 140 + k * 700 + m; oval(c, '#6fae66', x, ey - r + 60, 130, 46, 0.1); oval(c, '#6fae66', x + 110, ey - r + 96, 80, 40, -0.3); oval(c, '#7fba6e', x + 380, ey - r + 74, 100, 42, 0.2); oval(c, '#dcc58a', x + 420, ey - r + 80, 40, 16); } for (let i = 0; i < 8; i++) oval(c, 'rgba(255,255,255,.55)', ((i * 171 + t * 9) % 1200) - 100, ey - r + 34 + (i % 3) * 30, 62, 9); c.restore(); c.strokeStyle = 'rgba(190,230,255,.6)'; c.lineWidth = 5; c.beginPath(); c.arc(500, ey, r, 0, 7); c.stroke();
}
function satellite(c: Ctx, t: number, b: number, col: string): void {
  space(c, t, 960, 620); const q = ease(b, 0, 1.4); c.save(); c.translate(500 - 300 * (1 - q), 214 + 90 * (1 - q) + 6 * Math.sin(t)); c.rotate(-0.14 + 0.04 * Math.sin(t * 0.7));
  for (let i = 0; i < 3; i++) { const p = (t * 0.55 + i / 3) % 1; c.strokeStyle = `rgba(255,226,130,${0.9 * (1 - p)})`; c.lineWidth = 4; c.beginPath(); c.arc(0, -92, 18 + 74 * p, -2.3, -0.84); c.stroke(); }
  for (const d of [-1, 1]) { line(c, '#aab6c6', 6, d * 40, 0, d * 66, 0); box(c, '#24489a', d < 0 ? -186 : 66, -38, 120, 76, 4); for (let i = 1; i < 5; i++) line(c, '#7fa6e6', 2, d * (66 + i * 24), -38, d * (66 + i * 24), 38); line(c, '#7fa6e6', 2, d * 66, 0, d * 186, 0); }
  box(c, '#d9a93c', -44, -50, 88, 100, 10); box(c, '#f0c963', -44, -50, 40, 100, 10); box(c, col, -44, 20, 88, 14, 0); line(c, '#c9d2dc', 5, 0, -50, 0, -82); oval(c, '#e8583f', 0, -88, 8); for (const x of [-18, 18]) { oval(c, '#fff', x, -16, 11, 12); oval(c, '#1a1420', x + 3 * Math.sin(t * 0.8), -13, 5.6); } c.strokeStyle = '#7a5410'; c.lineWidth = 4; c.beginPath(); c.arc(0, -2, 12, 0.3, 2.84); c.stroke(); c.restore();
}
/** Mensch im Raumanzug, Mitte des Helms bei 0, 0 */
function suit(c: Ctx, t: number, col: string, wave: number): void {
  for (const d of [-1, 1]) { line(c, '#e6ebf2', 28, d * 18, 126, d * 26, 172 + 5 * Math.sin(t + d)); oval(c, '#8d99ab', d * 28, 182 + 5 * Math.sin(t + d), 19, 12); } line(c, '#e6ebf2', 25, -44, 74, -80, 108 + 6 * Math.sin(t)); oval(c, '#8d99ab', -84, 113 + 6 * Math.sin(t), 14); const a = -0.75 + 0.35 * Math.sin(t * 5) * wave; line(c, '#e6ebf2', 25, 44, 72, 82, 46, 82 + 46 * Math.cos(a - 0.6), 46 + 46 * Math.sin(a - 0.6)); oval(c, '#8d99ab', 82 + 54 * Math.cos(a - 0.6), 46 + 54 * Math.sin(a - 0.6), 14);
  box(c, '#f2f5f9', -50, 42, 100, 98, 26); box(c, col, -50, 100, 100, 12, 0); box(c, '#59677c', -24, 62, 48, 26, 5); for (const [i, f] of ['#e8583f', '#f2c12e', '#8fd06a'].entries()) oval(c, f, -14 + i * 14, 75, 4.4); oval(c, '#f2f5f9', 0, 0, 56, 54); oval(c, '#22304c', 0, 2, 45, 41); oval(c, '#e6b08a', 0, 6, 30, 31); c.fillStyle = '#5a3420'; c.beginPath(); c.arc(0, 0, 31, Math.PI, 0); c.quadraticCurveTo(10, -14, -31, 0); c.fill(); for (const d of [-11, 11]) oval(c, '#1a1420', d, 7, 3.6, t % 3.6 < 0.13 ? 0.7 : 4.6); c.strokeStyle = '#8a3a2a'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 14, 11, 0.25, 2.9); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 2, 38, 3.5, 4.3); c.stroke();
}
function cabin(c: Ctx, t: number, b: number, col: string): void {
  const g = c.createLinearGradient(0, -20, 0, 520); g.addColorStop(0, '#8b97ac'); g.addColorStop(1, '#4b566c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830); for (let i = 0; i < 9; i++) line(c, 'rgba(30,40,60,.35)', 3, i * 130 - 40, -60, i * 130 - 40, 700); for (let i = 0; i < 26; i++) oval(c, 'rgba(30,40,60,.35)', i * 41, 34, 3);
  oval(c, '#3a4458', 396, 196, 110, 110); c.save(); c.beginPath(); c.arc(396, 196, 94, 0, 7); c.clip(); c.translate(-104, 20); space(c, t, 470, 260); c.restore(); c.strokeStyle = '#c4cedc'; c.lineWidth = 9; c.beginPath(); c.arc(396, 196, 98, 0, 7); c.stroke(); for (let i = 0; i < 10; i++) oval(c, '#6d7a90', 396 + 104 * Math.cos(i * 0.628), 196 + 104 * Math.sin(i * 0.628), 4);
  c.save(); c.translate(584, 190 + 9 * Math.sin(t * 0.9)); c.rotate(0.08 * Math.sin(t * 0.6)); const k = 0.8 + 0.2 * ease(b, 0, 0.8); c.scale(k, k); suit(c, t, col, 1); c.restore();
  const fly = (x: number, y: number, r: number, f: () => void): void => { c.save(); c.translate(x + 8 * Math.sin(t * 0.7 + x), y + 9 * Math.sin(t * 0.9 + y)); c.rotate(r + 0.3 * Math.sin(t * 0.5 + x)); f(); c.restore(); };
  fly(350, 352, 0.3, () => { oval(c, '#f7f7f2', 0, 0, 27, 20); oval(c, '#f5b92e', 3, -1, 11); }); fly(446, 366, -0.4, () => { box(c, '#c98a4a', -23, -20, 46, 40, 9); box(c, '#f0c98a', -17, -14, 34, 28, 6); }); fly(478, 86, 0.6, () => { box(c, '#5bb8d8', -30, -4, 60, 8, 4); box(c, '#fff', 18, -14, 14, 12, 2); }); for (let i = 0; i < 5; i++) fly(690 - i * 8, 370 - i * 13, 0, () => oval(c, '#a9632f', 0, 0, 9 - i)); fly(560, 62, -0.2, () => { oval(c, '#e2583c', 0, 0, 15, 14); line(c, '#5a3a22', 3, 0, -12, 3, -20); });
}
function station(c: Ctx, t: number, b: number, col: string): void {
  space(c, t, 1010, 620); c.save(); c.translate(500, 206 + 6 * Math.sin(t * 0.8)); c.rotate(0.04 * Math.sin(t * 0.5)); const q = 0.5 + 0.5 * ease(b, 0, 1.2);
  for (const d of [-1, 1]) { line(c, '#aab6c6', 7, d * 96, -10, d * 190, -10); for (const y of [-92, 12]) { box(c, '#24489a', d * 150 - 30, y, 60, 72 * q, 4); for (let i = 1; i < 4; i++) line(c, '#7fa6e6', 2, d * 150 - 30, y + i * 18 * q, d * 150 + 30, y + i * 18 * q); } }
  box(c, '#dfe5ec', -100, -48, 200, 76, 24); box(c, '#b8c3d1', -100, 4, 200, 24, 12); box(c, col, -100, -22, 24, 26, 0); box(c, '#eef2f6', -34, -104, 68, 62, 16); line(c, '#c9d2dc', 5, 0, -104, 0, -134); oval(c, t % 1.2 < 0.6 ? '#ff5a48' : '#8a2c22', 0, -138, 7); for (const x of [-48, 4, 56]) { oval(c, '#5c6c80', x, -14, 20); oval(c, '#ffe6a0', x, -14, 15); }
  oval(c, '#5a3420', -48, -12, 7, 8); for (const [x, h] of [[0, 14], [5, 20], [10, 13]]) line(c, '#4f9a4c', 3, x, 0, x, -h); oval(c, '#e2583c', 5, -22, 5); oval(c, '#e6b08a', 56, -11, 9, 10); oval(c, '#3a4458', 0, -74, 21); oval(c, '#bfe6f6', 0, -74, 16);
  line(c, '#e6ebf2', 3, -96, 34, -40, 66, 40, 66, 96, 34); const wash = (x: number, y: number, f: () => void): void => { c.save(); c.translate(x, y); c.rotate(0.16 * Math.sin(t * 1.4 + x)); f(); c.restore(); }; for (const [x, f] of [[-62, '#e8583f'], [-40, '#e8583f']] as const) wash(x, x < -50 ? 54 : 64, () => { box(c, f, -6, 0, 13, 26, 3); box(c, f, -6, 18, 23, 12, 5); }); wash(2, 66, () => { box(c, '#f7f2e4', -24, 0, 48, 34, 7); box(c, '#f7f2e4', -24, 0, 20, 48, 6); box(c, '#f7f2e4', 4, 0, 20, 48, 6); for (let i = 0; i < 5; i++) oval(c, '#e58ac0', -16 + i * 8, 10 + (i % 2) * 14, 3.4); }); wash(58, 56, () => { box(c, '#5bb8d8', -17, 0, 34, 40, 4); box(c, '#5bb8d8', -28, 0, 56, 15, 5); }); c.restore();
  c.save(); c.translate(664, 282 + 10 * Math.sin(t * 0.7)); c.scale(0.46, 0.46); c.rotate(0.2); c.strokeStyle = '#d9ae3c'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, 90); c.quadraticCurveTo(-150, 160, -200, -60); c.stroke(); suit(c, t, col, 1); c.restore();
}
const ART: Record<LiftId, (c: Ctx, t: number, b: number, col: string) => void> = { f1: pond, f2: cork, f3: balloon, f4: heart, o_sat: satellite, o_human: cabin, o_lab: station };
export function drawLift(c: Ctx, s: LiftShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, t, b, `rgb(${s.color.join(',')})`); c.restore(); }
