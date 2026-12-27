// Falschgeld: der Tresorraum mit der großen Balkenwaage und dem Münztisch (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { COIN_BAGS, COIN_STAB } from '../sim/coin';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const COIN_FILM = 47; // Platz in FILMS (main.ts)
/** l, r: Münzen auf den Schalen; tilt: Ergebnis dieser Wägung; ok: sicher echt; hit: die falsche Münze (aufgedeckt); pick: die gewählte */
export interface CoinShot { what: 'vault' | 'end'; round: number; l: readonly number[]; r: readonly number[]; tilt?: -1 | 0 | 1; ok?: readonly number[]; hit?: number; pick?: number; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', DARK = '#b8791f', BRASS = '#d8a640', PAN = 172, BEAM = 92;
const W = (n: number): number => (n > 6 ? 62 : 76);
/** Platz einer Münze auf dem Tisch */
export function coinAt(round: number, i: number): [number, number] { const n = COIN_BAGS[round], w = W(n); return [500 + (i - (n - 1) / 2) * w, 322]; }
export function coinSpot(round: number, i: number): [number, number, number, number] { const [x, y] = coinAt(round, i), w = W(COIN_BAGS[round]); return [x - w / 2, y - 34, w, 68]; }
export function coin(c: Ctx, x: number, y: number, k: number, face: 'crown' | 'fake' | 'no', num?: number): void {
  oval(c, 'rgba(0,0,0,.3)', x + 2, y + 5 * k, 25 * k, 24 * k); oval(c, face === 'fake' ? '#5d666e' : DARK, x, y + 3 * k, 25 * k); oval(c, face === 'fake' ? '#aab4bc' : GOLD, x, y, 25 * k); oval(c, face === 'fake' ? '#8d979f' : '#eab64a', x, y, 19.5 * k); oval(c, 'rgba(255,255,255,.5)', x - 9 * k, y - 12 * k, 6 * k, 3 * k);
  if (face === 'fake') { c.strokeStyle = '#3e464e'; c.lineWidth = 3 * k; c.beginPath(); c.arc(x, y + 9 * k, 6 * k, 3.5, 5.9); c.stroke(); for (const d of [-6, 6]) oval(c, '#3e464e', x + d * k, y - 4 * k, 2.4 * k); return; }
  if (num !== undefined) { c.fillStyle = '#6a430e'; c.font = `700 ${22 * k}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), x, y + 1.5 * k); } else { c.fillStyle = '#8a5a14'; c.beginPath(); c.moveTo(x - 10 * k, y + 8 * k); c.lineTo(x - 12 * k, y - 7 * k); c.lineTo(x - 5 * k, y); c.lineTo(x, y - 10 * k); c.lineTo(x + 5 * k, y); c.lineTo(x + 12 * k, y - 7 * k); c.lineTo(x + 10 * k, y + 8 * k); c.fill(); }
}
export function drawCoin(c: Ctx, s: CoinShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') end(c, s, t); else vault(c, s, t, b); c.restore(); }
function room(c: Ctx): void {
  const g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#27323f'); g.addColorStop(1, '#43505f'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460);
  for (let y = 0; y < 4; y++) for (let i = 0; i < 13; i++) { const x = -26 + i * 82, o = 26 + y * 62; box(c, '#54616f', x, o, 74, 54, 5); box(c, '#606e7d', x + 4, o + 4, 66, 46, 4); oval(c, '#8d9aa8', x + 37, o + 25, 7); line(c, '#3a4653', 2.5, x + 37, o + 25, x + 37, o + 33); }
}
function vault(c: Ctx, s: CoinShot, t: number, b: number): void {
  room(c); for (const x of [320, 680]) glow(c, 'rgba(255,214,130,.3)', x, 40, 150);
  // Säckchen links und rechts
  for (const [x, k] of [[110, 1.2], [886, 1.3], [196, 0.8]]) { oval(c, '#9a7446', x, 268, 46 * k, 40 * k); oval(c, '#b58c58', x - 6, 262, 34 * k, 30 * k); box(c, '#b58c58', x - 14 * k, 212 - 8 * k, 28 * k, 24 * k, 6); line(c, '#6a4a28', 5, x - 15 * k, 232 - 6 * k, x + 15 * k, 232 - 6 * k); coin(c, x, 270, 0.6 * k, 'crown'); }
  box(c, '#7a4f30', 40, 284, 920, 84, 14); box(c, '#8f6039', 40, 284, 920, 12, 6); box(c, '#2f6a50', 66, 296, 868, 62, 8); c.fillStyle = '#4a2f1d'; c.fillRect(-60, 366, 1120, 400); for (let i = 0; i < 16; i++) line(c, 'rgba(0,0,0,.18)', 3, 500 + (i - 7.5) * 62, 368, 500 + (i - 7.5) * 130, 720); for (const x of [96, 872]) box(c, '#6a4329', x, 366, 32, 330, 4);
  // Balkenwaage: Der Balken kippt nach der leichteren Seite, sie steigt
  const q = s.tilt === undefined ? 0 : ease(b, 0.3, 1.1), wob = s.tilt === undefined ? 0 : Math.sin(b * 7) * Math.exp(-b * 1.6) * 0.07, a = (s.tilt ?? 0) * -0.17 * q + wob, dx = PAN * Math.cos(a), dy = PAN * Math.sin(a); // tilt -1: links steigt
  box(c, '#8a6420', 430, 270, 140, 16, 6); box(c, BRASS, 491, 84, 18, 190, 6); oval(c, BRASS, 500, 80, 17); oval(c, '#f3cf7a', 496, 76, 6);
  line(c, '#8a6420', 13, 500 - dx, BEAM - dy, 500 + dx, BEAM + dy); line(c, '#f0c768', 6, 500 - dx, BEAM - dy - 2, 500 + dx, BEAM + dy - 2); line(c, '#e2604a', 4, 500, BEAM + 6, 500 + 44 * Math.sin(a), BEAM + 44);
  for (const [d, list] of [[-1, s.l], [1, s.r]] as const) {
    const x = 500 + d * dx, y = BEAM + d * dy, base = y + 116; for (const e of [-1, 1]) line(c, '#c9b98a', 2.5, x, y, x + e * 74, base); oval(c, BRASS, x, y, 7);
    c.fillStyle = '#a87a26'; c.beginPath(); c.ellipse(x, base, 82, 26, 0, 0, Math.PI); c.fill(); oval(c, '#f0c768', x, base, 82, 9);
    list.forEach((n, i) => { const m = list.length, w = m > 3 ? 38 : 46; coin(c, x + (i - (m - 1) / 2) * w, base - 20, 0.82, 'crown', n + 1); });
  }
  const n = COIN_BAGS[s.round];
  for (let i = 0; i < n; i++) { const [x, y] = coinAt(s.round, i); if (s.l.includes(i) || s.r.includes(i)) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2.5; c.setLineDash([6, 6]); c.beginPath(); c.arc(x, y, 23, 0, 7); c.stroke(); c.setLineDash([]); continue; }
    const hit = s.hit === i, up = hit ? 8 * ease(b, 0.2, 0.6) : 0; if (hit) glow(c, 'rgba(255,120,100,.8)', x, y - up, 50); if (s.pick === i) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y - up, 30, 0, 7); c.stroke(); } coin(c, x, y - up, 1, hit && b > 0.5 ? 'fake' : 'crown', i + 1); if (s.ok?.includes(i) && !hit) { oval(c, '#2f9a5a', x + 17, y - 18, 10); line(c, '#fff', 3, x + 12, y - 18, x + 16, y - 14); line(c, '#fff', 3, x + 16, y - 14, x + 22, y - 23); } }
  for (let i = 0; i < 5; i++) teller(c, 300 + i * 100, 520, 1.25, i, t, s.hit === undefined ? 'look' : s.hit === s.pick ? 'glad' : 'oh'); // auf dem Handy unter dem Tisch
}
function teller(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'look' | 'glad' | 'oh'): void {
  const sk = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4]; c.save(); c.translate(x, y - (mood === 'glad' ? 7 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(k, k); for (const d of [-7, 7]) line(c, '#1f2636', 9, d, -8, d, 28); box(c, ['#34527a', '#7a3f4a', '#3f6a55', '#6a5530', '#54457a'][i], -19, -52, 38, 50, 10); box(c, '#f5f0e4', -7, -52, 14, 24, 2); line(c, '#d8453a', 4, 0, -48, 0, -32);
  for (const d of [-1, 1]) { const h = mood === 'glad' ? -84 - 5 * Math.sin(t * 6 + i) : mood === 'oh' ? -62 : -24; line(c, sk, 7, 17 * d, -44, (mood === 'oh' ? 13 : 27) * d, h); } oval(c, sk, 0, -68, 15, 17); c.fillStyle = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc', '#5a3a22'][i]; c.beginPath(); c.ellipse(0, -73, 16, 13, 0, Math.PI, 0); c.fill(); const look = mood === 'look' ? 1.6 * Math.sin(t * 0.9 + i) : 0; for (const d of [-5.5, 5.5]) { oval(c, '#fff', d, -67, 3.8); oval(c, INK, d + look, -67.6, 2); } c.strokeStyle = '#6a2e22'; c.lineWidth = 2.4; c.beginPath(); if (mood === 'oh') oval(c, '#5a2a22', 0, -58, 3, 4); else { c.arc(0, -62, 5, 0.3, 2.8); c.stroke(); } c.restore();
}
function end(c: Ctx, s: CoinShot, t: number): void {
  const n = s.n ?? 1; room(c); glow(c, 'rgba(255,214,110,.6)', 500, 250, 300); c.fillStyle = '#4a2f1d'; c.fillRect(-60, 330, 1120, 440); box(c, '#7a4f30', 200, 318, 600, 50, 10); box(c, '#8f6039', 200, 318, 600, 11, 5);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - r * 2; i++) coin(c, 446 + (i - (6 - r * 2) / 2) * 46, 306 - r * 38, 0.95, 'crown');
  // Die Falschen kommen unter die Glasglocke
  box(c, '#5a3a22', 592, 300, 116, 18, 5); for (let i = 0; i < n; i++) coin(c, 650 + (i - (n - 1) / 2) * 31, 284, 0.58, 'fake'); c.strokeStyle = 'rgba(220,240,255,.75)'; c.lineWidth = 4; c.fillStyle = 'rgba(200,230,255,.13)'; c.beginPath(); c.moveTo(598, 300); c.lineTo(598, 258); c.arc(650, 258, 52, Math.PI, 0); c.lineTo(702, 300); c.fill(); c.stroke(); oval(c, '#dfeefa', 650, 202, 7);
  for (let i = 0; i < 5; i++) teller(c, 288 + i * 106, 500, 1.3, i, t, 'glad'); for (let i = 0; i < 10; i++) { const w = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.9), x = 320 + ((i * 97) % 360), y = 150 + ((i * 61) % 160); c.globalAlpha = w; line(c, '#fff', 3, x, y - 9, x, y + 9); line(c, '#fff', 3, x - 9, y, x + 9, y); } c.globalAlpha = 1;
}
export function coinCard(c: WinCtx): string {
  const { s, esc } = c, x = s.coin!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('scales', 'play:coin')}<b>${esc(t('cn_t'))}</b><p>${esc(t('cn_in'))}</p><div class="aims"><button data-a="film" data-v="${COIN_FILM}">${c.icon('Scale')}<span>${esc(t(x.round || x.log.length ? 'cn_on' : 'cn_go'))}<small>${esc(t('cn_go_s', { a: COIN_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'coin', pick: -1 }))}">${esc(t('cn_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
