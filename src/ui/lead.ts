// Bleigießen an Silvester: Kerze, Löffel und Wasserschale, dann schwimmt der Klumpen im Kerzenlicht (1000 breit).

import type { OmenId } from '../sim';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const poly = (c: Ctx, ...p: number[]): void => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
/** Umrisse der acht Deutungen, je etwa 120 breit um den Nullpunkt. */
const SHAPE: Record<OmenId, (c: Ctx) => void> = {
  crown: (c) => poly(c, -58, 36, -66, -30, -34, 0, 0, -48, 34, 0, 66, -30, 58, 36),
  bread: (c) => { c.beginPath(); c.ellipse(0, 4, 68, 38, 0, 0, 7); },
  sword: (c) => poly(c, -74, 0, -50, -7, -50, -26, -38, -26, -38, -9, 62, -7, 80, 0, 62, 7, -38, 9, -38, 26, -50, 26, -50, 7),
  star: (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 25 : 60, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.closePath(); },
  heart: (c) => { c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-92, -8, -52, -66, 0, -24); c.bezierCurveTo(52, -66, 92, -8, 0, 50); },
  house: (c) => poly(c, -46, 44, -46, -6, -62, -6, 0, -54, 24, -36, 24, -52, 38, -52, 38, -25, 62, -6, 46, -6, 46, 44),
  dove: (c) => { c.beginPath(); c.moveTo(70, -16); c.quadraticCurveTo(52, -36, 36, -20); c.quadraticCurveTo(20, -8, 6, -14); c.quadraticCurveTo(-8, -62, -44, -60); c.quadraticCurveTo(-34, -28, -30, -4); c.lineTo(-74, 2); c.lineTo(-68, 22); c.quadraticCurveTo(-20, 46, 24, 24); c.quadraticCurveTo(52, 8, 54, -12); c.closePath(); },
  clover: (c) => { c.beginPath(); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = 27 * Math.cos(a), y = 27 * Math.sin(a) - 6; c.moveTo(x + 25, y); c.arc(x, y, 25, 0, 7); } c.moveTo(-3, 0); c.lineTo(8, 0); c.lineTo(22, 60); c.lineTo(12, 62); c.closePath(); },
};
const DETAIL: Partial<Record<OmenId, (c: Ctx) => void>> = {
  crown: (c) => { for (const x of [-34, 0, 34]) oval(c, 'rgba(255,255,255,.8)', x, 22, 5); }, bread: (c) => { for (const x of [-30, 0, 30]) line(c, 'rgba(60,70,90,.6)', 5, x - 10, 16, x + 10, -14); },
  house: (c) => { box(c, 'rgba(60,70,90,.55)', -10, 14, 20, 30, 2); box(c, 'rgba(255,220,140,.9)', -34, 2, 15, 15, 2); box(c, 'rgba(255,220,140,.9)', 19, 2, 15, 15, 2); }, dove: (c) => { oval(c, '#2a3040', 48, -20, 3); line(c, '#6fa05a', 3, 70, -14, 88, -4); oval(c, '#6fa05a', 82, -12, 7, 3, 0.5); },
};
/** Der noch undeutliche Klumpen: ein Fleck, der seine Form leicht verändert. */
const blot = (c: Ctx, t: number): void => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 46 + 11 * Math.sin(a * 3 + 0.8) + 8 * Math.sin(a * 5 + 2 + t * 0.6) + 5 * Math.sin(a * 2 - t * 0.9); c.lineTo(r * 1.15 * Math.cos(a), r * 0.86 * Math.sin(a)); } c.closePath(); };
export function drawLead(c: Ctx, id: OmenId | undefined, t: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  const wall = c.createLinearGradient(0, 0, 0, 400); wall.addColorStop(0, '#0a0f22'); wall.addColorStop(1, '#2a2038'); c.fillStyle = wall; c.fillRect(-200, -200, 1400, 620);
  // Fenster mit Feuerwerk in der Ferne
  box(c, '#1a1426', 368, 26, 264, 214, 8); const sky = c.createLinearGradient(0, 34, 0, 232); sky.addColorStop(0, '#0b1433'); sky.addColorStop(1, '#343a72'); c.save(); c.beginPath(); c.roundRect(378, 36, 244, 194, 4); c.clip(); c.fillStyle = sky; c.fillRect(378, 36, 244, 194);
  for (let i = 0; i < 6; i++) { const p = 2.4 + i * 0.37, n = Math.floor(t / p + i * 0.41), q = (t / p + i * 0.41) % 1, x = 398 + ((i * 53 + n * 87) % 204), y = 66 + ((i * 31 + n * 47) % 80), col = ['255,216,107', '255,122,85', '143,211,255', '199,162,255'][(i + n) % 4], r = 38 * (1 - (1 - q) ** 3); for (let j = 0; j < 14; j++) { const a = j * 0.449; oval(c, `rgba(${col},${1 - q})`, x + r * Math.cos(a), y + r * Math.sin(a) + 12 * q * q, 2.2); } }
  for (let i = 0; i < 9; i++) box(c, '#0c1024', 374 + i * 29, 190 - ((i * 37) % 28), 26, 80, 1); c.restore(); line(c, '#1a1426', 7, 500, 36, 500, 230); line(c, '#1a1426', 7, 378, 128, 622, 128);
  // Tisch
  const wood = c.createLinearGradient(0, 330, 0, 570); wood.addColorStop(0, '#6a4128'); wood.addColorStop(1, '#2a1710'); c.fillStyle = wood; c.fillRect(-200, 336, 1400, 400); for (let i = 0; i < 7; i++) line(c, 'rgba(30,14,8,.35)', 2, -200, 352 + i * i * 6, 1200, 352 + i * i * 6);
  const f = 1 + 0.07 * Math.sin(t * 11) + 0.05 * Math.sin(t * 17); glow(c, `rgba(255,186,90,${0.42 * f})`, 640, 282, 330);
  // Wasserschale von oben gesehen
  oval(c, 'rgba(10,5,4,.5)', 492, 376, 190, 56); oval(c, '#b9c6d4', 480, 344, 180, 62); oval(c, '#7f8da0', 480, 346, 170, 56); oval(c, '#21486b', 480, 350, 160, 50); oval(c, 'rgba(255,196,110,.3)', 548, 338, 60, 15);
  for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; c.strokeStyle = `rgba(200,228,250,${0.4 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(480, 348, 60 + 95 * q, 18 + 30 * q, 0, 0, 7); c.stroke(); }
  // Dampf
  if (!id) for (let i = 0; i < 6; i++) { const q = (t * 0.28 + i / 6) % 1; oval(c, `rgba(225,235,248,${0.16 * (1 - q)})`, 480 + 40 * Math.sin(i * 2 + t * 0.7), 322 - 130 * q, 22 + 34 * q); }
  // Kerze und Löffel
  oval(c, '#c99a2e', 686, 384, 44, 12); box(c, '#f4ead2', 670, 300, 32, 84, 5); oval(c, '#fff8e6', 686, 301, 16, 5); c.fillStyle = '#ffb545'; c.beginPath(); c.moveTo(686, 238 - 9 * f); c.quadraticCurveTo(706, 278, 686, 296); c.quadraticCurveTo(666, 278, 686, 238 - 9 * f); c.fill(); oval(c, '#fff6d6', 686, 282, 5, 11);
  line(c, '#8f9bad', 8, 400, 424, 262, 446); oval(c, '#aab6c6', 418, 420, 30, 12, -0.15); oval(c, '#6f7b8e', 418, 419, 22, 7, -0.15);
  // Der Klumpen, gedeutet hebt er sich aus dem Wasser
  const q = id ? ease(t, 0, 1.1) : 0, fall = id ? 1 : ease(t, 0.2, 0.8); c.save(); c.translate(480, 346 - 116 * q - 130 * (1 - fall) + 3 * Math.sin(t * 1.4)); c.rotate(0.05 * Math.sin(t * 0.9)); const k = 1 + 0.45 * q; c.scale(k, k * (0.55 + 0.45 * q));
  if (id) { glow(c, `rgba(255,226,150,${0.6 * q})`, 0, 0, 150); }
  const m = c.createLinearGradient(-60, -60, 60, 60); m.addColorStop(0, '#f6f9fd'); m.addColorStop(0.45, '#aeb9c9'); m.addColorStop(0.6, '#8390a4'); m.addColorStop(1, '#dbe3ec'); c.fillStyle = m; c.strokeStyle = 'rgba(40,50,70,.65)'; c.lineWidth = 3; if (id) SHAPE[id](c); else blot(c, t); c.fill(); if (id !== 'clover') c.stroke(); if (id) DETAIL[id]?.(c); else { oval(c, 'rgba(255,255,255,.75)', -18, -16, 13, 6, -0.5); oval(c, 'rgba(60,70,90,.3)', 16, 10, 15, 8, 0.4); }
  c.restore();
  if (id) for (let i = 0; i < 14; i++) { const a = i * 0.449 + t * 0.3, r = 108 + 12 * Math.sin(t * 2 + i), s = 2.5 + 2 * Math.sin(t * 5 + i * 1.7); if (s > 1.4) oval(c, `rgba(255,236,170,${0.9 * q})`, 480 + r * Math.cos(a) * 1.15, 230 + r * Math.sin(a) * 0.86, s, s); }
  c.restore();
}
