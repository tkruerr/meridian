// Ein neuer Regierungskurs: Der Marktplatz stellt sich um (1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text).

import type { CourseId } from '../sim/types';
import type { Land } from './filmset';
import { figure, type Look } from './folk';
import { drawNewCourse } from './newcourse';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export interface SquareShot { id: CourseId; own: Land; /** 1: zweite Szene, nicht auf dem Marktplatz (newcourse.ts) */ alt?: number }
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const COAT = ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e', '#a86a4a'], SKIN = ['#e4b48c', '#a8704c', '#d8a078'], HAIR = ['#4a3028', '#2c2430', '#c8a060', '#d8d4cc'];
const man = (c: Ctx, x: number, y: number, k: number, i: number, o: Partial<Look> = {}): void => figure(c, x, y, k, { coat: COAT[i % 6], skin: SKIN[i % 3], hair: HAIR[(i * 3) % 4], i, mood: 'glad', ...o });
function place(c: Ctx, own: Land, t: number, flag: (l: Land, x: number, y: number, w: number, h: number) => void): void {
  box(c, '#6a5c8c', -60, -60, 1120, 700, 0); glow(c, 'rgba(255,180,120,.75)', 500, 330, 420);
  for (let i = 0; i < 11; i++) { const x = -40 + i * 98, h = 96 + ((i * 53) % 60), f = ['#a87a60', '#8a6a70', '#b08a68', '#7a6478'][i % 4], y = 372 - h; box(c, f, x, y, 96, h + 10, 0); if (i % 3 === 1) for (let q = 0; q < 4; q++) box(c, f, x + q * 24, y - 12, 16, 14, 0); else poly(c, '#6e4238', x - 5, y + 2, x + 48, y - 42, x + 101, y + 2); for (let q = 0; q < 6; q++) box(c, (i + q) % 3 ? '#ffd890' : '#4a4058', x + 14 + (q % 3) * 26, y + 18 + (q > 2 ? 40 : 0), 15, 22, 2); }
  box(c, '#8a7468', -60, 370, 1120, 300, 0); for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) oval(c, 'rgba(60,40,50,.14)', -40 + i * 72 + (r % 2) * 36, 388 + r * 22, 24, 6);
  line(c, '#3a2c34', 6, 304, 392, 304, 166); oval(c, '#e6b93f', 304, 163, 6); flag(own, 308, 172 + Math.sin(t) * 1.5, 84, 54);
}
const SCENES: Record<CourseId, (c: Ctx, t: number) => void> = {
  balance: (c, t) => { // Wippe
    const a = 0.09 * Math.sin(t * 1.1), at = (d: number): [number, number] => [500 + d * Math.cos(a), 350 + d * Math.sin(a)]; oval(c, 'rgba(0,0,0,.3)', 500, 414, 80, 9); poly(c, '#5a3c34', 462, 414, 500, 348, 538, 414);
    man(c, at(-126)[0], at(-126)[1] - 4, 1.5, 0, { hat: '#5c6650', coat: '#5c6650', up: 0.5 + a }); man(c, at(126)[0], at(126)[1] - 4, 1.5, 3, { hat: '#fffaf0', coat: '#f0ead8', up: 0.5 - a }); const [x, y] = at(-180), [u, v] = at(180); line(c, '#3a2620', 17, x, y, u, v); line(c, '#c8854c', 11, x, y, u, v);
    man(c, 394 - 40, 424, 1.15, 2, { up: 0.8 }); man(c, 650, 424, 1.1, 4, { up: 0.75 });
  },
  military: (c, t) => { for (let i = 0; i < 6; i++) { const off = i === 4, s = Math.sin(t * 5 + (off ? 1.7 : 0)), y = 412 - Math.max(0, s) * 7; man(c, 336 + i * 66, y, 1.45, i, { salute: !off, up: off ? 0.9 : 0, hat: off ? undefined : '#5c6650', coat: '#66705a', mood: off ? 'oh' : 'glad' }); if (off) { oval(c, '#8a8a90', 600, y - 127, 23, 6); box(c, '#a8a8b0', 582, y - 153, 36, 27, 4); } } }, // einer trägt den Kochtopf und ist aus dem Takt
  trade: (c, t) => { [[386, '#c4523c'], [520, '#3f7a86'], [654, '#c8963c']].forEach(([x, f], q) => { const X = x as number; for (const d of [-54, 54]) line(c, '#5a3c2e', 6, X + d, 250, X + d, 412); man(c, X, 400, 1.35, q + 1, { up: 0.5 + 0.3 * Math.sin(t * 2.4 + q * 2) }); for (let i = 0; i < 6; i++) { poly(c, i % 2 ? '#f0e4c8' : f as string, X - 66 + i * 22, 222, X - 44 + i * 22, 222, X - 44 + i * 22, 250, X - 55 + i * 22, 262, X - 66 + i * 22, 250); } box(c, '#6a4632', X - 60, 366, 120, 48, 3); box(c, '#a8683c', X - 64, 360, 128, 10, 3); for (let i = 0; i < 5; i++) if (q === 0) oval(c, i % 2 ? '#e0a040' : '#d8503e', X - 42 + i * 21, 350, 11); else if (q === 1) { box(c, ['#e8dcc0', '#c4523c', '#7aa0a8'][i % 3], X - 50 + i * 21, 334, 16, 27, 5); } else { oval(c, '#8a5428', X - 42 + i * 21, 352, 13, 9); oval(c, '#d09a58', X - 42 + i * 21, 350, 11, 7); } }); }, // drei Stände
  science: (c, t) => { // Fernrohr und Tafel
    box(c, '#5a3c2e', 556, 236, 140, 104, 4); box(c, '#2f5048', 563, 243, 126, 90, 2); for (const x of [576, 676]) line(c, '#5a3c2e', 7, x, 338, x - (x < 600 ? 10 : -10), 414); c.strokeStyle = '#e8f0e0'; c.lineWidth = 2.6; c.beginPath(); c.arc(600, 276, 18, 0, 7); c.stroke(); c.beginPath(); c.ellipse(600, 276, 29, 8, -0.4, 0, 7); c.stroke(); line(c, '#e8f0e0', 2.6, 638, 262, 676, 262); line(c, '#e8f0e0', 2.6, 638, 278, 668, 278); line(c, '#e8f0e0', 2.6, 580, 318, 610, 306, 640, 316, 672, 298);
    for (const d of [-34, 0, 34]) line(c, '#3a2c34', 7, 430, 330, 430 + d, 414); c.save(); c.translate(430, 326); c.rotate(-0.62 + 0.05 * Math.sin(t * 0.8)); box(c, '#3a2620', -76, -19, 170, 38, 6); box(c, '#c89a48', -72, -15, 162, 30, 5); box(c, '#e6c070', -72, -15, 162, 9, 4); box(c, '#3a2620', 84, -25, 20, 50, 4); box(c, '#8ac0d8', 100, -20, 6, 40, 2); box(c, '#3a2620', -92, -9, 20, 18, 3); c.restore();
    man(c, 344, 412, 1.45, 3, { coat: '#f0ead8', up: 0.45, mood: 'oh' }); man(c, 520, 416, 1.45, 1, { coat: '#f0ead8', up: 0.75 + 0.1 * Math.sin(t * 3) }); man(c, 704, 420, 1.05, 2, { up: 0.9 });
  },
  welfare: (c, t) => { // lange Tafel mit Suppe
    for (let i = 0; i < 6; i++) man(c, 340 + i * 64, 392 - (i % 2) * 4, i === 3 ? 1.05 : 1.4, i, { up: 0.3 + 0.35 * Math.max(0, Math.sin(t * 2 + i * 1.7)) }); oval(c, 'rgba(0,0,0,.3)', 500, 422, 220, 10); box(c, '#5a3c2e', 300, 352, 400, 14, 4); poly(c, '#f0e8d8', 296, 344, 704, 344, 712, 384, 676, 374, 640, 386, 604, 374, 568, 386, 532, 374, 496, 386, 460, 374, 424, 386, 388, 374, 352, 386, 316, 374, 288, 384); for (const x of [320, 690]) box(c, '#5a3c2e', x - 6, 378, 12, 42, 2);
    for (let i = 0; i < 6; i++) if (i !== 3) { oval(c, '#c4523c', 340 + i * 64, 344, 18, 7); oval(c, '#f0c060', 340 + i * 64, 341, 14, 4); } box(c, '#4c5462', 506, 304, 52, 42, 7); oval(c, '#e0a050', 532, 306, 26, 7); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.globalAlpha = 0.5 * (1 - u); oval(c, '#fff4e0', 520 + i * 12 + 5 * Math.sin(u * 6), 296 - 46 * u, 8 + 7 * u); } c.globalAlpha = 1;
  },
  expansion: (c, t) => { // Riesenglobus, auf den Fähnchen gesteckt werden
    line(c, '#3a2620', 9, 500, 396, 500, 370); oval(c, '#5a3c2e', 500, 412, 74, 13); oval(c, '#26304a', 500, 292, 88); oval(c, '#3f7a9a', 500, 292, 83); c.save(); c.beginPath(); c.arc(500, 292, 83, 0, 7); c.clip(); const w = (t * 14) % 300; for (const d of [-300, 0, 300]) { for (const [x, y, a, b] of [[-60, -30, 40, 26], [-30, 24, 20, 32], [50, -20, 46, 24], [70, 34, 18, 12], [130, 6, 34, 30]]) oval(c, '#8aa858', 500 + x + w + d, 292 + y, a, b, 0.3); } oval(c, 'rgba(255,240,210,.16)', 468, 256, 46, 38); c.restore(); c.strokeStyle = '#c89a48'; c.lineWidth = 6; c.beginPath(); c.arc(500, 292, 92, -1.9, 1.3); c.stroke();
    for (const [x, y] of [[462, 244], [520, 266], [492, 316]]) { line(c, '#3a2620', 3, x, y, x, y - 34); poly(c, '#d8503e', x, y - 34, x + 24, y - 26 + Math.sin(t * 5 + x), x, y - 17); }
    line(c, '#8a5e3e', 6, 624, 416, 604, 230); line(c, '#8a5e3e', 6, 660, 416, 632, 230); for (let i = 0; i < 6; i++) line(c, '#8a5e3e', 5, 621 - i * 3.2, 392 - i * 30, 656 - i * 4.4, 392 - i * 30); man(c, 614, 330, 1.35, 0, { up: 0.55 + 0.1 * Math.sin(t * 2) }); man(c, 370, 416, 1.4, 5, { up: 0.8, mood: 'oh' });
  },
  isolation: (c, t) => { // Tor zu, die Wache strickt
    box(c, '#6e6064', 302, 262, 372, 152, 3); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) box(c, (r + i) % 2 ? '#9a8a88' : '#a89894', 306 + i * 44 - (r % 2) * 22, 268 + r * 29, 42, 27, 3); for (let i = 0; i < 7; i++) box(c, '#8a7a7a', 296 + i * 62, 244, 36, 27, 3); box(c, '#3a2620', 442, 262, 116, 152, 6); box(c, '#7a5236', 448, 268, 104, 146, 3); for (const x of [474, 500, 526]) line(c, '#5a3c2a', 3, x, 268, x, 414); for (const y of [296, 372]) box(c, '#3a2c34', 446, y, 108, 9, 1); box(c, '#e6b93f', 484, 324, 32, 28, 4); c.strokeStyle = '#e6b93f'; c.lineWidth = 6; c.beginPath(); c.arc(500, 324, 11, Math.PI, 0); c.stroke(); oval(c, '#3a2620', 500, 336, 4);
    man(c, 390, 418, 1.5, 0, { coat: '#5c6650', hat: '#4a5240', up: 0.22 + 0.05 * Math.sin(t * 7) }); const s = Math.sin(t * 7) * 3; poly(c, '#d8503e', 372, 344, 408, 344, 414, 408, 366, 408); for (let i = 0; i < 3; i++) box(c, '#f0e4c8', 368, 354 + i * 18, 44, 6, 0); line(c, '#e8dcc0', 4, 370, 340 + s, 398, 330); line(c, '#e8dcc0', 4, 410, 340 - s, 382, 330); oval(c, '#d8503e', 442, 418, 12); line(c, '#d8503e', 2.4, 412, 406, 430, 414);
    man(c, 640, 420, 1.35, 4, { up: 0.6, mood: 'oh' }); box(c, '#8a5e3e', 664, 390, 42, 30, 4); line(c, '#3a2620', 4, 676, 390, 676, 382, 694, 382, 694, 390); // der Reisende steht davor
  },
};
export function drawSquare(c: Ctx, s: SquareShot, t: number, flag: (l: Land, x: number, y: number, w: number, h: number) => void): void { if (s.alt) { drawNewCourse(c, s.id, s.own, t, flag); return; } c.save(); c.lineCap = c.lineJoin = 'round'; place(c, s.own, t, flag); SCENES[s.id](c, t); c.restore(); }
