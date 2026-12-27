// Die große Schlacht: ein Bild je Befehl, „clash:<Befehl>“. Wie der Flankenangriff ausgeht, verrät das Bild nicht.
// Maße und Hilfen wie in dealart.ts.

import { boss } from './cheek';
import { pole, tank, type Draw } from './dealart';
import { folk, hop, lawn, out } from './intern';
import { print, sky } from './newsroom';
import { box, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const OURS = '#5c7a4c', HAT = '#4a6440', THEIRS = '#8c5a5a', THEIR_HAT = '#6c4040';
const troop = (c: Ctx, x: number, y: number, k: number, i: number, o: { foe?: boolean; up?: number; back?: boolean; oh?: boolean; tilt?: number } = {}): void => folk(c, x, y, k, i, { coat: o.foe ? THEIRS : OURS, hat: o.foe ? THEIR_HAT : HAT, up: o.up ?? 0.15, back: o.back, oh: o.oh, tilt: o.tilt });
const hill = (c: Ctx, x: number, y: number, r: number, h: number, f = '#6cb050'): void => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, h, 0, Math.PI, 0); c.fill(); };
const bags = (c: Ctx, x: number, y: number, n: number): void => { for (let r = 0; r < 2; r++) for (let i = 0; i < n - r; i++) oval(c, r ? '#d8bc88' : '#c8a870', x + i * 14 + r * 7, y - 4 - r * 7, 8, 4.6); };
const dust = (c: Ctx, x: number, y: number, t: number): void => { for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; oval(c, `rgba(240,228,200,${0.7 * (1 - u)})`, x - 22 * u, y - 7 * u, 3 + 6 * u, 3 + 5 * u); } };

export const CLASH_ART: Record<string, Draw> = {
  'clash:lead': (c, t, s, T) => { sky(c, t); lawn(c); hill(c, 142, 124, 84, 34); boss(c, 142, 98, 0.6, 0.9); line(c, '#8a5438', 2.6, 157, 96, 157, 30); if (s.own) T.flag(s.own, 158, 31, 32, 20); for (let i = 0; i < 5; i++) troop(c, 90 + i * 26, 124, 0.42, i, { back: true, up: 0.8 + 0.15 * Math.sin(t * 5 + i) }); },
  'clash:reserve': (c, t) => { sky(c, t); lawn(c); box(c, '#6c8a54', 90, 66, 46, 34, 3); for (let i = 0; i < 3; i++) line(c, '#5a7446', 2, 100 + i * 12, 68, 100 + i * 12, 98); box(c, '#7c9c60', 74, 78, 17, 22, 3); box(c, '#a8dcf4', 76, 81, 11, 8, 1); for (const x of [84, 124]) { oval(c, '#2a2c34', x, 102, 7, 7); oval(c, '#98a0ac', x, 102, 3, 3); } for (let i = 0; i < 4; i++) troop(c, 126 + i * 21, 121 + hop(t + i * 0.4, 6, 4), 0.56, i, { up: 0.75, tilt: 0.08 }); dust(c, 130, 120, t); },
  'clash:flank': (c, t) => { sky(c, t); lawn(c); hill(c, 122, 92, 92, 40, '#5ca048'); const d = 6 * Math.sin(t * 0.9); for (let i = 0; i < 2; i++) tank(c, 100 + i * 50 + d, 62 + i * i * 4, 0.62); dust(c, 80 + d, 60, t); bags(c, 124, 122, 4); for (let i = 0; i < 3; i++) troop(c, 134 + i * 24, 116, 0.42, i, { foe: true, back: true }); c.strokeStyle = '#ffd45e'; c.lineWidth = 4; c.setLineDash([9, 6]); c.lineDashOffset = -t * 18; c.beginPath(); c.moveTo(176, 50); c.quadraticCurveTo(206, 66, 200, 92); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd45e'; c.beginPath(); c.moveTo(191, 90); c.lineTo(209, 92); c.lineTo(198, 104); c.fill(); },
  'clash:pull': (c, t, s, T) => { out(c, t); lawn(c); for (let i = 0; i < 3; i++) troop(c, 92 + i * 27, 120 - 2 * Math.abs(Math.sin(t * 4 + i)), 0.6, i, { tilt: -0.07 }); pole(c, T, s.own, 166, 118, 78, 26); box(c, '#ffffff', 98, 98, 18, 14, 3); box(c, '#e8505c', 105.4, 100, 3.2, 10, 0); box(c, '#e8505c', 102, 103.4, 10, 3.2, 0); },
  'clash:go': (c, t) => { sky(c, t); lawn(c); bags(c, 130, 122, 5); for (let i = 0; i < 3; i++) troop(c, 142 + i * 22, 113, 0.52, i + 1, { up: 0.3 }); boss(c, 94, 121, 0.72, 0.1); box(c, '#ffffff', 104, 78 + Math.sin(t * 2), 13, 11, 3); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; oval(c, `rgba(255,255,255,${0.8 * (1 - u)})`, 109 + 3 * Math.sin(u * 7), 74 - 20 * u, 3 + 3 * u, 3 + 3 * u); } print(c, '?', 168, 44 + 2 * Math.sin(t * 3), 30, 26, undefined, '#ffd45e'); },
};
