// Minigolf im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): die Bahn von oben, dahinter der Palastgarten.
// Pfeil und Kraft laufen mit der Uhr der Einstellung, das Bild schreibt sie in clock.v; der Film liest daraus den Schlag.

import { GOLF_BALL, GOLF_BOX, GOLF_CUP, GOLF_STAB, golfAim, golfForce, golfGreens, golfMid, golfRoll, type Green, type Roll, type Spot } from '../sim/golf';
import { topicHtml } from './art';
import { child } from './quiz';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const GOLF_FILM = 103; // Platz in FILMS (main.ts)
/** i: Bahn; at: wo der Ball liegt; a: gewählte Richtung; roll: der rollende Ball, from Sekunden davon schon vorbei; n: Ergebnis am Ende */
export interface GolfShot { what: 'scene' | 'aim' | 'force' | 'roll' | 'end'; seed: number; i?: number; at?: Spot; a?: number; roll?: Roll; from?: number; clock?: { v: number }; n?: number }
const [L, T, R, B] = GOLF_BOX;
function garden(c: Ctx): void {
  box(c, '#a4e47c', -60, -60, 1120, 700, 0); for (let i = 0; i < 14; i++) box(c, i % 2 ? '#b4ee8c' : '#9cdc76', -60 + i * 80, -60, 80, 700, 0);
  for (let i = 0; i < 24; i++) { const x = -40 + i * 46, y = 58 + (i % 2) * 5; oval(c, '#5aa858', x, y, 31, 23); oval(c, '#7ccc70', x - 5, y - 6, 22, 14); if (i % 3 === 0) for (const d of [-9, 6]) oval(c, ['#ff9ab0', '#ffe08a', '#ffffff'][(i / 3) % 3], x + d, y - 3 + d / 3, 4, 4); }
  for (const [x, y] of [[204, 214], [798, 180], [800, 330], [202, 340], [120, 250], [900, 260], [60, 130], [950, 130]]) for (let k = 0; k < 5; k++) { const a = k * 1.26; oval(c, k % 2 ? '#ff9ab0' : '#fff0f4', x + 6 * Math.cos(a), y + 6 * Math.sin(a), 4.4, 4.4); if (k === 4) oval(c, '#ffd45e', x, y, 3.6, 3.6); }
}
function hedge(c: Ctx, x: number, y: number, w: number, h: number): void { box(c, 'rgba(20,50,30,.28)', x + 5, y + 7, w, h, 8); box(c, '#4c9a4c', x, y, w, h, 8); box(c, '#7ccc68', x + 2, y + 1, w - 4, h - 8, 7); for (let j = 0; j < h / 24 - 0.6; j++) for (let i = 0; i < w / 24 - 0.4; i++) oval(c, '#a4e888', x + 11 + i * 21 + (j % 2) * 4, y + 12 + j * 23, 6, 4); }
function course(c: Ctx, g: Green, t: number): void {
  box(c, 'rgba(20,50,30,.3)', L - 13, T - 9, R - L + 30, B - T + 30, 16); box(c, '#8a5a38', L - 15, T - 15, R - L + 30, B - T + 30, 14); box(c, '#b07a4c', L - 12, T - 13, R - L + 24, B - T + 22, 12); box(c, '#5cc89c', L, T, R - L, B - T, 6); box(c, '#7ce4b4', L + 3, T + 5, R - L - 6, B - T - 8, 5); for (let i = 0; i < 6; i += 2) box(c, 'rgba(255,255,255,.07)', L + i * 90, T + 5, 90, B - T - 8, 0);
  box(c, 'rgba(255,255,255,.5)', g.tee[0] - 18, g.tee[1] - 22, 36, 44, 6); box(c, '#7ce4b4', g.tee[0] - 15, g.tee[1] - 19, 30, 38, 4);
  if (g.pond) { const [x, y, a, b] = g.pond; oval(c, '#d8c89a', x, y, a + 9, b + 8); oval(c, '#58b4e4', x, y, a, b); oval(c, '#80d0f4', x, y + 3, a - 6, b - 8); for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i / 3) % 1; c.strokeStyle = `rgba(255,255,255,${0.4 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x - 30 + i * 32, y + ((i * 17) % 30) - 12, 6 + 18 * q, 3 + 9 * q, 0, 0, 7); c.stroke(); } const dx = x + 34 * Math.sin(t * 0.5), d = Math.cos(t * 0.5) > 0 ? 1 : -1; c.save(); c.translate(dx, y - 6 + Math.sin(t * 2)); c.scale(d, 1); oval(c, '#ffe08a', 0, 0, 14, 8); oval(c, '#f0c04a', -4, -1, 8, 4.6); oval(c, '#ffe08a', 10, -10, 7, 7); oval(c, '#f08a3a', 18, -9, 5, 2.4); oval(c, '#2a2438', 12, -12, 1.4, 1.4); c.restore(); }
  for (const [x, y, r] of g.stones) { oval(c, 'rgba(10,50,40,.35)', x + 4, y + 6, r, r); oval(c, '#7a7a8c', x, y, r, r); oval(c, '#a4a4b6', x - 3, y - 4, r - 5, r - 6); oval(c, '#c4c4d2', x - 8, y - 9, r * 0.3, r * 0.2); }
  if (g.id !== 'mill') for (const w of g.walls) hedge(c, ...w);
  const [x, y] = g.cup; oval(c, '#1c5c48', x, y, GOLF_CUP + 3, GOLF_CUP + 3); oval(c, '#12202a', x, y + 1, GOLF_CUP - 1, GOLF_CUP - 1);
}
/** Was vor dem Ball steht: Fahne und Windmühle */
function props(c: Ctx, g: Green, t: number, up = 0): void {
  const [x, y] = g.cup, f = 5 * Math.sin(t * 4), h = -up * 40; line(c, '#f4f0e4', 3.4, x, y + h, x, y - 62 + h); c.fillStyle = '#e8503c'; c.beginPath(); c.moveTo(x, y - 62 + h); c.quadraticCurveTo(x + 18, y - 58 + f + h, x + 36, y - 50 + h); c.quadraticCurveTo(x + 18, y - 46 + f + h, x, y - 38 + h); c.fill();
  if (g.id !== 'mill') return; const [a, b] = g.walls; hedge(c, ...a); hedge(c, ...b); const cx = a[0] + a[2] / 2, top = a[1] + a[3]; c.fillStyle = '#f4e8cc'; c.beginPath(); c.moveTo(cx - 37, top + 6); c.lineTo(cx - 24, top - 78); c.lineTo(cx + 24, top - 78); c.lineTo(cx + 37, top + 6); c.fill(); c.fillStyle = '#d8c49c'; c.beginPath(); c.moveTo(cx + 12, top + 6); c.lineTo(cx + 9, top - 78); c.lineTo(cx + 24, top - 78); c.lineTo(cx + 37, top + 6); c.fill(); c.fillStyle = '#c4523c'; c.beginPath(); c.moveTo(cx - 31, top - 76); c.lineTo(cx, top - 112); c.lineTo(cx + 31, top - 76); c.fill(); box(c, '#6a4a3a', cx - 9, top - 40, 18, 22, 9); box(c, '#ffe08a', cx - 6, top - 37, 12, 16, 6);
  c.save(); c.translate(cx, top - 74); c.rotate(t * 0.9); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); line(c, '#6a4a3a', 4, 0, 0, 0, -58); box(c, '#fff8e8', 2, -56, 15, 42, 2); for (let q = 0; q < 3; q++) line(c, '#d8a878', 1.6, 2, -46 + q * 12, 17, -46 + q * 12); } oval(c, '#6a4a3a', 0, 0, 7, 7); c.restore();
}
const ball = (c: Ctx, x: number, y: number, k = 1): void => { const r = (GOLF_BALL + 1.5) * k; oval(c, 'rgba(10,50,40,.4)', x + 2.5, y + 4, r, r * 0.8); oval(c, '#fff', x, y, r, r); oval(c, '#e4e8f0', x + 1.6, y + 2, r * 0.68, r * 0.6); };
function club(c: Ctx, x: number, y: number, a: number, back: number): void { c.save(); c.translate(x, y); c.rotate(a); const d = -14 - back; line(c, '#3a3a4a', 7, d, 0, d - 16, -62); line(c, '#d8dce8', 4, d, 0, d - 16, -62); line(c, '#c4523c', 7, d - 11.5, -44, d - 16, -62); box(c, '#3a3a4a', d - 5, -13, 11, 27, 3); box(c, '#c8ccd8', d - 3, -11, 7, 23, 2); c.restore(); }
/** Gepunktete Vorschau entlang der echten Bahn */
function trail(c: Ctx, r: Roll, t: number, max: number): void { let d = -((t * 26) % 18), n = 0; for (let i = 1; i < r.pts.length && n < max; i++) { const [x, y] = r.pts[i], [p, q] = r.pts[i - 1], e = Math.hypot(x - p, y - q); d += e; if (d >= 18) { d -= 18; n++; oval(c, 'rgba(18,60,52,.55)', x + 1, y + 2, 4.6, 4.6); oval(c, '#fff4b8', x, y, 4, 4); } } }
export function drawGolf(c: Ctx, s: GolfShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = golfGreens(s.seed)[s.i ?? 0], at = s.at ?? g.tee; garden(c);
  if (s.what === 'end') {
    const n = s.n ?? 1; glow(c, 'rgba(255,240,180,.6)', 500, 260, 300); oval(c, '#7ce4b4', 500, 356, 250, 52); for (let i = 0; i < 4; i++) child(c, 330 + i * 113, 290 - 12 * Math.abs(Math.sin(t * 4 + i)), 2, i, t, 'glad'); line(c, '#f4f0e4', 5, 500, 356, 500, 186); c.fillStyle = '#e8503c'; const f = 7 * Math.sin(t * 4); c.beginPath(); c.moveTo(500, 186); c.quadraticCurveTo(540, 192 + f, 578, 212); c.quadraticCurveTo(540, 218 + f, 500, 240); c.fill(); oval(c, '#12202a', 500, 358, 26, 9);
    for (let i = 0; i < 10 * n; i++) { const u = (t * 0.33 + i / 19) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#ffffff'][i % 4], 210 + ((i * 137) % 580), 30 + 330 * u, 8, 10, 1); } c.restore(); return;
  }
  const joy = s.what === 'roll' && s.roll?.how === 'in' && (s.from ?? 0) > 0; for (let i = 0; i < 5; i++) child(c, 270 + i * 115, 482 + (i % 2) * 10 - (joy ? 12 * Math.abs(Math.sin(t * 5 + i)) : 0), 1.7, i + s.seed % 3, t, joy ? 'glad' : s.what === 'roll' ? 'ask' : 'calm');
  course(c, g, t); const mid = golfMid(g, at); if (s.clock) s.clock.v = b;
  if (s.what === 'scene') { ball(c, ...at); club(c, ...at, mid, 6 + 5 * Math.sin(t * 2)); }
  else if (s.what === 'aim') { const a = golfAim(mid, b); trail(c, golfRoll(g, at, a, 0.62), t, 24); ball(c, ...at); club(c, ...at, a, 5); }
  else if (s.what === 'force') {
    const a = s.a ?? mid, f = golfForce(b); trail(c, golfRoll(g, at, a, f), t, 99); ball(c, ...at); club(c, ...at, a, 5 + 38 * f); const x = Math.max(L + 40, at[0] - 48), y = Math.max(T + 8, Math.min(B - 118, at[1] - 55)); box(c, '#2a2438', x - 34, y, 22, 110, 11); for (let i = 0; i < 10; i++) if (f * 10 > i) box(c, i < 4 ? '#6ad08a' : i < 7 ? '#ffd45e' : '#ff7a5a', x - 30, y + 97 - i * 10.2, 14, 8, 3);
  } else if (s.what === 'roll' && s.roll) {
    b += s.from ?? 0; const l = s.roll.pts, w = 0.16, i = Math.max(0, (b - w) * 60), e = l.length - 1, k = Math.min(e, Math.floor(i)), q = l[k], z = l[Math.min(e, k + 1)], u = Math.min(1, i - k), past = Math.max(0, b - w - e / 60), how = s.roll.how, x = q[0] + (z[0] - q[0]) * u, y = q[1] + (z[1] - q[1]) * u;
    for (let j = Math.max(0, k - 14); j < k; j++) { c.globalAlpha = 0.03 * (j - k + 15); oval(c, '#fff', l[j][0], l[j][1], 5, 5); } c.globalAlpha = 1;
    if (!past || how === 'rest') ball(c, x, y); else if (how === 'in') ball(c, x, y + 4 * ease(past, 0, 0.2), 1 - ease(past, 0, 0.25)); else for (let j = 0; j < 2; j++) { const v = Math.min(1, past * 1.4 - j * 0.25); if (v > 0 && v < 1) { c.strokeStyle = `rgba(255,255,255,${1 - v})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 8 + 34 * v, 4 + 17 * v, 0, 0, 7); c.stroke(); for (let d = -2; d < 3; d++) oval(c, '#d8f0ff', x + d * 14 * v, y - 46 * Math.sin(Math.PI * v) + Math.abs(d) * 9, 3.6, 5); } }
    if (b < 0.5) club(c, ...l[0], s.a ?? 0, b < w ? 34 * (1 - b / w) : -8 - 30 * ease(b, w, 0.36)); if (how === 'in' && past) { for (let j = 0; j < 14; j++) { const v = Math.min(1, past / 0.9), a = j * 0.449; c.globalAlpha = 1 - v; oval(c, ['#ffe08a', '#ff9ab0', '#ffffff'][j % 3], g.cup[0] + 74 * v * Math.cos(a), g.cup[1] - 8 + 62 * v * Math.sin(a), 5, 5); } c.globalAlpha = 1; } props(c, g, t, how === 'in' ? ease(past, 0.05, 0.4) : 0); c.restore(); return;
  }
  props(c, g, t); c.restore();
}
export function golfCard(c: WinCtx): string {
  const { s, esc } = c, x = s.golf!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('golf', 'play:golf')}<b>${esc(say('glf_t'))}</b><p>${esc(say('glf_in'))}</p><div class="aims"><button data-a="film" data-v="${GOLF_FILM}">${c.icon('Play')}<span>${esc(say('glf_go'))}<small>${esc(say('glf_go_s', { a: GOLF_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'golf', hits: null }))}">${esc(say('glf_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
