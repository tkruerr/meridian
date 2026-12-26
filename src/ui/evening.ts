// Gipfel zum Mitspielen: der Händedruck vor den Kameras (Nadel im richtigen Augenblick anhalten) und der gemeinsame Abend (drei Postkarten, ein Hinweis des
// Gastes). 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text.

import { gripAim } from '../sim/summit';
import type { TripId } from '../sim/types';
import type { Face } from './filmset';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type BustFn = (f: Face, x: number, y: number, k: number, mood: number, shut?: boolean) => void;
/** what: Nadel läuft, Händedruck sitzt (hit 0 bis 2), Postkarten, der Abend selbst */
export interface EveningShot { what: 'grip' | 'shake' | 'cards' | 'trip'; own: Face; guest: Face; tints: readonly [string, string]; style?: string; clock?: { v: number }; hit?: number; ids?: readonly TripId[]; id?: TripId; good?: boolean }
const CARD_W = 178, CARD_H = 124, cardX = (i: number): number => 217 + i * 194;
export const tripSpot = (i: number): [number, number, number, number] => [cardX(i), 196, CARD_W, CARD_H];
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const shape = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const flat = (c: Ctx, col: string, y0: number, y1: number): void => { c.fillStyle = col; c.fillRect(-60, y0, 1120, y1 - y0); };
/** Alles hinter den beiden */
const BACK: Record<TripId, (c: Ctx, t: number) => void> = {
  lake: (c, t) => {
    fill(c, ['#f6a86a', '#ffd79a', '#ffeec8'], -60, 250); oval(c, '#fff3c4', 500, 176, 54); glow(c, 'rgba(255,240,190,.7)', 500, 176, 210); for (const [x, w, h] of [[80, 340, 110], [420, 380, 74], [860, 420, 128]] as const) { c.fillStyle = '#7a7a9a'; c.beginPath(); c.moveTo(x - w / 2, 250); c.quadraticCurveTo(x, 250 - h * 2, x + w / 2, 250); c.fill(); }
    for (let i = 0; i < 26; i++) { const x = -50 + i * 44, h = 26 + ((i * 37) % 30); shape(c, '#3f5a58', [x - 15, 252, x, 252 - h, x + 15, 252]); } fill(c, ['#e8a874', '#5a86a0', '#2a5270'], 250, 700); for (let i = 0; i < 26; i++) { const x = ((i * 173) % 1040) - 20 + 10 * Math.sin(t + i), y = 262 + ((i * 53) % 150); line(c, 'rgba(255,240,200,.45)', 3, x, y, x + 30 + (i % 4) * 12, y); }
  },
  cook: (c) => {
    flat(c, '#f3e2c0', -60, 700); for (let r = 0; r < 9; r++) for (let i = 0; i < 19; i++) box(c, (r + i) % 5 ? '#fbf1da' : '#8ac0b4', -50 + i * 58, -50 + r * 44, 54, 40, 3); box(c, '#8a5a34', -60, 78, 1120, 12, 0); for (let i = 0; i < 13; i++) { const x = 30 + i * 80; if (i % 3 === 0) { box(c, '#c8523a', x - 22, 44, 44, 34, 5); box(c, '#e8a040', x - 25, 38, 50, 8, 3); } else if (i % 3 === 1) { box(c, '#4a7ab0', x - 14, 34, 28, 44, 8); box(c, '#fff', x - 10, 50, 20, 12, 2); } else { oval(c, '#e8e2d4', x, 56, 22, 22); oval(c, '#d2c8b2', x, 56, 14, 14); } }
    for (const x of [170, 300, 720, 850]) { line(c, '#4a4a52', 4, x, 90, x, 128); oval(c, '#b06a3a', x, 158, 32, 32); oval(c, '#d08a52', x - 5, 153, 22, 22); }
  },
  bowl: (c, t) => {
    flat(c, '#1c1638', -60, 700); for (let i = 0; i < 9; i++) { const x = 60 + i * 110; oval(c, ['#ff5a9a', '#5ad0ff', '#ffd05a'][i % 3], x, 24 + 8 * Math.sin(i), 10); glow(c, ['rgba(255,90,154,.5)', 'rgba(90,208,255,.5)', 'rgba(255,208,90,.5)'][i % 3], x, 24, 70 + 14 * Math.sin(t * 3 + i)); }
    for (let i = 0; i < 6; i++) { const x = 500 + (i - 2.5) * 150, w = 58, X = 500 + (i - 2.5) * 260; box(c, '#0c0a1c', x - 66, 66, 132, 74, 6); shape(c, i % 2 ? '#d9a35e' : '#e6b470', [x - w, 138, x + w, 138, X + 112, 420, X - 112, 420]); for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { const px = x + (k - r / 2) * 24, py = 104 + (3 - r) * -3 + r * 7; oval(c, '#fff', px, py + 7, 7, 13); oval(c, '#fff', px, py - 9, 4.6, 6); line(c, '#e0483a', 2.4, px - 4, py - 4, px + 4, py - 4); } }
  },
  opera: (c, t) => {
    flat(c, '#2a0c14', -60, 700); fill(c, ['#26355a', '#5a7ab0', '#c8a878'], 20, 250); oval(c, '#fff3c4', 640, 80, 32); for (const [x, h] of [[330, 90], [390, 124], [450, 84], [580, 104]] as const) { box(c, '#3a3050', x - 26, 236 - h, 52, h, 0); shape(c, '#54406a', [x - 32, 238 - h, x, 206 - h, x + 32, 238 - h]); } box(c, '#8a5a34', -60, 236, 1120, 30, 0); glow(c, 'rgba(255,236,170,.65)', 500, 200, 150);
    c.save(); c.translate(500, 236); const a = 6 * Math.sin(t * 2); shape(c, '#e8e0f6', [-44, 0, -12, -66, 12, -66, 44, 0]); oval(c, '#d8a0c0', 0, -74, 15, 18); line(c, '#e0b08a', 7, -10, -82, -40, -104 + a); line(c, '#e0b08a', 7, 10, -82, 40, -104 - a); oval(c, '#e0b08a', 0, -103, 14, 15); oval(c, '#8a3a1c', 0, -114, 17, 11); for (const d of [-1, 1]) line(c, '#ffd36b', 5, 9 * d, -122, 16 * d, -136); oval(c, '#5a1a1a', 0, -97, 5, 4 + 3 * Math.abs(Math.sin(t * 5))); c.restore();
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#a81c30' : '#8a1424'; c.beginPath(); c.moveTo(500 + d * (196 + i * 62), -60); c.quadraticCurveTo(500 + d * (170 + i * 62), 120, 500 + d * (212 + i * 62), 268); c.lineTo(500 + d * (276 + i * 62), 268); c.lineTo(500 + d * (266 + i * 62), -60); c.fill(); } for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#c8243c' : '#a81c30'; c.beginPath(); c.ellipse(-20 + i * 95, -6, 54, 40, 0, 0, Math.PI); c.fill(); } fill(c, ['#1a060c', '#1a060c'], 266, 700);
  },
  stars: (c, t) => {
    fill(c, ['#060a22', '#16245a', '#3a4a8a'], -60, 330); c.save(); c.translate(500, 110); c.rotate(-0.35); for (let i = 0; i < 9; i++) glow(c, 'rgba(190,180,255,.16)', -480 + i * 120, 16 * Math.sin(i * 2), 120); c.restore(); for (let i = 0; i < 120; i++) { const x = (i * 397) % 1040 - 20, y = (i * 211) % 320 - 20; oval(c, `rgba(255,250,220,${0.45 + 0.5 * Math.abs(Math.sin(t * 1.4 + i))})`, x, y, i % 9 ? 1.6 : 3.4); }
    const p = [[402, 60], [446, 84], [488, 78], [528, 98], [534, 142], [592, 146], [598, 102], [528, 98]]; for (let i = 1; i < p.length; i++) line(c, 'rgba(255,230,150,.55)', 2, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); for (const [x, y] of p) oval(c, '#ffe9a0', x, y, 5); const u = (t % 3.4) / 0.9; if (u < 1) line(c, `rgba(255,255,255,${1 - u})`, 4, 720 - 260 * u, 20 + 100 * u, 780 - 260 * u, -4 + 100 * u); c.fillStyle = '#141c34'; c.beginPath(); c.moveTo(-60, 300); c.quadraticCurveTo(260, 210, 560, 280); c.quadraticCurveTo(800, 320, 1060, 236); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill();
  },
  train: (c) => {
    flat(c, '#c8a070', -60, 700); for (let i = 0; i < 12; i++) box(c, i % 2 ? '#bd9464' : '#cda878', -60 + i * 94, -60, 94, 400, 0); box(c, '#7a4a28', -60, 118, 1120, 12, 0); box(c, '#fff4cc', 420, -20, 160, 110, 4); box(c, '#8ac8ea', 428, -12, 144, 94, 2); line(c, '#fff4cc', 6, 500, -12, 500, 82);
    for (const [x, col] of [[60, '#d8402f'], [190, '#2f7ac8'], [320, '#2f9a6a'], [660, '#e0982a'], [790, '#8a4ab8'], [920, '#d8402f']] as const) { box(c, col, x - 44, 80, 88, 28, 5); box(c, col, x + 10, 58, 34, 26, 4); box(c, '#fff4cc', x + 17, 64, 18, 12, 2); box(c, '#23303c', x - 34, 62, 10, 20, 2); for (const d of [-28, 0, 28]) oval(c, '#23303c', x + d, 110, 9); }
  },
};
/** Alles vor den beiden, ab etwa y 285 */
const FRONT: Record<TripId, (c: Ctx, t: number, good: boolean) => void> = {
  lake: (c, t, good) => {
    const y = 4 * Math.sin(t * 1.6); c.save(); c.translate(0, y); for (const [x, d] of [[300, -1], [700, 1]] as const) { line(c, '#5a3a24', 6, x, 300, x + d * 96, 176); line(c, 'rgba(255,255,255,.8)', 1.6, x + d * 96, 176, x + d * 100, 330 + 5 * Math.sin(t * 3)); } c.fillStyle = '#8a4a2a'; c.beginPath(); c.moveTo(214, 288); c.lineTo(786, 288); c.quadraticCurveTo(760, 392, 660, 396); c.lineTo(340, 396); c.quadraticCurveTo(240, 392, 214, 288); c.fill(); box(c, '#c87a44', 206, 280, 588, 15, 7); line(c, '#6f3a20', 4, 240, 328, 760, 328); line(c, '#6f3a20', 4, 262, 360, 738, 360); c.restore();
    for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(90,134,160,.85)'; c.beginPath(); c.ellipse(-20 + i * 130, 398 + 4 * Math.sin(t * 2 + i), 84, 13, 0, 0, 7); c.fill(); } flat(c, '#33607c', 398, 700); const x = 800, q = (t * 0.6) % 1, h = 330 - 70 * Math.sin(q * Math.PI);
    if (good) { c.save(); c.translate(706 + 60 * q, h - 40); c.rotate(-0.7 + 1.5 * q); oval(c, '#8ad0e0', 0, 0, 27, 13); shape(c, '#5aa8c0', [-22, 0, -42, -13, -42, 13]); oval(c, INKY, 16, -3, 3); c.restore(); } else { c.save(); c.translate(x, 336); c.rotate(0.2 * Math.sin(t * 3)); box(c, '#5a4a3a', -11, -20, 22, 40, 5); box(c, '#5a4a3a', -11, 6, 42, 18, 8); box(c, '#2f2620', -11, 20, 42, 6, 2); c.restore(); }
  },
  cook: (c, t, good) => {
    box(c, '#a8683a', -60, 292, 1120, 20, 0); flat(c, '#c88a52', 306, 700); for (let i = 0; i < 9; i++) oval(c, 'rgba(255,255,255,.75)', 300 + ((i * 71) % 420), 330 + ((i * 29) % 50), 24, 6);
    for (let i = 0; i < 7; i++) { const x = 330 + i * 56, y = 344 + (i % 2) * 16; oval(c, '#e6cd96', x, y + 3, 23, 13); oval(c, '#fbe9bd', x, y, 21, 12); for (const d of [-9, -3, 3, 9]) line(c, '#d8b878', 2, x + d, y - 8, x + d * 0.7, y - 2); } box(c, '#4a5a6a', 690, 236, 96, 70, 10); box(c, '#6a7c90', 680, 230, 116, 13, 6);
    for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1; oval(c, `rgba(${good ? '255,255,255' : '90,84,80'},${0.6 * (1 - u)})`, 738 + 20 * Math.sin(i * 2 + u * 4), 226 - 130 * u, 12 + 22 * u); } if (!good) for (let i = 0; i < 4; i++) { const f = 24 + 9 * Math.sin(t * 13 + i); oval(c, i % 2 ? '#ffb43a' : '#ff6a2a', 708 + i * 20, 230 - f / 2, 11, f); } line(c, '#c89a5a', 15, 336, 306, 424, 322); line(c, '#8a5a34', 8, 318, 303, 442, 325);
  },
  bowl: (c, t, good) => {
    box(c, '#2f2858', 220, 296, 560, 90, 26); box(c, '#5a4ea0', 220, 290, 560, 18, 9); flat(c, '#120e28', 384, 700); for (let i = 0; i < 6; i++) { const x = 280 + i * 88, f = ['#ff5a9a', '#5ad0ff', '#ffd05a', '#7ae08a', '#c88aff', '#ff8a4a'][i]; oval(c, f, x, 330, 35); oval(c, 'rgba(255,255,255,.45)', x - 12, 317, 10, 7); for (const [a, b] of [[4, -8], [15, -4], [7, 5]] as const) oval(c, INKY, x + a, 330 + b, 3.6); }
    if (good) for (let i = 0; i < 6; i++) { const a = t * 4 + i, u = (t * 0.7 + i / 6) % 1; c.save(); c.translate(500 + Math.cos(i * 1.05) * 190 * u, 150 + Math.sin(i * 1.05) * 90 * u); c.rotate(a); c.globalAlpha = 1 - u; oval(c, '#fff', 0, 6, 9, 17); oval(c, '#fff', 0, -14, 6, 8); line(c, '#e0483a', 3, -5, -6, 5, -6); c.restore(); } else { oval(c, '#7ae08a', 832 - ((t * 130) % 300), 392 + 5 * Math.abs(Math.sin(t * 4)), 22); }
  },
  opera: (c, t) => {
    fill(c, ['#a81c30', '#5a0c18'], 296, 700); box(c, '#d9a83a', -60, 284, 1120, 22, 11); box(c, '#f2cc6a', -60, 287, 1120, 6, 3); for (let i = 0; i < 9; i++) { const x = 20 + i * 120; c.strokeStyle = '#d9a83a'; c.lineWidth = 6; c.beginPath(); c.arc(x, 312, 48, 0.2, 2.94); c.stroke(); oval(c, '#f2cc6a', x, 364, 10); } c.save(); c.translate(500, 276); for (const d of [-1, 1]) { c.fillStyle = '#23202a'; c.beginPath(); c.roundRect(d * 13 - 11, -24, 22, 30, 5); c.fill(); oval(c, '#8ac8ea', d * 13, -24, 11, 5); } box(c, '#d9a83a', -9, -14, 18, 8, 2); c.restore(); if (t < 0) glow(c, '#fff', 0, 0, 1);
  },
  stars: (c, t) => {
    flat(c, '#1c2a44', 330, 700); for (let i = 0; i < 40; i++) { const x = -40 + i * 28; shape(c, i % 2 ? '#22344e' : '#1a2840', [x - 9, 336, x + 4 * Math.sin(t + i), 304 - (i % 3) * 9, x + 9, 336]); } shape(c, '#b8483a', [300, 330, 700, 330, 760, 420, 240, 420]); for (let i = 0; i < 5; i++) line(c, '#f0d8a8', 5, 344 + i * 78, 330, 310 + i * 96, 420);
    c.save(); c.translate(500, 300); for (const d of [-32, 0, 32]) line(c, '#6a4a2a', 7, 0, 0, d, 78); c.rotate(-1.3); box(c, '#d9dce6', -50, -15, 116, 30, 6); box(c, '#8a90a6', 58, -19, 18, 38, 4); box(c, '#3a4058', -70, -8, 24, 16, 3); box(c, '#d9a83a', -8, -17, 9, 34, 2); c.restore(); box(c, '#5a86a0', 640, 336, 26, 52, 6); box(c, '#d8d2c4', 638, 326, 30, 14, 4);
  },
  train: (c, t, good) => {
    box(c, '#6a4024', -60, 290, 1120, 14, 0); flat(c, '#6fa45a', 304, 700); c.strokeStyle = '#8a7a66'; c.lineWidth = 20; c.beginPath(); c.ellipse(500, 356, 270, 40, 0, 0, 7); c.stroke(); c.strokeStyle = '#c8ccd4'; c.lineWidth = 3; for (const d of [-6, 6]) { c.beginPath(); c.ellipse(500, 356, 270 + d, 40 + d * 0.8, 0, 0, 7); c.stroke(); } for (const [x, f] of [[430, '#d8785a'], [500, '#e8c070'], [566, '#7aa0c8']] as const) { box(c, f, x - 22, 332, 44, 30, 2); shape(c, '#8a3a2a', [x - 28, 334, x, 312, x + 28, 334]); box(c, '#fff4cc', x - 6, 344, 12, 18, 1); } for (const x of [372, 628]) { line(c, '#6a4a2a', 6, x, 356, x, 366); oval(c, '#2f7a4a', x, 342, 15, 19); }
    const a0 = good ? t * 0.9 : 1.2; for (let i = 3; i >= 0; i--) { const a = a0 - i * 0.2, x = 500 + 270 * Math.cos(a), y = 356 + 40 * Math.sin(a), tip = !good && i < 2; c.save(); c.translate(x + (tip ? 14 : 0), y - 12 + (tip ? 14 : 0)); if (tip) c.rotate(1.3); box(c, ['#d8402f', '#2f7ac8', '#e0982a', '#2f9a6a'][i], -24, -16, 48, 24, 5); if (!i) { box(c, '#23303c', 6, -28, 9, 14, 2); box(c, '#a82a1c', -22, -28, 20, 14, 3); } for (const d of [-13, 13]) oval(c, '#23303c', d, 9, 7); c.restore(); if (!i && good) for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1; oval(c, `rgba(255,255,255,${0.7 * (1 - u)})`, x + 10 - 20 * u, y - 44 - 40 * u, 7 + 11 * u); } }
  },
};
const INKY = '#17202e';
const CREAM = '#fff6e2';
function hands(c: Ctx, x: number, y: number, tints: readonly [string, string], press: number): void {
  const q = 1 - 0.16 * press; c.save(); c.translate(x, y); line(c, 'rgba(0,0,0,.25)', 40, -190, 66, -44, 14); line(c, 'rgba(0,0,0,.25)', 40, 190, 66, 44, 14); for (const d of [-1, 1]) { line(c, tints[d < 0 ? 0 : 1], 46, 210 * d, 62, 84 * d, 18); line(c, CREAM, 36, 86 * d, 18, 72 * d, 14); }
  oval(c, '#b9855d', 34, 4, 44, 26 * q, 0.24); oval(c, '#e0b08a', -30, 4, 46, 27 * q, -0.24); for (let i = 0; i < 4; i++) line(c, i % 2 ? '#d9a57e' : '#e6b892', 13 * q, 8 + i * 2, -12 + i * 11 * q, 34 - i * 3, -9 + i * 11 * q); line(c, '#b9855d', 14 * q, 26, -14, -6, -23 * q); line(c, '#e0b08a', 14 * q, -26, -15, 8, -25 * q); c.restore();
}
function press(c: Ctx, t: number): void { // Rollfeld am Abend mit Fotografen
  fill(c, ['#24406e', '#7a86b0', '#f0b48a'], -60, 270); for (let i = 0; i < 7; i++) { c.save(); c.translate(60 + i * 150, 60 + ((i * 47) % 70)); oval(c, 'rgba(255,240,230,.35)', 0, 0, 74, 13); c.restore(); } flat(c, '#4a5266', 262, 700); c.save(); c.translate(500, 210); oval(c, '#e6ebf2', 0, 6, 330, 44); box(c, '#cdd5e0', -330, 4, 660, 6, 2); for (let i = 0; i < 15; i++) box(c, '#3a4a66', -270 + i * 38, -14, 17, 15, 5); c.restore();
  for (let i = 0; i < 9; i++) { const x = 40 + i * 115, y = 262 + (i % 2) * 8; oval(c, '#141a2a', x, y - 30, 17, 19); box(c, '#141a2a', x - 27, y - 12, 54, 60, 16); box(c, '#23283a', x - 17, y - 42, 34, 21, 4); oval(c, '#8ac8ea', x, y - 31, 7); const u = (t * 1.3 + i * 0.37) % 2.1; if (u < 0.16) { glow(c, `rgba(255,255,255,${1 - u / 0.16})`, x, y - 40, 90); oval(c, '#fff', x, y - 40, 9); } } fill(c, ['#a81c30', '#6a1020'], 300, 700);
}
const BANDS = [['#8ac8ff', '#5a9ad8'], ['#8ee0a0', '#4ab070'], ['#ffb27a', '#e0683a']] as const;
function gauge(c: Ctx, v: number, t: number, hit?: number, style?: string): void { // drei Felder: Feder, Lächeln, Hantel
  const x0 = 270, w = 460, y = 334; box(c, 'rgba(10,16,30,.8)', x0 - 12, y - 10, w + 24, 60, 18); BANDS.forEach(([a, b], i) => { const x = x0 + (i * w) / 3, on = hit !== undefined && style && Math.abs(gripAim(style) - (i + 0.5) / 3) < 0.1; box(c, b, x + 2, y, w / 3 - 4, 40, 10); box(c, a, x + 2, y, w / 3 - 4, 20, 10); if (on) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.roundRect(x + 2, y, w / 3 - 4, 40, 10); c.stroke(); } });
  c.save(); c.translate(x0 + w / 6, y + 20); c.rotate(-0.5); oval(c, '#fff', 0, 0, 27, 9); line(c, '#8aa8c8', 2.4, -34, 0, 24, 0); for (const d of [-12, -2, 8]) { line(c, '#8aa8c8', 1.6, d, 0, d + 8, -6); line(c, '#8aa8c8', 1.6, d, 0, d + 8, 6); } c.restore();
  c.save(); c.translate(x0 + w / 2, y + 20); oval(c, '#ffe08a', 0, 0, 16); for (const d of [-5.5, 5.5]) oval(c, INKY, d, -4, 2.3); c.strokeStyle = INKY; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 1, 8, 0.3, 2.84); c.stroke(); c.restore(); c.save(); c.translate(x0 + (w * 5) / 6, y + 20); line(c, '#3a4058', 6, -22, 0, 22, 0); for (const d of [-1, 1]) { box(c, '#23283a', d * 20 - 5, -15, 10, 30, 3); box(c, '#23283a', d * 29 - 4, -10, 8, 20, 3); } c.restore();
  const x = x0 + v * w, up = hit === undefined ? 0 : 3 * Math.sin(t * 8); shape(c, '#fff', [x, y - 2, x - 13, y - 24 - up, x + 13, y - 24 - up]); line(c, '#fff', 6, x, y - 4, x, y + 44);
}
function trip(c: Ctx, id: TripId, s: EveningShot, t: number, bust: BustFn): void {
  const good = !!s.good, m = good ? 0.9 : -0.35, sway = id === 'lake' ? 4 * Math.sin(t * 1.6) : 0, nap = id === 'opera' && !good; BACK[id](c, t); bust(s.own, 398, 122 + sway, 2.15, good ? 0.8 : 0.1); bust(s.guest, 602, 122 + sway + (nap ? 9 * Math.sin(t * 1.2) : 0), 2.15, m, nap); FRONT[id](c, t, good);
  if (nap) for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.font = `700 ${18 + 22 * u}px sans-serif`; c.fillText('Z', 652 + 30 * u + 8 * Math.sin(u * 7), 170 - 96 * u); c.globalAlpha = 1; }
  else for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i / 7) % 1, x = 602 + 80 * Math.sin(i * 2.4) + 9 * Math.sin(u * 8), y = 210 - 120 * u; c.globalAlpha = Math.sin(u * Math.PI); if (good) { c.save(); c.translate(x, y); c.scale(0.9, 0.9); c.fillStyle = '#ff6a7a'; c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-22, -4, -10, -20, 0, -8); c.bezierCurveTo(10, -20, 22, -4, 0, 12); c.fill(); c.restore(); } else if (i < 4) { oval(c, '#8ad0ff', 652 + i * 9, 160 + 60 * u, 5, 8); } c.globalAlpha = 1; }
}
export function drawEvening(c: Ctx, s: EveningShot, t: number, b: number, bust: BustFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'trip') trip(c, s.id!, s, t, bust);
  else if (s.what === 'cards') {
    fill(c, ['#2a1c38', '#5a3a4c', '#8a5a4a'], -60, 700); for (let i = 0; i < 24; i++) oval(c, `rgba(255,220,150,${0.10 + 0.08 * Math.sin(t + i)})`, (i * 211) % 1000, (i * 97) % 400, 14 + (i % 4) * 8); bust(s.guest, 500, 60, 1.75, 0.3); fill(c, ['#6b3d28', '#2f1812'], 184, 700); box(c, 'rgba(255,214,150,.45)', -60, 183, 1120, 3, 0);
    (s.ids ?? []).forEach((id, i) => { const x = cardX(i), q = ease(b, 0.1 + i * 0.18, 0.6 + i * 0.18), y = 196 + 200 * (1 - q); c.save(); c.translate(x + CARD_W / 2, y + CARD_H / 2 + 2.5 * Math.sin(t * 2 + i)); c.rotate((i - 1) * 0.025); box(c, 'rgba(0,0,0,.35)', -CARD_W / 2 - 2, -CARD_H / 2 + 6, CARD_W + 8, CARD_H, 8); box(c, CREAM, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 7); c.beginPath(); c.roundRect(-CARD_W / 2 + 7, -CARD_H / 2 + 7, CARD_W - 14, CARD_H - 14, 4); c.clip(); c.scale(0.29, 0.29); c.translate(-500, -210); BACK[id](c, t); FRONT[id](c, t, true); c.restore(); });
  } else {
    const done = s.what === 'shake', v = done ? s.clock?.v ?? 0.5 : 0.5 - 0.5 * Math.cos(b * 1.9); if (!done && s.clock) s.clock.v = v; const hit = s.hit ?? 0, soft = done && !hit && s.style && v < gripAim(s.style), hard = done && !hit && !soft, sh = done ? Math.sin(Math.min(b, 1.8) * 13) * 7 * Math.max(0, 1 - b / 1.8) : 0;
    press(c, t); bust(s.own, 372, 92, 2.25, done && hit > 1 ? 0.9 : 0.4); bust(s.guest, 628, 92 + (hard ? 3 * Math.sin(t * 30) : 0), 2.25, !done ? 0.2 : hit > 1 ? 0.95 : hit ? 0.4 : -0.6); fill(c, ['#8a1428', '#3a0a14'], 306, 700); box(c, '#d9a83a', -60, 302, 1120, 7, 0); hands(c, 500, 262 + sh, s.tints, v); gauge(c, v, t, done ? hit : undefined, s.style);
    if (hard) for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.46, r = 62 + 6 * Math.sin(t * 16); line(c, '#ffe07a', 6, 500 + r * Math.cos(a), 250 + r * Math.sin(a), 500 + (r + 20) * Math.cos(a), 250 + (r + 20) * Math.sin(a)); } if (soft) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; oval(c, `rgba(138,208,255,${1 - u})`, 462 + i * 26, 288 + 34 * u, 5, 8); } if (done && hit > 1) for (let i = 0; i < 26; i++) { const u = (t * 0.32 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], 230 + ((i * 97) % 540), -10 + 330 * u, 7, 11, 2); }
  }
  c.restore();
}
