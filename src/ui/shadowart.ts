// Diebin und Agent: ein Bild je Antwort, „mimi:<Antwort>“ für Mimi Mitternacht und Kommissar Waldi, „agent:<Weg>“ für deinen Mann am Tresor.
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
};
