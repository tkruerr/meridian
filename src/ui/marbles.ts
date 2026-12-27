// Murmelbahn im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): ein Holzbrett auf dem Kinderfest,
// oben fünf nummerierte Löcher, dazwischen Rampen, unten fünf Becher. Die Murmel zieht beim Rollen eine leuchtende Spur hinter sich her.

import { marbleBoard, marblePath, MARBLES_COLS, MARBLES_STAB } from '../sim/marbles';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MARBLES_FILM = 96; // Platz in FILMS (main.ts)
/** ask: Brett steht bereit; roll: Murmel rollt aus hole, home: schon unten; n: Ergebnis am Ende */
export interface MarblesShot { what: 'scene' | 'ask' | 'roll' | 'end'; seed: number; round: number; hole?: number; home?: boolean; n?: number }
const L = 300, W = 400, TOP = 106, CUP = 324, CW = W / MARBLES_COLS, FALL = 0.42, CUPS = ['#4a8a6a', '#8a5a94', '#3f7aa6', '#c8703c', '#a84a58'];
/** So lange rollt die Murmel, in Sekunden */
export const marbleTime = (rows: number): number => 0.35 + rows * FALL;
export const holeSpot = (i: number): readonly [number, number, number, number] => [L + i * CW + 2, 56, CW - 4, 62];
const X = (c: number): number => L + (c + 0.5) * CW;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const star = (c: Ctx, f: string, x: number, y: number, r: number): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); };
function park(c: Ctx, t: number): void {
  c.fillStyle = '#8ec5e8'; c.fillRect(-60, -60, 1120, 400); poly(c, '#3c4a52', -60, 300, 90, 256, 240, 290, 420, 246, 600, 288, 780, 250, 930, 286, 1060, 260, 1060, 340, -60, 340); c.fillStyle = '#4a7a4c'; c.fillRect(-60, 316, 1120, 460);
  for (const [x, k] of [[120, 1.1], [880, 1.2], [30, 0.8], [972, 0.85]] as const) { box(c, '#5a3e2c', x - 7 * k, 270, 14 * k, 60, 2); oval(c, '#3f6e48', x, 236, 46 * k, 52 * k); oval(c, '#4f8054', x - 12, 222, 26 * k, 30 * k); }
  c.strokeStyle = '#4a3a3a'; c.lineWidth = 2; for (const [a, b] of [[60, 300], [700, 940]] as const) { c.beginPath(); c.moveTo(a, 130); c.quadraticCurveTo((a + b) / 2, 190, b, 130); c.stroke(); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = a + (b - a) * u, y = 130 + 120 * u * (1 - u); poly(c, ['#c8503e', '#d8a038', '#3f7a94'][i % 3], x - 9, y, x + 9, y, x + 2 * Math.sin(t * 2 + i), y + 20); } }
}
/** Lage der Murmel nach q Sekunden */
function ball(path: readonly number[], rows: number, q: number): [number, number] {
  const h = (CUP - TOP - 8) / rows; if (q < 0.35) return [X(path[0]), TOP - 30 + 26 * (q / 0.35) ** 2]; const u = (q - 0.35) / FALL, i = Math.min(rows, Math.floor(u)); if (i >= rows) return [X(path[rows]), CUP + 16];
  const v = u - i, a = path[i], d = path[i + 1] - a, y = TOP - 4 + i * h; if (!d) return [X(a), y + h * v]; const m = Math.max(0, (v - 0.22) / 0.78); return [X(a) + d * CW * m, y + h * (v < 0.22 ? 0.5 * (v / 0.22) : 0.5 + (m < 0.7 ? 0.32 * (m / 0.7) : 0.32 + 0.18 * ((m - 0.7) / 0.3)))];
}
function board(c: Ctx, s: MarblesShot, t: number, b: number): void {
  const { ramps, goal } = marbleBoard(s.seed, s.round), rows = ramps.length; if (s.home) b += marbleTime(rows) + 0.02; const h = (CUP - TOP - 8) / rows, roll = s.what === 'roll', path = roll ? marblePath(ramps, s.hole ?? 0) : [], q = Math.min(b, marbleTime(rows) + 0.1), home = roll && b > marbleTime(rows), won = path[rows] === goal;
  for (const x of [L + 24, L + W - 24]) box(c, '#4a3226', x - 7, 340, 14, 70, 2); box(c, 'rgba(12,14,28,.35)', L - 14, 64, W + 40, 304, 12); box(c, '#6e4a30', L - 20, 58, W + 40, 304, 12); box(c, '#d8b078', L - 10, TOP - 8, W + 20, CUP - TOP + 34, 6); for (let i = 0; i < 6; i++) line(c, 'rgba(120,76,40,.2)', 2, L - 6, TOP + 18 + i * 39, L + W + 6, TOP + 14 + i * 41);
  for (let i = 1; i < MARBLES_COLS; i++) for (let y = TOP + 2; y < CUP - 6; y += 13) oval(c, 'rgba(110,72,42,.38)', L + i * CW, y, 1.7, 1.7);
  for (let i = 0; i < MARBLES_COLS; i++) { const on = roll && i === s.hole; if (!roll) glow(c, `rgba(255,220,140,${0.35 + 0.15 * Math.sin(t * 3 + i)})`, X(i), 80, 34); oval(c, on ? '#ffd27a' : '#f0e4c8', X(i), 79, 16, 16); c.fillStyle = '#3a2a2a'; c.font = '800 20px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), X(i), 86); oval(c, '#2a1c1c', X(i), TOP - 5, 15, 5); }
  ramps.forEach((r, y) => r.forEach((d, x) => { if (!d) return; const cy = TOP - 4 + (y + 0.5) * h + 9, a = X(x) - d * 27, e = X(x) + d * (CW * 0.66); line(c, 'rgba(60,36,24,.35)', 9, a, cy - 3, e, cy + h * 0.34 + 1); line(c, '#8a4a34', 8, a, cy - 6, e, cy + h * 0.34 - 3); line(c, '#e09a68', 2.6, a, cy - 8.5, e, cy + h * 0.34 - 5.5); oval(c, '#f0e0b8', X(x), cy - 2, 2.4, 2.4); }));
  for (let i = 0; i < MARBLES_COLS; i++) { const x = X(i), mine = i === goal; if (mine) glow(c, `rgba(255,214,110,${0.6 + 0.25 * Math.sin(t * 4)})`, x, CUP + 8, 46); poly(c, mine ? '#e0b040' : CUPS[i], x - 27, CUP - 6, x + 27, CUP - 6, x + 20, CUP + 30, x - 20, CUP + 30); oval(c, mine ? '#f4d070' : '#f0e4c8', x, CUP - 6, 27, 6); oval(c, '#33242a', x, CUP - 5, 22, 4.2); if (mine) star(c, '#fff6dc', x, CUP + 14, 11); }
  if (roll) { c.strokeStyle = 'rgba(255,240,170,.75)'; c.lineWidth = 5; c.beginPath(); for (let u = 0.35; u <= q; u += 0.03) { const [x, y] = ball(path, rows, u); c.lineTo(x, y); } c.stroke(); const [x, y] = ball(path, rows, q); if (!home) { glow(c, 'rgba(255,240,180,.8)', x, y, 26); oval(c, '#3f8ac8', x, y, 9.5, 9.5); oval(c, '#e8584a', x + 2, y + 2, 4.5, 6); oval(c, 'rgba(255,255,255,.85)', x - 3, y - 4, 2.8, 2.4); }
    else { const v = b - marbleTime(rows); if (won) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = 74 * ease(v, 0, 0.6); c.globalAlpha = 1 - ease(v, 0.6, 1.3); star(c, i % 2 ? '#ffd27a' : '#fff0c8', X(goal) + r * Math.cos(a), CUP + r * 0.8 * Math.sin(a), 7); } else { const { best } = marbleBoard(s.seed, s.round), way = marblePath(ramps, best); c.setLineDash([9, 9]); c.lineDashOffset = -t * 26; c.beginPath(); for (let u = 0.35; u <= marbleTime(rows); u += 0.03) { const [px, py] = ball(way, rows, u); c.lineTo(px, py); } c.strokeStyle = '#fff6dc'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#2c5a8c'; c.lineWidth = 4.4; c.stroke(); c.setLineDash([]); } c.globalAlpha = 1; } }
}
export function drawMarbles(c: Ctx, s: MarblesShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; park(c, t); const show = s.what === 'scene' || s.what === 'end';
  if (show) { c.save(); c.translate(500, 300); c.scale(0.68, 0.68); c.translate(-500, -230); board(c, { ...s, what: 'ask' }, t, b); c.restore(); for (let i = 0; i < 6; i++) child(c, 250 + i * 100, 402 + (i % 2) * 8 - 23, 1, i, t, 'glad'); if (s.what === 'end') for (let i = 0; i < 8 * (s.n ?? 1); i++) { const u = (t * 0.45 + i / 13) % 1; oval(c, ['#e8584a', '#3f8ac8', '#ffd27a', '#5aa878'][i % 4], 200 + ((i * 137) % 600), 60 + 340 * u, 6, 6); } }
  else { for (const [x, i] of [[232, 0], [768, 1], [182, 2], [818, 3]] as const) child(c, x, 392 - 23, 1.05, i, t, s.home && s.hole === marbleBoard(s.seed, s.round).best ? 'glad' : 'oh'); board(c, s, t, b); }
  c.restore();
}
export function marblesCard(c: WinCtx): string {
  const { s, esc } = c, x = s.marbles!, going = x.got.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('marbles', 'play:marbles')}<b>${esc(say('mrb_t'))}</b><p>${esc(say('mrb_in'))}</p><div class="aims"><button data-a="film" data-v="${MARBLES_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'mrb_on' : 'mrb_go'))}<small>${esc(say('mrb_go_s', { a: MARBLES_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'marbles', hole: null }))}">${esc(say('mrb_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
