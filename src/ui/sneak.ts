// Befreiung bei Nacht: der Weg ins Gefängnis, gemalt auf die Bühne (1000 breit, das Handy zeigt nur etwa 311 bis 689, Boden bei 398).

import type { SneakAct, SneakId } from '../sim';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** way: so sähe eine Antwort aus, für die Bilderwand vor der Wahl */
export interface SneakShot { id: SneakId; done?: 'good' | 'ok' | 'bad'; way?: SneakAct }
const INK = '#0b1220', IVORY = '#f4ead2', GOLD = '#e6b93f', RED = '#ff5a44', SKIN = '#e8b98c', COAT = '#6c7a4c', FLOOR = 398;
/** Jemand aus dem Trupp, geduckt und ganz in Schwarz. */
function scout(c: Ctx, x: number, y: number, i: number, t: number, go: number): void {
  const step = Math.sin(t * 9 + i * 2) * 9 * go, bob = Math.abs(Math.sin(t * (go ? 9 : 1.6) + i)) * (go ? 5 : 1.5), look = Math.sin(t * 0.9 + i * 2.1) > 0.4 ? -2 : 2;
  c.save(); c.translate(x, y - bob); oval(c, 'rgba(0,0,0,.4)', 0, bob, 30, 6); line(c, '#0a101d', 13, -4, -32, -12 - step, -4); line(c, '#0a101d', 13, 6, -32, 12 + step, -4);
  oval(c, '#8fa6cc', -4, -51, 21, 28, 0.28); oval(c, '#111a2c', -2, -50, 21, 28, 0.28); box(c, '#5d7352', -30, -72, 20, 34, 7); line(c, '#111a2c', 10, 6, -60, 26, -46 + step * 0.4); oval(c, SKIN, 28, -46 + step * 0.4, 5);
  oval(c, '#8fa6cc', 8, -89, 20, 20); oval(c, '#111a2c', 10, -88, 20, 20); box(c, SKIN, 6, -96, 24, 12, 6); for (const d of [12, 23]) { oval(c, '#fff', d, -90, 4, t % 3.1 < 0.12 ? 0.6 : 4.4); oval(c, INK, d + look * 0.6, -90, 2); }
  line(c, ['#d9483a', '#5fa8d8', GOLD][i], 5, -8, -99, 28, -99); line(c, ['#d9483a', '#5fa8d8', GOLD][i], 4, -8, -99, -20, -92 + Math.sin(t * 5 + i) * 4); c.restore();
}
function guard(c: Ctx, x: number, y: number, k: number, awake: boolean, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, 1); box(c, COAT, -23, -84, 46, 60, 12); for (const q of [-70, -56]) oval(c, GOLD, 4, q, 2.6); box(c, SKIN, -5, -94, 12, 14, 3);
  c.save(); if (!awake) { c.translate(4, -86); c.rotate(0.32 + 0.05 * Math.sin(t * 1.6)); c.translate(-4, 86); } oval(c, SKIN, 2, -108, 19, 21);
  if (awake) for (const d of [4, 14]) { oval(c, '#fff', d, -110, 4, 4.6); oval(c, INK, d + 1, -109, 2.2); } else for (const d of [3, 14]) line(c, INK, 2.6, d - 4, -108, d, -106, d + 4, -108);
  line(c, '#5a3320', 5, 2, -98, 18, -99); box(c, '#4a5636', -20, -134, 42, 20, 6); box(c, '#2e361f', -6, -118, 38, 6, 3); oval(c, GOLD, 4, -125, 4); c.restore(); c.restore();
}
const ART: Record<SneakId, (c: Ctx, t: number) => void> = {
  dog: (c, t) => {
    c.fillStyle = '#7a4a2c'; c.beginPath(); c.moveTo(572, FLOOR); c.lineTo(572, 306); c.lineTo(632, 262); c.lineTo(692, 306); c.lineTo(692, FLOOR); c.fill(); line(c, '#c0563c', 13, 562, 312, 632, 260, 702, 312); c.fillStyle = INK; c.beginPath(); c.roundRect(602, 322, 60, 80, [30, 30, 0, 0]); c.fill();
    const wag = Math.sin(t * 6) * 10, p = Math.sin(t * 2.2) * 2; c.save(); c.translate(558, FLOOR); line(c, '#c9a15f', 9, 34, -22, 52, -44 + wag * 0.5); oval(c, '#c9a15f', 14, -30, 30, 30); line(c, '#c9a15f', 14, -8, -36, -8, -5); line(c, '#c9a15f', 14, 12, -30, 12, -5); oval(c, '#c9a15f', -8, -76 + p, 27, 24); oval(c, '#ecd7ae', -20, -67 + p, 17, 12); oval(c, INK, -34, -72 + p, 6, 5);
    for (const d of [-14, 4]) { oval(c, '#fff', d, -82 + p, 5.4); oval(c, INK, d - 2, -81 + p, 2.8); } line(c, '#8a6434', 13, 14, -92 + p, 24, -70 + p); line(c, '#8a6434', 13, -20, -98 + p, -28, -88 + p); line(c, '#d9483a', 6, -22, -54, 8, -52); oval(c, GOLD, -8, -48, 5); oval(c, '#ef8f8a', -24, -53 + p, 5, 8 + Math.sin(t * 9) * 2); c.restore();
  },
  snore: (c, t) => {
    box(c, '#6b4528', 566, 330, 66, 9, 2); for (const x of [570, 622]) box(c, '#6b4528', x, 338, 7, 60, 2); box(c, '#6b4528', 624, 262, 8, 76, 2); line(c, '#3f4a2c', 17, 600, 324, 562, 330, 556, 392); line(c, '#3f4a2c', 17, 606, 324, 576, 334, 572, 392); guard(c, 600, 352, -1, false, t); line(c, COAT, 13, 588, 284, 578, 312, 596, 318); oval(c, INK, 550, 394, 15, 6); oval(c, INK, 566, 394, 15, 6); line(c, '#8b96a4', 6, 646, 394, 640, 284);
    c.fillStyle = IVORY; for (let i = 0; i < 3; i++) { const q = (t * 0.32 + i / 3) % 1; c.globalAlpha = Math.min(1, 4 * q, 2.5 * (1 - q)); c.font = `700 ${20 + 24 * q}px Georgia, serif`; c.fillText('Z', 560 - 34 * q + 8 * Math.sin(q * 8), 236 - 90 * q); } c.globalAlpha = 1;
  },
  lamp: (c, t) => {
    const a = Math.sin(t * 0.9), gx = 520 + 130 * a; for (const x of [612, 668]) line(c, '#38445a', 9, x, FLOOR, x + (x < 640 ? 10 : -10), 206); for (const y of [360, 310, 260]) line(c, '#38445a', 5, 614, y, 666, y - 30); box(c, '#4b5a74', 596, 148, 88, 60, 4); box(c, '#ffd98a', 606, 158, 68, 26, 2); c.fillStyle = '#2a3448'; c.beginPath(); c.moveTo(586, 150); c.lineTo(640, 116); c.lineTo(694, 150); c.fill();
    c.fillStyle = 'rgba(255,240,180,.34)'; c.beginPath(); c.moveTo(606, 192); c.lineTo(606, 206); c.lineTo(gx + 70, FLOOR + 14); c.lineTo(gx - 70, FLOOR + 14); c.fill(); oval(c, 'rgba(255,244,200,.55)', gx, FLOOR + 8, 72, 15); oval(c, '#fffbe6', 604, 199, 13); glow(c, 'rgba(255,240,180,.8)', 604, 199, 52);
  },
  cards: (c, t) => {
    glow(c, 'rgba(255,196,96,.5)', 592, 262, 170); guard(c, 540, 372, 1, true, t); guard(c, 652, 372, -1, true, t + 1); box(c, '#6b4528', 536, 322, 122, 11, 3); box(c, '#543520', 588, 332, 16, 66, 2); const up = Math.max(0, Math.sin(t * 2)) * 16;
    line(c, COAT, 12, 552, 300, 572, 312 - up); line(c, COAT, 12, 640, 300, 622, 312); for (let i = 0; i < 3; i++) { c.save(); c.translate(576 + i * 8, 306 - up); c.rotate(-0.3 + i * 0.3); box(c, IVORY, -7, -24, 14, 22, 2); oval(c, '#d9483a', 0, -13, 3); c.restore(); } for (let i = 0; i < 3; i++) { c.save(); c.translate(604 + i * 8, 306); c.rotate(-0.3 + i * 0.3); box(c, '#5fa8d8', -7, -24, 14, 22, 2); c.restore(); }
    line(c, '#8b96a4', 3, 596, 60, 596, 176); box(c, '#ffd98a', 584, 176, 24, 32, 6); box(c, '#38445a', 580, 170, 32, 8, 3); box(c, '#38445a', 580, 206, 32, 7, 3); box(c, IVORY, 584, 318, 26, 4, 1);
  },
  truck: (c, t) => {
    const j = Math.sin(t * 17) * 1.5, r = t * 5; c.save(); c.translate(8 * Math.sin(t * 0.7), 0); box(c, '#5b6b4a', 484, 272 + j, 140, 96, 8); for (let i = 0; i < 4; i++) line(c, '#475539', 4, 508 + i * 32, 276 + j, 508 + i * 32, 364 + j); box(c, INK, 478, 288 + j, 26, 74, 6); line(c, '#8f9f72', 6, 478, 288 + j, 472, 326 + j); box(c, '#74855c', 628, 298 + j, 62, 70, 8); box(c, '#a9d3e8', 648, 306 + j, 34, 26, 4); box(c, '#2d3626', 482, 364 + j, 210, 12, 3);
    glow(c, 'rgba(255,240,170,.9)', 694, 350, 60); for (const x of [524, 588, 662]) { oval(c, INK, x, 380, 21); oval(c, '#8b96a4', x, 380, 9); line(c, INK, 3, x - 8 * Math.cos(r), 380 - 8 * Math.sin(r), x + 8 * Math.cos(r), 380 + 8 * Math.sin(r)); } for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4) % 1; oval(c, `rgba(190,200,215,${0.4 * (1 - q)})`, 470 - 50 * q, 372 - 26 * q, 6 + 15 * q); } c.restore();
  },
  creak: (c, t) => {
    for (let i = 0; i < 6; i++) { const w = i === 2 ? Math.sin(t * 8) * 2 : 0; box(c, i % 2 ? '#8a5a35' : '#9c6a40', 500 + i * 34, 366 - i * 34 + w, 230, 14, 2); box(c, '#5c3a20', 506 + i * 34, 380 - i * 34, 230, 22, 0); } line(c, '#6b4528', 8, 512, 366, 512, 300, 690, 122); for (let i = 1; i < 5; i++) line(c, '#6b4528', 5, 512 + i * 38, 356 - i * 38, 512 + i * 38, 302 - i * 38);
    const q = (t * 0.7) % 1; c.strokeStyle = `rgba(230,185,63,${1 - q})`; c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.arc(588, 292, 14 + 34 * q, d < 0 ? 2.6 : -0.55, d < 0 ? 3.7 : 0.55); c.stroke(); }
  },
};
/** Womit abgelenkt wird; dreht sich um die eigene Mitte */
const BAIT: Record<SneakId, (c: Ctx, t: number) => void> = {
  dog: (c) => { line(c, '#a8452c', 26, -22, 6, 0, 0, 22, 6); line(c, '#d8705a', 8, -18, 0, 0, -5, 16, 0); },
  snore: (c) => { oval(c, '#7c8698', 0, 0, 20, 16); oval(c, '#a8b2c2', -5, -5, 8, 5); },
  lamp: (c) => { box(c, '#a8b2c2', -17, -20, 34, 40, 5); box(c, '#d9483a', -17, -9, 34, 18, 0); box(c, '#d8dee8', -18, -22, 36, 6, 2); },
  cards: (c) => { oval(c, '#a87c1c', 0, 0, 22, 22); oval(c, GOLD, 0, 0, 17, 17); box(c, '#a87c1c', -3, -9, 6, 18, 2); },
  truck: (c) => { line(c, '#8b96a4', 7, 0, 10, 0, 62); oval(c, IVORY, 0, -6, 30, 30); oval(c, RED, 0, -6, 25, 25); box(c, IVORY, -17, -11, 34, 10, 2); },
  creak: (c, t) => { oval(c, '#e89048', 0, 0, 25, 22); for (const d of [-1, 1]) { c.fillStyle = '#e89048'; c.beginPath(); c.moveTo(d * 23, -8); c.lineTo(d * 22, -36); c.lineTo(d * 5, -19); c.fill(); oval(c, '#fff4a0', d * 9, -4, 5.4, 6); oval(c, INK, d * 9, -4, 2, 5); for (const y of [4, 9]) line(c, IVORY, 2, d * 13, y, d * 34, y + (y - 6)); } oval(c, INK, 0, 11, 6, 4 + 3 * Math.abs(Math.sin(t * 4))); },
};
/** Der Trupp vor der Wahl: geduckt, mit einem Trick oder im vollen Lauf */
function plan(c: Ctx, id: SneakId, way: SneakAct, t: number): void {
  if (way === 'dash') for (let i = 0; i < 6; i++) line(c, 'rgba(244,234,210,.6)', 5, 214 + ((i * 37) % 50) - ((t * 90) % 24), 292 + i * 18, 276 + ((i * 53) % 44) - ((t * 90) % 24), 292 + i * 18);
  for (let i = 2; i >= 0; i--) { c.save(); c.translate((way === 'dash' ? 352 : way === 'soft' ? 306 : 268) + i * (way === 'dash' ? 62 : 50), FLOOR); if (way === 'soft') c.scale(1.05, 0.62); if (way === 'dash') c.rotate(0.16); scout(c, 0, 0, i, t, way === 'dash' ? 1 : 0); c.restore(); }
  if (way === 'soft') { c.fillStyle = IVORY; c.font = '700 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('pssst', 352, 306 + 3 * Math.sin(t * 2)); }
  if (way === 'lure') {
    if (id === 'truck' || id === 'creak') { c.save(); c.translate(430, id === 'truck' ? 292 : 272); c.rotate(0.08 * Math.sin(t * 4)); c.scale(1.25, 1.25); BAIT[id](c, t); c.restore(); return; } // Schild und Miauen halten sie hoch
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; oval(c, 'rgba(244,234,210,.7)', 372 + 150 * u, 292 - 120 * Math.sin(u * 2.7), 4); }
    c.save(); c.translate(478 + 4 * Math.sin(t * 3), 176 + 5 * Math.sin(t * 4)); c.rotate(0.5 * Math.sin(t * 2)); c.scale(1.35, 1.35); BAIT[id](c, t); c.restore();
  }
}
export function drawSneak(c: Ctx, s: SneakShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#0c1734'); g.addColorStop(1, '#31476c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 700);
  for (let i = 0; i < 60; i++) oval(c, `rgba(240,244,255,${0.35 + 0.35 * Math.sin(t * 1.5 + i * 2.7)})`, (i * 173.3) % 1000, (i * 61.7) % 170, 1 + (i % 3) * 0.5);
  c.fillStyle = '#1d2a45'; c.fillRect(-60, 212, 1120, 200); for (let y = 0; y < 5; y++) for (let x = 0; x < 12; x++) box(c, (x * 7 + y * 3) % 5 ? '#24324f' : '#2a3a5a', x * 94 - 40 - (y % 2) * 47, 218 + y * 36, 90, 32, 3);
  for (let x = -20; x < 1030; x += 26) { c.strokeStyle = '#8b9ab4'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, 200, 15, 0, 7); c.stroke(); } for (const x of [150, 790, 900]) { box(c, '#0c1526', x, 262, 54, 60, 3); for (let i = 1; i < 4; i++) line(c, '#5c6c88', 4, x + i * 13.5, 262, x + i * 13.5, 322); }
  c.fillStyle = '#182238'; c.fillRect(-60, FLOOR - 4, 1120, 260); c.fillStyle = '#3a4c6c'; c.fillRect(-60, FLOOR - 4, 1120, 5);
  const go = s.done && s.done !== 'bad' ? ease(b, 0.2, 2.8) : 0, run = go > 0 && go < 1 ? 1 : 0, ride = s.id === 'truck' && s.done === 'good' ? ease(b, 1.1, 3.8) * 700 : -1;
  c.save(); if (ride > 0) c.translate(ride, 0); ART[s.id](c, t); c.restore();
  if (s.way) { plan(c, s.id, s.way, t); c.restore(); return; }
  for (let i = 2; i >= 0; i--) {
    const x = 352 + i * 48 + (s.done === 'bad' ? 7 * Math.sin(t * 24 + i) : 0) + go * 640;
    if (ride < 0) scout(c, x, FLOOR - (s.id === 'creak' && s.done ? Math.max(0, Math.min(172, x - 500)) : 0), i, t, run); // auf der Treppe geht es hinauf
    else { const h = ease(b, 0.1 + (2 - i) * 0.25, 0.7 + (2 - i) * 0.25); if (h < 1) scout(c, x - go * 640 + (490 - 352 - i * 48) * h, FLOOR - 60 * Math.sin(h * 2.2), i, t, 1); } // und hinten aufgesprungen
  }
  if (s.done === 'bad') { c.fillStyle = `rgba(255,60,40,${0.11 + 0.09 * Math.sin(t * 5)})`; c.fillRect(-60, -60, 1120, 700); c.fillStyle = RED; c.font = '700 54px Georgia, serif'; c.textAlign = 'center'; for (let i = 0; i < 3; i++) c.fillText('!', 368 + i * 48, 286 - Math.abs(Math.sin(t * 6 + i)) * 10); }
  c.restore();
}
