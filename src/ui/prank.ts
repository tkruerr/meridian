// Wer ist da? im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): die Person am anderen Ende der Leitung und ihre Antworten auf Zetteln.

import { PRANK_STAB } from '../sim/prank';
import { topicHtml } from './art';
import type { Face, Land } from './filmset';
import { t as say } from './i18n';
import { drawPet } from './pet';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PRANK_FILM = 81; // Platz in FILMS (main.ts)
/** Zettel mit einer Antwort: welche Frage, was gesagt wurde, ob das Lexikon zustimmt (undefined: nicht nachgeschlagen) */
export interface PrankNote { i: number; text: string; ok?: boolean }
export interface PrankShot { /** 1: Maskenball */ kit?: number; what: 'start' | 'call' | 'real' | 'fake' | 'end'; land?: Land; face?: Face; notes?: readonly PrankNote[]; fresh?: number; who?: number; n?: number; own?: Land }
export interface PrankTools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (f: Face, x: number, y: number, k: number, mood: number) => void }
const INK = '#17202e';
const poly = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
function room(c: Ctx): void {
  fill(c, ['#2f5a62', '#4a7f80'], -60, 290); for (let i = 0; i < 14; i++) for (let r = 0; r < 5; r++) oval(c, 'rgba(255,240,200,.08)', -30 + i * 84 + (r % 2) * 42, -20 + r * 66, 11, 15); fill(c, ['#9a6238', '#5e3820'], 290, 700); box(c, '#c08850', -60, 284, 1120, 11, 0);
}
function phone(c: Ctx, x: number, y: number, k: number, t: number, ring: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (ring) c.rotate(0.035 * Math.sin(t * 40) * (t % 1.6 < 0.9 ? 1 : 0)); oval(c, 'rgba(20,10,6,.35)', 0, 4, 76, 11); poly(c, '#b8241c', [-64, 0, -42, -58, 42, -58, 64, 0]); poly(c, '#e0483a', [-54, -4, -36, -52, 36, -52, 54, -4]); oval(c, '#fff6e2', 0, -27, 23, 21); for (let i = 0; i < 9; i++) { const a = i * 0.62 - 1.2; oval(c, INK, 15 * Math.cos(a), -27 + 14 * Math.sin(a), 3, 3); } oval(c, '#f4c84a', 0, -27, 6, 6);
  const up = ring ? 7 * Math.abs(Math.sin(t * 20)) * (t % 1.6 < 0.9 ? 1 : 0) : 0; if (ring) { c.translate(0, -up); line(c, '#8a1814', 17, -46, -72, 46, -72); for (const d of [-1, 1]) oval(c, '#b8241c', 52 * d, -66, 18, 14); } c.restore();
  if (ring && t % 1.6 < 0.9) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { c.strokeStyle = '#ffe27a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y - 60 * k, (84 + i * 22) * k, d > 0 ? -0.5 : 3.64 - 0.0 - 1, d > 0 ? 0.5 : 3.64); c.stroke(); }
}
/** Rundes Fenster in die Leitung */
function lens(c: Ctx, cols: [string, string], inside: () => void): void {
  c.save(); c.translate(500, 170); c.scale(0.9, 0.9); c.translate(-500, -152); oval(c, 'rgba(8,16,24,.35)', 500, 160, 132, 132); oval(c, '#f4c84a', 500, 152, 128, 128); c.beginPath(); c.arc(500, 152, 118, 0, 7); c.clip(); const g = c.createLinearGradient(0, 30, 0, 275); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(370, 20, 260, 260); inside(); c.restore();
}
function cord(c: Ctx, t: number): void { c.strokeStyle = '#b8241c'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(310 + 80 * u + 7 * Math.cos(i * 1.5), 272 - 80 * u + 7 * Math.sin(i * 1.5) + 3 * Math.sin(t * 3 + u * 6)); } c.stroke(); }
/** Zettel auf dem Schreibtisch, je Frage ein eigenes Bild */
function note(c: Ctx, q: PrankNote, x: number, y: number, a: number): void {
  c.save(); c.globalAlpha = Math.min(1, a * 1.4); c.translate(x, y - 46 * (1 - a)); c.rotate((q.i - 1) * 0.035); box(c, 'rgba(20,10,6,.3)', -88, -40, 184, 92, 5); box(c, '#fffaf0', -92, -46, 184, 92, 4); box(c, ['#6ab0e0', '#8ac46a', '#f0b84a'][q.i], -92, -46, 184, 11, 3);
  if (q.i === 0) { box(c, '#8a5a34', -80, -27, 52, 44, 3); box(c, '#9ad4f4', -76, -23, 44, 36, 0); poly(c, '#b8523a', [-74, 13, -74, -3, -66, -12, -58, -3, -58, 13]); box(c, '#e8dcc0', -54, -14, 14, 27, 0); line(c, '#8a5a34', 3, -54, -24, -54, 14); }
  else if (q.i === 1) { for (let i = 0; i < 4; i++) { poly(c, '#c89a5a', [-80 + i * 14, 16, -80 + i * 14, -14, -75 + i * 14, -22, -70 + i * 14, -14, -70 + i * 14, 16]); } line(c, '#a87a3c', 4, -82, -4, -26, -4); oval(c, '#e0b08a', -44, -24, 8, 8); }
  else { oval(c, '#4a9ad0', -53, -4, 25, 25); poly(c, '#6ab05a', [-66, -18, -50, -22, -46, -8, -58, 4, -68, -4]); poly(c, '#6ab05a', [-46, 2, -36, -4, -34, 10, -44, 16]); }
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; const words = q.text.split(' '), rows = words.length > 1 && q.text.length > 11 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [q.text]; let z = 22; do { c.font = `700 ${z}px sans-serif`; z--; } while (z > 10 && rows.some((r) => c.measureText(r).width > 104)); rows.forEach((r, i) => c.fillText(r, 32, -4 + (i - (rows.length - 1) / 2) * (z + 5)));
  if (q.ok !== undefined) { oval(c, q.ok ? '#3a9a5a' : '#d8402f', 84, -40, 18, 18); if (q.ok) { line(c, '#fff', 5, 76, -40, 82, -33); line(c, '#fff', 5, 82, -33, 93, -47); } else { line(c, '#fff', 5, 77, -47, 91, -33); line(c, '#fff', 5, 91, -47, 77, -33); } } c.restore();
}
function hall(c: Ctx, t: number): void {
  fill(c, ['#5a2448', '#8a3a58', '#b8605a'], -60, 290); for (let i = 0; i < 7; i++) { const x = 20 + i * 160; box(c, 'rgba(255,214,150,.13)', x - 34, 20, 68, 230, 34); box(c, '#f0cf8a', x - 88, -60, 17, 350, 2); box(c, '#d8ae62', x - 93, 270, 27, 14, 2); box(c, '#d8ae62', x - 93, 12, 27, 10, 2); }
  for (let i = 0; i < 6; i++) { const u = 0.5 * Math.sin(t * 0.9 + i * 1.1), x = 60 + i * 176 + 22 * u; if (Math.abs(x - 500) < 150) continue; c.save(); c.translate(x, 288); c.rotate(0.06 * u); c.globalAlpha = 0.34; for (const d of [-1, 1]) { oval(c, '#2a1030', d * 17, -108, 13, 15); poly(c, '#2a1030', d < 0 ? [-26, -92, -8, -92, 2, 0, -46, 0] : [8, -92, 26, -92, 32, 0, 6, 0]); } line(c, '#2a1030', 8, -12, -76, 14, -82); c.restore(); }
  line(c, '#d8ae62', 4, 500, -60, 500, 0); glow(c, 'rgba(255,226,150,.5)', 500, 20, 260); for (let i = 0; i < 7; i++) { const x = 500 + (i - 3) * 38, y = 14 - 0.4 * (i - 3) * (i - 3) + 9; box(c, '#fff4dc', x - 4, y - 20, 8, 18, 2); oval(c, '#ffe27a', x, y - 26, 4, 7 + Math.sin(t * 9 + i)); } c.strokeStyle = '#e6b93f'; c.lineWidth = 6; c.beginPath(); c.moveTo(380, 14); c.quadraticCurveTo(500, 46, 620, 14); c.stroke();
  fill(c, ['#7a3a3a', '#43203a'], 290, 700); for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) if ((i + r) % 2) poly(c, 'rgba(255,214,170,.09)', [-60 + i * 84, 296 + r * 60, -18 + i * 84, 296 + r * 60, -32 + i * 90, 356 + r * 60, -80 + i * 90, 356 + r * 60]);
}
const CAPE = ['#2f7a6a', '#3a4aa0', '#8a3a9a'], RUFF = '#fff6e4';
const collar = (c: Ctx, y: number): void => { for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#e8dcc8' : RUFF, (i - 4) * 12, y + 5 - 0.35 * (i - 4) * (i - 4), 9, 12); };
/** Masken: Fuchs, Sonne, Eule; Mitte des Gesichts bei 0 */
function mask(c: Ctx, w: number, t: number): void {
  if (w === 0) { for (const e of [-1, 1]) { poly(c, '#f0803a', [e * 44, -58, e * 8, -34, e * 40, -4]); poly(c, '#4a2a2a', [e * 40, -48, e * 20, -32, e * 36, -16]); } poly(c, '#f0803a', [-42, -28, 42, -28, 40, 6, 0, 44, -40, 6]); poly(c, '#fff6e4', [-41, 0, -14, 4, 0, 44, -34, 14]); poly(c, '#fff6e4', [41, 0, 14, 4, 0, 44, 34, 14]); oval(c, INK, 0, 40, 7, 5.5); }
  else if (w === 1) { for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.06 * Math.sin(t), z = i % 2 ? 62 : 52; poly(c, i % 2 ? '#f0a02a' : '#ffd04a', [36 * Math.cos(a - 0.2), 36 * Math.sin(a - 0.2), z * Math.cos(a), z * Math.sin(a), 36 * Math.cos(a + 0.2), 36 * Math.sin(a + 0.2)]); } oval(c, '#ffd95a', 0, 0, 40, 40); for (const e of [-1, 1]) oval(c, '#f59a4a', e * 24, 12, 8, 6); c.strokeStyle = '#a85a1a'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 8, 14, 0.3, 2.84); c.stroke(); }
  else { for (let i = 0; i < 7; i++) oval(c, ['#3aa394', '#5ac8e0', '#e06aa0'][i % 3], (i - 3) * 13, -52 + 2 * (i - 3) * (i - 3), 6, 20, (i - 3) * 0.16); oval(c, '#7a5ac8', 0, 0, 41, 40); for (const e of [-1, 1]) { poly(c, '#7a5ac8', [e * 40, -44, e * 10, -34, e * 36, -10]); oval(c, '#fff4d8', e * 18, -5, 19, 19); } poly(c, '#f0a020', [-8, 8, 8, 8, 0, 26]); }
  for (const e of [-1, 1]) { const X = e * 17, on = t % 3.6 > 0.16; oval(c, '#1a1420', X, -6, 11, 8.5); if (on) { oval(c, '#fff', X, -6, 6.5, 6); oval(c, INK, X + 2 * Math.sin(t * 0.8), -6, 3.2, 3.6); } }
}
/** Maskierter Gast bis zur Tischkante; x Mitte, y Kinn */
function guest(c: Ctx, x: number, y: number, k: number, w: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(0.03 * Math.sin(t * 1.6 + w)); poly(c, CAPE[w], [-46, 30, 46, 30, 92, 190, -92, 190]); oval(c, CAPE[w], 0, 44, 58, 28); poly(c, 'rgba(255,255,255,.12)', [-14, 34, 14, 34, 24, 190, -24, 190]); for (let i = 0; i < 3; i++) oval(c, '#ffd95a', 0, 66 + i * 26, 5, 5); oval(c, '#3a2a3a', 0, -20, 45, 48); collar(c, 32); c.translate(0, -8); mask(c, w, t); c.restore();
}
function reveal(c: Ctx, w: number, t: number): void {
  c.save(); c.beginPath(); c.rect(-60, -60, 1120, 346); c.clip(); const j = 3 * Math.abs(Math.sin(t * 5));
  if (w === 0) { child(c, 500, 212 - j, 2.1, 1, t, 'glad'); poly(c, CAPE[0], [448, 118, 552, 118, 598, 300, 402, 300]); oval(c, CAPE[0], 500, 122, 56, 20); oval(c, '#1c2430', 500, 206, 40, 42); c.save(); c.beginPath(); c.ellipse(500, 206, 40, 42, 0, 0, 7); c.clip(); child(c, 500, 290, 1.5, 4, t, 'glad'); c.restore(); }
  else if (w === 1) { drawPet(c, 'goose', 484, 280, 2.1, t, 'sing'); c.save(); c.translate(604, 196); c.rotate(0.3); line(c, '#d8ae62', 6, 0, 30, 0, 96); c.scale(0.7, 0.7); mask(c, 1, t); c.restore(); }
  else { child(c, 500, 290, 2.6, 4, t, 'glad'); const y = 146 - 8 * Math.abs(Math.sin(t * 6)); oval(c, '#e0304a', 500, 158, 11, 11); for (const [d, f] of [[-1, '#e0483a'], [0, '#ffd04a'], [1, '#3aa394']] as const) { poly(c, f, [500 + d * 26 - 24, y - 26, 500 + d * 26 + 24, y - 26, 500 + d * 66, y - 78 - (d ? 0 : 20)]); oval(c, '#ffe9a0', 500 + d * 66, y - 78 - (d ? 0 : 20), 8, 8); } } c.restore();
}
/** Gästetisch, auf dem die Antwortzettel liegen, mit Bowle und Fächer */
function buffet(c: Ctx, t: number): void {
  box(c, '#fff6e4', -60, 282, 1120, 140, 0); for (let i = 0; i < 19; i++) oval(c, '#e8d8c4', -40 + i * 60, 420, 30, 14); box(c, '#ead9c0', -60, 282, 1120, 7, 0); c.save(); c.translate(84, 100); c.scale(0.68, 0.68); oval(c, 'rgba(90,40,40,.2)', 268, 372, 62, 9); c.fillStyle = 'rgba(200,230,245,.9)'; c.beginPath(); c.arc(268, 318, 50, 0, Math.PI); c.fill(); c.fillStyle = '#e0486a'; c.beginPath(); c.arc(268, 322, 44, 0, Math.PI); c.fill(); for (let i = 0; i < 3; i++) oval(c, ['#ffd04a', '#8ac46a', '#ffd04a'][i], 246 + i * 22, 322 + 2 * Math.sin(t * 2 + i), 9, 5); line(c, '#fff', 3, 218, 318, 318, 318); box(c, '#c8dce8', 256, 364, 24, 8, 2); line(c, '#d8ae62', 5, 296, 330, 326, 288); c.restore();
}
function masked(c: Ctx, s: PrankShot, t: number, b: number, k: PrankTools): void {
  hall(c, t); const w = (((s.who ?? 0) % 3) + 3) % 3, conf = (n: number): void => { for (let i = 0; i < n; i++) { const u = (t * 0.22 + i * 0.137) % 1; box(c, ['#ffd04a', '#e0483a', '#5ac8b8', '#fff'][i % 4], 190 + ((i * 97) % 620) + 16 * Math.sin(t * 3 + i), -20 + 400 * u, 8, 12, 1); } };
  if (s.what === 'start') { guest(c, 372, 186, 1.05, 0, t); guest(c, 628, 186, 1.05, 2, t + 1); guest(c, 500, 206, 1.2, 1, t + 2); fill(c, ['#7a3a3a', '#43203a'], 372, 700); conf(18); }
  else if (s.what === 'end') { const n = s.n ?? 1; for (const [i, x] of [230, 328, 672, 770].entries()) child(c, x, 356, 1.55, i + 1, t + i, n > 1 ? 'glad' : 'calm'); drawPet(c, 'goose', 482, 356, 1.9, t, 'sing'); for (let i = 0; i < 3; i++) { const x = 420 + i * 80, y = 118 - (i === 1 ? 16 : 0), on = i < n; c.fillStyle = on ? '#ffd84a' : 'rgba(255,255,255,.22)'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -1.571 + j * 0.628 + 0.05 * Math.sin(t * 3 + i), r = j % 2 ? 14 : 32; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); } if (n > 1) conf(34); }
  else {
    if (s.what === 'call') { guest(c, 500, 158, 1.24, w, t); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#ffe9b0'; c.lineWidth = 5; c.beginPath(); c.arc(588, 172, 20 + 40 * u, -0.7, 0.7); c.stroke(); c.globalAlpha = 1; } }
    else if (s.what === 'real') { if (s.face) k.bust(s.face, 500 - 42 * 2.6, 64, 2.6, (s.n ?? 1) > 0 ? 0.9 : -0.7); const q = ease(b, 0, 0.8); c.save(); c.translate(500 + 118 * q, 140 + 90 * q); c.rotate(0.5 * q); c.scale(1.24 - 0.5 * q, 1.24 - 0.5 * q); mask(c, w, t); c.restore(); if ((s.n ?? 1) > 0) conf(26); }
    else { reveal(c, w, t); for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.font = '800 26px sans-serif'; c.textAlign = 'center'; c.fillText('Ha!', 500 + (i % 2 ? 1 : -1) * (140 + 50 * u), 180 - 90 * u + i * 8); c.globalAlpha = 1; } }
    buffet(c, t); if (s.land) { line(c, '#d8dce4', 5, 700, 288, 700, 92); k.flag(s.land, 702, 94, 84, 56); } (s.notes ?? []).forEach((q, j) => note(c, q, s.notes!.length === 1 ? 500 : 402 + j * 196, 330, j === s.fresh ? ease(b, 0.1, 0.7) : 1));
  }
}
export function drawPrank(c: Ctx, s: PrankShot, t: number, b: number, k: PrankTools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; if (s.kit) { masked(c, s, t, b, k); c.restore(); return; } room(c);
  if (s.what === 'start') { glow(c, 'rgba(255,230,160,.5)', 500, 240, 250); phone(c, 500, 336, 2, t, true); drawPrankKids(c, t, 276, 0.8); if (s.own) { line(c, '#d8dce4', 5, 716, 300, 716, 150); k.flag(s.own, 718, 152, 72, 48); } }
  else if (s.what === 'end') {
    const n = s.n ?? 1; glow(c, 'rgba(255,230,160,.6)', 500, 230, 260); phone(c, 500, 336, 1.9, t, n === 3); for (const [i, x] of [220, 318, 682, 780].entries()) child(c, x, 346, 1.6, i + 1, t + i, n > 1 ? 'glad' : 'calm'); for (let i = 0; i < 3; i++) { const x = 420 + i * 80, y = 108 - (i === 1 ? 16 : 0), on = i < n; c.fillStyle = on ? '#ffd84a' : 'rgba(255,255,255,.22)'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -1.571 + j * 0.628 + 0.05 * Math.sin(t * 3 + i), r = j % 2 ? 14 : 32; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
  } else {
    cord(c, t); phone(c, 286, 340, 0.95, t, false);
    if (s.what === 'call') {
      lens(c, ['#33507a', '#8a9ac0'], () => { const y = 2 * Math.sin(t * 2); oval(c, '#131c30', 500, 134 + y, 44, 52); box(c, '#131c30', 484, 170 + y, 32, 40, 6); oval(c, '#131c30', 500, 268 + y, 92, 74); line(c, '#0a1020', 17, 552, 96 + y, 556, 158 + y); for (const q of [90, 164]) oval(c, '#0a1020', 546, q + y, 17, 13); c.fillStyle = '#f4c84a'; c.font = '800 66px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 494, 140 + y); });
      for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#ffe9b0'; c.lineWidth = 5; c.beginPath(); c.arc(604, 170, 24 + 44 * u, -0.7, 0.7); c.stroke(); c.globalAlpha = 1; }
    } else if (s.what === 'real') { lens(c, ['#9ad4f4', '#f6e6b8'], () => { if (s.face) k.bust(s.face, 500 - 42 * 2.35, 52, 2.35, (s.n ?? 1) > 0 ? 0.9 : -0.7); }); if ((s.n ?? 1) > 0) for (let i = 0; i < 26; i++) { const u = (b * 0.4 + i * 0.137) % 1; box(c, ['#f4c84a', '#e0483a', '#3aa394', '#fff'][i % 4], 240 + ((i * 97) % 520) + 16 * Math.sin(t * 3 + i), 20 + 330 * u, 9, 13, 1); } }
    else { const w = (s.who ?? 0) % 3; lens(c, ['#f7b0c0', '#ffe2a0'], () => { if (w === 0) drawPrankKids(c, t, 500, 1.5); else if (w === 1) { drawPet(c, 'goose', 484, 264, 2, t, 'sing'); line(c, '#8a1814', 14, 590, 92, 590, 150); for (const q of [86, 156]) oval(c, '#b8241c', 582, q, 16, 12); } else { child(c, 500, 262, 2.5, 4, t, 'glad'); oval(c, '#e0304a', 500, 136 - 22 * Math.abs(Math.sin(t * 6 + 4)), 13, 13); poly(c, '#5a3ac0', [462, 98 - 22 * Math.abs(Math.sin(t * 6 + 4)), 500, 34 - 22 * Math.abs(Math.sin(t * 6 + 4)), 538, 98 - 22 * Math.abs(Math.sin(t * 6 + 4))]); } });
      for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.font = '800 26px sans-serif'; c.textAlign = 'center'; c.fillText('Ha!', 500 + (i % 2 ? 1 : -1) * (140 + 50 * u), 180 - 90 * u + i * 8); c.globalAlpha = 1; } }
    if (s.land) { line(c, '#d8dce4', 5, 700, 288, 700, 92); k.flag(s.land, 702, 94, 84, 56); }
    (s.notes ?? []).forEach((q, j) => note(c, q, s.notes!.length === 1 ? 500 : 402 + j * 196, 330, j === s.fresh ? ease(b, 0.1, 0.7) : 1));
  }
  c.restore();
}
/** Zwei Kinder unter der Bettdecke mit Dosentelefon */
function drawPrankKids(c: Ctx, t: number, x: number, k: number): void {
  c.save(); c.translate(x, k > 1 ? 252 : 352); c.scale(k, k); c.fillStyle = '#5a7ac8'; c.beginPath(); c.moveTo(-86, 14); c.quadraticCurveTo(-80, -112, 0, -114 + 3 * Math.sin(t * 5)); c.quadraticCurveTo(80, -112, 86, 14); c.fill(); for (let i = 0; i < 9; i++) oval(c, '#ffe27a', 68 * Math.cos(3.5 + i * 0.29), -28 + 70 * Math.sin(3.5 + i * 0.29), 3, 3); oval(c, '#1c2444', 0, -26, 58, 48); child(c, -24, 0, 0.95, 1, t, 'calm'); child(c, 24, 0, 0.95, 4, t, 'calm'); box(c, '#c8ccd6', -9, -50, 18, 20, 3); line(c, '#e8e8ee', 2, 0, -40, 0, 14); c.restore();
}
export function prankCard(c: WinCtx): string {
  const { s, esc } = c, x = s.prank!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'maskball' : 'hotline', 'play:prank')}<b>${esc(say(x.kit ? 'prk_t_1' : 'prk_t'))}</b><p>${esc(say(x.kit ? 'prk_in_1' : 'prk_in'))}</p><div class="aims"><button data-a="film" data-v="${PRANK_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.calls[0].asked.length ? (x.kit ? 'prk_on_1' : 'prk_on') : x.kit ? 'prk_go_1' : 'prk_go'))}<small>${esc(say('prk_go_s', { a: PRANK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'prank', act: 'no' }))}">${esc(say(x.kit ? 'prk_no_1' : 'prk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
