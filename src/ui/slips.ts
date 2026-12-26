// Pannen am Gipfeltisch, gemalt auf die Verhandlungsszene (1000 breit, Tischkante bei 402, Gast in der Mitte).

import type { SlipId } from '../sim';

type Ctx = CanvasRenderingContext2D;
export const oval = (c: Ctx, f: string, x: number, y: number, a: number, b = a, r = 0): void => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
export const box = (c: Ctx, f: string, x: number, y: number, w: number, h: number, r = 3): void => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export const line = (c: Ctx, f: string, w: number, ...p: number[]): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
export const glow = (c: Ctx, f: string, x: number, y: number, r: number): void => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f); g.addColorStop(1, f.startsWith('rgba') ? f.replace(/[\d.]+\)$/, '0)') : 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const ease = (t: number, a: number, b: number): number => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
const IVORY = '#f4ead2', INK = '#101a2e', GOLD = '#e6b93f', RED = '#e8583f';

const ART: Record<SlipId, (c: Ctx, t: number, mood: number) => void> = {
  coffee: (c, t) => {
    const q = ease(t, 0.5, 2.2), f = ease(t, 0.3, 0.7);
    oval(c, 'rgba(74,38,18,.88)', 500, 440, 18 + 82 * q, 6 + 15 * q); oval(c, 'rgba(74,38,18,.88)', 560, 450, 40 * q, 13 * q); oval(c, 'rgba(255,220,170,.22)', 480, 435, 30 * q, 3 * q);
    c.save(); c.translate(606, 424); c.rotate(-1.35 * f); box(c, IVORY, -20, -34, 40, 34, 7); box(c, '#5a3219', -16, -34, 32, 5, 2); c.strokeStyle = IVORY; c.lineWidth = 6; c.beginPath(); c.arc(24, -18, 9, -1.5, 1.5); c.stroke(); c.restore();
    for (let i = 0; i < 5; i++) { const y = 454 + ((t * 26 + i * 23) % 70); if (q > 0.9) oval(c, 'rgba(74,38,18,.8)', 440 + i * 38, y, 2.6, 5); }
  },
  mic: (c, t) => {
    for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; c.strokeStyle = `rgba(232,88,63,${0.7 * (1 - q)})`; c.lineWidth = 4; c.beginPath(); c.arc(392, 366, 16 + 110 * q, 0, 7); c.stroke(); }
    c.save(); c.translate(392, 366); c.rotate(0.5); box(c, '#0a0b12', -11, -20, 22, 34, 11); line(c, '#4a5266', 2, -9, -8, 9, -8); line(c, '#4a5266', 2, -9, -1, 9, -1); c.restore();
    line(c, '#15161f', 6, 356, 432, 386, 382); oval(c, '#0a0b12', 356, 434, 30, 8); const on = t % 1 < 0.6; oval(c, on ? '#ff4a3a' : '#5c1a16', 356, 431, 6, 4); if (on) glow(c, 'rgba(255,74,58,.6)', 356, 431, 46);
  },
  dark: (c, t) => {
    const f = 1 + 0.08 * Math.sin(t * 11) + 0.05 * Math.sin(t * 17), lit = ease(t, 0.9, 1.6);
    const g = c.createRadialGradient(560, 395, 10, 560, 380, 60 + 330 * lit * f); g.addColorStop(0, `rgba(30,14,4,${0.9 - 0.75 * lit})`); g.addColorStop(0.45, `rgba(12,8,14,${0.95 - 0.35 * lit})`); g.addColorStop(1, 'rgba(3,5,12,.96)'); c.fillStyle = g; c.fillRect(-200, -200, 1400, 1000);
    if (lit <= 0) return;
    glow(c, `rgba(255,190,90,${0.5 * lit * f})`, 560, 366, 170); oval(c, GOLD, 560, 432, 26, 7); box(c, IVORY, 551, 384, 18, 46, 3); c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(560, 352 - 5 * f); c.quadraticCurveTo(571, 372, 560, 382); c.quadraticCurveTo(549, 372, 560, 352 - 5 * f); c.fill(); oval(c, '#fff6d6', 560, 374, 3, 6);
  },
  dog: (c, t) => {
    const up = 1 - ease(t, 0.2, 0.9), chew = Math.sin(t * 9), ear = Math.sin(t * 3) * 0.12;
    c.save(); c.translate(690, 440 + up * 150); c.scale(1.25, 1.25);
    c.fillStyle = '#b9793f'; c.beginPath(); c.moveTo(-34, 90); c.quadraticCurveTo(-38, 6, 0, 0); c.quadraticCurveTo(38, 6, 34, 90); c.fill();
    for (const d of [-1, 1]) { c.save(); c.translate(d * 27, -50); c.rotate(d * (0.35 + ear)); oval(c, '#7c4a22', 0, 20, 11, 25); c.restore(); }
    oval(c, '#c98a4c', 0, -34, 32, 29); oval(c, '#f0d3a8', 0, -20 + chew, 19, 14); oval(c, INK, 0, -29, 7, 5); for (const d of [-1, 1]) { oval(c, INK, d * 12, -42, 4, t % 3.4 < 0.14 ? 0.8 : 4.6); oval(c, '#fff', d * 12 + 1.4, -44, 1.4); }
    c.save(); c.translate(-6, -10 + chew * 2); c.rotate(-0.25 + chew * 0.04); box(c, IVORY, -44, -4, 58, 36, 1); for (let i = 0; i < 4; i++) line(c, 'rgba(20,30,50,.4)', 1.8, -38, 4 + i * 7, 4 - i * 5, 4 + i * 7); for (const [x, y] of [[14, 6], [12, 18], [14, 29]]) oval(c, '#b9793f', x, y, 6, 6); c.restore();
    c.restore();
  },
  words: (c, t) => {
    const q = ease(t, 0.3, 0.9), hop = Math.abs(Math.sin(t * 2.6)) * 7;
    c.save(); c.translate(346, 176); c.scale(0.78 * q, 0.78 * q); c.fillStyle = IVORY; c.beginPath(); c.roundRect(-92, -72, 184, 132, 28); c.fill(); c.beginPath(); c.moveTo(48, 50); c.lineTo(104, 92); c.lineTo(76, 40); c.fill();
    c.translate(0, 14 - hop); c.scale(1.2, 1.2); oval(c, '#4f8f3f', -26, 18, 16, 9); oval(c, '#4f8f3f', 26, 18, 16, 9); oval(c, '#6fb04f', 0, 6, 30, 20); for (const d of [-1, 1]) { oval(c, '#6fb04f', d * 14, -14, 10); oval(c, '#fff', d * 14, -15, 6.6); oval(c, INK, d * 14 + 1.5, -15, 3); } c.strokeStyle = '#2f5a26'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -2, 15, 0.35, 2.8); c.stroke(); c.restore();
  },
  phone: (c, t) => {
    const ring = t % 2 < 1.2, j = ring ? Math.sin(t * 60) * 3 : 0;
    if (ring) for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { c.strokeStyle = `rgba(255,230,160,${0.8 - i * 0.22})`; c.lineWidth = 4; c.beginPath(); c.arc(590, 396, 50 + i * 16, d < 0 ? 2.7 : -0.45, d < 0 ? 3.6 : 0.45); c.stroke(); }
    glow(c, 'rgba(140,200,255,.45)', 590, 396, 120); c.save(); c.translate(590 + j, 398); c.rotate(-0.12); box(c, INK, -31, -52, 62, 100, 10); box(c, '#9fd3ee', -26, -45, 52, 86, 5); oval(c, '#e9e4da', 0, -18, 17, 17); oval(c, '#f2c79c', 0, -13, 12, 14); oval(c, '#e9e4da', 0, -34, 8, 7); for (const d of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(d * 5, -14, 4, 0, 7); c.stroke(); } c.beginPath(); c.arc(0, -8, 5, 0.3, 2.8); c.stroke(); oval(c, '#57b86a', -13, 26, 9); oval(c, RED, 13, 26, 9); c.restore();
  },
  wasp: (c, t) => {
    const at = (q: number): [number, number] => [500 + 190 * Math.sin(q * 1.7), 190 + 96 * Math.sin(q * 2.9 + 1) + 20 * Math.sin(q * 7)];
    for (let i = 1; i < 26; i++) { const [x, y] = at(t - i * 0.05); oval(c, `rgba(255,240,190,${0.5 * (1 - i / 26)})`, x, y, 2.4); }
    const [x, y] = at(t), [px, py] = at(t - 0.03); c.save(); c.translate(x, y); if (x < px) c.scale(-1, 1); c.rotate(Math.max(-0.5, Math.min(0.5, (y - py) * 0.05))); const w = Math.sin(t * 70) * 0.5; for (const d of [-0.5, 0.2]) { c.save(); c.translate(0, -8); c.rotate(d + w); oval(c, 'rgba(235,245,255,.75)', 0, -13, 6, 15); c.restore(); }
    oval(c, GOLD, -6, 0, 19, 10); for (const k of [-16, -8, 0]) box(c, INK, k, -9, 4, 18, 2); oval(c, INK, 15, -1, 8); oval(c, '#fff', 18, -3, 2.4); line(c, INK, 2.4, -24, 0, -32, 1); line(c, INK, 2, 18, -8, 25, -16); c.restore();
  },
  cake: (c, t) => {
    const q = ease(t, 0.2, 1), sway = Math.sin(t * 2) * 3; c.save(); c.translate(590, 446 - (1 - q) * 30); c.globalAlpha = q; oval(c, '#c9d3de', 0, 0, 86, 14); box(c, '#f3c9c2', -66, -44, 132, 44, 8); box(c, '#fff4e6', -66, -46, 132, 15, 7); for (let i = 0; i < 7; i++) oval(c, '#fff4e6', -57 + i * 19, -31, 8, 9); box(c, '#f3c9c2', -42, -78, 84, 34, 7); box(c, '#fff4e6', -42, -80, 84, 12, 6); for (let i = 0; i < 5; i++) { oval(c, '#fff4e6', -34 + i * 17, -68, 7, 8); oval(c, RED, -34 + i * 17, -84, 5); }
    line(c, '#8a5a35', 4, 0, -82, 0, -150); ['#2f8f83', '#f4ead2', '#8d5aa8'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, -150 + i * 13); c.quadraticCurveTo(32, -156 + i * 13 + sway, 64, -150 + i * 13); c.lineTo(64, -137 + i * 13); c.quadraticCurveTo(32, -143 + i * 13 + sway, 0, -137 + i * 13); c.fill(); }); c.restore();
  },
};
export function drawSlip(c: Ctx, id: SlipId, t: number, mood: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[id](c, t, mood); c.restore(); }
