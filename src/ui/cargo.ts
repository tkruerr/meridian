// Frachtflug: aufgeschnittenes Transportflugzeug auf einem Bock, das wie eine Wippe kippt, und der Abwurf mit Fallschirmen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { CARGO_ARM, CARGO_STAB, cargoSwap, cargoTilt } from '../sim/cargo';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
type Flag = (l: Land, x: number, y: number, w: number, h: number) => void;
export const CARGO_FILM = 62; // Platz in FILMS (main.ts)
/** l: Gewichte vom Heck zur Nase; pick: diese Kiste ist ausgesucht; swap: diese beiden haben gerade getauscht; off: steht waagrecht und startet */
export interface CargoShot { what: 'camp' | 'hold' | 'end'; l?: readonly number[]; pick?: number; swap?: readonly [number, number]; off?: boolean; own: Land; n?: number }
const PY = 316, FLOOR = 286, CW = 72, lean = (v: number): number => Math.max(-0.1, Math.min(0.1, v * 0.006)), step = (n: number): number => (n === 4 ? 100 : 80), high = (w: number): number => 42 + w * 4;
const armOf = (n: number, i: number): number => CARGO_ARM[n === 4 ? 0 : 1][i] * step(n);
/** Platz einer Kiste im gekippten Flugzeug */
export function cargoSpot(l: readonly number[], i: number): [number, number, number, number] { const a = lean(cargoTilt(l)), u = armOf(l.length, i), v = FLOOR - PY - 38, x = 500 + u * Math.cos(a) - v * Math.sin(a), y = PY + u * Math.sin(a) + v * Math.cos(a); return [x - 38, y - 48, 76, 94]; }
const WOOD = ['#c8935a', '#b98248', '#d6a56c'];
/** Kiste mit Gewicht und einem kleinen Bild vom Inhalt, Fußpunkt unten in der Mitte */
function crate(c: Ctx, w: number, x: number, y: number, k = 1, sel = false): void {
  const h = high(w); c.save(); c.translate(x, y); c.scale(k, k); if (sel) { c.shadowColor = '#ffe27a'; c.shadowBlur = 22; } box(c, '#8a5c2e', -CW / 2, -h, CW, h, 4); c.shadowBlur = 0; box(c, WOOD[w % 3], -CW / 2 + 4, -h + 4, CW - 8, h - 8, 2); for (let i = 1; i < 3; i++) line(c, 'rgba(90,50,16,.35)', 2, -CW / 2 + 5, -h + (h * i) / 3, CW / 2 - 5, -h + (h * i) / 3);
  c.fillStyle = '#3a2412'; c.font = '800 27px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; oval(c, '#fff8e4', 0, -h / 2, 18); c.fillStyle = '#3a2412'; c.fillText(String(w), 0, -h / 2 + 1);
  c.save(); c.translate(0, -h); if (w % 4 === 1) { box(c, '#ffffff', -13, -10, 26, 10, 2); box(c, '#d8433a', -2.5, -9, 5, 8, 0); box(c, '#d8433a', -5, -6.5, 10, 3, 0); } else if (w % 4 === 2) { oval(c, '#a86a3a', 0, -8, 8); oval(c, '#a86a3a', -6, -15, 3.5); oval(c, '#a86a3a', 6, -15, 3.5); oval(c, '#22180f', -3, -9, 1.3); oval(c, '#22180f', 3, -9, 1.3); } else if (w % 4 === 3) { box(c, '#4f86c6', -18, -8, 36, 8, 4); box(c, '#e2a13c', -15, -14, 30, 7, 3); } else for (const u of [-9, 0, 9]) oval(c, u ? '#e2583c' : '#7fb83c', u, -5, 5.5); c.restore(); c.restore();
}
/** Flugzeug um den Drehpunkt unter der Mitte; cut: aufgeschnitten, damit man die Kisten sieht */
function plane(c: Ctx, own: Land, flag: Flag, cut: boolean, t: number, spin: boolean): void {
  const g = c.createLinearGradient(0, -190, 0, 10); g.addColorStop(0, '#dfe7ea'); g.addColorStop(1, '#8fa1a8'); c.fillStyle = '#93a5ac'; c.beginPath(); c.moveTo(-300, -120); c.lineTo(-388, -262); c.lineTo(-338, -262); c.lineTo(-214, -160); c.fill(); flag(own, -348, -238, 44, 28);
  c.fillStyle = g; c.beginPath(); c.moveTo(-392, -118); c.quadraticCurveTo(-300, -176, -200, -178); c.lineTo(286, -178); c.quadraticCurveTo(380, -160, 404, -84); c.quadraticCurveTo(396, -22, 300, -8); c.lineTo(-250, -8); c.quadraticCurveTo(-340, -50, -392, -118); c.fill();
  if (cut) { box(c, '#3f4d56', -292, -156, 584, 134, 14); const q = c.createLinearGradient(0, -156, 0, -22); q.addColorStop(0, '#5d6f7a'); q.addColorStop(1, '#46555f'); c.fillStyle = q; c.beginPath(); c.roundRect(-286, -150, 572, 124, 10); c.fill(); for (let i = -3; i <= 3; i++) line(c, 'rgba(255,255,255,.10)', 5, i * 82, -150, i * 82, -30); for (const u of [-200, 0, 200]) { glow(c, 'rgba(255,236,180,.45)', u, -138, 60); box(c, '#fff3c8', u - 16, -148, 32, 5, 2); } }
  else for (let i = 0; i < 8; i++) oval(c, '#4c6a80', -190 + i * 58, -112, 11);
  c.fillStyle = '#6fb2d2'; c.beginPath(); c.moveTo(312, -146); c.quadraticCurveTo(362, -132, 380, -96); c.lineTo(322, -96); c.closePath(); c.fill(); line(c, '#e6eef0', 4, 346, -134, 346, -96);
  c.fillStyle = '#7e9199'; c.beginPath(); c.moveTo(-120, -178); c.lineTo(96, -178); c.lineTo(66, -196); c.lineTo(-92, -196); c.fill();
  for (const u of [-34, 58]) { box(c, '#5f7078', u - 26, -200, 56, 24, 10); if (spin) { c.fillStyle = 'rgba(230,240,245,.4)'; c.beginPath(); c.ellipse(u + 34, -188, 5, 40 + 3 * Math.sin(t * 60), 0, 0, 7); c.fill(); } else line(c, '#39464c', 6, u + 34, -222, u + 34, -154); oval(c, '#39464c', u + 33, -188, 6); }
}
function meadow(c: Ctx, t: number, y: number): void {
  const g = c.createLinearGradient(0, -40, 0, y); g.addColorStop(0, '#6ea9d6'); g.addColorStop(1, '#fbe6c0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, y + 70); glow(c, 'rgba(255,236,170,.7)', 214, 110, 150); for (let i = 0; i < 4; i++) for (const [u, v, r] of [[0, 0, 26], [28, -9, 22], [54, 3, 20]]) oval(c, 'rgba(255,255,255,.75)', ((i * 300 + t * 7) % 1200) - 90 + u, 96 + (i % 2) * 58 + v, r);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#7fa277' : '#93b487'; c.beginPath(); c.ellipse(i * 150 - 20, y + 6, 130, 50 + (i % 3) * 16, 0, 0, 7); c.fill(); } const f = c.createLinearGradient(0, y, 0, 700); f.addColorStop(0, '#86b25a'); f.addColorStop(1, '#4f7a3c'); c.fillStyle = f; c.fillRect(-60, y, 1120, 720 - y);
}
function worker(c: Ctx, x: number, y: number, k: number, d: number, t: number, glad: boolean): void { c.save(); c.translate(x, y); c.scale(k * d, k); line(c, '#34405a', 7, -5, -18, -6, 0); line(c, '#34405a', 7, 5, -18, 6, 0); box(c, '#f08a2a', -12, -46, 24, 30, 7); line(c, '#fff3a8', 4, -11, -32, 11, -32); line(c, '#f08a2a', 7, 9, -40, 22, glad ? -60 + 3 * Math.sin(t * 8) : -34); if (glad) line(c, '#f08a2a', 7, -9, -40, -22, -60 - 3 * Math.sin(t * 8)); oval(c, '#d99b70', 1, -56, 11); oval(c, '#22242c', 5, -56, 1.5); c.strokeStyle = '#2f3a48'; c.lineWidth = 4; c.beginPath(); c.arc(0, -57, 13, Math.PI, 0); c.stroke(); oval(c, '#2f3a48', -10, -55, 5); c.restore(); }
function level(c: Ctx, v: number): void {
  const q = Math.max(-1, Math.min(1, v / 20)), ok = !v; box(c, 'rgba(20,30,40,.55)', 366, 56, 268, 40, 20); box(c, ok ? '#9be36a' : '#d9ec7a', 380, 64, 240, 24, 12); for (const x of [478, 522]) line(c, '#3c5a1e', 3, x, 64, x, 88); oval(c, 'rgba(255,255,255,.95)', 500 - q * 98, 76, 10.5); // die Blase steigt zur leichteren Seite
  c.fillStyle = '#fff'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(20,40,60,.7)'; c.lineWidth = 4; for (const [s, x] of [[say('hx_tail'), 336], [say('hx_nose'), 664]] as const) { c.strokeText(s, x, 77); c.fillText(s, x, 77); }
}
export function drawCargo(c: Ctx, s: CargoShot, t: number, b: number, flag: Flag): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'end') {
    meadow(c, t, 330); c.save(); c.translate(500 + 190 * Math.sin(t * 0.12), 176 + 5 * Math.sin(t)); c.scale(0.42, 0.42); plane(c, s.own, flag, false, t, true); c.restore();
    for (let i = 0; i < 5; i++) { const x = 312 + i * 92, d = i % 2, q = Math.min(1, ease(b, 0.2 + i * 0.35, 3.4 + i * 0.35)), y = 186 + (160 + d * 34) * q, w = 9 * Math.sin(t * 1.6 + i) * (1 - q); c.save(); c.translate(x + w, y); if (q < 1) { for (const u of [-34, -12, 12, 34]) line(c, 'rgba(80,60,40,.7)', 1.6, u, -78, u * 0.4, -26); c.fillStyle = ['#e2583c', '#f5c23a', '#4f9ad6', '#7fb83c', '#c86ad0'][i]; c.beginPath(); c.arc(0, -78, 38, Math.PI, 0); for (const u of [25, 0, -25]) c.quadraticCurveTo(u, -90, u - 13, -78); c.fill(); } crate(c, [5, 2, 3, 4, 6][i], 0, 8, 0.52); c.restore(); }
    for (const [x, i] of [[330, 0], [402, 1], [470, 2], [548, 3], [618, 4], [684, 5]] as const) child(c, x, 420 + (i % 2) * 8, 0.72, i, t, 'glad'); if ((s.n ?? 3) > 1) for (let i = 0; i < 36; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#5ad0a0', '#ffffff'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 620 * q, 8, 11, 2); }
    c.restore(); return;
  }
  const hold = s.what === 'hold', fly = s.off ? ease(b, 1.2, 3.4) : 0; meadow(c, t, 352); box(c, '#8f9aa0', -60, 366, 1120, 34, 0); for (let i = 0; i < 12; i++) box(c, '#f3f0dc', i * 100 - 50 - ((fly * 900) % 100), 381, 50, 5, 1);
  if (!hold) { c.save(); c.translate(500, 372); c.rotate(-0.09); c.scale(0.8, 0.8); plane(c, s.own, flag, true, t, false); [5, 9, 7].forEach((w, i) => crate(c, w, -90 + i * 84, -22, 0.86)); c.restore(); for (const x of [452, 548]) { oval(c, '#22262c', x, 372, 15); oval(c, '#9aa4aa', x, 372, 6); } worker(c, 316, 400, 1.15, 1, t, false); worker(c, 672, 396, 1.15, -1, t, false); crate(c, 4, 600, 398, 0.7); crate(c, 6, 722, 398, 0.6); c.restore(); return; }
  const l = s.l!, was = s.swap ? cargoSwap(l, s.swap[0], s.swap[1]) : l, m = s.swap ? ease(b, 0.05, 0.75) : 1, sway = ease(b, 0.55, 1.3), v0 = lean(cargoTilt(was)), v1 = lean(cargoTilt(l)), a = v0 + (v1 - v0) * sway + (s.swap ? 0.012 * Math.sin((b - 0.6) * 9) * Math.exp(-Math.max(0, b - 0.6) * 2.2) * (b > 0.6 ? 1 : 0) : 0);
  if (!s.off) { c.fillStyle = '#e0a02c'; c.beginPath(); c.moveTo(500, PY - 10); c.lineTo(544, 374); c.lineTo(456, 374); c.fill(); for (let i = 0; i < 3; i++) line(c, '#3a3428', 5, 474 + i * 18, 372, 486 + i * 12, 348); }
  c.save(); c.translate(500 + fly * 760, PY - fly * 210); c.rotate(a - fly * 0.16); plane(c, s.own, flag, true, t, !!s.off); if (s.off) for (const x of [-60, 60]) if (fly < 0.35) { line(c, '#5f7078', 8, x, -10, x, 32); oval(c, '#22262c', x, 40, 15); oval(c, '#9aa4aa', x, 40, 6); }
  const N = l.length; c.fillStyle = '#ffe9a8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 15px sans-serif'; for (let i = 0; i < N; i++) c.fillText(String(Math.abs(CARGO_ARM[N === 4 ? 0 : 1][i])), armOf(N, i), -14); oval(c, '#ffe9a8', 0, -14, 4);
  l.forEach((w, i) => { let x = armOf(N, i), y = FLOOR - PY; if (s.swap && (i === s.swap[0] || i === s.swap[1])) { const o = armOf(N, i === s.swap[0] ? s.swap[1] : s.swap[0]); x = o + (x - o) * m; y -= (i === s.swap[0] ? 46 : 14) * Math.sin(Math.PI * m); } if (s.pick === i) y -= 14 + 3 * Math.sin(t * 5); crate(c, w, x, y, 1, s.pick === i); }); c.restore();
  worker(c, 262, 400, 0.95, 1, t, !!s.off); worker(c, 738, 400, 0.95, -1, t + 1, !!s.off); level(c, cargoTilt(sway > 0.5 ? l : was)); c.restore();
}
export function cargoCard(c: WinCtx): string {
  const { s, esc } = c, x = s.cargo!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('freight', 'play:cargo', x.foe)}<b>${esc(say('hx_t'))}</b><p>${esc(say('hx_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${CARGO_FILM}">${c.icon('Truck')}<span>${esc(say(x.n ? 'hx_on' : 'hx_go'))}<small>${esc(say('hx_go_s', { a: CARGO_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'cargo', a: -1 }))}">${esc(say('hx_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
