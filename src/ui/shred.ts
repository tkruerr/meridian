// Zerschnittener Bauplan: neun Streifen auf dem Schreibtisch, am Ende steht die Erfindung in der Werkhalle (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { SHRED_JUMP, SHRED_N } from '../sim/shred';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SHRED_FILM = 37; // Platz in FILMS (main.ts)
/** order: Streifen je Platz, was: Reihenfolge davor (für den Tausch), held: angehobener Platz oder -1 */
export interface ShredShot { what: 'desk' | 'end'; plan: number; order: readonly number[]; was?: readonly number[]; held: number; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', W = 62, H = 252, X = 221, Y = 60, SKIN = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HAIR = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'];
/** Fläche des Streifens am Platz i, zum Antippen */
export const shredSpot = (i: number): [number, number, number, number] => [X + i * W, Y - 4, W, H + 8];

/** Die fünf Erfindungen, 558 breit und 250 hoch; real: in Farbe statt als Linien auf Blau */
function machine(c: Ctx, k: number, t: number, real: boolean): void {
  const shape = (f: string, draw: () => void, w = 3): void => { c.beginPath(); draw(); c.fillStyle = real ? f : 'rgba(190,225,255,.16)'; c.fill(); c.strokeStyle = real ? 'rgba(20,28,44,.75)' : IVORY; c.lineWidth = w; c.stroke(); };
  const ring = (f: string, x: number, y: number, a: number, b = a, w = 3): void => shape(f, () => c.ellipse(x, y, a, b, 0, 0, 7), w), rect = (f: string, x: number, y: number, w: number, h: number, r = 4): void => shape(f, () => c.roundRect(x, y, w, h, r));
  const poly = (f: string, ...p: number[]): void => shape(f, () => { for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }), wire = (w: number, ...p: number[]): void => line(c, real ? '#38445c' : IVORY, w, ...p), spin = real ? t * 9 : 0.5;
  const wheel = (x: number, y: number, r: number, f = '#38445c'): void => { ring(f, x, y, r); ring('#c9d0d8', x, y, r * 0.35); for (let a = 0; a < 4; a++) wire(2, x + r * 0.35 * Math.cos(a * 1.57 + spin / 6), y + r * 0.35 * Math.sin(a * 1.57 + spin / 6), x + r * 0.9 * Math.cos(a * 1.57 + spin / 6), y + r * 0.9 * Math.sin(a * 1.57 + spin / 6)); };
  if (k === 0) { // Flugzeug
    poly('#d9543f', 26, 34, 74, 34, 116, 116, 52, 128); shape('#f3ead6', () => { c.moveTo(40, 124); c.quadraticCurveTo(230, 84, 430, 96); c.quadraticCurveTo(520, 104, 536, 140); c.quadraticCurveTo(500, 178, 400, 180); c.quadraticCurveTo(200, 182, 40, 138); c.closePath(); }); shape('#9fd4ee', () => { c.moveTo(438, 98); c.quadraticCurveTo(486, 102, 508, 124); c.lineTo(444, 126); c.closePath(); });
    for (let i = 0; i < 8; i++) ring('#9fd4ee', 164 + i * 32, 124 - i * 0.6, 9); poly('#d9543f', 210, 150, 370, 150, 300, 226, 196, 226); poly('#d9543f', 40, 120, 120, 122, 80, 152, 24, 152); for (const [x, y] of [[352, 178], [316, 212]] as const) { rect('#6d7f9a', x, y - 10, 46, 20, 9); const q = 30 * Math.cos(spin * 2); wire(5, x + 50, y - q, x + 50, y + q); }
    wire(4, 430, 178, 430, 214); wheel(430, 222, 14); wire(4, 150, 168, 150, 210); wheel(150, 218, 12);
  } else if (k === 1) { // Schiff
    for (const [x, h, w] of [[130, 120, 74], [272, 150, 92], [408, 118, 72]] as const) { wire(6, x, 186, x, 178 - h); for (let j = 0; j < 2; j++) { const y = 176 - h + j * h * 0.48, a = h * 0.42; shape(j ? '#f3ead6' : '#fff8e6', () => { c.moveTo(x - w * (0.36 + j * 0.12), y); c.lineTo(x + w * (0.36 + j * 0.12), y); c.quadraticCurveTo(x + w * (0.74 + j * 0.12), y + a * 0.6, x + w * (0.46 + j * 0.12), y + a); c.lineTo(x - w * (0.42 + j * 0.12), y + a); c.quadraticCurveTo(x - w * (0.08 + j * 0.1), y + a * 0.5, x - w * (0.36 + j * 0.12), y); }); } poly('#d9543f', x, 176 - h, x, 158 - h, x + 28, 167 - h); }
    shape('#9a5f38', () => { c.moveTo(24, 150); c.lineTo(66, 184); c.lineTo(470, 184); c.lineTo(546, 146); c.quadraticCurveTo(512, 226, 430, 232); c.lineTo(110, 232); c.quadraticCurveTo(44, 220, 24, 150); }); wire(4, 40, 196, 516, 196); for (let i = 0; i < 9; i++) ring('#ffd36b', 98 + i * 44, 212, 7); wire(5, 480, 180, 552, 104); wire(2, 552, 104, 408, 62);
  } else if (k === 2) { // Lokomotive
    rect('#3f7a5c', 44, 60, 112, 126); rect('#9fd4ee', 62, 80, 42, 38); poly('#d9543f', 28, 62, 172, 62, 156, 42, 44, 42); rect('#4f9a74', 156, 92, 286, 94, 14); for (const x of [214, 292, 370]) wire(5, x, 94, x, 184); rect('#d9a035', 250, 66, 44, 28, 12); poly('#38445c', 392, 92, 398, 44, 384, 30, 436, 30, 422, 44, 428, 92); ring('#6d7f9a', 448, 138, 20, 44); ring('#fff2b8', 460, 104, 13); poly('#d9543f', 456, 186, 474, 186, 536, 232, 456, 232);
    rect('#38445c', 40, 184, 420, 14); for (const [x, r] of [[92, 32], [184, 32], [276, 32], [360, 20], [420, 20]] as const) wheel(x, 238 - r, r, '#d9543f'); wire(7, 92, 216, 276, 216); for (const [x, y, r] of [[448, 22, 12], [486, 14, 16], [528, 18, 20]] as const) ring('#eef2f6', x, y + (real ? 3 * Math.sin(t * 2 + x) : 0), r);
  } else if (k === 3) { // Tauchboot
    shape('#ffc845', () => { c.moveTo(70, 150); c.quadraticCurveTo(90, 86, 220, 84); c.lineTo(400, 84); c.quadraticCurveTo(516, 90, 520, 150); c.quadraticCurveTo(512, 208, 400, 214); c.lineTo(200, 214); c.quadraticCurveTo(90, 208, 70, 150); }); shape('#f0a93a', () => { c.moveTo(226, 84); c.lineTo(240, 40); c.lineTo(338, 40); c.lineTo(350, 84); c.closePath(); }); wire(7, 300, 40, 300, 12, 332, 12); ring('#9fd4ee', 338, 12, 7);
    for (let i = 0; i < 4; i++) { ring('#9fd4ee', 190 + i * 64, 136, 20); ring('#d9ecf6', 190 + i * 64, 136, 13, 13, 2); } shape('#9fd4ee', () => { c.moveTo(446, 100); c.quadraticCurveTo(506, 116, 506, 150); c.quadraticCurveTo(500, 184, 446, 196); c.closePath(); }); poly('#d9543f', 96, 104, 40, 66, 34, 112); poly('#d9543f', 96, 196, 40, 236, 34, 188); wire(6, 70, 150, 40, 150); const q = 32 * Math.cos(spin); wire(8, 38, 150 - q, 38, 150 + q); wire(4, 90, 172, 494, 172); rect('#d9543f', 230, 204, 130, 22, 8); poly('rgba(255,246,190,.7)', 518, 200, 556, 184, 556, 240); ring('#fff2b8', 512, 204, 9);
  } else { // Luftschiff
    poly('#d9543f', 70, 96, 14, 40, 14, 90); poly('#d9543f', 70, 104, 14, 158, 14, 110); shape('#e8885a', () => c.ellipse(292, 98, 244, 76, 0, 0, 7)); for (const [y, a] of [[98, 244], [98, 244]] as const) for (const m of [0.36, 0.72]) shape('rgba(255,240,214,.28)', () => c.ellipse(292, y, a, 76 * m, 0, 0, 7), 2); for (const x of [170, 292, 414]) wire(2, x, 98 - 76 * Math.sqrt(1 - ((x - 292) / 244) ** 2), x, 98 + 76 * Math.sqrt(1 - ((x - 292) / 244) ** 2));
    rect('#8a5a3c', 206, 194, 190, 40, 12); for (let i = 0; i < 5; i++) rect('#ffe9a8', 222 + i * 34, 203, 20, 15, 3); for (const x of [216, 264, 330, 386]) wire(3, x, 194, x + (x < 292 ? -26 : 26), 166); wire(5, 206, 214, 178, 214); const q = 24 * Math.cos(spin * 2); wire(6, 176, 214 - q, 176, 214 + q); wire(3, 520, 128, 546, 226); ring('#6d7f9a', 546, 232, 7); poly('#ffd36b', 448, 158, 512, 168, 490, 182, 508, 194, 446, 182);
  }
}
function paper(c: Ctx, k: number, t: number): void {
  c.fillStyle = '#1f5d97'; c.fillRect(0, 0, W * SHRED_N, H); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let x = 12; x < W * SHRED_N; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 12; y < H; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(W * SHRED_N, y); c.stroke(); }
  c.save(); c.translate(0, 4); c.setLineDash([9, 7]); c.strokeStyle = 'rgba(255,211,107,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 238); c.bezierCurveTo(190, 220, 330, 60, 558, 6); c.stroke(); c.setLineDash([]); machine(c, k, t, false); c.restore();
}
function strip(c: Ctx, s: ShredShot, v: number, x: number, y: number, tilt: number, t: number, lift: number): void {
  c.save(); c.translate(x + W / 2, y + H / 2); c.rotate(tilt); box(c, 'rgba(0,0,0,.3)', -W / 2 + 3 + 6 * lift, -H / 2 + 4 + 9 * lift, W, H, 0); c.beginPath(); c.rect(-W / 2, -H / 2, W + 0.6, H); c.clip(); c.translate(-W / 2 - v * W, -H / 2); paper(c, s.plan, t); c.restore();
  if (lift > 0.05) { c.save(); c.translate(x + W / 2, y + H / 2); c.rotate(tilt); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(-W / 2, -H / 2, W, H); c.restore(); }
}
function desk(c: Ctx, s: ShredShot, t: number, b: number): void {
  box(c, '#8a5f3e', -60, -60, 1120, 820, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(60,34,18,.35)', 3, -60, 20 + i * 84, 1060, 14 + i * 84); glow(c, 'rgba(255,226,160,.5)', 500, 160, 520);
  oval(c, 'rgba(0,0,0,.25)', 108, 170, 66, 60); oval(c, '#fff', 104, 160, 58); oval(c, '#e6edf2', 104, 160, 48); oval(c, '#7a4a2a', 104, 160, 36); for (const [x, y, a] of [[856, 66, 0.4], [902, 118, -0.3], [842, 168, 0.9], [918, 220, 0.2], [866, 268, -0.7], [84, 296, 0.5], [148, 330, -0.4]] as const) { c.save(); c.translate(x, y); c.rotate(a); box(c, '#2f6fae', -34, -5, 68, 9, 1); box(c, '#e9f3fb', -34, 5, 68, 2, 0); c.restore(); }
  c.save(); c.translate(0, 380); box(c, '#4a5162', 392, 6, 216, 120, 12); box(c, '#2c3242', 408, 0, 184, 22, 6); box(c, INK, 424, 8, 152, 6, 3); oval(c, Math.sin(t * 3) > 0 ? '#ff6a4f' : '#7a3028', 580, 44, 6); box(c, '#dfe5ea', 446, 60, 108, 40, 4); c.fillStyle = INK; c.font = '800 24px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ZACK 3000', 500, 81, 98); for (let i = 0; i < 8; i++) box(c, i % 2 ? '#2f6fae' : '#4a8ac8', 412 + i * 22, 120, 12, 34 + ((i * 13) % 26), 1); c.restore();
  const done = s.order.every((v, i) => v === i), from = s.was ?? s.order, u = s.was ? ease(b, 0, 0.45) : 1, put = (i: number): void => { const v = s.order[i], p = from.indexOf(v), move = p !== i, held = i === s.held, x = X + (p + (i - p) * u) * W, up = held ? 1 : move ? Math.sin(u * Math.PI) : 0; strip(c, s, v, x, Y - 14 * up, done ? 0 : 0.011 * (((v * 5) % 3) - 1), t, up); };
  s.order.forEach((v, i) => { if (i !== s.held && from.indexOf(v) === i) put(i); }); s.order.forEach((v, i) => { if (i === s.held || from.indexOf(v) !== i) put(i); });
  if (u === 1) for (let i = 1; i < SHRED_N; i++) if (s.order[i] === s.order[i - 1] + 1 && i !== s.held && i - 1 !== s.held) for (const y of [Y + 22, Y + H - 34]) { c.save(); c.translate(X + i * W, y); c.rotate(((i * 7) % 5 - 2) * 0.06); box(c, 'rgba(255,240,190,.82)', -17, 0, 34, 12, 1); c.restore(); }
  if (done && s.was) for (let i = 0; i < 26; i++) { const q = Math.min(1, b / 1.6), a = i * 0.72; c.globalAlpha = 1 - q; oval(c, i % 2 ? GOLD : '#fff', 500 + 330 * q * Math.cos(a), 186 + 190 * q * Math.sin(a), 5); c.globalAlpha = 1; }
}
function person(c: Ctx, x: number, y: number, i: number, up: number): void {
  const S = SKIN[i % 4]; for (const d of [-1, 1]) line(c, S, 7, x + 13 * d, y + 34, x + 24 * d, y + 34 - 38 * up); box(c, i % 3 === 1 ? '#f4f7fa' : ['#5aa7e0', '', '#e0a03a'][i % 3], x - 17, y + 18, 34, 110, 9); oval(c, S, x, y, 14, 16); c.fillStyle = HAIR[(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 4, 15, 13, 0, Math.PI, 0); c.fill(); for (const e of [-5, 5]) oval(c, INK, x + e, y + 1, 2); c.strokeStyle = '#7a2a26'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 5, 5, 0.2, 2.9); c.stroke();
}
function hall(c: Ctx, s: ShredShot, t: number, b: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#f2c27c'); g.addColorStop(1, '#fdeccb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460);
  for (let i = 0; i < 7; i++) { box(c, '#fff6de', -30 + i * 160, -40, 120, 190, 60); for (const d of [40, 80]) line(c, '#d99f5e', 4, -30 + i * 160 + d, -40, -30 + i * 160 + d, 150); line(c, '#d99f5e', 4, -30 + i * 160, 60, 90 + i * 160, 60); } box(c, '#a8683f', -60, 330, 1120, 430, 0); for (let i = 0; i < 8; i++) line(c, 'rgba(70,34,16,.3)', 3, -60, 352 + i * 44, 1060, 352 + i * 44);
  glow(c, 'rgba(255,248,210,.95)', 500, 190, 380); oval(c, 'rgba(80,40,20,.35)', 500, 338, 330, 16); c.save(); const u = ease(b, 0, 0.9); c.translate(221, 80 + 8 * (1 - u) + (s.plan === 4 ? 5 * Math.sin(t * 1.4) : 0)); machine(c, s.plan, t, true); c.restore(); if (s.plan === 1 || s.plan === 3) for (const x of [360, 500, 640]) box(c, '#7a4e2c', x - 34, 308, 68, 30, 4);
  for (let i = 0; i < 17; i++) person(c, 28 + i * 59, 432 + (i % 3) * 30 - (n > 1 ? 9 * Math.abs(Math.sin(t * 4 + i * 1.7)) : 0), i, n > 1 ? 1 : 0.35);
  for (let i = 0; i < 14 * n; i++) { const q = (t * 0.24 + i / 14) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)); c.translate(120 + ((i * 97) % 760), -10 + 420 * q); c.rotate(t * 3 + i); box(c, [GOLD, '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -6, -3, 12, 6, 1); c.restore(); }
}
export function drawShred(c: Ctx, s: ShredShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'desk') desk(c, s, t, b); else hall(c, s, t, b); c.restore(); }
export function shredCard(c: WinCtx): string {
  const { s, esc } = c, x = s.shred!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('shredder')}<b>${esc(t('shr_t'))}</b><p>${esc(t('shr_in'))}</p><div class="aims"><button data-a="film" data-v="${SHRED_FILM}">${c.icon('ArrowLeftRight')}<span>${esc(t(x.n ? 'shr_on' : 'shr_go'))}<small>${esc(t('shr_go_s', { a: SHRED_JUMP[3] * 100 }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'shred', a: -1, b: -1 }))}">${esc(t('shr_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
