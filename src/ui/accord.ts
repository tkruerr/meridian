// Gipfel gelungen: Fünf Arten, einen Vertrag zu unterschreiben, keine davon steht im Protokoll
// (1000 breit, das Handy zeigt etwa 290 bis 710; Titel oben bis 162, Text ab 440).

import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const ACCORDS = 5;
/** pen: Riesenfüller, seal: Riesenstempel, web: Gänsefüße, cake: Tortenvertrag, wax: Buntstift */
export type AccordId = 'a1' | 'a2' | 'a3' | 'a4' | 'a5';
export interface AccordShot { id: AccordId; tints: readonly [string, string] }
export interface AccordArt { own: (x: number, y: number, k: number, mood: number) => void; guest: (x: number, y: number, k: number, mood: number) => void; flag: (own: boolean, x: number, y: number, w: number, h: number) => void }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function sheet(c: Ctx, rows = 3): void {
  poly(c, 'rgba(0,0,0,.28)', 402, 352, 604, 352, 640, 436, 372, 436); poly(c, '#f8f1dc', 400, 346, 600, 346, 634, 430, 366, 430); poly(c, '#e4d8b6', 366, 430, 634, 430, 636, 435, 364, 435);
  for (let i = 0; i < rows; i++) { const y = 358 + i * 11, w = 78 + i * 5; line(c, '#b7a98a', 3, 500 - w, y, 500 + (i === rows - 1 ? w * 0.2 : w), y); }
  line(c, '#8a7a5c', 2, 396, 412, 486, 412); line(c, '#8a7a5c', 2, 514, 412, 604, 412);
}
/** Schnörkel als Unterschrift, wächst mit q */
function swirl(c: Ctx, col: string, w: number, x: number, y: number, q: number, k = 1): void {
  if (q <= 0) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const n = 40;
  for (let i = 0; i <= n * q; i++) { const a = i / n; c.lineTo(x + (a * 74 + 7 * Math.sin(a * 19)) * k, y - (9 * Math.sin(a * 25) * (1 - a * 0.55)) * k); } c.stroke();
}
function porter(c: Ctx, x: number, y: number, t: number, d: number): void { // Leibwächter, trägt mit beiden Armen
  const up = 2 * Math.abs(Math.sin(t * 7 + x)); for (const q of [-1, 1]) line(c, '#14161f', 9, x + q * 6, y - 24, x + q * 8, y); box(c, '#1f2431', x - 14, y - 62 + up, 28, 42, 7); poly(c, '#f2efe6', x - 5, y - 62 + up, x + 5, y - 62 + up, x, y - 44 + up); line(c, '#a3242c', 3, x, y - 59 + up, x, y - 46 + up);
  for (const q of [-1, 1]) line(c, '#1f2431', 8, x + q * 11, y - 55 + up, x + q * 13, y - 82 + up); oval(c, '#d9a983', x, y - 74 + up, 10.5, 12); box(c, '#10131b', x - 11, y - 79 + up, 22, 7, 3); c.fillStyle = '#3a2a20'; c.beginPath(); c.arc(x, y - 78 + up, 11, Math.PI, 0); c.fill();
  const q = (t * 1.2) % 1; oval(c, `rgba(140,205,245,${0.9 - q * 0.8})`, x + d * (14 + 9 * q), y - 82 + 22 * q, 2.6, 4);
}
function giantPen(c: Ctx, t: number, b: number): void {
  sheet(c); const q = ease(b, 0.7, 3), x = 398 + 80 * q, y = 408 + 5 * Math.sin(b * 11) * (q > 0 && q < 1 ? 1 : 0); swirl(c, '#20409a', 5, 400, 408, q, 1.05);
  c.save(); c.translate(x, y); c.rotate(-0.36); poly(c, '#d9b04a', 0, 0, 34, -13, 34, 13); line(c, '#6a4a14', 2, 4, 0, 26, 0); oval(c, '#6a4a14', 27, 0, 3); box(c, '#1b2a5c', 32, -17, 70, 34, 6); box(c, '#e0b84e', 98, -19, 12, 38, 3); box(c, '#24387a', 108, -19, 132, 38, 10); box(c, 'rgba(255,255,255,.2)', 114, -13, 116, 7, 4); box(c, '#e0b84e', 150, -25, 72, 8, 4); c.restore();
  porter(c, x + 92, 436, t, 1); porter(c, x + 158, 420, t + 0.4, 1);
}
function giantSeal(c: Ctx, _t: number, b: number): void {
  const fall = ease(b, 0.35, 0.8), rise = ease(b, 1.5, 2.3), y = 398 - 300 * (1 - fall) - 78 * rise, hit = b > 0.8 ? Math.max(0, 1 - (b - 0.8) * 2.2) : 0; c.save(); c.translate(0, 5 * hit * Math.sin(b * 60)); sheet(c, 2);
  if (b > 0.8) { c.save(); c.translate(500, 400); c.scale(1, 0.46); c.strokeStyle = '#b3262e'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 41, 0, 7); c.stroke(); c.restore(); c.fillStyle = '#b3262e'; c.save(); c.translate(500, 398); c.scale(1, 0.55); c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(-44, -6, -24, -36, 0, -14); c.bezierCurveTo(24, -36, 44, -6, 0, 25); c.fill(); c.restore(); }
  if (hit > 0) for (let i = 0; i < 12; i++) { const a = i * 0.524, r = 60 + 130 * (1 - hit); oval(c, `rgba(240,226,196,${hit * 0.75})`, 500 + r * Math.cos(a), 404 + r * 0.34 * Math.sin(a), 15 + 9 * (1 - hit)); }
  box(c, '#7a1a22', 442, y - 14, 116, 14, 4); box(c, '#5a3420', 436, y - 40, 128, 28, 8); box(c, 'rgba(255,225,170,.25)', 444, y - 36, 112, 6, 3); box(c, '#8a5230', 484, y - 92, 32, 56, 8); oval(c, '#a4663c', 500, y - 104, 30, 24); oval(c, 'rgba(255,230,190,.4)', 490, y - 112, 10, 7); c.restore();
}
function goose(c: Ctx, x: number, y: number, t: number): void {
  const w = Math.sin(t * 8), foot = (d: number, l: number): void => { line(c, '#e8923a', 4, x + d, y - 16, x + d + l * 4, y - Math.max(0, l * 5)); poly(c, '#e8923a', x + d + l * 4, y - 3 - Math.max(0, l * 5), x + d + l * 4 + 15, y + 2 - Math.max(0, l * 5), x + d + l * 4 - 3, y + 2 - Math.max(0, l * 5)); };
  foot(-7, w); foot(7, -w); c.save(); c.translate(x, y); c.rotate(0.03 * w); oval(c, '#f6f3ea', 0, -34, 34, 21); poly(c, '#f6f3ea', -24, -42, -48, -52, -28, -26); oval(c, '#d8d3c4', -5, -34, 21, 12, 0.15); line(c, '#f6f3ea', 13, 23, -40, 32, -62, 30, -82); oval(c, '#f6f3ea', 33, -86, 12, 10); poly(c, '#e8923a', 42, -90, 60, -84, 42, -80); oval(c, '#1a2030', 36, -88, 2.2, 2.6); line(c, '#b3262e', 5, 26, -57, 37, -60); c.restore();
}
function webbed(c: Ctx, t: number, b: number): void {
  sheet(c); const x = 340 + 250 * ease(b, 0.2, 3.6);
  for (let i = 0; i < 8; i++) { const px = 392 + i * 27, py = 396 + (i % 2) * 17; if (px > x - 16) break; c.save(); c.translate(px, py); poly(c, '#20409a', -8, 0, 8, -7, 5, 0, 8, 7); line(c, '#20409a', 2.4, -10, 0, -3, 0); c.restore(); }
  box(c, '#1b2a5c', 332, 398, 34, 24, 5); oval(c, '#20409a', 349, 399, 14, 4); goose(c, x, 412, b < 3.6 ? t : 0);
}
function sweet(c: Ctx, t: number, b: number): void {
  oval(c, 'rgba(0,0,0,.3)', 500, 428, 146, 15); oval(c, '#e9edf2', 500, 424, 142, 13); box(c, '#f3d9b0', 384, 366, 232, 54, 10); box(c, '#c9546a', 384, 388, 232, 9, 0); oval(c, '#fff6ea', 500, 366, 116, 25);
  for (let i = 0; i < 11; i++) oval(c, '#fff6ea', 393 + i * 21.4, 377 + 4 * Math.abs(Math.sin(i * 2.3)), 11, 11); for (let i = 0; i < 8; i++) oval(c, '#c8243a', 402 + i * 28, 388 - (i % 2) * 2 + 20, 5);
  const q = ease(b, 0.4, 1.6), r = ease(b, 1.7, 2.9); swirl(c, '#7a3f24', 5, 408, 366, q, 1); swirl(c, '#2f6a4a', 5, 514, 366, r, 1);
  const d = b < 1.65, hx = d ? 408 + 74 * q : 514 + 74 * r, hy = 364 - 5 * Math.abs(Math.sin(b * 9)); c.save(); c.translate(hx, hy); c.rotate(0.5); poly(c, '#f0ead8', 0, 0, -13, -42, 13, -42); poly(c, '#d8cfb4', 0, 0, 5, -42, 13, -42); oval(c, d ? '#7a3f24' : '#2f6a4a', 0, -43, 13, 6); c.restore();
  for (const x of [452, 548]) { box(c, '#f0b84a', x - 3, 322, 6, 28, 2); glow(c, 'rgba(255,210,110,.55)', x, 314, 22); oval(c, '#ffd76a', x + Math.sin(t * 9 + x), 314, 4, 8); }
}
function crayon(c: Ctx, t: number, b: number): void {
  sheet(c); const q = ease(b, 0.5, 1.7), r = ease(b, 2, 3.2); swirl(c, '#d8342c', 9, 398, 406, q, 1.12); swirl(c, '#d8342c', 9, 514, 406, r, 1.12);
  if (r >= 1) { oval(c, '#f5b52a', 500, 372, 11); for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.4; line(c, '#f5b52a', 3.5, 500 + 15 * Math.cos(a), 372 + 10 * Math.sin(a), 500 + 23 * Math.cos(a), 372 + 15 * Math.sin(a)); } }
  const x = q < 1 ? 398 + 83 * q : 514 + 83 * r, y = 404 - 6 * Math.abs(Math.sin(b * 10)) * (r < 1 ? 1 : 0); c.save(); c.translate(x, y); c.rotate(-0.95); poly(c, '#d8342c', 0, 0, 14, -7, 14, 7); box(c, '#d8342c', 13, -8, 58, 16, 3); box(c, '#f6e9cf', 22, -8, 36, 16, 0); line(c, '#d8342c', 2.5, 28, -3, 52, -3); c.restore();
  for (const [px, py, a, col] of [[336, 420, 0.2, '#2f7ac0'], [668, 424, -0.3, '#3f9a52'], [650, 398, 0.5, '#8a4ab0']] as const) { c.save(); c.translate(px, py); c.rotate(a); box(c, col, -24, -6, 42, 12, 3); poly(c, col, 18, -5, 29, 0, 18, 5); c.restore(); }
}
const GAG: Record<AccordId, (c: Ctx, t: number, b: number) => void> = { a1: giantPen, a2: giantSeal, a3: webbed, a4: sweet, a5: crayon };
export function drawAccord(c: Ctx, s: AccordShot, t: number, b: number, art: AccordArt): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, -20, 0, 560); g.addColorStop(0, '#24365e'); g.addColorStop(1, '#5a4a62'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830);
  for (const x of [-20, 170, 360, 550, 740, 930]) { box(c, 'rgba(255,255,255,.05)', x, -40, 90, 360, 6); box(c, 'rgba(0,0,0,.12)', x + 90, -40, 8, 360, 0); } glow(c, 'rgba(255,226,170,.5)', 500, 200, 330);
  for (const [i, x] of [40, 160, 730, 850].entries()) { line(c, '#c9a040', 6, x - 6, 60, x - 6, 330); oval(c, '#e6c25a', x - 6, 56, 8); art.flag(i < 2, x - 3, 66, 110, 76); }
  const glad = 0.55 + 0.45 * ease(b, 2, 3), hop = b > 2.6 ? 1 : 0; for (const d of [-1, 1]) { const x = 500 + d * 158, tint = s.tints[d < 0 ? 0 : 1]; box(c, tint, x - 84, 196, 168, 150, 22); box(c, 'rgba(0,0,0,.25)', x - 72, 208, 144, 138, 16); c.save(); c.beginPath(); c.rect(x - 120, 60, 240, 272); c.clip(); (d < 0 ? art.own : art.guest)(x, 178 - hop * 5 * Math.abs(Math.sin(t * 5 + d)), 1.78, glad); c.restore(); }
  if (s.id === 'a5') child(c, 500, 372, 1.75, 1, t, 'glad'); // steht hinter dem Tisch
  box(c, '#6a3d26', -60, 330, 1120, 400, 0); box(c, '#8a5434', -60, 330, 1120, 10, 0); for (let i = 0; i < 6; i++) box(c, 'rgba(0,0,0,.09)', -60, 356 + i * 26, 1120, 2, 0);
  GAG[s.id](c, t, b); c.restore();
}
