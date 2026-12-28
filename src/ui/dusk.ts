// Gemeinsame Bühne der Nachrichten mit Bild (tidings.ts, bulletins.ts): Abendhimmel mit Hügeln, Leute, Fahnenmast, Funkeln.

import type { Land } from './filmset';
import { figure, type Look } from './folk';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export type Flag = (l: Land, x: number, y: number, w: number, h: number) => void;
export const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const COAT = ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e', '#a86a4a'], SKIN = ['#e4b48c', '#a8704c', '#d8a078'], HAIR = ['#4a3028', '#c8a060', '#2c2430', '#d8d4cc'];
export const man = (c: Ctx, x: number, y: number, k: number, i: number, o: Partial<Look> = {}): void => figure(c, x, y, k, { coat: COAT[i % 6], skin: SKIN[i % 3], hair: HAIR[(i * 3) % 4], i, mood: 'glad', ...o });
export const pole = (c: Ctx, flag: Flag, l: Land | undefined, x: number, y: number, h: number, w = 84): void => { line(c, '#3a2c34', 6, x, y, x, y - h); oval(c, '#e6b93f', x, y - h - 3, 6); if (l) flag(l, x + 4, y - h + 6, w, w * 0.64); };
export function dusk(c: Ctx, ground: string, low = 392): void { box(c, '#6a5c8c', -60, -60, 1120, 700, 0); glow(c, 'rgba(255,180,120,.8)', 500, 340, 430); poly(c, '#6a5a78', -60, 640, -60, 330, 130, 250, 300, 322, 470, 268, 650, 330, 830, 256, 1060, 326, 1060, 640); box(c, ground, -60, low, 1120, 260, 0); }
export const star = (c: Ctx, x: number, y: number, r: number, f: string): void => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; line(c, f, 3, x - r * Math.cos(a), y - r * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a)); } };
