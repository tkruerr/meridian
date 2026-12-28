// Pfannkuchen-Frühstück: Küche, schiefer Stapel, Wender, Frühstückstisch (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 390 liegt der Text).

import { PANCAKE_STAB, pancakeFlip } from '../sim/pancake';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PANCAKE_FILM = 66; // Platz in FILMS (main.ts)
/** l: Stapel von oben nach unten nach der letzten Wendung, flip: unter welchem Platz eben gewendet wurde, off: Stapel fertig, n: Sterne am Ende */
export interface PancakeShot { what: 'cook' | 'pile' | 'end'; l?: readonly number[]; flip?: number; off?: boolean; n?: number }
const thick = (n: number): number => (n > 5 ? 39 : n > 4 ? 45 : 50); // kleine Stapel aus dicken Pfannkuchen, damit man sie auf dem Handy gut trifft
const FLOOR = 352, RED = '#d8432f', INK = '#33261f';
const wide = (v: number, n: number): number => 104 + v * (n > 5 ? 34 : n > 4 ? 42 : 52);
export const pancakeSpot = (l: readonly number[], i: number): [number, number, number, number] => { const w = wide(l[i], l.length) + 24; return [500 - w / 2, FLOOR - (l.length - i) * thick(l.length), w, thick(l.length)]; };
/** Ein Pfannkuchen, Mitte bei x, y; oben und unten gleich, damit er nach dem Wenden sauber liegt */
function cake(c: Ctx, w: number, x: number, y: number, h = 37): void { c.save(); c.translate(x, y); c.scale(1, h / 37); c.beginPath(); c.roundRect(-w / 2, -16.5, w, 33, 14); c.fillStyle = '#f7dc9c'; c.fill(); c.clip(); for (const d of [-1, 1]) { box(c, '#c67a30', -w / 2, d < 0 ? -17 : 7, w, 10, 0); box(c, '#e5a552', -w / 2, d < 0 ? -8 : 4, w, 4, 0); } for (let i = 0; i < w / 26; i++) oval(c, '#ecc272', -w / 2 + 16 + i * 26, i % 2 ? 1.5 : -1.5, 3.4, 2); c.restore(); c.strokeStyle = '#9a5a20'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - w / 2, y - 16.5, w, 33, 14); c.stroke(); }
function plate(c: Ctx, x: number, y: number, w: number): void { oval(c, 'rgba(60,30,10,.2)', x, y + 13, w * 0.52, 9); c.fillStyle = '#e4ecf2'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 3, y + 14); c.lineTo(x - w / 3, y + 14); c.fill(); box(c, '#fff', x - w / 2 - 4, y - 3, w + 8, 7, 4); box(c, '#5b8fc9', x - w / 2 + 14, y + 6, w - 28, 3, 1); }
function berries(c: Ctx, x: number, y: number, q: number): void { if (q <= 0) return; box(c, '#fff3b0', x - 15, y - 12 - 60 * (1 - q), 30, 13, 3); for (const [d, f] of [[-32, '#3f58b8'], [-23, RED], [25, '#3f58b8'], [34, RED]] as const) { oval(c, f, x + d, y - 6 - 80 * (1 - q), 8); oval(c, 'rgba(255,255,255,.5)', x + d - 2, y - 9 - 80 * (1 - q), 2.4); } }
function room(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#ffe2a8'); g.addColorStop(1, '#ffcf94'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let y = 0; y < 5; y++) for (let x = 0; x < 20; x++) box(c, (x + y) % 2 ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.12)', -40 + x * 56, 196 + y * 34, 52, 30, 4);
  box(c, '#fff', 60, 52, 178, 134, 6); const w = c.createLinearGradient(0, 60, 0, 180); w.addColorStop(0, '#8fd0f5'); w.addColorStop(1, '#fff0c0'); c.fillStyle = w; c.fillRect(70, 62, 158, 114); glow(c, 'rgba(255,240,150,.9)', 176, 116, 60); oval(c, '#ffe066', 176, 116, 20); line(c, '#fff', 7, 149, 60, 149, 178); line(c, '#fff', 7, 68, 119, 230, 119);
  box(c, '#a8683c', 742, 118, 216, 12, 3); for (const [x, f, h] of [[766, '#5b8fc9', 46], [820, '#fff', 34], [868, '#e88a5a', 52], [920, '#7ab87a', 38]] as const) { box(c, f, x - 18, 118 - h, 36, h, 6); box(c, '#8a5a3a', x - 20, 112 - h, 40, 8, 3); }
  for (const [x, l] of [[764, 60], [812, 74], [860, 52]] as const) { line(c, '#7a5238', 4, x, 130, x, 130 + l); oval(c, '#4a5058', x, 142 + l, 17); oval(c, '#6a727a', x, 142 + l, 11); }
  const f = c.createLinearGradient(0, 360, 0, 700); f.addColorStop(0, '#b87a4a'); f.addColorStop(1, '#7a4a2c'); c.fillStyle = f; c.fillRect(-60, 362, 1120, 400); box(c, '#d49a62', -60, 356, 1120, 14, 0); void t;
}
function chef(c: Ctx, x: number, y: number, k: number, t: number): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, '#fff', -34, -66, 68, 96, 16); line(c, '#e88a5a', 3, 0, -52, 0, 26); for (const d of [-1, 1]) { line(c, '#fff', 14, 28 * d, -54, 46 * d, -28 + 3 * Math.sin(t * 3)); oval(c, '#f0c8a0', 48 * d, -22 + 3 * Math.sin(t * 3), 8); } oval(c, '#f0c8a0', 0, -90, 25, 26); box(c, '#fff', -24, -132, 48, 26, 4); for (const d of [-18, 0, 18]) oval(c, '#fff', d, -136 - (d ? 0 : 6), 17); for (const d of [-8, 8]) oval(c, INK, d, -92, 2.8); line(c, '#6a4028', 5, -12, -80, 0, -84, 12, -80); c.strokeStyle = '#a04a3a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -76, 6, 0.2, 2.9); c.stroke(); oval(c, '#e8a080', 0, -86, 4.5); c.restore(); }
function spatula(c: Ctx, x: number, y: number, w: number): void { box(c, '#8b949c', x - w / 2, y, w + 24, 5, 2); line(c, '#8b949c', 7, x + w / 2 + 22, y + 2, x + w / 2 + 64, y - 16); line(c, RED, 13, x + w / 2 + 66, y - 17, x + w / 2 + 126, y - 40); }
function steam(c: Ctx, x: number, y: number, t: number): void { for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i / 3) % 1; c.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(q * Math.PI)})`; c.lineWidth = 5; c.beginPath(); const xx = x + (i - 1) * 34, yy = y - q * 46; c.moveTo(xx, yy); c.quadraticCurveTo(xx + 10, yy - 12, xx, yy - 22); c.stroke(); } }
function pile(c: Ctx, s: PancakeShot, t: number, b: number): void {
  const l = s.l!, n = l.length, H = thick(n), k = s.flip ?? -1, q = k < 0 ? 1 : ease(b, 0.05, 0.75), was = k < 0 ? l : pancakeFlip(l, k); plate(c, 500, FLOOR + 1, 340); for (let i = n - 1; i > k; i--) cake(c, wide(l[i], n), 500, FLOOR - (n - i - 0.5) * H, H);
  if (k >= 0) { const mid = FLOOR - (n - (k + 1) / 2) * H, lift = 62 * Math.sin(Math.PI * q) * (k > 3 ? 0.7 : 1); c.save(); c.translate(500, mid - lift); c.rotate(Math.PI * q); for (let i = 0; i <= k; i++) cake(c, wide(was[i], n), 0, (i - k / 2) * H, H); c.restore(); if (q < 1) { const y = FLOOR - (n - k - 1) * H - 2; spatula(c, 500 + 200 * ease(b, 0.4, 0.75), y - 8 * Math.sin(Math.PI * q), 150); } }
  const top = FLOOR - n * H; if (q >= 1) steam(c, 500, top - 8, t); if (s.off) { const z = ease(b, 0.8, 1.3); berries(c, 500, top + 2, z); if (z > 0.9) { for (const [d, h] of [[-36, 58], [4, 96], [40, 40]]) line(c, 'rgba(150,72,16,.85)', 9, 500 + d, top + 4, 500 + d, top + 4 + h * ease(b, 1.2, 2.4)); } }
  child(c, 262, 366, 1, 1, t, s.off && b > 0.8 ? 'glad' : k >= 0 && q < 1 ? 'oh' : 'calm'); child(c, 738, 366, 1, 4, t + 1, s.off && b > 0.8 ? 'glad' : k >= 0 && q < 1 ? 'oh' : 'calm');
}
export function drawPancake(c: Ctx, s: PancakeShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; room(c, t);
  if (s.what === 'pile') pile(c, s, t, b);
  else if (s.what === 'cook') { chef(c, 372, 346, 1.25, t); box(c, '#d49a62', 300, 356, 144, 14, 0); box(c, '#b87a4a', 300, 370, 144, 24, 0); plate(c, 570, 353, 250); [2, 0, 3, 1].forEach((v, i) => { c.save(); c.translate(570 + [10, -14, 8, -4][i], FLOOR - (3.5 - i) * 37); c.rotate(0.05 * Math.sin(t * 1.6 + i)); cake(c, 100 + v * 40, 0, 0); c.restore(); }); steam(c, 570, 190, t); for (const [x, i] of [[250, 2], [724, 3], [790, 0]] as const) child(c, x, 372, 0.95, i, t, i === 0 ? 'ask' : 'glad'); }
  else {
    for (const [x, i] of [[262, 0], [346, 1], [430, 2], [570, 3], [654, 4], [738, 5]] as const) child(c, x, 318, 1, i, t, 'glad'); chef(c, 500, 318, 1, t); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(180, 330); c.lineTo(820, 330); c.lineTo(860, 420); c.lineTo(140, 420); c.fill(); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) box(c, 'rgba(216,67,47,.55)', 180 + i * 72 - j * 6, 332 + j * 42, 68, 40, 2);
    for (const [i, x] of [300, 500, 700].entries()) { plate(c, x, 376, 128); for (let k = 0; k < 3; k++) { c.save(); c.translate(x, 366 - k * 20); c.scale(0.62, 0.62); cake(c, 168 - k * 34, 0, 0); c.restore(); } c.save(); c.translate(x, 316); c.scale(0.7, 0.7); berries(c, 0, 0, 1); c.restore(); steam(c, x, 292, t + i); }
    if ((s.n ?? 3) > 1) for (let i = 0; i < 26; i++) { const q = (t * 0.17 + i * 0.137) % 1; box(c, ['#ffd23f', RED, '#5b8fc9', '#7ab87a'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 620 * q, 8, 11, 2); }
  }
  c.restore();
}
export function pancakeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.pancake!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('pancakes', 'play:pancake')}<b>${esc(say('pfk_t'))}</b><p>${esc(say('pfk_in'))}</p><div class="aims"><button data-a="film" data-v="${PANCAKE_FILM}">${c.icon('Play')}<span>${esc(say(x.n ? 'pfk_on' : 'pfk_go'))}<small>${esc(say('pfk_go_s', { a: PANCAKE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'pancake', at: -1 }))}">${esc(say('pfk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
