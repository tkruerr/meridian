// Das große Radrennen: Streckenprofil oben, zwei Räder auf der Straße, Siegerehrung (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { BIKE_LEN, BIKE_STAB } from '../sim/bike';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const BIKE_FILM = 74; // Platz in FILMS (main.ts)
/** at: Abschnitt, lead und was: Vorsprung jetzt und vorher, pace: gerade gefahrenes Tempo */
export interface BikeShot { /** 1: Straußenrennen */ kit?: number; what: 'start' | 'ride' | 'end'; own: string; foe: string; route?: readonly number[]; at?: number; lead?: number; was?: number; pace?: number; n?: number }
const HIGH = [0, 1, -1], X0 = 226, W = 91;
/** Höhe des Profils am Anfang jedes Abschnitts */
const levels = (route: readonly number[]): number[] => { const l = [0]; for (const r of route) l.push(l[l.length - 1] + HIGH[r]); const lo = Math.min(...l); return l.map((v) => 128 - (v - lo) * 25); };
function bike(c: Ctx, x: number, y: number, k: number, a: number, col: string, skin: string, spin: number, low: boolean, glad = false): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); oval(c, 'rgba(0,0,0,.18)', 0, 2, 58, 6);
  for (const d of [-34, 34]) { c.strokeStyle = '#23272f'; c.lineWidth = 5; c.beginPath(); c.arc(d, -20, 19, 0, 7); c.stroke(); for (let i = 0; i < 3; i++) { const q = spin + i * 1.047; line(c, 'rgba(120,130,140,.8)', 1.4, d - 17 * Math.cos(q), -20 - 17 * Math.sin(q), d + 17 * Math.cos(q), -20 + 17 * Math.sin(q)); } }
  const px = 9 * Math.cos(spin * 0.7), py = 9 * Math.sin(spin * 0.7), hipX = -16, hipY = -62, shX = low ? 16 : 6, shY = low ? -84 : -98;
  const leg = (sx: number, sy: number, f: string): void => { const kx = (hipX + sx) / 2 + 12, ky = (hipY + sy) / 2 - 5; line(c, f, 9, hipX, hipY, kx, ky, sx, sy); box(c, '#fff', sx - 5, sy - 3, 13, 6, 3); };
  leg(-px, -19 - py, '#1c2026'); line(c, col, 5, -34, -20, -14, -52, 22, -52, 0, -20, -34, -20); line(c, col, 5, 0, -20, -17, -56); line(c, col, 5, 34, -20, 22, -58); line(c, '#23272f', 5, 22, -58, 33, -62); box(c, '#23272f', -26, -61, 19, 5, 2); leg(px, -19 + py, '#2c323c');
  line(c, col, 19, hipX, hipY - 6, shX, shY); if (glad) for (const d of [-1, 1]) line(c, skin, 7, shX, shY, shX + 22 * d, shY - 34); else line(c, skin, 7, shX, shY + 3, shX + 18, shY + 19, 32, -61);
  oval(c, skin, shX + 13, shY - 17, 12, 13); c.fillStyle = col; c.beginPath(); c.ellipse(shX + 11, shY - 23, 15, 10, 0.15, 3.1, 6.4); c.fill(); line(c, 'rgba(255,255,255,.75)', 2.6, shX + 2, shY - 28, shX + 20, shY - 28); oval(c, '#23272f', shX + 18, shY - 17, 2); c.strokeStyle = '#8a3a30'; c.lineWidth = 2; c.beginPath(); c.arc(shX + 18, shY - 12, 4, 0.3, 2.2); c.stroke(); c.restore();
}
function land(c: Ctx, t: number, roll: number): void {
  const g = c.createLinearGradient(0, -20, 0, 320); g.addColorStop(0, '#7cc6f0'); g.addColorStop(1, '#eaf7fb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let i = 0; i < 4; i++) { const x = ((i * 310 + t * 6) % 1240) - 120, y = 180 + (i % 2) * 26; for (const [d, r] of [[-26, 14], [0, 22], [28, 15]]) oval(c, 'rgba(255,255,255,.8)', x + d, y, r * 1.4, r * 0.7); }
  for (const [f, h, y, v] of [['#a9cfa0', 70, 300, 0.12], ['#8cc07c', 44, 322, 0.3]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 760); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, y - h * (0.5 + 0.5 * Math.sin((x + roll * v) / 120)) - 12 * Math.sin((x + roll * v) / 47)); c.lineTo(1060, 760); c.fill(); }
}
function flag(c: Ctx, x: number, y: number, t: number): void { line(c, '#5a5f68', 4, x, y, x, y - 30); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) box(c, (i + k) % 2 ? '#23272f' : '#fff', x + i * 6, y - 30 + k * 6 + Math.sin(t * 5 + i), 6, 6, 0); }
function profile(c: Ctx, s: BikeShot, t: number, b: number): void {
  const route = s.route!, y = levels(route), at = s.at ?? 0, q = s.pace === undefined ? 0 : ease(b, 0.2, 2.6); box(c, 'rgba(255,255,255,.86)', X0 - 16, 48, BIKE_LEN * W + 34, 100, 12);
  route.forEach((r, i) => { const x = X0 + i * W, now = i === at, old = i < at; c.fillStyle = ['#8fbf6a', '#d9774a', '#58a8d8'][r]; c.globalAlpha = old ? 0.35 : 1; c.beginPath(); c.moveTo(x + 1, 140); c.lineTo(x + 1, y[i]); c.lineTo(x + W - 1, y[i + 1]); c.lineTo(x + W - 1, 140); c.fill(); c.globalAlpha = 1; if (now) { c.strokeStyle = '#23272f'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 1, y[i]); c.lineTo(x + W - 1, y[i + 1]); c.stroke(); } });
  flag(c, X0 + BIKE_LEN * W - 4, y[BIKE_LEN], t); const u = at + q, i = Math.min(BIKE_LEN - 1, Math.floor(u)), f = Math.min(1, u - i), px = X0 + u * W, py = y[i] + (y[i + 1] - y[i]) * f; c.fillStyle = s.own; c.beginPath(); c.moveTo(px, py - 3); c.lineTo(px - 10, py - 21); c.lineTo(px + 10, py - 21); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
}
/** 1: Straußenrennen in der Savanne */
function ostrich(c: Ctx, x: number, y: number, k: number, col: string, skin: string, spin: number, low: boolean, glad = false): void {
  const hop = 4 * Math.sin(spin * 2), P = '#f4a890'; c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(60,30,10,.2)', 0, 2, 50, 6); const leg = (u: number, f: string): void => { const fx = 26 * Math.cos(u), fy = -Math.max(0, 22 * Math.sin(u)), kx = fx * 0.35 - 12, ky = -34 + fy * 0.4; line(c, f, 6, 0, -58, kx, ky, fx, fy - 3); line(c, f, 6, fx - 3, fy - 2, fx + 13, fy - 1); }; leg(spin + 3.14, '#d88a74'); c.translate(0, hop);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(-30, -70); c.rotate(-0.7 + i * 0.3 + 0.08 * Math.sin(spin * 2 + i)); oval(c, i % 2 ? '#fff' : '#e8e0f0', -17, 0, 21, 8); c.restore(); } const nx = low ? 56 : 36, ny = low ? -108 : -134; c.strokeStyle = P; c.lineWidth = 9; c.beginPath(); c.moveTo(24, -70); c.quadraticCurveTo(low ? 40 : 46, -84, nx, ny); c.stroke(); oval(c, '#4a4258', 0, -68, 38, 22); oval(c, '#5e5470', -8, -73, 24, 12); for (let i = 0; i < 4; i++) oval(c, '#3a3448', -24 + i * 14, -54 + (i % 2) * 3, 10, 6); c.translate(0, -hop); leg(spin, P); c.translate(0, hop);
  oval(c, P, nx + 3, ny - 5, 12, 10); c.fillStyle = '#ffb03a'; c.beginPath(); c.moveTo(nx + 11, ny - 10); c.lineTo(nx + 30, ny - 3); c.lineTo(nx + 11, ny + 1); c.fill(); oval(c, '#fff', nx + 5, ny - 9, 5.6, 6); oval(c, '#23272f', nx + 6.5, ny - 9, 3); for (const d of [-5, 0, 5]) line(c, '#4a4258', 2, nx + d * 0.4, ny - 13, nx + d - 3, ny - 24);
  line(c, '#e8d060', 2.4, nx, ny, 12, -96); line(c, '#3a3f52', 9, -4, -84, 10, -66, 6, -52); line(c, col, 19, -5, -90, low ? 6 : 0, -112); if (glad) for (const d of [-1, 1]) line(c, skin, 7, 0, -114, 22 * d, -146); else line(c, skin, 7, 0, -110, 16, -96); const hx = low ? 13 : 3; oval(c, skin, hx, -130, 12, 13); oval(c, '#e8c06a', hx, -137, 22, 5); c.fillStyle = '#e8c06a'; c.beginPath(); c.arc(hx, -138, 12, Math.PI, 0); c.fill(); line(c, col, 4, hx - 11, -140, hx + 11, -140); oval(c, '#23272f', hx + 6, -129, 2); c.strokeStyle = '#8a3a30'; c.lineWidth = 2; c.beginPath(); c.arc(hx + 5, -125, 4, 0.3, 2.4); c.stroke(); c.restore();
}
/** Erdmännchen am Wegrand */
function meerkat(c: Ctx, x: number, y: number, k: number, t: number): void { c.save(); c.translate(x, y - 5 * Math.abs(Math.sin(t * 5))); c.scale(k, k); const F = '#e8b878'; line(c, '#c89458', 5, 8, -4, 22, -2); oval(c, F, 0, -22, 11, 23); oval(c, '#fff0d8', 0, -20, 6.5, 16); for (const d of [-1, 1]) { line(c, F, 5, d * 8, -32, d * 17, -48 - 4 * Math.sin(t * 8 + d)); oval(c, F, d * 6, -1, 6, 4); oval(c, '#a8703c', d * 9, -58, 4); } oval(c, F, 0, -53, 11.5, 11); for (const d of [-1, 1]) { oval(c, '#8a5a34', d * 4.6, -54, 4.2, 4.6); oval(c, '#fff', d * 4.4, -55, 2); oval(c, '#23272f', d * 4.4, -54.6, 1.3); } oval(c, '#fff0d8', 0, -47, 5, 4); oval(c, '#4a2a1c', 0, -49, 2.2, 1.7); c.restore(); }
function acacia(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); line(c, '#8a5a3a', 8, 0, 2, 2, -50); line(c, '#8a5a3a', 5, 2, -40, -24, -74); line(c, '#8a5a3a', 5, 2, -44, 26, -76); for (const [u, v, r] of [[-26, -80, 34], [24, -82, 36], [0, -92, 40]]) oval(c, v < -90 ? '#b4e05a' : '#98cc48', u, v, r, 13); c.restore(); }
function savanna(c: Ctx, t: number, roll: number): void {
  const g = c.createLinearGradient(0, -20, 0, 320); g.addColorStop(0, '#ffb870'); g.addColorStop(0.6, '#ffdc98'); g.addColorStop(1, '#fff2cc'); c.fillStyle = g; c.beginPath(); c.rect(-60, -60, 1120, 460); c.fill(); oval(c, '#fff6d0', 690, 196, 44); glow(c, 'rgba(255,240,180,.7)', 690, 196, 150); c.fillStyle = '#c8a0b8'; c.beginPath(); c.moveTo(180, 300); c.lineTo(330, 184); c.lineTo(400, 184); c.lineTo(560, 300); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(304, 204); c.lineTo(330, 184); c.lineTo(400, 184); c.lineTo(428, 204); c.lineTo(396, 212); c.lineTo(368, 202); c.lineTo(338, 214); c.fill();
  for (const [f, h, y, v] of [['#e8c070', 40, 302, 0.12], ['#dcae58', 26, 322, 0.3]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 760); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, y - h * (0.5 + 0.5 * Math.sin((x + roll * v) / 130)) - 5 * Math.sin((x + roll * v) / 47)); c.lineTo(1060, 760); c.fill(); }
  for (let i = 0; i < 4; i++) { const x = ((((i * 330 - roll * 0.3) % 1320) + 1320) % 1320) - 130; acacia(c, x, 306 + (i % 2) * 6, 0.62 + (i % 3) * 0.12); } for (let i = 0; i < 2; i++) { const x = ((((i * 640 + 200 - roll * 0.2) % 1280) + 1280) % 1280) - 120, n = 3 * Math.sin(t + i); line(c, '#e8a83a', 6, x, 304, x + 3, 268); line(c, '#e8a83a', 6, x + 26, 304, x + 23, 268); oval(c, '#f0b848', x + 13, 264, 21, 12); line(c, '#f0b848', 8, x + 28, 260, x + 42 + n, 210); oval(c, '#f0b848', x + 48 + n, 208, 11, 6); for (const [u, v] of [[4, 262], [15, 268], [22, 259]]) oval(c, '#a8682a', x + u, v, 4, 3); }
}
function safari(c: Ctx, s: BikeShot, t: number, b: number): void {
  if (s.what === 'ride') {
    const going = s.pace !== undefined, r = s.route![s.at ?? 0], a = [0, -0.13, 0.13][r], v = going ? [1, 1.7, 2.8][s.pace!] * (r === 2 ? 1.4 : r === 1 ? 0.7 : 1) : 0.8, roll = t * 150 * v; savanna(c, t, roll);
    c.save(); c.translate(500, 330); c.rotate(a); c.fillStyle = '#e8b85c'; c.beginPath(); c.rect(-800, -8, 1600, 700); c.fill(); box(c, '#d89a5c', -800, 0, 1600, 58, 0); for (let i = 0; i < 20; i++) { const x = ((((i * 88 - roll) % 1760) + 1760) % 1760) - 880; oval(c, 'rgba(140,80,40,.3)', x, 12 + ((i * 17) % 40), 13, 3.4); } for (let i = 0; i < 9; i++) { const x = ((((i * 210 - roll) % 1890) + 1890) % 1890) - 945; if (i % 3) for (let q = -3; q <= 3; q++) line(c, q % 2 ? '#f8dc7a' : '#c8983c', 3, x + q * 4, -4, x + q * 9 + 2 * Math.sin(t * 3 + i), -34 + Math.abs(q) * 4); else for (const d of [-16, 14]) meerkat(c, x + d, -4, 0.72, t + i + d); }
    const lead = (s.was ?? s.lead ?? 0) + ((s.lead ?? 0) - (s.was ?? s.lead ?? 0)) * (going ? ease(b, 0.4, 2.6) : 1), gap = Math.max(-190, Math.min(190, lead * 48)), spin = t * (4 + 2.4 * v); ostrich(c, -30 - gap / 2, 24, 0.84, s.foe, '#8a5a3c', spin * 0.95 + 1, r === 2); ostrich(c, 14 + gap / 2, 48, 0.95, s.own, '#f0c9a4', spin, r === 2 || s.pace === 2);
    for (let i = 0; i < 5; i++) { const q = (t * 1.6 * Math.max(1, v * 0.7) + i * 0.2) % 1; oval(c, `rgba(244,214,160,${0.7 * (1 - q)})`, gap / 2 - 26 - 96 * q, 44 - 20 * q, 7 + 13 * q, 5 + 9 * q); } if (s.pace === 2) for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i * 0.25) % 1; line(c, `rgba(255,255,255,${0.8 * (1 - q)})`, 4, -70 + gap / 2 - 90 * q, -30 - i * 24, -110 + gap / 2 - 90 * q, -30 - i * 24); } if (s.pace === 0) for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; c.globalAlpha = 1 - q; oval(c, '#8ad8ff', 40 + gap / 2 + 10 * i, -96 - 34 * q, 5, 7); c.globalAlpha = 1; }
    c.restore(); profile(c, s, t, b); return;
  }
  savanna(c, t, 0); c.fillStyle = '#e8b85c'; c.beginPath(); c.rect(-60, 304, 1120, 460); c.fill(); box(c, '#d89a5c', -60, 330, 1120, 64, 0); for (const x of [250, 750]) line(c, '#8a5a3a', 15, x, 66, x, 336); box(c, '#d8402f', 236, 58, 528, 50, 6); for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? '#fff6e0' : '#ffce5a'; c.beginPath(); c.moveTo(240 + i * 24, 106); c.lineTo(264 + i * 24, 106); c.lineTo(252 + i * 24, 126 + 2 * Math.sin(t * 3 + i)); c.fill(); } for (const x of [286, 318, 350, 650, 682, 714]) meerkat(c, x, 330, 0.95, t + x);
  const n = s.n ?? 0, end = s.what === 'end', lead = end ? (n > 2 ? 62 : n > 1 ? 0 : -90) : 0; ostrich(c, 456 - lead, 362, 0.9, s.foe, '#8a5a3c', end ? t * 5 : 1.5, false, end && n < 2); ostrich(c, 536 + lead, 388, 1.02, s.own, '#f0c9a4', end ? t * 5 + 1 : 1.3, false, end && n > 1);
  if (end) for (let i = 0; i < 40; i++) { const q = (t * 0.24 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 460 * q, 8, 12, 2); }
}
export function drawBike(c: Ctx, s: BikeShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.kit) safari(c, s, t, b);
  else if (s.what === 'ride') {
    const going = s.pace !== undefined, r = s.route![s.at ?? 0], a = [0, -0.13, 0.13][r], v = going ? [1, 1.7, 2.8][s.pace!] * (r === 2 ? 1.4 : r === 1 ? 0.7 : 1) : 0.8, roll = t * 150 * v; land(c, t, roll);
    c.save(); c.translate(500, 330); c.rotate(a); c.fillStyle = '#6fae58'; c.fillRect(-800, -8, 1600, 700); box(c, '#5f6670', -800, 0, 1600, 58, 0); for (let i = 0; i < 16; i++) box(c, '#fff', ((((i * 110 - roll) % 1760) + 1760) % 1760) - 880, 27, 50, 5, 0); for (let i = 0; i < 9; i++) { const x = ((((i * 210 - roll) % 1890) + 1890) % 1890) - 945; c.save(); c.translate(x, -8); if (i % 3) { box(c, '#7a5236', -4, -24, 8, 26, 2); oval(c, '#4a9150', 0, -42, 21, 25); } else { c.scale(0.62, 0.62); child(c, 0, -4, 1, i % 5, t + i, 'glad'); } c.restore(); }
    const lead = (s.was ?? s.lead ?? 0) + ((s.lead ?? 0) - (s.was ?? s.lead ?? 0)) * (going ? ease(b, 0.4, 2.6) : 1), gap = Math.max(-190, Math.min(190, lead * 48)), spin = t * 5 * v; bike(c, 6 - gap / 2, 26, 1.02, 0, s.foe, '#8a5a3c', spin * 0.95 + 1, r === 2); bike(c, 6 + gap / 2, 48, 1.14, 0, s.own, '#f0c9a4', spin, r === 2 || s.pace === 2);
    if (s.pace === 2) for (let i = 0; i < 5; i++) { const q = (t * 2.4 + i * 0.2) % 1; line(c, `rgba(255,255,255,${0.8 * (1 - q)})`, 4, -80 + gap / 2 - 90 * q, -20 - i * 18, -120 + gap / 2 - 90 * q, -20 - i * 18); } if (s.pace === 0) for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; c.globalAlpha = 1 - q; oval(c, '#8ad8ff', 30 + gap / 2 + 10 * i, -70 - 34 * q, 5, 7); c.globalAlpha = 1; }
    c.restore(); profile(c, s, t, b);
  } else {
    land(c, t, 0); c.fillStyle = '#6fae58'; c.fillRect(-60, 300, 1120, 460); box(c, '#5f6670', -60, 326, 1120, 64, 0); for (let i = 0; i < 12; i++) box(c, '#fff', i * 100 - 60, 356, 50, 5, 0);
    for (const x of [250, 750]) box(c, '#c9d0d8', x - 9, 70, 18, 252, 3); box(c, '#d8402f', 236, 62, 528, 50, 6); for (let i = 0; i < 26; i++) for (let k = 0; k < 2; k++) box(c, (i + k) % 2 ? '#23272f' : '#fff', 240 + i * 20, 96 + k * 8, 20, 8, 0);
    for (const [x, i] of [[300, 1], [352, 3], [648, 2], [700, 4]] as const) child(c, x, 318, 0.8, i, t + i, 'glad'); const n = s.n ?? 0, end = s.what === 'end', lead = end ? (n > 2 ? 62 : n > 1 ? 0 : -62) : 0, back = end ? 0 : 0;
    bike(c, 470 - lead + back, 352, 1.05, 0, s.foe, '#8a5a3c', end ? t * 2 : 0.6, false, end && n < 2); bike(c, 500 + lead, 380, 1.18, 0, s.own, '#f0c9a4', end ? t * 2 : 0, false, end && n > 1);
    if (end) for (let i = 0; i < 40; i++) { const q = (t * 0.24 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 460 * q, 8, 12, 2); }
  }
  c.restore();
}
export function bikeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.bike!, kit = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'ostriches' : 'bikes', 'play:bike', x.foe)}<b>${esc(say('rdr_t' + kit))}</b><p>${esc(say('rdr_in' + kit, { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${BIKE_FILM}">${c.icon('Play')}<span>${esc(say((x.paces.length ? 'rdr_on' : 'rdr_go') + kit))}<small>${esc(say('rdr_go_s', { a: BIKE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'bike', pace: -1 }))}">${esc(say('rdr_no' + kit))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
