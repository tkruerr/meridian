// Vier weitere Abende beim Gipfel: Karaoke, Riesenrad, Töpfern und Rodeln (1000 breit, das Handy zeigt etwa 290 bis 710).
// back liegt hinter den beiden Büsten (Schultern bei etwa y 285), front davor; good: Der Gast hat genau davon geschwärmt.

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type NewTrip = 'karaoke' | 'wheel' | 'clay' | 'sled';
const BRIGHT = ['#ff5a9a', '#5ad0ff', '#ffd05a', '#7ae08a', '#c88aff', '#ff8a4a'];
const fade = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const shape = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const at = (c: Ctx, x: number, y: number, k: number, a: number, f: () => void): void => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); f(); c.restore(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.stroke(); };
const note = (c: Ctx, x: number, y: number, k: number, f: string, a = 0): void => at(c, x, y, k, a, () => { oval(c, f, 0, 0, 10, 7, -0.4); line(c, f, 4, 8, -3, 8, -34); line(c, f, 5, 8, -34, 20, -24); });
const pine = (c: Ctx, x: number, y: number, k: number): void => at(c, x, y, k, 0, () => { box(c, '#6a4a34', -6, -14, 12, 16, 0); for (let i = 0; i < 3; i++) { const w = 46 - i * 11, b = -10 - i * 28; shape(c, '#2f6a5a', -w, b, 0, b - 46, w, b); shape(c, '#f2f8ff', -w * 0.5, b - 23, 0, b - 46, w * 0.5, b - 23, w * 0.2, b - 17, 0, b - 24, -w * 0.25, b - 16); } });
const mike = (c: Ctx, x: number, y: number, a: number): void => at(c, x, y, 1, a, () => { shape(c, '#2a2e3e', -8, 0, 8, 0, 5, 62, -5, 62); oval(c, '#c8d0dc', 0, -10, 17, 18); for (const d of [-7, 0, 7]) { line(c, '#7a8698', 1.6, d, -25, d, 5); line(c, '#7a8698', 1.6, -15, -10 + d, 15, -10 + d); } box(c, '#ffd05a', -10, 2, 20, 6, 2); });
const pot = (c: Ctx, x: number, y: number, k: number, wob: number, t: number): void => { c.save(); c.translate(x, y); c.scale(k, k); for (let i = 0; i < 33; i++) { const v = i / 4, a = Math.floor(v), W = [44, 56, 64, 66, 62, 52, 40, 36, 44, 44], w = W[a] + (W[a + 1] - W[a]) * (v - a), d = wob * 13 * Math.sin(t * 7 + v * 0.9) * (v / 8); oval(c, i % 8 < 2 ? '#c8785a' : '#d88a68', d, -v * 14, w, 13); } const d = wob * 13 * Math.sin(t * 7 + 7.2); oval(c, '#8a4a38', d, -114, 36, 8); c.restore(); };

export const OUT_BACK: Record<NewTrip, (c: Ctx, t: number) => void> = {
  karaoke: (c, t) => {
    fade(c, ['#1a1038', '#3a1a5a', '#5a2a6a'], -60, 700); for (let i = 0; i < 5; i++) { const x = 100 + i * 200, a = 0.3 * Math.sin(t * 1.1 + i * 1.7); c.save(); c.globalAlpha = 0.2; c.translate(x, -40); c.rotate(a); shape(c, BRIGHT[i], -16, 0, 16, 0, 120, 460, -120, 460); c.restore(); }
    at(c, 500, 26, 1, 0, () => { line(c, '#8a90a6', 3, 0, -90, 0, -34); oval(c, '#c8d0e8', 0, 0, 38, 38); for (let i = 0; i < 22; i++) { const a = i * 2.4 + t * 0.6, r = 5 + ((i * 7) % 29); oval(c, BRIGHT[(i + Math.floor(t * 3)) % 6], r * Math.cos(a), r * Math.sin(a), 4, 4); } }); glow(c, 'rgba(255,220,255,.35)', 500, 30, 170);
    box(c, '#0c0a1c', 372, 84, 256, 116, 10); box(c, '#2a4a8a', 382, 94, 236, 96, 5); for (let i = 0; i < 3; i++) { box(c, 'rgba(255,255,255,.8)', 402 + i * 8, 112 + i * 24, 180 - i * 28, 9, 4); box(c, '#ffd05a', 402 + i * 8, 112 + i * 24, (180 - i * 28) * Math.max(0, Math.min(1, ((t * 0.5) % 3.4) - i)), 9, 4); }
    for (const x of [120, 880]) { box(c, '#14102a', x - 56, 60, 112, 236, 8); for (const [y, r] of [[118, 32], [214, 44]] as const) { oval(c, '#3a3458', x, y, r + 3 * Math.sin(t * 9), r + 3 * Math.sin(t * 9)); oval(c, '#14102a', x, y, r * 0.4, r * 0.4); } }
  },
  wheel: (c, t) => {
    fade(c, ['#1a2050', '#5a3a7a', '#e8785a', '#ffc88a'], -60, 330); for (let i = 0; i < 30; i++) oval(c, 'rgba(255,250,220,.8)', ((i * 397) % 1040) - 20, ((i * 97) % 120) - 30, 1.8 + (i % 3) * 0.6);
    for (let i = 0; i < 20; i++) { const x = -40 + i * 56, h = 40 + ((i * 53) % 74); box(c, '#3a2a54', x, 330 - h, 50, h + 40, 0); for (let k = 0; k < 4; k++) if ((i + k) % 3) box(c, '#ffd88a', x + 8 + (k % 2) * 20, 338 - h + Math.floor(k / 2) * 20, 9, 11, 1); }
    box(c, '#2c1e44', -60, 330, 1120, 400, 0); c.save(); c.translate(500, 170); ring(c, '#c8b8e0', 7, 0, 0, 236); ring(c, '#8a7ab0', 4, 0, 0, 214); for (let i = 0; i < 12; i++) { const a = t * 0.16 + (i * 6.283) / 12, x = 236 * Math.cos(a), y = 236 * Math.sin(a); line(c, 'rgba(200,184,224,.55)', 4, 0, 0, x, y); oval(c, BRIGHT[(i + Math.floor(t * 2)) % 6], x * 0.95, y * 0.95, 5, 5); box(c, BRIGHT[i % 6], x - 24, y + 8, 48, 34, 9); box(c, '#fff4cc', x - 17, y + 13, 34, 12, 3); shape(c, '#fff6e2', x - 28, y + 9, x, y - 9, x + 28, y + 9); } c.restore();
  },
  clay: (c, t) => {
    fade(c, ['#f0dcc0', '#e6c8a0'], -60, 700); box(c, '#9a6a44', -60, 60, 1120, 11, 0); box(c, '#9a6a44', -60, 176, 1120, 11, 0); for (let i = 0; i < 12; i++) for (const [r, y] of [60, 176].entries()) { const x = 10 + i * 88 + r * 30, f = ['#4a8ab0', '#d8785a', '#e0b050', '#6a9a6a', '#a86a9a'][(i + r * 2) % 5], h = 34 + ((i * 17 + r * 9) % 28); oval(c, f, x, y - h * 0.45, 20, h * 0.45); box(c, f, x - 10, y - h - 5, 20, 15, 3); oval(c, 'rgba(255,255,255,.4)', x - 8, y - h * 0.6, 4, h * 0.2); }
    box(c, '#fff4cc', 420, 78, 160, 92, 4); box(c, '#8ac8ea', 428, 86, 144, 76, 2); oval(c, '#fff', 470 + 14 * Math.sin(t * 0.3), 112, 26, 9); line(c, '#fff4cc', 5, 500, 86, 500, 162);
  },
  sled: (c, t) => {
    fade(c, ['#5a9ad8', '#b8dcf4', '#f0f8ff'], -60, 300); for (const [x, w, h] of [[120, 420, 200], [480, 480, 240], [880, 460, 190]] as const) { shape(c, '#8aa8cc', x - w / 2, 290, x, 290 - h, x + w / 2, 290); shape(c, '#ffffff', x - w * 0.14, 290 - h * 0.72, x, 290 - h, x + w * 0.14, 290 - h * 0.72, x + w * 0.05, 290 - h * 0.62, x - w * 0.04, 290 - h * 0.7); }
    c.fillStyle = '#f4faff'; c.beginPath(); c.moveTo(-60, 200); c.quadraticCurveTo(420, 230, 1060, 330); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); for (let i = 0; i < 8; i++) { const u = (t * 0.5 + i / 8) % 1, x = 1100 - 1240 * u; pine(c, x, 236 + (x > 0 ? x * 0.07 : 0), 0.75 + (i % 3) * 0.14); }
  },
};
export const OUT_FRONT: Record<NewTrip, (c: Ctx, t: number, good: boolean) => void> = {
  karaoke: (c, t, good) => {
    fade(c, ['#2a1648', '#120a24'], 300, 700); box(c, '#ffd05a', -60, 296, 1120, 7, 0); for (let i = 0; i < 22; i++) oval(c, BRIGHT[(i + Math.floor(t * 4)) % 6], -30 + i * 50, 316, 7, 7); mike(c, 452, 236 + 5 * Math.sin(t * 6), 0.35); mike(c, good ? 548 : 560, (good ? 236 : 262) + 5 * Math.sin(t * 6 + 1), good ? -0.35 : -1.1);
    for (let i = 0; i < 9; i++) { const u = (t * 0.4 + i / 9) % 1, x = 330 + ((i * 71) % 340) + 14 * Math.sin(t * 3 + i); c.globalAlpha = Math.sin(u * Math.PI); note(c, x, 230 - 210 * u, good ? 1.2 : 0.8, good ? BRIGHT[i % 6] : '#8a80a0', (good ? 0.4 : 1.4) * Math.sin(t * 4 + i)); c.globalAlpha = 1; } for (let i = 0; i < 12; i++) { const x = 16 + i * 88; oval(c, '#0a0616', x, 384 - 6 * Math.abs(Math.sin(t * 4 + i)), 26, 28); if (good) line(c, '#0a0616', 9, x + 22, 392, x + 34 + 8 * Math.sin(t * 5 + i), 340); }
  },
  wheel: (c, t, good) => { // eure Gondel
    const s = good ? 3 * Math.sin(t * 1.3) : 9 * Math.sin(t * 2.6); at(c, 0, 0, 1, 0, () => { for (const x of [250, 750]) line(c, '#ffd05a', 11, x, -60, x, 300); box(c, '#d8484a', 226, 288 + s, 548, 104, 22); box(c, '#fff4cc', 226, 288 + s, 548, 14, 7); for (let i = 0; i < 8; i++) oval(c, BRIGHT[(i + Math.floor(t * 3)) % 6], 262 + i * 68, 326 + s, 8, 8); for (let i = 0; i < 6; i++) shape(c, '#fff4cc', 264 + i * 80, 386 + s, 304 + i * 80, 350 + s, 344 + i * 80, 386 + s); }); fade(c, ['rgba(26,20,50,0)', 'rgba(26,20,50,.95)'], 392, 700);
    if (good) at(c, 500, 284 + s, 1.1, 0.06 * Math.sin(t * 2), () => { line(c, '#e8d0a8', 5, 0, 40, 0, -10); for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#ffb8dc' : '#ffd0ea', 24 * Math.cos(i * 1.05), -30 + 20 * Math.sin(i * 1.05), 25, 21); oval(c, '#ffe4f4', -6, -36, 20, 16); });
  },
  clay: (c, t, good) => {
    box(c, '#8a5a38', -60, 296, 1120, 18, 0); fade(c, ['#a8744a', '#6a4428'], 314, 700); for (const x of [340, 660]) { oval(c, '#6a6460', x, 366, 84, 18); oval(c, '#9a948c', x, 360, 84, 18); } pot(c, 340, 354, 0.7, 0.12, t); if (good) { pot(c, 660, 354, 0.7, 0, t); for (const [d, f] of [[-20, '#ff7a8a'], [0, '#ffd45e'], [22, '#c890e0']] as const) { line(c, '#4c8c4c', 4, 660 + d * 0.4, 272, 660 + d, 244); oval(c, f, 660 + d, 238, 10, 10); oval(c, '#fff6e2', 660 + d, 238, 4, 4); } }
    else { for (const [d, w, h] of [[-30, 46, 24], [22, 52, 20], [-4, 34, 34]] as const) oval(c, d < 0 ? '#c8785a' : '#d88a68', 664 + d + 3 * Math.sin(t * 5 + d), 340 - h * 0.4, w, h); for (let i = 0; i < 7; i++) { const u = (t * 0.7 + i / 7) % 1; oval(c, '#c8785a', 664 + (i - 3) * 38 * u, 320 - 150 * u * (1 - u) * 2.4, 8, 6); } oval(c, '#c8785a', 628, 196, 12, 8); oval(c, '#c8785a', 590, 160, 7, 7); }
  },
  sled: (c, t, good) => {
    const y = 7 * Math.abs(Math.sin(t * 5)); if (good) { c.strokeStyle = '#8a3a2a'; c.lineWidth = 15; c.beginPath(); c.moveTo(250, 380 - y); c.lineTo(700, 380 - y); c.quadraticCurveTo(792, 376 - y, 776, 300 - y); c.stroke(); box(c, '#d8784a', 256, 296 - y, 470, 24, 8); box(c, '#f0a060', 256, 296 - y, 470, 9, 4); for (const x of [320, 470, 620]) line(c, '#8a3a2a', 13, x, 316 - y, x, 376 - y); line(c, '#c8303c', 5, 770, 306 - y, 632, 276 - y); }
    else { box(c, '#d8784a', 256, 306, 210, 22, 8); at(c, 706, 342, 1, 0.9, () => { box(c, '#d8784a', -90, -10, 180, 20, 8); line(c, '#8a3a2a', 11, -80, 26, 92, 26); }); oval(c, '#ffffff', 606, 330, 140, 56); oval(c, '#f0f6fc', 540, 352, 74, 30); oval(c, '#ffffff', 664, 356, 88, 30); for (const [x, y] of [[548, 262], [640, 252], [676, 280]] as const) oval(c, '#ffffff', x, y, 22, 12); }
    fade(c, ['#ffffff', '#c8dcf0', '#7a9ac0'], 384, 700); for (let i = 0; i < 14; i++) { const u = (t * 0.9 + i / 14) % 1; oval(c, `rgba(255,255,255,${0.95 * (1 - u)})`, 290 - 240 * u + (i % 3) * 18, 388 - 90 * u * (1 - u) * 3 - (i % 4) * 7, 10 + 18 * u, 8 + 14 * u); } for (let i = 0; i < 26; i++) { const u = (t * 0.3 + i * 0.137) % 1; oval(c, '#ffffff', ((i * 97 - t * 90) % 1100 + 1100) % 1100 - 40, -30 + 440 * u, 4, 4); }
  },
};
