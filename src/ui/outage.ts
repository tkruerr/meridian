// Stromausfall: Verteilerkasten mit zwölf drehbaren Kabelstücken vor der dunklen Stadt (1000 breit, das Handy zeigt nur etwa 290 bis 710, unten ab 400 liegt am Rechner die Auswahl).

import { GRID_H, GRID_IN, GRID_W, gridFlow, outageMax } from '../sim/outage';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const OUT_FILM = 22; // Platz in FILMS (main.ts)
/** turn: Kabelstück, das sich gerade gedreht hat; dark: das Eichhörnchen beißt zu, end: Blick über die Stadt */
export interface OutageShot { grid: readonly number[]; what: 'dark' | 'plan' | 'end'; turn?: number }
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
export function drawOutage(c: Ctx, s: OutageShot, t: number, b: number): void {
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
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('squirrel', 'play:outage')}<b>${esc(t('otg_t'))}</b><p>${esc(t('otg_in'))}</p><div class="aims"><button data-a="film" data-v="${OUT_FILM}">${c.icon('Lightbulb')}<span>${esc(t(x.n ? 'otg_on' : 'otg_go'))}<small>${esc(t('otg_left', { n: outageMax(x) - x.n }))}</small></span></button></div><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
