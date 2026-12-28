// Wie ein General in Gefangenschaft gerät: Vier Missgeschicke, bevor sich das Gitter schließt
// (1000 breit, das Handy zeigt etwa 290 bis 710; Titel bis 162, Text ab 440).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const NABBED = 4;
/** n1: falscher Zug, n2: in der Badewanne überrascht, n3: am Fallschirm im Baum, n4: am falschen Zelt nach dem Weg gefragt */
export type NabbedId = 'n1' | 'n2' | 'n3' | 'n4';
/** by: Farbe derer, die zugreifen */
export interface NabbedShot { id: NabbedId; by: string }
export interface NabbedArt { bust: (x: number, y: number, k: number, mood: number) => void; flag: (x: number, y: number, w: number, h: number) => void }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const sky = (c: Ctx, a: string, b: string, floor: string, y: number): void => { const g = c.createLinearGradient(0, -20, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, y + 60); box(c, floor, -60, y, 1120, 500, 0); };
function cut(c: Ctx, art: NabbedArt, x: number, y: number, k: number, mood: number, low: number): void { c.save(); c.beginPath(); c.rect(x - 60 * k, y - 40, 120 * k, low - y + 40); c.clip(); art.bust(x, y, k, mood); c.restore(); }
/** Soldat mit Helm in der Farbe des Landes; up: Arm nach oben */
function trooper(c: Ctx, x: number, y: number, k: number, t: number, col: string, look = 0, up = false): void {
  c.save(); c.translate(x, y + 1.5 * Math.sin(t * 2 + x)); c.scale(k, k); box(c, '#4d5742', -19, -48, 38, 60, 10); box(c, '#3b4433', -19, -22, 38, 6, 0); for (const d of [-1, 1]) line(c, '#4d5742', 10, d * 15, -40, d * (up && d > 0 ? 30 : 21), up && d > 0 ? -66 : -16); if (up) oval(c, '#d9a983', 31, -70, 6); oval(c, '#d9a983', 0, -63, 13, 14); for (const d of [-5, 5]) oval(c, '#1a1620', d + look * 2.4, -61, 1.9, 2.4);
  line(c, '#7a3a2c', 2, -4 + look * 2, -54, 4 + look * 2, -54); c.fillStyle = '#5f6b4e'; c.beginPath(); c.arc(0, -66, 17, Math.PI, 0); c.fill(); box(c, '#4d5742', -20, -68, 40, 6, 3); box(c, col, -6, -80, 12, 9, 2); c.restore();
}
function wrongTrain(c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt): void {
  sky(c, '#6f93ad', '#ecd8b4', '#9a8d7c', 392); for (let i = 0; i < 6; i++) { box(c, '#7a5f52', i * 200 - 60, 176, 12, 220, 0); poly(c, '#5b4b46', i * 200 - 100, 178, i * 200 + 46, 178, i * 200 + 10, 156, i * 200 - 64, 156); }
  box(c, s.by, 150, 200, 700, 178, 14); box(c, 'rgba(0,0,0,.25)', 150, 200, 700, 14, 8); box(c, '#e6c25a', 150, 340, 700, 7, 0); for (const w of [178, 300, 610, 732]) box(c, '#ffe9b8', w, 232, 92, 78, 7); for (const w of [200, 262, 380, 440, 560, 620, 740, 800]) { oval(c, '#20242e', w, 384, 18); oval(c, '#9aa0aa', w, 384, 9); }
  for (const [x, l] of [[346, 1], [656, -1]] as const) { c.save(); c.beginPath(); c.rect(x - 46, 232, 92, 78); c.clip(); trooper(c, x, 312, 1.05, t, s.by, l); c.restore(); } box(c, '#3a2a26', 416, 218, 168, 134, 10); box(c, '#ffe9b8', 424, 226, 152, 126, 6); cut(c, art, 500, 238, 1.36, b > 1.6 ? -0.8 : 0.6, 352); box(c, '#3a2a26', 408, 350, 184, 12, 3);
  const w = Math.sin(t * 6) * (b > 1.6 ? 0.2 : 1); line(c, '#e8b98c', 9, 570, 336, 604 + 6 * w, 300); oval(c, '#e8b98c', 606 + 7 * w, 294, 9); box(c, '#f3eee0', 440, 170, 120, 26, 4); art.flag(484, 173, 32, 20); box(c, '#b7a892', -60, 402, 1120, 340, 0); box(c, '#f0e6cc', -60, 402, 1120, 7, 0);
}
function tub(c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt): void {
  sky(c, '#5f8f94', '#8fbcb8', '#4c6468', 392); for (let r = 0; r < 9; r++) line(c, 'rgba(255,255,255,.14)', 2, -60, r * 48 - 20, 1060, r * 48 - 20); for (let i = 0; i < 24; i++) line(c, 'rgba(255,255,255,.14)', 2, i * 48 - 60, -60, i * 48 - 60, 392); box(c, '#e8e2d0', 408, 40, 184, 116, 6); box(c, '#b7dcec', 417, 49, 166, 98, 3); line(c, '#e8e2d0', 6, 500, 49, 500, 147);
  const q = ease(b, 0.9, 1.7); for (const [i, x] of [404, 596, 330, 670].entries()) trooper(c, x + (x < 500 ? -460 : 460) * (1 - ease(b, 0.6 + i * 0.16, 1.4 + i * 0.16)), i < 2 ? 326 : 374, i < 2 ? 1.05 : 1.24, t + i, s.by, x < 500 ? 1 : -1, i === 3); cut(c, art, 500, 182 + 12 * q, 1.62, q > 0.5 ? -0.7 : 0.9, 330); // Schaum bis zum Kinn
  poly(c, '#f6f3ea', 330, 322, 670, 322, 640, 418, 360, 418); box(c, '#ffffff', 318, 312, 364, 20, 10); poly(c, 'rgba(60,90,100,.14)', 336, 344, 664, 344, 640, 418, 360, 418); for (const x of [384, 616]) oval(c, '#d9b04a', x, 424, 15, 10); for (let i = 0; i < 17; i++) oval(c, i % 3 ? '#ffffff' : '#e4f2f6', 344 + i * 19.5, 308 - 9 * Math.abs(Math.sin(i * 1.9)), 15 + (i % 3) * 4, 14 + (i % 2) * 4);
  for (let i = 0; i < 7; i++) { const p = (t * 0.22 + i / 7) % 1; c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; c.lineWidth = 2; c.beginPath(); c.arc(360 + i * 46 + 9 * Math.sin(t + i), 292 - 150 * p, 5 + (i % 3) * 3, 0, 7); c.stroke(); } const d = 596 + 5 * Math.sin(t * 1.4); oval(c, '#f5c23a', d, 296, 19, 12); oval(c, '#f5c23a', d + 12, 280, 10); poly(c, '#e2783c', d + 20, 282, d + 32, 279, d + 20, 276); oval(c, '#1a1620', d + 14, 278, 1.8);
}
function tree(c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt): void {
  sky(c, '#7fb4d6', '#f4e4c0', '#6f9d56', 384); for (let i = 0; i < 9; i++) oval(c, '#5d8f48', i * 128 - 20, 386, 78, 40); box(c, '#6a4a30', 628, 120, 36, 290, 6); line(c, '#6a4a30', 20, 646, 176, 560, 150, 446, 156); line(c, '#6a4a30', 13, 646, 220, 720, 190); for (const [x, y, r] of [[660, 60, 100], [740, 120, 76], [580, 70, 74], [452, 118, 40], [716, 180, 44]]) { oval(c, '#4d8a3e', x, y, r, r * 0.74); oval(c, '#64a350', x - r * 0.25, y - r * 0.2, r * 0.6, r * 0.42); }
  const a = 0.09 * Math.sin(t * 1.5); c.save(); c.translate(486, 158); c.rotate(a); for (const d of [-1, 1]) for (const e of [0.5, 1]) line(c, '#efe6cf', 2.4, d * e * 74, -44, d * 22, 74); c.fillStyle = '#f3ead2'; c.beginPath(); c.moveTo(-98, -34); c.quadraticCurveTo(-60, -104, 0, -104); c.quadraticCurveTo(60, -104, 98, -34); for (let i = 0; i < 4; i++) c.quadraticCurveTo(73.5 - i * 49, -56, 49 - i * 49, -34); c.fill(); poly(c, s.by, -14, -103, 14, -103, 22, -47, -22, -47);
  cut(c, art, 0, 62, 1.2, -0.5, 162); for (const d of [-1, 1]) { const k = 0.25 * Math.sin(t * 5 + d); c.save(); c.translate(d * 12, 160); c.rotate(k); line(c, '#4d5742', 13, 0, 0, 0, 36); box(c, '#20242e', -7, 34, 21, 10, 4); c.restore(); } c.restore();
  for (const [i, x] of [336, 416, 566].entries()) trooper(c, x, 434, 1.12, t + i, s.by, x < 486 ? 1 : -1, i === 0 && b > 1); box(c, '#6f9d56', -60, 440, 1120, 340, 0); line(c, '#a9743c', 6, 604, 440, 620, 322); line(c, '#a9743c', 6, 634, 440, 646, 322); for (let i = 0; i < 5; i++) line(c, '#a9743c', 5, 607 + i * 2.6, 424 - i * 22, 636 + i * 2, 424 - i * 22);
}
function wrongTent(c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt): void {
  sky(c, '#1c2644', '#4a4f78', '#3c4a3c', 380); for (let i = 0; i < 30; i++) oval(c, 'rgba(255,248,220,.75)', (i * 137) % 1000, (i * 71) % 220, 1.2 + (i % 3) * 0.6); oval(c, '#fff3cf', 312, 90, 24); oval(c, '#2a3352', 322, 84, 20); poly(c, '#7d8560', 420, 392, 800, 392, 720, 190, 500, 190); poly(c, '#929a72', 420, 392, 500, 190, 604, 190, 640, 392); poly(c, '#ffdc94', 556, 392, 640, 392, 596, 236); glow(c, 'rgba(255,205,120,.5)', 598, 330, 130); line(c, '#8a7a5a', 5, 612, 190, 612, 96); art.flag(615, 98, 78, 52);
  const q = ease(b, 0.6, 1.4); for (const [i, x] of [602, 672, 742].entries()) trooper(c, x, 412 + 8 * (1 - q), 1.28, t + i, s.by, -1, i === 0 && b > 1.2); cut(c, art, 402, 238, 1.82, b > 1.6 ? -0.7 : 0.5, 402); box(c, '#3c4a3c', -60, 402, 1120, 340, 0);
  c.save(); c.translate(486, 372); c.rotate(-0.1 + 0.03 * Math.sin(t * 2)); poly(c, '#efe2bd', -46, -30, -15, -36, 15, -29, 46, -35, 46, 27, 15, 33, -15, 26, -46, 32); line(c, 'rgba(120,90,50,.4)', 2, -15, -36, -15, 26); line(c, 'rgba(120,90,50,.4)', 2, 15, -29, 15, 33); c.setLineDash([6, 5]); line(c, '#c22a2a', 3, -34, 14, -8, -6, 12, 8, 32, -16); c.setLineDash([]); line(c, '#c22a2a', 3.4, 27, -22, 37, -10); line(c, '#c22a2a', 3.4, 37, -22, 27, -10); c.restore(); oval(c, '#e8b98c', 444, 384, 10, 8);
  if (b > 1.4) { c.fillStyle = '#fff3cf'; c.font = '800 46px sans-serif'; c.textAlign = 'center'; c.fillText('!', 602, 272 + 3 * Math.sin(t * 6)); }
}
const ART: Record<NabbedId, (c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt) => void> = { n1: wrongTrain, n2: tub, n3: tree, n4: wrongTent };
export function drawNabbed(c: Ctx, s: NabbedShot, t: number, b: number, art: NabbedArt): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, s, t, b, art); c.restore(); }
