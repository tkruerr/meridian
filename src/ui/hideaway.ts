// Wo der Krisenstab tagt, wenn der Feind tief im Land steht: 0 der Bunker (filmset.ts), 1 eine stillgelegte U-Bahn-Station, 2 der Weinkeller unter dem Palast. Die Karte hängt immer bei 262 bis 738.

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const HIDEAWAYS = 2;
/** Steht still und wird einmal gemalt */
export function awaySet(q: Ctx, at: number): void {
  q.lineCap = 'round';
  if (at === 1) {
    const g = q.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#1d2a30'); g.addColorStop(0.7, '#3a4a4a'); g.addColorStop(1, '#14191c'); q.fillStyle = g; q.fillRect(-20, -20, 1040, 620);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 27; x++) { const d = (x * 7 + y * 13) % 9; q.fillStyle = d < 2 ? 'rgba(190,215,205,.13)' : d === 8 ? 'rgba(0,0,0,.3)' : 'rgba(170,200,195,.07)'; q.fillRect(x * 40 - 30 + (y % 2) * 20, 40 + y * 34, 37, 31); }
    box(q, '#7a3a30', -20, 300, 1040, 12, 0); box(q, '#101416', -20, -20, 1040, 44, 0); for (let i = 0; i < 9; i++) box(q, '#1c2326', i * 124 - 10, 0, 14, 44, 0);
    for (const [x, d] of [[0, 1], [1000, -1]] as const) { q.fillStyle = '#06080a'; q.beginPath(); q.ellipse(x, 432, 150, 210, 0, 0, 7); q.fill(); q.strokeStyle = '#56625e'; q.lineWidth = 13; q.beginPath(); q.ellipse(x, 432, 156, 216, 0, 0, 7); q.stroke(); for (const s of [-1, 1]) { oval(q, '#ffe6a4', x + d * 62 + s * 24, 372, 8); glow(q, 'rgba(255,220,150,.5)', x + d * 62 + s * 24, 372, 60); } } // Zug wartet in der Röhre
    box(q, '#22506e', 164, 160, 72, 72, 9); box(q, '#d8d2c0', 180, 172, 40, 42, 10); box(q, '#22506e', 186, 180, 28, 15, 3); for (const x of [190, 210]) oval(q, '#22506e', x, 205, 3.6); line(q, '#d8d2c0', 4, 184, 224, 190, 217); line(q, '#d8d2c0', 4, 216, 224, 210, 217); // Schild ohne Worte
  } else {
    const g = q.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#1c1614'); g.addColorStop(0.7, '#42322a'); g.addColorStop(1, '#15100e'); q.fillStyle = g; q.fillRect(-20, -20, 1040, 620);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 14; x++) { q.fillStyle = `rgba(${(x * 5 + y * 3) % 4 ? '220,170,130' : '0,0,0'},${0.05 + 0.03 * ((x * 3 + y) % 3)})`; q.beginPath(); q.roundRect(x * 82 - 50 + (y % 2) * 40, y * 44 - 8, 77, 39, 9); q.fill(); }
    q.strokeStyle = '#120d0b'; q.lineWidth = 34; for (const x of [130, 870]) { q.beginPath(); q.arc(x, 260, 170, Math.PI, 0); q.stroke(); }
    for (const x of [58, 942]) for (const [d, y, r] of [[0, 366, 74], [x < 500 ? 118 : -118, 392, 54]] as const) { oval(q, '#0d0908', x + d, y + 4, r + 5); oval(q, '#5e3c26', x + d, y, r); for (let i = -2; i < 3; i++) line(q, 'rgba(20,10,6,.5)', 3, x + d + i * r * 0.34, y - Math.sqrt(1 - (i * 0.34) ** 2) * r, x + d + i * r * 0.34, y + Math.sqrt(1 - (i * 0.34) ** 2) * r); q.strokeStyle = '#2c2420'; q.lineWidth = 7; q.beginPath(); q.arc(x + d, y, r - 5, 0, 7); q.stroke(); box(q, '#a88a4a', x + d - 5, y + r * 0.45, 10, 17, 2); }
    for (let i = 0; i < 9; i++) { const x = 790 + (i % 3) * 44, y = 172 + Math.floor(i / 3) * 34; oval(q, '#0f0b0a', x, y, 14); oval(q, i % 2 ? '#35503a' : '#5a2c30', x, y, 9); oval(q, 'rgba(255,220,170,.4)', x - 3, y - 3, 2.4); } // Flaschenregal
  }
  box(q, '#4a3322', 262, 52, 476, 324, 0); box(q, '#24465e', 272, 62, 456, 304, 0);
}
/** Licht über der Karte: Leuchtröhre mit Wackelkontakt oder Kerzenleuchter */
export function awayLight(c: Ctx, at: number, t: number, swing: number): void {
  c.save(); if (at === 1) {
    const on = Math.sin(t * 23) > -0.86 || t % 4.2 > 0.9 ? 1 : 0.35; for (const x of [392, 608]) line(c, '#0a0c0e', 3, x, 0, x, 32); box(c, '#20282c', 372, 30, 256, 13, 3); c.globalAlpha = on; box(c, '#e8fff4', 384, 41, 232, 7, 3); c.globalCompositeOperation = 'lighter'; glow(c, 'rgba(190,235,220,.26)', 500, 60, 300); c.fillStyle = 'rgba(190,235,220,.055)'; c.beginPath(); c.moveTo(384, 48); c.lineTo(616, 48); c.lineTo(860, 560); c.lineTo(140, 560); c.fill();
  } else {
    c.translate(500, 0); c.rotate(swing); line(c, '#0a0807', 4, 0, 0, 0, 30); c.strokeStyle = '#1a1412'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 46, 92, 13, 0, 0, 7); c.stroke(); for (const d of [-90, 90]) line(c, '#0a0807', 2.4, 0, 14, d, 44);
    for (const [i, x] of [-88, -44, 0, 44, 88].entries()) { const f = 1 + 0.14 * Math.sin(t * 9 + i * 2); box(c, '#e8dcc0', x - 4, 32, 8, 18, 2); oval(c, '#ffb84a', x, 25, 3.6, 7.5 * f); oval(c, '#fff2c4', x, 27, 1.8, 4 * f); } c.globalCompositeOperation = 'lighter'; glow(c, `rgba(255,190,100,${0.3 + 0.03 * Math.sin(t * 8)})`, 0, 44, 330);
  } c.restore();
}
