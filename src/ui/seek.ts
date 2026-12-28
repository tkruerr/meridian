// Wo ist Oma?: Bahnsteig mit vier oder acht Leuten, Kind mit Sprechblase, fünf Merkmale zum Antippen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 390 liegt am Rechner der Text).

import { SEEK_STAB, SEEK_TRAITS, seekHas, type SeekCrowd } from '../sim/seek';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SEEK_FILM = 72; // Platz in FILMS (main.ts)
/** left: wer noch in Frage kommt, prev: wer es vor der letzten Antwort war, ask: gerade beantwortete Frage, pick: gezeigte Person */
export interface SeekShot { /** 1: Tierheim */ kit?: number; what: 'hall' | 'crowd' | 'end'; crowd?: SeekCrowd; round?: number; left?: readonly number[]; prev?: readonly number[]; asked?: readonly number[]; ask?: number; menu?: boolean; pick?: number }
const SKIN = ['#f0c9a4', '#c98d62', '#e8b98c', '#8a5a3c', '#f3d3b4', '#a86f48', '#dba67a', '#f0c9a4'], COAT = ['#4f7fa8', '#8d5aa8', '#5a9a6a', '#c9704a', '#c9a23f', '#5a6a9a', '#a84f62', '#4a8f8f'], KID = [1, 3, 0];
const HAIR = [['#e8e8e4'], ['#d9d9d6', '#eceae4'], ['#3a2a22', '#6a4428', '#c99a4a', '#1c1a1c']];
const spotOf = (n: number, i: number): [number, number, number] => (n > 4 ? [293 + (i % 4) * 138, i < 4 ? 118 : 230, 1] : [293 + i * 138, 214, 1.24]);
export const seekSpot = (n: number, i: number): [number, number, number, number] => { const [x, y, k] = spotOf(n, i); return [x - 68, y - 52 * k, 136, 114 * k]; };
const tx = (i: number): number => 402 + i * 82;
export const seekTrait = (i: number): [number, number, number, number] => [tx(i) - 40, 292, 80, 84];
/** Merkmal als großes Zeichen, Mitte bei 0 */
function sign(c: Ctx, i: number): void {
  if (i === 0) { oval(c, '#7a4a2a', 0, 10, 28, 7); c.fillStyle = '#7a4a2a'; c.beginPath(); c.roundRect(-16, -18, 32, 28, [12, 12, 0, 0]); c.fill(); box(c, '#e2b04a', -16, 1, 32, 7, 0); }
  else if (i === 1) { c.strokeStyle = '#23272f'; c.lineWidth = 5; for (const d of [-14, 14]) { oval(c, '#d8f0fa', d, 0, 11); c.beginPath(); c.arc(d, 0, 11, 0, 7); c.stroke(); } line(c, '#23272f', 5, -3, -2, 3, -2); }
  else if (i === 2) { box(c, '#d8402f', -24, -14, 48, 15, 7); box(c, '#d8402f', 4, -8, 15, 32, 3); for (const y of [2, 12]) box(c, '#fff', 4, y, 15, 5, 0); for (const x of [-14, -2]) box(c, '#fff', x, -14, 6, 15, 0); }
  else if (i === 3) { box(c, '#5a3a20', -9, -22, 18, 12, 4); box(c, '#9a6234', -25, -14, 50, 34, 5); for (const x of [-16, 9]) box(c, '#6f4220', x, -14, 7, 34, 0); oval(c, '#e2b04a', 0, 0, 4); }
  else { for (const [x, y] of [[-12, -8], [12, -8], [0, -17]]) { line(c, '#3f8a4c', 4, 0, 22, x, y); for (let k = 0; k < 5; k++) oval(c, ['#f26a8a', '#ffd21f', '#b07ae0'][(x + 12) / 12], x + 6 * Math.cos(k * 1.257), y + 6 * Math.sin(k * 1.257), 5); oval(c, '#fff6c0', x, y, 4); } }
}
/** Person als Brustbild: kind 0 Opa, 1 Oma, 2 Papa; m sind die Merkmale */
function person(c: Ctx, x: number, y: number, k: number, i: number, kind: number, m: number, t: number, mood: 'calm' | 'glad' | 'no'): void {
  const S = SKIN[(i * 3 + kind) % 8], H = HAIR[kind][i % HAIR[kind].length], C = COAT[(i * 5 + kind * 3) % 8], bob = 1.6 * Math.sin(t * 1.7 + i * 1.3); c.save(); c.translate(x, y + bob); c.scale(k, k);
  if (kind === 1) { oval(c, H, 0, -28, 12, 10); oval(c, H, 0, -6, 27, 27); } else if (kind === 2) oval(c, H, 0, -9, 24, 23);
  c.fillStyle = C; c.beginPath(); c.moveTo(-36, 62); c.quadraticCurveTo(-36, 25, -12, 23); c.lineTo(12, 23); c.quadraticCurveTo(36, 25, 36, 62); c.fill(); line(c, 'rgba(0,0,0,.18)', 2.5, 0, 28, 0, 62); box(c, S, -7, 12, 14, 14, 4); oval(c, S, 0, 0, 21, 23); for (const d of [-1, 1]) oval(c, S, d * 21, 2, 4, 6);
  if (kind === 0) for (const d of [-1, 1]) oval(c, H, d * 20, -5, 6, 11); else { c.fillStyle = H; c.beginPath(); c.moveTo(-22, -3); c.quadraticCurveTo(-20, -27, 0, -26); c.quadraticCurveTo(20, -27, 22, -3); c.quadraticCurveTo(10, -15, 0, -14); c.quadraticCurveTo(-10, -15, -22, -3); c.fill(); }
  for (const d of [-1, 1]) { if (mood === 'glad') { c.strokeStyle = '#23272f'; c.lineWidth = 2.6; c.beginPath(); c.arc(d * 8, 0, 4, 3.4, 6); c.stroke(); } else oval(c, '#23272f', d * 8, -1, 2.7, 3.4); line(c, kind < 2 ? '#bdbdb8' : H, 2.6, d * 4, -9, d * 12, mood === 'no' ? -13 : -10); }
  oval(c, 'rgba(200,90,70,.35)', 0, 5, 4, 3); if (kind === 0) { oval(c, H, -6, 10, 7, 4, 0.2); oval(c, H, 6, 10, 7, 4, -0.2); } c.strokeStyle = '#8a3a30'; c.lineWidth = 2.4; c.beginPath(); if (mood === 'no') c.ellipse(0, 16, 3, 3, 0, 0, 7); else c.arc(0, mood === 'glad' ? 9 : 10, mood === 'glad' ? 8 : 6, 0.5, 2.64); c.stroke();
  if (seekHas(m, 1)) { c.strokeStyle = '#23272f'; c.lineWidth = 3; for (const d of [-9, 9]) { oval(c, 'rgba(216,240,250,.55)', d, 0, 7.5); c.beginPath(); c.arc(d, 0, 7.5, 0, 7); c.stroke(); } line(c, '#23272f', 3, -2, -1, 2, -1); }
  if (seekHas(m, 2)) { box(c, '#d8402f', -20, 19, 40, 12, 6); box(c, '#d8402f', 5, 24, 12, 28, 3); for (const v of [32, 41]) box(c, '#fff', 5, v, 12, 4, 0); for (const u of [-13, -2]) box(c, '#fff', u, 19, 5, 12, 0); }
  if (seekHas(m, 0)) { oval(c, '#7a4a2a', 0, -17, 31, 6); c.fillStyle = '#7a4a2a'; c.beginPath(); c.roundRect(-18, -40, 36, 24, [12, 12, 0, 0]); c.fill(); box(c, '#e2b04a', -18, -24, 36, 6, 0); }
  if (seekHas(m, 3)) { c.save(); c.translate(43, 45); c.scale(0.72, 0.72); sign(c, 3); c.restore(); oval(c, S, 43, 29, 6); }
  if (seekHas(m, 4)) { c.save(); c.translate(-43, 32); c.scale(0.86, 0.86); sign(c, 4); c.restore(); oval(c, S, -43, 47, 6); }
  c.restore();
}
function hall(c: Ctx, t: number, train: number): void {
  const g = c.createLinearGradient(0, -20, 0, 300); g.addColorStop(0, '#f6dba4'); g.addColorStop(1, '#fbeed2'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(120,90,60,.35)'; c.lineWidth = 7; c.beginPath(); c.arc(500, 330, 200 + i * 46, 3.3, 6.12); c.stroke(); }
  for (const x of [120, 880]) { box(c, '#7a8a78', x - 11, 30, 22, 270, 2); box(c, '#5f6f5e', x - 20, 284, 40, 18, 2); }
  c.save(); c.translate(train, 0); for (let k = 0; k < 4; k++) { const x = -60 + k * 300; box(c, '#3f7a8c', x, 96, 290, 184, 16); box(c, '#f2e6c8', x, 150, 290, 13, 0); for (let i = 0; i < 3; i++) { box(c, '#28505e', x + 22 + i * 90, 170, 64, 56, 7); box(c, '#ffe6a0', x + 26 + i * 90, 174, 56, 48, 5); } for (const d of [56, 234]) oval(c, '#23272f', x + d, 284, 19); } c.restore();
  c.fillStyle = '#b9ab98'; c.fillRect(-60, 290, 1120, 470); box(c, '#f2d24a', -60, 296, 1120, 9, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(90,70,50,.2)', 3, i * 130 - 60, 305, i * 160 - 180, 760); void t;
}
/** 1: Tierheim. Fünf andere Merkmale: Schleife, Augenfleck, Halstuch, Napf, Ball */
function petsign(c: Ctx, i: number): void {
  if (i === 0) { for (const d of [-1, 1]) { c.fillStyle = '#ff6a9a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 12, -20, d * 27, -15); c.quadraticCurveTo(d * 31, 0, d * 27, 15); c.quadraticCurveTo(d * 12, 20, 0, 0); c.fill(); line(c, '#c83a6a', 2.4, d * 8, 0, d * 20, 0); } oval(c, '#c83a6a', 0, 0, 7, 8); }
  else if (i === 1) { oval(c, '#fff', 0, 0, 25, 23); oval(c, '#6a4632', 0, 0, 20, 18.5); oval(c, '#fff', 0, 0, 9.5, 10); oval(c, '#23272f', 1, 0.6, 5.6, 6.4); oval(c, '#fff', -1, -2.4, 2); }
  else if (i === 2) { c.fillStyle = '#e2483a'; c.beginPath(); c.moveTo(-27, -13); c.quadraticCurveTo(0, -5, 27, -13); c.quadraticCurveTo(20, 4, 1, 24); c.quadraticCurveTo(-20, 4, -27, -13); c.fill(); for (const [x, y] of [[-13, -4], [0, 0], [13, -4], [-5, 9], [7, 9], [1, 17]]) oval(c, '#fff', x, y, 2.6); }
  else if (i === 3) { oval(c, '#7a4a2a', 0, -7, 24, 8); for (const [x, y] of [[-12, -10], [-3, -13], [7, -12], [14, -8], [1, -7]]) oval(c, '#b87a42', x, y, 5.6, 4); c.fillStyle = '#4fa0d8'; c.beginPath(); c.moveTo(-26, -7); c.quadraticCurveTo(0, 5, 26, -7); c.lineTo(30, 18); c.lineTo(-30, 18); c.fill(); line(c, '#fff', 5, -8, 8, 8, 8); for (const x of [-9, 9]) for (const y of [5.4, 10.6]) oval(c, '#fff', x, y, 3.2); }
  else { oval(c, '#ffc62e', 0, 0, 21); c.save(); c.beginPath(); c.arc(0, 0, 21, 0, 7); c.clip(); for (const [f, a] of [['#e2483a', 0.2], ['#4fa0d8', 2.3], ['#fff6e0', 4.4]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26 * Math.cos(a - 0.3), 26 * Math.sin(a - 0.3), 40 * Math.cos(a), 40 * Math.sin(a)); c.lineTo(40 * Math.cos(a + 0.9), 40 * Math.sin(a + 0.9)); c.fill(); } c.restore(); oval(c, 'rgba(255,255,255,.6)', -8, -9, 5, 3.4, -0.6); }
}
/** Tier als Brustbild: kind 0 Kater, 1 Hund, 2 Kaninchen; m sind die Merkmale */
function petbust(c: Ctx, x: number, y: number, k: number, i: number, kind: number, m: number, t: number, mood: 'calm' | 'glad' | 'no'): void {
  const F = [['#f0a04a', '#a8a0a0', '#e8d0a8', '#7a6a78'], ['#d8a060', '#b87a4a', '#e8d8c0', '#9a8478'], ['#e8d8d0', '#c0a088', '#b8b0c0', '#d8b890']][kind][(i * 3 + kind) % 4], L = '#fff4e4', D = 'rgba(60,30,20,.24)', bob = 1.8 * Math.sin(t * 1.9 + i * 1.3), wag = Math.sin(t * (mood === 'glad' ? 9 : 3) + i); c.save(); c.translate(x, y + bob); c.scale(k, k);
  if (kind !== 2) { c.strokeStyle = F; c.lineWidth = 9; c.beginPath(); c.moveTo(24, 58); c.quadraticCurveTo(46 + 5 * wag, 50, 44 + 8 * wag, 22); c.stroke(); } oval(c, F, 0, 48, 28, 24); oval(c, L, 0, 50, 15, 18); c.save(); c.beginPath(); c.rect(-40, 58, 80, 20); c.restore(); for (const d of [-1, 1]) oval(c, F, d * 14, 64, 9, 6);
  if (kind === 0) for (const d of [-1, 1]) { c.fillStyle = F; c.beginPath(); c.moveTo(d * 6, -20); c.lineTo(d * 23, -40); c.lineTo(d * 26, -8); c.fill(); c.fillStyle = '#ffb0b8'; c.beginPath(); c.moveTo(d * 12, -21); c.lineTo(d * 21, -32); c.lineTo(d * 22, -14); c.fill(); }
  if (kind === 2) for (const d of [-1, 1]) { c.save(); c.translate(d * 10, -20); c.rotate(d * (0.14 + 0.05 * wag)); oval(c, F, 0, -20, 8.5, 25); oval(c, '#ffb0b8', 0, -20, 4.4, 18); c.restore(); }
  oval(c, F, 0, 0, 27, 24); if (kind === 0) for (const d of [-7, 0, 7]) line(c, D, 3.4, d, -22, d * 0.7, -14); oval(c, L, 0, 10, kind === 1 ? 15 : 13, 10); if (kind === 1) for (const d of [-1, 1]) { c.save(); c.translate(d * 23, -14); c.rotate(-d * (0.24 + 0.07 * wag)); oval(c, 'rgba(90,50,30,.9)', 0, 15, 9, 20); c.restore(); }
  if (seekHas(m, 1)) oval(c, '#5a3a2c', 10, -4, 10.5, 11.5);
  for (const d of [-1, 1]) { if (mood === 'glad') { c.strokeStyle = seekHas(m, 1) && d > 0 ? '#fff' : '#23272f'; c.lineWidth = 3; c.beginPath(); c.arc(d * 10, -2, 5, 3.4, 6); c.stroke(); } else { oval(c, '#fff', d * 10, -4, 6, 6.6); oval(c, '#23272f', d * 10 + 0.8 * Math.sin(t + i), -3.4, 3.7, 4.6); oval(c, '#fff', d * 10 - 1.2, -5.6, 1.4); } }
  c.fillStyle = kind === 1 ? '#23272f' : '#e8708a'; c.beginPath(); c.moveTo(-4.6, 4); c.lineTo(4.6, 4); c.lineTo(0, 9); c.fill(); c.strokeStyle = '#6a3a30'; c.lineWidth = 2; c.beginPath(); if (mood === 'no') c.arc(0, 18, 4, 3.5, 5.9); else { c.arc(-4, 9.6, 4, 0.2, 2.6); c.moveTo(8, 10.4); c.arc(4, 9.6, 4, 0.5, 2.9); } c.stroke(); if (mood === 'glad' && kind === 1) oval(c, '#ff7a8a', 0, 17, 4, 5.4); if (kind === 2) box(c, '#fff', -3.4, 12, 6.8, 6, 1.4); if (kind !== 1) for (const d of [-1, 1]) for (const v of [-2, 3]) line(c, 'rgba(60,40,30,.5)', 1.4, d * 12, 9 + v * 0.4, d * 30, 7 + v * 2);
  if (seekHas(m, 2)) { c.save(); c.translate(0, 30); c.scale(0.92, 0.86); petsign(c, 2); c.restore(); } if (seekHas(m, 0)) { c.save(); c.translate(kind === 2 ? 0 : -1, -25); c.scale(0.72, 0.72); petsign(c, 0); c.restore(); }
  if (seekHas(m, 3)) { c.save(); c.translate(45, 55); c.scale(0.66, 0.66); petsign(c, 3); c.restore(); } if (seekHas(m, 4)) { c.save(); c.translate(-44, 53); c.scale(0.74, 0.74); petsign(c, 4); c.restore(); } c.restore();
}
/** Hof des Tierheims mit Hütten, Kratzbaum und Wimpeln */
function shelter(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 300); g.addColorStop(0, '#c88a6a'); g.addColorStop(1, '#f0c898'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 26; i++) box(c, i % 2 ? 'rgba(120,60,40,.12)' : 'rgba(255,240,220,.1)', -60 + i * 44, -60, 42, 360, 0);
  for (let i = 0; i < 17; i++) { const x = -40 + i * 66, y = 26 + 16 * Math.sin(i * 0.8) + 2 * Math.sin(t * 2 + i); c.fillStyle = ['#e2483a', '#ffd34a', '#5ab0d8', '#ff8ab0'][i % 4]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y + 2); c.lineTo(x + 20, y + 34); c.fill(); }
  for (const [x, f] of [[34, '#d8583c'], [846, '#4f8ac0']] as const) { box(c, '#c08a54', x, 176, 126, 112, 4); for (let i = 1; i < 4; i++) line(c, 'rgba(80,40,20,.3)', 2, x, 176 + i * 28, x + 126, 176 + i * 28); c.fillStyle = f; c.beginPath(); c.moveTo(x - 20, 182); c.lineTo(x + 63, 112); c.lineTo(x + 146, 182); c.fill(); c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(x + 34, 208, 58, 80, [29, 29, 0, 0]); c.fill(); for (const d of [50, 76]) { oval(c, '#ffe9a0', x + d, 240, 5, Math.sin(t * 1.1 + x) > 0.94 ? 0.8 : 6); oval(c, '#23272f', x + d, 240, 2.2, Math.sin(t * 1.1 + x) > 0.94 ? 0.5 : 4); } }
  c.fillStyle = '#c0b080'; c.fillRect(-60, 288, 1120, 472); box(c, '#a89060', -60, 286, 1120, 8, 0); for (let i = 0; i < 26; i++) { const x = (i * 173) % 1100 - 40, y = 310 + ((i * 61) % 260); for (const [a, b, r] of [[0, 4, 5], [-6, -4, 2.6], [0, -7, 2.6], [6, -4, 2.6]]) oval(c, 'rgba(90,60,40,.16)', x + a, y + b, r); }
}
const heart = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = '#f0506a'; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.8, y - r * 1.4, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.9, y - r * 0.3, x, y + r); c.fill(); };
const mark = (c: Ctx, yes: boolean, x: number, y: number, k: number): void => { if (yes) line(c, '#2f9a4a', 9 * k, x - 13 * k, y, x - 3 * k, y + 11 * k, x + 15 * k, y - 13 * k); else { line(c, '#d8402f', 9 * k, x - 11 * k, y - 11 * k, x + 11 * k, y + 11 * k); line(c, '#d8402f', 9 * k, x + 11 * k, y - 11 * k, x - 11 * k, y + 11 * k); } };
function crowd(c: Ctx, s: SeekShot, t: number, b: number): void {
  const q = s.crowd!, n = q.people.length, kind = s.round ?? 0, shown = s.pick !== undefined, good = s.pick === q.who, who = s.kit ? petbust : person, token = s.kit ? petsign : sign; if (s.kit) shelter(c, t); else hall(c, t, 0); if (!s.kit) { c.fillStyle = 'rgba(255,246,226,.6)'; c.fillRect(-60, -60, 1120, 350); }
  if (n > 4) { for (const x of [218, 500, 782]) box(c, '#8a6a48', x - 5, 180, 10, 112, 0); box(c, '#a8835a', 206, 176, 588, 12, 4); }
  const swap = ease(b, 0.9, 1.5), order = [...q.people.keys()];
  for (const i of order) {
    const [x, y, k] = spotOf(n, i), inn = s.left?.includes(i) ?? true, was = s.prev ? s.prev.includes(i) : inn, on = was ? (inn ? 1 : 1 - swap) : 0, star = shown && i === q.who;
    c.save(); c.globalAlpha = shown ? (i === s.pick || star ? 1 : 0.2) : 0.2 + 0.8 * on; if (star && b > 0.8) glow(c, 'rgba(255,214,90,.75)', x, y + 6, 84 * k); who(c, x, y + (1 - on) * 8 - (star && good ? 8 * Math.abs(Math.sin(t * 5)) : 0), k, i, kind, q.people[i], t, star ? 'glad' : shown && i === s.pick ? 'no' : 'calm'); c.restore();
    if (!shown && on < 1) { c.save(); c.globalAlpha = 0.85 * (1 - on); mark(c, false, x + 40 * k, y - 30 * k, 0.75); c.restore(); }
    if (shown && b > 0.8 && star) heart(c, x + 44 * k, y - 34 * k - 5 * Math.sin(t * 4), 13); if (shown && i === s.pick && !good) mark(c, false, x + 42 * k, y - 30 * k, 1);
  }
  const talk = s.ask !== undefined, mood = shown ? (good ? 'glad' : 'oh') : talk ? 'calm' : 'ask', cx = s.menu ? 296 : 400; child(c, cx, 348, 0.95, KID[kind], t, mood);
  if (s.menu) for (let i = 0; i < SEEK_TRAITS; i++) { const used = s.asked?.includes(i), x = tx(i); c.save(); c.globalAlpha = used ? 0.35 : 1; box(c, 'rgba(60,40,20,.35)', x - 36, 300, 72, 74, 14); box(c, used ? '#d8d0c0' : '#fffaf0', x - 36, 296 - (used ? 0 : 2 * Math.sin(t * 3 + i)), 72, 74, 14); c.translate(x, 333); token(c, i); c.restore(); }
  if (talk) { const z = ease(b, 0.1, 0.5), yes = seekHas(q.people[q.who], s.ask!); c.save(); c.translate(470, 330); c.scale(z, z); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-24, 14); c.lineTo(8, -8); c.lineTo(8, 16); c.fill(); box(c, '#fffaf0', 0, -40, 170, 78, 22); c.translate(54, 0); token(c, s.ask!); mark(c, yes, 66, 0, 1.15); c.restore(); }
}
export function drawSeek(c: Ctx, s: SeekShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  const who = s.kit ? petbust : person, place = (): void => { if (s.kit) shelter(c, t); else hall(c, t, 0); }; if (s.what === 'crowd') crowd(c, s, t, b);
  else if (s.what === 'hall') { place(); for (let i = 0; i < 5; i++) who(c, 262 + i * 119, 244, 0.95, i, i % 3, [1, 4, 10, 16, 2][i], t, 'calm'); for (const [x, i, m] of [[404, 1, 'oh'], [500, 3, 'ask'], [596, 0, 'oh']] as const) child(c, x, 352, 1.12, i, t + i, m); }
  else { place(); for (let k = 0; k < 3; k++) { const x = 340 + k * 160; who(c, x - 26, 244, 1.25, [0, 1, 2][k], k, [1, 18, 4][k], t, 'glad'); child(c, x + 34, 344, 1.05, KID[k], t + k, 'glad'); for (let i = 0; i < 2; i++) { const q = (t * 0.45 + k * 0.31 + i * 0.5) % 1; c.globalAlpha = 1 - q; heart(c, x + 12 + 14 * Math.sin(q * 6 + k), 190 - 110 * q, 11); c.globalAlpha = 1; } } }
  c.restore();
}
export function seekCard(c: WinCtx): string {
  const { s, esc } = c, x = s.seek!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'strays' : 'train', 'play:seek')}<b>${esc(say(x.kit ? 'sdk_t_1' : 'sdk_t'))}</b><p>${esc(say(x.kit ? 'sdk_in_1' : 'sdk_in'))}</p><div class="aims"><button data-a="film" data-v="${SEEK_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.asked.length ? 'sdk_on' : 'sdk_go'))}<small>${esc(say(x.kit ? 'sdk_go_s_1' : 'sdk_go_s', { a: SEEK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'seek', at: -1 }))}">${esc(say(x.kit ? 'sdk_no_1' : 'sdk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
