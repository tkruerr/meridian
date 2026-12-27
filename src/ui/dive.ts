// Schatztauchen im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Schiff, sechs Tiefen mit
// eigenen Bewohnern, Funde auf dem Felsen, das Netz am Seil und die Beute an Deck.

import { DIVE_DEEP, DIVE_FINDS, DIVE_STAB } from '../sim/dive';
import { topicHtml } from './art';
import type { Land } from './filmset';
import { t as say } from './i18n';
import { drawPet } from './pet';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const DIVE_FILM = 84; // Platz in FILMS (main.ts)
export interface DiveShot { what: 'ship' | 'find' | 'net' | 'up' | 'end'; deep: number; find?: number; bag: readonly number[]; lost?: readonly number[]; took?: boolean; n?: number; own?: Land }
type FlagFn = (l: Land, x: number, y: number, w: number, h: number) => void;
const INK = '#17202e', IVORY = '#fbf3e0', GOLD = '#f4c84a', RED = '#d8402f', STEEL = '#8a96a8', WOOD = '#9a6238', SKIN = '#e0ac82', F = 340;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a = 0, b = 7): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const FINDS: Record<string, (c: Ctx, t: number) => void> = { // Fußpunkt 0,0, etwa 60 breit
  boot(c) { box(c, '#e8b820', -14, -58, 24, 48, 5); box(c, '#e8b820', -14, -22, 46, 22, 9); box(c, '#a87a10', -16, -5, 50, 6, 2); box(c, '#fff', -14, -58, 24, 7, 3); },
  post(c) { c.save(); c.rotate(-0.25); box(c, 'rgba(120,200,150,.85)', -16, -48, 32, 48, 11); box(c, 'rgba(120,200,150,.85)', -7, -68, 14, 24, 4); box(c, WOOD, -6, -76, 12, 11, 2); box(c, IVORY, -8, -38, 16, 30, 3); line(c, RED, 3, -8, -23, 8, -23); c.restore(); },
  trike(c) { line(c, RED, 7, -26, -16, 4, -34, 26, -16); line(c, RED, 7, 4, -34, 16, -60); line(c, INK, 5, 6, -64, 28, -58); box(c, '#3a5a9a', -22, -42, 24, 8, 4); for (const [x, r] of [[26, 16], [-26, 11], [-12, 11]] as const) { ring(c, INK, 5, x, -r, r - 2); oval(c, STEEL, x, -r, 3, 3); } },
  bell(c) { box(c, '#a87a30', -5, -70, 10, 12, 3); c.fillStyle = '#d8a440'; c.beginPath(); c.moveTo(-32, -8); c.quadraticCurveTo(-18, -24, -18, -46); c.quadraticCurveTo(0, -74, 18, -46); c.quadraticCurveTo(18, -24, 32, -8); c.fill(); box(c, '#b8842a', -34, -12, 68, 8, 4); oval(c, '#7a5a20', 0, -3, 7, 7); },
  pot(c) { oval(c, '#c8703a', 0, -28, 24, 28); box(c, '#c8703a', -9, -68, 18, 20, 3); box(c, '#a8562a', -14, -72, 28, 7, 3); ring(c, '#c8703a', 6, -16, -50, 13, 1.6, 4.9); ring(c, '#c8703a', 6, 16, -50, 13, -1.8, 1.6); for (let i = 0; i < 5; i++) poly(c, INK, -20 + i * 8, -26, -16 + i * 8, -36, -12 + i * 8, -26); },
  helm(c) { box(c, '#b8783a', -32, -16, 64, 16, 7); oval(c, '#d08a44', 0, -40, 30, 30); for (const [x, r] of [[0, 14], [-25, 7], [25, 7]] as const) { oval(c, '#7a4a20', x, -40, r + 4, r + 4); oval(c, '#1a3a4a', x, -40, r, r); } oval(c, 'rgba(255,255,255,.5)', -5, -46, 4, 5); },
  phone(c, t) { const r = 4 * Math.sin(t * 24) * (Math.sin(t * 2) > 0 ? 1 : 0); box(c, RED, -28, -34, 56, 34, 9); ring(c, IVORY, 6, 0, -17, 9); c.save(); c.translate(0, -42); c.rotate(r * 0.03); box(c, RED, -34, -10, 68, 11, 5); box(c, RED, -36, -8, 18, 16, 5); box(c, RED, 18, -8, 18, 16, 5); c.restore(); if (r) for (const d of [-1, 1]) ring(c, '#fff', 3, 40 * d, -46, 12, d > 0 ? -0.8 : 2.4, d > 0 ? 0.8 : 3.9); },
  anchor(c) { line(c, '#5a6478', 9, 0, -66, 0, -6); ring(c, '#5a6478', 6, 0, -76, 9); line(c, '#5a6478', 8, -20, -56, 20, -56); ring(c, '#5a6478', 9, 0, -36, 32, 0.3, 2.84); poly(c, '#5a6478', -40, -36, -20, -30, -36, -14); poly(c, '#5a6478', 40, -36, 20, -30, 36, -14); },
  chest(c, t) { glow(c, 'rgba(255,220,110,.8)', 0, -40, 60 + 6 * Math.sin(t * 3)); for (let i = 0; i < 7; i++) oval(c, i % 2 ? GOLD : '#ffe890', -27 + i * 9, -34 - (i % 3) * 5, 8, 6); box(c, WOOD, -38, -32, 76, 32, 4); for (const x of [-30, 22]) box(c, GOLD, x, -32, 8, 32, 0); box(c, GOLD, -7, -28, 14, 15, 3); c.save(); c.translate(-38, -34); c.rotate(-0.5); box(c, '#7a4a28', 0, -24, 76, 22, 9); c.restore(); },
  crown(c, t) { glow(c, 'rgba(255,220,110,.8)', 0, -28, 56 + 6 * Math.sin(t * 3)); poly(c, GOLD, -32, 0, -38, -42, -17, -22, 0, -54, 17, -22, 38, -42, 32, 0); box(c, '#d8a020', -32, -10, 64, 11, 3); for (const [x, y, f] of [[-38, -44, RED], [0, -56, '#4ab0f0'], [38, -44, '#5ac06a']] as const) oval(c, f, x, y, 6, 6); },
  plug(c, t) { oval(c, '#4a5264', 0, -7, 32, 9); box(c, '#c8504a', -22, -28, 44, 21, 5); oval(c, '#e8807a', 0, -28, 22, 7); ring(c, STEEL, 4, 0, -38, 8); for (let i = 0; i < 5; i++) ring(c, STEEL, 3, 3 * Math.sin(t * 2 + i), -50 - i * 11, 5); for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; c.globalAlpha = 1 - u; oval(c, '#cdf0ff', -34 + i * 22, -8 - 40 * u, 4, 4); c.globalAlpha = 1; } },
  lady(c) { c.save(); c.rotate(0.12); poly(c, '#3a7ac0', -20, 0, 24, 0, 15, -46, -13, -46); box(c, '#3a7ac0', -14, -56, 28, 18, 8); line(c, '#e8c8a0', 7, 10, -50, 34, -72); oval(c, '#e8c8a0', 0, -68, 11, 13); c.fillStyle = GOLD; c.beginPath(); c.arc(0, -72, 14, Math.PI * 0.9, 0.2); c.fill(); line(c, GOLD, 8, -11, -72, -20, -44); oval(c, INK, 4, -68, 1.8, 2); c.restore(); },
};
const find = (c: Ctx, i: number, x: number, y: number, k: number, t: number): void => { c.save(); c.translate(x, y); c.scale(k, k); FINDS[DIVE_FINDS[i].id](c, t); c.restore(); };
/** Taucher im gelben Anzug mit rundem Helm */
function diver(c: Ctx, x: number, y: number, k: number, t: number, bag: readonly number[], reach = 0): void {
  c.save(); c.translate(x, y + 5 * Math.sin(t * 1.7)); c.scale(k, k); c.rotate(0.06 * Math.sin(t * 1.3));
  for (const [i, d] of [-9, 9].entries()) { const a = 6 * Math.sin(t * 3 + i * 3); line(c, '#d89a20', 12, d, 40, d - 4 + a * 0.4, 72); poly(c, INK, d - 10 + a * 0.4, 72, d + 6 + a * 0.4, 72, d + 12 + a, 94, d - 18 + a, 94); }
  box(c, STEEL, -34, -8, 18, 48, 8); box(c, '#f0b83a', -22, -14, 44, 58, 16); box(c, INK, -22, 26, 44, 8, 2); oval(c, GOLD, 0, 30, 6, 6); line(c, '#f0b83a', 12, 16, -2, 34 + reach * 22, 8 - reach * 12); oval(c, INK, 38 + reach * 24, 8 - reach * 14, 7, 7); line(c, '#f0b83a', 12, -16, -2, -34, 22); oval(c, INK, -36, 26, 7, 7);
  oval(c, '#d08a44', 0, -36, 28, 28); oval(c, '#7a4a20', 4, -36, 20, 20); oval(c, '#bfe8f4', 4, -36, 16, 16); oval(c, SKIN, 4, -34, 12, 13); for (const d of [-4, 5]) oval(c, INK, 4 + d, -37, 2, t % 3.4 < 0.14 ? 0.4 : 2.3); ring(c, '#7a2a22', 2, 4, -33, 5, 0.3, 2.84); oval(c, 'rgba(255,255,255,.4)', -3, -44, 5, 6);
  if (bag.length) { line(c, '#e8dcc0', 2.5, -36, 26, -62, 40); c.fillStyle = 'rgba(240,230,200,.22)'; c.beginPath(); c.ellipse(-68, 68, 32 + bag.length * 3, 34 + bag.length * 2, 0, 0, 7); c.fill(); bag.slice(0, 6).forEach((b, i) => find(c, b, -84 + (i % 3) * 18, 92 - Math.floor(i / 3) * 24, 0.42, t)); ring(c, '#e8dcc0', 2.5, -68, 68, 34 + bag.length * 2); for (let i = -2; i <= 2; i++) { line(c, 'rgba(232,220,192,.55)', 1.5, -68 + i * 13, 38, -68 + i * 13, 98); line(c, 'rgba(232,220,192,.55)', 1.5, -98, 68 + i * 13, -38, 68 + i * 13); } }
  c.restore(); for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1; c.globalAlpha = 0.8 * (1 - u); ring(c, '#e0f6ff', 2, x + 26 * k + 8 * Math.sin(t * 3 + i * 2), y - 60 * k - 150 * u, 4 + (i % 3) * 2.5); c.globalAlpha = 1; }
}
const fish = (c: Ctx, x: number, y: number, k: number, f: string, t: number): void => { oval(c, f, x, y, 17 * k, 10 * k); const w = 5 * Math.sin(t * 9 + x); poly(c, f, x - 13 * k, y, x - 27 * k, y - 10 * k + w, x - 27 * k, y + 10 * k + w); oval(c, '#fff', x + 9 * k, y - 2 * k, 3.4 * k, 3.4 * k); oval(c, INK, x + 10 * k, y - 2 * k, 1.7 * k, 1.7 * k); };
/** Wer in dieser Tiefe wohnt */
const LIFE: readonly ((c: Ctx, t: number) => void)[] = [
  (c, t) => { for (let i = 0; i < 9; i++) fish(c, ((i * 47 + t * 60) % 700) + 150, 120 + (i % 3) * 34 + 6 * Math.sin(t * 2 + i), 0.9, [GOLD, '#f08a4a', '#e86a8a'][i % 3], t); },
  (c, t) => { const x = 620 + 30 * Math.sin(t * 0.5), y = 140; for (const [a, b] of [[-34, -22], [30, -26], [-30, 26], [30, 24]] as const) oval(c, '#7ab06a', x + a, y + b + 5 * Math.sin(t * 2 + a), 16, 8); oval(c, '#7ab06a', x + 58, y - 4, 15, 12); oval(c, INK, x + 64, y - 7, 2.4, 2.8); oval(c, '#4a7a3a', x, y, 46, 30); for (let i = 0; i < 3; i++) oval(c, '#6a9a4a', x - 22 + i * 22, y, 9, 13); },
  (c, t) => { for (let i = 0; i < 4; i++) { const x = 320 + i * 118, y = 130 + (i % 2) * 40 + 12 * Math.sin(t * 1.4 + i), f = ['#f0a0d0', '#a0c0f8', '#c8a0f0'][i % 3]; glow(c, f + '66', x, y, 60); for (let q = 0; q < 4; q++) line(c, f, 2.5, x - 15 + q * 10, y, x - 15 + q * 10 + 6 * Math.sin(t * 3 + q), y + 30, x - 15 + q * 10 - 5 * Math.sin(t * 3 + q), y + 58); c.fillStyle = f; c.beginPath(); c.ellipse(x, y + 4, 25, 24, 0, Math.PI, 0); c.fill(); } },
  (c, t) => { const x = 610 + 16 * Math.sin(t * 0.6), y = 130; for (let i = 0; i < 6; i++) line(c, '#d8604a', 9, x - 24 + i * 9, y + 26, x - 44 + i * 17 + 7 * Math.sin(t * 2.4 + i), y + 66, x - 36 + i * 14, y + 96); oval(c, '#d8604a', x, y, 40, 40); for (const d of [-14, 14]) { oval(c, '#fff', x + d, y + 4, 10, 12); oval(c, INK, x + d - 3, y + 6, 4.5, 6); } box(c, INK, x - 19, y - 52, 38, 22, 3); box(c, INK, x - 29, y - 34, 58, 6, 2); },
  (c, t) => { const x = 610 + 20 * Math.sin(t * 0.5), y = 150; line(c, '#5a5a7a', 4, x - 14, y - 30, x - 42, y - 74, x - 70, y - 56); glow(c, 'rgba(255,240,140,.95)', x - 72, y - 52, 60 + 8 * Math.sin(t * 4)); oval(c, '#fff6b0', x - 72, y - 52, 8, 8); oval(c, '#4a4a6a', x, y, 54, 38); poly(c, '#4a4a6a', x + 44, y, x + 84, y - 26, x + 84, y + 26); oval(c, '#fff', x - 20, y - 12, 10, 10); oval(c, INK, x - 23, y - 11, 5, 5); for (let i = 0; i < 6; i++) poly(c, '#fff', x - 50 + i * 11, y + 12, x - 40 + i * 11, y + 12, x - 45 + i * 11, y + 25); },
  (c, t) => { glow(c, 'rgba(120,220,200,.35)', 640, 120, 190); oval(c, '#2a4a5a', 640, 120, 112, 88); oval(c, '#e8f0c0', 630, 120, 46, t % 5 < 0.25 ? 4 : 42); if (t % 5 >= 0.25) { oval(c, '#e0a030', 630 - 9 + 6 * Math.sin(t * 0.8), 122, 25, 27); oval(c, INK, 630 - 11 + 7 * Math.sin(t * 0.8), 123, 10, 21); oval(c, '#fff', 614 + 6 * Math.sin(t * 0.8), 112, 5, 5); } for (let i = 0; i < 4; i++) line(c, '#2a4a5a', 26 - i * 3, 560 - i * 6, 190 + i * 14, 470 - i * 30, 250 + i * 14 + 9 * Math.sin(t + i), 330 - i * 30, 230 + i * 26 + 9 * Math.sin(t * 1.3 + i)); },
];
const TOP = ['#5ac8e0', '#3aa8d0', '#2a82b8', '#1c5c94', '#123c6a', '#0a2244', '#050f26', '#030816'];
function sea(c: Ctx, deep: number, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, 420); g.addColorStop(0, TOP[deep - 1]); g.addColorStop(1, TOP[deep + 1]); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820);
  if (deep < 4) for (let i = 0; i < 6; i++) { const x = 120 + i * 150 + 20 * Math.sin(t * 0.5 + i); poly(c, `rgba(255,255,255,${(0.11 - deep * 0.02).toFixed(3)})`, x, -60, x + 60, -60, x - 60, 420, x - 160, 420); }
  for (let i = 0; i < 24; i++) { const y = ((i * 71 - t * 9) % 420 + 420) % 420; oval(c, 'rgba(220,240,255,.28)', (i * 139) % 1000, y, 1.7, 1.7); }
}
function ledge(c: Ctx, deep: number, t: number): void { // Felsvorsprung rechts, unten der Grund
  const dark = ['#4a7a7a', '#3f6a74', '#345a6a', '#28465c', '#1c324a', '#142438'][deep - 1]; c.fillStyle = dark; c.beginPath(); c.moveTo(1060, 200); c.quadraticCurveTo(820, 260, 760, 310); c.quadraticCurveTo(700, F - 20, 520, F - 8); c.quadraticCurveTo(480, F + 20, 560, F + 60); c.lineTo(620, 760); c.lineTo(1060, 760); c.fill(); c.beginPath(); c.moveTo(-60, 240); c.quadraticCurveTo(140, 270, 210, F + 40); c.lineTo(240, 760); c.lineTo(-60, 760); c.fill();
  if (deep === DIVE_DEEP) { c.beginPath(); c.moveTo(-60, F + 30); c.quadraticCurveTo(400, F + 6, 1060, F + 30); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill(); }
  for (let i = 0; i < 5; i++) { const x = 716 + i * 30, h = 34 + (i % 3) * 16; line(c, ['#4aa85a', '#e8708a', '#5ab0a0', '#e0a040', '#8a6ac0'][(i + deep) % 5], 6, x, F - 14 - i * 9, x + 6 * Math.sin(t * 1.6 + i), F - 14 - i * 9 - h / 2, x + 10 * Math.sin(t * 1.6 + i), F - 14 - i * 9 - h); }
}
function ship(c: Ctx, t: number, flag: FlagFn, own?: Land): void {
  const g = c.createLinearGradient(0, -60, 0, 260); g.addColorStop(0, '#6ab8e4'); g.addColorStop(1, '#fbe8c0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); oval(c, '#fff0b0', 720, 90, 34, 34); for (let i = 0; i < 3; i++) oval(c, 'rgba(255,255,255,.8)', 180 + i * 260, 80 + (i % 2) * 34, 60, 15);
  c.save(); c.translate(500, 270 + 4 * Math.sin(t * 1.5)); c.rotate(0.012 * Math.sin(t * 1.2)); c.scale(0.9, 0.9); box(c, '#fff', -20, -124, 150, 78, 6); box(c, '#fff', 16, -166, 84, 46, 5); for (let i = 0; i < 3; i++) box(c, '#3a6a8a', -6 + i * 44, -108, 32, 24, 4); box(c, '#3a6a8a', 26, -158, 64, 22, 4); line(c, STEEL, 5, 58, -166, 58, -226); if (own) flag(own, 60, -226, 60, 38); line(c, GOLD, 9, 160, -46, 196, -150); poly(c, RED, -250, -50, 250, -50, 206, 34, -206, 34); box(c, '#fff', -246, -50, 492, 11, 2); c.restore();
}
const waves = (c: Ctx, t: number, y = F - 44): void => { const w = c.createLinearGradient(0, y, 0, 700); w.addColorStop(0, '#3aa0c8'); w.addColorStop(1, '#0f4a72'); c.fillStyle = w; c.fillRect(-60, y, 1120, 760); for (let i = 0; i < 26; i++) line(c, 'rgba(255,255,255,.45)', 3, (i * 83 + t * 14) % 1100 - 40, y + 14 + (i % 5) * 26, (i * 83 + t * 14) % 1100 - 6, y + 14 + (i % 5) * 26); };
export function drawDive(c: Ctx, s: DiveShot, t: number, b: number, flag: FlagFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const deep = Math.max(1, s.deep);
  if (s.what === 'ship') { ship(c, t, flag, s.own); c.save(); c.beginPath(); c.rect(-60, -60, 1120, F + 24); c.clip(); diver(c, 372, 150, 0.85, t * 0.6, []); c.restore(); waves(c, t); }
  else if (s.what === 'end') {
    ship(c, t, flag, s.own); waves(c, t, 252); box(c, '#b8804a', -60, F - 36, 1120, 460, 0); for (let i = 0; i < 9; i++) line(c, '#8a5a30', 3, -60, F - 6 + i * 34, 1060, F - 6 + i * 34); const n = s.bag.length;
    child(c, 250, F + 4, 1.1, 2, t, n > 2 ? 'glad' : 'calm'); child(c, 752, F + 4, 1.1, 4, t, 'glad'); drawPet(c, 'dog', 700, F + 26, 0.8, t, 'sit'); box(c, 'rgba(255,255,255,.18)', 300, F - 20, 380, 56, 8); if (n > 2) glow(c, 'rgba(255,230,140,.6)', 500, F - 40, 190);
    s.bag.forEach((i, k) => { const u = ease(b, 0.25 * k, 0.25 * k + 0.4); c.globalAlpha = Math.min(1, u * 2); find(c, i, 500 + (k - (n - 1) / 2) * Math.min(86, 340 / Math.max(1, n)), F + 12 - 90 * (1 - u), 1.05, t); c.globalAlpha = 1; }); if (!n) find(c, 0, 500, F + 12, 1.1, t);
  } else {
    const up = s.what === 'up'; sea(c, deep, t); if (!up) LIFE[deep - 1](c, t); if (!up) ledge(c, deep, t);
    if (deep > 3) { const g = c.createLinearGradient(430, 0, 640, 0); g.addColorStop(0, 'rgba(255,250,200,.4)'); g.addColorStop(1, 'rgba(255,250,200,.05)'); c.fillStyle = g; if (!up) { c.beginPath(); c.moveTo(434, 190); c.lineTo(690, 230); c.lineTo(660, F + 10); c.lineTo(434, 206); c.fill(); } }
    if (up) { for (let i = 0; i < 26; i++) { const u = (t * 0.9 + i * 0.137) % 1; c.globalAlpha = 0.7 * (1 - Math.abs(u - 0.5)); ring(c, '#e0f6ff', 2.5, 300 + ((i * 97) % 400), 480 - 560 * u, 5 + (i % 4) * 3); c.globalAlpha = 1; } glow(c, 'rgba(200,240,255,.7)', 500, -40, 300); diver(c, 500, 210, 1.25, t, s.bag); (s.lost ?? []).forEach((i, k) => { const u = (b * 0.3 + k * 0.2) % 1; c.save(); c.translate(610 + k * 46, 200 + 260 * u); c.rotate(u * 2 + k); find(c, i, 0, 20, 0.8, t); c.restore(); }); }
    else { const here = s.what === 'find' && s.find !== undefined, x = here ? 400 + 24 * ease(b, 0.2, 0.8) : 430; diver(c, x, 206, 1.15, t, s.bag, here ? 1 : 0); if (s.find !== undefined && !(s.what === 'net' && s.took)) { glow(c, 'rgba(255,245,190,.45)', 610, F - 44, 80); find(c, s.find, 610, F - 10, 1.15, t); } }
  }
  c.restore();
}
export function diveCard(c: WinCtx): string {
  const { s, esc } = c, x = s.dive!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('dive', 'play:dive')}<b>${esc(say('dve_t'))}</b><p>${esc(say('dve_in'))}</p><div class="aims"><button data-a="film" data-v="${DIVE_FILM}">${c.icon('Play')}<span>${esc(say(x.deep ? 'dve_on' : 'dve_go'))}<small>${esc(say('dve_go_s', { a: DIVE_STAB[3] }))}</small></span></button></div>${x.deep ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'dive', pick: -1 }))}">${esc(say('dve_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
