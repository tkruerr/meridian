// Vorhang auf nach dem Sieg: Drei Seiten zeigen, was aus den Beratern und Bekannten wurde (1 bis 3), auf der vierten verbeugen sich alle. Seite 5 gehört zur Niederlage: Feierabend im Büro.
// 1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text.

import type { CastId } from './cast';
import { type Flag, poly } from './dusk';
import type { Land } from './filmset';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** Zeichnet eine Figur als Brustbild: Mitte x, Unterkante y, Größe k */
type Bust = (id: CastId, x: number, y: number, k: number) => void;
export interface BowsShot { page: 1 | 2 | 3 | 4 | 5; own: Land }
const cup = (c: Ctx, x: number, y: number, t: number): void => { box(c, '#fffaf0', x - 13, y - 22, 26, 22, 5); c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.beginPath(); c.arc(x + 14, y - 12, 7, -1.5, 1.5); c.stroke(); oval(c, '#7a4a2e', x, y - 21, 11, 3.4); for (let i = 0; i < 2; i++) { const u = (t * 0.4 + i / 2) % 1; c.globalAlpha = 0.6 * (1 - u); oval(c, '#fff6ea', x + 6 * Math.sin(t * 2 + i * 3), y - 28 - 34 * u, 5 + 5 * u); } c.globalAlpha = 1; };
const rose = (c: Ctx, x: number, y: number, h: number, f: string): void => { line(c, '#4e7a44', 3.4, x, y, x, y - h); oval(c, '#5e8e50', x + 6, y - h * 0.45, 7, 3.6, -0.5); oval(c, f, x, y - h, 9.5, 9); oval(c, 'rgba(255,255,255,.35)', x - 2, y - h - 2, 4, 3.4); };
/** Bühne mit Dielen, Vorhang und Rampenlichtern */
function stage(c: Ctx, t: number, spots: readonly number[]): void {
  box(c, '#33203a', -60, -60, 1120, 520, 0); for (const x of spots) { const s = 14 * Math.sin(t * 0.7 + x); poly(c, 'rgba(255,232,180,.13)', x - 12 + s, -60, x + 12 + s, -60, x + 88, 404, x - 88, 404); glow(c, 'rgba(255,214,150,.4)', x, 330, 130); }
  box(c, '#8a5a3a', -60, 398, 1120, 260, 0); for (let i = 0; i < 7; i++) line(c, 'rgba(50,24,20,.3)', 3, -60, 414 + i * 26, 1060, 414 + i * 26);
  for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 500 + d * (222 + i * 38) + 3 * Math.sin(t * 1.1 + i), f = i % 2 ? '#a3283a' : '#c23a48'; box(c, f, x - 20, -60, 41, 474, 0); } for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? '#a3283a' : '#c23a48'; c.beginPath(); c.ellipse(-20 + i * 62, -8, 34, 40, 0, 0, 7); c.fill(); } box(c, '#e6b93f', -60, -24, 1120, 6, 0);
}
const lights = (c: Ctx): void => { for (let i = 0; i < 9; i++) { const x = 300 + i * 50; glow(c, 'rgba(255,220,140,.5)', x, 424, 30); c.fillStyle = '#2a1c24'; c.beginPath(); c.arc(x, 432, 11, Math.PI, 0); c.fill(); oval(c, '#ffe6a0', x, 425, 6, 4); } };
const bob = (t: number, i: number): number => 2.4 * Math.sin(t * 2.2 + i * 1.7);
const PAGES: Record<1 | 2 | 3 | 4 | 5, (c: Ctx, t: number, s: BowsShot, flag: Flag, bust: Bust) => void> = {
  1: (c, t, _s, _flag, bust) => {
    stage(c, t, [366, 500, 634]); bust('otto', 366, 362 + bob(t, 0), 1.5); bust('mara', 500, 362 + bob(t, 1), 1.5); bust('emil', 634, 362 + bob(t, 2), 1.5);
    for (let i = 0; i < 6; i++) rose(c, 314 + i * 21, 366, 34 + 3 * Math.sin(t * 1.6 + i), ['#e0405a', '#f4a0b0', '#f6d060'][i % 3]); box(c, '#8a4e34', 302, 360, 128, 48, 5); box(c, '#a8623f', 298, 354, 136, 13, 4);
    box(c, '#5a4a6a', 442, 358, 116, 50, 4); box(c, '#7a6a8a', 438, 352, 124, 11, 3); for (const [x, a, f] of [[472, -0.16, '#8ad0e8'], [506, 0.07, '#f4c070'], [536, 0.24, '#a0d890']] as const) { c.save(); c.translate(x, 346); c.rotate(a + 0.03 * Math.sin(t * 2 + x)); box(c, '#fffaf0', -23, -17, 46, 32, 2); box(c, f, -20, -14, 24, 26, 1); oval(c, '#fff3c4', -8, -5, 5); line(c, '#b0a8a0', 2, 8, -3, 19, -3); line(c, '#b0a8a0', 2, 8, 4, 19, 4); c.restore(); }
    for (let i = 0; i < 7; i++) box(c, i % 2 ? '#fffaf0' : '#e6dfd0', 574 + 4 * Math.sin(i * 2.1), 398 - i * 9, 122, 9, 1); box(c, '#c4523c', 580, 334, 112, 8, 2); const p = 5 * Math.sin(t * 7); line(c, '#3a4a8a', 5, 650 + p, 330, 668 + p, 296); line(c, '#e6b93f', 5, 650 + p, 330, 653 + p, 324);
  },
  2: (c, t, _s, _flag, bust) => {
    stage(c, t, [366, 500, 634]); box(c, '#7a2a3a', 298, 196, 136, 196, 24); box(c, '#a83c4c', 308, 206, 116, 180, 18); for (const y of [232, 268, 304]) for (const x of [330, 366, 402]) oval(c, '#e6b93f', x, y, 3.6); for (const d of [-1, 1]) oval(c, '#e6b93f', 366 + d * 62, 196, 10); bust('fini', 366, 372 + bob(t, 0), 1.4); for (const d of [-1, 1]) box(c, '#8a3040', 366 + d * 66 - 12, 330, 24, 72, 8); box(c, '#8a3040', 308, 366, 116, 40, 6);
    bust('rita', 500, 352 + bob(t, 1), 1.5); box(c, '#6a4a30', 430, 372, 140, 12, 3); for (const x of [440, 552]) box(c, '#54381f', x, 384, 9, 26, 1); box(c, '#2e6a68', 464, 340, 72, 32, 6); box(c, '#fffaf0', 476, 304 - ((t * 5) % 12), 48, 40, 1); for (let i = 0; i < 3; i++) line(c, '#b0a8a0', 2.4, 484, 313 + i * 8 - ((t * 5) % 12), 512 - i * 5, 313 + i * 8 - ((t * 5) % 12)); box(c, '#3a4048', 458, 336, 84, 9, 4); for (let i = 0; i < 12; i++) oval(c, '#fffaf0', 474 + (i % 6) * 10.4, 353 + Math.floor(i / 6) * 10 + (Math.floor(t * 9) % 12 === i ? 2 : 0), 3.4);
    bust('trude', 634, 350 + bob(t, 2), 1.5); const h = 3 * Math.abs(Math.sin(t * 2)); c.strokeStyle = '#5a3420'; c.lineWidth = 7; c.beginPath(); c.arc(634, 344 - h, 18, Math.PI, 0); c.stroke(); box(c, '#b0683a', 572, 342 - h, 124, 66, 9); for (const x of [592, 668]) box(c, '#7a4424', x, 342 - h, 9, 66, 0); for (const [x, y, f] of [[622, 360, '#e0405a'], [648, 374, '#4a9ac0'], [620, 388, '#f0c860']] as const) oval(c, f, x, y - h, 10, 8);
  },
  3: (c, t, _s, _flag, bust) => {
    stage(c, t, [366, 470, 634]); bust('waldi', 366, 372 + bob(t, 0), 1.4); bust('mimi', 482, 366 + bob(t, 1), 1.5); box(c, '#fffaf0', 306, 364, 236, 12, 3); poly(c, '#d0586a', 312, 374, 536, 374, 528, 412, 320, 412); for (let i = 0; i < 7; i++) oval(c, '#fffaf0', 334 + i * 30, 392, 5); cup(c, 398, 365, t); cup(c, 446, 365, t + 1); oval(c, '#e8dcc4', 422, 363, 17, 4); for (const [x, y] of [[414, 357], [428, 357], [421, 349]] as const) box(c, '#4a2c20', x - 7, y - 5, 14, 10, 3);
    box(c, '#4a7a58', 566, 204, 136, 190, 26); box(c, '#5e9470', 578, 216, 112, 170, 20); bust('tilda', 634, 372 + bob(t, 2), 1.4); for (const d of [-1, 1]) box(c, '#3e684a', 634 + d * 66 - 13, 326, 26, 74, 9); box(c, '#3e684a', 576, 366, 116, 36, 6); for (const [x, y, r, q] of [[700, 312, 17, 1], [586, 384, 15, -1], [664, 386, 19, 1]] as const) { c.save(); c.translate(x, y); c.rotate(t * q); for (let i = 0; i < 8; i++) { c.rotate(0.785); box(c, '#e0a83a', -3.4, -r - 5, 7, 9, 1); } oval(c, '#e0a83a', 0, 0, r); oval(c, '#8a5a20', 0, 0, r * 0.4); c.restore(); } line(c, '#8a909c', 6, 706, 372, 722, 318 + 8 * Math.sin(t * 2)); oval(c, '#e0405a', 722, 316 + 8 * Math.sin(t * 2), 8);
  },
  4: (c, t, s, flag, bust) => {
    stage(c, t, [340, 500, 660]); flag(s.own, 450, 158, 100, 58);
    const dip = (i: number): number => 9 * Math.max(0, Math.sin(t * 1.5 - i * 0.22)), row = (ids: readonly CastId[], x0: number, dx: number, y: number, n: number): void => { ids.forEach((id, i) => bust(id, x0 + i * dx, y + dip(i + n), 0.92)); box(c, n ? '#7a4e36' : '#6a4430', 290, y - 5, 420, 16, 2); };
    row(['voss', 'knall', 'pia', 'lotte', 'bluff'], 332, 84, 300, 0); row(['otto', 'mara', 'emil', 'tilda'], 374, 84, 360, 2); row(['trude', 'waldi', 'mimi', 'fini', 'rita', 'blip'], 325, 70, 412, 4);
    for (let i = 0; i < 9; i++) { const u = (t * 0.28 + i * 0.113) % 1, x = 310 + ((i * 97) % 390), y = 430 - 250 * Math.sin(u * 3.14); c.save(); c.translate(x + 40 * u, y); c.rotate(t * 2 + i); rose(c, 0, 14, 26, i % 2 ? '#e0405a' : '#f6d060'); c.restore(); }
  },
  5: (c, t, s, flag, bust) => { // Stühle hoch, Karte eingerollt, ein Zettel an der Tür
    box(c, '#3a3450', -60, -60, 1120, 520, 0); for (let i = 0; i < 12; i++) box(c, 'rgba(255,240,210,.04)', -40 + i * 94, -60, 46, 460, 0); box(c, '#5a4030', -60, 398, 1120, 260, 0); box(c, '#1c2444', 306, 172, 104, 116, 4); for (let i = 0; i < 9; i++) oval(c, '#fff6dc', 316 + ((i * 37) % 86), 182 + ((i * 29) % 92), 1.8); oval(c, '#fff3c4', 386, 200, 11); line(c, '#6a5a78', 5, 358, 172, 358, 288); line(c, '#6a5a78', 5, 306, 230, 410, 230);
    const q = 0.9 + 0.1 * Math.sin(t * 7); line(c, '#1e1a2c', 4, 500, -60, 500, 176); glow(c, `rgba(255,206,120,${0.62 * q})`, 500, 214, 210); poly(c, '#4a7a58', 484, 172, 516, 172, 540, 206, 460, 206); oval(c, '#ffe9a8', 500, 208, 26, 8);
    box(c, '#6e4630', 592, 176, 112, 224, 4); box(c, '#7e543a', 602, 188, 92, 90, 3); box(c, '#7e543a', 602, 290, 92, 98, 3); oval(c, '#e6b93f', 690, 296, 6); c.save(); c.translate(648, 226); c.rotate(-0.06 + 0.03 * Math.sin(t * 1.6)); box(c, '#fffaf0', -30, -24, 60, 46, 2); for (let i = 0; i < 3; i++) line(c, '#8a90a4', 3, -20, -10 + i * 12, 20 - i * 9, -10 + i * 12); oval(c, '#e0405a', 0, -21, 4.4); c.restore(); flag(s.own, 424, 246, 60, 38);
    const chair = (x: number): void => { for (const d of [-20, 14]) box(c, '#8a5a30', x + d, 300, 6, 44, 1); box(c, '#8a5a30', x - 20, 316, 40, 4, 1); box(c, '#a8703e', x - 24, 342, 48, 11, 2); }; bust('otto', 356, 366 + bob(t, 0), 1.36); bust('emil', 496, 362 + bob(t, 1), 1.36); bust('fini', 636, 358 + bob(t, 2), 1.3); chair(424); chair(566);
    box(c, '#7a4e2e', 290, 352, 420, 15, 3); for (const x of [306, 676]) box(c, '#5e3a22', x, 366, 14, 46, 1); c.save(); c.translate(356, 346); c.rotate(-0.08); box(c, '#f0e2bc', -56, -12, 112, 23, 11); oval(c, '#cdb888', 55, -0.5, 6, 11); box(c, '#c4523c', -8, -13, 11, 25, 2); c.restore(); cup(c, 500, 352, t); for (const [x, f] of [[612, '#e8b83a'], [630, '#e0405a'], [648, '#4a9ac0']] as const) box(c, f, x, 338, 13, 14, 2);
  },
};
export function drawBows(c: Ctx, s: BowsShot, t: number, flag: Flag, bust: Bust): void { c.save(); c.lineCap = c.lineJoin = 'round'; PAGES[s.page](c, t, s, flag, bust); if (s.page < 5) { box(c, '#6a4028', -60, 410, 1120, 9, 0); lights(c); } c.restore(); }
