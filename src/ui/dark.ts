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
export interface DarkShot { what: 'start' | 'town' | 'end'; town?: DarkTown; taps?: readonly number[]; add?: boolean; late?: boolean; done?: boolean; n?: number }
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
export function drawDark(c: Ctx, s: DarkShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; night(c, t);
  if (s.what === 'town') town(c, s, t, b);
  else {
    const end = s.what === 'end'; for (let i = 0; i < 9; i++) house(c, 60 + i * 110, 268 + (i % 2) * 16, 1.12, i, end ? 0 : i % 3 ? 1 : 0, t); c.fillStyle = '#26335c'; c.fillRect(-60, 288, 1120, 492); oval(c, '#314070', 500, 372, 430, 56);
    if (end) { plane(c, 860 - ((t * 26) % 900), 104, 0.8, t); hero(c, 500, 392, 1.5, 3, t, 'glad'); child(c, 398, 398, 1.35, 1, t, 'glad'); child(c, 602, 398, 1.35, 2, t + 1, 'glad'); child(c, 322, 410, 1.25, 4, t + 2, 'glad'); child(c, 678, 410, 1.25, 5, t + 2.5, 'glad'); }
    else { hero(c, 470, 392, 1.65, 3, t, 'ask'); child(c, 586, 398, 1.4, 1, t, 'calm'); plane(c, 150 + ((t * 20) % 700), 92, 0.7, t); }
  }
  c.restore();
}
export function darkCard(c: WinCtx): string {
  const { s, esc } = c, x = s.dark!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('lightsout', 'play:dark')}<b>${esc(say('drk_t'))}</b><p>${esc(say('drk_in'))}</p><div class="aims"><button data-a="film" data-v="${DARK_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.fails || x.taps.length ? 'drk_on' : 'drk_go'))}<small>${esc(say('drk_go_s', { a: DARK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'dark', house: -1 }))}">${esc(say('drk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
