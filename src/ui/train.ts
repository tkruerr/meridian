// Jungfernfahrt: drei Gleise von oben nach unten, links die Lok, rechts die Weiche (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { TRAIN_N, TRAIN_STAB } from '../sim/train';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const TRAIN_FILM = 39; // Platz in FILMS (main.ts)
/** held: angetipptes Gleis; moved: der eben umgesetzte Wagen, steht in yard schon am Ziel; done: Zug fertig */
export interface TrainShot { what: 'yard' | 'end'; yard: readonly (readonly number[])[]; held?: number; moved?: readonly [number, number]; done?: boolean; n?: number; color: readonly number[]; goal: readonly number[] }
const Y = [140, 224, 308], X0 = 318, W = 88, INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', BODY = ['#d9604a', '#e0a03a', '#4fa078', '#3f78b0', '#8d5aa8'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'], CO = ['#5aa7e0', '#f08a3a', '#8d5aa8', '#e2604a', '#4fa078'];
export const trainSpot = (i: number): [number, number, number, number] => [205, Y[i] - 62, 590, 80];
const wheel = (c: Ctx, x: number, y: number, r: number, a: number): void => { oval(c, INK, x, y, r); oval(c, '#aeb6c0', x, y, r * 0.55); line(c, INK, 2, x - r * Math.cos(a) * 0.5, y - r * Math.sin(a) * 0.5, x + r * Math.cos(a) * 0.5, y + r * Math.sin(a) * 0.5); };
/** Wagen: x linke Kante, y Schienenoberkante, 80 breit; v 0 bis 4 bestimmt Farbe und Ladung */
function wagon(c: Ctx, v: number, x: number, y: number, t: number, roll: number, lift = 0): void {
  c.save(); c.translate(x, y); if (lift) { oval(c, 'rgba(0,0,0,.3)', 40, 2, 40, 5); glow(c, 'rgba(255,214,110,.75)', 40, -24, 74); c.translate(0, -9 - 2 * Math.sin(t * 6)); }
  if (v === 0) for (const [a, b] of [[14, -42], [40, -42], [66, -42], [27, -54], [53, -54]]) { oval(c, '#a86f42', a, b, 13, 9); oval(c, '#e0b078', a, b, 9, 6); oval(c, '#a86f42', a, b, 4, 2.6); }
  if (v === 1) { const n = 3 * Math.sin(t * 1.6); c.strokeStyle = '#f0c050'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, -30); c.quadraticCurveTo(34, -50, 44 + n, -64); c.stroke(); for (const [a, b] of [[32, -42], [37, -52], [40, -60]]) oval(c, '#a86a2c', a + n * 0.5, b, 3); oval(c, '#f0c050', 54 + n, -67, 14, 7, 0.2); oval(c, '#f7dfa0', 63 + n, -64, 6, 5); oval(c, INK, 51 + n, -69, 2.2); line(c, '#a86a2c', 3, 44 + n, -71, 42 + n, -80); line(c, '#a86a2c', 3, 49 + n, -72, 49 + n, -81); oval(c, '#f0c050', 38 + n, -69, 5, 3, -0.4); }
  if (v === 2) for (const [a, b, r] of [[14, -40, 9], [30, -42, 10], [47, -41, 9], [64, -40, 9], [22, -52, 9], [39, -54, 9], [55, -51, 8]]) { oval(c, a % 3 ? '#d93f33' : '#8cc152', a, b, r); oval(c, 'rgba(255,255,255,.5)', a - 3, b - 3, 2.4); }
  if (v === 3) for (const a of [5, 30, 55]) { box(c, '#8a5a34', a, -62, 21, 28, 6); box(c, GOLD, a, -56, 21, 3, 0); box(c, GOLD, a, -44, 21, 3, 0); }
  if (v === 4) { box(c, '#5d3a78', -2, -64, 84, 8, 4); box(c, BODY[4], 2, -58, 76, 26, 2); for (let i = 0; i < 3; i++) { box(c, '#cfeaf6', 8 + i * 23, -54, 18, 20, 3); oval(c, SK[i], 17 + i * 23, -42, 6, 7); oval(c, HA[i], 17 + i * 23, -47, 6.5, 4); line(c, SK[i], 3, 22 + i * 23, -36, 25 + i * 23, -48 + 4 * Math.sin(t * 7 + i)); } }
  box(c, BODY[v], 0, -36, 80, 28, 4); box(c, 'rgba(255,255,255,.22)', 0, -36, 80, 5, 3); box(c, '#2a2f3c', -2, -10, 84, 5, 1); line(c, '#2a2f3c', 4, -5, -9, 0, -9); wheel(c, 18, -5, 8, roll); wheel(c, 62, -5, 8, roll);
  oval(c, IVORY, 40, -21, 12.5); c.fillStyle = INK; c.font = '800 19px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v + 1), 40, -20); c.restore();
}
/** Dampflok, schaut nach links; x linke Kante, 104 breit */
function loco(c: Ctx, x: number, y: number, t: number, roll: number, color: readonly number[], puff: number): void {
  const f = `rgb(${color.join()})`; c.save(); c.translate(x, y); for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; oval(c, `rgba(255,255,255,${0.75 * (1 - q) * puff})`, 24 + 46 * q, -70 - 38 * q, 7 + 15 * q, 6 + 11 * q); }
  box(c, '#2a2f3c', 17, -68, 14, 26, 2); box(c, GOLD, 14, -71, 20, 6, 2); box(c, '#2f6b56', 6, -48, 64, 34, 14); box(c, 'rgba(255,255,255,.25)', 12, -44, 52, 5, 3); box(c, GOLD, 30, -48, 4, 34, 0); box(c, GOLD, 50, -48, 4, 34, 0); oval(c, GOLD, 44, -50, 8, 7);
  box(c, '#25574a', 64, -70, 38, 58, 3); box(c, '#1d2b33', 60, -75, 46, 8, 3); box(c, '#ffe9a8', 71, -62, 24, 22, 3); oval(c, SK[2], 83, -48, 7, 8); box(c, '#2b4a7a', 75, -61, 16, 7, 3); oval(c, '#fff4c0', 5, -34, 6); box(c, '#c0392b', 0, -14, 104, 6, 2); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(4, -10); c.lineTo(-10, 0); c.lineTo(14, 0); c.fill();
  wheel(c, 20, -7, 9, roll); wheel(c, 46, -10, 12, roll); wheel(c, 76, -10, 12, roll); line(c, '#dfe3ea', 4, 46 + 6 * Math.cos(roll), -10 + 6 * Math.sin(roll), 76 + 6 * Math.cos(roll), -10 + 6 * Math.sin(roll)); line(c, '#6b4630', 2.4, -2, -30, -2, -62); c.fillStyle = f; c.beginPath(); c.moveTo(-2, -62); c.quadraticCurveTo(8, -66 + 3 * Math.sin(t * 6), 18, -60); c.lineTo(18, -48); c.quadraticCurveTo(8, -54 + 3 * Math.sin(t * 6), -2, -50); c.fill(); c.restore();
}
function folk(c: Ctx, x: number, y: number, k: number, i: number, up: number, flag?: readonly number[]): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, CO[i % 5], -16, -46, 32, 100, 9); line(c, SK[i % 4], 6, 14, -40, 26, -40 - 26 * up); if (flag) { line(c, '#6b4630', 2.4, 26, -34 - 26 * up, 26, -76 - 26 * up); box(c, `rgb(${flag.join()})`, 26, -76 - 26 * up, 25, 15, 1); } oval(c, SK[i % 4], 0, -62, 13, 15); c.fillStyle = HA[(i * 3) % 4]; c.beginPath(); c.ellipse(0, -64, 14.5, 15, 0, 0, 7); c.fill(); c.restore(); }
const rails = (c: Ctx, x1: number, x2: number, y: number): void => { for (let x = x1; x < x2; x += 18) box(c, '#6b5238', x, y, 9, 11, 1); line(c, '#c3ccd6', 4, x1, y + 2, x2, y + 2); line(c, '#8a93a2', 2, x1, y + 8, x2, y + 8); };
export function drawTrain(c: Ctx, s: TrainShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') depart(c, s, t, b); else yard(c, s, t, b); c.restore(); }
function yard(c: Ctx, s: TrainShot, t: number, b: number): void {
  const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#8cc7e6'); g.addColorStop(1, '#f3ead0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 160); for (let i = 0; i < 12; i++) { const h = 34 + ((i * 37) % 40); box(c, ['#c9705a', '#d9a35f', '#a9b8c4'][i % 3], -40 + i * 92, 86 - h, 78, h, 2); for (let k = 0; k < 3; k++) box(c, '#fff3cf', -28 + i * 92 + k * 22, 96 - h, 11, 12, 1); }
  c.fillStyle = '#b9a88a'; c.fillRect(-60, 82, 1120, 640); for (let i = 0; i < 90; i++) oval(c, i % 2 ? 'rgba(90,70,50,.25)' : 'rgba(255,255,255,.22)', (i * 197) % 1000, 92 + ((i * 83) % 260), 3, 2);
  Y.forEach((y, i) => { if (s.held === i) box(c, 'rgba(255,214,110,.28)', 205, y - 62, 590, 80, 10); rails(c, i ? 292 : 180, 806, y); c.strokeStyle = '#8a93a2'; c.lineWidth = 5; c.beginPath(); c.moveTo(806, y + 4); c.bezierCurveTo(870, y + 4, 870, Y[1] + 4, 940, Y[1] + 4); c.stroke(); if (i) { box(c, '#c0392b', 286, y - 24, 10, 26, 2); box(c, IVORY, 286, y - 17, 10, 6, 0); box(c, '#5a4030', 296, y - 20, 8, 22, 1); } }); line(c, '#8a93a2', 5, 940, Y[1] + 4, 1060, Y[1] + 4);
  for (let i = s.yard[0].length; i < TRAIN_N; i++) { const x = X0 + i * W + 40; c.strokeStyle = 'rgba(20,28,44,.5)'; c.lineWidth = 2.4; c.setLineDash([6, 6]); c.strokeRect(x - 38, Y[0] - 40, 76, 34); c.setLineDash([]); c.fillStyle = 'rgba(20,28,44,.55)'; c.font = '800 20px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x, Y[0] - 22); }
  loco(c, 210, Y[0], t, 0, s.color, s.done ? 1 : 0.45);
  const q = s.moved ? ease(b, 0, 0.75) : 1; let late: (() => void) | null = null;
  s.yard.forEach((l, i) => l.forEach((v, k) => {
    const x = X0 + k * W, mine = s.moved && s.moved[1] === i && k === l.length - 1 && q < 1; if (!mine) { wagon(c, v, x, Y[i], t, 0, s.held === i && k === l.length - 1 ? 1 : 0); return; }
    const a = s.moved![0], x1 = X0 + s.yard[a].length * W, far = 812, d1 = far - x1, d2 = 90, d3 = far - x, at = q * (d1 + d2 + d3); // hinaus zur Weiche, hinüber, hinein
    late = () => { if (at < d1) wagon(c, v, x1 + at, Y[a], t, at / 8); else if (at < d1 + d2) { const u = (at - d1) / d2; wagon(c, v, far + 40 * Math.sin(u * Math.PI), Y[a] + (Y[i] - Y[a]) * u, t, at / 8); } else wagon(c, v, far - (at - d1 - d2), Y[i], t, -at / 8); };
  })); (late as (() => void) | null)?.();
  // Bahnsteig mit Leuten, die auf die Abfahrt warten
  box(c, '#d8cdb8', -60, 352, 1120, 400, 0); box(c, IVORY, -60, 352, 1120, 9, 0); for (let i = 0; i < 26; i++) box(c, 'rgba(90,70,50,.14)', -50 + i * 44, 366, 2, 300, 0); for (let i = 0; i < 12; i++) { const x = 70 + i * 80; folk(c, x, 470 + (i % 3) * 30 - (s.done ? 9 * Math.abs(Math.sin(t * 6 + i)) : 0), 1.05, i, s.done ? 1 : 0.1 + 0.08 * Math.sin(t * 2 + i), i % 3 === 1 ? s.goal : i % 3 === 2 ? s.color : undefined); }
}
function depart(c: Ctx, s: TrainShot, t: number, b: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#2c3a78'); g.addColorStop(0.6, '#e07a5a'); g.addColorStop(1, '#ffd98a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); glow(c, 'rgba(255,236,170,.9)', 330, 250, 190); oval(c, '#fff0b8', 330, 250, 44);
  for (const [f, y, h, v] of [['#7a4a72', 300, 74, 5], ['#4f3a66', 330, 54, 12]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 420); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, y - h * (0.5 + 0.5 * Math.sin((x - t * v) * 0.011 + h))); c.lineTo(1060, 420); c.fill(); }
  c.fillStyle = '#5d8a4e'; c.fillRect(-60, 332, 1120, 420); c.fillStyle = '#8a7a66'; c.fillRect(-60, 322, 1120, 26); rails(c, -60, 1060, 322); const roll = -t * 6, x = 330 + 700 * (1 - ease(b, 0, 2.6)) - 6 * Math.max(0, b - 2.6);
  for (let i = 0; i < TRAIN_N; i++) wagon(c, i, x + 108 + i * W, 322 - 1.4 * Math.abs(Math.sin(t * 9 + i)), t, roll); loco(c, x, 322, t, roll, s.color, 1);
  if (n > 1) for (let i = 0; i < n * 3; i++) { const q = (t * 0.4 + i * 0.29) % 1, fx = 240 + ((i * 211) % 540), fy = 80 + ((i * 67) % 90); for (let k = 0; k < 12; k++) { const r = 58 * ease(q, 0.2, 0.75), a = k * 0.524; c.globalAlpha = q < 0.2 ? 0 : 1 - ease(q, 0.55, 1); oval(c, [GOLD, '#7fe08a', '#ff8a7a', '#8ac8ff'][i % 4], fx + r * Math.cos(a), fy + r * Math.sin(a) + 14 * q, 3.4); } c.globalAlpha = 1; }
  for (let i = 0; i < 13; i++) folk(c, 50 + i * 76, 470 + (i % 3) * 32 - 9 * Math.abs(Math.sin(t * 5 + i)), 1.1, i, 0.6 + 0.4 * Math.sin(t * 6 + i), i % 2 ? s.goal : s.color);
}
export function trainCard(c: WinCtx): string {
  const { s, esc } = c, x = s.train!, w = { c: c.name(x.c) };
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('train')}<b>${esc(t('trn_t'))}</b><p>${esc(t('trn_in', w))}</p><div class="aims"><button data-a="film" data-v="${TRAIN_FILM}">${c.icon('TrainFront')}<span>${esc(t(x.n ? 'trn_on' : 'trn_go'))}<small>${esc(t('trn_go_s', { a: TRAIN_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'train', from: -1, to: 0 }))}">${esc(t('trn_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
