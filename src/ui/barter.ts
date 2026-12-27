// Der Tauschmarkt: Stände mit zwei Sachen (nimmt, gibt), darunter die eigene Sache, übrige Tausche und das Ziel, dazu Anfang und Schluss (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { BARTER_STAB, barterHeld, type BarterMarket } from '../sim/barter';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const BARTER_FILM = 78; // Platz in FILMS (main.ts)
/** way: besuchte Stände, add: der letzte Tausch passiert gerade, sad: keiner will die Sache mehr */
export interface BarterShot { what: 'start' | 'market' | 'end'; market?: BarterMarket; way?: readonly number[]; add?: boolean; sad?: boolean; done?: boolean; n?: number }
const seat = (i: number, n: number): [number, number] => (n > 6 ? [289 + (i % 4) * 141, i < 4 ? 72 : 202] : [312 + (i % 3) * 188, i < 3 ? 72 : 202]);
export const barterSpot = (i: number, n: number): [number, number, number, number] => { const [x, y] = seat(i, n); return [x - 66, y, 132, 122]; };
/** Eine Sache, etwa 48 hoch und breit, Mitte bei 0 */
function thing(c: Ctx, kind: number, x: number, y: number, k = 1): void {
  c.save(); c.translate(x, y); c.scale(k, k); const ring = (f: string, w: number, a: number, b: number, r: number, from = 0, to = 7): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(a, b, r, from, to); c.stroke(); };
  if (kind === 0) { oval(c, '#2f7ac8', 0, 0, 19); ring('#1f5a9a', 3, 0, 0, 14); for (const a of [-5, 5]) for (const b of [-5, 5]) oval(c, '#123a66', a, b, 2.8); }
  else if (kind === 1) { box(c, '#b8203a', -15, -11, 30, 33, 6); box(c, '#fff4dc', -11, -2, 22, 15, 2); oval(c, '#c8203a', 0, 6, 5); box(c, '#e8b84a', -17, -20, 34, 10, 3); }
  else if (kind === 2) { for (const d of [-14, 14]) { ring('#23303c', 3.4, d, 9, 10.5); oval(c, '#9aa7b8', d, 9, 2); } for (const [a, b, q, r] of [[-14, 9, -5, -8], [-5, -8, 9, -8], [9, -8, 0, 9], [0, 9, -14, 9], [0, 9, -7, -12], [14, 9, 8, -14]] as const) line(c, '#d8402f', 3.4, a, b, q, r); line(c, '#23303c', 4.5, -12, -13, -3, -13); line(c, '#23303c', 3.4, 8, -14, 15, -17); }
  else if (kind === 3) { box(c, '#2a2430', -22, -20, 44, 30, 3); box(c, '#443a4c', -18, -16, 36, 12, 2); box(c, '#2a2430', -24, 4, 48, 9, 2); box(c, '#fff', -21, 4, 42, 6, 0); for (let i = 0; i < 9; i++) if (i % 4 !== 2) box(c, '#17131b', -18 + i * 4.4, 4, 2.4, 3.6, 0); for (const d of [-20, 16]) box(c, '#2a2430', d, 12, 4, 10, 1); }
  else if (kind === 4) { oval(c, '#7a4a26', 0, 11, 23, 6); box(c, '#8f5a30', -12, -12, 24, 24, 7); box(c, '#d8402f', -12, 2, 24, 6, 0); }
  else if (kind === 5) { box(c, '#2f9a6a', -16, -20, 32, 40, 3); box(c, '#f6ecd0', -12, 14, 27, 5, 1); box(c, '#237a52', -16, -20, 6, 40, 2); box(c, '#ffe08a', -5, -11, 16, 4, 1); box(c, '#ffe08a', -5, -4, 11, 3, 1); }
  else if (kind === 6) { ring('#5a8ad8', 5, -17, 2, 8); line(c, '#5a8ad8', 7, 12, 6, 23, -9); oval(c, '#6a9ae8', 0, 5, 18, 14); box(c, '#5a8ad8', -9, -13, 18, 6, 3); oval(c, '#ffe08a', 0, -15, 3.5); oval(c, '#fff', -6, 2, 4, 5); }
  else if (kind === 7) { oval(c, '#fff', 0, 0, 20); for (let i = 0; i < 3; i++) { c.fillStyle = ['#e0483a', '#2f7ac8', '#f0c04a'][i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 20, i * 2.094, i * 2.094 + 1.047); c.fill(); } oval(c, '#fff', 0, 0, 5); }
  else if (kind === 8) { box(c, '#b98a3a', -3, -2, 6, 20, 0); oval(c, '#8a6428', 0, 19, 13, 4); c.fillStyle = '#ffd05a'; c.beginPath(); c.moveTo(-9, -21); c.lineTo(9, -21); c.lineTo(20, 2); c.lineTo(-20, 2); c.fill(); }
  else if (kind === 9) { c.rotate(0.6); box(c, '#5a3a24', -3, -28, 6, 30, 1); oval(c, '#d98a3a', 0, 3, 11, 9); oval(c, '#d98a3a', 0, 14, 15, 11); oval(c, '#3a2418', 0, 9, 4.5); for (const d of [-1.4, 1.4]) line(c, '#f6ecd0', 0.9, d, -26, d, 17); }
  else if (kind === 10) { for (const d of [-4, 5]) line(c, '#e8a020', 3, d, 12, d, 22); oval(c, '#fff', 0, 4, 18, 13); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-12, 6); c.lineTo(-24, -12); c.lineTo(-4, -4); c.fill(); oval(c, '#e6ddcc', -3, 4, 9, 6); oval(c, '#fff', 12, -10, 8, 9); oval(c, '#d8402f', 11, -20, 5, 4); c.fillStyle = '#f0a020'; c.beginPath(); c.moveTo(19, -12); c.lineTo(27, -9); c.lineTo(19, -6); c.fill(); oval(c, '#1c181b', 14, -12, 1.8); }
  else if (kind === 11) { for (const d of [-1, 1]) { oval(c, '#e0a820', 11 * d, -16, 7, 5); line(c, '#8a6428', 4, 9 * d, 14, 14 * d, 21); } oval(c, '#2f9a8a', 0, 1, 19); oval(c, '#fff', 0, 1, 14.5); line(c, '#23303c', 3, 0, 1, 0, -9); line(c, '#23303c', 3, 0, 1, 7, 5); }
  else if (kind === 12) { line(c, '#6a4a2a', 3.4, 0, -20, 0, 16); ring('#6a4a2a', 3.4, 5, 16, 5, 0, 3.14); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#f6ecd0' : '#8a4ab8'; c.beginPath(); c.moveTo(0, -21); c.quadraticCurveTo(-22 + i * 11, -18, -23 + i * 11.5, 2); c.lineTo(-11.5 + i * 11.5, 2); c.quadraticCurveTo(-11 + i * 11, -18, 0, -21); c.fill(); } }
  else { c.fillStyle = '#ffc93a'; c.beginPath(); c.moveTo(-22, 2); c.lineTo(20, -14); c.lineTo(22, 2); c.fill(); box(c, '#f0b428', -22, 2, 44, 16, 2); for (const [a, b, r] of [[-12, 10, 4], [3, 12, 3], [13, 7, 4.5], [10, -5, 2.6]] as const) oval(c, '#d0921c', a, b, r); }
  c.restore();
}
function square(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -40, 0, 240); g.addColorStop(0, '#8fd0f2'); g.addColorStop(1, '#f2f6e6'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 9; i++) { const x = -40 + i * 122, h = 120 + ((i * 53) % 50); box(c, ['#e8b48a', '#d9c08a', '#c8988a', '#b8c4a0'][i % 4], x, 236 - h, 112, h, 0); c.fillStyle = ['#a8543a', '#8a4a3a'][i % 2]; c.beginPath(); c.moveTo(x - 6, 238 - h); c.lineTo(x + 56, 194 - h); c.lineTo(x + 118, 238 - h); c.fill(); for (let q = 0; q < 6; q++) box(c, '#fff4cc', x + 16 + (q % 3) * 30, 252 - h + Math.floor(q / 3) * 42, 18, 24, 2); }
  c.fillStyle = '#d9c6a4'; c.fillRect(-60, 234, 1120, 560); for (let r = 0; r < 12; r++) for (let i = 0; i < 16; i++) oval(c, r % 2 ? '#cdb892' : '#e2d2b4', -40 + i * 70 + (r % 2) * 35, 252 + r * 42, 27, 13);
  for (let i = 0; i < 14; i++) { const x = -30 + i * 80, y = 34 + 9 * Math.sin((i * Math.PI) / 2 + 0.5) + 2 * Math.sin(t * 2 + i); line(c, 'rgba(255,255,255,.7)', 2, x - 40, 30, x + 40, 30); c.fillStyle = ['#e0483a', '#f0c04a', '#2f9a8a', '#5a8ad8'][i % 4]; c.beginPath(); c.moveTo(x - 11, 30); c.lineTo(x + 11, 30); c.lineTo(x, y + 18); c.fill(); }
}
const CLOTH = ['#d8402f', '#2f7ac8', '#2f9a6a', '#e0982a', '#8a4ab8', '#2f9a8a', '#c85a8a', '#6a7a3a'];
function stall(c: Ctx, x: number, y: number, i: number, want: number, give: number, live: boolean, gone: boolean, t: number, mood: 'calm' | 'glad' | 'oh'): void {
  c.save(); c.translate(x, y); if (live) { c.save(); c.shadowColor = '#fff2a0'; c.shadowBlur = 16 + 6 * Math.sin(t * 4); box(c, '#ffe680', -66, 2, 132, 120, 10); c.restore(); } box(c, '#8a5a34', -60, 8, 5, 108, 0); box(c, '#8a5a34', 55, 8, 5, 108, 0); box(c, '#6a4428', -58, 18, 116, 60, 0); child(c, 0, 74, 0.62, i, t + i, mood); // Kopf schaut über die Theke
  box(c, '#fff6e2', -62, 56, 124, 62, 6); box(c, '#e2cfa8', -62, 112, 124, 7, 3); thing(c, want, -35, 86, 0.92); if (!gone) thing(c, give, 36, 86, 0.98); line(c, '#59616e', 4, -8, 86, 7, 86); c.fillStyle = '#59616e'; c.beginPath(); c.moveTo(5, 79); c.lineTo(14, 86); c.lineTo(5, 93); c.fill();
  for (let q = 0; q < 6; q++) { c.fillStyle = q % 2 ? '#fff6e2' : CLOTH[i]; c.beginPath(); c.roundRect(-66 + q * 22, 0, 22, 22, [0, 0, 9, 9]); c.fill(); } if (!live) { c.fillStyle = 'rgba(70,52,40,.2)'; c.fillRect(-66, 0, 132, 120); } c.restore();
}
function market(c: Ctx, s: BarterShot, t: number, b: number): void {
  const m = s.market!, way = s.way ?? [], n = m.stalls.length, last = s.add ? way[way.length - 1] : -1, held = barterHeld(m, way), was = barterHeld(m, s.add ? way.slice(0, -1) : way), q = s.add ? ease(b, 0, 0.45) : 1, r = s.add ? ease(b, 0.4, 0.95) : 1, hand = [352, 362] as const, left = m.steps - way.length;
  m.stalls.forEach((w, i) => { const [x, y] = seat(i, n), now = q < 1 ? was : held; stall(c, x, y, i, w.want, w.give, w.want === now && !s.sad && !s.done, i === last && r < 1, t, i === last ? 'glad' : 'calm'); });
  c.fillStyle = 'rgba(255,250,236,.95)'; c.beginPath(); c.roundRect(300, 330, 400, 64, 32); c.fill(); oval(c, '#ffe680', hand[0], 362, 29); c.strokeStyle = '#e0a820'; c.lineWidth = 4; c.beginPath(); c.arc(648, 362, 28, 0, 7); c.stroke(); oval(c, s.done && r >= 1 ? '#ffe680' : '#fff', 648, 362, 27); c.globalAlpha = s.done && r >= 1 ? 1 : 0.55; thing(c, m.to, 648, 362, 0.92); c.globalAlpha = 1;
  for (let i = 0; i < m.steps; i++) { const x = 500 + (i - (m.steps - 1) / 2) * 38, used = i < way.length; c.fillStyle = used ? '#2f9a6a' : '#cbbfa6'; c.beginPath(); c.moveTo(x - 13, 351); c.lineTo(x + 3, 351); c.lineTo(x + 14, 362); c.lineTo(x + 3, 373); c.lineTo(x - 13, 373); c.lineTo(x - 3, 362); c.fill(); }
  if (last >= 0 && (q < 1 || r < 1)) { const [x, y] = seat(last, n); if (q < 1) thing(c, was, hand[0] + (x - 35 - hand[0]) * q, hand[1] + (y + 86 - hand[1]) * q, 1); if (r > 0) thing(c, held, x + 36 + (hand[0] - x - 36) * r, y + 86 + (hand[1] - y - 86) * r, 1); } else thing(c, held, hand[0], hand[1] + (s.sad ? 0 : 2 * Math.sin(t * 3)), 1);
  if (s.sad && r >= 1) { c.save(); c.translate(hand[0] + 26, 336); oval(c, '#c8301f', 0, 0, 13); line(c, '#fff', 4, -5, -5, 5, 5); line(c, '#fff', 4, 5, -5, -5, 5); c.restore(); } if (left < 0) return;
  if (s.done && r >= 1) for (let i = 0; i < 28; i++) { const u = (t * 0.3 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], 210 + ((i * 97) % 580), -10 + 400 * u, 7, 11, 2); }
}
export function drawBarter(c: Ctx, s: BarterShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; square(c, t);
  if (s.what === 'market') market(c, s, t, b);
  else {
    const end = s.what === 'end', great = end && (s.n ?? 0) > 1, m = end ? 'glad' : 'calm'; for (const [x, i] of [[106, 0], [894, 3], [272, 4], [728, 5]] as const) { c.save(); c.translate(x, 190); c.scale(1.15, 1.15); stall(c, 0, 0, i, 4 + i, 13 - i, false, false, t, m); c.restore(); }
    if (great) { c.save(); c.translate(560, 336); thing(c, 3, 0, 0, 3); c.restore(); child(c, 474, 402, 1.5, 1, t, 'glad'); child(c, 660, 408, 1.45, 2, t + 1, 'glad'); child(c, 350, 412, 1.4, 4, t + 2, 'glad'); thing(c, 2, 408, 380, 1.5); for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i / 6) % 1, x = 560 + 70 * Math.sin(i * 2 + q * 4), y = 262 - 170 * q; c.globalAlpha = 1 - q; oval(c, '#23303c', x, y, 7, 5); line(c, '#23303c', 3, x + 6, y, x + 6, y - 24); line(c, '#23303c', 4, x + 6, y - 24, x + 15, y - 18); } c.globalAlpha = 1; }
    else { child(c, 440, 402, 1.6, 1, t, end ? 'glad' : 'ask'); child(c, 560, 402, 1.6, 2, t + 1, m); oval(c, 'rgba(255,255,255,.94)', 500, 200, end ? 58 : 104, 44); oval(c, 'rgba(255,255,255,.94)', 470, 256, 9, 7); if (end) thing(c, 2, 500, 200, 1.5); else { thing(c, 0, 446, 200, 1.15); thing(c, 2, 550, 199, 1.4); line(c, '#59616e', 5, 480, 200, 506, 200); line(c, '#59616e', 5, 497, 192, 506, 200); line(c, '#59616e', 5, 497, 208, 506, 200); } }
  }
  c.restore();
}
export function barterCard(c: WinCtx): string {
  const { s, esc } = c, x = s.barter!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('swapmarket', 'play:barter')}<b>${esc(say('tsm_t'))}</b><p>${esc(say('tsm_in'))}</p><div class="aims"><button data-a="film" data-v="${BARTER_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.fails || x.way.length ? 'tsm_on' : 'tsm_go'))}<small>${esc(say('tsm_go_s', { a: BARTER_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'barter', stall: -1 }))}">${esc(say('tsm_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
