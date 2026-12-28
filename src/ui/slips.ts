// Pannen am Gipfeltisch, gemalt auf die Verhandlungsszene (1000 breit, Tischkante bei 402, Gast in der Mitte).

import type { SlipId } from '../sim';
import { lang } from './i18n';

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
  bird: (c, t) => {
    const q = ease(t, 0.2, 1.8), x = 880 - 285 * q, y = 90 + 318 * q - 60 * Math.sin(q * Math.PI), fly = q < 1, peck = !fly && t % 1.6 < 0.3 ? 1 : 0, hop = fly ? 0 : 5 * Math.abs(Math.sin(t * 3.9)) * (t % 3 < 1 ? 1 : 0);
    for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i * 0.27) % 1; c.save(); c.translate(610 + i * 62 - 90 * u + 16 * Math.sin(t * 2 + i), 140 + 270 * u); c.rotate(0.6 * Math.sin(t * 2 + i)); oval(c, `rgba(226,232,240,${0.9 * (1 - u)})`, 0, 0, 11, 3.4); c.restore(); }
    c.save(); c.translate(x, y - hop); c.scale(1.35, 1.35); if (!fly) { oval(c, 'rgba(0,0,0,.25)', 0, 24 + hop, 30, 5); for (const d of [-5, 6]) line(c, '#e07a5a', 3, d, 14, d, 23); } c.fillStyle = '#6f7d92'; c.beginPath(); c.moveTo(20, -4); c.lineTo(48, -10); c.lineTo(46, 4); c.lineTo(20, 10); c.fill(); oval(c, '#94a2b6', 0, 0, 27, 17, 0.1); if (fly) for (const d of [-1, 1]) { c.save(); c.translate(4, -6); c.rotate(d * 0.5 + Math.sin(t * 22) * 0.7 - 1.2); oval(c, d < 0 ? '#7b899e' : '#b4c0d0', 0, -20, 9, 27); c.restore(); } else { oval(c, '#7b899e', 8, -3, 18, 10, 0.15); for (const d of [2, 12]) line(c, '#4a566a', 3, d, -9, d + 6, 4); }
    c.save(); c.translate(-20, -10); c.rotate(-0.5 * peck); oval(c, '#4f9a86', -1, -4, 10, 15, -0.3); oval(c, '#6f7d92', -5, -19, 11, 10); oval(c, '#ff9a4a', -8, -21, 3.6); oval(c, INK, -8, -21, 1.9); c.fillStyle = '#d9b46a'; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-25, -15); c.lineTo(-14, -13); c.fill(); if (!fly) { c.save(); c.translate(-24, -12); c.rotate(-0.4 + 0.12 * Math.sin(t * 7)); box(c, INK, -34, -2, 38, 5, 2); box(c, GOLD, -38, -1.4, 6, 3.6, 1); c.restore(); } c.restore(); c.restore();
  },
  wind: (c, t) => {
    for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i * 0.31) % 1, y = 110 + i * 48, x = -120 + 1300 * u; c.strokeStyle = `rgba(235,244,255,${0.5 * Math.sin(u * Math.PI)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 130, y); c.bezierCurveTo(x - 60, y - 16, x - 20, y + 16, x + 30, y); c.arc(x + 30, y - 14, 14, 1.57, -2, true); c.stroke(); }
    for (let i = 0; i < 19; i++) { const u = (t * (0.24 + (i % 4) * 0.05) + i * 0.171) % 1, x = 120 + 820 * u, y = 396 - 330 * Math.sin(u * Math.PI) * (0.45 + (i % 5) * 0.13) + 16 * Math.sin(t * 4 + i), a = t * (1.6 + (i % 3) * 0.7) + i; c.save(); c.translate(x, y); c.rotate(Math.sin(a) * 0.9); c.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(a))); box(c, 'rgba(0,0,0,.18)', -23, -29, 50, 64, 2); box(c, IVORY, -26, -33, 50, 64, 2); for (let r = 0; r < 5; r++) line(c, 'rgba(20,30,50,.38)', 2.4, -19, -23 + r * 10, r === 4 ? 0 : 17, -23 + r * 10); if (i % 4 === 0) oval(c, RED, 13, 21, 6); c.restore(); }
  },
  button: (c, t) => {
    const q = ease(t, 0.3, 1.1), bump = ease(t, 1.1, 1.9), roll = Math.max(0, t - 1.9), x0 = 330 + 158 * q, y0 = 440 - 180 * Math.sin((q * Math.PI) / 1.55), x = bump > 0 ? 488 + 122 * bump : x0, y = bump > 0 ? 278 + (418 - 278) * bump * bump - 34 * Math.sin(bump * Math.PI) : y0, sx = roll > 0 ? 610 + 46 * Math.sin(roll * 1.5) : x;
    if (t < 1.4) for (let i = 1; i < 12; i++) { const p = Math.max(0, q - i * 0.05); oval(c, `rgba(255,236,170,${0.5 * (1 - i / 12)})`, 330 + 158 * p, 440 - 180 * Math.sin((p * Math.PI) / 1.55), 4); }
    if (bump > 0 && bump < 0.7) for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 20 + 46 * bump; line(c, `rgba(255,226,120,${1 - bump})`, 5, 488 + r * Math.cos(a), 278 + r * Math.sin(a), 488 + (r + 15) * Math.cos(a), 278 + (r + 15) * Math.sin(a)); }
    oval(c, 'rgba(0,0,0,.25)', sx, 441, 25 * (roll > 0 ? 1 : 0.5), 5); c.save(); c.translate(sx, y); c.rotate(roll > 0 ? 1.9 * Math.sin(roll * 1.5) : t * 9); oval(c, '#a87a20', 1.5, 2.5, 23); oval(c, GOLD, 0, 0, 23); c.strokeStyle = '#a87a20'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.stroke(); for (const [a, b] of [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]] as const) oval(c, '#5a3f10', a, b, 3); c.strokeStyle = IVORY; c.lineWidth = 2; c.beginPath(); c.moveTo(5, 5); c.quadraticCurveTo(24, 16, 32, 5); c.stroke(); c.restore();
  },
  band: (c, t) => {
    const up = ease(t, 0.2, 0.9); for (let i = 0; i < 9; i++) { const u = (t * 0.3 + i / 9) % 1, x = 250 + ((i * 137) % 480) + 26 * Math.sin(t * 2 + i), y = 330 - 270 * u; c.globalAlpha = 0.95 * Math.sin(u * Math.PI) * up; c.save(); c.translate(x, y); c.rotate(0.25 * Math.sin(t * 3 + i)); c.scale(1.5, 1.5); const f = [GOLD, '#8ac8ff', '#ff9a7a'][i % 3]; oval(c, f, 0, 0, 7.5, 5.5, -0.4); line(c, f, 3, 6.5, -2, 6.5, -27); if (i % 2) { oval(c, f, 21, -3, 7.5, 5.5, -0.4); line(c, f, 3, 27.5, -5, 27.5, -30); line(c, f, 5, 6.5, -27, 27.5, -30); } else line(c, f, 4, 6.5, -27, 15, -18); c.restore(); } c.globalAlpha = 1;
    for (const [x, d, i] of [[250, 1, 0], [748, -1, 1]] as const) { const b = 1 + 0.07 * Math.sin(t * 12.5 + i), y = 520 - 118 * up + 5 * Math.sin(t * 6.2 + i * 2); c.save(); c.translate(x, y); c.scale(d * 1.25, 1.25); c.rotate(-0.42); c.fillStyle = '#c8922a'; c.beginPath(); c.moveTo(34, -9); c.quadraticCurveTo(62, -12, 78, -38 * b); c.lineTo(78, 38 * b); c.quadraticCurveTo(62, 12, 34, 9); c.fill(); oval(c, '#8a5f16', 78, 0, 9, 38 * b); oval(c, '#4a3008', 79, 0, 5, 27 * b); box(c, GOLD, -58, -7, 96, 14, 7); c.strokeStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.roundRect(-34, 0, 56, 30, 14); c.stroke(); for (const v of [-20, -4, 12]) { box(c, '#c8922a', v - 5, -19 + 4 * Math.max(0, Math.sin(t * 8 + v)), 10, 20, 3); } c.restore(); }
    const h = 0.5 + 0.5 * Math.sin(t * 12.5); for (let i = 0; i < 2; i++) { const r = (t * 2 + i / 2) % 1; c.strokeStyle = `rgba(255,236,170,${0.35 * (1 - r)})`; c.lineWidth = 5; c.beginPath(); c.arc(500, 470, 120 + 240 * r, 3.5, 5.9); c.stroke(); } if (h > 0.9) glow(c, 'rgba(255,236,170,.18)', 500, 380, 260);
  },
  ducks: (c, t) => { // Entenmutter mit fünf Küken marschiert quer über den Tisch
    const duck = (x: number, y: number, k: number, f: string, i: number): void => { c.save(); c.translate(x, y - 5 * k * Math.abs(Math.sin(t * 7 + i))); c.rotate(0.07 * Math.sin(t * 7 + i)); c.scale(k, k); for (const d of [-8, 8]) oval(c, '#ff9a3a', d + 6 * Math.sin(t * 7 + i + d), 20, 9, 4); c.fillStyle = f; c.beginPath(); c.moveTo(22, -6); c.lineTo(44, -16); c.lineTo(32, 12); c.fill(); oval(c, f, 4, 2, 32, 19); oval(c, 'rgba(120,80,30,.25)', 10, 0, 18, 10, 0.15); oval(c, f, -22, -24, 16, 16); c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(-34, -28); c.lineTo(-54, -21); c.lineTo(-34, -15); c.fill(); oval(c, '#fff', -26, -28, 5); oval(c, INK, -27.5, -28, 2.8); c.restore(); };
    const go = (t * 46) % 900, x = 830 - go; for (let i = 0; i < 9; i++) { const u = x + 60 + i * 40; if (u < 760 && u > 250) for (const d of [0, 14]) oval(c, 'rgba(90,60,30,.35)', u + d, 466 + (d ? 4 : -4), 5, 3); } for (let i = 5; i > 0; i--) duck(x + 48 + i * 62, 440, 0.72, '#ffe05a', i); duck(x, 428, 1.35, '#f6f2e6', 0); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; line(c, `rgba(255,240,180,${1 - u})`, 5, x - 86 - 26 * u, 380 + (i - 1) * 18 * (1 + u), x - 104 - 26 * u, 376 + (i - 1) * 24 * (1 + u)); }
  },
  vacuum: (c, t) => { // Der Saugroboter verschluckt den Vertrag
    const q = ease(t, 0.3, 1.6), x = 720 - 210 * q + 34 * Math.sin(Math.max(0, t - 1.6) * 1.3), y = 436; for (let i = 0; i < 4; i++) { const u = (t * 1.2 + i / 4) % 1; c.strokeStyle = `rgba(200,235,255,${0.6 * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.arc(x - 60, y - 4, 18 + 60 * (1 - u), 2.4, 3.9); c.stroke(); }
    oval(c, 'rgba(0,0,0,.35)', x, y + 30, 92, 14); box(c, '#39465f', x - 84, y - 14, 168, 34, 17); oval(c, '#5a6a8a', x, y - 14, 84, 26); oval(c, '#7a8cb0', x, y - 18, 66, 18); oval(c, '#c8f4ff', x, y - 19, 18, 6); for (const d of [-26, 26]) { oval(c, '#fff', x + d - 6, y + 2, 13, 13); oval(c, INK, x + d - 10, y + 3, 6, t % 3 < 0.14 ? 0.8 : 7.4); } c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x - 5, y + 9, 9, 0.3, 2.84); c.stroke();
    c.save(); c.translate(x - 88, y + 8); const s = 1 - 0.55 * ease((t * 0.6) % 1.6, 0, 1); for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.1 + i * 0.08 + 0.05 * Math.sin(t * 20 + i)); box(c, IVORY, -98 * s, -20 + i * 3, 100 * s, 30, 2); for (let r = 0; r < 3; r++) line(c, 'rgba(20,30,50,.35)', 2.4, -88 * s, -12 + i * 3 + r * 8, -14, -12 + i * 3 + r * 8); c.restore(); } c.restore(); for (let i = 0; i < 7; i++) { const u = (t * 1.4 + i / 7) % 1; box(c, IVORY, x - 190 + 100 * u, y - 60 + 58 * u + 10 * Math.sin(i * 3), 7, 7, 1); }
  },
  hiccup: (c, t) => { // Dein Gast hat Schluckauf: Alles auf dem Tisch hüpft mit
    const u = t % 1.7, hop = u < 0.5 ? Math.sin((u / 0.5) * Math.PI) : 0, q = ease(u, 0, 0.16) * (1 - ease(u, 1.05, 1.4)); if (hop > 0) for (let i = 0; i < 9; i++) { const a = -2.85 + i * 0.32, r = 128 + 26 * hop; line(c, `rgba(255,226,120,${0.9 * (1 - u * 2)})`, 6, 500 + r * Math.cos(a), 250 + r * Math.sin(a), 500 + (r + 24) * Math.cos(a), 250 + (r + 24) * Math.sin(a)); }
    if (q > 0.02) { c.save(); c.translate(646, 178); c.scale(q, q); c.rotate(0.07 * Math.sin(t * 22)); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = (i * Math.PI) / 11, r = i % 2 ? 0.78 : 1; c.lineTo(92 * r * Math.cos(a), 54 * r * Math.sin(a)); } c.fill(); c.beginPath(); c.moveTo(-60, 22); c.lineTo(-96, 66); c.lineTo(-30, 40); c.fill(); c.fillStyle = RED; c.font = '800 36px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lang() === 'de' ? 'HICKS!' : 'HIC!', 0, 2, 128); c.restore(); }
    for (const [x, k] of [[372, 1], [640, 0.9]] as const) { const y = 440 - 32 * hop * k; oval(c, 'rgba(0,0,0,.25)', x, 446, 26, 6); c.save(); c.translate(x, y); c.rotate(0.22 * hop * (x < 500 ? -1 : 1)); c.fillStyle = 'rgba(210,240,255,.75)'; c.beginPath(); c.moveTo(-20, -56); c.lineTo(20, -56); c.lineTo(15, 0); c.lineTo(-15, 0); c.fill(); c.fillStyle = '#7ac8f0'; c.beginPath(); c.moveTo(-18, -36); c.lineTo(18, -36); c.lineTo(14.6, -3); c.lineTo(-14.6, -3); c.fill(); c.restore(); if (hop > 0) for (let i = 0; i < 4; i++) oval(c, '#9adcff', x - 18 + i * 12, y - 60 - 34 * hop * (1 + (i % 2) * 0.5), 4, 6); }
  },
  foam: (c, t) => { // Die Spülmaschine im Nebenzimmer schäumt über
    const q = ease(t, 0.2, 2.6); for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { const x = 170 + i * 42 + (r % 2) * 20, side = Math.abs(x - 500) / 330, y = 470 - q * (34 + 78 * side * side + 16 * Math.sin(i * 1.7 + r)) + r * 34 + 3 * Math.sin(t * 2 + i), k = 26 + ((i * 7 + r * 5) % 5) * 5; oval(c, ['#dceefa', '#eef8ff', '#ffffff'][r], x, y, k, k * 0.92); oval(c, 'rgba(255,255,255,.8)', x - k * 0.3, y - k * 0.35, k * 0.26, k * 0.18); }
    for (let i = 0; i < 16; i++) { const u = (t * 0.2 + i * 0.071) % 1, x = 230 + ((i * 137) % 540) + 18 * Math.sin(t * 1.6 + i), y = 420 - 330 * u, r = 9 + ((i * 5) % 4) * 6; c.globalAlpha = Math.sin(u * Math.PI) * q; c.fillStyle = 'rgba(210,240,255,.25)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = ['#a8e8ff', '#ffc8ec', '#fff2a8'][i % 3]; c.lineWidth = 3; c.stroke(); oval(c, '#fff', x - r * 0.35, y - r * 0.4, r * 0.2, r * 0.26, 0.6); c.globalAlpha = 1; } const dx = 690 + 20 * Math.sin(t), dy = 400 - 44 * q + 5 * Math.sin(t * 2.4); oval(c, '#ffd83a', dx, dy, 34, 22); oval(c, '#ffd83a', dx - 18, dy - 30, 19, 18); c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(dx - 34, dy - 34); c.lineTo(dx - 54, dy - 27); c.lineTo(dx - 34, dy - 20); c.fill(); oval(c, INK, dx - 23, dy - 34, 3.4); oval(c, '#eef8ff', dx, dy + 24, 48, 16);
  },
  cake: (c, t) => {
    const q = ease(t, 0.2, 1), sway = Math.sin(t * 2) * 3; c.save(); c.translate(590, 446 - (1 - q) * 30); c.globalAlpha = q; oval(c, '#c9d3de', 0, 0, 86, 14); box(c, '#f3c9c2', -66, -44, 132, 44, 8); box(c, '#fff4e6', -66, -46, 132, 15, 7); for (let i = 0; i < 7; i++) oval(c, '#fff4e6', -57 + i * 19, -31, 8, 9); box(c, '#f3c9c2', -42, -78, 84, 34, 7); box(c, '#fff4e6', -42, -80, 84, 12, 6); for (let i = 0; i < 5; i++) { oval(c, '#fff4e6', -34 + i * 17, -68, 7, 8); oval(c, RED, -34 + i * 17, -84, 5); }
    line(c, '#8a5a35', 4, 0, -82, 0, -150); ['#2f8f83', '#f4ead2', '#8d5aa8'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, -150 + i * 13); c.quadraticCurveTo(32, -156 + i * 13 + sway, 64, -150 + i * 13); c.lineTo(64, -137 + i * 13); c.quadraticCurveTo(32, -143 + i * 13 + sway, 0, -137 + i * 13); c.fill(); }); c.restore();
  },
};
export function drawSlip(c: Ctx, id: SlipId, t: number, mood: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[id](c, t, mood); c.restore(); }
