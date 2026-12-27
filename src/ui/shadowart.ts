// Diebin und Agent: ein Bild je Antwort, „mimi:<Antwort>“ für Mimi Mitternacht und Kommissar Waldi, „agent:<Weg>“ für deinen Mann am Tresor,
// „seen:<Merkmal><0|1>“ für die Zeugen, die den Maulwurf nachts gesehen haben.
// Maße und Hilfen wie in dealart.ts.

import { boss } from './cheek';
import { coin } from './climb';
import type { Draw } from './dealart';
import { folk, hop, lawn, poly, wall } from './intern';
import { palace, print, sky } from './newsroom';
import { mimi, waldi } from './roof';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const MK = 0.62;
const thief = (c: Ctx, x: number, y: number, t: number, wave = 0, k = MK): void => { c.save(); c.translate(x, y); c.scale(k, k); mimi(c, 0, 0, t, wave); c.restore(); };
const dog = (c: Ctx, x: number, y: number, step: number, flip = false, k = 0.5): void => { c.save(); c.translate(x, y); c.scale(flip ? -k : k, k); waldi(c, 0, 0, step, 0, false, false); c.restore(); };
const paws = (c: Ctx, x: number, y: number, n: number): void => { for (let i = 0; i < n; i++) { const a = x + i * 15, b = y - (i % 2) * 6; oval(c, '#7a5a3c', a, b, 3, 2.4); for (const d of [-2.6, 0, 2.6]) oval(c, '#7a5a3c', a + d, b - 3.6, 1.1, 1.3); } };
const vase = (c: Ctx, x: number, y: number): void => { oval(c, '#5c9cdc', x, y - 11, 9, 11); box(c, '#5c9cdc', x - 4, y - 27, 8, 9, 1); box(c, '#ffd45e', x - 6, y - 28, 12, 3, 1); line(c, '#e8f4ff', 1.6, x - 7, y - 12, x + 7, y - 12); };
const frame = (c: Ctx, x: number, y: number): void => { box(c, '#d8a040', x - 13, y - 30, 26, 30, 1); box(c, '#8cc870', x - 10, y - 27, 20, 24, 0); oval(c, '#ffe08a', x + 4, y - 20, 3.4, 3.4); };
const vault = (c: Ctx, x: number, open: boolean, t: number): void => { box(c, '#5c6c84', x - 26, 66, 52, 54, 3); box(c, open ? '#1c2438' : '#7c8ca4', x - 21, 71, 42, 44, 2); if (open) { for (let i = 0; i < 3; i++) box(c, '#fffaf0', x - 14 + i * 4, 96 - i * 5, 20, 13, 1); box(c, '#7c8ca4', x + 22, 66, 10, 54, 2); } else { oval(c, '#ffd45e', x, 93, 9, 9); oval(c, '#5c6c84', x, 93, 6, 6); const a = t * 1.4; line(c, '#ffd45e', 2, x - 9 * Math.cos(a), 93 - 9 * Math.sin(a), x + 9 * Math.cos(a), 93 + 9 * Math.sin(a)); } };
const agent = (c: Ctx, x: number, y: number, k: number, up: number, tilt = 0): void => { folk(c, x, y, k, 2, { coat: '#3a4258', hat: '#20283c', up, tilt }); };
const room = (c: Ctx, x: number, y: number, r: number): void => { wall(c, '#1c2440', '#20294a', '#141a2c'); glow(c, 'rgba(255,220,130,.55)', x, y, r); };
/** Zeugen im nächtlichen Flur, jeder denkt an das, was er gesehen hat. Durchgestrichen heißt: war nicht dabei. */
const hall = (c: Ctx): void => { wall(c, '#33406a', '#3a4874', '#5a3a34'); box(c, '#a83c44', -20, 108, 320, 40, 0); glow(c, 'rgba(255,214,130,.5)', 108, 62, 66); };
const THING: Record<string, (c: Ctx) => void> = {
  hat: (c) => { oval(c, '#3c3450', 0, 7, 20, 4.6); box(c, '#3c3450', -11, -11, 22, 19, 4); box(c, '#e8505c', -11, 1, 22, 4.4, 0); },
  glass: (c) => { line(c, '#22242e', 3, -21, -4, 21, -4); for (const d of [-10, 10]) { oval(c, '#22242e', d, 0, 9, 7.4); line(c, '#8ab4d8', 2, d - 4, -1, d, -4); } },
  brolly: (c) => { c.fillStyle = '#e8505c'; c.beginPath(); c.arc(0, 0, 19, Math.PI, 0); c.fill(); for (const d of [-12.6, 0, 12.6]) oval(c, '#fffdf4', d, 1, 6.3, 3.4); line(c, '#8a5438', 2.8, 0, -20, 0, 14); c.beginPath(); c.arc(4, 14, 4, 0, Math.PI); c.stroke(); },
};
const seen = (what: string, yes: boolean, who: (c: Ctx, t: number) => void): Draw => (c, t) => {
  hall(c); who(c, t); const y = 52 + 1.6 * Math.sin(t * 1.8); for (const [a, b, r] of [[127, 90, 3], [133, 81, 5]] as const) oval(c, '#fffdf4', a, b, r, r); oval(c, '#fffdf4', 163, y, 33, 26);
  c.save(); c.translate(163, y); THING[what](c); c.restore(); if (!yes) line(c, '#d83a48', 5, 141, y + 17, 185, y - 17);
};
const guard = (c: Ctx): void => { folk(c, 102, 121, 0.86, 0, { coat: '#3c5c8c', hat: '#2c4468', up: 0.2 }); line(c, '#8a5438', 3, 80, 121, 80, 42); poly(c, '#d8e0ec', 74, 44, 80, 28, 86, 44); };
const mop = (c: Ctx, t: number): void => { folk(c, 100, 121, 0.86, 3, { coat: '#5cb0a0', hair: '#d8d0c8', up: 0.3 }); const x = 124 + 3 * Math.sin(t * 2); line(c, '#c08c50', 3, 119, 76, x, 118); for (const d of [-5, 0, 5]) oval(c, '#f4f0e4', x + d, 119, 4, 5); poly(c, '#5c9cdc', 66, 104, 86, 104, 83, 121, 69, 121); };
const porter = (c: Ctx, t: number): void => { folk(c, 102, 121, 0.86, 4, { coat: '#a83c5c', hat: '#7c2c44', up: 0.45 }); box(c, '#ffd45e', 120, 80 + Math.sin(t * 2), 12, 15, 3); glow(c, 'rgba(255,220,120,.7)', 126, 88, 22); };

export const SHADOW_ART: Record<string, Draw> = {
  'mimi:hunt': (c, t) => { sky(c, t); lawn(c); paws(c, 128, 116, 5); dog(c, 116, 114, t * 9); boss(c, 200, 118, 0.4, 0.9); oval(c, 'rgba(180,220,255,.45)', 152, 96, 11, 11); c.strokeStyle = '#8a5438'; c.lineWidth = 2.6; c.beginPath(); c.arc(152, 96, 11, 0, 7); c.stroke(); line(c, '#8a5438', 3.4, 144, 104, 135, 113); },
  'mimi:no': (c, t) => { sky(c, t); lawn(c); boss(c, 92, 120, 0.74, 0.5); thief(c, 158, 118, t * 5, 1); vase(c, 194, 119); },
  'mimi:jail': (c, t) => { sky(c, t); palace(c, 142); for (let i = 0; i < 2; i++) frame(c, 88 + i * 30, 121); vase(c, 138, 121); thief(c, 176, 119, 0, 0.3); print(c, '♥', 142, 30 + 2 * Math.sin(t * 3), 30, 20, undefined, '#ff6a7a'); },
  'mimi:hire': (c, t) => { room(c, 142, 70, 80); boss(c, 98, 120, 0.72, 0.4); thief(c, 172, 118, 0, 0.6); box(c, '#fffaf0', 126, 40 + 2 * Math.sin(t * 2), 32, 22, 2); box(c, '#5c9cdc', 130, 44 + 2 * Math.sin(t * 2), 10, 13, 1); for (let i = 0; i < 3; i++) box(c, '#b8b0a4', 143, 45 + i * 4 + 2 * Math.sin(t * 2), 11, 1.8, 0); },
  'mimi:pay': (c, t) => { sky(c, t); lawn(c); boss(c, 92, 120, 0.72, 0.9); dog(c, 176, 118, 0, true); for (let i = 0; i < 6; i++) coin(c, 126 + (i % 3) * 9, 117 - Math.floor(i / 3) * 6, 5); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; coin(c, 118 + i * 11, -4 + 100 * u, 4.6); } },
  'mimi:bye': (c, t) => { sky(c, t); lawn(c); boss(c, 92, 120, 0.72, 0.4); dog(c, 176, 118 + hop(t, 5, 5), 0, true); for (const [a, b, r] of [[0, 0, 7], [-2, -2, 1.3], [3, 1, 1.3], [0, 3, 1.3]] as const) oval(c, r > 2 ? '#d89c54' : '#6c4028', 136 + a, 78 + b + 2 * Math.sin(t * 4), r, r); },

  'agent:safe': (c, t) => { room(c, 176, 70, 60); vault(c, 180, true, t); agent(c, 116 - 3 * Math.abs(Math.sin(t * 7)), 119, 0.8, 0.3, -0.12); box(c, '#fffaf0', 84, 78, 20, 14, 1); for (let i = 0; i < 3; i++) line(c, 'rgba(255,255,255,.6)', 2.2, 140, 74 + i * 14, 154, 74 + i * 14); },
  'agent:stay': (c, t) => { room(c, 150, 76, 80); vault(c, 180, false, t); agent(c, 112, 120, 0.82, 0.25); oval(c, '#fffaf0', 142, 46, 15, 15); line(c, '#2a2c40', 2.2, 142, 46, 142 + 10 * Math.sin(t), 46 - 10 * Math.cos(t)); line(c, '#2a2c40', 2.6, 142, 46, 148, 50); },
  'agent:deep': (c, t) => { wall(c, '#141a30', '#181f38', '#0c1020'); for (let i = 0; i < 4; i++) { const q = 1 - i * 0.22; box(c, ['#2c3858', '#222c48', '#182038', '#0a0e1c'][i], 158 - 42 * q, 122 - 112 * q, 84 * q, 112 * q, 2); } for (let i = 0; i < 3; i++) line(c, '#ff5a5a', 1.8, 118, 60 + i * 20 + 4 * Math.sin(t + i), 198, 52 + i * 22 - 4 * Math.sin(t + i)); agent(c, 100, 120, 0.8, 0.5, 0.08); poly(c, 'rgba(255,240,170,.4)', 116, 84, 184, 62, 184, 108); },

  'seen:hat1': seen('hat', true, guard), 'seen:hat0': seen('hat', false, guard),
  'seen:glass1': seen('glass', true, mop), 'seen:glass0': seen('glass', false, mop),
  'seen:brolly1': seen('brolly', true, porter), 'seen:brolly0': seen('brolly', false, porter),
};
