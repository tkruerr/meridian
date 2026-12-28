// Orte für den Gipfeltisch: Neben dem Verhandlungssaal trifft man sich im Rosenpavillon, im Salonwagen, auf einer Jacht, in einer Berghütte oder vor dem großen
// Aquarium. SET malt den festen Teil (wird zwischengespeichert), LIVE alles, was sich bewegt. 1000 breit; der Tisch beginnt bei y 402, in der Mitte sitzt der Gast,
// links und rechts davon stehen Fahnen. sky: 0 Unwetter, 1 Abend, 2 Sonne, je nach Stimmung.

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type Sky = 0 | 1 | 2;
export const VENUES = 5;
const fill = (c: Ctx, stops: readonly string[], y0: number, y1: number, x = -60, w = 1120): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(x, y0, w, y1 - y0); };
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const hash = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HEAVEN: readonly (readonly string[])[] = [['#1c2840', '#3a4a66', '#66768c'], ['#3a4270', '#b8705a', '#f6c47a'], ['#5aa4d0', '#a8d8e4', '#f6eecb']];
const rain = (c: Ctx, t: number, y1 = 400): void => { for (let i = 0; i < 80; i++) { const x = -20 + 1060 * hash(i * 1.7), y = ((hash(i * 4.3) + t * (1.5 + hash(i))) % 1) * y1; line(c, 'rgba(200,214,236,.38)', 1.6, x, y, x - 6, y + 20); } };
const sun = (c: Ctx, sky: Sky, x: number, y: number): void => { if (sky) { glow(c, sky === 2 ? 'rgba(255,244,196,.8)' : 'rgba(255,196,120,.8)', x, y, 190); oval(c, sky === 2 ? '#fff6cf' : '#ffd890', x, y, 38); } };
const rose = (c: Ctx, x: number, y: number, r: number, f: string): void => { oval(c, f, x, y, r); oval(c, 'rgba(255,255,255,.28)', x - r * 0.25, y - r * 0.25, r * 0.55); oval(c, 'rgba(80,0,20,.28)', x + r * 0.1, y + r * 0.1, r * 0.28); };
const hills = (c: Ctx, f: string, base: number, h: number, seed: number): void => { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 480); for (let x = -60; x <= 1080; x += 60) c.lineTo(x, base - h * (0.5 + 0.5 * Math.sin(x / 130 + seed) * Math.cos(x / 310 + seed * 2))); c.lineTo(1080, 480); c.fill(); };

export const venueSet = (c: Ctx, id: number, sky: Sky): void => SET[id - 1](c, sky);
export const venueLive = (c: Ctx, id: number, sky: Sky, t: number): void => LIVE[id - 1](c, sky, t);

const SET: readonly ((c: Ctx, sky: Sky) => void)[] = [
  (c, sky) => { // Rosenpavillon im Schlossgarten
    fill(c, HEAVEN[sky], -60, 330); sun(c, sky, 700, 110); hills(c, sky ? '#7fae8a' : '#3c5650', 320, 90, 1); fill(c, sky ? ['#8cc878', '#6aa860'] : ['#4a6e54', '#385844'], 300, 580);
    for (let i = 0; i < 9; i++) { const x = -30 + i * 132, f = sky ? '#4f8e58' : '#2f4f44'; box(c, f, x, 262, 104, 60, 16); oval(c, f, x + 52, 246, 34, 30); oval(c, 'rgba(255,255,255,.12)', x + 42, 238, 15, 12); }
    oval(c, '#cfc6b4', 124, 372, 76, 13); oval(c, sky ? '#8ccbe0' : '#5a7a90', 124, 369, 66, 9); box(c, '#ded6c6', 116, 290, 16, 80, 4); oval(c, '#ded6c6', 124, 291, 34, 7);
    for (const x of [60, 300, 700, 940]) { box(c, '#f4ecdc', x - 15, -20, 30, 430, 4); box(c, 'rgba(90,70,60,.18)', x + 4, -20, 11, 430, 3); box(c, '#fff8ec', x - 23, 384, 46, 26, 4); box(c, '#fff8ec', x - 23, 52, 46, 18, 4); }
    c.fillStyle = '#f4ecdc'; c.beginPath(); c.moveTo(-60, -60); c.lineTo(1060, -60); c.lineTo(1060, 60); for (const [a, b] of [[940, 700], [700, 300], [300, 60]] as const) { c.lineTo(a - 15, 60); c.quadraticCurveTo((a + b) / 2, a === 700 ? -46 : -30, b + 15, 60); } c.lineTo(-60, 60); c.fill();
    for (let i = 0; i < 74; i++) { const x = -20 + i * 14.4, y = 26 + 22 * Math.sin(i * 1.7) + 8 * hash(i); oval(c, i % 2 ? '#4f8e58' : '#6aa860', x, y, 15, 9, i); if (i % 2 === 0) rose(c, x, y + 5, 9 + 5 * hash(i * 3), ['#e0566a', '#f6a0b0', '#fff0e4'][i % 3]); }
    for (const x of [300, 700]) for (let i = 0; i < 15; i++) { const y = 72 + i * 22, w = 15 * Math.sin(i * 0.9); oval(c, i % 2 ? '#4f8e58' : '#6aa860', x + w, y, 11, 7, i); if (i % 3 === 0) rose(c, x + w, y + 3, 9, i % 2 ? '#e0566a' : '#f6a0b0'); }
  },
  (c) => { // Salonwagen: Holz, Messing, drei Fenster (dahinter malt LIVE die Landschaft)
    const wall = (x: number, y: number, w: number, h: number): void => box(c, '#7a3f2c', x, y, w, h, 0); wall(-60, -60, 1120, 132); wall(-60, 300, 1120, 200); for (const [x, w] of [[-60, 90], [270, 50], [680, 50], [970, 90]] as const) wall(x, 60, w, 260);
    fill(c, ['#e8d8b8', '#cbb48c'], -60, 34); for (let i = 0; i < 12; i++) line(c, 'rgba(90,60,40,.25)', 3, -20 + i * 96, -60, -20 + i * 96, 34); box(c, '#d9a83a', -60, 32, 1120, 7, 0); box(c, '#5a2c20', -60, 318, 1120, 90, 0); box(c, '#d9a83a', -60, 314, 1120, 5, 0);
    for (let i = 0; i < 11; i++) { box(c, '#6a3626', -40 + i * 100, 332, 84, 66, 5); c.strokeStyle = 'rgba(217,168,58,.4)'; c.lineWidth = 2; c.strokeRect(-32 + i * 100, 340, 68, 50); }
    for (const [x, w] of [[30, 240], [320, 360], [730, 240]] as const) { c.strokeStyle = '#d9a83a'; c.lineWidth = 7; c.beginPath(); c.roundRect(x, 72, w, 228, 20); c.stroke(); c.strokeStyle = '#4a2418'; c.lineWidth = 12; c.beginPath(); c.roundRect(x - 9, 63, w + 18, 246, 26); c.stroke(); box(c, '#d9a83a', x - 6, 66, w + 12, 6, 3); for (const d of [0, 1]) { const q = d ? x + w - 34 : x; for (let i = 0; i < 4; i++) box(c, i % 2 ? '#2f6a5a' : '#3a7e6a', q + i * 9, 72, 9, 190 - 14 * Math.abs(i - (d ? 3 : 0)), 3); } }
    for (const x of [295, 705]) { box(c, '#d9a83a', x - 4, 150, 8, 30, 2); poly(c, '#fff2cc', x - 17, 152, x + 17, 152, x + 10, 122, x - 10, 122); }
  },
  (c, sky) => { // Jacht: Sonnensegel, Messing und Reling
    fill(c, HEAVEN[sky], -60, 262); sun(c, sky, 260, 120); for (let i = 0; i < 7; i++) oval(c, sky ? 'rgba(255,255,255,.4)' : 'rgba(30,38,56,.5)', 40 + i * 165, 90 + 46 * hash(i + 3), 84, 15 + 8 * hash(i));
    poly(c, sky ? '#7a9a86' : '#44586a', 640, 262, 700, 226, 744, 214, 790, 190, 850, 222, 900, 230, 960, 262); for (const x of [716, 736, 868]) { line(c, '#6a4a34', 4, x, 232, x + 6, 200); for (const a of [-2.6, -2, -1.2, -0.6]) line(c, sky ? '#4f8e58' : '#2f4f44', 5, x + 6, 200, x + 6 + 18 * Math.cos(a), 206 + 13 * Math.sin(a)); }
    fill(c, sky === 1 ? ['#c88a6a', '#4a6a8c', '#2f4a6a'] : sky ? ['#7ac0d8', '#3f8cb4', '#2f6a94'] : ['#5a6a7e', '#34465e', '#263448'], 260, 580);
  },
  (c, sky) => { // Berghütte: Blockwände, großes Fenster, Kamin
    for (let i = 0; i < 12; i++) { fill(c, ['#a8703f', '#8a5630', '#6a3f24'], -50 + i * 42, -8 + i * 42); line(c, 'rgba(40,20,10,.4)', 3, -60, -8 + i * 42, 1060, -8 + i * 42); }
    box(c, '#5a3420', 246, 22, 508, 306, 10); c.save(); c.beginPath(); c.rect(262, 38, 476, 274); c.clip(); fill(c, HEAVEN[sky], 30, 330); sun(c, sky, 620, 96);
    poly(c, sky === 1 ? '#8a7a9c' : sky ? '#8aa8c4' : '#4a586e', 240, 320, 330, 150, 392, 214, 470, 84, 560, 210, 640, 128, 760, 320); for (const [x, y, w] of [[330, 150, 34], [470, 84, 48], [640, 128, 40]] as const) poly(c, '#fff8ec', x, y, x - w, y + w * 1.5, x - w * 0.4, y + w * 1.15, x, y + w * 1.6, x + w * 0.4, y + w * 1.1, x + w * 0.9, y + w * 1.45);
    fill(c, ['#fff8ec', '#dfe4ec'], 276, 330); for (let i = 0; i < 13; i++) { const x = 270 + i * 39, h = 42 + 34 * hash(i); for (let k = 0; k < 3; k++) poly(c, k % 2 ? '#3f6e58' : '#4a7c64', x - 17 + k * 4, 304 - k * h * 0.26, x, 304 - h * 0.5 - k * h * 0.26, x + 17 - k * 4, 304 - k * h * 0.26); } c.restore();
    line(c, '#5a3420', 11, 500, 30, 500, 320); line(c, '#5a3420', 11, 250, 150, 750, 150); for (const d of [-1, 1]) { poly(c, '#c8443a', 500 + d * 262, 14, 500 + d * 200, 14, 500 + d * 222, 150, 500 + d * 262, 190); for (let i = 0; i < 4; i++) line(c, 'rgba(255,248,236,.5)', 4, 500 + d * 262, 40 + i * 38, 500 + d * (206 + i * 5), 34 + i * 34); }
    for (const [x, d] of [[-2, -0.4], [40, 0.4]] as const) { line(c, '#e0a040', 9, x, 60, x + d * 26, 330); poly(c, '#c8443a', x - 5, 62, x + 5, 62, x + d * 2, 40); } box(c, '#6f665e', 868, 130, 150, 290, 6); for (let i = 0; i < 16; i++) box(c, i % 3 ? '#8a8076' : '#9a9086', 872 + (i % 3) * 48, 134 + Math.floor(i / 3) * 36, 44, 31, 7); box(c, '#5a3420', 852, 118, 180, 20, 5); box(c, '#1c1210', 900, 272, 96, 140, 12);
  },
  (c, sky) => { // Großes Aquarium
    fill(c, sky ? ['#2f9ab8', '#1f6a98', '#123c66'] : ['#1f5a7a', '#143a5c', '#0c2240'], -60, 420); for (let i = 0; i < 6; i++) poly(c, `rgba(220,250,255,${sky ? 0.11 : 0.05})`, 60 + i * 180, -60, 130 + i * 180, -60, 60 + i * 180 - 90, 420, -60 + i * 180 - 90, 420);
    c.fillStyle = '#c8b088'; c.beginPath(); c.moveTo(-60, 420); for (let x = -60; x <= 1080; x += 60) c.lineTo(x, 366 + 13 * Math.sin(x / 90)); c.lineTo(1080, 580); c.lineTo(-60, 580); c.fill();
    for (const [x, k, f] of [[52, 1.1, '#f08a7a'], [128, 0.7, '#f0b45a'], [338, 0.6, '#d87ab0'], [672, 0.7, '#f0b45a'], [900, 1.1, '#d87ab0'], [968, 0.8, '#f08a7a']] as const) for (const a of [-2.2, -1.8, -1.45, -1.1, -0.8]) { const l = 96 * k * (0.7 + 0.4 * hash(a * 7 + x)); line(c, f, 14 * k, x, 384, x + l * Math.cos(a) * 0.8, 384 + l * Math.sin(a)); oval(c, 'rgba(255,255,255,.35)', x + l * Math.cos(a) * 0.8 - 2, 382 + l * Math.sin(a), 4 * k); }
    box(c, '#a88a5a', 196, 330, 74, 44, 6); poly(c, '#8a6a40', 192, 332, 232, 304, 274, 332); box(c, '#ffd36b', 206, 324, 50, 10, 4);
  },
];
const fish = (c: Ctx, x: number, y: number, k: number, d: number, f: string, band: string, t: number): void => { c.save(); c.translate(x, y); c.scale(k * d, k); const w = 5 * Math.sin(t * 9); poly(c, band, -18, 0, -36, -13 + w, -36, 13 + w); oval(c, f, 0, 0, 25, 14); box(c, band, -4, -13, 7, 26, 3); oval(c, '#fff', 13, -4, 4.4); oval(c, '#17202e', 14, -4, 2.4); c.restore(); };
const LIVE: readonly ((c: Ctx, sky: Sky, t: number) => void)[] = [
  (c, sky, t) => { // Springbrunnen und Schmetterlinge
    for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const u = (t * 0.8 + i / 7) % 1; oval(c, 'rgba(226,246,255,.85)', 124 + d * 48 * u, 286 - 150 * u * (1 - u) + 76 * u * u, 3.6, 5.4); } if (!sky) { rain(c, t); return; }
    for (let i = 0; i < 4; i++) { const x = 130 + i * 246 + 44 * Math.sin(t * 0.6 + i * 2), y = 170 + 44 * Math.sin(t * 0.9 + i), w = 9 * Math.abs(Math.sin(t * 9 + i)) + 2, f = ['#ffd36b', '#ff9ab0', '#fff8ec', '#ffb27a'][i]; for (const d of [-1, 1]) oval(c, f, x + d * w * 0.8, y, w, 9, d * 0.4); line(c, '#3a2c34', 2.4, x, y - 6, x, y + 7); }
  },
  (c, sky, t) => { // Landschaft hinter den Zugfenstern, dann erst die Wagenwand (siehe FRONT)
    fill(c, HEAVEN[sky], 40, 300); sun(c, sky, 610, 120); const far = (t * 16) % 400, near = (t * 150) % 520; c.save(); c.translate(-far, 0); for (let i = -1; i < 5; i++) poly(c, sky ? '#8aa8a4' : '#4a5a6c', i * 400 - 60, 270, i * 400 + 90, 170, i * 400 + 170, 214, i * 400 + 260, 158, i * 400 + 350, 270); c.restore();
    fill(c, sky ? ['#9ad07e', '#74b862'] : ['#4a6e54', '#3a5a46'], 238, 330); for (let i = -1; i < 5; i++) { const x = i * 260 - ((t * 66) % 260); oval(c, sky ? '#5f9e62' : '#34564a', x + 40, 244, 30, 24); oval(c, sky ? '#5f9e62' : '#34564a', x + 74, 250, 24, 18); box(c, '#c8705a', x + 150, 232, 40, 24, 2); poly(c, '#8a3a34', x + 144, 234, x + 170, 214, x + 196, 234); }
    for (let i = -1; i < 3; i++) { const x = i * 520 + 520 - near; line(c, '#5a4030', 9, x, 60, x, 320); line(c, '#5a4030', 6, x - 26, 96, x + 26, 96); for (const y of [92, 104]) line(c, 'rgba(40,30,30,.5)', 2, x, y, x + 260, y + 24, x + 520, y); } if (!sky) rain(c, t, 310);
  },
  (c, sky, t) => { // Wellen, Möwen, Reling. Alles schaukelt ein wenig
    for (let i = 0; i < 26; i++) { const x = ((i * 173 + t * 16) % 1120) - 60, y = 272 + ((i * 53) % 116); line(c, 'rgba(255,248,230,.42)', 3, x, y, x + 24 + (i % 4) * 11, y); } const u = (t * 0.035) % 1, x = -120 + 1240 * u; poly(c, '#fff8ec', x, 258, x, 198, x + 42, 254); poly(c, '#e0566a', x - 5, 256, x - 5, 212, x - 30, 254); poly(c, '#7a4a30', x - 36, 260, x + 46, 260, x + 34, 272, x - 26, 272);
    if (sky) for (let i = 0; i < 3; i++) { const gx = 190 + i * 300 + 50 * Math.sin(t * 0.5 + i * 2), gy = 120 + i * 18 + 16 * Math.sin(t * 0.8 + i), w = 7 * Math.sin(t * 5 + i); line(c, '#fff8ec', 5, gx - 24, gy - w, gx - 9, gy - 7, gx, gy, gx + 9, gy - 7, gx + 24, gy - w); } else rain(c, t);
    c.save(); c.translate(500, 400); c.rotate(0.012 * Math.sin(t * 0.9)); c.translate(-500, -400); for (let i = 0; i < 13; i++) box(c, '#e8dcc4', -36 + i * 90, 306, 9, 130, 3); for (const y of [340, 370]) line(c, '#e8dcc4', 4, -80, y, 1080, y); box(c, '#a8643a', -80, 296, 1160, 16, 8); box(c, 'rgba(255,220,170,.4)', -80, 298, 1160, 5, 3);
    for (const q of [90, 930]) { c.strokeStyle = '#e0483a'; c.lineWidth = 17; c.beginPath(); c.arc(q, 352, 32, 0, 7); c.stroke(); c.strokeStyle = '#fff8ec'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(q, 352, 32, i * 1.571 + 0.5, i * 1.571 + 1.05); c.stroke(); } }
    for (let i = 0; i < 15; i++) poly(c, i % 2 ? '#fff8ec' : '#3f7eb0', -80 + i * 78, -60, -2 + i * 78, -60, -2 + i * 78, 26, -41 + i * 78, 44 + 4 * Math.sin(t * 2 + i), -80 + i * 78, 26); c.restore();
  },
  (c, sky, t) => { // Schnee vor dem Fenster, Kaminfeuer, Kuckuck
    c.save(); c.beginPath(); c.rect(262, 38, 476, 274); c.clip(); for (let i = 0; i < (sky ? 26 : 80); i++) { const x = 262 + 476 * ((hash(i) + 0.04 * Math.sin(t + i) + (sky ? 0 : t * 0.12)) % 1), y = 38 + 274 * ((hash(i * 3.1) + t * (0.06 + 0.07 * hash(i * 7))) % 1); oval(c, '#fff8ec', x, y, 2.4 + 2 * hash(i * 5)); } c.restore(); line(c, '#5a3420', 11, 500, 30, 500, 320); line(c, '#5a3420', 11, 250, 150, 750, 150);
    glow(c, `rgba(255,160,70,${0.4 + 0.08 * Math.sin(t * 7)})`, 948, 366, 190); for (let i = 0; i < 6; i++) { const h = 54 + 18 * Math.sin(t * 8 + i * 2); oval(c, i % 2 ? '#ffc24a' : '#ff7a34', 916 + i * 13, 402 - h / 2, 11, h / 2 + 6); } line(c, '#6a4024', 13, 908, 400, 990, 396);
    c.save(); c.translate(-76, 0); box(c, '#7a4a2a', 164, 96, 56, 66, 4); poly(c, '#5a3420', 154, 100, 192, 62, 230, 100); oval(c, '#fff2cc', 192, 132, 19); line(c, '#3a2418', 3, 192, 132, 192, 119); line(c, '#3a2418', 3, 192, 132, 201, 136); line(c, '#d9a83a', 3, 192, 162, 192 + 12 * Math.sin(t * 2.4), 206); oval(c, '#d9a83a', 192 + 12 * Math.sin(t * 2.4), 210, 9); const q = t % 9; if (q < 2.4) { const o = 20 * Math.min(1, q * 4, (2.4 - q) * 4); line(c, '#5a3420', 4, 192, 92, 192 - o, 90); oval(c, '#ffd36b', 192 - o - 6, 84, 10, 8); poly(c, '#e0683a', 192 - o - 14, 81, 192 - o - 25 - 3 * Math.sin(t * 20), 85, 192 - o - 14, 88); oval(c, '#17202e', 192 - o - 9, 82, 1.8); } c.restore();
  },
  (c, _sky, t) => { // Fische, Schildkröte, Wal in der Ferne und Blasen
    const w = -260 + ((t * 13) % 1500), wy = 116 + 9 * Math.sin(t * 0.5); c.save(); c.globalAlpha = 0.42; oval(c, '#0e2c50', w, wy, 150, 44); poly(c, '#0e2c50', w - 128, wy - 8, w - 208, wy - 46 + 9 * Math.sin(t * 1.4), w - 188, wy, w - 208, wy + 28 + 9 * Math.sin(t * 1.4)); poly(c, '#0e2c50', w + 20, wy + 34, w - 30, wy + 84, w + 60, wy + 38); c.restore();
    for (let i = 0; i < 15; i++) { const d = i % 2 ? 1 : -1, s = 26 + 22 * hash(i), p = ((i * 137 + t * s) % 1160) - 80; fish(c, d > 0 ? p : 1000 - p, 60 + ((i * 71) % 270) + 10 * Math.sin(t * 1.3 + i), 0.62 + 0.55 * hash(i * 3), d, ['#ffb43a', '#ff7a5a', '#ffe07a', '#9ae0c8', '#f6a0c0'][i % 5], ['#fff8ec', '#ffe0b0', '#e0783a', '#4a9a8a', '#fff8ec'][i % 5], t + i); }
    const x = 1140 - ((t * 24) % 1320), y = 236 + 14 * Math.sin(t * 0.7), f = 0.5 * Math.sin(t * 2.2); c.save(); c.translate(x, y); for (const [a, b] of [[-26, 1], [26, 0.8]] as const) { c.save(); c.translate(a, 12); c.rotate(f * b + 0.4); oval(c, '#8ac07a', 0, 18, 10, 25); c.restore(); } oval(c, '#8ac07a', -58, 0, 17, 13); oval(c, '#17202e', -63, -4, 2.6); c.strokeStyle = '#2f4f3a'; c.lineWidth = 2.4; c.beginPath(); c.arc(-64, 3, 6, 0.3, 2); c.stroke(); oval(c, '#a87a44', 0, 0, 46, 28); for (const [a, b] of [[-18, -5], [4, -11], [22, 1], [-4, 9]] as const) oval(c, '#8a5a30', a, b, 9, 7); c.restore();
    for (let i = 0; i < 16; i++) { const u = (t * (0.1 + 0.08 * hash(i)) + hash(i * 3)) % 1; c.strokeStyle = 'rgba(226,250,255,.6)'; c.lineWidth = 2; c.beginPath(); c.arc((i < 8 ? 150 : 860) + 34 * hash(i) + 9 * Math.sin(u * 9 + i), 380 - 410 * u, 3 + 6 * hash(i * 5), 0, 7); c.stroke(); }
  },
];
/** Der Salonwagen: erst die Landschaft, darüber die Wand. Bei allen anderen Orten liegt der feste Teil hinten */
export const wallLast = (id: number): boolean => id === 2;
