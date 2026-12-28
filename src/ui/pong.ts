// Tischtennis im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): Blick über deine Schulter auf die Platte, hinten der Gast.
// Eine Einstellung ist ein Schlag: erst fliegt dein letzter Ball hinüber (PONG_PRE Sekunden), dann kommt der neue. Das Bild schreibt die Zeit seit dem Schlag des Gastes in clock.v.

import { PONG_LATE, PONG_STAB, type PongBall } from '../sim/pong';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PONG_FILM = 170; // Platz in FILMS (main.ts)
export const PONG_PRE = 0.62;
/** ball: der Ball, der kommt; from: so viele Sekunden sind beim Schnitt schon vorbei; mine: Feld, aus dem du zuletzt geschlagen hast (-1 Aufschlag des Gastes); smash: dein letzter Schlag war geschmettert; won: wer den Punkt macht (what 'point') */
export interface PongShot { /** 1: Oma Hilde im Seniorenheim */ kit?: number; what: 'scene' | 'play' | 'point' | 'end'; ball?: PongBall; mine?: number; smash?: boolean; at?: number; won?: 'me' | 'foe'; a?: number; b?: number; from?: number; wait?: boolean; clock?: { v: number }; n?: number }
const NEAR = [335, 500, 665], FAR = [430, 500, 570], NY = 338, FY = 176;
export const pongSpot = (i: number): readonly [number, number, number, number] => [[205, 402, 598][i], 60, 197, 322];
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const mixv = (a: number, b: number, u: number): number => a + (b - a) * u;
/** Schläger mit Griff nach unten; r: Drehung */
function bat(c: Ctx, x: number, y: number, k: number, r: number, f = '#d8443c'): void { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); box(c, '#c89858', -4.5, 14, 9, 26, 3); oval(c, '#7a2420', 1.5, 2, 21, 23); oval(c, f, 0, 0, 20, 22); oval(c, 'rgba(255,255,255,.2)', -6, -7, 8, 9); c.restore(); }
function ballAt(c: Ctx, x: number, y: number, h: number, r: number): void { oval(c, 'rgba(10,30,40,.35)', x, y, r * 1.05, r * 0.4); oval(c, '#e8b84a', x, y - h, r + 1.2); oval(c, '#fff8e4', x, y - h, r); oval(c, '#fff', x - r * 0.3, y - h - r * 0.35, r * 0.34); }
/** Der Raum: Festsaal mit Kronleuchter oder Gemeinschaftsraum mit Blümchentapete */
function hall(c: Ctx, kit: number | undefined, t: number): void {
  if (kit) {
    box(c, '#e8c8a0', -60, -60, 1120, 330, 0); for (let y = 0; y < 6; y++) for (let x = 0; x < 20; x++) { const px = -30 + x * 56 + (y % 2) * 28, py = -20 + y * 48; for (let i = 0; i < 5; i++) oval(c, '#e08a7a', px + 5 * Math.cos(i * 1.257), py + 5 * Math.sin(i * 1.257), 3.4); oval(c, '#ffe08a', px, py, 2.6); }
    box(c, '#8a5a3e', -60, 226, 1120, 40, 0); for (const [x, w, h, f] of [[250, 78, 60, '#7ab0c8'], [700, 66, 78, '#a8c87a']] as const) { box(c, '#a8703f', x - 6, 66, w + 12, h + 12, 3); box(c, f, x, 72, w, h, 0); oval(c, '#fff4d8', x + w * 0.7, 88, 9); poly(c, '#5a8a5e', x, 72 + h, x + w * 0.4, 72 + h * 0.5, x + w, 72 + h); }
    box(c, '#6a4630', 826, 128, 92, 104, 4); box(c, '#ffd36b', 838, 140, 68, 40, 3); box(c, '#fff8e4', 838, 192, 68, 5, 1); for (const x of [110, 176]) { box(c, '#c85a5a', x - 30, 170, 60, 60, 14); box(c, '#a84444', x - 36, 200, 14, 40, 6); box(c, '#a84444', x + 22, 200, 14, 40, 6); }
    box(c, '#b88a5a', -60, 262, 1120, 400, 0); for (let i = -9; i < 10; i++) line(c, 'rgba(90,50,30,.25)', 3, 500 + i * 60, 262, 500 + i * 170, 660);
  } else {
    box(c, '#8a4a50', -60, -60, 1120, 330, 0); for (let i = 0; i < 9; i++) box(c, 'rgba(255,220,170,.09)', -50 + i * 126, -60, 60, 330, 0); for (const x of [210, 336, 664, 790]) { box(c, '#f0dcb4', x - 13, -60, 26, 300, 0); box(c, '#fff4dc', x - 19, 216, 38, 16, 2); box(c, 'rgba(120,70,50,.2)', x + 4, -60, 9, 276, 0); }
    for (const x of [272, 728]) { c.fillStyle = '#3a4a80'; c.beginPath(); c.roundRect(x - 34, 40, 68, 168, [34, 34, 0, 0]); c.fill(); for (let i = 0; i < 6; i++) oval(c, '#fff0c4', x - 24 + ((i * 29) % 50), 66 + ((i * 37) % 100), 1.8); poly(c, '#d8a83c', x - 44, 34, x - 16, 34, x - 40, 214, x - 50, 214); poly(c, '#d8a83c', x + 44, 34, x + 16, 34, x + 40, 214, x + 50, 214); }
    glow(c, 'rgba(255,226,150,.75)', 500, 26, 260); line(c, '#e6b93f', 4, 500, -60, 500, 10); for (let i = 0; i < 7; i++) { const x = 500 + (i - 3) * 24, y = 34 - Math.abs(i - 3) * 6; line(c, '#e6b93f', 3, 500, 10, x, y + 8); box(c, '#fff4dc', x - 3, y - 8, 6, 14, 1); oval(c, '#ffe9a0', x, y - 13 - Math.sin(t * 8 + i), 3, 5); }
    box(c, '#c89a68', -60, 236, 1120, 430, 0); for (let r = 0; r < 7; r++) for (let i = -8; i < 9; i++) if ((r + i) % 2) { const y0 = 236 + r * r * 8, y1 = 236 + (r + 1) ** 2 * 8, k0 = 60 + r * r * 4, k1 = 60 + (r + 1) ** 2 * 4; poly(c, 'rgba(120,66,40,.2)', 500 + i * k0, y0, 500 + (i + 1) * k0, y0, 500 + (i + 1) * k1, y1, 500 + i * k1, y1); }
  }
}
/** Zuschauer links und rechts, sie springen bei einem Punkt */
function fans(c: Ctx, kit: number | undefined, t: number, up: number): void {
  const col = kit ? ['#8a6ab0', '#5a8a7a', '#c87a4a', '#7a8ab8'] : ['#2f4a7a', '#6a3a5a', '#3a6a5a', '#8a5a2c'];
  for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1, x = 500 + d * (212 + (i % 3) * 62), y = 262 + (i % 3) * 16; figure(c, x, y - up * 9 * Math.abs(Math.sin(t * 7 + i)), 0.94, { coat: col[i % 4], skin: ['#f0c8a0', '#8a5a3c', '#d8a078'][i % 3], hair: kit ? ['#e8e4dc', '#c8c4c0'][i % 2] : ['#2a1c18', '#6a4028', '#1c1a24'][i % 3], up: up ? 0.6 + 0.4 * Math.sin(t * 6 + i) : 0.05, mood: 'glad', i }); }
}
/** Der Gast hinter der Platte, bei k 1 etwa 96 hoch; r: Schlagbewegung 0 bis 1 */
function rival(c: Ctx, kit: number | undefined, x: number, y: number, k: number, r: number, t: number, mood: 'glad' | 'oh' = 'glad', up = 0.3): void {
  figure(c, x, y, k, { coat: kit ? '#b05a8a' : '#2c6a6a', skin: kit ? '#f0cdb0' : '#c88a5c', hair: kit ? '#ece8e4' : '#2a2430', up, mood, i: kit ? 1 : 0 });
  c.save(); c.translate(x, y); c.scale(k, k); if (kit) { oval(c, '#ece8e4', 0, -98, 8, 7); for (const d of [-3.8, 3.8]) { c.strokeStyle = '#3a3040'; c.lineWidth = 1.3; c.beginPath(); c.arc(d, -79, 3.4, 0, 7); c.stroke(); } box(c, '#ffd36b', -11, -88, 22, 3.4, 1); } else { box(c, '#e8443c', -11.5, -89, 23, 5, 2); poly(c, '#f4ead2', -4, -66, 4, -66, 0, -54); oval(c, '#e6b93f', -6, -52, 3); } c.restore();
  bat(c, x + (22 + 12 * r) * k, y - (58 + 14 * Math.sin(r * Math.PI)) * k, 0.62 * k, -0.5 + 1.3 * r + 0.06 * Math.sin(t * 3), kit ? '#3f8ab8' : '#3a3a48');
}
function table(c: Ctx, kit: number | undefined): void {
  for (const [x, y] of [[404, 252], [596, 252]]) box(c, '#3a4048', x - 4, 200, 8, y - 190, 0); for (const x of [300, 700]) box(c, '#3a4048', x - 7, 350, 14, 160, 0); oval(c, 'rgba(40,20,20,.28)', 500, 420, 280, 30);
  poly(c, '#143c34', 392, 200, 608, 200, 752, 366, 248, 366); poly(c, kit ? '#3a78a8' : '#2f8a68', 392, 190, 608, 190, 752, 354, 248, 354); poly(c, 'rgba(255,255,255,.1)', 392, 190, 470, 190, 380, 354, 248, 354);
  c.strokeStyle = '#fff8ec'; c.lineWidth = 4; c.beginPath(); c.moveTo(394, 191); c.lineTo(606, 191); c.lineTo(749, 353); c.lineTo(251, 353); c.closePath(); c.stroke(); line(c, 'rgba(255,248,236,.8)', 2.6, 500, 191, 500, 353);
}
function net(c: Ctx): void { const y = 246; c.fillStyle = 'rgba(240,244,250,.4)'; c.fillRect(334, y - 25, 332, 25); for (let i = 0; i <= 33; i++) line(c, 'rgba(255,255,255,.55)', 1, 334 + i * 10, y - 25, 334 + i * 10, y); for (let i = 1; i < 4; i++) line(c, 'rgba(255,255,255,.5)', 1, 334, y - 25 + i * 6.5, 666, y - 25 + i * 6.5); box(c, '#fff', 332, y - 28, 336, 5, 1); for (const x of [330, 666]) box(c, '#2a3038', x, y - 32, 6, 36, 1); }
/** Flug über die Platte: u 0 beim Schläger des einen, 1 beim Schläger des anderen; bounce: Aufprall bei diesem Anteil */
function flight(c: Ctx, x0: number, y0: number, x1: number, y1: number, u: number, bend: number, toMe: boolean, low = false): void {
  const q = 0.72, y = mixv(y0, y1, u), x = mixv(x0, x1, u) + bend * Math.sin(Math.min(1, u) * Math.PI) * 62, z = u < q ? mixv(34, 0, u / q) + (low ? 14 : 44) * Math.sin((u / q) * Math.PI) : (low ? 26 : 34) * Math.sin(((u - q) / (1 - q)) * Math.PI * 0.62), r = mixv(toMe ? 5 : 11, toMe ? 11.5 : 5, Math.min(1.2, u));
  for (let i = 3; i > 0; i--) { const w = u - i * 0.025; if (w > 0) { c.globalAlpha = 0.13; oval(c, low ? '#ffb84a' : '#fff', mixv(x0, x1, w) + bend * Math.sin(Math.min(1, w) * Math.PI) * 62, mixv(y0, y1, w) - z, r); } } c.globalAlpha = 1; ballAt(c, x, y, z, r);
}
function board(c: Ctx, kit: number | undefined, a: number, b: number): void {
  c.save(); c.translate(0, -11); box(c, '#5a3a28', 408, 60, 184, 62, 6); box(c, '#1f3a34', 414, 66, 172, 50, 3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 36px "Barlow Semi Condensed", sans-serif'; c.fillStyle = '#ffe08a'; c.fillText(String(a), 454, 97); c.fillStyle = '#fff'; c.fillText(':', 500, 94); c.fillStyle = kit ? '#ffb0d0' : '#a8e8dc'; c.fillText(String(b), 546, 97); c.font = '600 12px "Barlow Semi Condensed", sans-serif'; c.fillText(say(kit ? 'png_foe_1' : 'png_foe'), 546, 75); c.fillStyle = '#ffe08a'; c.fillText(say('png_me'), 454, 75); c.restore();
}
export function drawPong(c: Ctx, s: PongShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit, q = s.ball; hall(c, kit, t); const cheer = s.what === 'end' ? 1 : s.what === 'point' && b > 0.5 ? 1 : 0; fans(c, kit, t, cheer);
  if (s.what === 'scene' || s.what === 'end') {
    const n = s.n ?? 0, lost = s.what === 'end' && n < 3; rival(c, kit, 500, 264, 1.28, 0.2 + 0.2 * Math.sin(t * 2), t, 'glad', lost ? 0.9 : 0.3); table(c, kit); net(c);
    if (s.what === 'scene') { const u = (t * 0.7) % 1; ballAt(c, 556, 214, 34 * Math.sin(u * Math.PI), 6); bat(c, 420, 326, 1.5, -0.5 + 0.05 * Math.sin(t * 2)); ballAt(c, 486, 330, 0, 9); }
    else { figure(c, 362, 436, 1.7, { coat: '#e0483c', skin: '#f0c8a0', hair: '#4a3020', up: n > 1 ? 0.8 + 0.15 * Math.sin(t * 6) : 0.4, mood: 'glad', i: 0 }); if (n > 2) { for (const d of [-1, 1]) { c.strokeStyle = '#e8b83a'; c.lineWidth = 5; c.beginPath(); c.arc(610 + d * 24, 290, 11, 0, 7); c.stroke(); } c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(584, 270); c.lineTo(636, 270); c.quadraticCurveTo(634, 318, 610, 320); c.quadraticCurveTo(586, 318, 584, 270); c.fill(); oval(c, '#e8b83a', 610, 270, 26, 6); box(c, '#e8b83a', 605, 318, 10, 16, 1); box(c, '#8a5a38', 588, 332, 44, 13, 2); oval(c, 'rgba(255,255,255,.5)', 598, 290, 5, 13); } for (let i = 0; i < 10 * n; i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 380 * u - 20, 7, 10, 1); } }
    c.restore(); return;
  }
  if (s.what === 'point') { // der letzte Ball: deiner fliegt am Gast vorbei, oder seiner an dir
    const z = Math.max(0, s.mine ?? 1), me = s.won === 'me', u = b / 0.62; board(c, kit, s.a ?? 0, s.b ?? 0);
    if (me) { const side = z === 0 ? 1 : -1, tx = 500 + side * 128; if (u > 1) { const w = Math.min(1, (b - 0.62) / 0.6); ballAt(c, tx + side * 90 * w, 190 + 40 * w, 30 * Math.abs(Math.cos(w * 5)), 5); } rival(c, kit, 500 - side * 34 * ease(b, 0.1, 0.5), 246, 1.2, ease(b, 0.3, 0.6), t, b > 0.55 ? 'oh' : 'glad', b > 0.6 ? 0.75 : 0.3); table(c, kit); net(c); if (u <= 1) flight(c, NEAR[z], NY, tx, FY + 10, u, 0, false, s.smash); bat(c, NEAR[z] + 24 * ease(b, 0, 0.2), 356 - 20 * ease(b, 0, 0.2), 1.7, 0.5 * ease(b, 0, 0.2) - 0.2); }
    else { rival(c, kit, FAR[q?.from ?? 1], 246, 1.2, 1, t, 'glad', b > 0.4 ? 0.9 : 0.3); table(c, kit); net(c); const w = b / 0.7, x = NEAR[q?.zone ?? 1]; if (w < 1) ballAt(c, x + (x - 500) * 0.3 * w, 352 + 60 * w, 20 + 26 * Math.sin(w * Math.PI), 12 + 7 * w); bat(c, NEAR[s.at ?? 1], 362, 1.7, 0.6 * Math.sin(Math.min(1, b * 3) * 3)); }
    if (b > 0.5 && me && s.smash) for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 30 + 60 * ease(b, 0.5, 0.9); c.globalAlpha = 1 - ease(b, 0.8, 1.2); line(c, '#ffe08a', 5, 500 + (z === 0 ? 1 : -1) * 128 + r * 0.5 * Math.cos(a), 176 + r * 0.5 * Math.sin(a), 500 + (z === 0 ? 1 : -1) * 128 + r * Math.cos(a), 176 + r * Math.sin(a)); } c.globalAlpha = 1; c.restore(); return;
  }
  const T = s.wait ? -1 : b + (s.from ?? 0) - PONG_PRE, fly = q?.fly ?? 1.4; if (s.clock && !s.wait) s.clock.v = Math.max(0, Math.min(fly + PONG_LATE, T)); board(c, kit, s.a ?? 0, s.b ?? 0);
  if (!q) { rival(c, kit, 500, 246, 1.2, 0.1, t); table(c, kit); net(c); bat(c, 500, 356, 1.7, -0.2); ballAt(c, 540, 206, 30 * Math.abs(Math.sin(t * 3)), 5); c.restore(); return; }
  const mine = s.mine ?? -1, back = T < 0 && mine >= 0, fx = FAR[q.from], walk = mine < 0 ? fx : mixv(500, fx, ease(T, -PONG_PRE, -0.12)); rival(c, kit, walk, 246, 1.2, T < 0 ? 0.1 + 0.2 * ease(T, -0.3, 0) : 1 - 0.8 * ease(T, 0.05, 0.6), t); table(c, kit);
  const u = Math.max(0, T / fly), show = !q.spin || u > 0.42, tx = NEAR[q.zone]; // Der Ring zeigt, wohin der Ball kommt, und schließt sich im richtigen Augenblick
  if (T > 0.04 && show && T < fly + PONG_LATE) { const r = 24 + 74 * Math.max(0, 1 - u), near = Math.abs(T - fly) < 0.14; oval(c, near ? 'rgba(255,224,110,.55)' : 'rgba(255,255,255,.2)', tx, NY - 6, 34, 15); c.strokeStyle = near ? '#ffe04a' : '#fff'; c.lineWidth = near ? 7 : 4; c.beginPath(); c.ellipse(tx, NY - 6, r * 1.35, r * 0.6, 0, 0, 7); c.stroke(); }
  if (back) { net(c); flight(c, NEAR[mine], NY, fx + 26, FY, 1 + T / PONG_PRE, 0, false, s.smash); } else if (T < 0) { net(c); ballAt(c, fx + 26, 204, 34 + 46 * Math.sin(Math.max(0, (T + PONG_PRE) / PONG_PRE) * Math.PI), 5); }
  else if (T < fly + PONG_LATE) { if (u < 0.4) flight(c, fx + 26, FY, tx, NY, u, q.spin, true); net(c); if (u >= 0.4) flight(c, fx + 26, FY, tx, NY, u, q.spin, true); } else net(c);
  const hx = back ? NEAR[mine] : mixv(mine < 0 ? 500 : NEAR[mine], 500, ease(T, 0, 0.4)); bat(c, hx + (back ? 26 * ease(T, -PONG_PRE, -PONG_PRE + 0.16) : 0), 358 - (back ? 22 * Math.sin(ease(T, -PONG_PRE, -0.2) * Math.PI) : 0), 1.7, back ? 0.5 * Math.sin(ease(T, -PONG_PRE, -0.1) * Math.PI) - 0.2 : -0.2); c.restore();
}
export function pongCard(c: WinCtx): string {
  const { s, esc } = c, x = s.pong!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'grannypong' : 'pong', 'play:pong')}<b>${esc(say('png_t' + k))}</b><p>${esc(say('png_in' + k))}</p><div class="aims"><button data-a="film" data-v="${PONG_FILM}">${c.icon('Play')}<span>${esc(say('png_go'))}<small>${esc(say('png_go_s', { a: PONG_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'pong', a: null, b: 0 }))}">${esc(say('png_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
