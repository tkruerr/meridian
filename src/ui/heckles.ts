// Zwischenfälle bei der Rede an die Nation, gemalt auf den Platz (1000 breit, Rednerkopf bei 500/213, Pult bei 296 bis 352).

import type { HeckleId } from '../sim';
import { box, ease, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const SKIN = '#e8b98c', INK = '#101a2e', GOLD = '#e6b93f', RED = '#e8583f', IVORY = '#f4ead2';
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const eyes = (c: Ctx, y: number, w: number, r: number): void => { for (const d of [-1, 1]) oval(c, INK, d * w, y, r); };
/** Schallwellen in eine Richtung (dir -1 oder 1), oder ringsum. */
const waves = (c: Ctx, x: number, y: number, t: number, col: string, a = -0.6, b = 0.6): void => { for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; c.globalAlpha = 1 - q; c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 18 + 58 * q, a, b); c.stroke(); } c.globalAlpha = 1; };
const bust = (c: Ctx, coat: string, hair: string): void => { c.fillStyle = coat; c.beginPath(); c.moveTo(-34, 90); c.quadraticCurveTo(-36, 26, 0, 24); c.quadraticCurveTo(36, 26, 34, 90); c.fill(); oval(c, SKIN, 0, 0, 21, 25); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -8, 23, 20, 0, Math.PI, 0); c.fill(); };

const ART: Record<HeckleId, (c: Ctx, t: number) => void> = {
  tomato: (c, t) => {
    const f = Math.max(0, Math.min(1, (t - 0.3) / 0.6));
    if (f < 1) { c.save(); c.translate(320 + 180 * f, 420 - 100 * f - 150 * Math.sin(Math.PI * f)); c.rotate(t * 12); oval(c, RED, 0, 0, 17, 15); oval(c, '#4f8f3f', 0, -13, 9, 4); c.restore(); return; }
    const q = ease(t, 0.9, 1.05), run = ease(t, 1, 4);
    c.save(); c.translate(500, 318); c.scale(q, q); for (let i = 0; i < 11; i++) { const a = i * 0.571, r = 30 + 13 * Math.sin(i * 5.3); c.save(); c.rotate(a); oval(c, '#c93a26', r * 0.6, 0, r * 0.6, 7); oval(c, '#c93a26', r + 14, 0, 4.5); c.restore(); }
    oval(c, RED, 0, 0, 29, 25); oval(c, '#ff8a6a', -8, -8, 9, 6); for (const [x, y] of [[8, 4], [-3, 10], [12, -8], [-14, 3]]) oval(c, '#ffd9a0', x, y, 3, 2); oval(c, '#4f8f3f', 6, -20, 11, 4, 0.4);
    for (const [x, l] of [[-16, 26], [2, 40], [17, 20]]) { box(c, RED, x - 3, 10, 6, 10 + l * run, 3); oval(c, RED, x, 20 + l * run, 4.6, 5.6); } c.restore();
  },
  sign: (c, t) => {
    c.save(); c.translate(636, 400); c.rotate(Math.sin(t * 2) * 0.07); box(c, '#8a5a35', -5, -80, 10, 130, 3); box(c, IVORY, -58, -178, 116, 112, 9); c.strokeStyle = GOLD; c.lineWidth = 5; c.strokeRect(-51, -171, 102, 98);
    c.translate(0, -122); c.rotate(Math.PI); oval(c, '#ffd23f', 0, 0, 38); eyes(c, -10, 13, 5); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, 2, 21, 0.35, 2.8); c.stroke(); c.restore();
  },
  pigeon: (c, t) => {
    const q = ease(t, 0.2, 1), nod = Math.sin(t * 5) > 0.3 ? 5 : 0, flap = q < 1 ? Math.sin(t * 30) : 0;
    c.save(); c.translate(566 + 130 * (1 - q), 270 - 130 * (1 - q)); c.scale(-1.15, 1.15);
    line(c, '#d9603c', 3, -4, 18, -5, 30); line(c, '#d9603c', 3, 6, 18, 7, 30); c.fillStyle = '#6f7d92'; c.beginPath(); c.moveTo(-20, 2); c.lineTo(-54, 14); c.lineTo(-50, 22); c.lineTo(-10, 16); c.fill(); oval(c, '#8b99ad', 0, 4, 30, 18, -0.2);
    c.save(); c.translate(-4, 2); c.rotate(-flap * 0.9); oval(c, '#5b687d', -7, 0, 22, 10, -0.15); c.restore(); oval(c, '#5f9c86', 21 + nod, -12, 11, 16, 0.25); oval(c, '#74829a', 25 + nod, -26, 12); oval(c, '#ffb347', 29 + nod, -28, 4); oval(c, INK, 30 + nod, -28, 2); c.fillStyle = '#3b3f4c'; c.beginPath(); c.moveTo(35 + nod, -28); c.lineTo(48 + nod, -23); c.lineTo(35 + nod, -20); c.fill(); c.restore();
  },
  baby: (c, t) => {
    const cry = 0.5 + 0.5 * Math.sin(t * 6); waves(c, 380, 338, t, GOLD, 2.3, 4); waves(c, 380, 338, t, GOLD, -0.8, 0.8);
    c.save(); c.translate(380, 338 + Math.sin(t * 9) * 3); oval(c, '#7fb2c9', 0, 54, 32, 38); line(c, SKIN, 9, -26, 40, -44, 14 + cry * 8); line(c, SKIN, 9, 26, 40, 44, 20 - cry * 8); oval(c, SKIN, 0, 0, 34, 31); oval(c, 'rgba(232,88,63,.45)', -21, 8, 8, 6); oval(c, 'rgba(232,88,63,.45)', 21, 8, 8, 6); line(c, '#7c4a22', 4, -4, -30, 2, -40, 9, -34);
    for (const d of [-1, 1]) { line(c, INK, 3.5, d * 19, -11, d * 9, -5, d * 19, -2); const y = (t * 1.4 + (d > 0 ? 0.5 : 0)) % 1; oval(c, '#8fd0f0', d * (23 + 16 * y), -2 + 34 * y * y, 4, 6); } oval(c, '#7a1f1a', 0, 13, 10, 5 + 7 * cry); oval(c, '#ff9a8a', 0, 17 + 4 * cry, 6, 3); c.restore();
  },
  band: (c, t) => {
    const puff = 1 + 0.12 * Math.max(0, Math.sin(t * 5)); c.save(); c.translate(630, 350); bust(c, '#8c2f39', '#231a18'); box(c, '#8c2f39', -24, -38, 48, 18, 4); box(c, GOLD, -26, -23, 52, 5, 2); eyes(c, -6, 8, 2.6); oval(c, '#f09a80', -14, 7, 8 * puff, 7 * puff); oval(c, '#f09a80', 14, 7, 8 * puff, 7 * puff);
    c.strokeStyle = '#c99a2e'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, 12); c.lineTo(-22, 26); c.quadraticCurveTo(-24, 74, 14, 74); c.quadraticCurveTo(48, 72, 46, 10); c.lineTo(46, -26); c.stroke(); c.save(); c.translate(46, -36); c.scale(puff, puff); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-9, 16); c.quadraticCurveTo(-14, -8, -36, -20); c.lineTo(36, -20); c.quadraticCurveTo(14, -8, 9, 16); c.fill(); oval(c, '#6b4a12', 0, -20, 36, 10); c.restore(); c.restore();
    for (let i = 0; i < 4; i++) { const q = (t * 0.35 + i / 4) % 1, x = 672 - 190 * q + 14 * Math.sin(t * 3 + i * 2), y = 280 - 170 * q; c.globalAlpha = Math.min(1, 3 * (1 - q)); oval(c, IVORY, x, y, 9, 7, -0.4); line(c, IVORY, 3.5, x + 8, y - 2, x + 8, y - 32, x + 20, y - 24); } c.globalAlpha = 1;
  },
  liar: (c, t) => {
    const j = Math.sin(t * 14) * 2; waves(c, 440, 312, t, RED); c.save(); c.translate(366, 330 + j); box(c, '#8a5a35', -44, 90, 88, 60, 3); bust(c, '#4a6b57', '#7c4a22'); eyes(c, -4, 8, 2.8); line(c, INK, 3.5, -14, -16, -4, -11); line(c, INK, 3.5, 14, -16, 4, -11); line(c, '#4a6b57', 13, 26, 52, 42, 14); oval(c, '#7a1f1a', 6, 12, 6, 5);
    c.save(); c.translate(24, 4); c.rotate(-0.25); c.fillStyle = IVORY; c.beginPath(); c.moveTo(-10, -7); c.lineTo(42, -25); c.lineTo(42, 25); c.lineTo(-10, 7); c.fill(); box(c, RED, 38, -28, 9, 56, 4); c.restore(); oval(c, SKIN, 42, 16, 8); line(c, '#4a6b57', 13, -28, 50, -50, -4 + j * 3); oval(c, SKIN, -51, -12 + j * 3, 10); c.restore();
  },
  kid: (c, t) => {
    const q = ease(t, 0.4, 0.9); c.save(); c.translate(622, 384); bust(c, '#5b4a6b', '#7c4a22'); eyes(c, -2, 8, 2.6); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 4, 8, 0.4, 2.7); c.stroke();
    c.translate(0, -66); line(c, '#3f6fb0', 13, -13, 38, -20, 78); line(c, '#3f6fb0', 13, 13, 38, 20, 78); box(c, '#e6b93f', -20, 8, 40, 40, 12); const w = Math.sin(t * 7) * 7; line(c, GOLD, 11, 16, 20, 36, -6); line(c, SKIN, 9, 36, -6, 38 + w, -34); oval(c, SKIN, 0, -10, 22, 21); oval(c, '#c98a4c', 0, -25, 21, 10); for (const d of [-1, 1]) oval(c, '#c98a4c', d * 25, -14, 8, 10); eyes(c, -10, 8, 3.2); oval(c, '#7a1f1a', 0, 2, 5, 4 + 2 * Math.sin(t * 8));
    c.translate(-34, -104); c.scale(0.85 * q, 0.85 * q); c.fillStyle = IVORY; c.beginPath(); c.roundRect(-46, -42, 92, 78, 22); c.fill(); c.beginPath(); c.moveTo(2, 32); c.lineTo(34, 66); c.lineTo(34, 28); c.fill(); oval(c, INK, 0, -3, 27); oval(c, '#fff', 0, -3, 22); line(c, INK, 4, 0, -3, 15 * Math.sin(t * 4), -3 - 15 * Math.cos(t * 4)); line(c, RED, 4, 0, -3, 10 * Math.sin(t * 0.7), -3 - 10 * Math.cos(t * 0.7)); c.restore();
  },
  rain: (c, t) => {
    const q = ease(t, 0, 1.2); c.fillStyle = `rgba(12,20,40,${0.42 * q})`; c.fillRect(-200, -200, 1400, 1000); c.globalAlpha = q;
    for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#3a4258' : '#4b546c', 60 + i * 112 + 10 * Math.sin(t * 0.6 + i), 46 + 16 * (i % 3), 100, 40);
    c.strokeStyle = 'rgba(175,210,240,.6)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 150; i++) { const x = (i * 137.5) % 1060 - 20, y = ((i * 71.3 + t * 900) % 520) + 60; c.moveTo(x, y); c.lineTo(x - 7, y + 26); } c.stroke();
    for (let i = 0; i < 6; i++) { const w = (t * 1.6 + i / 6) % 1; oval(c, `rgba(200,225,245,${1 - w})`, 500 + (i - 2.5) * 16, 296 - 12 * Math.sin(Math.PI * w), 3); } c.globalAlpha = 1;
  },
  phone: (c, t) => {
    const b = Math.sin(t * 34) * 3 * (Math.sin(t * 3) > -0.2 ? 1 : 0); c.save(); c.translate(622, 384); bust(c, '#4e7a86', '#2c2430'); eyes(c, -2, 8, 3.4); oval(c, '#7a1f1a', 0, 10, 5, 6); line(c, '#4e7a86', 12, 28, 44, 44, 8); oval(c, SKIN, 44, 2, 8); c.translate(44 + b, -30); c.rotate(b * 0.03); box(c, INK, -20, -40, 40, 70, 8); box(c, '#8fe0b8', -15, -33, 30, 50, 3); oval(c, SKIN, 0, -10, 9, 10); oval(c, '#d8d4cc', 0, -18, 10, 6); c.restore(); waves(c, 666, 346, t, GOLD, -0.9, 0.5); waves(c, 666, 346, t, GOLD, 2.6, 4);
  },
  snore: (c, t) => {
    const u = 0.5 + 0.5 * Math.sin(t * 2.2); c.save(); c.translate(384, 372); c.rotate(-0.22); bust(c, '#7a5a86', '#d8d4cc'); for (const d of [-1, 1]) line(c, INK, 3, d * 12, -3, d * 5, -1); oval(c, '#7a1f1a', 0, 11, 5 + 4 * u, 3 + 6 * u); oval(c, 'rgba(190,230,250,.75)', 10, 6, 5 + 9 * u); c.restore(); for (let i = 0; i < 4; i++) { const q = (t * 0.3 + i / 4) % 1; c.globalAlpha = Math.min(1, 3 * (1 - q)); c.fillStyle = IVORY; c.font = `800 ${22 + 34 * q}px sans-serif`; c.textAlign = 'center'; c.fillText('Z', 370 + 40 * Math.sin(q * 5), 330 - 170 * q); } c.globalAlpha = 1;
  },
  goose: (c, t) => {
    const q = ease(t, 0.2, 1.2), w = Math.sin(t * 8) * 4; c.save(); c.translate(548 + 78 * q, 392 - 6 * Math.abs(Math.sin(t * 8))); for (const d of [-7, 7]) line(c, '#f09a3c', 5, d, 20, d + w * (d > 0 ? 1 : -1), 40); poly(c, '#e8ecf2', -34, -4, -56, -22, -30, -20); oval(c, '#f8fafc', 0, 0, 38, 24, -0.1); oval(c, '#d8e0ea', -6, 0, 22, 13, -0.2); line(c, '#f8fafc', 15, 26, -8, 34, -54); oval(c, '#f8fafc', 36, -62, 15, 13); poly(c, '#f09a3c', 46, -68, 68, -60, 46, -53); oval(c, INK, 39, -66, 2.8); for (let i = 0; i < 3; i++) { c.save(); c.translate(64, -54); c.rotate(-0.3 + i * 0.34 + 0.08 * Math.sin(t * 9 + i)); box(c, '#fffdf4', -4, 0, 30, 42, 1); for (let k = 0; k < 4; k++) box(c, '#8a8498', 0, 8 + k * 8, 20, 2.4, 0); c.restore(); } c.restore(); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.save(); c.translate(520 + 90 * u + i * 8, 270 + 120 * u); c.rotate(t * 2 + i); box(c, '#fffdf4', -10, -13, 20, 26, 1); c.restore(); }
  },
  ice: (c, t) => {
    const q = ease(t, 0, 1.2); c.save(); c.translate(616 + 240 * (1 - q), 398 + Math.abs(Math.sin(t * 9)) * -2); box(c, '#f4b8c8', -74, -84, 148, 84, 12); box(c, '#fff4f0', -74, -40, 148, 12, 0); box(c, '#5a3a4a', -58, -74, 76, 32, 3); for (let i = 0; i < 6; i++) poly(c, i % 2 ? '#fff' : RED, -64 + i * 15, -84, -49 + i * 15, -84, -51 + i * 15, -64, -66 + i * 15, -64); box(c, '#bfe4f0', 30, -74, 36, 32, 5); for (const x of [-44, 44]) { oval(c, INK, x, 2, 17); oval(c, '#8a8690', x, 2, 7); } poly(c, '#d8a058', -18, -112, 18, -112, 0, -84); oval(c, '#fff0c8', -10, -118, 14); oval(c, '#f08aa8', 10, -118, 14); oval(c, '#8a5a3c', 0, -134, 14); c.restore(); waves(c, 616 + 240 * (1 - q), 262, t, GOLD, -2.6, -0.5);
  },
  mic: (c, t) => {
    const z = Math.sin(t * 13) > 0.1; c.strokeStyle = '#1c1822'; c.lineWidth = 7; c.beginPath(); c.moveTo(500, 352); c.quadraticCurveTo(560, 400, 606, 372); c.stroke(); c.beginPath(); c.moveTo(648, 360); c.quadraticCurveTo(690, 372, 720, 410); c.stroke(); box(c, '#2a2438', 598, 360, 18, 20, 3); box(c, '#2a2438', 640, 350, 18, 20, 3); for (const d of [0, 9]) line(c, '#d8dce4', 3, 640, 355 + d, 628, 357 + d); if (z) { line(c, '#ffe45e', 5, 618, 366, 624, 352, 630, 368, 640, 350); for (let i = 0; i < 5; i++) line(c, '#fff4b0', 3, 628 + 16 * Math.cos(i * 1.26 + t), 358 + 16 * Math.sin(i * 1.26 + t), 628 + 28 * Math.cos(i * 1.26 + t), 358 + 28 * Math.sin(i * 1.26 + t)); }
    c.save(); c.translate(500, 274); c.scale(0.8, 0.8); for (const d of [-1, 1]) line(c, RED, 9, -24 * d, -24, 24 * d, 24); c.restore();
  },
  bride: (c, t) => {
    const q = ease(t, 0, 1.6), x = 640 - 20 * q; for (const [d, coat] of [[-1, '#2a2a3a'], [1, '#fffdf8']] as const) { c.save(); c.translate(x + d * 34 + 90 * (1 - q), 376 - 5 * Math.abs(Math.sin(t * 4 + d))); if (d > 0) { poly(c, 'rgba(255,255,255,.75)', -22, -18, 22, -18, 44, 88, -40, 88); } bust(c, coat, d > 0 ? '#c8a060' : '#4a3028'); eyes(c, -2, 8, 2.8); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 4, 8, 0.4, 2.7); c.stroke(); if (d > 0) { for (let i = 0; i < 5; i++) oval(c, i % 2 ? '#f8c0d0' : '#fff', -16 + i * 8, -24, 5.5); for (let i = 0; i < 6; i++) oval(c, ['#f08aa8', '#fff', '#e8583f'][i % 3], -34 + (i % 3) * 11, 52 + ((i / 3) | 0) * 9, 7); } else { poly(c, '#fff', -8, 26, 8, 26, 0, 46); poly(c, RED, -9, 28, 9, 38, 9, 28, -9, 38); } c.restore(); }
    for (let i = 0; i < 14; i++) { const u = (t * 0.5 + i / 14) % 1; c.globalAlpha = 1 - u * 0.6; oval(c, ['#f8c0d0', '#fff', GOLD][i % 3], 540 + ((i * 47) % 200), 250 + 150 * u, 5, 3.4, i); } c.globalAlpha = 1;
  },
};
export function drawHeckle(c: Ctx, id: HeckleId, t: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[id](c, t); c.restore(); }
