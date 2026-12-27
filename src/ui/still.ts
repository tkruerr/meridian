// Stille Nacht: verschneites Niemandsland mit Soldaten beider Seiten (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { STILL_STAB } from '../sim/still';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const STILL_FILM = 56; // Platz in FILMS (main.ts)
/** i: welcher Soldat, need: was ihm fehlt, used: verschenkt, give: gerade überreicht */
export interface StillShot { what: 'song' | 'swap' | 'end'; i?: number; need?: number; used?: readonly number[]; give?: number; own: Land; foe: Land; n?: number }
type Flag = (l: Land, x: number, y: number, w: number, h: number) => void;
const GX = 290, GW = 105, GY = 324, SKIN = ['#e9b48c', '#f0c8a4', '#c98f66'], HAIR = ['#5a3a24', '#c8923c', '#2a2422'];
export const stillSpot = (k: number): [number, number, number, number] => [GX + k * GW + 4, GY, GW - 8, 100];
const tone = (l: Land, k: number): string => `rgb(${l.color.map((v) => Math.round(Math.min(255, (v * 0.45 + 62) * k))).join(',')})`;
function gift(c: Ctx, k: number, x: number, y: number, z: number): void {
  c.save(); c.translate(x, y); c.scale(z, z);
  if (k === 0) { box(c, '#c8372e', -26, -15, 52, 32, 3); box(c, '#f2d8a4', -26, -4, 52, 9, 0); c.rotate(-0.1); for (let i = 0; i < 3; i++) box(c, '#5a3018', -24 + i * 16, -28, 15, 16, 2); box(c, '#dfe5ec', -26, -15, 52, 4, 0); }
  else if (k === 1) for (const d of [-1, 1]) { c.save(); c.translate(d * 15, 0); c.rotate(d * 0.14); box(c, '#3f8a5a', -11, -20, 22, 30, 9); box(c, '#3f8a5a', d > 0 ? -18 : 7, -8, 11, 17, 5); box(c, '#f4ead8', -12, 9, 24, 9, 3); line(c, '#f4ead8', 2.4, -8, -5, 8, -5); c.restore(); }
  else if (k === 2) { box(c, '#8a5a2e', -31, -6, 62, 13, 3); box(c, '#cfd6de', -33, -14, 66, 10, 4); box(c, '#aab4c0', -33, 6, 66, 9, 4); for (let i = 0; i < 9; i++) box(c, '#2b2018', -28 + i * 6.4, -3, 4, 7, 1); }
  else for (const d of [-1, 1]) { c.save(); c.translate(d * 14, 0); box(c, '#d8703c', -9, -23, 18, 30, 4); box(c, '#d8703c', d < 0 ? -20 : -9, 0, 29, 16, 8); box(c, '#f4ead8', -10, -24, 20, 8, 3); line(c, '#f4ead8', 3, -8, -9, 8, -9); line(c, '#f4ead8', 3, -8, -3, 8, -3); c.restore(); }
  c.restore();
}
const notes = (c: Ctx, x: number, y: number, t: number, n: number): void => { for (let i = 0; i < n; i++) { const q = (t * 0.22 + i / n) % 1, u = x + 150 * q + 12 * Math.sin(t * 2 + i), v = y - 90 * q - 14 * Math.sin(i * 2.1), a = Math.sin(q * Math.PI); c.globalAlpha = a; oval(c, '#ffe9a8', u, v, 6, 4.6, -0.3); line(c, '#ffe9a8', 2.6, u + 5, v - 1, u + 5, v - 20); line(c, '#ffe9a8', 3, u + 5, v - 20, u + 14, v - 15); } c.globalAlpha = 1; };
function sky(c: Ctx, t: number): void { const g = c.createLinearGradient(0, -20, 0, 360); g.addColorStop(0, '#0d1738'); g.addColorStop(1, '#3a4f82'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let i = 0; i < 44; i++) oval(c, `rgba(255,255,255,${0.45 + 0.4 * Math.sin(t * 1.6 + i)})`, (i * 173) % 1000, (i * 67) % 230, 1.6); oval(c, '#f6f1da', 800, 92, 26); glow(c, 'rgba(246,241,218,.3)', 800, 92, 90); c.fillStyle = '#8fa4c8'; c.beginPath(); c.moveTo(-60, 310); for (let x = -60; x <= 1060; x += 70) c.lineTo(x, 286 + 16 * Math.sin(x * 0.013)); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); c.fillStyle = '#dfe8f4'; c.beginPath(); c.moveTo(-60, 345); for (let x = -60; x <= 1060; x += 60) c.lineTo(x, 336 + 9 * Math.sin(x * 0.01 + 2)); c.lineTo(1060, 780); c.lineTo(-60, 780); c.fill(); }
function snow(c: Ctx, t: number): void { for (let i = 0; i < 60; i++) oval(c, 'rgba(255,255,255,.8)', ((i * 83 + t * 14) % 1080) - 40, ((i * 59 + t * (24 + (i % 5) * 6)) % 640) - 20, 1.6 + (i % 3) * 0.8); }
/** Tannenbäumchen mit Kerzen */
function tree(c: Ctx, x: number, y: number, k: number, t: number): void { c.save(); c.translate(x, y); c.scale(k, k); glow(c, 'rgba(255,214,120,.4)', 0, -52, 92); box(c, '#5a3a22', -5, -14, 10, 15, 1); for (let i = 0; i < 3; i++) { const w = 38 - i * 9, h = -10 - i * 26; c.fillStyle = ['#2c6a48', '#33774f', '#3a8558'][i]; c.beginPath(); c.moveTo(-w, h); c.lineTo(0, h - 42); c.lineTo(w, h); c.closePath(); c.fill(); line(c, 'rgba(255,255,255,.75)', 3, -w + 5, h - 2, -w + 18, h - 12); } for (const [u, v] of [[-24, -16], [2, -18], [25, -17], [-14, -44], [13, -43], [0, -68]]) { box(c, '#f8f2e2', u - 2, v - 9, 4, 9, 1); oval(c, '#ffd35a', u, v - 13 + Math.sin(t * 9 + u), 2.7, 4.4); } c.restore(); }
/** Soldat bis zur Hüfte; gives: Arm ausgestreckt, dir: Blickrichtung, cue: was man ihm ansieht */
function man(c: Ctx, l: Land, i: number, x: number, y: number, k: number, dir: number, t: number, o: { cue?: number; glad?: boolean; arm?: boolean; full?: boolean } = {}): void {
  const shake = o.cue === 1 ? 1.2 * Math.sin(t * 34) : 0, coat = tone(l, 1), dark = tone(l, 0.72); c.save(); c.translate(x + shake, y + Math.sin(t * 1.7 + i) * 1.2); c.scale(k * dir, k);
  if (o.full) { for (const d of [-1, 1]) { box(c, '#3a4152', d * 16 - 10, 96, 20, 34, 3); box(c, '#2b2420', d * 16 - 11, 122, 27, 15, 5); } c.fillStyle = coat; c.beginPath(); c.moveTo(-46, 60); c.lineTo(46, 60); c.lineTo(41, 106); c.lineTo(-41, 106); c.fill(); box(c, '#5a3a22', -46, 58, 92, 9, 2); box(c, '#d8b65a', -6, 57, 12, 11, 2); }
  c.fillStyle = coat; c.beginPath(); c.moveTo(-46, 62); c.quadraticCurveTo(-46, 4, -18, -2); c.lineTo(18, -2); c.quadraticCurveTo(46, 4, 46, 62); c.closePath(); c.fill(); line(c, dark, 3, 0, 4, 0, 60); for (let q = 0; q < 3; q++) oval(c, '#d8b65a', 7, 16 + q * 15, 2.6); box(c, '#b8473c', -19, -9, 38, 13, 6); box(c, '#b8473c', -17, 0, 11, 26, 4);
  oval(c, HAIR[i % 3], 0, -30, 23, 24); oval(c, SKIN[i % 3], 1, -27, 20.5, 22); const blink = (t + i * 1.3) % 3.7 < 0.13 ? 0.15 : 1; oval(c, '#22242c', 3, -29, 2.5, 3.2 * blink); oval(c, '#22242c', 14, -29, 2.5, 3.2 * blink); oval(c, 'rgba(214,90,80,.45)', 0, -20, 4.4, 3); oval(c, '#d8906c', 10, -23, 3.4, 2.6);
  c.strokeStyle = '#7a3a30'; c.lineWidth = 2.6; c.beginPath(); if (o.glad) { c.arc(8, -17, 7, 0.15, Math.PI - 0.15); } else if (o.cue === 0) { c.moveTo(4, -12); c.quadraticCurveTo(9, -16, 14, -12); } else { c.moveTo(4, -14); c.quadraticCurveTo(9, -11, 14, -14); } c.stroke();
  c.fillStyle = dark; c.beginPath(); c.moveTo(-28, -36); c.quadraticCurveTo(-24, -64, 1, -64); c.quadraticCurveTo(26, -64, 28, -36); c.closePath(); c.fill(); box(c, dark, -31, -39, 62, 7, 3); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-2, -61, 19, 5, 0, 0, 7); c.fill();
  if (o.arm) { line(c, coat, 17, 30, 20, 60, 14); oval(c, SKIN[i % 3], 68, 13, 8); }
  else if (o.cue === 0) { line(c, coat, 16, 36, 22, 16, 44); oval(c, SKIN[i % 3], 10, 45, 8); const q = (t * 0.9) % 1; c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q)})`; c.lineWidth = 2.6; for (const r of [10, 17]) { c.beginPath(); c.arc(4, 44, r + 8 * q, 2.5, 3.9); c.stroke(); } }
  else if (o.cue === 1) { line(c, coat, 16, 36, 26, 30, 4); line(c, coat, 16, -34, 28, 10, 8); oval(c, '#e0604c', 25, -5, 8.5); oval(c, '#e0604c', 14, -3, 8.5); const q = (t * 0.8) % 1; oval(c, `rgba(255,255,255,${0.6 * (1 - q)})`, 34 + 20 * q, -16 - 10 * q, 5 + 10 * q, 4 + 7 * q); }
  else if (o.cue === 2) { line(c, coat, 16, 36, 24, 40 + 3 * Math.sin(t * 5), 0); oval(c, SKIN[i % 3], 41 + 3 * Math.sin(t * 5), -8, 8); }
  else if (o.cue === undefined) line(c, dark, 4, 32, 26, 28, 60);
  c.restore(); if (o.cue === 2) notes(c, x + 30 * k * dir, y - 38 * k, t, 3);
}
/** Kaputter Stiefel mit frierendem Zeh, in einer Denkblase */
function cue(c: Ctx, need: number, x: number, y: number, t: number): void {
  oval(c, 'rgba(255,255,255,.95)', x, y, 50, 36); oval(c, 'rgba(255,255,255,.95)', x - 46, y + 38, 8); oval(c, 'rgba(255,255,255,.95)', x - 58, y + 52, 4.6); c.save(); c.translate(x, y);
  if (need === 0) { oval(c, '#cfd9e4', 0, 5, 30, 12); oval(c, '#eef3f8', 0, 4, 22, 7.5); line(c, '#8a94a2', 3, -38, -14, -38, 14); line(c, '#8a94a2', 3, 38, -14, 38, 14); for (let i = 0; i < 2; i++) oval(c, '#b98a4a', -4 + i * 9, 4 + i, 2); }
  else if (need === 1) { for (let i = 0; i < 3; i++) { c.save(); c.rotate((i * Math.PI) / 3 + t * 0.2); line(c, '#5aa8d8', 4, -24, 0, 24, 0); for (const d of [-1, 1]) { line(c, '#5aa8d8', 3, d * 15, 0, d * 21, -6); line(c, '#5aa8d8', 3, d * 15, 0, d * 21, 6); } c.restore(); } }
  else if (need === 2) { for (const [u, v] of [[-17, 9], [11, 5]]) { oval(c, '#3a4a78', u, v, 8, 6, -0.3); line(c, '#3a4a78', 3.4, u + 7, v, u + 7, v - 27); } line(c, '#3a4a78', 6, -10, -18, 18, -22); }
  else { box(c, '#5a4030', -16, -24, 24, 34, 4); box(c, '#5a4030', -16, 0, 44, 18, 8); box(c, '#2e2018', -18, 15, 48, 6, 2); oval(c, '#2e2018', 22, 7, 9, 7); for (let i = 0; i < 2; i++) oval(c, '#f0b094', 21 + i * 6, 7 + i * 2 + Math.sin(t * 9) * 0.8, 4.2); }
  c.restore();
}
export function drawStill(c: Ctx, s: StillShot, t: number, b: number, flag: Flag): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; sky(c, t);
  if (s.what === 'song') {
    for (const [l, x, d] of [[s.own, 292, 1], [s.foe, 708, -1]] as const) { line(c, '#5a4030', 5, x - 62 * d, 344, x - 62 * d, 212); flag(l, d > 0 ? x - 60 : x + 4, 214, 56, 37); for (let i = 0; i < 3; i++) man(c, l, i, x + (i - 0.6) * 58 * d, 340 + (i % 2) * 8, 0.72, d, t, { cue: d < 0 && i === 2 ? 2 : undefined, glad: true }); for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#b99a70' : '#a88a60', x - 130 + i * 32, 386 + (i % 2) * 7, 22, 12); for (let i = 0; i < 9; i++) oval(c, 'rgba(255,255,255,.8)', x - 130 + i * 32, 377 + (i % 2) * 7, 17, 5); }
    tree(c, 500, 372, 1.05, t);
  } else if (s.what === 'swap') {
    tree(c, 246, 330, 0.8, t); for (let i = 0; i < 2; i++) man(c, i ? s.foe : s.own, i + 1, 760 + i * 74, 286, 0.5, i ? -1 : 1, t, { glad: true, full: true });
    const got = s.give !== undefined, q = got ? ease(b, 0.1, 0.9) : 0, ok = s.give === s.need; man(c, s.own, 1, 368, 252, 1.3, 1, t, { glad: true, arm: got && q < 1, full: true }); man(c, s.foe, s.i ?? 0, 580, 252, 1.3, -1, t, got && q >= 1 ? { glad: true, arm: true, full: true } : { cue: s.need, full: true });
    if (!got || q < 1) cue(c, s.need ?? 0, 664, 134, t); box(c, '#6b4a2c', 272, 412, 456, 200, 6); box(c, '#8a6238', 262, 404, 476, 20, 5); for (let i = 0; i < 4; i++) line(c, 'rgba(30,16,8,.3)', 3, 286 + i * 142, 430, 286 + i * 142, 600);
    for (let k = 0; k < 4; k++) { const [x, y, w] = stillSpot(k), here = k === s.give; if (s.used?.includes(k) && !here) continue; if (here) { gift(c, k, x + w / 2 + (482 - x - w / 2) * q, y + 58 + (248 - y - 58) * q - 40 * Math.sin(q * Math.PI), 1.15); continue; } gift(c, k, x + w / 2, y + 58, 1.15); }
    if (got && q >= 1 && ok) for (let i = 0; i < 6; i++) { const z = (t * 0.5 + i / 6) % 1; c.globalAlpha = 1 - z; c.fillStyle = '#ff7a86'; const u = 540 + i * 18, v = 150 - 60 * z; c.beginPath(); c.moveTo(u, v + 6); c.bezierCurveTo(u - 13, v - 4, u - 6, v - 13, u, v - 5); c.bezierCurveTo(u + 6, v - 13, u + 13, v - 4, u, v + 6); c.fill(); } c.globalAlpha = 1;
  } else {
    tree(c, 500, 290, 1.35, t); const men = (y: number, k: number, from: number) => { for (let i = 0; i < 5; i++) man(c, (i + from) % 2 ? s.foe : s.own, i + from, 316 + i * 92, y, k, i < 2 ? 1 : i > 2 ? -1 : 1, t, { glad: true, full: true }); }; men(296, 0.78, s.n === 1 ? 1 : 0); c.save(); c.translate(0, -14); glow(c, 'rgba(255,170,80,.45)', 500, 432, 150); for (const d of [-1, 1]) line(c, '#5a3a22', 9, 500 - 26 * d, 446, 500 + 24 * d, 434); for (let i = 0; i < 5; i++) { const h = 26 + 9 * Math.sin(t * 9 + i * 2); c.fillStyle = i % 2 ? '#ffce55' : '#f58a34'; c.beginPath(); c.moveTo(478 + i * 9, 438); c.quadraticCurveTo(474 + i * 9, 424, 482 + i * 9, 438 - h); c.quadraticCurveTo(494 + i * 9, 424, 490 + i * 9, 438); c.fill(); } c.restore(); notes(c, 420, 210, t, 4);
  }
  snow(c, t); c.restore();
}
export function stillCard(c: WinCtx): string {
  const { s, esc } = c, x = s.still!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('truce', 'play:still', x.foe)}<b>${esc(t('sx_t'))}</b><p>${esc(t('sx_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${STILL_FILM}">${c.icon('Heart')}<span>${esc(t(x.picks.length ? 'sx_on' : 'sx_go'))}<small>${esc(t('sx_go_s', { a: STILL_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'still', pick: -1 }))}">${esc(t('sx_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
