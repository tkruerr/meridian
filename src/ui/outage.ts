// Stromausfall: Verteilerkasten mit zwölf drehbaren Kabelstücken vor der dunklen Stadt (1000 breit, das Handy zeigt nur etwa 290 bis 710, unten ab 400 liegt am Rechner die Auswahl).

import { GRID_H, GRID_IN, GRID_W, gridFlow, outageMax } from '../sim/outage';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const OUT_FILM = 22; // Platz in FILMS (main.ts)
/** turn: Kabelstück, das sich gerade gedreht hat; dark: das Eichhörnchen beißt zu, end: Blick über die Stadt */
export interface OutageShot { /** 1: Rohre statt Kabel */ kit?: number; grid: readonly number[]; what: 'dark' | 'plan' | 'end'; turn?: number }
const CELL = 76, X0 = 348, Y0 = 84, INK = '#0b1220', GOLD = '#ffd36b', DULL = '#5d6b86';
/** Fläche eines Kabelstücks im Bild, zum Antippen. */
export const gridSpot = (i: number): [number, number, number, number] => [X0 + (i % GRID_W) * CELL, Y0 + Math.floor(i / GRID_W) * CELL, CELL, CELL];

/** Krankenhaus, Schule, Bahnhof: Fuß bei (x, y), etwa 60 breit. */
function home(c: Ctx, kind: number, x: number, y: number, k: number, lit: boolean, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (lit) glow(c, 'rgba(255,211,107,.42)', 0, -26, 56);
  const wall = lit ? ['#f0ead8', '#d98a5c', '#c9b184'][kind] : ['#4b5670', '#4a3f4c', '#474b58'][kind], roof = lit ? ['#c94a44', '#8e3f34', '#4d6f7c'][kind] : '#2a3248', win = (a: number, b: number, w = 8, h = 10) => box(c, lit ? '#ffe08a' : '#1a2238', a, b, w, h, 1.5);
  if (kind === 0) { box(c, wall, -28, -46, 56, 46, 3); box(c, roof, -30, -50, 60, 6, 2); for (const a of [-22, 14]) for (const b of [-36, -20]) win(a, b); box(c, lit ? '#fff' : '#69738c', -9, -42, 18, 18, 3); const r = lit ? '#d9402f' : '#8a4a4a'; box(c, r, -2.5, -39, 5, 12, 1); box(c, r, -6, -35.5, 12, 5, 1); win(-6, -16, 12, 16); }
  else if (kind === 1) { box(c, wall, -28, -36, 56, 36, 2); c.fillStyle = roof; c.beginPath(); c.moveTo(-32, -35); c.lineTo(0, -58); c.lineTo(32, -35); c.fill(); oval(c, lit ? '#fff' : '#69738c', 0, -41, 7); line(c, INK, 1.6, 0, -46, 0, -41, 3.5, -39); for (const a of [-23, 15]) for (const b of [-29, -15]) win(a, b); win(-7, -20, 14, 20); }
  else { c.fillStyle = wall; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -26); c.quadraticCurveTo(0, -66, 30, -26); c.lineTo(30, 0); c.fill(); c.strokeStyle = roof; c.lineWidth = 5; c.beginPath(); c.moveTo(-32, -25); c.quadraticCurveTo(0, -68, 32, -25); c.stroke(); c.fillStyle = lit ? '#ffe08a' : '#1a2238'; c.beginPath(); c.moveTo(-20, -24); c.quadraticCurveTo(0, -50, 20, -24); c.fill(); line(c, wall, 2.4, 0, -40, 0, -24); const q = lit ? 3 * Math.sin(t * 2) : 0; box(c, lit ? '#c94a44' : '#5a4248', -17 + q, -19, 34, 16, 5); for (const a of [-12, -2, 8]) win(a + q, -15, 6, 6); for (const a of [-10, 10]) oval(c, INK, a + q, -2, 3.4); }
  c.restore();
}
function sky(c: Ctx, t: number, lit: number): void {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#0a1128'); g.addColorStop(1, lit ? '#3a3a62' : '#1c2444'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 800);
  for (let i = 0; i < 60; i++) oval(c, `rgba(255,255,255,${0.35 + 0.3 * Math.sin(t * 1.4 + i)})`, (i * 173) % 1000, 40 + ((i * 97) % 230), 1.5);
  c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(250, 104, 22, 0.35, 4.45); c.quadraticCurveTo(232, 116, 270.7, 111.5); c.fill();
  for (let i = 0; i < 24; i++) { const w = 46, h = 60 + ((i * 53) % 90), x = -50 + i * 46, y = 372 - h; box(c, i % 2 ? '#141c36' : '#10172e', x, y, w, h + 10, 2); for (let r = 0; r < Math.floor(h / 22); r++) for (let q = 0; q < 2; q++) if ((i * 5 + r * 3 + q * 7) % 9 < lit * 3) box(c, `rgba(255,214,120,${0.55 + 0.12 * Math.sin(t + i + r)})`, x + 9 + q * 17, y + 10 + r * 21, 9, 10, 1); }
}
function squirrel(c: Ctx, x: number, y: number, k: number, t: number, zap: number): void {
  const jump = zap * 30 * Math.abs(Math.sin(t * 9)), f = '#b5622c'; c.save(); c.translate(x, y - jump); c.scale(k, k);
  c.strokeStyle = zap ? '#d98a4c' : '#8e4a22'; c.lineWidth = 17; c.beginPath(); c.moveTo(20, -8); c.quadraticCurveTo(52, -16, 40, -46); c.quadraticCurveTo(32, -64, 48, -68); c.stroke();
  oval(c, f, 6, -17, 18, 19); oval(c, '#f0d2a8', -3, -14, 10, 13); for (const d of [-14, -4]) { c.fillStyle = f; c.beginPath(); c.moveTo(d - 5, -46); c.lineTo(d, -62); c.lineTo(d + 6, -46); c.fill(); } oval(c, f, -8, -40, 15, 13); oval(c, '#fff', -13, -42, zap ? 6 : 4); oval(c, INK, -14, -42, 2.2); oval(c, INK, -23, -38, 2.6); if (!zap) box(c, '#fff', -20, -33 + Math.abs(Math.sin(t * 11)) * 2, 4, 5, 1); else line(c, INK, 2, -20, -32, -15, -30, -11, -33);
  for (const d of [-2, 12]) line(c, f, 6, d, -20, d - 15, -14 + 3 * Math.sin(t * 11 + d)); for (const d of [-4, 14]) oval(c, '#8e4a22', d, 1, 9, 4); if (zap) for (let i = 0; i < 7; i++) { const a = -2.8 + i * 0.42; line(c, f, 2.4, -8 + 13 * Math.cos(a), -40 + 12 * Math.sin(a), -8 + 24 * Math.cos(a), -40 + 23 * Math.sin(a)); } c.restore();
}
const spark = (c: Ctx, x: number, y: number, t: number, n = 7): void => { for (let i = 0; i < n; i++) { const u = (t * 2.2 + i / n) % 1, a = i * 2.4; line(c, `rgba(255,226,122,${1 - u})`, 2.6, x + 10 * u * Math.cos(a), y + 10 * u * Math.sin(a), x + (14 + 20 * u) * Math.cos(a), y + (14 + 20 * u) * Math.sin(a)); } };
// ---------- Wasserrohrbruch: dieselbe Aufgabe mit Rohren, Freibad, Springbrunnen und Elefantenhaus ----------
/** Freibad, Springbrunnen, Elefant unter der Dusche: Fuß bei (x, y), etwa 60 breit. */
function wet(c: Ctx, kind: number, x: number, y: number, k: number, on: boolean, t: number): void {
  const W = '#4fb8e6', drop = (a: number, b: number, r = 2.4): void => oval(c, 'rgba(120,205,245,.95)', a, b, r); c.save(); c.translate(x, y); c.scale(k, k);
  if (kind === 0) { // Freibad mit Rutsche und Kind im Schwimmring
    for (const a of [12, 24]) line(c, '#c9873a', 3.4, a, 0, a, -46); for (let q = 0; q < 4; q++) line(c, '#c9873a', 2.4, 12, -8 - q * 10, 24, -8 - q * 10); c.strokeStyle = '#e2604a'; c.lineWidth = 9; c.beginPath(); c.moveTo(18, -47); c.quadraticCurveTo(-2, -38, -6, -14); c.stroke(); if (on) { c.strokeStyle = '#a8e0f8'; c.lineWidth = 4; c.stroke(); }
    oval(c, '#fdf8ea', -4, -6, 28, 10); oval(c, on ? W : '#b9a98a', -4, -7, 24, 7.4); if (on) { line(c, '#fff', 1.6, -18, -6, -10, -6); const j = Math.sin(t * 3); oval(c, '#ffd84a', -10, -10 + j, 8, 4.4); oval(c, '#e8b98c', -10, -17 + j, 5, 5.6); oval(c, INK, -12, -17 + j, 0.9); oval(c, INK, -8.4, -17 + j, 0.9); for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4) % 1; drop(-6 + (i - 1.5) * 9 * u, -12 - 16 * Math.sin(u * 3), 2 * (1 - u) + 0.6); } } else { line(c, '#8a7a5c', 1.6, -16, -8, -9, -5, -3, -8); }
  } else if (kind === 1) { // Springbrunnen
    oval(c, '#8d8a96', 0, -3, 30, 9); oval(c, on ? W : '#b9b3bd', 0, -6, 25, 6.6); box(c, '#a5a1ae', -4, -34, 8, 28, 2); oval(c, '#a5a1ae', 0, -34, 14, 4.4); oval(c, on ? W : '#8d8a96', 0, -35, 11, 2.8);
    if (on) for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i / 12) % 1, d = (i % 2 ? 1 : -1) * (0.5 + (i % 3) * 0.25); drop(d * 26 * u, -38 - 26 * Math.sin(u * 2.7) + 26 * u * u, 2.6); } else { oval(c, '#8aa0b8', 10, -40, 6, 4.6); oval(c, '#8aa0b8', 15, -44, 3.4); c.fillStyle = '#e6a63a'; c.beginPath(); c.moveTo(18, -45); c.lineTo(23, -43.6); c.lineTo(18, -42.4); c.fill(); oval(c, INK, 16, -44.6, 0.8); } // auf dem trockenen Brunnen sitzt eine Taube
  } else { // Elefant
    const g = on ? '#9aa8bc' : '#b0a496', d = on ? '#7f8ea4' : '#93877a', s = on ? Math.sin(t * 4) : 0; for (const a of [-14, -4, 9, 18]) box(c, d, a - 4, -16, 9, 16, 3); oval(c, g, 4, -24, 23, 16); line(c, d, 3, 26, -28, 31, -16 + 2 * s); oval(c, g, -18, -32, 13, 13); oval(c, d, -9, -32, 8, 11); oval(c, g, -8.4, -32, 5.6, 8); oval(c, '#fff', -23, -35, 2.6); oval(c, INK, -23.6, -35, 1.4);
    c.strokeStyle = g; c.lineWidth = 7; c.beginPath(); c.moveTo(-28, -30); if (on) c.quadraticCurveTo(-42, -30, -36, -50); else c.quadraticCurveTo(-36, -20, -33, -4); c.stroke(); if (on) for (let i = 0; i < 9; i++) { const u = (t * 1.1 + i / 9) % 1; drop(-36 + 50 * u, -52 - 20 * Math.sin(u * 2.6) + 14 * u * u, 2.6); } else oval(c, '#7a6a5a', -31, -1, 7, 2);
  }
  c.restore();
}
function day(c: Ctx, t: number, on: number): void {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, on ? '#4aa6e0' : '#7fb0c8'); g.addColorStop(1, on ? '#d8f0f8' : '#f3e2b8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 800); glow(c, 'rgba(255,240,170,.8)', 250, 96, 90); oval(c, '#fff0b0', 250, 96, 26);
  for (let i = 0; i < 5; i++) { const x = ((i * 257 + t * 7) % 1200) - 100, y = 60 + ((i * 47) % 90); oval(c, 'rgba(255,255,255,.85)', x, y, 46, 14); oval(c, 'rgba(255,255,255,.85)', x + 20, y - 11, 27, 16); }
  for (let i = 0; i < 24; i++) { const h = 54 + ((i * 53) % 80), x = -50 + i * 46; box(c, ['#e8c9b0', '#d8d0e0', '#cfe0d0', '#f0dcb8'][i % 4], x, 372 - h, 43, h + 6, 2); c.fillStyle = ['#b8705a', '#7a86a8', '#8a9a70'][i % 3]; c.beginPath(); c.moveTo(x - 3, 373 - h); c.lineTo(x + 21, 356 - h); c.lineTo(x + 46, 373 - h); c.fill(); for (let r = 0; r < Math.floor(h / 24); r++) for (let q = 0; q < 2; q++) box(c, 'rgba(70,110,140,.55)', x + 8 + q * 17, 384 - h + r * 22, 9, 11, 1); }
}
const lawn = (c: Ctx, on: boolean): void => { c.fillStyle = on ? '#7fb25a' : '#c0b070'; c.fillRect(-60, 372, 1120, 340); box(c, on ? '#94c46c' : '#d0c084', -60, 372, 1120, 9, 0); };
/** Der Maulwurf hat das Rohr angebohrt: halb aus dem Hügel, mit Helm und Schwimmbrille */
function mole(c: Ctx, x: number, y: number, k: number, t: number, wow: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const j = wow ? 3 * Math.sin(t * 20) : 1.5 * Math.sin(t * 2); oval(c, '#4a3f52', 0, -22 + j, 19, 24); oval(c, '#6a5c72', 0, -14 + j, 12, 15); for (const d of [-1, 1]) { oval(c, '#ff9aa8', d * (wow ? 24 : 19), (wow ? -34 : -10) + j, 7, 5.4); for (let q = 0; q < 3; q++) line(c, '#ff9aa8', 2.4, d * (wow ? 26 : 21), (wow ? -36 : -9) + j + q * 2, d * (wow ? 32 : 27), (wow ? -42 : -8) + j + q * 4); } for (const d of [-7, 7]) { oval(c, '#e2604a', d, -34 + j, 7.4); oval(c, '#dff2fb', d, -34 + j, 5.4); oval(c, INK, d, -34 + j, wow ? 1.6 : 2.4); } oval(c, '#ff9aa8', 0, -26 + j, 4.6, 3.6); c.fillStyle = '#ffd84a'; c.beginPath(); c.ellipse(0, -41 + j, 17, 13, 0, Math.PI, 0); c.fill(); box(c, '#e6b93f', -20, -43 + j, 40, 4, 2); if (wow) oval(c, INK, 0, -18 + j, 3, 4); else { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -21 + j, 4, 0.4, 2.7); c.stroke(); }
  for (let q = 0; q < 9; q++) oval(c, q % 2 ? '#7a4f30' : '#8f6039', -30 + q * 7.5, 1 - 5 * Math.sin((q / 8) * Math.PI), 9, 7); c.restore();
}
function drawPipes(c: Ctx, s: OutageShot, t: number, b: number): void {
  const { live, homes } = gridFlow(s.grid), lit = homes.filter(Boolean).length, W = GRID_W * CELL, H = GRID_H * CELL, r1 = Y0 + CELL * 1.5, FLOW = '#3fa8e0', DRY = '#8f9aa8';
  if (s.what !== 'plan') {
    const dark = s.what === 'dark', hit = dark && b > 1.4, on = dark ? (hit ? 0 : 3) : lit; day(c, t, on); lawn(c, on > 0); [0, 1, 2].forEach((i) => wet(c, i, 372 + i * 128, 376, 1.6, dark ? on > 0 : homes[i], t));
    if (dark) { // das Rohr läuft vorn durch die Wiese
      for (const [w, f] of [[24, INK], [18, DRY], [6, '#c3ccd8']] as const) { line(c, f, w, -60, 452, 452, 452); line(c, f, w, 548, 452, 1060, 452); } if (!hit) for (const [w, f] of [[24, INK], [18, DRY], [6, '#c3ccd8']] as const) line(c, f, w, 440, 452, 560, 452); mole(c, 500, 462, 1.25, t, hit ? 1 : 0);
      if (hit) for (let i = 0; i < 40; i++) { const u = (t * 1.2 + i / 40) % 1, d = ((i * 37) % 21) / 10 - 1; oval(c, i % 3 ? 'rgba(90,190,240,.9)' : 'rgba(235,250,255,.95)', (i % 2 ? 452 : 548) + d * 90 * u, 448 - 640 * u + 660 * u * u, 4 + (i % 3)); }
    } else {
      const n = lit ? 9 : 5; for (let i = 0; i < n; i++) { const x = 330 + i * (340 / (n - 1)), j = lit ? 9 * Math.abs(Math.sin(t * (3 + lit * 0.6) + i)) : 0, f = ['#5fa8d8', '#d9483a', '#f4ead2', '#e6b93f', '#a06ac8'][i % 5], sk = ['#e8b98c', '#8a5a3c', '#f0c9a4', '#b97f56'][i % 4]; oval(c, 'rgba(0,0,0,.2)', x, 474, 13, 4); for (const d of [-5, 5]) line(c, sk, 5, x + d, 454 - j, x + d, 471 - j); box(c, f, x - 11, 428 - j, 22, 30, 7); line(c, '#fff', 2, x - 10, 440 - j, x + 10, 440 - j); for (const d of [-1, 1]) line(c, sk, 5, x + d * 10, 434 - j, x + d * (lit ? 19 : 14), (lit ? 412 : 452) - j); oval(c, sk, x, 416 - j, 10); for (const d of [-3.4, 3.4]) oval(c, INK, x + d, 416 - j, 1.3); c.fillStyle = ['#d9483a', '#5fa8d8', '#3aa394'][i % 3]; c.beginPath(); c.ellipse(x, 413 - j, 10.4, 9, 0, Math.PI, 0); c.fill(); if (!lit) { c.fillStyle = '#5fa8d8'; c.beginPath(); c.moveTo(x + 9, 446); c.lineTo(x + 23, 446); c.lineTo(x + 20, 460); c.lineTo(x + 12, 460); c.fill(); } }
      if (lit === GRID_H) { ['#e2604a', '#f0a03a', '#f5dc6a', '#7fbf6a', '#5a9ad8', '#8d6ab8'].forEach((f, i) => { c.globalAlpha = 0.6; c.strokeStyle = f; c.lineWidth = 9; c.beginPath(); c.arc(500, 330, 238 - i * 9, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1; for (let i = 0; i < 26; i++) { const u = (t * 0.5 + i / 26) % 1; oval(c, `rgba(190,235,255,${1 - u})`, 320 + ((i * 97) % 360), 130 + 210 * u, 3, 4.6); } } mole(c, 716, 470, 0.95, t, 0);
    }
    return;
  }
  day(c, t, 1); c.fillStyle = 'rgba(235,248,255,.35)'; c.fillRect(-60, -60, 1120, 800); lawn(c, lit > 0); box(c, INK, X0 - 11, Y0 - 11, W + 22, H + 22, 12); box(c, '#7a5230', X0 - 9, Y0 - 9, W + 18, H + 18, 10); box(c, '#5a3a22', X0 - 3, Y0 - 3, W + 6, H + 6, 6);
  // Wasserturm links, Rohr in die Erde
  line(c, INK, 17, 308, r1, X0, r1); line(c, FLOW, 11, 308, r1, X0, r1); for (const d of [296, 324]) line(c, '#8a5a34', 5, d, r1 - 22, d + (d < 310 ? -5 : 5), r1 + 34); line(c, '#8a5a34', 4, 294, r1 + 10, 326, r1 + 10); line(c, FLOW, 9, 310, r1 - 24, 310, r1); box(c, '#c98a4a', 287, r1 - 72, 46, 50, 5); for (const d of [298, 310, 322]) line(c, '#96602c', 2, d, r1 - 70, d, r1 - 24); box(c, '#5a6a80', 285, r1 - 62, 50, 5, 1); box(c, '#5a6a80', 285, r1 - 36, 50, 5, 1); c.fillStyle = '#d8604a'; c.beginPath(); c.moveTo(282, r1 - 71); c.lineTo(310, r1 - 94); c.lineTo(338, r1 - 71); c.fill(); c.fillStyle = FLOW; c.beginPath(); c.moveTo(310, r1 - 60); c.quadraticCurveTo(321, r1 - 45, 310, r1 - 40); c.quadraticCurveTo(299, r1 - 45, 310, r1 - 60); c.fill();
  for (let i = 0; i < s.grid.length; i++) {
    const [x, y] = gridSpot(i), m = s.grid[i], on = live[i], q = s.turn === i ? ease(b, 0, 0.2) : 1, wetNow = on && q >= 1, mx = x + CELL / 2, my = y + CELL / 2, e = CELL / 2 - (q < 1 ? 7 : 1); box(c, on ? '#b88a5c' : '#9a7048', x + 2, y + 2, CELL - 4, CELL - 4, 7); for (let d = 0; d < 5; d++) oval(c, 'rgba(70,40,20,.28)', x + 10 + ((d * 29 + i * 17) % 56), y + 10 + ((d * 19 + i * 11) % 56), 2.6, 2);
    c.save(); c.translate(mx, my); c.rotate((q - 1) * (Math.PI / 2)); for (const [w, k] of [[24, INK], [18, wetNow ? '#c9d6e2' : DRY], [10, wetNow ? FLOW : '#6b7684']] as const) { for (let d = 0; d < 4; d++) if (m & (1 << d)) line(c, k, w, 0, 0, [0, e, 0, -e][d], [-e, 0, e, 0][d]); } for (let d = 0; d < 4; d++) if (m & (1 << d)) { c.save(); c.rotate(d * Math.PI / 2); box(c, INK, -14, -e, 28, 9, 2); box(c, wetNow ? '#e2b04a' : '#a5afbc', -12.4, -e + 1.4, 24.8, 6.2, 1.5); c.restore(); }
    if (wetNow) for (let d = 0; d < 4; d++) if (m & (1 << d)) for (let r = 0; r < 2; r++) { const u = (t * 0.9 + i * 0.13 + r / 2) % 1; oval(c, `rgba(255,255,255,${0.9 - 0.7 * u})`, [0, e, 0, -e][d] * u + 2 * Math.sin(u * 9), [-e, 0, e, 0][d] * u, 2.8); } c.restore();
  }
  for (let r = 0; r < GRID_H; r++) { const y = Y0 + CELL * (r + 0.5), on = homes[r]; line(c, INK, 17, X0 + W, y, X0 + W + 14, y); line(c, on ? FLOW : DRY, 11, X0 + W, y, X0 + W + 14, y); oval(c, '#7a5230', X0 + W + 46, y + 31, 34, 7); oval(c, on ? '#94c46c' : '#d0c084', X0 + W + 46, y + 28, 34, 6); wet(c, r, X0 + W + 44, y + 27, 0.95, on, t); }
  if (!live[GRID_IN]) for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i / 9) % 1; oval(c, `rgba(90,190,240,${1 - u})`, X0 - 2 + (i % 2 ? 1 : -1) * 16 * u, r1 - 22 * Math.sin(u * 3) + 14 * u, 3); } mole(c, 742, 386, 0.7, t, 0);
}
export function drawOutage(c: Ctx, s: OutageShot, t: number, b: number): void {
  if (s.kit) { c.save(); c.lineCap = c.lineJoin = 'round'; drawPipes(c, s, t, b); c.restore(); return; }
  const { live, homes } = gridFlow(s.grid), lit = homes.filter(Boolean).length; c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what !== 'plan') {
    const dark = s.what === 'dark', off = dark ? ease(b, 1.5, 2.1) : 0, on = dark ? (off < 0.5 && (b < 1.5 || Math.sin(b * 40) > 0) ? 3 : 0) : lit; sky(c, t, on);
    c.fillStyle = '#1b2238'; c.fillRect(-60, 372, 1120, 340); box(c, '#2b3450', -60, 372, 1120, 9, 0); for (let i = 0; i < 9; i++) box(c, '#58648a', ((i * 130 + 20) % 1120) - 40, 428, 62, 6, 2);
    [0, 1, 2].forEach((i) => home(c, i, 372 + i * 128, 374, 1.75, dark ? on > 0 : homes[i], t));
    if (dark) { c.strokeStyle = '#0b1020'; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 176); c.quadraticCurveTo(500, 246, 1060, 176); c.stroke(); const zap = b > 1.4 && b < 3.4 ? 1 : 0; squirrel(c, 520, 208, 1.05, t, zap); if (b > 1.3 && b < 3.6) { spark(c, 494, 196, t, 11); glow(c, `rgba(255,240,170,${0.5 + 0.4 * Math.sin(t * 40)})`, 494, 196, 70); } }
    else { const n = lit ? 9 : 5; for (let i = 0; i < n; i++) { const x = 330 + i * (340 / (n - 1)), j = lit ? 9 * Math.abs(Math.sin(t * (3 + lit * 0.6) + i)) : 0, f = ['#5fa8d8', '#d9483a', '#5f9a4c', '#e6b93f', '#a06ac8'][i % 5]; oval(c, 'rgba(0,0,0,.3)', x, 462, 13, 4); box(c, '#26324f', x - 7, 440 - j, 14, 21, 3); c.fillStyle = f; c.beginPath(); c.moveTo(x - 13, 444 - j); c.quadraticCurveTo(x, 406 - j, x + 13, 444 - j); c.fill(); for (const d of [-1, 1]) line(c, f, 5, x + d * 9, 426 - j, x + d * (lit ? 18 : 13), (lit ? 408 : 444) - j); oval(c, ['#e8b98c', '#8a5a3c', '#f0c9a4', '#b97f56'][i % 4], x, 408 - j, 9); if (!lit) { box(c, '#8e99b4', x + 14, 438, 5, 12, 2); c.fillStyle = 'rgba(255,240,180,.16)'; c.beginPath(); c.moveTo(x + 17, 438); c.lineTo(x + 2, 380); c.lineTo(x + 36, 380); c.fill(); } }
      if (lit === GRID_H) for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1, x = 320 + ((i * 97) % 360), y = 110 + ((i * 41) % 80); for (let q = 0; q < 12; q++) { const a = (q * Math.PI) / 6, r = 54 * ease(u, 0, 0.7); oval(c, `${['rgba(255,211,107,', 'rgba(255,120,130,', 'rgba(130,200,255,'][i % 3]}${1 - u})`, x + r * Math.cos(a), y + r * Math.sin(a) + 24 * u * u, 3.4); } } }
    c.restore(); return;
  }
  sky(c, t, lit); c.fillStyle = 'rgba(6,10,24,.45)'; c.fillRect(-60, -60, 1120, 800); c.fillStyle = '#1b2238'; c.fillRect(-60, 372, 1120, 340); box(c, '#2b3450', -60, 372, 1120, 9, 0);
  // Verteilerkasten
  const W = GRID_W * CELL, H = GRID_H * CELL, r1 = Y0 + CELL * 1.5; box(c, '#0c1326', X0 - 11, Y0 - 11, W + 22, H + 22, 12); box(c, '#34415f', X0 - 9, Y0 - 9, W + 18, H + 18, 10); box(c, '#141d36', X0 - 3, Y0 - 3, W + 6, H + 6, 6);
  // Kraftwerk links, Leitung in den Kasten
  line(c, INK, 13, 316, r1, X0, r1); line(c, GOLD, 7, 316, r1, X0, r1); box(c, '#8a93a8', 290, r1 - 14, 40, 38, 3); for (const x of [296, 312]) { box(c, '#a9b2c6', x, r1 - 40, 11, 28, 2); box(c, '#c94a44', x, r1 - 40, 11, 6, 1); for (let q = 0; q < 3; q++) { const u = (t * 0.35 + q / 3 + x) % 1; oval(c, `rgba(215,222,236,${0.45 * (1 - u)})`, x + 6 + 9 * u, r1 - 44 - 34 * u, 4 + 8 * u); } } c.fillStyle = GOLD; c.beginPath(); const by = r1 + 5; c.moveTo(313, by - 13); c.lineTo(303, by + 3); c.lineTo(310, by + 3); c.lineTo(306, by + 14); c.lineTo(318, by - 3); c.lineTo(311, by - 3); c.fill();
  for (let i = 0; i < s.grid.length; i++) {
    const [x, y] = gridSpot(i), m = s.grid[i], on = live[i], mx = x + CELL / 2, my = y + CELL / 2, q = s.turn === i ? ease(b, 0, 0.2) : 1, f = on && q >= 1 ? GOLD : DULL; box(c, on ? '#33406a' : '#232e4c', x + 2, y + 2, CELL - 4, CELL - 4, 7);
    c.save(); c.translate(mx, my); c.rotate((q - 1) * (Math.PI / 2)); const e = CELL / 2 - (q < 1 ? 7 : 1); for (const [w, k] of [[16, INK], [9, f], [3, on && q >= 1 ? '#fff6d2' : '#8b98b4']] as const) for (let d = 0; d < 4; d++) if (m & (1 << d)) line(c, k, w, 0, 0, [0, e, 0, -e][d], [-e, 0, e, 0][d]); oval(c, INK, 0, 0, 11); oval(c, f, 0, 0, 8); if (on && q >= 1) { oval(c, '#fff6d2', 0, 0, 4); for (let d = 0; d < 4; d++) if (m & (1 << d)) { const u = (t * 1.1 + i * 0.13) % 1; oval(c, `rgba(255,255,255,${1 - u})`, [0, e, 0, -e][d] * u, [-e, 0, e, 0][d] * u, 4); } } c.restore();
  }
  // Häuser rechts
  for (let r = 0; r < GRID_H; r++) { const y = Y0 + CELL * (r + 0.5), on = homes[r]; line(c, INK, 13, X0 + W, y, X0 + W + 16, y); line(c, on ? GOLD : DULL, 7, X0 + W, y, X0 + W + 16, y); home(c, r, X0 + W + 42, y + 25, 0.95, on, t); if (on && s.turn !== undefined && b < 0.9) spark(c, X0 + W + 42, y - 8, b, 9); }
  if (!live[GRID_IN]) spark(c, X0 - 2, r1, t, 6);
  squirrel(c, 730, 374, 0.62, t * 0.3, 0);
  c.restore();
}
export function outageCard(c: WinCtx): string {
  const { s, esc } = c, x = s.outage!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'burst' : 'squirrel', 'play:outage')}<b>${esc(t(x.kit ? 'otg_t_1' : 'otg_t'))}</b><p>${esc(t(x.kit ? 'otg_in_1' : 'otg_in'))}</p><div class="aims"><button data-a="film" data-v="${OUT_FILM}">${c.icon(x.kit ? 'Hammer' : 'Lightbulb')}<span>${esc(t((x.n ? 'otg_on' : 'otg_go') + (x.kit ? '_1' : '')))}<small>${esc(t('otg_left', { n: outageMax(x) - x.n }))}</small></span></button></div><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
