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
export interface MarblesShot { /** 1: Hamster in Röhren */ kit?: number; what: 'scene' | 'ask' | 'roll' | 'end'; seed: number; round: number; hole?: number; home?: boolean; n?: number }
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
/** 1: ein Hamster in durchsichtigen Röhren statt der Murmel */
let furry = false;
function nursery(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, 340); g.addColorStop(0, '#5a4a7c'); g.addColorStop(1, '#9a7a9c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 60; i++) { const x = -40 + (i % 12) * 96 + (Math.floor(i / 12) % 2) * 48, y = -30 + Math.floor(i / 12) * 74; star(c, 'rgba(255,236,190,.16)', x, y, 9); }
  for (const x of [118, 882]) { box(c, '#f0e4d0', x - 66, 66, 132, 150, 6); box(c, '#28305c', x - 56, 76, 112, 130, 3); for (let i = 0; i < 7; i++) oval(c, '#fff', x - 44 + ((i * 37) % 90), 88 + ((i * 53) % 104), 1.6, 1.6); if (x > 500) oval(c, '#ffe8b0', x + 16, 112, 17, 17); line(c, '#f0e4d0', 5, x, 76, x, 206); line(c, '#f0e4d0', 5, x - 56, 140, x + 56, 140); for (const d of [-1, 1]) poly(c, '#d8705a', x + d * 74, 58, x + d * 38, 58, x + d * 60, 140, x + d * 56, 224, x + d * 78, 224); box(c, '#8a5230', x - 84, 52, 168, 8, 4); }
  box(c, '#4a3a5c', -60, 306, 1120, 12, 0); c.fillStyle = '#b88a5c'; c.fillRect(-60, 316, 1120, 460); for (let i = 0; i < 7; i++) line(c, 'rgba(90,56,30,.35)', 2.4, -60, 336 + i * i * 7, 1060, 336 + i * i * 7); oval(c, '#5a8a9a', 500, 414, 350, 46); oval(c, '#6fa4b0', 500, 412, 326, 39);
  for (const [x, y, f] of [[66, 330, '#e8584a'], [92, 330, '#f4c84a'], [79, 304, '#4aa8e0'], [930, 330, '#5ab878'], [956, 330, '#f08a5a']] as const) { box(c, f, x - 13, y - 13, 26, 26, 3); box(c, 'rgba(255,255,255,.35)', x - 9, y - 9, 18, 4, 1); } oval(c, '#e8584a', 40 + 2 * Math.sin(t), 372, 19, 19); line(c, '#fff', 5, 24 + 2 * Math.sin(t), 366, 56 + 2 * Math.sin(t), 366);
}
/** Hamster; Mitte x, y; run: läuft, sonst sitzt er und mümmelt */
function hamster(c: Ctx, x: number, y: number, k: number, t: number, run: boolean, d = 1): void {
  c.save(); c.translate(x, y); c.scale(k * d, k); const w = run ? Math.sin(t * 26) : 0; for (const q of [-1, 1]) oval(c, '#f4b8a8', q * 6 + w * 3 * q, 10, 3.6, 2.6); oval(c, '#e0a05a', -2, 0, 14, 11.5); oval(c, '#fff4e2', 0, 4, 9, 6.5); oval(c, '#e0a05a', 8, -4, 10, 9.4); for (const q of [3, 11]) { oval(c, '#c8844a', q, -13, 4, 4); oval(c, '#f4b8a8', q, -12.6, 2.2, 2.4); } oval(c, '#fff4e2', 12, -1, 6, 5.4 + (run ? 0 : 0.8 * Math.sin(t * 14))); oval(c, '#1a1620', 9.5, -6, 1.9, 2.3); oval(c, '#fff', 10.1, -6.8, 0.7, 0.8); oval(c, '#e87a7a', 17, -3, 1.7, 1.3); for (const q of [-1.6, 1.6]) line(c, 'rgba(90,60,50,.6)', 0.8, 15, -0.4 + q * 0.4, 22, -0.6 + q * 1.6); c.restore();
}
/** Lage des Hamsters nach q Sekunden: senkrechte und schräge Rohrstücke */
function scurry(path: readonly number[], rows: number, q: number): [number, number] {
  const h = (CUP - TOP - 8) / rows; if (q < 0.35) return [X(path[0]), TOP - 30 + 26 * (q / 0.35)]; const u = (q - 0.35) / FALL, i = Math.min(rows, Math.floor(u)); return i >= rows ? [X(path[rows]), CUP + 2] : [X(path[i]) + (path[i + 1] - path[i]) * CW * (u - i), TOP - 4 + (i + u - i) * h];
}
/** Fünf Ziele unter den Röhren; das Nest hat den Stern */
function den(c: Ctx, i: number, x: number, nest: boolean, t: number): void {
  const y = CUP + 30; if (nest) { glow(c, `rgba(255,214,110,${0.6 + 0.25 * Math.sin(t * 4)})`, x, CUP + 10, 48); box(c, '#c8803c', x - 30, y - 24, 60, 24, 7); for (let q = 0; q < 9; q++) line(c, q % 2 ? '#f4d684' : '#e0b450', 4, x - 26 + q * 6.4, y - 20, x - 30 + q * 7.6, y - 33 - (q % 3) * 3); star(c, '#fff6dc', x, y - 11, 10); return; }
  if (i % 3 === 0) { oval(c, 'rgba(30,20,40,.3)', x, y, 24, 4); c.strokeStyle = '#4aa8e0'; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 18, 17, 0, 7); c.stroke(); for (let q = 0; q < 6; q++) line(c, '#a8d8f4', 2, x, y - 18, x + 16 * Math.cos(q * 1.047 + t), y - 18 + 16 * Math.sin(q * 1.047 + t)); }
  else if (i % 3 === 1) { box(c, '#f0f4fa', x - 26, y - 20, 52, 20, 9); oval(c, '#fff', x, y - 20, 27, 5); oval(c, '#7ac8ec', x, y - 20, 22, 3.4); for (const d of [-11, 2, 13]) oval(c, 'rgba(255,255,255,.9)', x + d, y - 23 - Math.abs(Math.sin(t * 2 + d)) * 3, 5, 5); }
  else { box(c, '#5ab878', x - 9, y - 33, 18, 28, 5); box(c, '#5ab878', x - 9, y - 14, 34, 14, 7); for (const q of [-28, -20]) box(c, '#fff', x - 9, y + q, 18, 4, 0); oval(c, '#e8584a', x + 21, y - 6, 5.6, 6); }
}
function tubes(c: Ctx, s: MarblesShot, t: number, b: number): void {
  const { ramps, goal, best } = marbleBoard(s.seed, s.round), rows = ramps.length, T = marbleTime(rows); if (s.home) b += T + 0.02; const h = (CUP - TOP - 8) / rows, roll = s.what === 'roll', path = roll ? marblePath(ramps, s.hole ?? 0) : [], q = Math.min(b, T + 0.1), home = roll && b > T, won = path[rows] === goal, y0 = TOP - 4;
  for (const x of [L + 24, L + W - 24]) box(c, '#4a3226', x - 7, 340, 14, 70, 2); box(c, 'rgba(12,14,28,.35)', L - 14, 64, W + 40, 304, 12); box(c, '#8a5a3a', L - 20, 58, W + 40, 304, 12); box(c, '#3c4a72', L - 10, TOP - 8, W + 20, CUP - TOP + 46, 6); for (let i = 0; i < 40; i++) oval(c, 'rgba(255,255,255,.07)', L + ((i * 97) % W), TOP + 6 + ((i * 61) % 226), 3, 3);
  const pipes = (f: string, w: number, dx = 0): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); ramps.forEach((r, y) => r.forEach((d, x) => { c.moveTo(X(x) + dx, y0 + y * h); c.lineTo(X(x + d) + dx, y0 + (y + 1) * h); })); for (let i = 0; i < MARBLES_COLS; i++) { c.moveTo(X(i) + dx, y0 - 8); c.lineTo(X(i) + dx, y0); } c.stroke(); };
  pipes('#1f2a4a', 29); pipes('#9ad0ea', 25); pipes('#5f86b4', 20); pipes('rgba(255,255,255,.4)', 2.6, -6); ramps.forEach((r, y) => r.forEach((d, x) => { if (d) for (const u of [0.02, 0.98]) oval(c, ['#f4c84a', '#f08a5a', '#7ad09a'][(x + y) % 3], X(x) + d * CW * u, y0 + (y + u) * h, 4.4, 4.4); }));
  for (let i = 0; i < MARBLES_COLS; i++) { const on = roll && i === s.hole; if (!roll) glow(c, `rgba(255,220,140,${0.35 + 0.15 * Math.sin(t * 3 + i)})`, X(i), 80, 34); oval(c, on ? '#ffd27a' : '#f0e4c8', X(i), 79, 16, 16); c.fillStyle = '#3a2a2a'; c.font = '800 20px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), X(i), 86); den(c, i, X(i), i === goal, t); }
  if (!roll) return; const trace = (p: readonly number[]): void => { c.beginPath(); for (let u = 0.35; u <= T; u += 0.03) c.lineTo(...scurry(p, rows, u)); c.lineTo(X(p[rows]), CUP - 2); };
  if (home && !won) { trace(marblePath(ramps, best)); c.setLineDash([9, 9]); c.lineDashOffset = -t * 26; c.strokeStyle = '#2a2040'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 4.6; c.stroke(); c.setLineDash([]); }
  const [x, y] = scurry(path, rows, q), [z] = scurry(path, rows, q + 0.05); if (!home) { glow(c, 'rgba(255,240,180,.7)', x, y, 26); hamster(c, x, y, 0.86, t, true, z < x - 0.5 ? -1 : 1); return; }
  const v = b - T; hamster(c, x, CUP + 2 - (won ? 10 * Math.abs(Math.sin(v * 8)) : 0), 1.15, t, false); if (won) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = 74 * ease(v, 0, 0.6); c.globalAlpha = 1 - ease(v, 0.6, 1.3); star(c, i % 2 ? '#ffd27a' : '#fff0c8', X(goal) + r * Math.cos(a), CUP + r * 0.8 * Math.sin(a), 7); } c.globalAlpha = 1;
}
function board(c: Ctx, s: MarblesShot, t: number, b: number): void {
  if (furry) { tubes(c, s, t, b); return; }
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
  c.save(); c.lineCap = c.lineJoin = 'round'; furry = !!s.kit; if (furry) nursery(c, t); else park(c, t); const show = s.what === 'scene' || s.what === 'end';
  if (show) { c.save(); c.translate(500, 300); c.scale(0.68, 0.68); c.translate(-500, -230); board(c, { ...s, what: 'ask' }, t, b); c.restore(); for (let i = 0; i < 6; i++) child(c, 250 + i * 100, 402 + (i % 2) * 8 - 23, 1, i, t, 'glad'); if (s.what === 'end') for (let i = 0; i < 8 * (s.n ?? 1); i++) { const u = (t * 0.45 + i / 13) % 1; oval(c, ['#e8584a', '#3f8ac8', '#ffd27a', '#5aa878'][i % 4], 200 + ((i * 137) % 600), 60 + 340 * u, 6, 6); } }
  else { for (const [x, i] of [[232, 0], [768, 1], [182, 2], [818, 3]] as const) child(c, x, 392 - 23, 1.05, i, t, s.home && s.hole === marbleBoard(s.seed, s.round).best ? 'glad' : 'oh'); board(c, s, t, b); }
  c.restore();
}
export function marblesCard(c: WinCtx): string {
  const { s, esc } = c, x = s.marbles!, going = x.got.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'hamster' : 'marbles', 'play:marbles')}<b>${esc(say(x.kit ? 'mrb_t_1' : 'mrb_t'))}</b><p>${esc(say(x.kit ? 'mrb_in_1' : 'mrb_in'))}</p><div class="aims"><button data-a="film" data-v="${MARBLES_FILM}">${c.icon('Play')}<span>${esc(say((going ? 'mrb_on' : 'mrb_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'mrb_go_s_1' : 'mrb_go_s', { a: MARBLES_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'marbles', hole: null }))}">${esc(say(x.kit ? 'mrb_no_1' : 'mrb_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
