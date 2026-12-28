// Wer die Nachricht sieht: Jede zweite Meldung läuft nicht bildfüllend, sondern dort, wo die Leute sie sehen (1000 breit, das Handy
// zeigt etwa 290 bis 710; über 150 steht die Überschrift, ab 440 der Text).

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const AIRINGS = 5;
const X = 310, Y = 150, W = 380, H = 210, K = 0.81; // Bildfläche und Verkleinerung
const SKIN = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HAIR = ['#4a2a18', '#1c1a1a', '#b8863a', '#6a321c', '#d9d6d2'];
/** Kopf von hinten; happy lässt ihn hüpfen */
function back(c: Ctx, x: number, y: number, r: number, i: number, t: number, happy: boolean, coat: string, hat = ''): void {
  y += happy ? -7 * Math.abs(Math.sin(t * 4.5 + i * 1.3)) : 1.5 * Math.sin(t * 1.4 + i);
  c.fillStyle = coat; c.beginPath(); c.moveTo(x - r * 1.9, y + r * 4); c.quadraticCurveTo(x - r * 1.9, y + r * 1.15, x - r * 0.6, y + r * 1.02); c.lineTo(x + r * 0.6, y + r * 1.02); c.quadraticCurveTo(x + r * 1.9, y + r * 1.15, x + r * 1.9, y + r * 4); c.fill();
  box(c, SKIN[i % 4], x - r * 0.36, y + r * 0.6, r * 0.72, r * 0.62, 3); for (const d of [-1, 1]) oval(c, SKIN[i % 4], x + d * r * 0.98, y + 2, r * 0.2, r * 0.28); oval(c, HAIR[i % 5], x, y, r, r * 1.08);
  if (hat === 'bun') { oval(c, HAIR[4], x, y, r, r * 1.08); oval(c, HAIR[4], x, y - r * 1.1, r * 0.48); line(c, '#a8a29c', 2, x - r * 0.3, y - r * 1.1, x + r * 0.3, y - r * 1.2); }
  else if (hat) { oval(c, hat, x, y - r * 0.45, r * 1.05, r * 0.72); oval(c, hat, x, y - r * 0.1, r * 1.5, r * 0.2); }
}
/** Hände und Arme von Leuten, die jubeln */
const cheer = (c: Ctx, x: number, y: number, r: number, i: number, t: number, coat: string): void => { for (const d of [-1, 1]) { const w = Math.sin(t * 5 + i + d) * 6; line(c, coat, r * 0.62, x + d * r * 1.4, y + r * 2, x + d * r * 1.9, y + r * 0.2); line(c, SKIN[i % 4], r * 0.5, x + d * r * 1.9, y + r * 0.2, x + d * r * 2 + w, y - r * 1.1); } };
/** at: 1 bis AIRINGS; pic malt die Meldung; good: Freut sie die Leute? */
export function drawAiring(c: Ctx, at: number, good: boolean, t: number, pic: () => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  const screen = (x = X, y = Y, w = W, h = H, r = 10): void => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); const k = K * (w / W); c.translate(x + w / 2, y); c.scale(k, k); c.translate(-500, -146); pic(); c.restore(); };
  if (at === 1) { // Wohnzimmer: Oma, Papa und ein Kind vor dem alten Fernseher
    box(c, '#6d4a56', -60, -60, 1120, 460, 0); for (let i = 0; i < 19; i++) box(c, 'rgba(255,255,255,.045)', -50 + i * 60, -60, 26, 460, 0); box(c, '#4a3038', -60, 392, 1120, 300, 0); glow(c, 'rgba(255,190,110,.55)', 190, 210, 230); line(c, '#3a2830', 7, 190, 394, 190, 214); c.fillStyle = '#f0c070'; c.beginPath(); c.moveTo(160, 150); c.lineTo(220, 150); c.lineTo(248, 220); c.lineTo(132, 220); c.fill();
    box(c, '#8a5a3a', 800, 130, 130, 96, 4); box(c, '#d8c8a8', 810, 140, 110, 76, 2); oval(c, '#8aa870', 865, 190, 34, 16); for (const d of [-1, 1]) line(c, '#2a2028', 5, 500 + 8 * d, 132, 500 + 62 * d, 74); box(c, '#7a4a2c', 284, 128, 432, 254, 20); box(c, '#5a341e', 296, 140, 408, 230, 14); box(c, '#5a3a28', 330, 382, 340, 16, 3); screen(); box(c, 'rgba(255,255,255,.05)', X, Y, W, 60, 8);
    back(c, 402, 398, 25, 4, t, good, '#a3405a', 'bun'); back(c, 506, 392, 27, 1, t, good, '#3f6a94'); back(c, 602, 414, 20, 2, t, good, '#5a8a4a'); if (good) cheer(c, 602, 414, 20, 2, t, '#5a8a4a');
    const tail = Math.sin(t * 2) * 9; line(c, '#d98a3a', 8, 690, 424, 706, 408, 700 + tail, 388); oval(c, '#d98a3a', 672, 424, 26, 17); oval(c, '#d98a3a', 652, 406, 15, 13); for (const d of [-1, 1]) { c.fillStyle = '#d98a3a'; c.beginPath(); c.moveTo(652 + d * 13, 402); c.lineTo(652 + d * 11, 384); c.lineTo(652 + d * 2, 395); c.fill(); }
  } else if (at === 2) { // Frühstückstisch: die Zeitung, dahinter schauen nur Finger hervor
    box(c, '#c8a888', -60, -60, 1120, 470, 0); glow(c, 'rgba(255,240,190,.75)', 760, 90, 330); box(c, '#eadcc0', 720, 20, 190, 240, 4); box(c, '#a8d0e4', 732, 32, 166, 216, 2); line(c, '#eadcc0', 8, 815, 30, 815, 250); line(c, '#eadcc0', 8, 730, 140, 900, 140); oval(c, '#3a2a24', 500, 62, 46, 50); // Haarschopf
    const sway = Math.sin(t * 0.9) * 2; c.save(); c.translate(0, sway); c.save(); c.translate(500, 240); c.rotate(-0.006); c.translate(-500, -240); box(c, '#e4dcc8', 268, 86, 464, 330, 3); box(c, '#f6f1e2', 274, 82, 452, 330, 3); box(c, '#2a2622', 296, 98, 408, 5, 0); for (const y of [112, 124, 136]) box(c, '#8a8478', 310, y, 380 - (y % 7) * 18, 5, 1); screen(X, Y, W, H, 2); c.strokeStyle = '#2a2622'; c.lineWidth = 2; c.strokeRect(X, Y, W, H); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box(c, '#b8b0a0', 310 + i * 130, 370 + k * 10, 112 - (k === 3 ? 40 : 0), 4, 1); c.restore();
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) oval(c, SKIN[0], 500 + d * 222, 236 + i * 19, 15, 9); c.restore();
    box(c, '#8a5a3c', -60, 408, 1120, 300, 0); box(c, '#a06c48', -60, 408, 1120, 8, 0); box(c, '#f4f4f0', 306, 384, 56, 42, 9); c.strokeStyle = '#f4f4f0'; c.lineWidth = 7; c.beginPath(); c.arc(366, 402, 12, -1.4, 1.4); c.stroke(); oval(c, '#5a3420', 334, 387, 24, 5); for (const d of [0, 1]) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(326 + d * 16, 376); c.quadraticCurveTo(318 + d * 16 + 7 * Math.sin(t * 2 + d), 360, 328 + d * 16, 344); c.stroke(); }
    oval(c, '#e8e8e4', 646, 424, 62, 12); if (good) { oval(c, '#e0a04a', 646, 410, 40, 14); for (let i = 0; i < 4; i++) line(c, '#b87a2c', 3, 620 + i * 16, 402, 626 + i * 16, 418); } else for (let i = 0; i < 6; i++) oval(c, '#d8984a', 612 + i * 13, 418 + (i % 2) * 5, 4, 3); // Hörnchen, bei schlechten Nachrichten nur noch Krümel
  } else if (at === 3) { // Kino: Wochenschau vor dem Hauptfilm
    box(c, '#1a1420', -60, -60, 1120, 800, 0); glow(c, 'rgba(255,230,180,.30)', 500, 250, 420); box(c, '#0c0a10', 294, 134, 412, 242, 4); screen(X, Y, W, H, 2); box(c, 'rgba(90,60,20,.20)', X, Y, W, H, 2); const f = (t * 1.7) % 1; line(c, 'rgba(255,255,255,.20)', 1.5, X + 40 + f * 300, Y + 2, X + 40 + f * 300, Y + H - 2);
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 500 + d * (238 + i * 56); c.fillStyle = i % 2 ? '#7a1f2c' : '#98283a'; c.beginPath(); c.moveTo(x - 30, -40); c.lineTo(x + 30, -40); c.lineTo(x + 30 + 4 * Math.sin(t + i), 420); c.lineTo(x - 30, 420); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = '#98283a'; c.beginPath(); c.arc(52 + i * 112, -10, 62, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(255,240,200,.07)'; c.beginPath(); c.moveTo(500, 720); c.lineTo(X, Y); c.lineTo(X + W, Y); c.fill(); for (let i = 0; i < 9; i++) { const x = 180 + i * 80; box(c, '#4a1a26', x - 34, 420, 68, 90, 12); back(c, x, 404, 19, (i * 7) % 5, t, good, ['#2c3a52', '#4a3a2c', '#3a2c4a'][i % 3], i === 4 ? '#7a5a34' : ''); }
    if (good) for (let i = 0; i < 12; i++) { const q = (t * 0.6 + i * 0.17) % 1; c.globalAlpha = 1 - q; oval(c, '#fff0c0', 330 + ((i * 61) % 350), 410 - 90 * Math.sin(q * Math.PI), 6, 5); } c.globalAlpha = 1;
  } else if (at === 4) { // Schaufenster am Abend: Leute mit Regenschirmen bleiben stehen
    box(c, '#2a2c48', -60, -60, 1120, 800, 0); box(c, '#5a4450', 120, 60, 760, 340, 0); for (let i = 0; i < 6; i++) box(c, i % 2 ? '#e8e0d0' : '#b8443a', 160 + i * 114, 74, 114, 34, 0); box(c, '#f0c878', 150, 118, 700, 262, 3); glow(c, 'rgba(255,220,140,.6)', 500, 250, 380); box(c, '#6a4a34', 150, 366, 700, 16, 0);
    for (const x of [172, 712]) { box(c, '#26222c', x, 206, 128, 96, 8); screen(x + 8, 214, 112, 72, 4); box(c, '#26222c', x + 50, 302, 28, 64, 0); } box(c, '#26222c', X - 10, Y - 10, W + 20, H + 24, 10); screen(X, Y, W, H, 4);
    box(c, '#3a3a58', -60, 400, 1120, 300, 0); for (let i = 0; i < 5; i++) oval(c, 'rgba(255,210,130,.13)', 140 + i * 180, 436 + (i % 2) * 14, 74, 8);
    for (const [x, i, col] of [[352, 1, '#c8443a'], [452, 3, '#3f7aa0'], [562, 0, '#d0a03a'], [656, 2, '#5a9a6a']] as const) { back(c, x, 412, 19, i, t, good, ['#4a3a52', '#5a4a34', '#34495a', '#6a3a3a'][i]); if (good) { line(c, '#2a2430', 4, x + 26, 440, x + 34, 396); c.fillStyle = col; c.beginPath(); c.moveTo(x + 22, 398); c.quadraticCurveTo(x + 34, 340, x + 44, 398); c.fill(); } else { const y = 392 + 2 * Math.sin(t * 1.5 + i); line(c, '#2a2430', 4, x, y + 20, x, y - 16); c.fillStyle = col; c.beginPath(); c.arc(x, y - 2, 38, Math.PI, 0); c.fill(); for (const d of [-1, 0, 1]) line(c, 'rgba(0,0,0,.22)', 2, x, y - 38, x + d * 25, y - 3); } }
    if (!good) for (let i = 0; i < 34; i++) { const q = (t * 1.3 + i * 0.237) % 1, x = (i * 173) % 1000; line(c, 'rgba(190,210,255,.35)', 2, x, q * 460, x - 5, q * 460 + 18); }
  } else { // Raumstation: Funkbild aus der Heimat, die Zahnbürste schwebt
    box(c, '#c4ccd6', -60, -60, 1120, 800, 0); for (let i = 0; i < 8; i++) { box(c, i % 2 ? '#b2bcc8' : '#d2d9e0', -40 + i * 140, -60, 132, 780, 10); for (const y of [40, 300]) oval(c, '#8a95a4', -26 + i * 140, y, 4); } for (const x of [150, 850]) { oval(c, '#7a8696', x, 220, 84); oval(c, '#0c1430', x, 220, 70); c.save(); c.beginPath(); c.arc(x, 220, 70, 0, 7); c.clip(); oval(c, '#3f86c0', x + 16, 292, 78); oval(c, '#6ab07a', x, 262, 28, 14, 0.4); for (let i = 0; i < 9; i++) oval(c, '#fff', x - 56 + ((i * 37) % 112), 160 + ((i * 23) % 54), 1.6); c.restore(); }
    box(c, '#4a5666', 290, 130, 420, 250, 16); box(c, '#222a36', 300, 140, 400, 230, 12); screen(); for (let i = 0; i < 4; i++) oval(c, ['#e2583c', '#f5c23a', '#4ac0a0', '#8a95a4'][i], 640 + i * 16, 376, 4);
    for (const [x, i, col] of [[396, 0, '#e07a3a'], [606, 3, '#3f7ab0']] as const) { const y = 412 + 7 * Math.sin(t * 1.1 + i), a = 0.12 * Math.sin(t * 0.8 + i); c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); back(c, x, y, 23, i, t, false, col); if (good) cheer(c, x, y, 23, i, t, col); c.restore(); }
    c.save(); c.translate(500 + 20 * Math.sin(t * 0.5), 402 + 9 * Math.sin(t * 0.9)); c.rotate(t * 0.5); box(c, '#f0f4f8', -24, -3, 48, 6, 3); box(c, '#5ab0e0', 12, -10, 13, 8, 2); c.restore(); for (let i = 0; i < 3; i++) oval(c, 'rgba(120,190,240,.75)', 470 + i * 34 + 6 * Math.sin(t + i), 428 - i * 9 + 5 * Math.sin(t * 1.3 + i), 5 - i);
  }
  c.restore();
}
