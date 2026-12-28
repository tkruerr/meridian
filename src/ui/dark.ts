// Licht aus!: ein Dorf bei Nacht, jedes Haus eine Tippfläche, darunter das Flugzeug, das mit jedem Klopfer näher kommt (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { DARK_STAB, darkLit, darkNear, type DarkTown } from '../sim/dark';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const DARK_FILM = 79; // Platz in FILMS (main.ts)
/** taps: Klopfer bisher, add: der letzte passiert gerade, late: das Flugzeug ist da */
export interface DarkShot { /** 1: Froschteich */ kit?: number; what: 'start' | 'town' | 'end'; town?: DarkTown; taps?: readonly number[]; add?: boolean; late?: boolean; done?: boolean; n?: number }
const CW = 138, CH = 94, TOP = 74;
export const darkSpot = (g: { w: number; h: number }, i: number): [number, number, number, number] => [500 + ((i % g.w) - g.w / 2) * CW + 4, TOP + Math.floor(i / g.w) * CH + 3, CW - 8, CH - 6];
const WALL = ['#46507a', '#54487a', '#3f5a78', '#5a4a6a', '#40607a', '#4c4a82'], ROOF = ['#2a2f52', '#352a50', '#263a50'];
function house(c: Ctx, x: number, y: number, k: number, i: number, on: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (on > 0) glow(c, `rgba(255,200,90,${0.62 * on})`, 0, -28, 74); box(c, WALL[i % 6], -44, -46, 88, 48, 2); c.fillStyle = ROOF[i % 3]; c.beginPath(); c.moveTo(-53, -45); c.lineTo(-28, -78); c.lineTo(28, -78); c.lineTo(53, -45); c.fill(); box(c, ROOF[(i + 1) % 3], 14, -88, 11, 18, 1);
  box(c, '#2b2540', -8, -28, 16, 30, 2); oval(c, '#d8b04a', 4, -12, 1.6);
  for (const d of [-28, 28]) { box(c, '#1a2040', d - 12, -37, 24, 24, 2); if (on > 0) { c.globalAlpha = on; box(c, '#ffd86a', d - 12, -37, 24, 24, 2); if ((d > 0) === (i % 2 > 0)) { const b = 1.5 * Math.sin(t * 2 + i); oval(c, '#8a4a2a', d, -23 + b, 5, 5.5); c.fillStyle = '#8a4a2a'; c.beginPath(); c.roundRect(d - 8, -18 + b, 16, 6, 3); c.fill(); } c.globalAlpha = 1; } line(c, '#d9d2ea', 1.6, d, -37, d, -13); line(c, '#d9d2ea', 1.6, d - 12, -25, d + 12, -25); if (on < 0.5) for (const e of [-1, 1]) box(c, 'rgba(120,128,180,.55)', d + (e < 0 ? -12 : 7), -37, 5, 24, 0); }
  if (on <= 0) { c.fillStyle = 'rgba(200,210,255,.8)'; c.font = `700 ${11 + 1.5 * Math.sin(t * 2 + i)}px sans-serif`; c.fillText('z', 34, -92 + 2 * Math.sin(t * 1.4 + i)); c.fillText('z', 43, -101 + 2 * Math.sin(t * 1.4 + i)); } c.restore();
}
function plane(c: Ctx, x: number, y: number, k: number, t: number): void { c.save(); c.translate(x, y); c.scale(k, k); oval(c, '#aeb8d8', 0, 0, 25, 6.5); c.fillStyle = '#aeb8d8'; c.beginPath(); c.moveTo(-24, -1); c.lineTo(-31, -14); c.lineTo(-21, -13); c.lineTo(-13, -3); c.fill(); c.fillStyle = '#8791b8'; c.beginPath(); c.moveTo(6, 0); c.lineTo(-10, 13); c.lineTo(-1, 13); c.lineTo(13, 1); c.fill(); oval(c, '#dff0ff', 13, -3, 5.5, 3); line(c, '#e8ecff', 2, 27, -9 * Math.sin(t * 30), 27, 9 * Math.sin(t * 30)); if (Math.sin(t * 5) > 0) oval(c, '#ff5a4a', -28, -14, 2.6); c.restore(); }
function night(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -40, 0, 420); g.addColorStop(0, '#0d1433'); g.addColorStop(1, '#2c3a6c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 840); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.1 + i)); oval(c, '#fff', (i * 173.3) % 1000, -20 + ((i * 61.7) % 220), i % 7 ? 1.4 : 2.4); } c.globalAlpha = 1; glow(c, 'rgba(230,236,255,.5)', 896, 74, 90); oval(c, '#f2f4ff', 896, 74, 30); oval(c, '#1a2450', 884, 66, 27);
  c.fillStyle = '#1c2a4c'; c.beginPath(); c.moveTo(-60, 210); c.quadraticCurveTo(200, 90, 480, 190); c.quadraticCurveTo(760, 100, 1060, 200); c.lineTo(1060, 780); c.lineTo(-60, 780); c.fill();
}
const hero = (c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'calm' | 'glad' | 'ask'): void => { glow(c, 'rgba(255,214,120,.5)', x + 30 * k, y - 8 * k, 64 * k); child(c, x, y, k, i, t, mood); c.save(); c.translate(x, y); c.scale(k, k); box(c, '#39507a', -17, -72, 34, 9, 4); oval(c, '#39507a', 0, -73, 14, 8); box(c, '#e8c04a', -4, -77, 8, 6, 1); if (mood !== 'glad') { line(c, '#23283c', 2, 22, -11, 29, -3); box(c, '#23283c', 21, -4, 17, 21, 3); box(c, '#ffd86a', 24, -1, 11, 14, 2); } c.restore(); };
function town(c: Ctx, s: DarkShot, t: number, b: number): void {
  const g = s.town!, taps = s.taps ?? [], last = s.add ? taps[taps.length - 1] : -1, now = darkLit(g, taps), was = s.add ? darkLit(g, taps.slice(0, -1)) : now, q = s.add ? ease(b, 0.12, 0.45) : 1, near = last >= 0 ? darkNear(g, last) : [];
  now.forEach((on, i) => { const [x, y, w, h] = darkSpot(g, i), hit = near.includes(i), k = i === last && b < 0.3 ? 1 + 0.08 * Math.sin((b / 0.3) * Math.PI) : 1; box(c, 'rgba(120,140,210,.13)', x, y, w, h, 12); if (hit && q < 1) { c.strokeStyle = `rgba(255,240,180,${1 - q})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y, w, h, 12); c.stroke(); } house(c, x + w / 2, y + h - 6, 0.86 * k, i, (was[i] ? 1 - q : 0) + (on ? q : 0), t); });
  const used = taps.length / g.knocks, from = Math.max(0, taps.length - 1) / g.knocks, p = s.done || !s.add ? used : from + (used - from) * ease(b, 0.2, 0.8), A = 312, Z = 676; box(c, 'rgba(10,16,44,.82)', 290, 360, 420, 32, 16);
  for (let i = 0; i <= g.knocks; i++) oval(c, i < taps.length ? '#5a6694' : i === g.knocks ? '#ff7a5a' : '#c4cdf0', A + ((Z - A) * i) / g.knocks, 377, i === g.knocks ? 6 : 3.6); if (s.done) plane(c, A + (Z - A) * p + 260 * ease(b, 0.9, 3), 372 - 130 * ease(b, 0.9, 3), 0.95, t); else plane(c, A + (Z - A) * p, 372, 0.95, t); c.save(); c.translate(692, 384); c.scale(0.24, 0.24); house(c, 0, 0, 1, 1, now.some(Boolean) ? 1 : 0, t); c.restore();
  if (s.late) { const z = ease(b, 0.7, 1.2), a = 0.5 + 0.25 * Math.sin(t * 9); for (const [x, d] of [[330, 0.3], [670, -0.3]] as const) { c.save(); c.globalAlpha = 0.34 * z; c.fillStyle = '#dfe8ff'; const w = d + 0.18 * Math.sin(t * 2 + x); c.beginPath(); c.moveTo(x, 356); c.lineTo(x + 420 * Math.sin(w - 0.09), -40); c.lineTo(x + 420 * Math.sin(w + 0.09), -40); c.fill(); c.restore(); } c.fillStyle = `rgba(255,70,50,${0.16 * a * z})`; c.fillRect(-60, -60, 1120, 840); }
}
/** 1: Froschkonzert unter dem Fenster der schlafenden Botschafterin; wer einen Frosch antippt, schaltet ihn und seine Nachbarn um */
let pond = false;
const FROG = ['#a8f06a', '#c6f05a', '#8aeeb0', '#e0ee62'];
function frog(c: Ctx, x: number, y: number, k: number, i: number, on: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const q = on * (0.5 + 0.5 * Math.sin(t * 7 + i * 1.9)), f = FROG[i % 4], d = 1 - 0.28 * (1 - on); if (on > 0) glow(c, `rgba(255,226,130,${0.42 * on})`, 0, -26, 76);
  c.fillStyle = i % 2 ? '#3f9f86' : '#4fae92'; c.beginPath(); c.ellipse(0, 0, 54, 17, 0, 0.35, 6.05); c.lineTo(8, 0); c.fill(); line(c, 'rgba(255,255,255,.2)', 2, -40, -2, -6, 1); if (i % 3 === 0) { for (const a of [-7, 0, 7]) oval(c, '#ff9ac0', 42 + a, 1 - Math.abs(a) * 0.3, 5, 9, a * 0.09); oval(c, '#ffe27a', 42, 4, 3.4); }
  c.translate(0, 8 * (1 - on)); c.scale(1, d); for (const e of [-1, 1]) { oval(c, '#76c84a', e * 26, -8, 13, 9, e * 0.4); oval(c, f, e * 15, -3, 9, 4.5); } if (on > 0) { oval(c, `rgba(255,244,190,${0.95 * on})`, 0, -9, 13 + 11 * q, 9 + 9 * q); oval(c, 'rgba(255,255,255,.7)', -6, -13, 4, 3); } oval(c, f, 0, -26, 27, 20); for (const e of [-1, 1]) oval(c, f, e * 14, -44, 11);
  if (on > 0.5) { for (const e of [-1, 1]) { oval(c, '#fff', e * 14, -45, 8); oval(c, '#1c2430', e * 14, -44, 4); } oval(c, '#8a2a3a', 0, -23, 14, 4 + 7 * q); oval(c, '#ff8a94', 0, -19 + 4 * q, 8, 2 + 2.4 * q); }
  else { for (const e of [-1, 1]) { c.strokeStyle = '#23422a'; c.lineWidth = 2.6; c.beginPath(); c.arc(e * 14, -46, 6, 0.3, 2.84); c.stroke(); } c.strokeStyle = '#23422a'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -31, 11, 0.5, 2.64); c.stroke(); } for (const e of [-1, 1]) oval(c, 'rgba(255,130,130,.5)', e * 20, -27, 4, 3); c.restore();
  if (on > 0.5) for (let n = 0; n < 2; n++) { const u = (t * 0.55 + n * 0.5 + i * 0.23) % 1, X = x + (n ? 34 : -36) * k + 5 * Math.sin(t * 4 + n), Y = y - (44 + 30 * u) * k; c.save(); c.globalAlpha = Math.sin(u * Math.PI); oval(c, '#ffe27a', X, Y, 5, 3.8, -0.4); line(c, '#ffe27a', 2.4, X + 4.4, Y - 1, X + 4.4, Y - 17, X + 11, Y - 12); c.restore(); }
}
/** Bett mit der Botschafterin: wake 0 schläft tief, 1 sitzt hellwach da */
function bed(c: Ctx, x: number, y: number, k: number, wake: number, t: number, glad = false): void {
  c.save(); c.translate(x, y); c.scale(k, k); const up = wake >= 1, b = up ? 0 : 1.5 * Math.sin(t * 1.8); box(c, '#8a5a3a', -62, -48, 9, 58, 3); box(c, '#8a5a3a', 54, -30, 9, 40, 3); box(c, '#f4ead2', -54, -14, 110, 16, 5); oval(c, '#fffaf0', -32, -20, 21, 11, -0.2); c.save(); c.translate(-30, up ? -42 : -27); if (!up) c.rotate(-0.5); oval(c, '#7a4a30', 0, -3, 16.5, 16); oval(c, '#e8b48c', 1, 1, 13, 13); c.fillStyle = '#d8609a'; c.beginPath(); c.moveTo(-15, -6); c.quadraticCurveTo(0, -30, 16, -5); c.fill(); oval(c, '#ffe27a', -16, -10, 4.5);
  for (const e of [-1, 1]) { if (wake > 0.6) { oval(c, '#fff', 1 + e * 5.4, 0, 4.2, up ? 4.6 : 2.2); oval(c, '#23272f', 1 + e * 5.4, 0, 1.9); } else line(c, '#5a3a2a', 1.8, e * 5.4 - 2, 1, e * 5.4 + 4, 1); } if (up && !glad) oval(c, '#8a3a30', 1, 8, 3.4, 2.6); else { c.strokeStyle = '#8a3a30'; c.lineWidth = 1.6; c.beginPath(); c.arc(1, 4, 4, 0.3, 2.84); c.stroke(); } c.restore();
  if (up) box(c, '#fff', -42, -29, 24, 20, 7); c.fillStyle = '#5a7ac8'; c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(-10, -34 + b, 22, -29 + b); c.quadraticCurveTo(54, -28 + b, 56, 2); c.lineTo(-20, 2); c.fill(); for (let i = 0; i < 4; i++) oval(c, '#ffe27a', -2 + i * 15, -12 - (i % 2) * 8 + b * 0.6, 2.8); c.restore();
}
function water(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -40, 0, 420); g.addColorStop(0, '#1b2c5c'); g.addColorStop(1, '#1f5a6c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 840); oval(c, '#24707c', 500, 230, 480, 250); for (let i = 0; i < 26; i++) { const x = (i * 197.3) % 1000, y = 20 + ((i * 83.7) % 400), a = 16 + 9 * Math.sin(t * 1.3 + i); line(c, 'rgba(200,240,250,.2)', 2.4, x - a, y, x + a, y); } glow(c, 'rgba(240,244,255,.35)', 860, 90, 110); oval(c, 'rgba(244,246,255,.75)', 860, 90, 30, 24 + 2 * Math.sin(t * 2));
  for (const [x, y] of [[60, 350], [112, 372], [30, 120], [952, 350], [908, 374], [972, 210]] as const) { const w = 5 * Math.sin(t + x); line(c, '#5a9a54', 5, x, y, x + w, y - 96); box(c, '#8a5a34', x + w - 6, y - 122, 12, 36, 6); c.fillStyle = '#4a8a4c'; c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x + 26, y - 40, x + 34 + w, y - 74); c.quadraticCurveTo(x + 12, y - 34, x + 6, y); c.fill(); }
  for (let i = 0; i < 9; i++) { const x = 500 + 460 * Math.sin(t * 0.21 + i * 1.7), y = 60 + 290 * Math.abs(Math.sin(t * 0.17 + i * 2.3)), a = 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i)); glow(c, `rgba(230,255,140,${0.6 * a})`, x, y, 15); oval(c, '#f4ffb0', x, y, 2.4); }
}
function choir(c: Ctx, s: DarkShot, t: number, b: number): void {
  const g = s.town!, taps = s.taps ?? [], last = s.add ? taps[taps.length - 1] : -1, now = darkLit(g, taps), was = s.add ? darkLit(g, taps.slice(0, -1)) : now, q = s.add ? ease(b, 0.12, 0.45) : 1, near = last >= 0 ? darkNear(g, last) : [];
  now.forEach((on, i) => { const [x, y, w, h] = darkSpot(g, i), X = x + w / 2, Y = y + h - 20, hit = near.includes(i) && q < 1; if (hit) for (let r = 0; r < 2; r++) { c.strokeStyle = `rgba(220,250,255,${0.8 * (1 - q)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, 40 + 34 * q + r * 12, 13 + 11 * q + r * 4, 0, 0, 7); c.stroke(); } frog(c, X, Y - (hit ? 12 * Math.sin(q * Math.PI) : 0), i === last && b < 0.3 ? 0.96 : 0.88, i, (was[i] ? 1 - q : 0) + (on ? q : 0), t); });
  const A = 324, Z = 610, used = s.done ? 0 : taps.length / g.knocks; box(c, 'rgba(10,24,44,.82)', 290, 356, 420, 38, 19); c.textAlign = 'center'; for (let i = 0; i < g.knocks; i++) { const gone = i < taps.length, X = A + ((Z - A - 26) * i) / Math.max(1, g.knocks - 1); c.font = '800 21px sans-serif'; c.fillStyle = gone ? 'rgba(150,170,200,.3)' : '#ffe9a0'; c.fillText('z', X, 382 + (gone ? 0 : 2.4 * Math.sin(t * 2 + i))); if (gone) line(c, '#ff7a5a', 2.6, X - 8, 382, X + 8, 370); } bed(c, 658, 386, 0.52, s.late ? 1 : Math.min(0.9, used), t);
  if (s.late) { const z = ease(b, 0.7, 1.1), w = z * (1 + 0.05 * Math.sin(t * 8)); glow(c, `rgba(255,220,140,${0.75 * z})`, 658, 366, 84); for (let i = 0; i < 7; i++) { const a = 3.5 + i * 0.43; line(c, `rgba(255,226,140,${z})`, 5, 658 + 54 * Math.cos(a), 366 + 54 * Math.sin(a), 658 + 76 * w * Math.cos(a), 366 + 76 * w * Math.sin(a)); } }
}
function villa(c: Ctx, end: boolean, t: number): void {
  const g = c.createLinearGradient(0, -40, 0, 320); g.addColorStop(0, end ? '#e88a5a' : '#121a40'); g.addColorStop(1, end ? '#ffe0a0' : '#3a4a80'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 840); if (end) { glow(c, 'rgba(255,244,200,.9)', 250, 230, 190); oval(c, '#fff2c0', 250, 230, 42); } else { for (let i = 0; i < 40; i++) oval(c, `rgba(255,255,255,${0.35 + 0.5 * Math.abs(Math.sin(t + i))})`, (i * 173.3) % 1000, (i * 61.7) % 200, 1.6); glow(c, 'rgba(240,244,255,.5)', 240, 70, 90); oval(c, '#f4f6ff', 240, 70, 28); }
  c.fillStyle = end ? '#6a9a54' : '#233a58'; c.beginPath(); c.moveTo(-60, 250); c.quadraticCurveTo(240, 170, 520, 250); c.quadraticCurveTo(800, 190, 1060, 250); c.lineTo(1060, 780); c.lineTo(-60, 780); c.fill(); box(c, end ? '#f0d6a8' : '#6a6494', 420, 88, 280, 196, 4); c.fillStyle = end ? '#b8584a' : '#3a305c'; c.beginPath(); c.moveTo(396, 92); c.lineTo(450, 34); c.lineTo(670, 34); c.lineTo(724, 92); c.fill();
  box(c, '#fff6e4', 468, 112, 184, 118, 5); box(c, end ? '#ffe7a8' : '#2c3560', 475, 119, 170, 104, 3); c.save(); c.beginPath(); c.rect(475, 119, 170, 104); c.clip(); if (!end) glow(c, 'rgba(255,214,130,.4)', 560, 180, 110); bed(c, 562, 216, 1.12, end ? 1 : 0.7, t, end); c.restore(); for (const d of [-1, 1]) { c.fillStyle = '#c8605a'; c.beginPath(); c.moveTo(560 + d * 88, 114); c.lineTo(560 + d * 52, 114); c.quadraticCurveTo(560 + d * 62, 170, 560 + d * 84, 228); c.fill(); } box(c, '#fff6e4', 458, 228, 204, 9, 3);
  oval(c, end ? '#5ab0c0' : '#1f5a6c', 500, 420, 520, 118); oval(c, end ? '#7ac8d0' : '#2a7480', 500, 424, 440, 90); const F = [[338, 352], [420, 382], [590, 384], [672, 352]] as const; F.forEach(([x, y], i) => frog(c, x, y - (end ? 5 * Math.abs(Math.sin(t * 4 + i)) : 0), 0.95, i, end && i % 2 ? 0 : 1, t)); for (const x of [452, 540]) box(c, '#5a4030', x, 372, 9, 34, 2); box(c, '#a8784a', 438, 356, 124, 18, 4); for (const x of [469, 500, 531]) line(c, '#6a4a30', 2, x, 358, x, 372); hero(c, 500, 346, 1.3, 3, t, end ? 'glad' : 'ask');
}
export function drawDark(c: Ctx, s: DarkShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; pond = !!s.kit; (pond ? water : night)(c, t);
  if (s.what === 'town') (pond ? choir : town)(c, s, t, b);
  else if (pond) villa(c, s.what === 'end', t);
  else {
    const end = s.what === 'end'; for (let i = 0; i < 9; i++) house(c, 60 + i * 110, 268 + (i % 2) * 16, 1.12, i, end ? 0 : i % 3 ? 1 : 0, t); c.fillStyle = '#26335c'; c.fillRect(-60, 288, 1120, 492); oval(c, '#314070', 500, 372, 430, 56);
    if (end) { plane(c, 860 - ((t * 26) % 900), 104, 0.8, t); hero(c, 500, 392, 1.5, 3, t, 'glad'); child(c, 398, 398, 1.35, 1, t, 'glad'); child(c, 602, 398, 1.35, 2, t + 1, 'glad'); child(c, 322, 410, 1.25, 4, t + 2, 'glad'); child(c, 678, 410, 1.25, 5, t + 2.5, 'glad'); }
    else { hero(c, 470, 392, 1.65, 3, t, 'ask'); child(c, 586, 398, 1.4, 1, t, 'calm'); plane(c, 150 + ((t * 20) % 700), 92, 0.7, t); }
  }
  c.restore();
}
export function darkCard(c: WinCtx): string {
  const { s, esc } = c, x = s.dark!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'frogchoir' : 'lightsout', 'play:dark')}<b>${esc(say(x.kit ? 'drk_t_1' : 'drk_t'))}</b><p>${esc(say(x.kit ? 'drk_in_1' : 'drk_in'))}</p><div class="aims"><button data-a="film" data-v="${DARK_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.fails || x.taps.length ? (x.kit ? 'drk_on_1' : 'drk_on') : x.kit ? 'drk_go_1' : 'drk_go'))}<small>${esc(say(x.kit ? 'drk_go_s_1' : 'drk_go_s', { a: DARK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'dark', house: -1 }))}">${esc(say(x.kit ? 'drk_no_1' : 'drk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
