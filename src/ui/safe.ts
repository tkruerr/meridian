// Der Tresor: ein Drehschloss mit zwölf Zahlen im nächtlichen Büro (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const SAFE_FILM = 15; // Platz in FILMS (main.ts)
/** at: Zahl oben am Zeiger, from: davor; lo und hi: was noch möglich ist; end: springt auf, steht offen oder Alarm */
export interface SafeShot { at?: number; from?: number; lo?: number; hi?: number; say?: 'up' | 'down'; end?: 'open' | 'opened' | 'alarm' }
const X = 535, Y = 214, INK = '#0b1220', GOLD = '#e6b93f', IVORY = '#f4ead2', NUM = 12;

/** Fläche einer Ziffer auf dem Rad, zum Antippen; at: Ziffer, die gerade oben steht. */
export const dialSpot = (n: number, at = 0): [number, number, number, number] => { const a = ((n - at) * Math.PI * 2) / NUM; return [X + Math.sin(a) * 70 - 20, Y - Math.cos(a) * 70 - 20, 40, 40]; };
function spy(c: Ctx, t: number, listen: number): void {
  c.save(); c.translate(388 + 6 * listen, 420); oval(c, '#9db4da', -3, -58, 50, 74); oval(c, '#131c2f', 0, -56, 50, 74); line(c, '#131c2f', 24, 22, -92, 56, -118, 78, -158); oval(c, '#1f2a42', 80, -164, 12);
  c.translate(8, -152 + Math.sin(t * 1.4)); c.rotate(0.12 * listen); oval(c, '#9db4da', -3, 0, 37, 40); oval(c, '#131c2f', 0, 1, 36, 39); box(c, '#e8b98c', -2, -13, 38, 19, 9);
  for (const d of [9, 25]) { oval(c, '#fff', d, -4, 5, t % 3.4 < 0.13 ? 0.7 : 5.6); oval(c, INK, d + 2, -4, 2.6); } line(c, INK, 3, 3, -13, 13, -12); line(c, INK, 3, 20, -12, 31, -14); c.restore();
  line(c, '#c9d2de', 4, 408, 272, 420, 306, 462, 300, 474, 262); oval(c, '#8b96a4', 476, 256, 11); oval(c, '#e5ebf2', 475, 255, 6);
}
export function drawSafe(c: Ctx, s: SafeShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#16213d'); g.addColorStop(1, '#2b3a5c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 700);
  for (let x = -40; x < 1050; x += 74) box(c, 'rgba(255,255,255,.025)', x, -20, 34, 440, 0);
  // Fenster mit Mond, Regal, Schreibtischlampe
  for (const wx of [120, 800]) { box(c, '#0c1428', wx, 56, 120, 190, 5); oval(c, '#f3eccb', wx + 78, 104, 19); oval(c, '#0c1428', wx + 70, 98, 17); for (let i = 0; i < 6; i++) oval(c, 'rgba(255,255,255,.7)', wx + 16 + ((i * 43) % 92), 72 + ((i * 59) % 150), 1.5); line(c, '#3a4a70', 6, wx + 60, 56, wx + 60, 246); line(c, '#3a4a70', 6, wx, 150, wx + 120, 150); }
  c.fillStyle = 'rgba(200,215,255,.06)'; for (const wx of [120, 800]) { c.beginPath(); c.moveTo(wx, 246); c.lineTo(wx + 120, 246); c.lineTo(wx + 210, 480); c.lineTo(wx - 40, 480); c.fill(); }
  c.fillStyle = '#1a2440'; c.fillRect(-60, 404, 1120, 240); c.fillStyle = '#3d4d74'; c.fillRect(-60, 402, 1120, 4);
  const open = s.end === 'opened' ? 1 : s.end === 'open' ? ease(b, 0.7, 2.3) : 0, turn = ease(b, 0.05, 0.75), at = s.at ?? 0, from = s.from ?? 0, rot = -(from + (at - from) * turn) * ((Math.PI * 2) / NUM);
  // Innenraum
  box(c, '#38465f', 394, 56, 284, 346, 16); box(c, '#5d6e8d', 402, 62, 268, 332, 12); box(c, '#0d1322', 418, 78, 236, 300, 6);
  if (open > 0) { glow(c, `rgba(255,214,120,${0.75 * open})`, 536, 230, 190); for (const y of [180, 280]) line(c, '#33415c', 6, 424, y, 648, y); for (let i = 0; i < 4; i++) { box(c, ['#d9483a', '#5fa8d8', '#4fae6b', GOLD][i], 452 + i * 44, 114, 34, 63, 3); box(c, IVORY, 458 + i * 44, 126, 22, 14, 2); } for (let i = 0; i < 6; i++) { box(c, '#f0ca5a', 446 + (i % 3) * 52 + (i > 2 ? 26 : 0), i > 2 ? 244 : 262, 46, 15, 3); box(c, '#fff0b0', 450 + (i % 3) * 52 + (i > 2 ? 26 : 0), i > 2 ? 246 : 264, 30, 3, 1); } c.save(); c.translate(536, 340); c.rotate(-0.12); box(c, '#3c6fb0', -62, -34, 124, 62, 4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.strokeRect(-46, -20, 40, 32); c.beginPath(); c.arc(26, -4, 17, 0, 7); c.stroke(); c.restore(); }
  // Tür, schwingt nach rechts auf
  c.save(); c.translate(654, 0); c.scale(1 - 1.42 * open, 1); c.translate(-654, 0); const side = open > 0.7; box(c, side ? '#4a5a78' : '#71839f', 418, 78, 236, 300, 8); if (!side) {
    box(c, '#8496b2', 428, 88, 216, 280, 6); for (const [x, y] of [[440, 100], [632, 100], [440, 356], [632, 356]]) { oval(c, '#4a5a78', x, y, 6); oval(c, '#b8c5d8', x - 1.5, y - 1.5, 2.5); }
    oval(c, 'rgba(10,16,30,.35)', X + 5, Y + 7, 101); oval(c, '#232d42', X, Y, 100); oval(c, '#11182a', X, Y, 92); c.save(); c.translate(X, Y); c.rotate(rot);
    for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30; line(c, i % 5 ? 'rgba(244,234,210,.35)' : IVORY, i % 5 ? 1.4 : 3, Math.sin(a) * 90, -Math.cos(a) * 90, Math.sin(a) * (i % 5 ? 84 : 80), -Math.cos(a) * (i % 5 ? 84 : 80)); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 1; n <= NUM; n++) { const a = (n * Math.PI * 2) / NUM, x = Math.sin(a) * 65, y = -Math.cos(a) * 65, ok = n >= (s.lo ?? 1) && n <= (s.hi ?? NUM); c.save(); c.translate(x, y); c.rotate(-rot); c.fillStyle = n === at && s.end === 'open' ? '#7ee08d' : ok ? IVORY : 'rgba(244,234,210,.22)'; c.font = '700 23px Georgia, serif'; c.fillText(String(n), 0, 0); if (!ok) line(c, 'rgba(232,88,63,.6)', 2.5, -11, 7, 11, -7); c.restore(); }
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; oval(c, '#5b6a86', Math.sin(a) * 38, -Math.cos(a) * 38, 7); } oval(c, '#7f90ad', 0, 0, 38); oval(c, '#a9b8ce', -5, -6, 26); line(c, INK, 5, 0, -14, 0, -32); c.restore();
    c.fillStyle = '#ff5a44'; c.beginPath(); c.moveTo(X - 12, Y - 114); c.lineTo(X + 12, Y - 114); c.lineTo(X, Y - 94); c.fill();
    if (s.say && turn >= 1) { const up = s.say === 'up', p = 5 * Math.sin(t * 6); c.strokeStyle = GOLD; c.fillStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.arc(X, Y, 114, up ? -1.1 : -2.05, up ? -0.35 : -2.8, !up); c.stroke(); const a = up ? -0.3 : -2.85, hx = X + Math.cos(a) * 114, hy = Y + Math.sin(a) * 114; c.save(); c.translate(hx, hy); c.rotate(a + (up ? Math.PI / 2 : -Math.PI / 2)); c.beginPath(); c.moveTo(16 + p, 0); c.lineTo(-7, -14); c.lineTo(-7, 14); c.fill(); c.restore(); }
    for (let i = 0; i < 4; i++) { const a = t * 0.2 + (i * Math.PI) / 2; line(c, '#c9d2de', 7, X, 344, X + 25 * Math.cos(a), 344 + 25 * Math.sin(a)); } oval(c, '#e5ebf2', X, 344, 8);
  } c.restore();
  if (open < 0.2) spy(c, t, s.at ? turn : 0.5); else { c.save(); c.translate(-46 * open, 0); spy(c, t, 0); c.restore(); }
  if (s.end === 'alarm' && b > 0.8) { c.fillStyle = `rgba(255,50,40,${0.16 + 0.13 * Math.sin(t * 7)})`; c.fillRect(-60, -60, 1120, 700); for (const x of [340, 670]) { oval(c, '#ff4a3a', x, 50, 15); glow(c, 'rgba(255,74,58,.7)', x, 50, 80); } }
  c.restore();
}
