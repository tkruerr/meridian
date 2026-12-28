// Das Palasttier im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; die Antworten beginnen am Rechner bei y 380), dazu Karte und Abschnitt im Fenster „Staat“.

import { PET_KINDS, PET_TALES, petBlock, petHome, petMood, strokeOpen, type PetPick } from '../sim/pet';
import type { GameState, PetKind, PetTale } from '../sim/types';
import { make } from './art';
import type { Land } from './filmset';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import { effectText, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Pose = 'sit' | 'sleep' | 'run' | 'sing' | 'sulk';
type FlagFn = (l: Land, x: number, y: number, w: number, h: number) => void;
export const PET_FILM = 80; // Platz in FILMS (main.ts)
export interface PetShot { what: 'box' | 'name' | PetTale; kind?: PetKind; own: Land; /** nach der Antwort: Freude oder Schmollen */ mood?: 1 | -1 }
/** Plätze der Tiere im Karton */
export const PET_AT = 296, PET_STEP = 102;
const INK = '#17202e';
const poly = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const curve = (c: Ctx, col: string, w: number, x: number, y: number, a: number, b: number, X: number, Y: number): void => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, X, Y); c.stroke(); };
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };

/** Kopf von Katze oder Hund, Mitte bei 0 */
function face(c: Ctx, cat: boolean, t: number, p: Pose): void {
  const fur = cat ? '#e8913c' : '#a8703c', dark = cat ? '#c46c22' : '#6e4422', shut = p === 'sleep' || (t + 1) % 3.7 < 0.14, open = p === 'sing';
  if (cat) for (const d of [-1, 1]) { poly(c, fur, [d * 18, -4, d * 17, -29, d * 3, -15]); poly(c, '#f7c0a8', [d * 14.5, -9, d * 14.5, -22, d * 7, -14]); }
  oval(c, fur, 0, 0, 20, 17.5);
  if (cat) { for (const x of [-6, 0, 6]) line(c, dark, 3, x, -16, x * 0.8, -9); oval(c, '#fff3e0', -4.5, 7, 7, 5.5); oval(c, '#fff3e0', 4.5, 7, 7, 5.5); }
  else { oval(c, '#f3dcc0', 0, 6, 12, 10); oval(c, '#f3dcc0', 0, -8, 4.5, 9); for (const d of [-1, 1]) { c.save(); c.translate(d * 17, -8); c.rotate(-d * (0.24 + 0.06 * Math.sin(t * 3))); oval(c, dark, 0, 11, 7.5, 15); c.restore(); } }
  for (const d of [-1, 1]) if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(d * 8.5, -4, 4, 0.2, 2.9); c.stroke(); } else { oval(c, cat ? '#e9f29a' : '#fff', d * 8.5, -3, 4.8, 5.4); oval(c, INK, d * 8.5, -2.6, cat ? 2 : 3.2, 4); oval(c, '#fff', d * 8.5 + 1, -4.6, 1.1, 1.1); }
  oval(c, cat ? '#e0607a' : INK, 0, 3, cat ? 2.8 : 4.6, cat ? 2 : 3.4); if (open) { oval(c, '#6a1f2a', 0, 11, 5.5, 6.5); oval(c, '#f08a9a', 0, 14, 3.5, 3); } else { c.strokeStyle = INK; c.lineWidth = 1.7; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 3.4, 6.6, 3.4, 0.1, 3); c.stroke(); } if (!cat && !shut) { box(c, '#f08a9a', -3, 9.5, 6.5, 8 + Math.sin(t * 9), 3); } }
  if (cat) for (const d of [-1, 1]) for (const q of [-2, 2]) line(c, 'rgba(255,255,255,.85)', 1.2, d * 9, 6 + q, d * 27, 5 + q * 2.6);
}
function furry(c: Ctx, cat: boolean, t: number, p: Pose): void {
  const fur = cat ? '#e8913c' : '#a8703c', dark = cat ? '#c46c22' : '#6e4422', wag = Math.sin(t * (cat ? 1.8 : 11)) * (cat ? 9 : 7);
  if (p === 'sleep') { const b = Math.sin(t * 1.8); oval(c, fur, -4, -17, 37, 17 + b); if (cat) for (const x of [-22, -12, -2]) line(c, dark, 4, x, -33 - b, x - 2, -23); else oval(c, dark, -16, -24, 14, 9); curve(c, fur, 10, -36, -12, -36, 2, 8, -4); oval(c, cat ? '#fff3e0' : '#f3dcc0', 14, -4, 8, 4.5); c.save(); c.translate(27, -20 + b * 0.6); c.rotate(0.16); face(c, cat, t, p); c.restore(); return; }
  if (p === 'run') { const a = Math.sin(t * 13) * 13; curve(c, fur, 9, -30, -38, -46, -44, -54, -66 + wag * 0.5); for (const [x, d] of [[-24, 1], [-17, -1], [20, -1], [27, 1]] as const) { line(c, d > 0 ? fur : dark, 9.5, x, -26, x + d * a, -4); oval(c, cat ? '#fff3e0' : '#f3dcc0', x + d * a + 2, -3, 6.5, 4); } oval(c, fur, 0, -35, 35, 16); if (cat) for (const x of [-16, -6, 4]) line(c, dark, 4, x, -50, x - 2, -40); else oval(c, dark, -12, -42, 14, 8); c.save(); c.translate(36, -52); face(c, cat, t, p); c.restore(); return; }
  if (cat) curve(c, fur, 9, -16, -6, -50, -6, -42 + wag * 0.3, -40 + wag); else curve(c, fur, 9, -18, -10, -36, -12, -40, -30 + wag);
  oval(c, fur, 0, -23, 24, 25); if (cat) for (const y of [-34, -26, -18]) { line(c, dark, 3.6, -23, y, -14, y + 2); line(c, dark, 3.6, 23, y, 14, y + 2); } else if (p !== 'sulk') oval(c, dark, -14, -20, 9, 13);
  if (p === 'sulk') { if (cat) for (const y of [-38, -29, -20]) line(c, dark, 4, -8, y, 8, y); for (const d of [-1, 1]) if (cat) poly(c, fur, [d * 18, -58, d * 17, -83, d * 3, -69]); oval(c, fur, 0, -56, 20, 17.5); if (cat) for (const x of [-6, 0, 6]) line(c, dark, 3, x, -72, x, -60); else for (const d of [-1, 1]) oval(c, dark, d * 18, -52, 7.5, 15); return; }
  oval(c, cat ? '#fff3e0' : '#f3dcc0', 0, -24, 12, 17); for (const d of [-1, 1]) { line(c, fur, 9.5, d * 8, -18, d * 8, -5); oval(c, cat ? '#fff3e0' : '#f3dcc0', d * 9, -3, 8, 5); }
  c.save(); c.translate(0, -58); if (p === 'sing') c.rotate(-0.16 + 0.06 * Math.sin(t * 5)); face(c, cat, t, p); c.restore(); if (cat) { box(c, '#2f62c8', -13, -43, 26, 5, 2); oval(c, '#f4c84a', 0, -37, 4.5, 4.5); } else { box(c, '#c8301f', -13, -43, 26, 6, 2); oval(c, '#f4c84a', 0, -35, 5, 5); }
}
function goose(c: Ctx, t: number, p: Pose): void {
  const W = '#fff8ec', S = '#e6d8c2', B = '#f08a24', step = p === 'run' ? Math.sin(t * 13) * 11 : 0, low = p === 'sleep' ? 15 : 0, sulk = p === 'sulk';
  if (!low) for (const d of [-1, 1]) { const x = d * 9 + d * step; line(c, B, 5, d * 8, -16, x, -3); poly(c, B, [x - 5, 0, x + 13, 0, x + 3, -6]); }
  poly(c, W, [-28, -34 + low, -50, -48 + low + 2 * Math.sin(t * 6), -24, -18 + low]); oval(c, W, 0, -30 + low, 32, 20); if (sulk) oval(c, S, 0, -28, 20, 13); else oval(c, S, -8, -31 + low + (p === 'run' ? 4 * Math.sin(t * 13) : 0), 20, 11);
  const hx = low ? 4 : p === 'run' ? 40 : sulk ? 4 : 22, hy = low ? -32 : p === 'run' ? -66 : p === 'sing' ? -88 : -80; if (low) { curve(c, W, 14, 24, -20, 44, -40, hx + 8, hy + 2); } else curve(c, W, 14, 20, -38, p === 'run' ? 26 : 32, -58, hx, hy);
  c.save(); c.translate(hx, hy); if (low) c.scale(-1, 1); if (sulk) c.scale(-1, 1); oval(c, W, 2, 0, 12.5, 11); const op = p === 'sing' ? 5 + 2 * Math.sin(t * 9) : 0.6; if (p === 'sing') c.rotate(-0.35); poly(c, B, [11, -5, 32, -1 - op, 12, 1]); poly(c, '#d8701a', [11, 1, 28, 1 + op, 11, 6]); if (low || (t + 1) % 3.7 < 0.14) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(4, -3, 3.4, 0.2, 2.9); c.stroke(); } else { oval(c, INK, 4, -3, 2.6, 3); oval(c, '#fff', 5, -4.2, 0.9, 0.9); } c.restore();
  if (!low && !sulk) { c.save(); c.translate(p === 'run' ? 27 : 25, p === 'run' ? -52 : -54); c.rotate(0.2); poly(c, '#c8301f', [-9, -3, 9, -3, 7, 5, -7, 5]); poly(c, '#c8301f', [-7, 3, -14, 14, -3, 6]); c.restore(); }
}
const lids = (c: Ctx, d: number, y: number, shut: boolean, r = 3): void => { if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(d, y, 3.6, 0.2, 2.9); c.stroke(); } else { oval(c, INK, d, y, r, r * 1.2); oval(c, '#fff', d + 1, y - 1.4, 1.1, 1.1); } };
function penguin(c: Ctx, t: number, p: Pose): void {
  const N = '#2c3a5a', D = '#1e2944', W = '#fff8ec', B = '#ff9a2e', shut = p === 'sleep' || (t + 1) % 3.7 < 0.14, wide = p === 'sing', sulk = p === 'sulk';
  if (p === 'run') { // Penguine rutschen auf dem Bauch
    c.save(); c.translate(0, -19 + 2 * Math.sin(t * 13)); c.rotate(-0.08); for (const d of [-1, 1]) poly(c, B, [-34, d * 5, -52, d * 11 - 4, -50, d * 11 + 5]); oval(c, N, 0, 0, 40, 19); oval(c, W, 6, 8, 34, 11); c.save(); c.translate(-2, -6); c.rotate(-0.5 + 0.3 * Math.sin(t * 13)); oval(c, D, -14, -4, 21, 7); c.restore(); c.save(); c.translate(38, -14); oval(c, N, 0, 0, 17.5, 16.5); oval(c, W, 6, 3, 10, 10); lids(c, 7, -2, shut); poly(c, B, [13, -1, 30, 3, 13, 8]); c.restore(); box(c, '#e8483a', 20, -7, 8, 20, 4); c.restore();
    for (const q of [0, 1]) line(c, 'rgba(255,255,255,.8)', 3, -62 - q * 8, -10 - q * 14, -44 - q * 6, -10 - q * 14); return;
  }
  const low = p === 'sleep' ? 1 + 0.02 * Math.sin(t * 1.8) : 1, flap = wide ? 0.95 + 0.3 * Math.sin(t * 9) : 0.16 + 0.05 * Math.sin(t * 2), wob = p === 'sit' ? 0.03 * Math.sin(t * 2) : p === 'sleep' ? 0.07 : 0;
  for (const d of [-1, 1]) poly(c, B, [d * 4, -7, d * 22, 1, d * 13, 2, d * 2, 1]); c.save(); c.rotate(wob); c.scale(1, low); for (const d of [-1, 1]) { c.save(); c.translate(d * 21, -46); c.rotate(-d * flap); oval(c, D, 0, 16, 7, 19); c.restore(); }
  oval(c, N, 0, -31, 26, 29); if (!sulk) oval(c, W, 0, -28, 18.5, 24); c.save(); c.translate(0, -63); if (wide) c.rotate(0.08 * Math.sin(t * 5)); oval(c, N, 0, 0, 20, 18.5); poly(c, N, [-5, -15, -2, -25, 1, -17, 5, -24, 6, -15]);
  if (!sulk) { for (const d of [-1, 1]) oval(c, W, d * 7, 1, 9, 10); oval(c, W, 0, 7, 12, 8); for (const d of [-1, 1]) { lids(c, d * 7.6, -1, shut); oval(c, 'rgba(255,130,120,.6)', d * 12.4, 6, 3.4, 2.4); } if (wide) { poly(c, '#d8701a', [-7, 6, 7, 6, 0, 15 + 2 * Math.sin(t * 9)]); poly(c, B, [-8, 5, 8, 5, 0, -2]); } else poly(c, B, [-7.5, 3, 7.5, 3, 0, 11]); } c.restore();
  box(c, '#e8483a', -17, -49, 34, 8, 4); for (const x of [-10, 0, 10]) box(c, '#fff2dc', x - 2, -49, 4, 8, 0); c.save(); c.translate(11, -42); c.rotate(-0.15); box(c, '#e8483a', -4, 0, 9, 18, 2); box(c, '#fff2dc', -4, 11, 9, 4, 0); c.restore(); c.restore();
}
function hedgehog(c: Ctx, t: number, p: Pose): void {
  const S = '#8a5c3c', L = '#b8865a', F = '#f4d8b0', shut = p === 'sleep' || (t + 1) % 3.7 < 0.14, wide = p === 'sing';
  const prick = (x: number, y: number, rx: number, ry: number, a: number, b: number): void => { for (const [k, col, n] of [[1.24, '#5e3c28', 17], [1.08, S, 14], [0.86, L, 11]] as const) { const q: number[] = []; for (let i = 0; i <= n * 2; i++) { const u = a + ((b - a) * i) / (n * 2), r = i % 2 ? k : k * 0.8, z = 1 + 0.025 * Math.sin(t * 5 + i); q.push(x + Math.cos(u) * rx * r * z, y + Math.sin(u) * ry * r * z); } poly(c, col, q); } };
  if (p === 'sleep') { prick(0, -23 - Math.sin(t * 1.8), 31, 22, 0, 6.284); oval(c, F, 14, -14, 14, 11); lids(c, 13, -16, true); oval(c, INK, 27, -13, 3.6, 3.2); for (const x of [2, 12]) oval(c, F, x, -4, 6, 4); return; }
  if (p === 'run') { const a = Math.sin(t * 13) * 9; for (const [x, d] of [[-18, 1], [-6, -1], [14, -1], [24, 1]] as const) { line(c, '#c8986a', 8, x, -16, x + d * a * 0.7, -4); oval(c, '#c8986a', x + d * a * 0.7 + 2, -3, 6, 4); } oval(c, F, 6, -20, 34, 14); prick(-6, -29, 31, 26, 2.6, 6.7); oval(c, F, 32, -26, 17, 13.5); oval(c, '#e8b88a', 23, -36, 6, 6.6); lids(c, 34, -30, shut); oval(c, INK, 50, -25, 4.4, 3.8); c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(38, -22, 6, 0.3, 2.2); c.stroke(); return; }
  prick(0, -40, 34, 36, 0, 6.284); for (const d of [-1, 1]) oval(c, '#c8986a', d * 11, -3, 9, 5.4);
  if (p === 'sulk') return;
  oval(c, F, 0, -23, 20, 21); c.save(); c.translate(0, -52); if (wide) c.rotate(0.08 * Math.sin(t * 5)); for (const d of [-1, 1]) { oval(c, F, d * 17, -11, 6.4, 7); oval(c, '#f0a89a', d * 17, -10, 3.4, 4); } oval(c, F, 0, 0, 21, 18); for (const d of [-1, 1]) { lids(c, d * 8.4, -3, shut, 3.4); oval(c, 'rgba(255,130,120,.55)', d * 14, 5, 4, 2.8); } if (wide) { oval(c, '#6a1f2a', 0, 11, 5, 5.6); oval(c, '#f08a9a', 0, 13.4, 3, 2.6); } else { c.strokeStyle = INK; c.lineWidth = 1.7; c.beginPath(); c.arc(0, 6, 5, 0.3, 2.84); c.stroke(); } oval(c, INK, 0, 3, 5, 4.2); oval(c, '#fff', 1.4, 1.6, 1.3, 1); c.restore();
  for (const d of [-1, 1]) { line(c, F, 7, d * 15, -29, d * 8, wide ? -34 : -22); oval(c, '#e8b88a', d * 7, wide ? -34 : -21, 4.6, 4); } if (!wide) { oval(c, '#e8483a', 0, -23, 8.6, 8); line(c, '#5e3c28', 2, 0, -30, 2, -35); oval(c, '#8cf070', 5.4, -34, 4, 2.2, -0.4); } else { oval(c, '#e8483a', -13, -84, 7, 6.6); line(c, '#5e3c28', 2, -13, -90, -11, -94); }
}
/** Tier mit den Füßen bei x, y; k 1 ist etwa 85 hoch */
export function drawPet(c: Ctx, kind: PetKind, x: number, y: number, k: number, t: number, p: Pose = 'sit', flip = false): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(x, y); oval(c, 'rgba(20,14,24,.25)', 0, 0, 36 * k, 6 * k); c.scale(flip ? -k : k, k); if (kind === 'goose') goose(c, t, p); else if (kind === 'penguin') penguin(c, t, p); else if (kind === 'hedgehog') hedgehog(c, t, p); else furry(c, kind === 'cat', t, p); c.restore();
}

/** Zimmer im Palast */
function hall(c: Ctx, night = false): void {
  fill(c, night ? ['#2a2a4a', '#3e3a5c'] : ['#f0dcb4', '#e4c890'], -60, 318); for (let i = 0; i < 12; i++) box(c, night ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.28)', -50 + i * 96, -60, 46, 378, 0); box(c, night ? '#4a3a4a' : '#a8763e', -60, 300, 1120, 20, 0);
  fill(c, night ? ['#3a2a3a', '#241a28'] : ['#b8743e', '#8a5028'], 320, 700); for (const x of [110, 890]) { box(c, night ? '#5a4a5a' : '#8a6234', x - 60, 60, 120, 190, 4); box(c, night ? '#1a2244' : '#9ad4f4', x - 51, 69, 102, 172, 2); line(c, night ? '#5a4a5a' : '#8a6234', 7, x, 66, x, 244); line(c, night ? '#5a4a5a' : '#8a6234', 7, x - 54, 150, x + 54, 150); }
}
const note = (c: Ctx, x: number, y: number, col = INK): void => { oval(c, col, x, y, 9, 6.5); line(c, col, 3.5, x + 7.5, y, x + 7.5, y - 32); line(c, col, 5, x + 8, y - 31, x + 18, y - 25); };
const print = (c: Ctx, x: number, y: number, k: number, col: string, r: number, kind?: PetKind): void => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); if (kind === 'goose' || kind === 'penguin') { poly(c, col, [0, 10, -11, -7, -4, -5, 0, -12, 4, -5, 11, -7]); c.restore(); return; } oval(c, col, 0, 4, 8, 6); for (const [a, b] of [[-9, -3], [-3, -9], [4, -9], [10, -3]]) oval(c, col, a, b, 3, 3.8); c.restore(); };
type Draw = (c: Ctx, s: PetShot, t: number, flag: FlagFn, pet: (x: number, y: number, k: number, p?: Pose, flip?: boolean) => void) => void;
const SCENES: Record<PetShot['what'], Draw> = {
  box(c, _s, t) {
    fill(c, ['#5a86b8', '#cfe2ee'], -60, 300); box(c, '#e8dcc0', -60, -60, 1120, 376, 0); for (let i = 0; i < 7; i++) for (let r = 0; r < 9; r++) box(c, 'rgba(160,130,80,.13)', -60 + i * 170 + (r % 2) * 85, -56 + r * 42, 164, 37, 3); box(c, '#5a3420', 340, -20, 320, 336, 8); for (const x of [354, 506]) { box(c, '#7a4a2c', x, 0, 140, 310, 5); box(c, '#6a3e24', x + 18, 24, 104, 110, 4); box(c, '#6a3e24', x + 18, 158, 104, 126, 4); } for (const x of [486, 514]) oval(c, '#f4c84a', x, 168, 7, 7);
    for (const x of [262, 738]) { box(c, '#fff8e8', x - 24, -60, 48, 376, 0); box(c, '#d8c8a4', x - 32, 292, 64, 24, 2); } fill(c, ['#cfc4b0', '#a89c88'], 316, 700); for (let i = 0; i < 3; i++) box(c, 'rgba(90,76,58,.25)', -60, 340 + i * 34, 1120, 5, 0);
    PET_KINDS.forEach((k, i) => { const x = PET_AT + i * PET_STEP; drawPet(c, k, x, 338 - 5 * Math.abs(Math.sin(t * 2.4 + i * 2)), 1.5, t + i * 1.3, i === Math.floor(t / 1.6) % 5 ? 'sing' : 'sit'); }); box(c, '#b8864a', 236, 306, 528, 86, 4); box(c, '#d0a062', 236, 306, 528, 12, 2); poly(c, '#c8965a', [236, 308, 194, 338, 206, 350, 240, 330]); poly(c, '#c8965a', [764, 308, 806, 338, 794, 350, 760, 330]); for (const d of [-2, -1, 0, 1, 2]) { c.fillStyle = '#e0483a'; c.beginPath(); const x = 500 + d * PET_STEP; c.moveTo(x, 372); c.bezierCurveTo(x - 30, 350, x - 14, 328, x, 344); c.bezierCurveTo(x + 14, 328, x + 30, 350, x, 372); c.fill(); }
  },
  name(c, _s, t, _f, pet) { hall(c); glow(c, 'rgba(255,240,190,.8)', 500, 220, 230); oval(c, '#7a1f38', 500, 340, 150, 26); oval(c, '#a82c4c', 500, 326, 150, 24); for (const d of [-1, 1]) oval(c, '#f4c84a', 500 + d * 146, 330, 11, 11); pet(500, 324, 2.6, Math.floor(t / 2.4) % 2 ? 'sing' : 'sit'); },
  nap(c, s, t, flag, pet) {
    hall(c); flag(s.own, 250, 90, 110, 72); line(c, '#8a5a34', 6, 248, 88, 248, 312); box(c, '#6a3a20', 170, 316, 660, 30, 4); box(c, '#5a3018', 190, 346, 620, 380, 0); poly(c, '#fffaf0', [330, 302, 676, 302, 706, 332, 296, 332]); for (let i = 0; i < 3; i++) line(c, '#b8a888', 2.5, 330 - i * 8, 309 + i * 8, 676 + i * 7, 309 + i * 8); oval(c, '#c8301f', 660, 322, 13, 6); line(c, '#2f62c8', 6, 742, 320, 768, 252); poly(c, '#fff', [762, 262, 790, 212, 776, 262]); box(c, '#17202e', 724, 304, 36, 20, 4); pet(490, 322, 2.4, 'sleep');
    for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = INK; c.font = `700 ${18 + 18 * u}px sans-serif`; c.fillText('z', 590 + 60 * u, 250 - 100 * u); c.globalAlpha = 1; }
  },
  sausage(c, _s, t, _f, pet) {
    hall(c); child(c, 330, 318, 1.6, 1, t, 'oh'); child(c, 470, 318, 1.6, 2, t, 'oh'); child(c, 660, 318, 1.6, 4, t, 'glad'); box(c, '#fff', 210, 270, 580, 26, 6); poly(c, '#f2f4f8', [210, 292, 790, 292, 780, 350, 220, 350]); for (const x of [330, 470, 660]) { oval(c, '#dfe5ee', x, 272, 38, 8); oval(c, '#fff', x, 270, 26, 5); } oval(c, '#7aa84a', 330, 267, 11, 4); line(c, '#d8a83a', 7, 565, 270, 565, 208); for (const d of [-22, 0, 22]) { box(c, '#fff', 561 + d, 184, 8, 26, 1); oval(c, '#ffc04a', 565 + d, 176 + Math.sin(t * 9 + d), 4, 8); } line(c, '#d8a83a', 5, 543, 211, 587, 211);
    const x = 360 + 46 * Math.sin(t * 1.3); pet(x, 386, 1.9, 'run'); for (let i = 0; i < 5; i++) { const [X, Y, R] = [[94, 312, 0.5], [122, 338, 1.3], [118, 374, 2], [84, 392, 3.1], [42, 394, 3.1]][i]; c.save(); c.translate(x + X, Y + 3 * Math.sin(t * 9 + i)); c.rotate(R); oval(c, '#8a3418', 0, 0, 22, 9); oval(c, '#c05a34', -2, -2.5, 16, 4); c.restore(); }
  },
  paws(c, s, t, _f, pet) {
    hall(c); box(c, '#7a4a28', 190, 296, 620, 420, 6); poly(c, '#fffaf0', [250, 190, 690, 176, 716, 352, 236, 356]); for (let i = 0; i < 6; i++) { line(c, '#c8bca0', 3, 270, 214 + i * 23, 470 + (i % 3) * 20, 208 + i * 23); line(c, '#c8bca0', 3, 580, 206 + i * 23, 660, 203 + i * 23); } const n = Math.min(9, Math.floor(t * 3)); for (let i = 0; i < n; i++) print(c, 296 + i * 42, 320 - i * 12 + (i % 2) * 24, 1.35, '#2a4ac0', 0.9, s.kind); oval(c, '#1a2a7a', 292, 340, 44, 12); c.save(); c.translate(258, 324); c.rotate(-1.2); box(c, '#20263a', -16, -16, 32, 30, 5); box(c, '#3a4260', -9, -26, 18, 11, 2); c.restore(); pet(686, 332, 2, 'sit', true);
  },
  anthem(c, s, t, flag, pet) {
    fill(c, ['#6a1f34', '#a8384c'], -60, 320); for (let i = 0; i < 14; i++) box(c, 'rgba(40,8,20,.25)', -50 + i * 82, -60, 26, 380, 0); fill(c, ['#a8703c', '#6e4422'], 320, 700); flag(s.own, 440, 72, 126, 80); for (const [i, x] of [220, 312, 688, 780].entries()) { child(c, x, 318, 1.45, i, t, 'calm'); if (i % 2) { c.save(); c.translate(x + 14, 256); c.rotate(-0.5); oval(c, '#a8501c', 0, 0, 13, 9); oval(c, '#a8501c', 18, 0, 10, 7); line(c, '#4a2410', 4, 24, 0, 52, 0); c.restore(); line(c, '#e8dcc0', 2.5, x - 14 + 10 * Math.sin(t * 6), 236, x + 38 + 10 * Math.sin(t * 6), 262); } else { line(c, '#f4c84a', 6, x + 4, 246, x + 44, 252); poly(c, '#f4c84a', [x + 40, 246, x + 64, 232, x + 64, 272, x + 40, 258]); } }
    glow(c, 'rgba(255,240,190,.7)', 500, 240, 150); box(c, '#4a2a18', 440, 322, 120, 34, 4); pet(500, 324, 2.1, 'sing'); for (let i = 0; i < 7; i++) { const u = (t * 0.3 + i / 7) % 1; c.globalAlpha = Math.sin(u * Math.PI); note(c, 500 + (i % 2 ? 1 : -1) * (50 + 110 * u), 230 - 120 * u + 12 * Math.sin(u * 9 + i), ['#fff', '#f4c84a', '#9ad4f4'][i % 3]); c.globalAlpha = 1; }
  },
  vase(c, _s, t, _f, pet) {
    hall(c); box(c, '#e8e4dc', 306, 214, 110, 110, 2); box(c, '#fff', 296, 204, 130, 16, 3); box(c, '#d0c8b8', 296, 308, 130, 18, 2); const f = Math.min(1, t / 0.8); if (f < 1) { c.save(); c.translate(380 + 70 * f, 160 + 150 * f * f); c.rotate(f * 2.2); oval(c, '#2f62c8', 0, 0, 30, 40); box(c, '#fff', -28, -6, 56, 12, 0); box(c, '#2f62c8', -13, -58, 26, 26, 3); c.restore(); }
    else for (let i = 0; i < 13; i++) { const x = 330 + ((i * 53) % 220), y = 338 + ((i * 29) % 34); c.save(); c.translate(x, y); c.rotate(i * 1.7); poly(c, i % 3 ? '#2f62c8' : '#fff', [-14, 6, 0, -12, 13, 4]); line(c, i % 3 ? '#fff' : '#2f62c8', 2.5, -8, 4, 8, 2); c.restore(); } pet(620, 344, 2.3, 'sit', true); if (f >= 1) for (const [x, y] of [[560, 178], [584, 158], [680, 160]] as const) line(c, INK, 4, x, y, x + (x > 620 ? 9 : -7), y - 16);
  },
  car(c, s, t, flag, pet) {
    fill(c, ['#8ac8ee', '#e6f2ea'], -60, 320); box(c, '#e8dcc0', 120, 40, 760, 280, 0); for (let i = 0; i < 7; i++) { box(c, '#8ab4d0', 154 + i * 104, 70, 56, 84, 3); box(c, '#8ab4d0', 154 + i * 104, 190, 56, 90, 3); } fill(c, ['#a8a29a', '#76706a'], 320, 700); const b = Math.sin(t * 2); box(c, '#17202e', 220, 268, 560, 78, 20); poly(c, '#17202e', [336, 272, 392, 206, 640, 206, 700, 272]); poly(c, '#bfe0f0', [360, 268, 402, 218, 506, 218, 506, 268]); poly(c, '#bfe0f0', [520, 268, 520, 218, 632, 218, 674, 268]); line(c, '#8a93a4', 4, 224, 306, 776, 306); oval(c, '#fff3b8', 770, 292, 11, 13); oval(c, '#e0483a', 230, 292, 7, 12); for (const x of [324, 676]) { oval(c, '#0c1018', x, 348, 40, 40); oval(c, '#b8c0cc', x, 348, 20, 20); oval(c, '#17202e', x, 348, 6, 6); } line(c, '#8a93a4', 4, 744, 270, 744, 204); flag(s.own, 746, 204, 46, 30);
    for (let i = 0; i < 9; i++) line(c, ['#d8b45a', '#c89a3c'][i % 2], 6, 414 + i * 20, 204, 432 + i * 20 - (i % 3) * 14, 184); pet(510, 200 + b * 0.5, 1.75, t % 6 < 3 ? 'sit' : 'sleep');
  },
  lost(c, s, t, _f, pet) {
    fill(c, ['#6a7ea0', '#c8c0c4'], -60, 330); box(c, '#a8604a', -60, 60, 1120, 268, 0); for (let r = 0; r < 7; r++) for (let i = 0; i < 13; i++) box(c, r % 2 ? '#b86c54' : '#9c5642', -60 + i * 92 + (r % 2) * 46, 62 + r * 38, 87, 34, 2); fill(c, ['#8a8a92', '#5e5e68'], 326, 700); c.save(); c.translate(500, 196); c.rotate(-0.03); box(c, '#fffaf0', -92, -116, 184, 232, 3); c.fillStyle = '#c8301f'; c.font = '800 42px sans-serif'; c.textAlign = 'center'; c.fillText('?', 0, 104); if (s.kind) { c.save(); c.beginPath(); c.rect(-74, -98, 148, 150); c.fillStyle = '#cfe2ee'; c.fill(); c.clip(); drawPet(c, s.kind, 0, 46, 1.55, 0.5); c.restore(); } for (const d of [-1, 1]) oval(c, '#c8301f', d * 80, -106, 6, 6); c.restore();
    child(c, 330, 344, 1.6, 0, t, 'oh'); child(c, 672, 344, 1.6, 3, t, 'ask'); for (let i = 0; i < 5; i++) print(c, 240 + i * 118, 384 + (i % 2) * 10, 1.1, 'rgba(30,30,44,.5)', 1.4, s.kind); if (s.mood === 1) pet(500, 380 + 60 * (1 - ease(t, 0.3, 1)), 2, 'sing');
  },
  photo(c, s, t, flag, pet) {
    hall(c); box(c, '#a87a2c', 330, 40, 340, 288, 5); box(c, '#f4d48a', 340, 50, 320, 268, 3); box(c, '#3a5a7a', 352, 62, 296, 244, 0); c.save(); c.beginPath(); c.rect(352, 62, 296, 244); c.clip(); flag(s.own, 372, 84, 96, 62); box(c, '#17202e', 520, 200, 120, 130, 26); poly(c, '#fff', [562, 202, 598, 202, 580, 244]); poly(c, '#c8301f', [574, 210, 586, 210, 590, 250, 580, 260, 570, 250]); oval(c, '#d9a983', 580, 160, 32, 37); c.fillStyle = '#4a3a34'; c.beginPath(); c.ellipse(580, 142, 34, 25, 0, Math.PI, 0); c.fill(); for (const d of [-1, 1]) oval(c, INK, 580 + d * 11, 156, 3, 3.5); line(c, '#8a3a2a', 3, 572, 178, 588, 178); pet(452, 336 - 6 * Math.abs(Math.sin(t * 3)), 2.8, 'sing'); c.restore();
    for (const d of [-1, 0, 1]) line(c, '#2a2420', 7, 812, 244, 812 + d * 34, 384); box(c, '#2a2420', 772, 186, 80, 58, 6); oval(c, '#8ab4d0', 768, 214, 15, 21); const fl = (t % 3) / 0.35; if (fl < 1) { c.globalAlpha = 1 - fl; glow(c, 'rgba(255,255,255,1)', 760, 190, 380); c.globalAlpha = 1; }
  },
  sneeze(c, _s, t, _f, pet) {
    hall(c); box(c, '#8a5a34', 318, 296, 364, 60, 18); oval(c, '#fff', 500, 300, 164, 28); const z = t % 2.6 < 0.3; pet(500 + (z ? 5 * Math.sin(t * 60) : 0), 306, 2.2, z ? 'sing' : 'sit'); poly(c, '#5a8ac8', [376, 330, 400, 246, 440, 262, 500, 270, 560, 262, 600, 246, 626, 330]); for (let i = 0; i < 6; i++) line(c, '#8ab4e4', 5, 400 + i * 40, 262 + (i % 2) * 6, 392 + i * 44, 328); if (z) for (let i = 0; i < 8; i++) oval(c, 'rgba(180,220,250,.9)', 500 + 60 * Math.cos(i * 0.8) * (1 + 2 * (t % 2.6)), 190 + 26 * Math.sin(i * 2.3), 4, 4);
    box(c, '#fff', 706, 254, 54, 46, 8); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(762, 276, 13, -1.5, 1.5); c.stroke(); box(c, '#6a4024', 680, 300, 110, 14, 3); line(c, '#6a4024', 9, 735, 312, 735, 372); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.globalAlpha = 0.7 * (1 - u); oval(c, '#fff', 733 + 8 * Math.sin(u * 7 + i), 244 - 50 * u, 6 + 7 * u, 6 + 7 * u); c.globalAlpha = 1; }
  },
  mud(c, s, t, _f, pet) {
    fill(c, ['#e8ecf2', '#cfd6e2'], -60, 312); for (const x of [150, 330, 670, 850]) { box(c, '#fff', x - 24, -60, 48, 372, 0); for (const d of [-12, 0, 12]) line(c, '#d4dbe6', 3, x + d, -60, x + d, 306); box(c, '#f4c84a', x - 32, 296, 64, 16, 2); } fill(c, ['#f4f6fa', '#c0c8d6'], 312, 700); for (let i = 0; i < 9; i++) line(c, 'rgba(140,150,170,.35)', 2, -60 + i * 140, 312, -260 + i * 190, 700); for (let i = 0; i < 12; i++) print(c, 170 + i * 34, 392 - i * 5 + (i % 2) * 15, 1.4, '#7a5230', 1.4, s.kind); pet(600, 356, 2.3, 'sit', true);
    for (const [x, y, r] of [[572, 330, 13], [620, 300, 16], [640, 338, 11], [586, 288, 9], [612, 344, 14]] as const) oval(c, '#7a5230', x, y, r, r * 0.8); for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; oval(c, '#7a5230', 590 + (i - 3) * 30 * u, 290 - 90 * u + 170 * u * u, 5, 5); } child(c, 392, 330, 1.7, 1, t, 'oh'); line(c, '#8a5a34', 6, 428, 210, 438, 344); box(c, '#d8b45a', 418, 338, 42, 26, 4);
  },
  spy(c, s, t, _f, pet) {
    hall(c, true); poly(c, 'rgba(255,240,170,.22)', [500, -60, 300, 372, 740, 372]); const w = 3 * Math.sin(t * 16); box(c, '#5a5044', 562 + w, 196, 104, 152, 20); poly(c, '#4a4238', [574 + w, 198, 654 + w, 198, 614 + w, 262]); for (const y of [270, 300]) oval(c, '#2a241e', 614 + w, y, 4, 4); for (const d of [-1, 1]) { line(c, '#5a5044', 19, 614 + d * 48 + w, 214, 614 + d * 82 + w, 158); oval(c, '#e0b08a', 614 + d * 84 + w, 148, 11, 11); box(c, '#17202e', 594 + d * 24 + w, 340, 34, 18, 5); } oval(c, '#e0b08a', 614 + w, 156, 33, 37); box(c, '#3a342c', 566 + w, 120, 96, 11, 4); box(c, '#3a342c', 584 + w, 84, 60, 40, 8); for (const d of [-1, 1]) { oval(c, INK, 614 + d * 13 + w, 152, 11, 9); } line(c, INK, 4, 602 + w, 150, 626 + w, 150); oval(c, '#5a2a22', 614 + w, 178, 7, 9);
    pet(420, 354, 2.4, 'sit'); const g = s.kind === 'goose', x = g ? 500 : 424, y = g ? 172 : 240; oval(c, '#2a1c14', x, y, 34, 15); for (let i = 0; i < 7; i++) line(c, '#2a1c14', 8, x - 27 + i * 9, y, x - 33 + i * 11, y + 26 + 6 * Math.sin(i * 2 + t * 5)); curve(c, '#c8bca0', 2, x - 32, y - 6, x - 50, y - 40, x - 20, y - 46);
  },
  smoke(c, _s, t, _f, pet) {
    hall(c, true); box(c, '#5a6070', 580, 196, 210, 156, 6); box(c, '#23262e', 604, 246, 162, 84, 6); glow(c, 'rgba(255,130,40,.9)', 685, 292, 90 + 9 * Math.sin(t * 9)); for (let i = 0; i < 5; i++) { const h = 40 + 18 * Math.sin(t * 9 + i * 2); poly(c, i % 2 ? '#ffb02e' : '#f0702a', [618 + i * 28, 328, 632 + i * 28, 328 - h, 648 + i * 28, 328]); } for (let i = 0; i < 9; i++) { const u = (t * 0.18 + i / 9) % 1; c.globalAlpha = 0.5 * (1 - u); oval(c, '#9a98a4', 680 - 190 * u + 24 * Math.sin(u * 8 + i), 196 - 190 * u, 32 + 60 * u, 24 + 44 * u); c.globalAlpha = 1; }
    pet(410, 356, 2.5, 'sing'); for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#ffe27a'; c.lineWidth = 7; c.beginPath(); c.arc(470, 200, 36 + 70 * u, -0.9, 0.35); c.stroke(); c.beginPath(); c.arc(350, 200, 36 + 70 * u, 2.8, 4.05); c.stroke(); c.globalAlpha = 1; }
  },
  dig(c, _s, t, _f, pet) {
    fill(c, ['#8ad0f4', '#e4f4e6'], -60, 300); box(c, '#e8dcc0', 200, 96, 600, 190, 0); for (let i = 0; i < 8; i++) box(c, '#8ab4d0', 226 + i * 72, 128, 38, 62, 3); poly(c, '#b8523a', [180, 98, 240, 46, 760, 46, 820, 98]); for (let i = 0; i < 16; i++) { oval(c, '#3f7a3c', -20 + i * 70, 292, 46, 34); oval(c, ['#e0483a', '#f08aa8', '#fff'][i % 3], -14 + i * 70, 276 + (i % 2) * 14, 9, 9); } fill(c, ['#7ab85a', '#4a8238'], 304, 700); oval(c, '#4a2e18', 560, 352, 130, 30); oval(c, '#2e1a0c', 560, 356, 108, 21);
    glow(c, 'rgba(255,220,110,.85)', 570, 310, 130 + 8 * Math.sin(t * 4)); poly(c, '#6a3e1e', [486, 288, 502, 236, 640, 236, 656, 288]); box(c, '#8a5a2e', 482, 296, 178, 62, 6); for (const x of [504, 626]) box(c, '#d8a83a', x, 296, 13, 62, 1); for (let i = 0; i < 11; i++) { oval(c, '#b8862a', 498 + i * 14.6, 293 - (i % 3) * 7, 11, 8); oval(c, '#ffd95a', 498 + i * 14.6, 291 - (i % 3) * 7, 11, 8); } pet(376, 356, 2.3, 'sit'); for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; oval(c, '#5e3c20', 450 - 90 * u + i * 9, 340 - 130 * u + 150 * u * u, 6, 5); }
  },
};
export function drawPetShot(c: Ctx, s: PetShot, t: number, flag: FlagFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const at = { x: 500, y: 200 };
  SCENES[s.what](c, s, t, flag, (x, y, k, p = 'sit', flip = false) => { at.x = x; at.y = y - 90 * k; if (s.kind) drawPet(c, s.kind, x, y, k, t, s.mood === -1 ? 'sulk' : s.mood === 1 && p === 'sleep' ? 'sit' : p, flip); });
  if (s.mood === 1) for (let i = 0; i < 7; i++) { const u = (t * 0.42 + i / 7) % 1, x = at.x + 80 * Math.sin(i * 2.4), y = at.y + 60 - 110 * u; c.globalAlpha = Math.sin(u * Math.PI); c.save(); c.translate(x, y); c.scale(0.9, 0.9); c.fillStyle = '#ff5a72'; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -4, -11, -20, 0, -8); c.bezierCurveTo(11, -20, 24, -4, 0, 14); c.fill(); c.restore(); c.globalAlpha = 1; }
  else if (s.mood === -1) { const x = at.x + 20, y = at.y - 4; for (const [a, b, r] of [[-26, 4, 17], [0, -3, 24], [27, 4, 16]]) oval(c, '#4a5262', x + a, y + b, r * 1.2, r * 0.8); for (let i = 0; i < 4; i++) { const u = (t * 1.4 + i / 4) % 1; line(c, '#8ab4e4', 3, x - 24 + i * 16, y + 18 + 34 * u, x - 26 + i * 16, y + 27 + 34 * u); } }
  c.restore();
}

/** Kleines Bild für Karte und Fenster; ohne Tier der Karton */
const petPic = (k: PetKind | undefined): string => `<img class="portrait cast" alt="" src="${make('pet-' + (k ?? 'box'), 96, 96, 2.5, (c) => { const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#9ad4f4'); g.addColorStop(1, '#f0dcb4'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); if (k) drawPet(c, k, k === 'goose' ? 42 : 50, 91, 0.94, 0.5); else { drawPet(c, 'cat', 48, 78, 0.8, 0.5); box(c, '#b8864a', 12, 56, 72, 36, 2); box(c, '#d0a062', 12, 56, 72, 7, 1); } }, true)}">`;
export const petCalled = (s: GameState): string => (s.pet?.kind !== undefined && s.pet.called !== undefined ? say(`ptn_${s.pet.kind}${s.pet.called}`) : '');
export const petSub = (s: GameState, i: PetPick, fmt: (v: number) => string): string => { const p = s.stats[s.player], d = PET_TALES[s.pet!.tale!]; return [effectText(d.fx[i], p.income, p.manpowerCap, fmt), say(d.love[i] > 0 ? 'pt_up' : d.love[i] < 0 ? 'pt_down' : 'pt_same')].filter(Boolean).join(', '); };
const cmd = (c: WinCtx, o: object): string => `data-cmd="${c.esc(JSON.stringify({ t: 'pet', ...o }))}"`;
export function petCard(c: WinCtx): string {
  const { s, esc } = c, x = s.pet!, n = petCalled(s), v = { n, does: say('ptd_' + x.kind), who: say('pta_' + x.kind) }, film = `<button data-a="film" data-v="${PET_FILM}">${c.icon('Play')}<span>${esc(say('fm_watch'))}</span></button>`;
  const body = x.kind === undefined ? PET_KINDS.map((k, i) => `<button ${cmd(c, { act: 'take', i })}>${c.icon('Heart')}<span>${esc(say('ptk_' + k))}</span></button>`).join('') : x.called === undefined ? [0, 1, 2, 3].map((i) => `<button ${cmd(c, { act: 'name', i })}>${c.icon('Heart')}<span>${esc(say(`ptn_${x.kind}${i}`))}</span></button>`).join('')
    : ([0, 1, 2] as const).map((i) => `<button ${cmd(c, { act: 'do', i })} ${petBlock(s, i) ? 'disabled' : ''}>${c.icon(['Heart', 'Check', 'X'][i])}<span>${esc(say(`pt_${'abc'[i]}_${x.tale}`, { n }))}<small>${esc(petSub(s, i, c.fmt))}</small></span></button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog"><div class="genline">${petPic(x.kind)}<span><b>${esc(x.kind === undefined ? say('pt_box_t') : x.called === undefined ? say('pt_name_t') : say('pt_t_' + x.tale, { n }))}</b><small>${esc(n)}</small></span></div><p>${esc(x.kind === undefined ? say('pt_box') : x.called === undefined ? say('pt_name') : say('pt_q_' + x.tale, v))}</p><div class="aims">${film}${body}</div>${x.kind === undefined ? `<button class="link" ${cmd(c, { act: 'take', i: -1 })}>${esc(say('pt_no'))}</button>` : ''}</div>`;
}
/** Abschnitt im Fenster „Staat“: wer da wohnt, wie gut ihr euch versteht, und streicheln */
export function petHtml(c: WinCtx): string {
  const { s, esc } = c; if (!petHome(s)) return ''; const x = s.pet!, n = petCalled(s), m = petMood(x.love), can = strokeOpen(s);
  return `<h3>${esc(say('pt_h'))}</h3><div class="genline">${petPic(x.kind)}<span><b>${esc(n)}</b><small>${esc(say('pt_m' + m, { n }))}</small><small>${esc(say('pt_love', { v: Math.round(x.love), n: x.count ?? 0 }))}</small></span></div><div class="row"><button ${cmd(c, { act: 'stroke' })} ${can ? '' : 'disabled'}>${c.icon('Heart')}<span>${esc(say(can ? 'pt_stroke' : 'pt_stroked', { n }))}</span></button></div>`;
}
