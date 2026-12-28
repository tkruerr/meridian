// Was die Exilregierung auslöst, als kurze Szene (1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text):
// Küche mit Radio, Backstube bei Nacht, Kohlkarren am Schlagbaum, verdrehte Wegweiser.

import type { ExileAct } from '../sim/types';
import { figure, type Look } from './folk';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export interface ExactShot { act: ExileAct }
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const SKIN = ['#e4b48c', '#a8704c', '#d8a078'], HAIR = ['#4a3028', '#2c2430', '#c8a060', '#d8d4cc'];
const man = (c: Ctx, x: number, y: number, k: number, coat: string, i: number, o: Partial<Look> = {}): void => figure(c, x, y, k, { coat, skin: SKIN[i % 3], hair: HAIR[i % 4], i, ...o });
const guard = (c: Ctx, x: number, y: number, k: number, i: number, o: Partial<Look> = {}): void => man(c, x, y, k, '#5c6650', i, { hat: '#4a5240', ...o });
const note = (c: Ctx, x: number, y: number, k: number): void => { oval(c, '#ffe09a', x, y, 6 * k, 4.6 * k, -0.4); line(c, '#ffe09a', 2.6 * k, x + 5 * k, y - 1, x + 5 * k, y - 20 * k); line(c, '#ffe09a', 3.4 * k, x + 5 * k, y - 19 * k, x + 13 * k, y - 14 * k); };
function night(c: Ctx, t: number): void {
  box(c, '#2a3158', -60, -60, 1120, 700, 0); for (let i = 0; i < 34; i++) oval(c, `rgba(255,244,214,${0.4 + 0.3 * Math.sin(t * 1.4 + i * 2)})`, (i * 173) % 1000, (i * 47) % 230, 1.6); oval(c, '#ffe8b8', 640, 190, 30); oval(c, '#2a3158', 627, 182, 27);
  poly(c, '#33405a', -60, 640, -60, 300, 140, 240, 330, 290, 520, 236, 740, 296, 900, 250, 1060, 290, 1060, 640); poly(c, '#3c5250', -60, 640, -60, 372, 300, 350, 620, 366, 1060, 346, 1060, 640);
}
const SCENES: Record<ExileAct, (c: Ctx, t: number) => void> = {
  appeal: (c, t) => {
    box(c, '#7a5a48', -60, -60, 1120, 700, 0); for (let i = 0; i < 12; i++) box(c, 'rgba(255,220,170,.06)', -40 + i * 92, -60, 44, 470, 0); box(c, '#4e362c', -60, 404, 1120, 240, 0); glow(c, 'rgba(255,205,120,.6)', 500, 236, 300);
    box(c, '#4a3226', 712, 176, 128, 128, 5); box(c, '#26305a', 720, 184, 112, 112, 2); line(c, '#4a3226', 5, 776, 184, 776, 296); line(c, '#4a3226', 5, 720, 240, 832, 240); oval(c, '#ffe8b8', 802, 212, 10); box(c, '#5a3c2e', 168, 214, 130, 10, 2); for (const [x, f] of [[186, '#c4523c'], [222, '#4e7a86'], [258, '#dba63c']] as const) { box(c, f, x - 12, 182, 24, 32, 5); box(c, '#e8dcc0', x - 9, 178, 18, 6, 2); }
    line(c, '#33241e', 3, 500, -60, 500, 176); poly(c, '#c4523c', 462, 200, 538, 200, 518, 170, 482, 170); oval(c, '#fff0c0', 500, 202, 15, 8);
    const lift = 0.75 + 0.15 * Math.sin(t * 3), hy = 333 - 112 * lift; line(c, '#2c2a30', 7, 398, hy + 6, 410, hy - 32); oval(c, '#2c2a30', 415, hy - 54, 21, 25, 0.3); oval(c, '#45434c', 415, hy - 54, 16, 20, 0.3); man(c, 372, 396, 1.75, '#7a5a86', 3, { up: lift, mood: 'glad' }); // Oma mit Pfanne
    man(c, 634, 396, 1.8, '#4e6a86', 0, { up: 0.3, mood: 'oh' }); man(c, 696, 402, 1.15, '#c49a4a', 2, { up: 0.6 + 0.3 * Math.sin(t * 5), mood: 'glad' });
    oval(c, 'rgba(0,0,0,.3)', 500, 424, 190, 12); box(c, '#5a3c2e', 346, 352, 14, 76, 2); box(c, '#5a3c2e', 640, 352, 14, 76, 2); box(c, '#a8683c', 322, 334, 356, 20, 6); poly(c, '#e8dcc0', 372, 334, 628, 334, 604, 372, 566, 350, 528, 372, 490, 350, 452, 372, 414, 350, 390, 366);
    box(c, '#3a221c', 440, 254, 120, 82, 12); box(c, '#c07c48', 444, 258, 112, 74, 10); oval(c, '#3a2620', 474, 296, 22); for (let i = -1; i < 2; i++) line(c, '#d8b078', 3, 458, 296 + i * 9, 490, 296 + i * 9); box(c, '#ffe6a8', 504, 268, 44, 16, 3); line(c, '#d8382c', 2.6, 526 + 14 * Math.sin(t), 269, 526 + 14 * Math.sin(t), 283); for (const x of [514, 538]) oval(c, '#e0b070', x, 306, 8);
    for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4) % 1; c.globalAlpha = Math.sin(u * Math.PI); note(c, 470 + i * 24 + 12 * Math.sin(u * 7 + i), 250 - 74 * u, 1); } c.globalAlpha = 1;
  },
  cells: (c, t) => {
    box(c, '#4a3a40', -60, -60, 1120, 700, 0); for (let r = 0; r < 9; r++) for (let i = 0; i < 12; i++) box(c, 'rgba(255,210,170,.05)', -50 + i * 96 + (r % 2) * 48, -40 + r * 50, 90, 44, 3); box(c, '#34272c', -60, 408, 1120, 240, 0);
    c.fillStyle = '#6a4a40'; c.beginPath(); c.arc(748, 316, 92, Math.PI, 0); c.lineTo(840, 408); c.lineTo(656, 408); c.fill(); c.fillStyle = '#1e1416'; c.beginPath(); c.arc(748, 330, 54, Math.PI, 0); c.lineTo(802, 366); c.lineTo(694, 366); c.fill(); glow(c, `rgba(255,140,60,${0.7 + 0.12 * Math.sin(t * 8)})`, 748, 352, 110); for (const [x, h] of [[722, 26], [746, 38], [772, 28]]) poly(c, '#ff9a3c', x - 12, 366, x + 3 * Math.sin(t * 9 + x), 366 - h, x + 12, 366);
    for (const [y, n] of [[206, 4], [262, 3]]) { box(c, '#6a4632', 176, y, 150, 9, 2); for (let i = 0; i < n; i++) { oval(c, '#8a5428', 200 + i * 34, y - 9, 17, 10); oval(c, '#c88c4c', 200 + i * 34, y - 11, 15, 8); } }
    glow(c, `rgba(255,205,120,${0.6 + 0.06 * Math.sin(t * 7)})`, 500, 300, 230); man(c, 408, 404, 1.7, '#f0ead8', 0, { up: 0.35, hat: '#fffaf0' }); man(c, 500, 392, 1.65, '#7a5a86', 1, { up: 0.12, mood: 'oh' }); man(c, 596, 404, 1.7, '#4e7a86', 2, { up: 0.3 + 0.05 * Math.sin(t * 2) });
    oval(c, 'rgba(0,0,0,.35)', 500, 432, 190, 12); box(c, '#5a3c2e', 344, 352, 312, 74, 4); box(c, '#a8683c', 330, 338, 340, 18, 5); box(c, 'rgba(255,240,210,.5)', 352, 336, 90, 4, 2);
    oval(c, '#8a5428', 430, 328, 34, 15); oval(c, '#d09a58', 430, 324, 31, 13); poly(c, '#fff4d8', 442, 322, 476, 304, 488, 320, 456, 334); for (const d of [0, 6]) line(c, '#5a4a6a', 1.8, 456, 323 + d - 2, 476, 312 + d); // Brot mit Zettel
    box(c, '#e8dcc0', 520, 306, 11, 32, 2); poly(c, '#ffc85a', 519, 304, 525.5 + 2 * Math.sin(t * 8), 284, 532, 304); oval(c, '#6a5a52', 525, 338, 15, 4); poly(c, '#f0e4c8', 560, 318, 632, 322, 640, 340, 552, 340); line(c, '#c4523c', 2.4, 568, 334, 588, 326, 608, 332, 624, 326);
    const m = 660 + 14 * Math.sin(t * 0.9); oval(c, '#a89aa0', m, 424, 13, 7); oval(c, '#a89aa0', m - 13, 420, 6); oval(c, '#d8b8b8', m - 11, 413, 4); line(c, '#a89aa0', 2.4, m + 12, 424, m + 28, 418 + 3 * Math.sin(t * 4)); oval(c, '#1a1620', m - 16, 419, 1.3); // Maus
  },
  arms: (c, t) => {
    night(c, t); poly(c, '#6a5e5a', -60, 440, -60, 398, 1060, 390, 1060, 440); poly(c, '#4c4246', -60, 640, -60, 436, 1060, 436, 1060, 640);
    box(c, '#8a6a4a', 716, 296, 104, 100, 3); poly(c, '#5a3a3a', 704, 298, 768, 258, 832, 298); box(c, '#ffd87a', 736, 322, 30, 30, 2); box(c, '#3a2a2a', 782, 326, 26, 70, 2); const up = 0.5 + 0.5 * Math.sin(t * 0.8); c.save(); c.translate(690, 366); c.rotate(0.15 + 0.75 * up); for (let i = 0; i < 7; i++) box(c, i % 2 ? '#e8dcc0' : '#c4523c', -30 * i - 30, -5, 30, 10, 0); c.restore(); box(c, '#3a3440', 682, 352, 17, 46, 3); // Schlagbaum
    guard(c, 640, 402, 1.6, 1, { up: 0.5, mood: 'oh' }); glow(c, 'rgba(255,205,120,.6)', 606, 288, 90); box(c, '#3a2a2a', 598, 276, 16, 24, 3); box(c, '#ffd87a', 601, 280, 10, 16, 2);
    const w = Math.sin(t * 6) * 1.6; man(c, 330, 408, 1.7, '#8a5e3e', 0, { up: 0.16, mood: 'glad', hat: '#c8a45a' }); line(c, '#5a3c2e', 9, 352, 338, 412, 350); c.save(); c.translate(0, w); box(c, '#5a3c2e', 396, 340, 178, 38, 4); box(c, '#8a5e3e', 396, 336, 178, 10, 3);
    box(c, '#6a5238', 470, 306, 70, 30, 2); box(c, '#8a7048', 473, 309, 64, 24, 2); for (const d of [-1, 1]) line(c, '#5a4630', 3, 505 - 28 * d, 310, 505 + 28 * d, 332); // die Kiste lugt hervor
    for (const [x, y, r] of [[418, 322, 20], [454, 318, 22], [554, 322, 20], [436, 296, 20], [472, 292, 19], [540, 298, 18], [508, 290, 20], [488, 268, 18]]) { oval(c, '#3f6a42', x, y, r, r * 0.92); oval(c, '#6a9a58', x - 2, y - 2, r * 0.82, r * 0.74); line(c, '#a8c888', 2.2, x - 2, y + r * 0.6, x - 2, y - r * 0.5); for (const d of [-1, 1]) line(c, '#a8c888', 1.6, x - 2, y, x - 2 + d * r * 0.55, y - r * 0.4); }
    c.restore(); for (const x of [436, 540]) { oval(c, '#2a1e1e', x, 390, 27); oval(c, '#8a5e3e', x, 390, 21); oval(c, '#4c4246', x, 390, 15); for (let i = 0; i < 3; i++) { const a = t * 0.2 + (i * Math.PI) / 3; line(c, '#8a5e3e', 4, x - 18 * Math.cos(a), 390 - 18 * Math.sin(a), x + 18 * Math.cos(a), 390 + 18 * Math.sin(a)); } }
    const q = (t * 0.25) % 1, kx = 580 + 40 * q; c.save(); c.translate(kx, 414); c.rotate(q * 5); oval(c, '#3f6a42', 0, 0, 15, 14); oval(c, '#6a9a58', -1, -1, 12, 11); line(c, '#a8c888', 2, 0, 9, 0, -8); c.restore(); // ein Kohlkopf rollt davon
  },
  sabotage: (c, t) => {
    night(c, t); poly(c, '#6a5e5a', -60, 470, 420, 392, 560, 392, 1060, 470); poly(c, '#6a5e5a', 452, 396, 420, 300, 452, 292, 540, 396); poly(c, '#4c4246', -60, 640, -60, 478, 420, 420, 560, 420, 1060, 478, 1060, 640);
    box(c, '#5a3c2e', 493, 186, 13, 220, 2); [['#dba63c', 1, 196, 0.06], ['#e8dcc0', -1, 226, -0.09], ['#c4523c', 1, 258, 0.12], ['#7aa0a8', -1, 288, 0.05]].forEach(([f, d, y, r], i) => { c.save(); c.translate(500, (y as number) + 10); c.rotate((r as number) + 0.03 * Math.sin(t * 2 + i)); c.scale(d as number, 1); poly(c, '#33241e', -16, -14, 84, -14, 106, 0, 84, 14, -16, 14); poly(c, f as string, -13, -11, 82, -11, 101, 0, 82, 11, -13, 11); for (const w of [0, 24, 48]) line(c, '#5a4a4a', 4, w, 0, w + 15, 0); c.restore(); });
    for (const d of [-1, 1]) { c.save(); c.translate(500 + d * 250, 398); c.scale(d, 1); const b = Math.sin(t * 13) * 1.1; oval(c, 'rgba(0,0,0,.35)', 0, 34, 88, 9); c.translate(0, b); box(c, '#4a5240', -82, -20, 158, 34, 8); box(c, '#66705a', -78, -30, 148, 18, 5); box(c, '#5a644c', -36, -58, 72, 32, 9); line(c, '#4a5240', 11, -36, -44, -92, -40 + 5 * Math.sin(t)); c.translate(0, -b); box(c, '#241f22', -84, 6, 160, 27, 13); for (let i = 0; i < 5; i++) { oval(c, '#6a6a60', -64 + i * 31, 20, 10); oval(c, '#2a2628', -64 + i * 31, 20, 4); } c.restore(); }
    guard(c, 420, 430, 1.6, 0, { up: 0.55, mood: 'oh' }); poly(c, '#f0e4c8', 392, 322, 420, 330, 448, 322, 448, 362, 420, 370, 392, 362); line(c, '#c4523c', 2.4, 400, 336, 412, 350, 430, 344, 441, 354); line(c, 'rgba(90,70,60,.5)', 1.6, 420, 330, 420, 370); guard(c, 584, 430, 1.6, 2, { up: 0.95 - 0.5 * (0.5 + 0.5 * Math.sin(t * 2)), mood: 'oh' });
    for (const [x, u] of [[376, 0], [634, 1.5]]) { c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + u); c.fillStyle = '#ffe09a'; c.font = '700 34px serif'; c.textAlign = 'center'; c.fillText('?', x, 312 + 4 * Math.sin(t * 3 + u)); } c.globalAlpha = 1;
    poly(c, '#28463e', 690, 440, 704, 392, 722, 420, 742, 384, 760, 418, 780, 394, 796, 440); for (const x of [728, 758]) { const b = t % 4 < 0.15 ? 0.3 : 4; oval(c, '#fff4d8', x - 6, 424, 5, b); oval(c, '#fff4d8', x + 6, 424, 5, b); oval(c, '#1a1620', x - 5, 424, 2, b / 2); oval(c, '#1a1620', x + 7, 424, 2, b / 2); } // zwei Augenpaare im Busch
  },
};
export function drawExact(c: Ctx, s: ExactShot, t: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; SCENES[s.act](c, t); c.restore(); }
