// Nach dem Krieg als Szene: Parade, Gedenken, Heimkehr, Lehrstunde (1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text).

import { pinned } from './climb';
import type { AfterId } from '../sim/types';
import type { Land } from './filmset';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type FlagFn = (l: Land, x: number, y: number, w: number, h: number) => void;
export interface HomewardShot { id: AfterId; own: Land; cards?: readonly HomewardShot['id'][] }
const INK = '#17202e', SKIN = ['#e0b08a', '#b9855d', '#8a5a3c', '#f0c8a4'], CLOTH = '#55683f', DARK = '#3b4a2c';
const shape = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
/** Mensch in Uniform, etwa 100 hoch, Füße bei 0; step bewegt die Beine, hat Mütze oder keine */
export function soldier(c: Ctx, x: number, y: number, k: number, i: number, step: number, more: { bare?: boolean; back?: boolean; arms?: 'up' | 'drum' | 'horn' | 'low'; pack?: boolean } = {}): void {
  const a = Math.sin(step) * 9, sk = SKIN[i % 4]; c.save(); c.translate(x, y - Math.abs(Math.cos(step)) * 3); c.scale(k, k); oval(c, 'rgba(0,0,0,.22)', 0, 1, 20, 4);
  if (more.pack) box(c, '#7a6a44', -25, -72, 18, 34, 6); for (const d of [-1, 1]) { line(c, DARK, 9, 5 * d, -34, 5 * d + d * a, -5); box(c, '#23201c', 5 * d + d * a - 5, -7, 14, 7, 3); } box(c, CLOTH, -14, -76, 28, 44, 8); box(c, '#3a2f20', -14, -44, 28, 5, 1); box(c, '#e6b93f', -3, -44, 6, 5, 1);
  const up = more.arms === 'up'; if (more.arms === 'drum') { oval(c, '#fff6e2', 6, -42, 17, 6); box(c, '#c8301f', -11, -42, 34, 19, 3); oval(c, '#fff6e2', 6, -42, 17, 6); const h = 6 * Math.sin(step * 2); line(c, CLOTH, 7, -11, -70, -6, -54 + h); line(c, CLOTH, 7, 12, -70, 20, -56 - h); line(c, '#c89a5a', 2.4, -6, -54 + h, 3, -43); line(c, '#c89a5a', 2.4, 20, -56 - h, 11, -43); }
  else if (more.arms === 'horn') { line(c, CLOTH, 7, 11, -70, 24, -78); line(c, '#e6b93f', 5, 9, -86, 34, -88); shape(c, '#e6b93f', [32, -92, 46, -100, 46, -76, 32, -84]); }
  else for (const d of [-1, 1]) line(c, CLOTH, 8, 13 * d, -70, d * (up ? 26 : 17 - d * a * 0.3), up ? -100 : -44); if (up) for (const d of [-1, 1]) oval(c, sk, 26 * d, -103, 4.5);
  oval(c, sk, 0, -89, 12, 13); if (more.back || more.bare) { c.fillStyle = ['#4a2a18', '#1c1a1a', '#7a3a1c', '#d9a040'][i % 4]; c.beginPath(); c.ellipse(0, more.back ? -90 : -93, 13, more.back ? 12 : 10, 0, more.back ? 0 : Math.PI, more.back ? 7 : 0); c.fill(); } if (!more.back) { for (const d of [-4, 4]) oval(c, INK, d + 1, -88, 1.7); c.strokeStyle = '#7a3a2a'; c.lineWidth = 2; c.beginPath(); c.arc(1, -84, 4, 0.3, 2.84); c.stroke(); } if (!more.bare) { box(c, DARK, -13, -105, 26, 10, 5); box(c, INK, -13, -97, more.back ? 26 : 31, 3.5, 1); oval(c, '#e6b93f', 2, -100, 2.4); } c.restore();
}
function parade(c: Ctx, s: HomewardShot, t: number, flag: FlagFn): void {
  fill(c, ['#6cc0f0', '#d8eefa'], -60, 300); for (let i = 0; i < 10; i++) { const x = -50 + i * 112, h = 210 + ((i * 53) % 60); box(c, ['#e8c49a', '#d8a88a', '#c8d0b0', '#e6d6ae'][i % 4], x, 330 - h, 108, h + 20, 0); shape(c, '#9a4a36', [x - 5, 332 - h, x + 54, 288 - h, x + 113, 332 - h]); for (let q = 0; q < 6; q++) { const X = x + 14 + (q % 3) * 31, Y = 348 - h + Math.floor(q / 3) * 58; box(c, '#4a6a86', X, Y, 20, 32, 2); if ((i + q) % 4 === 0) child(c, X + 10, Y + 26, 0.42, i + q, t + q, 'glad'); } if (i % 2) flag(s.own, x + 26, 386 - h, 58, 42); }
  fill(c, ['#b8ad9c', '#8a8074'], 336, 700); box(c, '#d8cebc', -60, 334, 1120, 9, 0); for (let i = 0; i < 17; i++) child(c, -30 + i * 66, 326, 0.72, i, t + i * 0.7, 'glad');
  const go = (t * 46) % 1000, step = t * 6; for (let i = 0; i < 10; i++) { const x = ((i * 100 + go) % 1000) + (i * 100 + go >= 1000 ? 0 : 0) - 0; soldier(c, x, 424, 1.12, i, step + (i % 2) * 0.2, i % 5 === 0 ? { arms: 'drum' } : i % 5 === 1 ? { arms: 'horn' } : {}); if (i % 5 === 3) { line(c, '#8a6a3a', 4, x + 20, 380, x + 20, 262); flag(s.own, x + 22, 264, 74, 50); } }
  for (let i = 0; i < 46; i++) { const u = (t * 0.22 + i * 0.137) % 1; c.save(); c.translate((i * 97 + 26 * Math.sin(t * 2 + i)) % 1000, -20 + 470 * u); c.rotate(t * 3 + i); box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#fff6e2', '#8ac8ff'][i % 5], -4, -6, 8, 12, 2); c.restore(); }
}
function memorial(c: Ctx, t: number): void {
  fill(c, ['#1e2a4a', '#5a5a80', '#c08a80', '#e8b48a'], -60, 320); for (let i = 0; i < 24; i++) oval(c, 'rgba(255,250,230,.7)', (i * 263) % 1000, (i * 71) % 130, 1.7); c.fillStyle = '#3a4a4c'; c.beginPath(); c.moveTo(-60, 320); c.quadraticCurveTo(240, 236, 500, 278); c.quadraticCurveTo(780, 236, 1060, 314); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); fill(c, ['rgba(40,60,54,0)', '#22342f'], 300, 700);
  for (const x of [70, 176, 824, 930]) { line(c, '#2a2420', 13, x, 330, x, 200); for (const [a, b, r] of [[0, 170, 52], [-34, 204, 36], [34, 204, 36]] as const) oval(c, '#24383a', x + a, b, r, r); }
  glow(c, 'rgba(255,200,120,.55)', 500, 330, 250); shape(c, '#8a8f9c', [440, 350, 452, 166, 500, 138, 548, 166, 560, 350]); shape(c, '#a4a9b6', [452, 350, 462, 172, 500, 150, 500, 350]); box(c, '#6e7380', 412, 346, 176, 20, 3); box(c, '#7f8492', 394, 364, 212, 20, 3);
  c.save(); c.translate(500, 224); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const a = 0.4 + i * 0.42; c.save(); c.translate(d * 27 * Math.sin(a), 27 * Math.cos(a)); c.rotate(d * (1.2 - a)); oval(c, '#e6c46a', 0, 0, 10, 4.5); c.restore(); } oval(c, '#fff6e2', 0, 0, 9); c.restore(); for (let i = 0; i < 4; i++) line(c, 'rgba(60,64,78,.6)', 3, 474, 276 + i * 13, 526 - (i % 2) * 12, 276 + i * 13);
  for (let i = 0; i < 9; i++) { const x = 412 + i * 22; line(c, '#3f7a4a', 3, x, 372, x + 3 * Math.sin(i * 2), 350); oval(c, ['#e0483a', '#fff6e2', '#f0c04a', '#d87aa8'][i % 4], x + 3 * Math.sin(i * 2), 347, 8); }
  for (let i = 0; i < 26; i++) { const x = 120 + ((i * 131) % 760), y = 396 + ((i * 37) % 44), f = 1 + 0.18 * Math.sin(t * 9 + i * 3); glow(c, 'rgba(255,190,90,.5)', x, y - 14, 32 * f); box(c, '#fff6e2', x - 4, y - 8, 8, 15, 2); oval(c, '#ffb43a', x, y - 14, 3.4, 6.5 * f); }
  for (const [x, i] of [[318, 0], [360, 1], [640, 2], [684, 3], [246, 2], [754, 1]] as const) { soldier(c, x, 418, 1.12, i, 0, { bare: true, back: true, arms: 'low' }); } child(c, 402, 404, 0.8, 1, 0, 'calm'); child(c, 598, 404, 0.8, 4, 0, 'calm');
  for (let i = 0; i < 5; i++) { const u = (t * 0.07 + i / 5) % 1, x = 330 + i * 86 + 24 * Math.sin(u * 7 + i), y = 330 - 330 * u; c.globalAlpha = Math.min(1, 5 * u) * (1 - u); glow(c, 'rgba(255,200,110,.8)', x, y, 38); box(c, '#ffd98a', x - 9, y - 13, 18, 24, 5); c.globalAlpha = 1; }
}
function home(c: Ctx, s: HomewardShot, t: number, flag: FlagFn): void {
  fill(c, ['#8ad0f4', '#e6f4ea'], -60, 300); oval(c, '#fff3b8', 800, 70, 44); for (let i = 0; i < 4; i++) oval(c, 'rgba(255,255,255,.85)', ((i * 290 + t * 9) % 1160) - 80, 70 + ((i * 43) % 60), 74, 20); c.fillStyle = '#8ac070'; c.beginPath(); c.moveTo(-60, 300); c.quadraticCurveTo(300, 196, 640, 270); c.quadraticCurveTo(860, 300, 1060, 230); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); fill(c, ['#7ab25e', '#5a9048'], 326, 700); shape(c, '#e2cd9e', [452, 330, 560, 330, 720, 700, 260, 700]);
  box(c, '#fbeccb', 610, 156, 250, 182, 3); shape(c, '#b8523a', [588, 162, 735, 66, 882, 162]); box(c, '#8a5a3a', 796, 74, 26, 50, 0); for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; oval(c, `rgba(255,255,255,${0.6 * (1 - u)})`, 809 + 20 * Math.sin(u * 5), 66 - 70 * u, 9 + 15 * u); } box(c, '#6a4024', 640, 232, 58, 106, 4); box(c, '#ffe9a0', 646, 238, 46, 94, 2); for (const x of [730, 794]) { box(c, '#8ac8ea', x, 214, 46, 54, 3); line(c, '#fff', 4, x + 23, 214, x + 23, 268); for (let q = 0; q < 4; q++) oval(c, ['#e0483a', '#f0c04a'][q % 2], x + 5 + q * 12, 272, 7); } flag(s.own, 596, 176, 50, 36);
  for (let i = 0; i < 15; i++) if (i < 6 || i > 8) { const x = 20 + i * 68; box(c, '#fff', x, 330, 13, 46, 3); shape(c, '#fff', [x, 332, x + 6.5, 322, x + 13, 332]); if (i !== 5 && i < 14) box(c, '#fff', x, 344, 70, 7, 0); }
  const run = ease(t, 0.6, 2.1), hug = t > 2.1, x = 500 + 128 * (1 - run), jump = hug ? 7 * Math.abs(Math.sin(t * 3)) : 0; soldier(c, 446 - 44 * (1 - ease(t, 0, 1.6)), 420, 1.7, 0, t < 1.6 ? t * 7 : 0, { arms: hug ? 'low' : 'up', pack: true });
  if (hug) { child(c, 484, 378 - jump, 1.35, 1, t, 'glad'); child(c, 556, 386, 1.4, 4, t + 1, 'glad'); } else { child(c, x, 382 - 11 * Math.abs(Math.sin(t * 9)), 1.35, 1, t, 'glad'); child(c, x + 76, 386 - 9 * Math.abs(Math.sin(t * 8)), 1.4, 4, t, 'glad'); } child(c, 670, 330, 1.3, 2, t, 'glad');
  const d = 340 - 60 * (1 - run) + 7 * Math.sin(t * 6), hop = 8 * Math.abs(Math.sin(t * 8)); c.save(); c.translate(d, 412 - hop); oval(c, '#b8783a', 0, -20, 27, 14); for (const q of [-17, -8, 10, 19]) line(c, '#9a602c', 7, q, -12, q, 6); oval(c, '#b8783a', 27, -36, 14, 13); oval(c, '#7a4a20', 19, -36, 6, 12, 0.3); oval(c, INK, 40, -35, 3.4); oval(c, INK, 30, -40, 2.2); line(c, '#b8783a', 7, -25, -25, -42, -42 + 10 * Math.sin(t * 16)); c.restore();
  if (hug) for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i / 7) % 1, X = 480 + 90 * Math.sin(i * 2.4), Y = 260 - 130 * u; c.globalAlpha = Math.sin(u * Math.PI); c.save(); c.translate(X, Y); c.fillStyle = '#ff6a7a'; c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(-24, -4, -11, -21, 0, -8); c.bezierCurveTo(11, -21, 24, -4, 0, 13); c.fill(); c.restore(); c.globalAlpha = 1; }
}
function lessons(c: Ctx, t: number, bust: (x: number, y: number, k: number) => void): void {
  fill(c, ['#e8d8b4', '#d8c294'], -60, 700); box(c, '#8a6234', -60, 330, 1120, 12, 0); box(c, '#7a5228', 286, 70, 428, 226, 6); box(c, '#2f5a4a', 298, 82, 404, 202, 3); const q = ease(t, 0.3, 2.4); c.strokeStyle = '#eaf4ee'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(560, 250); c.quadraticCurveTo(620 * q + 560 * (1 - q), 130 + 60 * (1 - q), 560 + 100 * q, 170); c.stroke(); c.setLineDash([]); for (const [x, y] of [[560, 200], [600, 224], [640, 206]] as const) { line(c, '#ff9a8a', 4, x - 9, y - 9, x + 9, y + 9); line(c, '#ff9a8a', 4, x + 9, y - 9, x - 9, y + 9); } for (let i = 0; i < 3; i++) box(c, '#8ac8ff', 540 + i * 32, 252, 20, 13, 2); c.fillStyle = '#fff2b0'; c.font = '700 34px sans-serif'; c.fillText('1 + 1 = 3 ?', 500, 178 - 60);
  c.save(); c.beginPath(); c.rect(0, 0, 1000, 290); c.clip(); bust(396, 118, 2); c.restore(); line(c, '#8a5a34', 6, 466, 268, 548, 206 + 5 * Math.sin(t * 3)); box(c, '#6a4024', 316, 286, 170, 86, 5); box(c, '#8a5a34', 292, 280, 212, 13, 3); oval(c, '#c8301f', 470, 270, 11); line(c, '#4a7a3a', 3, 470, 261, 475, 253);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 90 + i * 164 + r * 60, y = 404 + r * 46; soldier(c, x, y + 26, 1.05 + r * 0.12, i + r, 0, { bare: true, back: true, arms: (i + r) % 4 === 1 ? 'up' : 'low' }); box(c, '#a8763e', x - 52, y - 24, 104, 12, 3); box(c, '#fff', x + 18, y - 31, 24, 7, 1); }
  const u = (t % 4) / 2.6; if (u < 1) { c.save(); c.translate(860 - 460 * u, 330 - 190 * Math.sin(u * 2.4)); c.rotate(-0.5 + u * 0.5); shape(c, '#fff', [-26, 0, 24, -13, 20, 10]); shape(c, '#d8dce6', [-26, 0, 22, -2, 15, 17]); c.restore(); }
}
export function drawHomeward(c: Ctx, s: HomewardShot, t: number, flag: FlagFn, bust: (x: number, y: number, k: number) => void): void {
  const one = (id: HomewardShot['id']): void => { if (id === 'parade') parade(c, s, t, flag); else if (id === 'memorial') memorial(c, t); else if (id === 'home') home(c, s, t, flag); else lessons(c, t, bust); };
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.cards) {
    box(c, '#6c5848', -60, -60, 1120, 720, 0); for (let i = 0; i < 150; i++) oval(c, i % 2 ? '#746050' : '#645040', ((i * 197) % 1100) - 40, ((i * 113) % 640) - 40, 5 + (i % 3) * 2, 4);
    pinned(c, t, s.cards.length, (i) => { c.scale(0.28, 0.28); c.translate(4, -36); one(s.cards![i]); }, (w) => { oval(c, '#ffd45e', w / 2, 4, 8, 8); oval(c, '#fff0b0', w / 2 - 2, 2, 2.6, 2.6); });
  } else one(s.id);
  c.restore();
}
