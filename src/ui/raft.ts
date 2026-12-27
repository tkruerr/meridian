// Der Zoo zieht um: Fluss mit zwei Ufern, Boot und drei Fahrgästen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), dann der neue Zoo.

import { figure } from './folk';
import { RAFT_STAB, type RaftSide } from '../sim/raft';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const RAFT_FILM = 51; // Platz in FILMS (main.ts)
/** side: Lage vor der Fahrt; go: Fracht dieser Fahrt; eat: wer gerade nascht; rule: das Schild mit den Regeln */
export interface RaftShot { what: 'start' | 'river' | 'end'; cast: number; side?: RaftSide; go?: number; eat?: number; n?: number }
const INK = '#0b1220', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'];
/** Plätze auf dem alten Ufer; auf dem neuen gespiegelt */
const AT = [[280, 196], [326, 292], [276, 388]] as const, BX = [446, 554] as const, BY = 306;
const place = (i: number, side: number): [number, number] => [side ? 1000 - AT[i][0] : AT[i][0], AT[i][1]];
/** Antippen: die Fahrgäste und das leere Boot */
export const raftSpot = (i: number, side: number): [number, number, number, number] => { if (i > 2) return [BX[side] - 56, BY - 78, 112, 124]; const [x, y] = place(i, side); return [x - 52, y - 72, 104, 90]; };
type Mood = 'calm' | 'sad' | 'glad' | 'eat';
function eyes(c: Ctx, x: number, y: number, mood: Mood, d = 7): void { for (const q of [0, d]) if (mood === 'glad' || mood === 'eat') { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x + q, y + 1, 2.4, Math.PI, 0); c.stroke(); } else oval(c, INK, x + q, y, 1.9); }
/** Räuber: Wolf oder Fuchs, schaut nach rechts */
function hunter(c: Ctx, fox: boolean, t: number, mood: Mood): void {
  const a = fox ? '#e0752f' : '#8a94a2', d = fox ? '#b8561c' : '#667080', w = fox ? '#fff2e2' : '#dfe5ec', s = Math.sin(t * 4) * 5;
  c.fillStyle = a; c.beginPath(); c.moveTo(-22, -26); c.quadraticCurveTo(-52, -34 + s, -46, -58 + s); c.quadraticCurveTo(-30, -48 + s, -16, -32); c.fill(); oval(c, w, -45, -55 + s, 5, 6);
  for (const x of [-18, -8, 12, 20]) line(c, d, 7, x, -16, x, 0); oval(c, a, 0, -26, 27, 15); oval(c, w, 14, -20, 12, 9);
  oval(c, a, 24, -46, 15, 13); for (const x of [14, 28]) { c.fillStyle = d; c.beginPath(); c.moveTo(x - 6, -54); c.lineTo(x + 1, -73); c.lineTo(x + 8, -54); c.fill(); } c.fillStyle = w; c.beginPath(); c.ellipse(37, -41, 12, 7, 0.1, 0, 7); c.fill(); oval(c, INK, 48, -43, 3); eyes(c, 24, -50, mood); if (mood === 'sad') oval(c, '#6fc0f0', 24, -42, 2.4, 4); if (mood === 'eat') oval(c, '#e06a7a', 42, -33, 4, 6);
}
/** Pflanzenfresser: Ziege oder Gans */
function grazer(c: Ctx, goose: boolean, t: number, mood: Mood): void {
  if (goose) { for (const x of [-4, 7]) { line(c, '#f0902a', 4, x, -12, x, 0); line(c, '#f0902a', 4, x, 0, x + 8, 0); } oval(c, '#f7f9fc', -2, -26, 25, 16); oval(c, '#d5dde8', -8, -27 + Math.sin(t * 5), 15, 9); c.strokeStyle = '#f7f9fc'; c.lineWidth = 11; c.beginPath(); c.moveTo(15, -30); c.quadraticCurveTo(30, -44, 20, -62); c.stroke(); oval(c, '#f7f9fc', 23, -67, 11, 10); c.fillStyle = '#f0902a'; c.beginPath(); c.moveTo(32, -71); c.lineTo(48, -65); c.lineTo(32, -61); c.fill(); eyes(c, 22, -69, mood, 6); if (mood === 'sad') oval(c, '#6fc0f0', 24, -60, 2.4, 4); return; }
  for (const x of [-18, -8, 10, 18]) { line(c, '#d8cbb4', 6, x, -16, x, 0); box(c, '#5a4632', x - 4, -4, 8, 5, 1); } oval(c, '#fbf6ec', 0, -28, 26, 16); for (let i = 0; i < 5; i++) oval(c, '#efe6d4', -16 + i * 8, -20 + (i % 2) * 3, 6, 5); line(c, '#fbf6ec', 6, -24, -34, -33, -42 + 3 * Math.sin(t * 6)); oval(c, '#fbf6ec', 27, -50, 12, 14); for (const x of [20, 29]) { c.strokeStyle = '#a08a62'; c.lineWidth = 4.5; c.beginPath(); c.arc(x - 8, -62, 11, -0.9, 0.5); c.stroke(); } oval(c, '#e8d8c0', 12, -52, 9, 4, 0.4); oval(c, '#f2d9c8', 36, -43, 8, 6); line(c, '#e2d8c4', 5, 31, -37, 29, -27); eyes(c, 25, -53, mood); if (mood === 'sad') oval(c, '#6fc0f0', 27, -44, 2.4, 4);
}
/** Futter: Heuballen oder Körnersack; k: wie viel noch da ist */
function feed(c: Ctx, corn: boolean, k: number): void {
  if (corn) { c.fillStyle = '#c9a468'; c.beginPath(); c.moveTo(-23, 0); c.quadraticCurveTo(-32, -30, -14, -44 * k - 4); c.lineTo(14, -44 * k - 4); c.quadraticCurveTo(32, -30, 23, 0); c.fill(); oval(c, '#f2c23e', 0, -44 * k - 5, 17, 8); for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#ffd966' : '#e0a020', -13 + ((i * 7) % 27), -46 * k - 6 + (i % 3) * 3, 3, 2.4); c.strokeStyle = '#8a6a34'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -30); c.stroke(); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) oval(c, '#8a6a34', 4.5 * d, -30 + i * 6, 4, 2.2, -0.7 * d); return; }
  const h = 46 * k; box(c, '#d9b23e', -32, -h, 64, h, 8); for (let i = 0; i < 16; i++) line(c, i % 2 ? '#f2d470' : '#b88f24', 2, -27 + ((i * 17) % 50), -5 - ((i * 13) % Math.max(6, h - 12)), -18 + ((i * 17) % 50), -8 - ((i * 13) % Math.max(6, h - 12))); for (const x of [-16, 16]) line(c, '#a8453a', 3.4, x, -h, x, 0); for (let i = 0; i < 6; i++) line(c, '#e8c658', 2.4, -26 + i * 10, -h, -30 + i * 11, -h - 7);
}
function guest(c: Ctx, i: number, cast: number, x: number, y: number, k: number, t: number, mood: Mood = 'calm', flip = false, left = 1): void { c.save(); c.translate(x, y); oval(c, 'rgba(20,40,20,.25)', 0, 2, 32 * k, 6 * k); c.scale(flip ? -k : k, k); if (mood === 'glad') c.translate(0, -7 * Math.abs(Math.sin(t * 5 + i))); if (i === 0) hunter(c, cast === 1, t, mood); else if (i === 1) grazer(c, cast === 1, t, mood); else feed(c, cast === 1, left); c.restore(); }
function keeper(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'calm' | 'glad' | 'oh', oar = false): void {
  if (!oar) { figure(c, x, y - (mood === 'glad' ? 6 * Math.abs(Math.sin(t * 5 + i)) : 0) + 27 * k, 1.08 * k, { coat: '#a88a5a', legs: '#6a5236', hat: '#c8a868', skin: SK[i % 4], hair: '#3a2a22', up: mood === 'glad' ? 0.95 : mood === 'oh' ? 0.6 : 0, mood: mood === 'oh' ? 'oh' : 'glad' }); return; }
  const sk = SK[i % 4]; c.save(); c.translate(x, y - (mood === 'glad' ? 6 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(k, k); if (!oar) { oval(c, 'rgba(0,0,0,.25)', 0, 27, 22, 5); for (const d of [-7, 7]) { line(c, '#4a5a3a', 9, d, -8, d, 20); box(c, '#5a3a20', d - 7, 18, 14, 9, 3); } } box(c, '#5f8f4a', -17, -48, 34, 44, 9); box(c, '#e8dcb8', -6, -44, 12, 10, 2);
  for (const d of [-1, 1]) { const h = mood === 'glad' ? -80 : mood === 'oh' ? -62 : -24, q = mood === 'oh' ? 12 : 24; line(c, '#5f8f4a', 8, 15 * d, -42, 23 * d, (h - 42) / 2); line(c, sk, 6, 23 * d, (h - 42) / 2, q * d, h); } if (oar) { const a = Math.sin(t * 4) * 14; line(c, '#8a6234', 5, 24, -24, 34 + a, 30); oval(c, '#a8783e', 35 + a, 34, 6, 12); }
  oval(c, sk, 0, -64, 13, 15); oval(c, '#3f6a34', 0, -73, 20, 5); c.fillStyle = '#4c7c3e'; c.beginPath(); c.ellipse(0, -73, 14, 13, 0, Math.PI, 0); c.fill(); for (const d of [-5, 5]) oval(c, INK, d, -63, 1.9); if (mood === 'oh') oval(c, '#5a2a22', 0, -55, 3, 4); else { c.strokeStyle = '#6a2e22'; c.lineWidth = 2.3; c.beginPath(); c.arc(0, -58, 4.6, 0.3, 2.8); c.stroke(); } c.restore();
}
function tree(c: Ctx, x: number, y: number, k: number): void { box(c, '#7a5230', x - 6 * k, y - 34 * k, 12 * k, 38 * k, 3); for (const [a, b, r] of [[-18, -46, 22], [18, -46, 22], [0, -66, 27]] as const) oval(c, '#3f8a48', x + a * k, y + b * k, r * k); oval(c, 'rgba(255,255,255,.14)', x - 6 * k, y - 74 * k, 13 * k, 9 * k); }
/** Fluss von oben gesehen, links das alte, rechts das neue Ufer */
function land(c: Ctx, t: number): void {
  c.fillStyle = '#7fbf62'; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 60; i++) line(c, i % 2 ? '#6aac50' : '#93cf76', 3, ((i * 149) % 1100) - 40, ((i * 83) % 760) - 30, ((i * 149) % 1100) - 36, ((i * 83) % 760) - 39);
  const bank = (grow: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(396 - grow, -60); for (let y = -60; y <= 760; y += 40) c.lineTo(390 - grow + 9 * Math.sin(y / 70), y); for (let y = 760; y >= -60; y -= 40) c.lineTo(610 + grow + 9 * Math.sin(y / 80 + 2), y); c.fill(); }; bank(13, '#d8c088'); bank(0, '#3f9ad0');
  for (let i = 0; i < 26; i++) { const y = ((i * 97 + t * 26) % 800) - 40, x = 420 + ((i * 61) % 150); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 6, x + 16, y); c.quadraticCurveTo(x + 24, y + 6, x + 32, y); c.stroke(); }
  for (const [x, y, k] of [[150, 170, 1.1], [90, 330, 1.3], [170, 480, 1], [850, 160, 1.1], [930, 330, 1.2], [840, 490, 1]] as const) tree(c, x, y, k); for (const d of [0, 1]) { const x = d ? 588 : 352; box(c, '#8a6234', x, 316, 60, 16, 3); for (let i = 0; i < 4; i++) line(c, '#6a4824', 2, x + 8 + i * 15, 317, x + 8 + i * 15, 331); }
}
function boat(c: Ctx, x: number, y: number, t: number, mood: 'calm' | 'glad' | 'oh', load?: () => void): void { c.save(); c.translate(x, y + 2.5 * Math.sin(t * 2.4)); oval(c, 'rgba(10,40,80,.25)', 0, 30, 62, 10); keeper(c, -26, 16, 0.8, 0, t, mood, true); load?.(); c.fillStyle = '#a8562e'; c.beginPath(); c.moveTo(-58, 4); c.lineTo(58, 4); c.quadraticCurveTo(48, 34, 26, 34); c.lineTo(-26, 34); c.quadraticCurveTo(-48, 34, -58, 4); c.fill(); line(c, '#f2d8a4', 5, -58, 5, 58, 5); line(c, '#8a4422', 2.4, -46, 19, 46, 19); c.restore(); }
/** Leuchtender Ring um alles, was man antippen kann */
function ring(c: Ctx, x: number, y: number, r: number, t: number): void { const q = 0.5 + 0.5 * Math.sin(t * 3.4); c.strokeStyle = `rgba(255,214,110,${0.55 + 0.4 * q})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 1, r + 4 * q, (r + 4 * q) * 0.27, 0, 0, 7); c.stroke(); }
/** Schild mit den beiden Regeln: Wer frisst wen? */
function rules(c: Ctx, cast: number, t: number, hot: number): void { box(c, 'rgba(60,40,16,.35)', 414, 66, 180, 124, 10); box(c, '#f7ecd0', 410, 62, 180, 124, 10); [0, 1].forEach((i) => { const y = 114 + i * 58; if (hot === i) { box(c, '#ffd3c6', 415, y - 48, 170, 56, 8); } guest(c, i, cast, 450, y, 0.62, t); guest(c, i + 1, cast, 552, y, 0.62, t); line(c, '#d8453a', 5, 487, y - 18, 513, y - 18); line(c, '#d8453a', 5, 505, y - 26, 514, y - 18, 505, y - 10); }); }
export function drawRaft(c: Ctx, s: RaftShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') zoo(c, s, t); else river(c, s, t, b); c.restore(); }
function river(c: Ctx, s: RaftShot, t: number, b: number): void {
  land(c, t); const side = s.side ?? [0, 0, 0, 0], here = side[3], moving = s.go !== undefined, q = moving ? ease(b, 0.35, 1.75) : 0, bx = BX[here] + (BX[1 - here] - BX[here]) * q, eat = s.eat ?? -1;
  for (let i = 0; i < 3; i++) { if (moving && s.go === i) continue; const [x, y] = place(i, side[i]); let ax = x, ay = y, mood: Mood = 'calm', left = 1;
    if (eat >= 0) { const nib = ease(b, 0.1, 0.9); if (i === eat) { const [vx, vy] = place(eat + 1, side[i]), d = (side[i] ? 1 : -1) * (eat === 1 ? -1 : 1); ax = x + (vx + 54 * d - x) * nib; ay = y + (vy + 6 - y) * nib; mood = 'eat'; } else if (i === eat + 1) { if (eat === 1) left = 1 - 0.55 * ease(b, 0.9, 2.4); else mood = 'sad'; } }
    if (s.what === 'river' && !moving && eat < 0 && side[i] === here) ring(c, x, y, 44, t);
    guest(c, i, s.cast, ax, ay, 1.08, t, mood, (side[i] === 1) !== (eat === 1 && i === 1), left); if (eat === i) for (let j = 0; j < 5; j++) if (eat === 0) oval(c, '#fff', ax + (side[i] ? -58 : 58) + Math.cos(j * 1.3 + t * 3) * 20, ay - 46 + Math.sin(j * 1.3 + t * 3) * 22, 6, 3, j); }
  if (s.what === 'river' && !moving && eat < 0) ring(c, bx, BY + 30, 70, t);
  boat(c, bx, BY, t, eat >= 0 ? 'oh' : 'calm', moving && s.go! < 3 ? () => { const j = s.go!, [x, y] = place(j, here), a = ease(b, 0, 0.35), z = ease(b, 1.75, 2.1), [ex, ey] = place(j, 1 - here); const px = (x - bx) * (1 - a) + 24 * a, py = (y - BY) * (1 - a) + 8 * a; guest(c, j, s.cast, px + (ex - bx - 24) * z, py + (ey - BY - 8) * z, 1.08 - 0.26 * a * (1 - z), t, 'calm', here === 1); } : undefined);
  if (s.what === 'start') { keeper(c, 360, 480, 1.15, 1, t, 'calm'); keeper(c, 640, 480, 1.15, 2, t, 'glad'); } else rules(c, s.cast, t, eat);
}
function zoo(c: Ctx, s: RaftShot, t: number): void {
  const n = s.n ?? 3, g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, '#5fb4ea'); g.addColorStop(1, '#dff2f8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); glow(c, 'rgba(255,240,170,.9)', 700, 90, 120); c.fillStyle = '#86c468'; c.beginPath(); c.moveTo(-60, 300); c.quadraticCurveTo(240, 210, 520, 290); c.quadraticCurveTo(800, 220, 1060, 300); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill(); for (const [x, y, k] of [[150, 320, 1.3], [880, 320, 1.4], [260, 300, 0.9], [760, 296, 0.9]] as const) tree(c, x, y, k);
  // Tor mit Giraffe und Bögen
  c.save(); c.translate(664, 330); c.rotate(0.03 * Math.sin(t * 2)); line(c, '#f0c050', 20, 0, 10, 0, -160); for (let i = 0; i < 7; i++) oval(c, '#a8672a', (i % 2 ? 4 : -4), -8 - i * 22, 5, 6); oval(c, '#f0c050', -10, -170, 22, 13, -0.2); oval(c, '#f7dca0', -26, -166, 10, 8); for (const d of [-2, 8]) { line(c, '#a8672a', 3, d, -181, d, -194); oval(c, '#a8672a', d, -196, 3.6); } eyes(c, -14, -174, 'glad'); c.restore();
  for (const x of [362, 618]) { box(c, '#b0693a', x - 14, 150, 40, 220, 5); box(c, '#d8925c', x - 20, 142, 52, 14, 4); } c.strokeStyle = '#3f7a48'; c.lineWidth = 26; c.beginPath(); c.moveTo(362, 168); c.quadraticCurveTo(496, 60, 632, 168); c.stroke(); for (let i = 0; i < 5; i++) { const x = 416 + i * 40, y = 122 - 22 * Math.sin(((i + 0.5) / 5) * Math.PI); oval(c, '#ffe9a0', x, y, 13); oval(c, '#b8862a', x, y + 3, 5, 4); for (const d of [-6, 0, 6]) oval(c, '#b8862a', x + d, y - 5 + Math.abs(d) / 3, 2.2); }
  c.fillStyle = '#e8d3a0'; c.beginPath(); c.moveTo(388, 366); c.lineTo(606, 366); c.lineTo(840, 760); c.lineTo(160, 760); c.fill();
  for (let i = 0; i < 10; i++) { const x = 300 + ((i * 97) % 400), y = 60 + ((i * 53) % 130) + 8 * Math.sin(t * 1.4 + i); if (i < n * 3 + 1) { line(c, 'rgba(60,70,90,.5)', 1.4, x, y + 15, x + 3 * Math.sin(t + i), y + 44); oval(c, ['#e2574a', '#ffd36b', '#4a9be0', '#7ac06a'][i % 4], x, y, 12, 15); } }
  guest(c, 0, s.cast, 390, 432, 1.35, t, 'glad'); guest(c, 1, s.cast, 508, 432, 1.35, t, 'glad'); guest(c, 2, s.cast, 620, 432, 1.35, t); for (let i = 0; i < 6; i++) keeper(c, 305 + i * 78, 528, 1.12, i, t, 'glad');
}
export function raftCard(c: WinCtx): string {
  const { s, esc } = c, x = s.raft!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('ark', 'play:raft')}<b>${esc(t('zb_t'))}</b><p>${esc(t('zb_in' + x.cast))}</p><div class="aims"><button data-a="film" data-v="${RAFT_FILM}">${c.icon('Ship')}<span>${esc(t(x.trips ? 'zb_on' : 'zb_go'))}<small>${esc(t('zb_go_s', { a: RAFT_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'raft', pick: -1 }))}">${esc(t('zb_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
