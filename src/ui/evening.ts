// Gipfel zum Mitspielen: der Händedruck vor den Kameras (Nadel im richtigen Augenblick anhalten) und der gemeinsame Abend (drei Postkarten, ein Hinweis des
// Gastes). 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text.

import { gripAim } from '../sim/summit';
import type { DoorId, HelloId, TripId } from '../sim/types';
import { drawDoorstep } from './doorstep';
import type { Face } from './filmset';
import { greetProp } from './greetings';
import { OUT_BACK, OUT_FRONT } from './outings';
import { coatOf, looksOf } from './portrait';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type BustFn = (f: Face, x: number, y: number, k: number, mood: number, shut?: boolean) => void;
/** what: Nadel läuft, Händedruck sitzt (hit 0 bis 2), Postkarten, der Abend selbst */
export interface EveningShot { what: 'grip' | 'shake' | 'cards' | 'trip' | 'hello' | 'door'; hello?: HelloId; door?: DoorId; own: Face; guest: Face; tints: readonly [string, string]; style?: string; way?: number; clock?: { v: number }; hit?: number; ids?: readonly TripId[]; id?: TripId; good?: boolean }
const CARD_W = 178, CARD_H = 124, cardX = (i: number): number => 217 + i * 194;
export const tripSpot = (i: number): [number, number, number, number] => [cardX(i), 196, CARD_W, CARD_H];
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const shape = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const flat = (c: Ctx, col: string, y0: number, y1: number): void => { c.fillStyle = col; c.fillRect(-60, y0, 1120, y1 - y0); };
/** Alles hinter den beiden */
const BACK: Record<TripId, (c: Ctx, t: number) => void> = {
  ...OUT_BACK,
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
  ...OUT_FRONT,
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
function hands(c: Ctx, x: number, y: number, s: EveningShot, press: number): void {
  const q = 1 - 0.16 * press, [mine] = looksOf(s.own.name), [yours] = looksOf(s.guest.name), coat = [coatOf(s.own.name, s.own.trait), coatOf(s.guest.name, s.guest.trait)]; c.save(); c.translate(x, y); line(c, 'rgba(0,0,0,.25)', 40, -190, 66, -44, 14); line(c, 'rgba(0,0,0,.25)', 40, 190, 66, 44, 14); for (const d of [-1, 1]) { for (const col of [coat[d < 0 ? 0 : 1], 'rgba(90,130,230,.16)']) line(c, col, 46, 210 * d, 62, 84 * d, 18); line(c, CREAM, 36, 86 * d, 18, 72 * d, 14); }
  oval(c, yours, 34, 4, 44, 26 * q, 0.24); oval(c, mine, -30, 4, 46, 27 * q, -0.24); for (let i = 0; i < 4; i++) for (const [col, e] of [['rgba(0,0,0,.2)', 2], [mine, 0]] as const) line(c, col, 12 * q, 8 + i * 2, e - 12 + i * 11 * q, 34 - i * 3, e - 9 + i * 11 * q); line(c, yours, 14 * q, 26, -14, -6, -23 * q); line(c, 'rgba(0,0,0,.2)', 14 * q, -26, -12, 8, -22 * q); line(c, mine, 14 * q, -26, -15, 8, -25 * q); c.restore();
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
/** Empfang im Schlosshof des Gastgebers: Volk, Fahnen und ein Brauch */
function hello(c: Ctx, s: EveningShot, t: number, bust: BustFn): void {
  const id = s.hello!, good = s.good, col = s.tints[1], m = good === undefined ? 0.45 : good ? 0.95 : -0.5; fill(c, ['#7cc4ee', '#c8e8f4', '#f6efd6'], -60, 286); for (let i = 0; i < 5; i++) oval(c, 'rgba(255,255,255,.75)', ((i * 263 + t * 7) % 1140) - 60, 30 + ((i * 41) % 70), 64, 15);
  box(c, '#d8c4a0', 130, 96, 740, 200, 0); for (const x of [96, 256, 660, 820]) { box(c, '#e6d4b0', x, 46, 84, 250, 0); shape(c, '#a8543a', [x - 10, 48, x + 42, -34, x + 94, 48]); box(c, '#6a5444', x + 32, 78, 20, 34, 10); line(c, '#6a5444', 3, x + 42, -34, x + 42, -62); shape(c, col, [x + 42, -62, x + 82 + 4 * Math.sin(t * 4 + x), -52, x + 42, -42]); } c.fillStyle = '#6a4a34'; c.beginPath(); c.roundRect(436, 128, 128, 170, [64, 64, 0, 0]); c.fill();
  for (let i = 0; i < 17; i++) { const x = -40 + i * 68, y = 66 + 20 * Math.sin(((i % 4) / 4) * Math.PI); line(c, 'rgba(255,255,255,.8)', 2, x - 34, 66, x + 34, 66); shape(c, [col, '#fff6e2', '#f0c04a'][i % 3], [x - 14, y - 6, x + 14, y - 6, x + 2 * Math.sin(t * 3 + i), y + 24]); } flat(c, '#c8b48a', 284, 700); for (let i = 0; i < 40; i++) oval(c, i % 2 ? '#bca67a' : '#d6c49c', -40 + ((i * 97) % 1100), 300 + ((i * 41) % 130), 25, 8);
  for (const [x, i] of [[34, 0], [102, 1], [170, 2], [238, 3], [762, 4], [830, 5], [898, 1], [966, 2]] as const) child(c, x, 296 + (i % 2) * 10, 0.95, i, t + i, good === false ? 'oh' : 'glad');
  const dance = id === 'dance' ? 9 * Math.sin(t * 5) : 0; const wide = id === 'hat' ? 0 : 24; bust(s.own, 394 - wide + dance, 118 - Math.abs(dance) * 0.8, 2.1, good ? 0.9 : 0.2); bust(s.guest, 606 + wide + dance, 118 - Math.abs(dance) * 0.8, 2.1, m);
  if (id === 'hat') { const w = 5 * Math.sin(t * 2.4), y = good === undefined ? 112 + 6 * Math.sin(t * 2) : 142; c.save(); c.translate(394, y); c.rotate((w * Math.PI) / 180); oval(c, '#5a3a24', 0, 8, 92, 16); box(c, '#7a4a2a', -44, -66, 88, 72, 18); box(c, col, -45, -14, 90, 18, 2); for (let i = 0; i < 5; i++) { c.save(); c.translate(-30 + i * 15, -58); c.rotate(-0.6 + i * 0.3 + 0.08 * Math.sin(t * 4 + i)); oval(c, ['#e0483a', '#f0c04a', '#5ad0a0', '#5a9ae8', '#c88aff'][i], 0, -34, 8, 36); c.restore(); } for (const d of [-1, 1]) for (let i = 0; i < 3; i++) oval(c, '#ffd36b', d * (84 + i * 2), 20 + i * 13, 6); c.restore(); }
  box(c, col, 210, 298, 580, 100, 14); box(c, '#ffd36b', 210, 298, 580, 10, 5); for (let i = 0; i < 13; i++) shape(c, '#ffd36b', [222 + i * 44, 398, 244 + i * 44, 374, 266 + i * 44, 398]); fill(c, ['rgba(20,16,30,0)', 'rgba(20,16,30,.85)'], 392, 700);
  if (id === 'dish') { oval(c, 'rgba(0,0,0,.25)', 500, 306, 116, 14); c.fillStyle = '#e8ecf2'; c.beginPath(); c.ellipse(500, 262, 100, 52, 0, 0, Math.PI); c.fill(); oval(c, '#c8d0dc', 500, 262, 100, 24); oval(c, '#7aa84a', 500, 262, 88, 18); for (const [x, y, k] of [[452, 256, 1], [506, 266, 1.25], [552, 254, 0.9]] as const) { const up = 5 * Math.abs(Math.sin(t * 2 + x)); oval(c, '#fff', x, y - up, 13 * k, 13 * k); oval(c, INKY, x + 3 * Math.sin(t + x), y - up, 6 * k, 6 * k); } for (let i = 0; i < 3; i++) { const a = t * 1.8 + i * 2; c.strokeStyle = '#c86a9a'; c.lineWidth = 11; c.beginPath(); c.moveTo(430 + i * 62, 262); c.quadraticCurveTo(424 + i * 62, 226, 436 + i * 62 + 12 * Math.sin(a), 210); c.stroke(); } for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i / 4) % 1; oval(c, `rgba(190,240,150,${0.5 * (1 - u)})`, 460 + i * 28, 226 - 110 * u, 10 + 15 * u); } }
  else if (id === 'goat') { const nod = 5 * Math.sin(t * 2.6); c.save(); c.translate(508, 322); c.scale(0.92, 0.92); oval(c, '#f4f0e6', 14, -26, 66, 38); for (const d of [-26, -8, 38, 56]) line(c, '#e2dccc', 11, d, -6, d, 34); line(c, '#f4f0e6', 15, 74, -42, 86, -60 + nod); oval(c, '#f4f0e6', -52, -66 + nod, 25, 29, 0.3); for (const d of [-1, 1]) { c.strokeStyle = '#8a7a64'; c.lineWidth = 8; c.beginPath(); c.arc(-50 + d * 24, -98 + nod, 19, d < 0 ? 0.2 : 1.6, d < 0 ? 1.6 + 1.8 : 3.0, false); c.stroke(); oval(c, '#e2dccc', -52 + d * 30, -74 + nod, 13, 6, d * 0.4); } for (const d of [-9, 9]) { oval(c, '#ffd36b', -55 + d, -72 + nod, 6, 5); box(c, INKY, -59 + d, -73.5 + nod, 8, 3, 1); } oval(c, '#e8b8a8', -58, -52 + nod, 12, 8); shape(c, '#d8d0be', [-66, -44 + nod, -48, -44 + nod, -58, -18 + nod]); box(c, CREAM, -98, -58 + nod, 38, 27, 2); for (let i = 0; i < 3; i++) line(c, '#8a90a6', 2, -93, -51 + i * 7 + nod, -68, -51 + i * 7 + nod); shape(c, col, [-34, -44, -6, -58, -6, -30]); shape(c, col, [22, -44, -6, -58, -6, -30]); oval(c, '#ffd36b', -6, -44, 7); c.restore(); }
  else if (id === 'choir') { for (let i = 0; i < 5; i++) child(c, 340 + i * 80, 346 + (i % 2) * 6, 1.1, i + 1, t + i, 'oh'); for (let i = 0; i < 8; i++) { const u = (t * 0.32 + i / 8) % 1, x = 320 + ((i * 131) % 370) + 16 * Math.sin(t * 3 + i), y = 240 - 200 * u; c.globalAlpha = Math.sin(u * Math.PI); c.save(); c.translate(x, y); c.rotate(0.5 * Math.sin(t * 4 + i)); const f = ['#23303c', col, '#c8301f'][i % 3]; oval(c, f, 0, 0, 10, 7, -0.4); line(c, f, 4, 8, -3, 8, -34); line(c, f, 5, 8, -34, 20, -24); c.restore(); } c.globalAlpha = 1; }
  else if (id === 'dance') for (let i = 0; i < 3; i++) { const x = 266 + i * 234 + 14 * Math.sin(t * 2.5 + i), y = 326 - 16 * Math.abs(Math.sin(t * 5 + i)); child(c, x, y, 1.15, i + 2, t + i, 'glad'); line(c, col, 5, x + 24, y - 78, x + 50 + 8 * Math.sin(t * 7 + i), y - 104); shape(c, '#ffd36b', [x + 24, y - 80, x + 56, y - 120 + 6 * Math.sin(t * 7 + i), x + 62, y - 88]); }
  else greetProp(c, id, t, col, good);
  if (good) for (let i = 0; i < 26; i++) { const u = (t * 0.3 + i * 0.137) % 1; box(c, [col, '#f0c04a', '#fff6e2', '#2f9a8a'][i % 4], 210 + ((i * 97) % 580), -10 + 330 * u, 8, 11, 2); }
}
const BODY = (x: number): number[] => [x - 78, 262, x + 78, 262, x + 66, 440, x - 66, 440];
/** Verbeugung: Je weiter der Zeiger, desto tiefer. Zu tief knackt es im Kreuz, zu flach sieht es niemand */
function bow(c: Ctx, s: EveningShot, t: number, v: number, done: boolean, hit: number, soft: boolean, hard: boolean, bust: BustFn): void {
  const lean = 0.06 + 0.86 * v, back = done && hit > 1 ? 0.14 + 0.5 * Math.abs(Math.sin(t * 1.4)) : 0.08; c.save(); c.translate(320, 330); c.rotate(lean + (hard ? 0.02 * Math.sin(t * 26) : 0)); c.translate(-320, -330); shape(c, coatOf(s.own.name, s.own.trait), BODY(320)); bust(s.own, 320, 104, 2.05, hard ? -0.6 : done && hit > 1 ? 0.9 : 0.35); c.restore();
  c.save(); c.translate(690, 330); c.rotate(-back); c.translate(-690, -330); shape(c, coatOf(s.guest.name, s.guest.trait), BODY(690)); bust(s.guest, 690, 104, 2.05, !done ? 0.2 : hit > 1 ? 0.95 : hit ? 0.4 : -0.6); c.restore();
  fill(c, ['#8a1428', '#3a0a14'], 306, 700); box(c, '#d9a83a', -60, 302, 1120, 7, 0);
  if (!done) { c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.setLineDash([10, 9]); c.beginPath(); c.arc(320, 330, 262, -1.5, -0.62); c.stroke(); c.restore(); }
  if (hard) for (let i = 0; i < 6; i++) { const a = 2.5 + i * 0.36, r = 46 + 6 * Math.sin(t * 16), x = 330, y = 250; line(c, '#ffe07a', 6, x + r * Math.cos(a), y + r * Math.sin(a), x + (r + 20) * Math.cos(a), y + (r + 20) * Math.sin(a)); }
  if (soft) for (let i = 0; i < 3; i++) oval(c, `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 4 - i)})`, 648 + i * 24, 76, 7);
}
/** Anstoßen mit Apfelsaft: Je weiter der Zeiger, desto mehr Schwung */
function toast(c: Ctx, s: EveningShot, t: number, b: number, v: number, done: boolean, hit: number, soft: boolean, hard: boolean, bust: BustFn): void {
  bust(s.own, 322, 92, 2.2, hard ? -0.4 : done && hit > 1 ? 0.9 : 0.4); bust(s.guest, 678, 92, 2.2, !done ? 0.2 : hit > 1 ? 0.95 : hit ? 0.4 : -0.6); fill(c, ['#8a1428', '#3a0a14'], 306, 700); box(c, '#d9a83a', -60, 302, 1120, 7, 0);
  const hitAt = Math.min(1, b / 0.25), gap = done ? (1 - hitAt) * (14 + 46 * v) + (soft ? 9 : 0) : 14 + 46 * v, tilt = done ? 0.1 : 0.1 - 0.5 * v;
  for (const d of [-1, 1]) {
    const q = d < 0 ? s.own : s.guest, skin = looksOf(q.name)[0], x = 500 + d * (31 + gap), broken = hard && b > 0.25; line(c, 'rgba(0,0,0,.25)', 40, 500 + d * 230, 330, x + d * 26, 268); line(c, coatOf(q.name, q.trait), 44, 500 + d * 230, 324, x + d * 56, 268); line(c, 'rgba(90,130,230,.16)', 44, 500 + d * 230, 324, x + d * 56, 268); line(c, CREAM, 34, x + d * 54, 267, x + d * 42, 263);
    c.save(); c.translate(x, 254); c.rotate(-d * tilt); const top = broken ? -18 : -74;
    shape(c, 'rgba(240,180,60,.95)', [-24, broken ? -8 : -44 + 5 * Math.sin(t * 5 + d), 24, broken ? -8 : -44 - 5 * Math.sin(t * 5 + d), 20, 30, -20, 30]); shape(c, 'rgba(255,255,255,.34)', broken ? [-29, -10, -18, -30, -8, -8, 4, -34, 14, -12, 28, -26, 21, 36, -21, 36] : [-30, top, 30, top, 22, 36, -22, 36]); if (!broken) { line(c, 'rgba(255,255,255,.9)', 3, -30, top, 30, top); line(c, 'rgba(255,255,255,.7)', 5, -19, -56, -14, 20); }
    oval(c, skin, d * 14, 8, 30, 21, d * 0.2); for (let i = 0; i < 4; i++) { line(c, 'rgba(0,0,0,.18)', 11, d * 6, -3 + i * 9, -d * 17, -4 + i * 9); line(c, skin, 10, d * 6, -5 + i * 9, -d * 17, -6 + i * 9); } c.restore();
  }
  if (!done || b < 0.25) return;
  if (hard) for (let i = 0; i < 16; i++) { const u = Math.min(1.2, (b - 0.25) * 0.9), a = -0.3 - i * 0.17, r = 60 + 190 * u * (0.6 + (i % 4) * 0.16), x = 500 + r * Math.cos(a), y = 212 + r * Math.sin(a) + 150 * u * u; if (y > 316) { oval(c, 'rgba(240,180,60,.8)', x, 318, 13, 4); continue; } if (i % 2) oval(c, '#f0b43c', x, y, 7, 10); else { c.save(); c.translate(x, y); c.rotate(t * 5 + i); shape(c, 'rgba(255,255,255,.85)', [-9, 6, 0, -11, 9, 6]); c.restore(); } }
  else { const n = soft ? 3 : 8; for (let i = 0; i < n; i++) { const a = -0.35 - i * (2.44 / Math.max(1, n - 1)), r = 34 + 7 * Math.sin(t * 6 + i), q = soft ? 8 : 24; line(c, soft ? 'rgba(255,255,255,.6)' : '#ffe07a', soft ? 3 : 6, 500 + r * Math.cos(a), 176 + r * Math.sin(a), 500 + (r + q) * Math.cos(a), 176 + (r + q) * Math.sin(a)); } }
}
export function drawEvening(c: Ctx, s: EveningShot, t: number, b: number, bust: BustFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'door') drawDoorstep(c, s, t, b, bust);
  else if (s.what === 'hello') hello(c, s, t, bust);
  else if (s.what === 'trip') trip(c, s.id!, s, t, bust);
  else if (s.what === 'cards') {
    fill(c, ['#2a1c38', '#5a3a4c', '#8a5a4a'], -60, 700); for (let i = 0; i < 24; i++) oval(c, `rgba(255,220,150,${0.10 + 0.08 * Math.sin(t + i)})`, (i * 211) % 1000, (i * 97) % 400, 14 + (i % 4) * 8); bust(s.guest, 500, 60, 1.75, 0.3); fill(c, ['#6b3d28', '#2f1812'], 184, 700); box(c, 'rgba(255,214,150,.45)', -60, 183, 1120, 3, 0);
    (s.ids ?? []).forEach((id, i) => { const x = cardX(i), q = ease(b, 0.1 + i * 0.18, 0.6 + i * 0.18), y = 196 + 200 * (1 - q); c.save(); c.translate(x + CARD_W / 2, y + CARD_H / 2 + 2.5 * Math.sin(t * 2 + i)); c.rotate((i - 1) * 0.025); box(c, 'rgba(0,0,0,.35)', -CARD_W / 2 - 2, -CARD_H / 2 + 6, CARD_W + 8, CARD_H, 8); box(c, CREAM, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 7); c.beginPath(); c.roundRect(-CARD_W / 2 + 7, -CARD_H / 2 + 7, CARD_W - 14, CARD_H - 14, 4); c.clip(); c.scale(0.29, 0.29); c.translate(-500, -210); BACK[id](c, t); FRONT[id](c, t, true); c.restore(); });
  } else {
    const done = s.what === 'shake', v = done ? s.clock?.v ?? 0.5 : 0.5 - 0.5 * Math.cos(b * 1.9); if (!done && s.clock) s.clock.v = v; const hit = s.hit ?? 0, soft = done && !hit && s.style && v < gripAim(s.style), hard = done && !hit && !soft, sh = done ? Math.sin(Math.min(b, 1.8) * 13) * 7 * Math.max(0, 1 - b / 1.8) : 0;
    press(c, t); if (s.way === 1) bow(c, s, t, v, done, hit, !!soft, !!hard, bust); else if (s.way === 2) toast(c, s, t, b, v, done, hit, !!soft, !!hard, bust); else { bust(s.own, 372, 92, 2.25, done && hit > 1 ? 0.9 : 0.4); bust(s.guest, 628, 92 + (hard ? 3 * Math.sin(t * 30) : 0), 2.25, !done ? 0.2 : hit > 1 ? 0.95 : hit ? 0.4 : -0.6); fill(c, ['#8a1428', '#3a0a14'], 306, 700); box(c, '#d9a83a', -60, 302, 1120, 7, 0); hands(c, 500, 262 + sh, s, v); } gauge(c, v, t, done ? hit : undefined, s.style);
    if (hard && !s.way) for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.46, r = 62 + 6 * Math.sin(t * 16); line(c, '#ffe07a', 6, 500 + r * Math.cos(a), 250 + r * Math.sin(a), 500 + (r + 20) * Math.cos(a), 250 + (r + 20) * Math.sin(a)); } if (soft && !s.way) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; oval(c, `rgba(138,208,255,${1 - u})`, 462 + i * 26, 288 + 34 * u, 5, 8); } if (done && hit > 1) for (let i = 0; i < 26; i++) { const u = (t * 0.32 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], 230 + ((i * 97) % 540), -10 + 330 * u, 7, 11, 2); }
  }
  c.restore();
}
