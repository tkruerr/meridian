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
export interface CargoShot { /** 1: Zooschiff */ kit?: number; what: 'camp' | 'hold' | 'end'; l?: readonly number[]; pick?: number; swap?: readonly [number, number]; off?: boolean; own: Land; n?: number }
const PY = 316, FLOOR = 286, CW = 72, lean = (v: number): number => Math.max(-0.1, Math.min(0.1, v * 0.006)), step = (n: number): number => (n === 4 ? 100 : 80), high = (w: number): number => 42 + w * 4;
const armOf = (n: number, i: number): number => CARGO_ARM[n === 4 ? 0 : 1][i] * step(n);
/** Platz einer Kiste im gekippten Flugzeug */
export function cargoSpot(l: readonly number[], i: number): [number, number, number, number] { const a = lean(cargoTilt(l)), u = armOf(l.length, i), v = FLOOR - PY - 38, x = 500 + u * Math.cos(a) - v * Math.sin(a), y = PY + u * Math.sin(a) + v * Math.cos(a); return [x - 38, y - 48, 76, 94]; }
const WOOD = ['#c8935a', '#b98248', '#d6a56c'];
/** Kiste mit Gewicht und einem kleinen Bild vom Inhalt, Fußpunkt unten in der Mitte */
function crate(c: Ctx, w: number, x: number, y: number, k = 1, sel = false, _t = 0): void {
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
  c.fillStyle = '#fff'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(20,40,60,.7)'; c.lineWidth = 4; for (const [s, x] of [[say(ark ? 'hx_tail_1' : 'hx_tail'), 336], [say(ark ? 'hx_nose_1' : 'hx_nose'), 664]] as const) { c.strokeText(s, x, 77); c.fillText(s, x, 77); }
}
/** 1: der Zoo zieht mit einem Schiff um, statt Kisten tauschen Tiere die Plätze */
let ark = false;
const FUR = ['', '#b8a8a0', '#ffd84a', '#e89a4a', '#f4f0e8', '#f4a8a8', '#e0a848', '#9a6a44', '#a89ab8', '#9ab0c4'];
/** Tier nach Gewicht: 1 Maus, 2 Küken, 3 Katze, 4 Schaf, 5 Schwein, 6 Löwe, 7 Bär, 8 Nilpferd, 9 Elefant; sitzt mit dem Po auf 0 */
function beast(c: Ctx, w: number, x: number, y: number, k = 1, sel = false, t = 0): void {
  const h = high(w), f = FUR[w], r = 15 + w * 1.15, hy = -h + r - 2, bw = 20 + w * 1.7, I = '#2a2030', ear = (dx: number, dy: number, a: number, g = f): void => { for (const d of [-1, 1]) { oval(c, g, d * dx, hy + dy, a); oval(c, 'rgba(230,120,130,.45)', d * dx, hy + dy, a * 0.55); } }, tri = (g: string, ...p: number[]): void => { c.fillStyle = g; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
  c.save(); c.translate(x, y); c.scale(k, k); if (sel) glow(c, 'rgba(255,240,150,.95)', 0, -h / 2, 70); oval(c, 'rgba(30,20,40,.25)', 0, 0, bw + 4, 5);
  if (w === 1) line(c, '#d89a9a', 3, 14, -5, 30, -4, 34, -16 + 3 * Math.sin(t * 4)); if (w === 3) line(c, f, 7, 18, -6, 33, -8, 33, -30 + 4 * Math.sin(t * 3)); if (w === 4) for (let i = 0; i < 7; i++) oval(c, f, Math.cos(i * 0.9) * 19, -18 + Math.sin(i * 0.9) * 12, 11);
  oval(c, f, 0, -h * 0.34, bw, h * 0.36); if (w === 2) for (const d of [-1, 1]) oval(c, '#f4c02a', d * 20, -18, 6, 10, d * -0.4 - 0.2 * Math.sin(t * 6)); for (const d of [-1, 1]) oval(c, w === 2 ? '#f08a2a' : w === 4 ? '#4a4048' : f, d * bw * 0.6, -4, 9, 5.5);
  if (w === 6) for (let i = 0; i < 12; i++) oval(c, '#b86a2a', Math.cos(i * 0.524) * (r + 3), hy + Math.sin(i * 0.524) * (r + 3), 8.5);
  if (w === 1) ear(14, -10, 9.5); else if (w === 3) for (const d of [-1, 1]) tri(f, d * 16, hy - 4, d * 15, hy - 27, d * 3, hy - 14); else if (w === 5) for (const d of [-1, 1]) tri('#e08890', d * 18, hy - 6, d * 21, hy - 24, d * 6, hy - 17); else if (w === 7) ear(17, -16, 8); else if (w === 8) ear(16, -20, 5.5); else if (w === 9) for (const d of [-1, 1]) { oval(c, '#849ab0', d * 28, hy - 1, 15, 19); oval(c, '#c4b0c0', d * 28, hy, 9, 13); } else if (w === 4) for (const d of [-1, 1]) oval(c, '#4a4048', d * 20, hy - 2, 9, 4.6, d * 0.5);
  oval(c, w === 4 ? '#4a4048' : f, 0, hy, r, r * 0.92); if (w === 4) for (const d of [-11, 0, 11]) oval(c, f, d, hy - r * 0.8, 9); if (w === 2) { line(c, '#f4c02a', 3, 0, hy - r + 2, -4, hy - r - 8); line(c, '#f4c02a', 3, 0, hy - r + 2, 4, hy - r - 7); }
  const ey = hy - 4, blink = (t * 0.6 + w * 0.37) % 1 > 0.95 ? 0.3 : 3; for (const d of [-1, 1]) { if (w === 4 || w > 7) oval(c, '#fff', d * r * 0.42, ey, 4.4); oval(c, I, d * r * 0.42, ey, 2.3, blink); oval(c, 'rgba(240,110,120,.4)', d * r * 0.66, ey + 9, 4, 2.6); }
  if (w === 2) tri('#f08a2a', -6, ey + 5, 6, ey + 5, 0, ey + 13); else if (w === 5) { oval(c, '#e08890', 0, ey + 9, 9, 6.4); for (const d of [-3, 3]) oval(c, '#a85a64', d, ey + 9, 1.7, 2.4); } else if (w === 8) { oval(c, '#bcaecb', 0, ey + 13, 18, 10); for (const d of [-7, 7]) { oval(c, '#6a5a7a', d, ey + 9, 2.3); box(c, '#fff', d - 3, ey + 19, 6, 6, 1.5); } } else if (w === 9) { const s = 4 * Math.sin(t * 2); line(c, '#849ab0', 11, 0, ey + 6, 1, ey + 20, 8 + s, ey + 31); line(c, f, 8, 0, ey + 5, 1, ey + 19, 8 + s, ey + 30); for (const d of [-1, 1]) line(c, '#fffaf0', 4, d * 9, ey + 12, d * 11, ey + 20); } else { if (w === 6 || w === 7) oval(c, '#f4dcb0', 0, ey + 9, 9, 7); oval(c, w === 1 || w === 4 ? '#f0a0a8' : I, 0, ey + 6, 3.4, 2.5); c.strokeStyle = w === 4 ? '#f0e0e0' : I; c.lineWidth = 1.7; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 3, ey + 9, 3, 0.2, 2.9); c.stroke(); } if (w === 1 || w === 3) for (const d of [-1, 1]) for (const q of [0, 4]) line(c, 'rgba(60,40,40,.55)', 1.2, d * 8, ey + 7 + q, d * 20, ey + 4 + q * 1.8); }
  c.font = '800 21px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; oval(c, '#2a3a5a', 0, -15, 14.5); oval(c, '#fff8e4', 0, -15, 12.5); c.fillStyle = '#2a3a5a'; c.fillText(String(w), 0, -14); c.restore();
}
/** Rumpf um den Drehpunkt; Deck bei -30 */
function hull(c: Ctx, own: Land, flag: Flag, t: number): void {
  line(c, '#7a5238', 9, 0, -34, 0, -196); flag(own, 5, -196, 52, 33); for (const d of [-1, 1]) { line(c, 'rgba(90,70,60,.7)', 2, 0, -190, d * 296, -58); for (let i = 1; i < 7; i++) { const u = i / 7, y = -190 + 132 * u + 7; oval(c, ['#ff8a5a', '#ffe08a', '#8ae0b0', '#8ac8ff'][(i + (d > 0 ? 2 : 0)) % 4], d * 296 * u, y, 5 + 0.7 * Math.sin(t * 4 + i)); } }
  c.fillStyle = '#c4523c'; c.beginPath(); c.moveTo(-318, -44); c.lineTo(322, -44); c.quadraticCurveTo(300, 40, 226, 62); c.lineTo(-250, 62); c.quadraticCurveTo(-306, 34, -318, -44); c.fill(); c.fillStyle = '#a03c30'; c.beginPath(); c.moveTo(-296, 18); c.lineTo(296, 18); c.quadraticCurveTo(270, 52, 226, 62); c.lineTo(-250, 62); c.quadraticCurveTo(-284, 46, -296, 18); c.fill(); box(c, '#8a5c3a', -300, -32, 604, 26, 4); box(c, '#deb684', -300, -32, 604, 6, 3); box(c, '#fff6e4', -318, -48, 22, 12, 4); box(c, '#fff6e4', 302, -48, 24, 12, 4); for (let i = 0; i < 7; i++) { oval(c, '#fff6e4', -216 + i * 72, 8, 9); oval(c, '#4a7a9a', -216 + i * 72, 8, 6); }
}
function sea(c: Ctx, t: number, drift: number): void {
  box(c, '#a6dcee', -60, -60, 1120, 460, 0); glow(c, 'rgba(255,240,190,.9)', 214, 110, 170); oval(c, '#fff2b8', 214, 110, 34); for (let i = 0; i < 4; i++) for (const [u, v, r] of [[0, 0, 26], [28, -9, 22], [54, 3, 20]]) oval(c, 'rgba(255,255,255,.8)', ((i * 300 + t * 7) % 1200) - 90 + u, 116 + (i % 2) * 58 + v, r * 1.2, r * 0.8);
  for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#86b88e' : '#9cc8a0', i * 210 - 30 - drift * 60, 300, 140, 34 + (i % 3) * 14); box(c, '#4aa6c0', -60, 298, 1120, 460, 0); box(c, '#5cb6cc', -60, 298, 1120, 18, 0);
}
function swell(c: Ctx, t: number): void { for (const [y, f, v] of [[346, 'rgba(82,176,200,.9)', 1], [370, '#3f98b4', -1.3]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 760); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, y + 5 * Math.sin(x * 0.028 + t * 1.6 * v)); c.lineTo(1060, 760); c.fill(); } for (let i = 0; i < 14; i++) box(c, 'rgba(255,255,255,.35)', ((i * 173 + t * 12) % 1100) - 50, 392 + ((i * 31) % 60), 42, 3.4, 2); }
function dolphin(c: Ctx, x: number, t: number): void { const u = (t * 0.45 + x * 0.01) % 1; c.save(); c.translate(x - 50 + 100 * u, 372 - 230 * u * (1 - u)); c.rotate(-0.9 + 1.8 * u); oval(c, '#5a86b0', 0, 0, 30, 11); oval(c, '#d8e8f4', 4, 5, 20, 5); c.fillStyle = '#5a86b0'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-44, -11); c.lineTo(-42, 9); c.fill(); c.beginPath(); c.moveTo(-6, -9); c.lineTo(-13, -23); c.lineTo(6, -10); c.fill(); oval(c, '#5a86b0', 31, 3, 8, 4); oval(c, '#1a2030', 19, -2, 1.9); c.restore(); }
function pier(c: Ctx, s: CargoShot, t: number, flag: Flag): void {
  if (s.what === 'camp') {
    sea(c, t, 0); c.save(); c.translate(560, 318); c.rotate(-0.1 + 0.015 * Math.sin(t * 1.4)); c.scale(0.72, 0.72); hull(c, s.own, flag, t); for (const [w, x] of [[9, -240], [8, -150], [7, -60], [2, 70], [1, 210]] as const) beast(c, w, x, -30, 1, false, t); c.restore(); swell(c, t);
    box(c, '#7a5238', -60, 372, 1120, 24, 0); box(c, '#c89a68', -60, 364, 1120, 16, 3); for (let i = 0; i < 26; i++) line(c, '#94683e', 2, -50 + i * 44, 366, -50 + i * 44, 380); for (const [w, x] of [[6, 262], [4, 344], [3, 700], [5, 770]] as const) beast(c, w, x, 368 - 5 * Math.abs(Math.sin(t * 3 + w)), 0.95, false, t); worker(c, 440, 370, 1.2, 1, t, true); worker(c, 628, 370, 1.2, -1, t, false); return;
  }
  sea(c, t, 0.4); c.save(); c.translate(500, 262); c.rotate(0.012 * Math.sin(t * 1.4)); c.scale(0.6, 0.6); hull(c, s.own, flag, t); c.restore(); box(c, '#86b25a', -60, 312, 1120, 460, 0); for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#94c068' : '#7aa650', i * 130 - 20, 316, 90, 16); { c.fillStyle = '#c89a68'; c.beginPath(); c.moveTo(470, 262); c.lineTo(530, 262); c.lineTo(556, 332); c.lineTo(444, 332); c.fill(); }
  const M = [[9, 268], [2, 336], [7, 402], [4, 470], [6, 540], [1, 604], [5, 660], [8, 736]] as const; M.forEach(([w, x], i) => beast(c, w, x, 366 + (i % 2) * 12 - 9 * Math.abs(Math.sin(t * 4 + i)), 0.92, false, t)); for (const [x, i] of [[300, 0], [434, 1], [572, 3], [700, 4]] as const) child(c, x, 428 + (i % 2) * 6, 0.85, i, t, 'glad');
  if ((s.n ?? 3) > 1) for (let i = 0; i < 36; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#5ad0a0', '#ffffff'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 480 * q, 8, 11, 2); }
}
export function drawCargo(c: Ctx, s: CargoShot, t: number, b: number, flag: Flag): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; ark = !!s.kit; if (ark && s.what !== 'hold') { pier(c, s, t, flag); c.restore(); return; }
  if (s.what === 'end') {
    meadow(c, t, 330); c.save(); c.translate(500 + 190 * Math.sin(t * 0.12), 176 + 5 * Math.sin(t)); c.scale(0.42, 0.42); plane(c, s.own, flag, false, t, true); c.restore();
    for (let i = 0; i < 5; i++) { const x = 312 + i * 92, d = i % 2, q = Math.min(1, ease(b, 0.2 + i * 0.35, 3.4 + i * 0.35)), y = 186 + (160 + d * 34) * q, w = 9 * Math.sin(t * 1.6 + i) * (1 - q); c.save(); c.translate(x + w, y); if (q < 1) { for (const u of [-34, -12, 12, 34]) line(c, 'rgba(80,60,40,.7)', 1.6, u, -78, u * 0.4, -26); c.fillStyle = ['#e2583c', '#f5c23a', '#4f9ad6', '#7fb83c', '#c86ad0'][i]; c.beginPath(); c.arc(0, -78, 38, Math.PI, 0); for (const u of [25, 0, -25]) c.quadraticCurveTo(u, -90, u - 13, -78); c.fill(); } crate(c, [5, 2, 3, 4, 6][i], 0, 8, 0.52); c.restore(); }
    for (const [x, i] of [[330, 0], [402, 1], [470, 2], [548, 3], [618, 4], [684, 5]] as const) child(c, x, 420 + (i % 2) * 8, 0.72, i, t, 'glad'); if ((s.n ?? 3) > 1) for (let i = 0; i < 36; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#5ad0a0', '#ffffff'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 620 * q, 8, 11, 2); }
    c.restore(); return;
  }
  const hold = s.what === 'hold', fly = s.off ? ease(b, 1.2, 3.4) : 0; if (ark) sea(c, t, fly); else { meadow(c, t, 352); box(c, '#8f9aa0', -60, 366, 1120, 34, 0); for (let i = 0; i < 12; i++) box(c, '#f3f0dc', i * 100 - 50 - ((fly * 900) % 100), 381, 50, 5, 1); }
  if (!hold) { c.save(); c.translate(500, 372); c.rotate(-0.09); c.scale(0.8, 0.8); plane(c, s.own, flag, true, t, false); [5, 9, 7].forEach((w, i) => crate(c, w, -90 + i * 84, -22, 0.86)); c.restore(); for (const x of [452, 548]) { oval(c, '#22262c', x, 372, 15); oval(c, '#9aa4aa', x, 372, 6); } worker(c, 316, 400, 1.15, 1, t, false); worker(c, 672, 396, 1.15, -1, t, false); crate(c, 4, 600, 398, 0.7); crate(c, 6, 722, 398, 0.6); c.restore(); return; }
  const l = s.l!, was = s.swap ? cargoSwap(l, s.swap[0], s.swap[1]) : l, m = s.swap ? ease(b, 0.05, 0.75) : 1, sway = ease(b, 0.55, 1.3), v0 = lean(cargoTilt(was)), v1 = lean(cargoTilt(l)), a = v0 + (v1 - v0) * sway + (s.swap ? 0.012 * Math.sin((b - 0.6) * 9) * Math.exp(-Math.max(0, b - 0.6) * 2.2) * (b > 0.6 ? 1 : 0) : 0);
  if (!s.off && !ark) { c.fillStyle = '#e0a02c'; c.beginPath(); c.moveTo(500, PY - 10); c.lineTo(544, 374); c.lineTo(456, 374); c.fill(); for (let i = 0; i < 3; i++) line(c, '#3a3428', 5, 474 + i * 18, 372, 486 + i * 12, 348); }
  c.save(); c.translate(500 + fly * 760, PY - (ark ? -3 * Math.sin(t * 1.5) : fly * 210)); c.rotate(a - (ark ? 0 : fly * 0.16)); if (ark) hull(c, s.own, flag, t); else plane(c, s.own, flag, true, t, !!s.off); if (s.off && !ark) for (const x of [-60, 60]) if (fly < 0.35) { line(c, '#5f7078', 8, x, -10, x, 32); oval(c, '#22262c', x, 40, 15); oval(c, '#9aa4aa', x, 40, 6); }
  const N = l.length; c.fillStyle = '#ffe9a8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 15px sans-serif'; for (let i = 0; i < N; i++) c.fillText(String(Math.abs(CARGO_ARM[N === 4 ? 0 : 1][i])), armOf(N, i), -14); oval(c, '#ffe9a8', 0, -14, 4);
  l.forEach((w, i) => { let x = armOf(N, i), y = FLOOR - PY; if (s.swap && (i === s.swap[0] || i === s.swap[1])) { const o = armOf(N, i === s.swap[0] ? s.swap[1] : s.swap[0]); x = o + (x - o) * m; y -= (i === s.swap[0] ? 46 : 14) * Math.sin(Math.PI * m); } if (s.pick === i) y -= 14 + 3 * Math.sin(t * 5); (ark ? beast : crate)(c, w, x, y, 1, s.pick === i, t); }); c.restore();
  if (ark) { swell(c, t); if (fly > 0.35) for (const x of [330, 470]) dolphin(c, x, t); level(c, cargoTilt(sway > 0.5 ? l : was)); c.restore(); return; }
  worker(c, 262, 400, 0.95, 1, t, !!s.off); worker(c, 738, 400, 0.95, -1, t + 1, !!s.off); level(c, cargoTilt(sway > 0.5 ? l : was)); c.restore();
}
export function cargoCard(c: WinCtx): string {
  const { s, esc } = c, x = s.cargo!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'arktrip' : 'freight', 'play:cargo', x.foe)}<b>${esc(say(x.kit ? 'hx_t_1' : 'hx_t'))}</b><p>${esc(say(x.kit ? 'hx_in_1' : 'hx_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${CARGO_FILM}">${c.icon(x.kit ? 'Ship' : 'Truck')}<span>${esc(say((x.n ? 'hx_on' : 'hx_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'hx_go_s_1' : 'hx_go_s', { a: CARGO_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'cargo', a: -1 }))}">${esc(say(x.kit ? 'hx_no_1' : 'hx_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
