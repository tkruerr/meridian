// Brot für alle: Dorf von oben mit Lieferwagen, wartenden Häusern und Schutt, dazu Backstube und Dorfplatz (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { LOAF_STAB, type LoafTown } from '../sim/loaf';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LOAF_FILM = 77; // Platz in FILMS (main.ts)
/** path: Weg bis jetzt, was: Weg vor dem letzten Zug, next: Felder, die jetzt gehen */
export interface LoafShot { /** 1: bunter Schulhof */ kit?: number; what: 'start' | 'town' | 'end'; town?: LoafTown; path?: readonly number[]; was?: readonly number[]; next?: readonly number[]; n?: number }
const size = (g: LoafTown): number => (g.w > 4 ? 72 : 88), at = (g: LoafTown, c: number): [number, number] => { const k = size(g); return [500 + ((c % g.w) - (g.w - 1) / 2) * k, 222 + (Math.floor(c / g.w) - (g.h - 1) / 2) * k]; };
/** Tippfläche eines Feldes */
export const loafSpot = (g: LoafTown, c: number): [number, number, number, number] => { const [x, y] = at(g, c), k = size(g); return [x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4]; };
function bread(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); oval(c, '#a86428', 0, 1, 15, 9); oval(c, '#d9923e', 0, -1, 14, 8); for (const d of [-6, 0, 6]) line(c, '#f4d08a', 2.4, d - 2, -5, d + 2, 2); c.restore(); }
function house(c: Ctx, x: number, y: number, k: number, i: number, fed: boolean, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.16)', 0, 19, 27, 6); box(c, ['#f3e4c8', '#e8d3b4', '#dfe3e0', '#f0dcd0'][i % 4], -21, -8, 42, 27, 2); c.fillStyle = ['#b8503a', '#8a5a4a', '#5a6f86', '#a8663a'][(i * 3) % 4]; c.beginPath(); c.moveTo(-27, -6); c.lineTo(0, -29); c.lineTo(27, -6); c.fill(); box(c, '#6a4a36', -6, 3, 12, 16, 2); for (const d of [-14, 14]) box(c, fed ? '#ffd86a' : '#6f7f90', d - 4, -1, 8, 8, 1); if (i % 3 === 0) line(c, '#5a4a42', 3, 10, -6, 16, -14); c.restore();
  if (fed) { const q = (t * 0.5 + i * 0.3) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; const hx = x + 13 * k, hy = y - (26 + 16 * q) * k; c.beginPath(); c.moveTo(hx, hy + 6); c.bezierCurveTo(hx - 11, hy - 2, hx - 5, hy - 9, hx, hy - 3); c.bezierCurveTo(hx + 5, hy - 9, hx + 11, hy - 2, hx, hy + 6); c.fill(); c.restore(); }
  else { const by = y - (32 + 2 * Math.sin(t * 3 + i)) * k, bx = x + 14 * k; oval(c, '#fff', bx, by, 17 * k, 12 * k); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx - 9 * k, by + 7 * k); c.lineTo(bx - 14 * k, by + 17 * k); c.lineTo(bx - 1 * k, by + 10 * k); c.fill(); bread(c, bx, by, 0.72 * k); }
}
function rubble(c: Ctx, x: number, y: number, k: number, i: number): void { for (const [a, b, r, f] of [[-15, 9, 13, '#8a837c'], [12, 11, 15, '#9c948c'], [-2, -3, 15, '#a8a098'], [6, 1, 8, '#7c756e'], [-13, -4, 7, '#b0a89e']] as const) { c.save(); c.translate(x + a * k, y + b * k); c.rotate(i + a); box(c, f, (-r * k) / 1.3, (-r * k) / 1.6, r * 1.5 * k, r * 1.15 * k, 3); c.restore(); } line(c, '#6a4a30', 5 * k, x - 20 * k, y + 13 * k, x + 13 * k, y - 15 * k); }
function van(c: Ctx, x: number, y: number, k: number, look: number, bump: number): void {
  c.save(); c.translate(x, y - bump); c.scale(k * look, k); oval(c, 'rgba(0,0,0,.2)', 0, 21 + bump, 33, 6); box(c, '#fff6e4', -31, -20, 42, 34, 5); box(c, '#e08a2c', -31, 4, 42, 10, 3); bread(c, -11, -7, 1); c.fillStyle = '#e08a2c'; c.beginPath(); c.moveTo(11, -14); c.lineTo(22, -14); c.quadraticCurveTo(29, -10, 32, 1); c.lineTo(32, 14); c.lineTo(11, 14); c.fill(); c.fillStyle = '#a8dcf4'; c.beginPath(); c.moveTo(15, -10); c.lineTo(21, -10); c.quadraticCurveTo(26, -7, 28, 1); c.lineTo(15, 1); c.fill(); for (const d of [-18, 19]) { oval(c, '#23272f', d, 15, 7.5); oval(c, '#c9d0d8', d, 15, 3); } oval(c, '#ffe680', 32, 7, 2.6, 3.4); c.restore();
}
function town(c: Ctx, s: LoafShot, t: number, b: number): void {
  const g = s.town!, path = s.path ?? [g.start], was = s.was ?? path, k = size(g), z = k / 72, w = g.w * k, h = g.h * k, x0 = 500 - w / 2, y0 = 222 - h / 2, q = s.was ? ease(b, 0.05, 0.25 + 0.14 * Math.min(4, Math.abs(path.length - was.length))) : 1;
  c.fillStyle = '#93b77a'; c.fillRect(-60, -60, 1120, 840); for (let i = 0; i < 46; i++) { const x = (i * 173) % 1000, y = ((i * 97) % 520) - 20; if (x > x0 - 40 && x < x0 + w + 40) continue; if (i % 4) line(c, '#7fa568', 3, x, y, x + 3, y - 9); else { box(c, '#6a4a30', x - 3, y - 6, 6, 14, 1); oval(c, '#5f9a56', x, y - 20, 17, 19); } } box(c, '#c9bfa8', x0 - 10, y0 - 10, w + 20, h + 20, 14);
  for (let i = 0; i < g.w * g.h; i++) { const [x, y] = at(g, i); box(c, '#b5aa92', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 8); if (s.next?.includes(i)) { c.save(); c.globalAlpha = 0.72 + 0.22 * Math.sin(t * 4); box(c, '#ffe27a', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 8); c.restore(); } }
  const long = path.length >= was.length ? path : was, u = was.length - 1 + (path.length - was.length) * q, i0 = Math.min(long.length - 1, Math.floor(u)), i1 = Math.min(long.length - 1, i0 + 1), f = u - i0, [ax, ay] = at(g, long[i0]), [bx, by] = at(g, long[i1]), vx = ax + (bx - ax) * f, vy = ay + (by - ay) * f; c.strokeStyle = '#8f4f2a'; c.lineWidth = 11 * z; c.globalAlpha = 0.75; c.beginPath(); for (let i = 0; i <= i0; i++) { const [x, y] = at(g, long[i]); if (i) c.lineTo(x, y + 15 * z); else c.moveTo(x, y + 15 * z); } c.lineTo(vx, vy + 15 * z); c.stroke(); c.globalAlpha = 1;
  const [sx, sy] = at(g, g.start); if (long.length > 1) { box(c, '#8a4a2a', sx - 23 * z, sy - 14 * z, 46 * z, 32 * z, 3); box(c, '#fff6e4', sx - 26 * z, sy - 22 * z, 52 * z, 14 * z, 3); bread(c, sx, sy - 15 * z, 0.75 * z); box(c, '#e08a2c', sx - 9 * z, sy, 18 * z, 18 * z, 2); }
  for (let i = 0; i < g.w * g.h; i++) { const [x, y] = at(g, i), m = long.indexOf(i); if (i === g.start) continue; if (!g.homes.includes(i)) rubble(c, x, y, z * 1.05, i); else house(c, x, y - 3 * z, 0.96 * z, i, m >= 0 && m <= u, t); }
  let look = 1; for (let i = i1; i > 0; i--) { const d = (long[i] % g.w) - (long[i - 1] % g.w); if (d) { look = d; break; } } van(c, vx, vy + 11 * z, 0.86 * z, look, q < 1 ? 2 * Math.abs(Math.sin(t * 20)) : 0);
}
/** 1: der graue Schulhof wird bunt gestrichen; auf nasse Farbe darf niemand treten */
let paint = false;
const WET = ['#e2583c', '#f08a2a', '#f5c23a', '#7ab84a', '#3fae9a', '#3f8fe0', '#7a5ac8', '#d8609a'];
/** Kreidebild auf der Platte: Sonne, Blume, Fisch, Stern, Herz, Boot */
function motif(c: Ctx, i: number, x: number, y: number, r: number, f: string): void {
  c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = f; c.lineWidth = r * 0.17; const k = i % 6; c.beginPath();
  if (k === 0) { c.arc(0, 0, r * 0.45, 0, 7); c.stroke(); for (let q = 0; q < 8; q++) { const a = q * 0.785; line(c, f, r * 0.17, r * 0.65 * Math.cos(a), r * 0.65 * Math.sin(a), r * 0.95 * Math.cos(a), r * 0.95 * Math.sin(a)); } }
  else if (k === 1) { for (let q = 0; q < 5; q++) oval(c, f, r * 0.5 * Math.cos(q * 1.257 - 1.57), r * 0.5 * Math.sin(q * 1.257 - 1.57) - r * 0.15, r * 0.3); line(c, f, r * 0.17, 0, r * 0.35, 0, r); }
  else if (k === 2) { oval(c, f, -r * 0.15, 0, r * 0.65, r * 0.4); c.beginPath(); c.moveTo(r * 0.4, 0); c.lineTo(r * 0.95, -r * 0.42); c.lineTo(r * 0.95, r * 0.42); c.fill(); }
  else if (k === 3) { for (let q = 0; q < 10; q++) { const a = q * 0.6283 - 1.57, z = q % 2 ? r * 0.42 : r * 0.95; c.lineTo(z * Math.cos(a), z * Math.sin(a)); } c.fill(); }
  else if (k === 4) { c.moveTo(0, r * 0.8); c.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.7, -r * 1.2, 0, -r * 0.35); c.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.5, -r * 0.2, 0, r * 0.8); c.fill(); }
  else { c.moveTo(-r * 0.8, r * 0.25); c.lineTo(r * 0.8, r * 0.25); c.lineTo(r * 0.5, r * 0.75); c.lineTo(-r * 0.5, r * 0.75); c.fill(); c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(0, -r * 0.85); c.lineTo(r * 0.6, r * 0.1); c.fill(); } c.restore();
}
/** Malkind mit Latzhose und breiter Rolle */
function painter(c: Ctx, x: number, y: number, k: number, look: number, bump: number, hue: string, t: number): void {
  c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.2)', 0, 20 * k, 22 * k, 5 * k); c.scale(k * look, k); c.translate(0, -bump); for (const d of [-1, 1]) { line(c, '#3f6fb0', 8, d * 5, 4, d * 6, 16); oval(c, '#f5c23a', d * 6 + 2, 18, 6.5, 4); } box(c, '#fff6e4', -11, -18, 22, 20, 6); box(c, '#3f6fb0', -9, -9, 18, 17, 4); for (const d of [-1, 1]) line(c, '#3f6fb0', 3, d * 6, -9, d * 6, -18); const w = 3 * Math.sin(t * 9) * (bump > 0 ? 1 : 0.2); line(c, '#8a5c3a', 3.4, 10, -14, 30 + w, 8); line(c, '#fff6e4', 6, 8, -13, 17, -7); box(c, '#dcdfe4', 21 + w, 8, 22, 12, 5); box(c, hue, 21 + w, 12, 22, 8, 4); oval(c, '#e8b48c', 0, -29, 12, 12); for (const d of [-1, 1]) oval(c, '#23272f', 2 + d * 4, -29, 1.6, 2.2); c.strokeStyle = '#8a3a30'; c.lineWidth = 1.8; c.beginPath(); c.arc(2, -26, 4.4, 0.3, 2.84); c.stroke(); oval(c, hue, -7, -25, 2.6); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-15, -33); c.lineTo(0, -51); c.lineTo(15, -33); c.fill(); line(c, '#d8402f', 1.6, -8, -36, 6, -38); c.restore();
}
function thing(c: Ctx, x: number, y: number, k: number, i: number, t: number): void { // steht im Weg: Bank, Topf mit Pinsel, schlafende Katze
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.2)', 0, 18, 27, 6); if (i % 3 === 0) { for (const d of [-20, 16]) box(c, '#5a4030', d, 4, 5, 15, 1); box(c, '#a8703c', -27, -2, 54, 8, 2); box(c, '#a8703c', -27, -18, 54, 7, 2); box(c, '#c48a50', -27, -18, 54, 3, 1); } else if (i % 3 === 1) { box(c, '#aeb6c0', -19, -11, 38, 30, 5); box(c, WET[(i * 3) % 8], -19, -11, 38, 11, 4); oval(c, WET[(i * 3) % 8], 0, -11, 19, 6); oval(c, WET[(i * 3) % 8], -9, 2, 4, 9); line(c, '#8a5c3a', 5, 4, -11, 13, -31); } else { const z = Math.sin(t * 2) * 1.2; oval(c, '#e8a050', 4, 6, 22, 12 + z); oval(c, '#e8a050', -15, 2, 11, 10); c.fillStyle = '#e8a050'; c.beginPath(); c.moveTo(-24, -3); c.lineTo(-23, -14); c.lineTo(-15, -8); c.lineTo(-8, -14); c.lineTo(-6, -2); c.fill(); for (const d of [-19, -11]) line(c, '#5a3a20', 1.8, d - 2, 2, d + 2, 2); line(c, '#c47a30', 6, 24, 10, 14, 17, -8, 16); } c.restore();
}
function yard(c: Ctx, s: LoafShot, t: number, b: number): void {
  const g = s.town!, path = s.path ?? [g.start], was = s.was ?? path, k = size(g), z = k / 72, w = g.w * k, h = g.h * k, x0 = 500 - w / 2, y0 = 222 - h / 2, q = s.was ? ease(b, 0.05, 0.25 + 0.14 * Math.min(4, Math.abs(path.length - was.length))) : 1;
  box(c, '#b8b2a8', -60, -60, 1120, 840, 0); for (let i = 0; i < 60; i++) { const x = ((i * 379) % 1080) - 40, y = ((i * i * 53) % 560) - 30; box(c, i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(80,70,80,.09)', x, y, 46, 26, 4); } for (const [x, y] of [[96, 90], [890, 120], [120, 330], [880, 340]]) { oval(c, 'rgba(0,0,0,.15)', x, y + 20, 40, 12); oval(c, '#5f9a56', x, y, 38); oval(c, '#7ab46a', x - 9, y - 10, 21); }
  box(c, '#fff6e4', x0 - 13, y0 - 13, w + 26, h + 26, 12); box(c, '#8f8a86', x0 - 7, y0 - 7, w + 14, h + 14, 8);
  const long = path.length >= was.length ? path : was, u = was.length - 1 + (path.length - was.length) * q, i0 = Math.min(long.length - 1, Math.floor(u)), i1 = Math.min(long.length - 1, i0 + 1), f = u - i0, [ax, ay] = at(g, long[i0]), [bx, by] = at(g, long[i1]), vx = ax + (bx - ax) * f, vy = ay + (by - ay) * f;
  for (let i = 0; i < g.w * g.h; i++) {
    const [x, y] = at(g, i), m = long.indexOf(i), on = m >= 0 && m <= u + 0.35, hot = s.next?.includes(i); box(c, on ? WET[m % 8] : '#cdc7bd', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 7);
    if (hot) { c.save(); c.globalAlpha = 0.62 + 0.22 * Math.sin(t * 4); box(c, '#fffdf2', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 7); c.strokeStyle = '#ffb52a'; c.lineWidth = 5; c.strokeRect(x - k / 2 + 5, y - k / 2 + 5, k - 10, k - 10); c.restore(); } if (on) { box(c, 'rgba(255,255,255,.28)', x - k / 2 + 8, y - k / 2 + 7, k * 0.42, 5, 2.5); motif(c, i, x, y, k * 0.27, 'rgba(255,255,255,.92)'); } else if (g.homes.includes(i)) motif(c, i, x, y, k * 0.25, hot ? 'rgba(150,100,30,.6)' : 'rgba(255,255,255,.55)'); else if (i !== g.start) thing(c, x, y, z, i, t);
  }
  let look = 1; for (let i = i1; i > 0; i--) { const d = (long[i] % g.w) - (long[i - 1] % g.w); if (d) { look = d; break; } } painter(c, vx - 6 * look, vy - 2 * z, 1.02 * z, look, q < 1 ? 3 * Math.abs(Math.sin(t * 14)) : 0, WET[i0 % 8], t);
}
function school(c: Ctx, end: boolean, n: number, t: number): void {
  box(c, end ? '#8cc8ec' : '#9aa4b4', -60, -60, 1120, 420, 0); if (end) { glow(c, 'rgba(255,240,190,.8)', 830, 90, 170); for (let i = 0; i < 7; i++) { c.strokeStyle = WET[i]; c.lineWidth = 11; c.beginPath(); c.arc(500, 330, 330 - i * 11, Math.PI, 0); c.stroke(); } }
  box(c, end ? '#f4dcb0' : '#c4bcb0', 270, 116, 460, 180, 4); box(c, end ? '#c8685a' : '#8a7f7c', 254, 100, 492, 20, 4); c.fillStyle = end ? '#c8685a' : '#8a7f7c'; c.beginPath(); c.moveTo(430, 102); c.lineTo(500, 56); c.lineTo(570, 102); c.fill(); oval(c, '#fff6e4', 500, 84, 14); line(c, '#3a3040', 2.4, 500, 84, 500, 75); line(c, '#3a3040', 2.4, 500, 84, 507, 87); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) if (!(r && (i === 2 || i === 3))) { const x = 292 + i * 74; box(c, end ? '#ffe7a0' : '#6f7c8c', x, 134 + r * 78, 46, 50, 3); line(c, '#fff6e4', 3, x + 23, 134 + r * 78, x + 23, 184 + r * 78); } box(c, '#6a4a36', 466, 218, 68, 78, 4);
  box(c, end ? '#cdc7bd' : '#aaa49c', -60, 294, 1120, 480, 0); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const y = 296 + r * 40, k = 1 + r * 0.16, x = 500 + (i - 5.5) * 92 * k, m = i + r * 5; c.fillStyle = end ? WET[m % 8] : m % 2 ? '#b6b0a6' : '#a09a92'; c.beginPath(); c.moveTo(x - 44 * k, y + 1); c.lineTo(x + 44 * k, y + 1); c.lineTo(x + 50 * k, y + 38); c.lineTo(x - 50 * k, y + 38); c.fill(); if (end) motif(c, m, x, y + 20, 11 * k, 'rgba(255,255,255,.85)'); }
  if (end) { painter(c, 500, 356, 2, 1, 4 * Math.abs(Math.sin(t * 4)), '#d8609a', t); for (const [x, y, i] of [[310, 390, 1], [394, 408, 2], [606, 408, 3], [690, 390, 4]] as const) child(c, x, y - 6 * Math.abs(Math.sin(t * 5 + i)), 1.15, i, t + i, 'glad'); if (n > 1) for (let i = 0; i < 16; i++) { const q = (t * 0.18 + i * 0.137) % 1; c.globalAlpha = 1 - q; motif(c, i, 220 + ((i * 97) % 560), 340 - 280 * q, 11, WET[i % 8]); } c.globalAlpha = 1; }
  else { for (let i = 0; i < 5; i++) { const x = 566 + i * 40; box(c, '#aeb6c0', x - 15, 352 + (i % 2) * 14, 30, 30, 4); oval(c, WET[(i * 3) % 8], x, 354 + (i % 2) * 14, 15, 5); oval(c, WET[(i * 3) % 8], x - 6, 362 + (i % 2) * 14, 4, 10); } painter(c, 484, 350, 2.3, 1, 0, '#e2583c', t); for (const [x, y, i] of [[318, 392, 1], [394, 410, 4]] as const) child(c, x, y, 1.15, i, t + i, 'ask'); }
}
export function drawLoaf(c: Ctx, s: LoafShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; paint = !!s.kit;
  if (s.what === 'town') (paint ? yard : town)(c, s, t, b);
  else if (paint) school(c, s.what === 'end', s.n ?? 0, t);
  else {
    const end = s.what === 'end', g = c.createLinearGradient(0, -20, 0, 300); g.addColorStop(0, end ? '#8cc8ec' : '#8f9cb4'); g.addColorStop(1, end ? '#fdeecb' : '#e8cfa8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); c.fillStyle = end ? '#93b77a' : '#8a9a78'; c.fillRect(-60, 268, 1120, 500); oval(c, end ? '#d8cbb0' : '#c0b49c', 500, 400, 420, 88);
    for (const [x, k, i] of [[250, 2.6, 1], [386, 2.1, 6], [640, 2.2, 3], [772, 2.7, 4]] as const) { if (!end && i === 6) rubble(c, x, 262, 1.9, 2); else house(c, x, 246, k, i, end, t); }
    van(c, 500, 338, end ? 1.9 : 2.1, 1, end ? 0 : 1.2 * Math.abs(Math.sin(t * 9))); const m = end ? 'glad' : 'ask'; for (const [x, y, i] of [[330, 392, 1], [392, 412, 2], [606, 410, 3], [668, 392, 4]] as const) { child(c, x, y, 1.15, i, t + i, m); if (end) bread(c, x, y - 32 - 9 * Math.abs(Math.sin((t + i) * 6 + i)), 1.05); }
    if (end) for (let i = 0; i < 14; i++) { const q = (t * 0.2 + i * 0.137) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; const x = 230 + ((i * 97) % 560), y = 330 - 260 * q; c.beginPath(); c.moveTo(x, y + 9); c.bezierCurveTo(x - 17, y - 3, x - 7, y - 13, x, y - 4); c.bezierCurveTo(x + 7, y - 13, x + 17, y - 3, x, y + 9); c.fill(); c.restore(); }
    else for (let i = 0; i < 3; i++) { const q = (t * 0.12 + i / 3) % 1; oval(c, `rgba(90,86,92,${0.35 * (1 - q)})`, 386 + 30 * q, 220 - 190 * q, 20 + 34 * q, 16 + 24 * q); }
  }
  c.restore();
}
export function loafCard(c: WinCtx): string {
  const { s, esc } = c, x = s.loaf!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'schoolyard' : 'oven', 'play:loaf')}<b>${esc(say(x.kit ? 'lof_t_1' : 'lof_t'))}</b><p>${esc(say(x.kit ? 'lof_in_1' : 'lof_in'))}</p><div class="aims"><button data-a="film" data-v="${LOAF_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.backs || x.path.length > 1 ? (x.kit ? 'lof_on_1' : 'lof_on') : x.kit ? 'lof_go_1' : 'lof_go'))}<small>${esc(say(x.kit ? 'lof_go_s_1' : 'lof_go_s', { a: LOAF_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'loaf', cell: -1 }))}">${esc(say(x.kit ? 'lof_no_1' : 'lof_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
