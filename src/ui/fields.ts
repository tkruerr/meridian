// Was auf dem Schlachtfeld heute anders ist, gemalt über die beiden Heere (1000 breit, Feld von 262 bis 430).

import type { FieldId } from '../sim';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const INK = '#101a2e', IVORY = '#f4ead2';
const rnd = (n: number): number => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
function cow(c: Ctx, t: number, id: number): void {
  const step = Math.sin(t * 3 + id) * 4, chew = Math.sin(t * 5 + id * 2);
  for (const [x, d] of [[-24, 1], [-14, -1], [14, 1], [24, -1]]) line(c, '#d8cdbb', 6, x, -20, x + step * d, 2);
  c.fillStyle = IVORY; c.beginPath(); c.roundRect(-34, -46, 68, 32, 14); c.fill(); oval(c, '#3a2a26', -14, -36, 13, 8, 0.3); oval(c, '#3a2a26', 14, -26, 10, 7, -0.4); oval(c, '#f2a9a0', -16, -14, 8, 5);
  line(c, '#d8cdbb', 3, -33, -40, -42, -22 + step); c.save(); c.translate(42, -46 + chew); oval(c, IVORY, 0, 0, 13, 11, 0.3); oval(c, '#f2a9a0', 9, 5, 7.5, 6); oval(c, INK, 0, -3, 2.2); oval(c, '#3a2a26', -9, -8, 7, 4, 0.5); line(c, '#cdb98a', 3, -3, -10, -1, -17); line(c, '#cdb98a', 3, 4, -9, 8, -16); c.restore();
  oval(c, '#e6b93f', 33, -28, 4, 5);
}
const ART: Record<FieldId, (c: Ctx, t: number) => void> = {
  fog: (c, t) => { for (let i = 0; i < 26; i++) { const x = ((rnd(i) * 1400 + t * (14 + 16 * rnd(i + 5))) % 1400) - 200, y = 270 + 170 * rnd(i * 3.3); c.save(); c.translate(x, y); c.scale(3.2, 0.7); glow(c, `rgba(214,206,212,${0.3 + 0.25 * rnd(i + 9)})`, 0, 0, 74 + 40 * rnd(i * 7)); c.restore(); } },
  mud: (c, t) => {
    for (let i = 0; i < 16; i++) { const x = 90 + 850 * rnd(i * 2.7), y = 330 + 100 * rnd(i * 5.1); oval(c, '#3a2520', x, y, 44 + 30 * rnd(i), 8 + 5 * rnd(i + 2)); oval(c, 'rgba(240,176,111,.35)', x - 8, y - 2, 22, 2.4); const q = (t * 0.8 + rnd(i * 9)) % 1; c.strokeStyle = `rgba(250,220,190,${0.5 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 30 * q, 6 * q, 0, 0, 7); c.stroke(); }
    c.save(); c.translate(400, 408); c.rotate(-0.16); box(c, '#15131f', -50, -34, 100, 26, 8); box(c, '#15131f', -20, -56, 46, 26, 7); line(c, '#15131f', 7, 24, -46, 78, -54); c.restore(); oval(c, '#3a2520', 400, 406, 78, 13); for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i / 6) % 1; oval(c, '#4a2f28', 344 - 60 * q, 398 - 70 * Math.sin(Math.PI * q) * (0.5 + rnd(i)), 5); }
    c.strokeStyle = 'rgba(190,205,225,.38)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 110; i++) { const x = (i * 137.5) % 1040 - 20, y = (i * 71.3 + t * 800) % 520; c.moveTo(x, y); c.lineTo(x - 6, y + 22); } c.stroke();
  },
  snow: (c, t) => {
    const g = c.createLinearGradient(0, 236, 0, 330); g.addColorStop(0, 'rgba(228,238,250,0)'); g.addColorStop(1, 'rgba(228,238,250,.38)'); c.fillStyle = g; c.fillRect(-200, 236, 1400, 330); for (let i = 0; i < 22; i++) oval(c, 'rgba(240,246,255,.55)', 1000 * rnd(i * 1.9), 300 + 130 * rnd(i * 4.4), 60 + 50 * rnd(i), 6 + 5 * rnd(i + 1));
    for (let i = 0; i < 130; i++) oval(c, `rgba(255,255,255,${0.5 + 0.5 * rnd(i)})`, (rnd(i * 3.1) * 1100 + 26 * Math.sin(t * 0.8 + i)) % 1040 - 20, (rnd(i * 7.7) * 560 + t * (36 + 40 * rnd(i))) % 560, 1.8 + 2.6 * rnd(i * 5));
  },
  cows: (c, t) => { for (const [x, y, k, id] of [[395, 338, 0.95, 1], [545, 330, 0.9, 2], [470, 372, 1.25, 3], [640, 380, 1.2, 4], [350, 398, 1.35, 5]]) { c.save(); c.translate(x + ((t * 7) % 60), y); if (id === 4) c.scale(-1, 1); c.scale(k, k); oval(c, 'rgba(10,8,20,.4)', 0, 3, 40, 6); cow(c, t, id); c.restore(); } },
  map: (c, t) => {
    const q = ease(t, 0.2, 1.6), step = q < 1 ? Math.sin(t * 9) * 8 : 0; c.save(); c.translate(560 - 60 * q, 400); c.scale(1.5, 1.5); oval(c, 'rgba(10,8,20,.45)', 0, 2, 20, 4); line(c, '#4c5a46', 8, 0, -34, -7 - step, 0); line(c, '#4c5a46', 8, 0, -34, 7 + step, 0); box(c, '#66775c', -11, -66, 22, 36, 7); line(c, '#66775c', 7, -9, -61, -22, -92); line(c, '#66775c', 7, 9, -61, 22, -92); oval(c, '#e8b98c', -22, -95, 5); oval(c, '#e8b98c', 22, -95, 5); oval(c, '#e8b98c', 0, -77, 10, 11); oval(c, '#7c4a22', 0, -84, 10, 5); for (const d of [-1, 1]) oval(c, INK, d * 3.6, -77, 1.3);
    c.save(); c.translate(24, -112); c.rotate(0.08 * Math.sin(t * 3)); box(c, '#efdcae', -30, -24, 60, 42, 2); line(c, '#7fb2c9', 4, -28, 6, -10, -4, 8, 8, 28, -4); for (const [x, y] of [[-16, -12], [6, -14], [18, 8]]) { line(c, '#e8583f', 3, x - 4, y - 4, x + 4, y + 4); line(c, '#e8583f', 3, x + 4, y - 4, x - 4, y + 4); } c.restore(); c.restore();
  },
  song: (c, t) => { glow(c, 'rgba(255,214,130,.32)', 380, 330, 230); for (let i = 0; i < 9; i++) { const q = (t * 0.22 + i / 9) % 1, x = 340 + 38 * (i % 5) + 90 * q + 14 * Math.sin(t * 2 + i), y = 330 - 230 * q, k = 0.8 + 0.5 * rnd(i); c.save(); c.globalAlpha = Math.min(1, 5 * q, 3 * (1 - q)); c.translate(x, y); c.scale(k, k); oval(c, IVORY, 0, 0, 10, 7.5, -0.4); if (i % 2) line(c, IVORY, 4, 9, -2, 9, -38, 22, -28); else { oval(c, IVORY, 28, -5, 10, 7.5, -0.4); line(c, IVORY, 4, 9, -2, 9, -38, 37, -43, 37, -7); } c.restore(); } },
  bridge: (c, t) => {
    const w = Math.sin(t * 2.4) * 5; c.translate(-20, -98); c.scale(1.35, 1.25); c.fillStyle = '#2c4a66'; c.beginPath(); c.moveTo(318, 562); c.quadraticCurveTo(372, 430, 336, 372); c.quadraticCurveTo(330, 330, 352, 290); c.lineTo(400, 290); c.quadraticCurveTo(396, 330, 424, 372); c.quadraticCurveTo(500, 430, 520, 562); c.fill(); for (let i = 0; i < 7; i++) { const q = (t * 0.3 + i / 7) % 1; line(c, `rgba(190,220,240,${0.6 * (1 - q)})`, 3, 360 + 10 * q, 310 + 120 * q, 392 + 22 * q, 312 + 120 * q); }
    for (const x of [318, 440]) { line(c, '#6b4528', 9, x, 400, x, 322); } for (const y of [334, 356]) { c.strokeStyle = '#c9a46a'; c.lineWidth = 3; c.beginPath(); c.moveTo(318, y - 8); c.quadraticCurveTo(379, y + 20 + w, 440, y - 8); c.stroke(); }
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 322 + 114 * u, y = 380 + (34 + w) * 4 * u * (1 - u) * 0.6; c.save(); c.translate(x, y); c.rotate((0.5 - u) * 0.6 + Math.sin(t * 5 + i) * 0.06 + (i === 5 ? 0.5 : 0)); box(c, i % 2 ? '#8a5a35' : '#9c6a40', -6, -4, 12, 26, 2); c.restore(); } const f = (t * 0.5) % 1; c.save(); c.translate(400, 410 + 80 * f); c.rotate(f * 5); c.globalAlpha = 1 - f; box(c, '#9c6a40', -5, -12, 10, 24, 2); c.restore();
  },
  sun: (c, t) => {
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 'rgba(255,214,120,.75)', 150, 120, 420); c.translate(-80, 20); for (let i = 0; i < 14; i++) { const a = -0.1 + i * 0.075 + 0.03 * Math.sin(t + i); c.fillStyle = `rgba(255,220,140,${0.07 + 0.05 * Math.sin(t * 1.4 + i * 2)})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(1700 * Math.cos(a), 1700 * Math.sin(a)); c.lineTo(1700 * Math.cos(a + 0.05), 1700 * Math.sin(a + 0.05)); c.fill(); } c.restore();
  },
};
export function drawField(c: Ctx, id: FieldId, t: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[id](c, t); c.restore(); }
