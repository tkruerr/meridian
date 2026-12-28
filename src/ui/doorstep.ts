// Der zweite Anlauf: Der Gast hat Nein gesagt und will schon gehen, da hält ihn an der Tür etwas auf. 1000 breit, das Handy zeigt beim Fragen etwa
// 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text. Vorn steht immer etwas, das beide bis zur Brust verdeckt.

import type { DoorId } from '../sim/types';
import type { EveningShot } from './evening';
import type { Face } from './filmset';
import { coatOf, looksOf } from './portrait';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type BustFn = (f: Face, x: number, y: number, k: number, mood: number, shut?: boolean) => void;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const wash = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
/** Die abendliche Front des Palastes mit Tür, Fenstern und Laternen */
function front(c: Ctx, sky: string[], wall: string, dark: string, t: number): void {
  wash(c, sky, -60, 300); box(c, wall, 60, -20, 880, 330, 0); for (let i = 0; i < 12; i++) box(c, dark, 60, 4 + i * 26, 880, 2, 0); box(c, dark, 40, -34, 920, 18, 2);
  for (const x of [120, 230, 710, 820]) { box(c, dark, x - 6, 22, 72, 120, 4); box(c, '#ffd98a', x, 28, 60, 108, 2); glow(c, 'rgba(255,217,138,.35)', x + 30, 80, 80); line(c, dark, 5, x + 30, 28, x + 30, 136); line(c, dark, 5, x, 76, x + 60, 76); }
  c.fillStyle = dark; c.beginPath(); c.roundRect(402, 20, 196, 300, [98, 98, 0, 0]); c.fill(); c.fillStyle = '#7a4a2c'; c.beginPath(); c.roundRect(414, 32, 172, 290, [86, 86, 0, 0]); c.fill(); line(c, dark, 5, 500, 32, 500, 320);
  for (const x of [366, 634]) { line(c, '#23283c', 6, x, 60, x, 92); box(c, '#ffe6a0', x - 11, 90, 22, 32, 4); glow(c, `rgba(255,230,160,${0.5 + 0.06 * Math.sin(t * 5 + x)})`, x, 106, 90); }
}
/** Steinbrüstung vor den beiden; unten geht sie in den dunklen Vorplatz über */
function ledge(c: Ctx, top: string, side: string): void {
  wash(c, [side, '#1c2134'], 306, 700); for (let i = 0; i < 15; i++) { const x = -40 + i * 76; box(c, top, x, 312, 34, 74, 8); box(c, 'rgba(0,0,0,.16)', x + 23, 312, 11, 74, 5); } box(c, top, -60, 292, 1120, 24, 3); box(c, 'rgba(255,255,255,.2)', -60, 292, 1120, 5, 0); box(c, top, -60, 380, 1120, 22, 3); box(c, 'rgba(0,0,0,.2)', -60, 396, 1120, 6, 0);
}
function umbrella(c: Ctx, x: number, y: number, col: string, a: number, k = 1): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); line(c, '#5a3a24', 6, 0, -6, 0, 132); c.strokeStyle = '#5a3a24'; c.lineWidth = 6; c.beginPath(); c.arc(10, 132, 10, 0, Math.PI); c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff4e0' : col; c.beginPath(); c.moveTo(0, -86); c.quadraticCurveTo(-118 + i * 39, -70, -132 + i * 44, 0); c.quadraticCurveTo(-110 + i * 44, -14, -88 + i * 44, 0); c.quadraticCurveTo(-79 + i * 39, -70, 0, -86); c.fill(); } line(c, '#5a3a24', 6, 0, -86, 0, -100); c.restore();
}
function hat(c: Ctx, x: number, y: number, a: number, band: string): void { c.save(); c.translate(x, y); c.rotate(a); oval(c, 'rgba(0,0,0,.2)', 2, 8, 66, 13); oval(c, '#3a3040', 0, 2, 66, 14); box(c, '#4a3e52', -38, -58, 76, 60, 14); box(c, band, -39, -18, 78, 15, 2); oval(c, 'rgba(255,255,255,.14)', -16, -42, 14, 8, -0.4); c.restore(); }
const arm = (c: Ctx, f: Face, x: number, y: number, u: number, v: number): void => { line(c, coatOf(f.name, f.trait), 34, x, y, u, v); oval(c, looksOf(f.name)[0], u, v, 19, 17); };
type Draw = (c: Ctx, s: EveningShot, t: number, b: number, bust: BustFn, m: number, me: number) => void;
const SCENE: Record<DoorId, Draw> = {
  rain: (c, s, t, b, bust, m, me) => {
    front(c, ['#2c3a56', '#4c5f7c'], '#8a8492', '#5a5668', t); const q = s.good ? ease(b, 0, 0.5) : 0; bust(s.own, 352 + 34 * q, 112, 2.1, me); bust(s.guest, 640 - 20 * q, 112, 2.1, m); ledge(c, '#a8a4b0', '#6a6878');
    arm(c, s.own, 404 + 30 * q, 300, 440 + 60 * q, 246); umbrella(c, 440 + 60 * q, 122, s.tints[0], 0.05 + 0.03 * Math.sin(t * 1.7), 0.92 + 0.32 * q); c.save(); for (let i = 0; i < 70; i++) { const u = (t * 1.5 + i * 0.173) % 1, x = ((i * 211) % 1080) - 40 - 30 * u, y = -40 + 430 * u; if (Math.abs(x - 440 - 60 * q) < 116 + 40 * q && y > 90) continue; line(c, 'rgba(190,220,255,.6)', 2.4, x, y, x - 8, y + 24); } c.restore();
    if (s.good === undefined) for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; oval(c, `rgba(160,210,255,${1 - u})`, 590 + i * 32, 130 + 150 * u, 5, 9); } for (let i = 0; i < 9; i++) { const u = (t * 0.9 + i * 0.31) % 1; c.strokeStyle = `rgba(190,220,255,${0.7 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(((i * 137) % 900) + 50, 440 + ((i * 53) % 80), 8 + 34 * u, 3 + 8 * u, 0, 0, 7); c.stroke(); }
  },
  hat: (c, s, t, b, bust, m, me) => {
    front(c, ['#3a2a50', '#c8685a', '#f0b070'], '#c8a884', '#8a6a54', t); const q = s.good === undefined ? 0 : ease(b, 0, 0.6), w = 0.08 * Math.sin(t * 2.4); bust(s.own, 356, 112, 2.1, me); bust(s.guest, 644, 112, 2.1, m); ledge(c, '#d8c0a0', '#8a705c');
    arm(c, s.own, 408, 304, 452 + 52 * q, 262 - 30 * q); if (s.good) { hat(c, 502 + 140 * q, 226 - 92 * q - 60 * Math.sin(q * Math.PI), w * (1 - q) + q * 6.283, s.tints[1]); } else { hat(c, 502, 228 + (s.good === false ? 0 : 4 * Math.sin(t * 2)), w, s.tints[1]); }
    if (s.good === undefined) for (let i = 0; i < 3; i++) line(c, 'rgba(255,255,255,.7)', 4, 240 - i * 8, 210 + i * 34, 286 - i * 8 + 5 * Math.sin(t * 8 + i), 210 + i * 34);
  },
  car: (c, s, t, _b, bust, m, me) => {
    front(c, ['#1a2040', '#3a3a68', '#7a5a80'], '#6a6684', '#44405c', t); const j = s.good === undefined ? 2.4 * Math.sin(t * 30) * Math.max(0, Math.sin(t * 2.2)) : s.good ? 1.4 * Math.sin(t * 34) : 0; bust(s.own, 350, 104, 2.1, me); bust(s.guest, 650, 104, 2.1, m); wash(c, ['#3c4058', '#1c2134'], 330, 700);
    c.save(); c.translate(0, j); poly(c, '#1c2236', 262, 296, 318, 252, 682, 252, 738, 296); box(c, '#23293f', 176, 280, 648, 96, 26); box(c, 'rgba(255,255,255,.12)', 200, 286, 600, 9, 5); box(c, '#8a92a8', 420, 306, 160, 48, 8); for (let i = 0; i < 9; i++) box(c, '#3a4058', 430 + i * 16.4, 311, 8, 38, 2); for (const x of [252, 748]) { oval(c, '#c8d0e0', x, 326, 36, 28); oval(c, s.good ? '#fff6c8' : '#7a7a86', x, 326, 27, 21); if (s.good) glow(c, 'rgba(255,240,180,.75)', x, 326, 130); } box(c, '#c8d0e0', 150, 368, 700, 17, 8); box(c, '#fff', 452, 360, 96, 25, 4); for (let i = 0; i < 4; i++) box(c, '#23293f', 464 + i * 20, 367, 12, 11, 1);
    for (const [x, f] of [[226, s.tints[0]], [774, s.tints[1]]] as const) { line(c, '#c8d0e0', 4, x, 282, x, 222); poly(c, f, x, 222, x + 44, 230 + 4 * Math.sin(t * 5), x, 246); poly(c, '#fff4e0', x, 230, x + 28, 234, x, 239); } c.restore(); for (const x of [214, 786]) { box(c, '#12141f', x - 38, 384, 76, 40, 12); }
    if (!s.good) for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i / 7) % 1; oval(c, `rgba(214,220,236,${0.62 * (1 - u)})`, 500 + 50 * Math.sin(i * 2.3) + 24 * Math.sin(u * 5), 250 - 190 * u, 16 + 34 * u, 13 + 27 * u); }
  },
  lift: (c, s, t, _b, bust, m, me) => {
    wash(c, ['#4a2c24', '#8a5a40'], -60, 700); for (let i = 0; i < 15; i++) box(c, i % 2 ? '#7a4a34' : '#855340', -60 + i * 80, -60, 78, 500, 0); const y = s.good === undefined ? 2 * Math.sin(t * 21) * Math.max(0, Math.sin(t * 1.3)) : 0; box(c, '#b8c8d4', 250, 22, 500, 268, 6); box(c, '#d8e6ee', 258, 30, 484, 252, 4); poly(c, 'rgba(255,255,255,.45)', 300, 30, 400, 30, 330, 282, 258, 282, 258, 170); glow(c, 'rgba(255,226,170,.4)', 500, 0, 320); box(c, '#ffe9b0', 360, -20, 280, 15, 7);
    c.save(); c.translate(0, y); bust(s.own, 372, 112, 2.1, me); bust(s.guest, 628, 112, 2.1, m); c.restore(); box(c, '#2a2438', 436, 0, 128, 40, 6); const n = s.good ? 3 + Math.floor(t * 1.2) % 4 : 3; c.fillStyle = '#ff9a4a'; c.font = '700 27px sans-serif'; c.textAlign = 'center'; c.fillText(s.good ? String(n) : Math.sin(t * 6) > 0 ? '3 ½' : '– –', 500, 30);
    wash(c, ['#6a3e2a', '#2a1814'], 306, 700); for (let i = 0; i < 9; i++) { box(c, '#7a4a32', -30 + i * 122, 330, 100, 200, 5); box(c, '#64392a', -20 + i * 122, 340, 80, 180, 4); } box(c, '#e0b04a', -60, 296, 1120, 16, 8); box(c, 'rgba(255,255,255,.4)', -60, 299, 1120, 4, 2);
    box(c, '#c8ccd8', 786, 110, 74, 168, 8); for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) oval(c, (r * 2 + q === 3 && Math.sin(t * 5) > 0) || s.good ? '#ffd36b' : '#fff', 806 + q * 34, 134 + r * 38, 12);
  },
  spin: (c, s, t, _b, bust, m, me) => {
    wash(c, ['#e8d8b8', '#c8a884'], -60, 700); for (const x of [90, 180, 820, 910]) { box(c, '#f4ead4', x - 24, -60, 48, 380, 6); box(c, 'rgba(120,80,40,.18)', x + 9, -60, 15, 380, 4); } box(c, '#8a5a34', 232, -60, 536, 420, 0); box(c, '#a8d4e4', 246, 14, 508, 300, 0); for (let i = 0; i < 4; i++) box(c, '#6a90a8', 262 + i * 128, 160 - (i % 2) * 44, 96, 160, 0); for (let i = 0; i < 12; i++) box(c, '#ffe6a0', 276 + (i % 4) * 128 + (i % 3) * 20, 176 + Math.floor(i / 4) * 32, 14, 16, 1);
    const turn = s.good === undefined ? 0.05 * Math.sin(t * 5) : s.good ? t * 1.5 : 0; bust(s.own, 368, 112, 2.1, me); bust(s.guest, 632, 112, 2.1, m); for (const a of [0, Math.PI / 2]) { const x = 210 * Math.cos(turn + a + 0.5), w = Math.abs(x); c.globalAlpha = 0.26; box(c, '#d8f4ff', 500 - w, 20, w * 2, 294, 0); c.globalAlpha = 1; for (const d of [-1, 1]) line(c, '#c8963a', 7, 500 + d * w, 18, 500 + d * w, 316); line(c, '#c8963a', 9, 500 - w, 250, 500 + w, 250); } line(c, '#8a6424', 13, 500, 10, 500, 318); box(c, '#c8963a', 232, -2, 536, 22, 4);
    wash(c, ['#9a4a3a', '#3a1a20'], 314, 700); for (let i = 0; i < 9; i++) oval(c, 'rgba(255,220,170,.10)', i * 124, 370 + (i % 2) * 40, 60, 11); box(c, '#c8963a', 232, 306, 536, 13, 4);
  },
};
export function drawDoorstep(c: Ctx, s: EveningShot, t: number, b: number, bust: BustFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = s.good, late = g === undefined || b > 0.35; SCENE[s.door ?? 'rain'](c, s, t, b, bust, g === undefined || !late ? -0.45 : g ? 0.95 : -0.75, g === undefined ? 0.15 : g ? 0.95 : -0.5);
  if (g) { for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i / 7) % 1, x = 500 + 150 * Math.sin(i * 2.4) + 9 * Math.sin(u * 8), y = 220 - 190 * u; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#ff6a7a'; c.beginPath(); c.moveTo(x, y + 12); c.bezierCurveTo(x - 22, y - 4, x - 10, y - 20, x, y - 8); c.bezierCurveTo(x + 10, y - 20, x + 22, y - 4, x, y + 12); c.fill(); } c.globalAlpha = 1; }
  c.restore();
}
