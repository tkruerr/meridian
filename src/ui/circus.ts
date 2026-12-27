// Der Tierturm: Manege mit Turm links und wartenden Tieren rechts, dazu Sturz und Schlussbild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { CIRCUS_STAB, circusLeft, type CircusBeast } from '../sim/circus';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CIRCUS_FILM = 76; // Platz in FILMS (main.ts)
/** order: Turm von unten nach oben (Nummern in cast), add: das oberste ist gerade erst gesprungen, fall: der Turm kippt */
export interface CircusShot { what: 'start' | 'tower' | 'end'; cast?: readonly CircusBeast[]; order?: readonly number[]; add?: boolean; fall?: boolean; done?: boolean; n?: number }
const TALL = [62, 54, 50, 46, 42, 44], SPOTS: Record<number, readonly (readonly [number, number])[]> = { 4: [[566, 208], [706, 208], [566, 344], [706, 344]], 5: [[520, 208], [630, 208], [740, 208], [566, 344], [706, 344]] }, FLOOR = 372, TX = 338;
/** Tippfläche eines wartenden Tieres */
export const circusSpot = (i: number, n: number): [number, number, number, number] => [SPOTS[n][i][0] - 53, SPOTS[n][i][1] - 78, 106, 122];
/** Tier von der Seite, Füße bei 0, Rücken bei -TALL */
function beast(c: Ctx, kind: number, x: number, y: number, k: number, t: number, mood: 'calm' | 'glad' | 'oh', a = 0): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const h = TALL[kind], F = ['#9aa7b8', '#9a6a42', '#f0ece2', '#d99a4e', '#4a4650', '#f7f3ea'][kind], D = ['#7f8c9e', '#7a5030', '#d3ccbc', '#b97c38', '#34313a', '#ddd5c4'][kind], w = [40, 36, 30, 28, 24, 20][kind], hx = w * 0.92, hy = -h + [6, 2, 0, 0, 0, -2][kind], sw = 3 * Math.sin(t * 3 + kind);
  if (kind === 5) { for (const d of [-5, 5]) { line(c, '#e8a020', 4, d, -12, d, 0); line(c, '#e8a020', 3, d - 5, 0, d + 6, 0); } for (const [q, f] of [[-26, '#2f7a5a'], [-20, '#c8402f'], [-13, '#2f5a9a']] as const) { c.strokeStyle = f; c.lineWidth = 7; c.beginPath(); c.moveTo(-10, -22); c.quadraticCurveTo(q - 10, -44 + sw, q - 4, -50 - q * 0.4); c.stroke(); } oval(c, F, 0, -25, 20, 16); oval(c, D, -3, -25, 11, 8); }
  else { for (const d of [-w * 0.68, -w * 0.3, w * 0.3, w * 0.68]) { line(c, D, [15, 12, 7, 7, 6][kind], d, -h * 0.45, d, -3); box(c, kind === 2 ? '#5a4a3a' : D, d - [8, 7, 4, 5, 4][kind], -5, [16, 14, 8, 10, 8][kind], 5, 2); } c.strokeStyle = D; c.lineWidth = [5, 9, 5, 7, 6][kind]; c.beginPath(); c.moveTo(-w * 0.9, -h * 0.65); c.quadraticCurveTo(-w * 1.25, -h * 0.8 + sw, -w * (kind > 2 ? 1.3 : 1.12), -h * (kind > 2 ? 1.1 : 0.5) + sw); c.stroke(); c.fillStyle = F; c.beginPath(); c.roundRect(-w, -h, w * 2, h * 0.68, h * 0.3); c.fill(); box(c, ['#c8402f', '#2f7ac8', '#2f9a6a', '#8a4ab8', '#e8b020'][kind], -w * 0.42, -h, w * 0.84, h * 0.4, 3); box(c, '#ffe08a', -w * 0.42, -h * 0.66, w * 0.84, 4, 1); }
  c.translate(hx, hy); const r = [18, 16, 13, 13, 13, 10][kind];
  if (kind === 0) { oval(c, D, -13, 1, 13, 18); c.strokeStyle = F; c.lineWidth = 9; c.beginPath(); c.moveTo(12, 6); c.quadraticCurveTo(26, 16, 20, 32); c.quadraticCurveTo(18, 40, 27, 38 - (mood === 'glad' ? 16 : 0)); c.stroke(); line(c, '#fff', 5, 9, 12, 17, 18); }
  if (kind === 1) for (const d of [-9, 8]) oval(c, D, d, -14, 6); if (kind === 2) for (const d of [-5, 3]) line(c, '#a08a6a', 5, d, -10, d - 9, -24); if (kind === 3) line(c, D, 9, -7, -6, -13, 8); if (kind === 4) for (const d of [-7, 6]) { c.fillStyle = F; c.beginPath(); c.moveTo(d - 6, -8); c.lineTo(d + (d < 0 ? -3 : 3), -22); c.lineTo(d + 6, -8); c.fill(); }
  if (kind === 5) for (const d of [-5, 0, 5]) oval(c, '#d8402f', d, -11, 4.5, 6); oval(c, F, 0, 0, r, r * 0.95);
  if (kind === 5) { c.fillStyle = '#f0a020'; c.beginPath(); c.moveTo(8, -3); c.lineTo(20, 1); c.lineTo(8, 5); c.fill(); oval(c, '#d8402f', 9, 9, 4, 6); } else if (kind) { oval(c, kind === 1 ? '#d9b48a' : kind === 4 ? '#f0ece2' : '#fff', r * 0.6, 4, r * 0.55, r * 0.42); oval(c, '#2a2024', r * 0.95, 1, 3); if (kind === 2) line(c, F, 5, r * 0.4, 10, r * 0.3, 20); }
  oval(c, '#fff', r * 0.25, -4, mood === 'oh' ? 5 : 3.6); oval(c, '#1c181b', r * 0.25 + 1.2, -4, 2); if (mood === 'oh') { oval(c, '#5a2a22', r * 0.6, 9, 3, 4); oval(c, '#8ad8ff', -r * 0.6, -r - 2 + ((t * 20) % 10), 3, 4.5); } c.restore();
}
/** Gewicht grau, Kraft grün, zu wenig Kraft rot */
function tag(c: Ctx, x: number, y: number, what: 'weight' | 'power', n: number, k = 1): void {
  c.save(); c.translate(x, y); c.scale(k, k); const f = what === 'weight' ? '#59616e' : n < 0 ? '#c8301f' : '#2f8a4a'; box(c, '#fff', -23, -14, 46, 28, 14); box(c, f, -21, -12, 42, 24, 12); if (what === 'weight') { c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.arc(-9, -5, 3.4, 2.6, 6.9); c.stroke(); oval(c, '#fff', -9, 2.5, 5.6, 5); } else { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-2.5, 0); c.lineTo(-6.5, 0); c.lineTo(-6.5, 7); c.lineTo(-11.5, 7); c.lineTo(-11.5, 0); c.lineTo(-15.5, 0); c.fill(); } c.fillStyle = '#fff'; c.font = '800 18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n).replace('-', '−'), 8, 1.5); c.restore();
}
function ring(c: Ctx, t: number): void {
  c.fillStyle = '#7a1f3a'; c.fillRect(-60, -60, 1120, 840); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#f3e2c0' : '#c23a44'; c.beginPath(); c.moveTo(500, -150); c.lineTo(-140 + i * 92, 236); c.lineTo(-48 + i * 92, 236); c.fill(); } c.fillStyle = 'rgba(60,10,30,.28)'; c.fillRect(-60, -60, 1120, 300); for (let i = 0; i < 12; i++) { const x = -20 + i * 95, y = 58 + 16 * Math.sin((i * Math.PI) / 1.5); oval(c, (i + Math.floor(t * 2)) % 2 ? '#ffe680' : '#ffb84a', x, y, 5); }
  box(c, '#4a1630', -60, 226, 1120, 70, 0); for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const x = i * 42 - 30 + r * 20, y = 246 + r * 24 - (Math.sin(t * 5 + i * 1.7) > 0.8 ? 4 : 0); oval(c, ['#d9a274', '#8a5a3c', '#f0c9a4'][i % 3], x, y, 8, 9); oval(c, ['#2f7ac8', '#d8a02f', '#3f9a5a', '#c85a8a'][(i + r) % 4], x, y + 17, 12, 9); }
  box(c, '#c23a44', -60, 288, 1120, 26, 0); for (let i = 0; i < 20; i++) oval(c, '#ffe08a', i * 58 - 40, 301, 5); c.fillStyle = '#e2b468'; c.fillRect(-60, 312, 1120, 470); oval(c, '#ecc684', 500, 390, 470, 70);
}
function tower(c: Ctx, s: CircusShot, t: number, b: number): void {
  const cast = s.cast!, order = s.order ?? [], left = circusLeft(cast, order), last = order.length - 1, jump = s.add ? ease(b, 0, 0.55) : 1, spots = SPOTS[cast.length]; box(c, '#8a4a2a', TX - 62, FLOOR - 3, 124, 20, 5); box(c, '#ffe08a', TX - 62, FLOOR + 3, 124, 5, 0);
  const top = FLOOR - 3 - cast.reduce((n, q) => n + TALL[q.kind] - 3, 0); line(c, '#e8dcc0', 3, TX + 94, 30, TX + 94, top - 6); c.strokeStyle = '#ffe08a'; c.lineWidth = 4; c.beginPath(); c.arc(TX + 94, top + 2, 8, 0, 7); c.stroke();
  cast.forEach((q, i) => { const [x, y] = spots[i], used = order.includes(i); box(c, used ? 'rgba(120,70,30,.16)' : 'rgba(255,248,228,.92)', x - 53, y - 78, 106, 122, 12); if (used) return; beast(c, q.kind, x - 6, y - 3, 0.98, t, 'calm'); tag(c, x - 25, y + 25, 'weight', q.weight); tag(c, x + 25, y + 25, 'power', q.power); });
  const fall = s.fall ? ease(b, 0.7, 1.6) : 0, tight = left.some((n) => n < 2); let y = FLOOR - 3;
  order.forEach((q, i) => { const k = cast[q].kind, fresh = i === last && jump < 1, [sx, sy] = spots[q], sway = (s.fall ? 9 : tight ? 2.4 : 1.2) * Math.sin(t * (s.fall ? 13 : 3)) * (i / 4), x1 = TX + sway, px = fresh ? sx + (x1 - sx) * jump : x1, py = fresh ? sy + (y - sy) * jump - 110 * Math.sin(jump * Math.PI) : y, side = i % 2 ? 1 : -1, fx = TX + side * (30 + 34 * i), fy = FLOOR + 26 + (i % 3) * 7;
    if (fall > 0) beast(c, k, px + (fx - px) * fall, py + (fy - py) * fall - 60 * Math.sin(fall * Math.PI), 1, t, 'oh', side * fall * (fall < 1 ? 5 : 6.283)); else beast(c, k, px, py, 1, t, s.done ? 'glad' : s.fall || left[i] < 1 ? 'oh' : 'calm'); if (!fresh && !fall) tag(c, TX - 74, y - TALL[k] / 2, 'power', left[i], 0.95); y -= TALL[k] - 3; });
  if (fall >= 1) for (let i = 0; i < 9; i++) { const q = (t * 0.7 + i / 9) % 1; line(c, `rgba(232,190,80,${1 - q})`, 4, TX - 110 + i * 28, FLOOR - 10 - 60 * q, TX - 98 + i * 28, FLOOR - 16 - 60 * q); }
  if (s.done) { const q = ease(b, 0.6, 1.4), fy = 60 + 0 * q; c.fillStyle = '#ffd52e'; c.beginPath(); c.moveTo(TX + 94, fy); c.lineTo(TX + 94 + 74 * q, fy + 18 + 4 * Math.sin(t * 6)); c.lineTo(TX + 94, fy + 38); c.fill(); for (let i = 0; i < 26; i++) { const u = (t * 0.3 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], 210 + ((i * 97) % 580), -10 + 400 * u, 7, 11, 2); } }
}
function boss(c: Ctx, x: number, y: number, k: number, t: number): void { c.save(); c.translate(x, y); c.scale(k, k); child(c, 0, 0, 1, 2, t, 'ask'); box(c, '#b8202f', -16, -37, 32, 34, 7); for (const d of [-26, -17, -8]) oval(c, '#ffe08a', 0, d, 2.4); box(c, '#23272f', -20, -72, 40, 6, 3); box(c, '#23272f', -13, -100, 26, 30, 3); box(c, '#c8402f', -13, -78, 26, 6, 0); line(c, '#6a3a1c', 3, -9, -45, 9, -45); c.restore(); }
export function drawCircus(c: Ctx, s: CircusShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; ring(c, t);
  if (s.what === 'tower') tower(c, s, t, b);
  else {
    const end = s.what === 'end', m = end ? 'glad' : 'calm', hop = (i: number): number => (end ? 12 * Math.abs(Math.sin(t * 5 + i)) : 0); beast(c, 0, 390, 366 - hop(0), 1.7, t, m); beast(c, 5, 372, 264 - hop(0), 1.1, t, m); beast(c, 1, 610, 366 - hop(1), 1.5, t, m); beast(c, 2, 700, 408 - hop(2), 1.3, t, m); beast(c, 3, 336, 416 - hop(3), 1.25, t, m); beast(c, 4, 590, 424 - hop(4), 1.2, t, m); boss(c, 494, 392, 1.35, t);
    if (end) for (let i = 0; i < 40; i++) { const q = (t * 0.24 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 460 * q, 8, 12, 2); }
  }
  c.restore();
}
export function circusCard(c: WinCtx): string {
  const { s, esc } = c, x = s.circus!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('elephant', 'play:circus')}<b>${esc(say('twr_t'))}</b><p>${esc(say('twr_in'))}</p><div class="aims"><button data-a="film" data-v="${CIRCUS_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.falls || x.order.length ? 'twr_on' : 'twr_go'))}<small>${esc(say('twr_go_s', { a: CIRCUS_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'circus', beast: -1 }))}">${esc(say('twr_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
