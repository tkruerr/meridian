// Leuchtturm im Sturm: 7 mal 4 Felder Meer bei Nacht (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), am Ende der Hafen im Morgenlicht.

import { LAMP_CELLS, LAMP_STAB, LAMP_W, lampRay } from '../sim/lamp';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LAMP_FILM = 44; // Platz in FILMS (main.ts)
/** turn: Spiegel, der sich gerade dreht; saved: Schiffe im Hafen */
export interface LampShot { /** 1: Scheinwerfer im Theater */ kit?: number; what: 'sea' | 'end'; sea: readonly number[]; row: number; turn?: number; saved: number; color: readonly number[]; n?: number }
const X0 = 276, Y0 = 88, W = 72, H = 63, INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', RED = '#e2453a', HULL = ['#e2604a', '#2f8f8a', '#8d5aa8'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'];
export const lampCell = (k: number): [number, number, number, number] => [X0 + (k % LAMP_W) * W, Y0 + Math.floor(k / LAMP_W) * H, W, H];
const mid = (k: number): [number, number] => [X0 + (k % LAMP_W) * W + W / 2, Y0 + Math.floor(k / LAMP_W) * H + H / 2];
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
/** Leuchtturm, Lampe bei x, y, Fuß h tiefer */
export function tower(c: Ctx, x: number, y: number, h: number, k: number): void {
  c.save(); poly(c, IVORY, x - 11 * k, y + 14 * k, x + 11 * k, y + 14 * k, x + 17 * k, y + h, x - 17 * k, y + h); c.beginPath(); c.moveTo(x - 11 * k, y + 14 * k); c.lineTo(x + 11 * k, y + 14 * k); c.lineTo(x + 17 * k, y + h); c.lineTo(x - 17 * k, y + h); c.clip(); for (let q = y + 26 * k; q < y + h; q += 40 * k) box(c, RED, x - 20 * k, q, 40 * k, 20 * k, 0); c.restore();
  box(c, INK, x - 16 * k, y + 10 * k, 32 * k, 5 * k, 2); glow(c, 'rgba(255,240,170,.95)', x, y, 46 * k); box(c, '#fff4b8', x - 9 * k, y - 11 * k, 18 * k, 21 * k, 3); poly(c, RED, x - 14 * k, y - 11 * k, x, y - 25 * k, x + 14 * k, y - 11 * k); oval(c, GOLD, x, y - 26 * k, 3 * k);
}
/** Kleines Schiff, Wasserlinie auf y */
function ship(c: Ctx, x: number, y: number, k: number, i: number, t: number, glad: boolean): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 2.6 + i)); c.rotate((glad ? 0.03 : 0.1) * Math.sin(t * 2.2 + i)); c.scale(k, k); box(c, IVORY, -14, -27, 26, 16, 3); box(c, HULL[(i + 1) % 3], -6, -40, 9, 14, 2); for (const d of [-8, 3]) box(c, glad ? GOLD : '#5a7a90', d, -23, 7, 7, 2);
  oval(c, SK[i % 4], 19, -21, 5.5); oval(c, INK, 17.5, -21, 1.1); oval(c, INK, 21.5, -21, 1.1); if (glad) { line(c, SK[i % 4], 3, 23, -15, 29, -26 - 5 * Math.sin(t * 9)); line(c, SK[i % 4], 3, 15, -15, 9, -26 + 5 * Math.sin(t * 9)); } poly(c, HULL[i % 3], -31, -13, 33, -13, 23, 4, -22, 4); line(c, IVORY, 2.5, -27, -8, 29, -8); c.restore();
}
// ---------- Rampenlicht: dieselbe Aufgabe auf der dunklen Theaterbühne ----------
/** Künstler, Füße auf y; i: 0 Opernsängerin, 1 Jongleur, 2 Zauberer mit Kaninchen */
function star(c: Ctx, x: number, y: number, k: number, i: number, t: number, lit: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); const face = (h: number, f: string): void => { oval(c, f, 0, h, 7, 8); for (const d of [-2.6, 2.6]) oval(c, INK, d, h - 1, lit ? 1.1 : 1.3); if (i === 0 && lit) oval(c, '#7a2a2a', 0, h + 4, 2.4, 2 + 1.4 * Math.abs(Math.sin(t * 5))); else { c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.4; c.beginPath(); if (lit) c.arc(0, h + 2, 3, 0.2, 2.9); else c.arc(0, h + 6, 3, 3.5, 5.9); c.stroke(); } };
  if (i === 0) { poly(c, '#c23a6a', -8, -30, 8, -30, 20, 0, -20, 0); for (let q = 0; q < 5; q++) oval(c, '#e56a94', -16 + q * 8, -2, 4.6, 3); box(c, '#c23a6a', -8, -34, 16, 12, 4); const u = lit ? 0.5 + 0.5 * Math.sin(t * 3) : 0; for (const d of [-1, 1]) line(c, SK[0], 4, d * 7, -30, d * (15 + 2 * u), lit ? -40 - 4 * u : -18); oval(c, '#7a3a1c', 0, -47, 9, 9); oval(c, '#7a3a1c', 0, -56, 5, 4.6); face(-44, SK[0]); if (lit) for (let q = 0; q < 3; q++) { const v = (t * 0.6 + q / 3) % 1; c.globalAlpha = 1 - v; const a = 14 + 16 * v + q * 3, h = -48 - 22 * v; oval(c, GOLD, a, h, 3, 2.4); line(c, GOLD, 1.6, a + 2.6, h, a + 2.6, h - 9); c.globalAlpha = 1; } }
  else if (i === 1) { for (const d of [-4, 4]) line(c, '#3a6aa8', 6, d, -16, d * 1.4, 0); box(c, GOLD, -9, -34, 18, 20, 5); for (let q = 0; q < 3; q++) box(c, '#2f8f8a', -9, -31 + q * 6, 18, 3, 0); for (const d of [-1, 1]) line(c, SK[1], 4, d * 8, -30, d * 15, lit ? -27 + 3 * Math.sin(t * 8 + d) : -17); face(-42, SK[1]); poly(c, '#e2604a', -8, -47, 0, -62, 8, -47); oval(c, GOLD, 0, -62, 2.6); for (let q = 0; q < 4; q++) { if (lit) { const v = (t * 0.7 + q / 4) % 1, a = -Math.PI + Math.PI * v * 2; oval(c, ['#e2604a', '#5aa7e0', '#7fe08a', '#d79bff'][q], 17 * Math.cos(a), -46 + (a < 0 ? 28 * Math.sin(a) : 14 * Math.sin(a) * 0.6), 4); } else oval(c, ['#e2604a', '#5aa7e0', '#7fe08a', '#d79bff'][q], -16 + q * 11, -3, 4); } }
  else { for (const d of [-4, 4]) line(c, INK, 6, d, -16, d * 1.2, 0); poly(c, '#6a3a9a', -8, -35, 8, -35, 19, -4, -19, -4); box(c, '#20283a', -8, -35, 16, 22, 4); poly(c, IVORY, -4, -34, 4, -34, 0, -22); line(c, '#20283a', 4.4, -7, -31, -16, -20); line(c, '#20283a', 4.4, 7, -31, 16, lit ? -40 : -20); face(-43, SK[3]); line(c, INK, 2, -4, -39, 4, -39); if (lit) { const j = 4 * Math.abs(Math.sin(t * 4)); oval(c, '#fff', 17, -52 - j, 5, 6); for (const d of [-2, 2]) oval(c, '#fff', 17 + d, -61 - j, 1.7, 5); oval(c, INK, 15.4, -53 - j, 0.8); oval(c, INK, 18.6, -53 - j, 0.8); box(c, INK, 9, -50, 16, 12, 1); box(c, INK, 5, -51, 24, 3, 1); } else { box(c, INK, -7, -62, 14, 14, 1); box(c, INK, -11, -50, 22, 3, 1); box(c, '#c23a6a', -7, -53, 14, 3, 0); } }
  c.restore();
}
function drape(c: Ctx, x: number, w: number, h: number, d: number): void { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#8e2434' : '#b23246'; c.beginPath(); c.moveTo(x + d * (w / 6) * i, -60); c.lineTo(x + d * (w / 6) * (i + 1), -60); c.quadraticCurveTo(x + d * (w / 6) * (i + 1) * 0.72, h * 0.6, x + d * (w / 6) * (i + 1) * 0.86, h); c.lineTo(x + d * (w / 6) * i * 0.86, h); c.quadraticCurveTo(x + d * (w / 6) * i * 0.72, h * 0.6, x + d * (w / 6) * i, -60); c.fill(); } }
const swag = (c: Ctx): void => { for (let i = 0; i < 8; i++) { const x = -60 + i * 140; c.fillStyle = i % 2 ? '#a02c3e' : '#b8364a'; c.beginPath(); c.moveTo(x, -60); c.lineTo(x + 140, -60); c.lineTo(x + 140, 30); c.quadraticCurveTo(x + 70, 82, x, 30); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 31); c.quadraticCurveTo(x + 70, 83, x + 140, 31); c.stroke(); } };
function stage(c: Ctx, s: LampShot, t: number, b: number): void {
  c.fillStyle = '#1d1428'; c.fillRect(-60, -60, 1120, 820); c.fillStyle = '#3a2430'; c.fillRect(-60, 74, 1120, 290); for (let i = 0; i < 9; i++) line(c, 'rgba(255,220,180,.08)', 2, -60, 88 + i * 32, 1060, 88 + i * 32); for (let i = 0; i < 30; i++) line(c, 'rgba(0,0,0,.2)', 2, -60 + i * 40 + (i % 2) * 11, 74, -60 + i * 40 + (i % 2) * 11, 364);
  c.fillStyle = '#5a3626'; c.fillRect(-60, 356, 1120, 26); c.fillStyle = '#c98a3a'; c.fillRect(-60, 356, 1120, 6); for (let i = 0; i < 18; i++) { oval(c, '#e0a848', 20 + i * 58, 372, 11, 7); oval(c, 'rgba(255,240,190,.7)', 20 + i * 58, 368, 6, 3); }
  for (let k = 0; k < LAMP_CELLS; k++) { const [x, y] = lampCell(k); c.strokeStyle = 'rgba(255,220,190,.13)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 2, y + 2, W - 4, H - 4, 8); c.stroke(); } drape(c, -60, 250, 356, 1); drape(c, 1060, 210, 356, -1);
  // Scheinwerfer auf seinem Stativ, dahinter der Beleuchter
  const [, ty] = mid(s.row * LAMP_W), tx = 243; for (const d of [-20, 0, 20]) line(c, '#59606e', 5, tx - 4, ty + 10, tx - 4 + d, 356); oval(c, SK[2], tx - 30, ty - 6, 9, 10); box(c, '#2f6a8a', tx - 41, ty + 4, 20, 34, 7); line(c, '#2f6a8a', 6, tx - 28, ty + 12, tx - 14, ty + 4); c.fillStyle = '#3a2a22'; c.beginPath(); c.ellipse(tx - 30, ty - 9, 10, 8, 0, Math.PI, 0); c.fill(); for (const d of [-33, -27]) oval(c, INK, tx + d, ty - 6, 1.3); box(c, INK, tx - 18, ty - 13, 26, 26, 5); poly(c, '#4a5262', tx + 6, ty - 11, tx + 18, ty - 17, tx + 18, ty + 17, tx + 6, ty + 11); glow(c, 'rgba(255,240,170,.95)', tx + 14, ty, 40); oval(c, '#fff4b8', tx + 17, ty, 5, 14);
  const ray = lampRay(s), q = s.turn === undefined ? 1 : ease(b, 0.25, 0.95), p: [number, number][] = [[tx + 18, ty], ...ray.path.map(mid)]; if (ray.out) { const [x, y] = p.at(-1)!; p.push([x + ray.out[0] * 62, y + ray.out[1] * 56]); }
  const len = p.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - p[i][0], y - p[i][1]), 0); for (const [f, w] of [['rgba(255,226,120,.18)', 30], ['rgba(255,232,140,.42)', 15], ['#fffbe0', 5]] as const) { c.strokeStyle = f; c.lineWidth = w; c.setLineDash([len * q, 9999]); c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.stroke(); c.setLineDash([]); }
  const lit = ray.hit && q >= 1; s.sea.forEach((v, k) => {
    if (!v) return; const [x, y] = mid(k);
    if (v === 3) { const w = (k * 5) % 3; if (w === 0) { box(c, '#6b4630', x - 5, y - 2, 10, 26, 1); for (const [a, d, r] of [[-12, -6, 13], [12, -6, 13], [0, -17, 14]]) oval(c, '#4f8a4a', x + a, y + d, r); oval(c, '#e2604a', x - 9, y - 8, 3); oval(c, '#e2604a', x + 9, y - 12, 3); } else if (w === 1) { box(c, '#cfc6d8', x - 13, y - 20, 26, 40, 1); for (const d of [-8, 0, 8]) line(c, '#9a90a8', 2, x + d, y - 18, x + d, y + 18); box(c, '#e6deee', x - 19, y - 26, 38, 8, 2); box(c, '#e6deee', x - 19, y + 16, 38, 8, 2); } else { box(c, '#9aa0ae', x - 23, y - 10, 46, 33, 1); for (const d of [-23, -7, 9]) box(c, '#9aa0ae', x + d, y - 19, 14, 11, 1); box(c, '#3a2a30', x - 7, y + 3, 14, 20, 6); } line(c, '#c98a3a', 3, x - 22, y + 25, x + 22, y + 25); return; } // Kulissen aus Pappe
    if (v === 4) { if (lit) { glow(c, 'rgba(255,232,140,.95)', x, y, 76); oval(c, 'rgba(255,244,190,.5)', x, y + 23, 34, 8); } else { const w = 0.5 + 0.5 * Math.sin(t * 5); c.strokeStyle = `rgba(255,150,170,${0.3 + 0.5 * w})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 32, 28, 0, 0, 7); c.stroke(); } star(c, x, y + 25, 0.88, s.saved % 3, t, lit); return; }
    const on = ray.path.includes(k), old = k === s.turn ? 1 - ease(b, 0, 0.28) : 0, a = (v === 1 ? -Math.PI / 4 : Math.PI / 4) + old * Math.PI / 2; line(c, '#8a6a3a', 4, x, y, x, y + 20); for (const d of [-11, 11]) { line(c, '#8a6a3a', 4, x, y + 18, x + d, y + 23); oval(c, INK, x + d, y + 25, 3); } if (on) glow(c, 'rgba(255,240,170,.8)', x, y, 30); c.save(); c.translate(x, y); c.rotate(a); box(c, '#d8a53a', -29, -7, 58, 14, 7); box(c, on ? '#fffbe0' : '#bfe4f5', -24, -3.6, 48, 7.2, 3); box(c, 'rgba(255,255,255,.75)', -19, -2.5, 15, 2.4, 1); c.restore();
  });
  swag(c); for (let i = 0; i < 22; i++) { oval(c, '#120c1a', 10 + i * 47, 470 + (i % 2) * 34, 21, 23); box(c, '#120c1a', -14 + i * 47, 488 + (i % 2) * 34, 48, 60, 14); } for (let i = 0; i < s.saved; i++) star(c, 420 + i * 160, 436, 1.25, i, t, true);
}
function bow(c: Ctx, s: LampShot, t: number): void {
  const n = s.n ?? 1; c.fillStyle = '#3a1c30'; c.fillRect(-60, -60, 1120, 820); for (const [x, f] of [[250, 'rgba(255,220,150,.35)'], [500, 'rgba(255,240,190,.4)'], [750, 'rgba(255,190,210,.35)']] as const) poly(c, f, x - 14, -60, x + 14, -60, x + 118, 352, x - 118, 352); c.fillStyle = '#a8703e'; c.fillRect(-60, 318, 1120, 60); for (let i = 0; i < 16; i++) line(c, 'rgba(70,36,14,.4)', 2, 500 + (i - 7.5) * 66, 318, 500 + (i - 7.5) * 84, 378); box(c, '#7a4a28', -60, 374, 1120, 22, 0); box(c, GOLD, -60, 374, 1120, 5, 0);
  for (const x of [270, 500, 730]) oval(c, 'rgba(255,244,190,.55)', x, 350, 84, 14); for (let i = 0; i < 3; i++) star(c, 270 + i * 230, 352, 3, [1, 0, 2][i], t, true); drape(c, -60, 220, 376, 1); drape(c, 1060, 220, 376, -1); swag(c);
  for (let i = 0; i < 5 * n; i++) { const q = (t * 0.4 + i * 0.137) % 1, x = 300 + ((i * 97) % 400), y = 470 - 150 * q - 170 * Math.sin(q * Math.PI); c.save(); c.translate(x, y); c.rotate(t * 3 + i); line(c, '#4c8a52', 3, 0, 0, 0, 20); oval(c, i % 3 ? '#e2405a' : '#ffd36b', 0, -2, 7); oval(c, 'rgba(120,0,30,.35)', 1, -1, 3.6); c.restore(); }
  for (let i = 0; i < 24; i++) { const x = 6 + (i % 12) * 88 + (i > 11 ? 44 : 0), y = 460 + (i > 11 ? 62 : 0), j = (n > 1 ? 7 : 3) * Math.abs(Math.sin(t * 5 + i)), clap = 5 + 5 * Math.abs(Math.sin(t * 9 + i)); box(c, ['#4a3a6a', '#6a3a4a', '#3a5a6a', '#5a5a3a'][i % 4], x - 24, y + 14 - j, 48, 84, 14); oval(c, ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4], x, y - j, 17, 19); for (const d of [-1, 1]) { line(c, SK[i % 4], 7, x + 20 * d, y + 22 - j, x + d * clap, y - 30 - j); } }
}
export function drawLamp(c: Ctx, s: LampShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') (s.kit ? bow : port)(c, s, t); else (s.kit ? stage : storm)(c, s, t, b); c.restore(); }
function storm(c: Ctx, s: LampShot, t: number, b: number): void {
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#142042'); g.addColorStop(0.2, '#1b3a5e'); g.addColorStop(1, '#0f2746'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820);
  for (let r = 0; r < 14; r++) { c.strokeStyle = r % 2 ? 'rgba(130,190,220,.2)' : 'rgba(130,190,220,.12)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x < 1070; x += 24) c.lineTo(x, 84 + r * 42 + 6 * Math.sin(x * 0.045 + t * 1.6 + r)); c.stroke(); }
  for (let i = 0; i < 7; i++) { const x = ((i * 171 + t * 14) % 1160) - 80; oval(c, '#2b3558', x, 22, 78, 24); oval(c, '#374268', x + 34, 10, 58, 24); }
  for (let k = 0; k < LAMP_CELLS; k++) { const [x, y] = lampCell(k); c.strokeStyle = 'rgba(160,210,235,.16)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 2, y + 2, W - 4, H - 4, 8); c.stroke(); }
  const [, ty] = mid(s.row * LAMP_W), tx = 243; oval(c, '#3a4658', tx, 372, 52, 24); oval(c, '#526074', tx - 10, 364, 34, 15); tower(c, tx, ty, 360 - ty, 1);
  // Strahl: erst dreht sich der Spiegel, dann läuft das Licht los
  const ray = lampRay(s), q = s.turn === undefined ? 1 : ease(b, 0.25, 0.95), p: [number, number][] = [[tx + 8, ty], ...ray.path.map(mid)];
  if (ray.out) { const [x, y] = p.at(-1)!; p.push([x + ray.out[0] * 62, y + ray.out[1] * 56]); }
  const len = p.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - p[i][0], y - p[i][1]), 0), draw = (f: string, w: number): void => { c.strokeStyle = f; c.lineWidth = w; c.setLineDash([len * q, 9999]); c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.stroke(); c.setLineDash([]); };
  draw('rgba(255,226,120,.2)', 26); draw('rgba(255,232,140,.45)', 13); draw('#fffbe0', 5);
  const lit = ray.hit && q >= 1;
  s.sea.forEach((v, k) => {
    if (!v) return; const [x, y] = mid(k);
    if (v === 3) { poly(c, '#46536a', x - 27, y + 20, x - 15, y - 12, x - 3, y + 3, x + 9, y - 21, x + 27, y + 20); poly(c, '#65748d', x - 15, y - 12, x - 9, y + 20, x - 27, y + 20); poly(c, '#65748d', x + 9, y - 21, x + 11, y + 20, x - 2, y + 20); line(c, 'rgba(220,240,250,.6)', 3, x - 28, y + 21, x + 28, y + 21); return; }
    if (v === 4) { if (lit) glow(c, 'rgba(255,232,140,.95)', x, y, 72); else { const w = 0.5 + 0.5 * Math.sin(t * 5); c.strokeStyle = `rgba(255,120,100,${0.25 + 0.5 * w})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 32, 27, 0, 0, 7); c.stroke(); } ship(c, x, y + 18, 0.88, s.saved, t, lit); return; }
    // Boje mit drehbarem Spiegel
    const on = ray.path.includes(k), old = k === s.turn ? 1 - ease(b, 0, 0.28) : 0, a = (v === 1 ? -Math.PI / 4 : Math.PI / 4) + old * Math.PI / 2; oval(c, 'rgba(0,0,0,.3)', x, y + 21, 23, 6); oval(c, '#d9604a', x, y + 12, 18, 9); oval(c, IVORY, x, y + 9, 15, 6); oval(c, INK, x, y, 6);
    if (on) glow(c, 'rgba(255,240,170,.8)', x, y, 30); c.save(); c.translate(x, y); c.rotate(a); box(c, INK, -28, -6.5, 56, 13, 5); box(c, on ? '#fffbe0' : '#bfe4f5', -25, -3.6, 50, 7.2, 3); box(c, 'rgba(255,255,255,.75)', -20, -2.5, 15, 2.4, 1); c.restore();
  });
  for (let i = 0; i < 60; i++) { const y = ((i * 97 + t * 520) % 700) - 60, x = ((i * 61) % 1080) - y * 0.16; line(c, 'rgba(190,220,240,.22)', 2, x, y, x - 5, y + 26); }
  for (let i = 0; i < s.saved; i++) ship(c, 330 + i * 110, 432, 1.15, i, t, true); // schon in Sicherheit
}
function port(c: Ctx, s: LampShot, t: number): void {
  const n = s.n ?? 1, col = `rgb(${s.color.join()})`, g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#6aa7d8'); g.addColorStop(1, '#ffd9a0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 400); glow(c, 'rgba(255,240,180,.9)', 690, 250, 190); oval(c, '#fff3c4', 690, 262, 44);
  c.fillStyle = '#3f8fb8'; c.fillRect(-60, 290, 1120, 470); for (let r = 0; r < 8; r++) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x < 1070; x += 24) c.lineTo(x, 306 + r * 26 + 3 * Math.sin(x * 0.05 + t * 1.5 + r)); c.stroke(); }
  for (let i = 0; i < 5; i++) { const x = ((i * 210 + t * 22) % 1100) - 40, y = 120 + (i % 3) * 32, w = 9 * Math.sin(t * 6 + i); c.strokeStyle = IVORY; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 16, y - w); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 16, y - w); c.stroke(); }
  oval(c, '#5a6a5a', 330, 330, 92, 34); oval(c, '#7a9a6a', 330, 318, 80, 22); tower(c, 330, 142, 172, 1.35); for (let i = 0; i < 3; i++) ship(c, 455 + i * 104, 372 + (i % 2) * 14, 1.55, i, t, true);
  c.fillStyle = '#8a6a4a'; c.fillRect(-60, 414, 1120, 350); for (let i = 0; i < 20; i++) box(c, 'rgba(0,0,0,.14)', -60 + i * 58, 414, 3, 350, 0); box(c, '#a8845c', -60, 408, 1120, 10, 0);
  for (let i = 0; i < 12; i++) { const x = 48 + i * 82, y = 456 + (i % 2) * 16 - (n > 1 ? 8 : 3) * Math.abs(Math.sin(t * 5 + i)); box(c, [col, '#e2604a', '#5aa7e0', '#e0a03a', '#8d5aa8'][i % 5], x - 17, y + 18, 34, 64, 9); for (const d of [-1, 1]) line(c, SK[i % 4], 7, x + 15 * d, y + 28, x + 27 * d, y - 8 * Math.sin(t * 6 + i)); oval(c, SK[i % 4], x, y, 15, 17); c.fillStyle = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 5, 16, 13, 0, Math.PI, 0); c.fill(); for (const d of [-5, 5]) oval(c, INK, x + d, y + 1, 2); }
  for (let i = 0; i < 12 * n; i++) { const q = (t * 0.2 + i * 0.173) % 1; box(c, [GOLD, RED, '#5aa7e0', IVORY, '#7fe08a'][i % 5], ((i * 113) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 560 * q, 8, 12, 2); }
}
export function lampCard(c: WinCtx): string {
  const { s, esc } = c, x = s.lamp!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'spotlight' : 'lighthouse', 'play:lamp')}<b>${esc(t(x.kit ? 'lmp_t_1' : 'lmp_t'))}</b><p>${esc(t(x.kit ? 'lmp_in_1' : 'lmp_in'))}</p><div class="aims"><button data-a="film" data-v="${LAMP_FILM}">${c.icon('Lightbulb')}<span>${esc(t(x.turns || x.round ? 'lmp_on' : 'lmp_go'))}<small>${esc(t('lmp_go_s', { a: LAMP_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'lamp', at: -1 }))}">${esc(t(x.kit ? 'lmp_no_1' : 'lmp_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
