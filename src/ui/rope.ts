// Der Drahtseilakt im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): zwei Türme, dazwischen das Seil, darunter das Netz
// und die Zuschauer. Die Neigung rechnet das Bild mit ropeAt aus dem Stand zu Beginn der Einstellung weiter.

import { type Lean, ROPE_GUST, ROPE_GUSTS, ROPE_STAB, ropeAt } from '../sim/rope';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ROPE_FILM = 102; // Platz in FILMS (main.ts)
/** from: Sekunden vor dieser Einstellung; lean: Neigung zu ihrem Beginn; wind: Böe; fall: Sturz nach links (-1) oder rechts (1); tip: eben gestoßen; n: Ergebnis am Ende */
export interface RopeShot { /** 1: zwischen zwei Schiffsmasten */ kit?: number; what: 'scene' | 'walk' | 'end'; from?: number; lean?: Lean; wind?: number; fall?: number; tip?: number; falls?: number; wait?: boolean; clock?: { v: number }; n?: number }
const LX = 262, RX = 738, RY = 236, ALL = ROPE_GUSTS * ROPE_GUST;
const sag = (x: number, me: number): number => { const u = (x - LX) / (RX - LX), m = (me - LX) / (RX - LX), d = 16 + 26 * 4 * m * (1 - m) * 0.5; return RY + d * (u < m ? u / Math.max(0.02, m) : (1 - u) / Math.max(0.02, 1 - m)); };
/** 1: zwischen den Masten zweier Segelschiffe statt zwischen den Rathaustürmen */
let ships = false;
function cat(c: Ctx, x: number, y: number, k: number, t: number, sad: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = '#e08a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(13, -4); c.quadraticCurveTo(32, -6, 27 + 4 * Math.sin(t * 2), -26); c.stroke(); oval(c, '#e08a3a', 0, -13, 14, 15); oval(c, '#fbe8cc', -2, -8, 7, 9); for (const d of [-1, 1]) { c.fillStyle = '#e08a3a'; c.beginPath(); c.moveTo(d * 4 - 2, -40); c.lineTo(d * 13 - 2, -48); c.lineTo(d * 13 - 2, -33); c.fill(); oval(c, '#fbe8cc', d * 6 - 2, -1, 4.6, 3.2); }
  oval(c, '#e08a3a', -2, -32, 13, 11); for (const d of [-4, 0, 4]) line(c, '#b0602a', 2, d - 2, -42, d - 2, -38); for (const d of [-5, 5]) { if (sad) { oval(c, '#fff', d - 2, -33, 3.6, 4); oval(c, '#1a1620', d - 2, -32.4, 2, 2.8); } else { c.strokeStyle = '#1a1620'; c.lineWidth = 1.8; c.beginPath(); c.arc(d - 2, -31, 3, 3.4, 6); c.stroke(); } line(c, '#fff', 1, d - 2, -27, d * 3.2 - 2, -28); } oval(c, '#d8605a', -2, -28.6, 1.8, 1.3); if (sad) oval(c, '#7a2a2a', -2, -24.6, 2.4, 1.6 + 1.2 * Math.abs(Math.sin(t * 2.4))); c.restore();
}
function sea(c: Ctx, t: number, wind: number, lost: boolean): void {
  const p = (f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
  box(c, '#3f6a9a', -60, -60, 1120, 520, 0); glow(c, 'rgba(255,206,150,.85)', 500, 290, 460); oval(c, '#ffe6ac', 500, 292, 36, 36); for (let i = 0; i < 6; i++) { const x = (((i * 230 + t * (14 + 60 * wind)) % 1300) + 1300) % 1300 - 150, y = 66 + ((i * 47) % 96); for (const [a, b, r] of [[-26, 3, 18], [0, -5, 25], [27, 4, 17]]) oval(c, 'rgba(255,240,226,.42)', x + a, y + b, r * 1.4, r * 0.7); }
  box(c, '#2f6a8a', -60, 306, 1120, 400, 0); for (let i = 0; i < 30; i++) { const x = ((i * 137 + t * 12) % 1120) - 60, y = 314 + ((i * 29) % 110); line(c, 'rgba(255,236,200,.4)', 2.4, x, y, x + 26, y); } p('#4a6a6a', 60, 308, 150, 282, 210, 296, 260, 308); p('#4a6a6a', 780, 308, 850, 276, 960, 308);
  for (const [x, d] of [[LX - 62, 1], [RX + 62, -1]]) {
    for (const [y, w, h] of [[56, 78, 70], [150, 112, 122]]) { p('#f4e8cc', x - d * 8, y, x - d * w, y + 6, x - d * (w + 16 + 10 * Math.sin(t * 1.2 + x)), y + h * 0.55, x - d * w, y + h, x - d * 8, y + h - 6); line(c, '#6a4630', 6, x + d * 14, y, x - d * (w + 8), y + 2); for (const u of [0.3, 0.65]) line(c, 'rgba(150,110,70,.35)', 2, x - d * 12, y + h * u, x - d * (w + 6), y + h * u); }
    line(c, '#5a3a28', 15, x, 16, x, 420); line(c, '#8a5a3a', 6, x - 3, 16, x - 3, 420); line(c, '#6a5040', 2, x, 40, x + d * 120, 430); line(c, '#6a5040', 2, x, 40, x - d * 130, 430); p('#7a4e32', x - 34, RY - 34, x + 34, RY - 34, x + 26, RY + 6, x - 26, RY + 6); for (const y of [RY - 34, RY - 18]) box(c, '#a87048', x - 36, y, 72, 6, 2); box(c, '#6a4a38', x + d * 40 - 24, RY - 2, 48, 9, 2);
    const f = wind * 120, fy = 5 * Math.sin(t * 7 + x) * (0.3 + Math.abs(wind) * 2); p(x < 500 ? '#d8402f' : '#2f8a6a', x, 24, x + (Math.abs(f) < 20 ? 34 * Math.sign(f || 1) : f * 1.6), 36 + fy, x, 48);
  }
  if (lost) cat(c, RX + 58, RY - 32, 1, t, true);
}
/** Matrosen halten ein großes Segel als Sprungtuch */
function crew(c: Ctx, t: number, mood: 'glad' | 'oh' | undefined): void {
  c.fillStyle = '#5a3a28'; c.beginPath(); c.moveTo(-60, 402); c.quadraticCurveTo(500, 424, 1060, 402); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); for (let i = 0; i < 6; i++) { c.strokeStyle = '#7a5238'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, 416 + i * 24); c.quadraticCurveTo(500, 438 + i * 24, 1060, 416 + i * 24); c.stroke(); }
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(240, 340); c.quadraticCurveTo(500, 388, 760, 340); c.lineTo(742, 362); c.quadraticCurveTo(500, 414, 258, 362); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(240, 340); c.quadraticCurveTo(500, 388, 760, 340); c.quadraticCurveTo(500, 364, 240, 340); c.fill(); for (let i = 1; i < 6; i++) line(c, 'rgba(150,120,80,.4)', 2, 240 + i * 87, 342 + 24 * Math.sin((i / 6) * Math.PI), 252 + i * 83, 364 + 24 * Math.sin((i / 6) * Math.PI));
  for (let i = 0; i < 12; i++) { const x = 232 + i * 48.7, y = 462 + (i % 2) * 14, up = mood ? 0.8 + 0.15 * Math.sin(t * 6 + i) : 0.95; figure(c, x, y, 0.95, { coat: i % 3 === 1 ? '#f4f0e6' : '#2f5a8a', skin: ['#d8a078', '#a8704c', '#e4b48c'][i % 3], hair: ['#4a3028', '#2c2430', '#8a5a34'][(i >> 1) % 3], up, mood, i }); }
}
function town(c: Ctx, t: number, wind: number): void {
  const p = (f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
  box(c, '#58508a', -60, -60, 1120, 520, 0); glow(c, 'rgba(250,176,116,.8)', 500, 300, 430); oval(c, '#ffdf9c', 500, 282, 34, 34); for (let i = 0; i < 5; i++) { const x = (((i * 260 + t * (14 + 60 * wind)) % 1300) + 1300) % 1300 - 150, y = 70 + ((i * 47) % 90); for (const [a, b, r] of [[-26, 3, 18], [0, -5, 25], [27, 4, 17]]) oval(c, 'rgba(255,214,190,.2)', x + a, y + b, r * 1.5, r * 0.62); }
  for (let i = 0; i < 17; i++) { const x = -60 + i * 66, h = 40 + ((i * 47) % 56); box(c, i % 2 ? '#3c3862' : '#443f6c', x, 372 - h, 67, 300, 0); p(i % 2 ? '#5c3c4c' : '#6a4452', x - 4, 373 - h, x + 31, 345 - h, x + 66, 373 - h); for (let q = 0; q < 2; q++) if ((i + q) % 3) box(c, '#ffce82', x + 13 + q * 24, 388 - h, 11, 15, 2); }
  for (const [x, d] of [[LX - 62, 1], [RX + 62, -1]]) { box(c, '#4c4470', x - 52, 128, 104, 520, 3); box(c, '#5e5484', x - 52, 128, 26, 520, 3); box(c, '#3a3458', x - 60, 118, 120, 14, 3); p('#8a4a4e', x - 56, 119, x, 40, x + 56, 119); p('#a85c58', x - 56, 119, x, 40, x - 16, 119); oval(c, '#f4e8c8', x, 164, 23, 23); oval(c, '#3a3458', x, 164, 2.6, 2.6); line(c, '#3a3458', 3, x, 164, x, 148); line(c, '#3a3458', 3, x, 164, x + 11, 169); for (const y of [262, 312]) box(c, '#ffce82', x - 13, y, 26, 34, 12); box(c, '#6a4a38', x + d * 36 - 26, RY - 2, 52, 9, 2); line(c, '#2c2440', 2.4, x, 42, x, 12); const f = wind * 120, fy = 5 * Math.sin(t * 7 + x) * (0.3 + Math.abs(wind) * 2); p('#d8a040', x, 12, x + (Math.abs(f) < 12 ? 12 * Math.sign(f || 1) : f), 20 + fy, x, 28); }
}
function people(c: Ctx, t: number, mood: 'glad' | 'oh' | undefined): void {
  if (ships) return crew(c, t, mood);
  c.strokeStyle = 'rgba(240,226,200,.75)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 26; i++) { const x = 244 + i * 19.7, y = 342 + 22 * Math.sin((i / 26) * Math.PI); c.moveTo(x, y); c.lineTo(x + 19.7, y + 14); c.moveTo(x + 19.7, y); c.lineTo(x, y + 14); } c.stroke(); c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= 26; i++) c.lineTo(244 + i * 19.7, 341 + 22 * Math.sin((i / 26) * Math.PI)); c.stroke(); for (const x of [244, 756]) line(c, '#5a4030', 6, x, 340, x + (x < 500 ? -9 : 9), 420);
  for (let i = 0; i < 16; i++) figure(c, 212 + i * 38.5, 464 + (i % 2) * 14, 0.95, { coat: ['#5a4a72', '#3f5f7e', '#7a4a4a', '#4a6a5a', '#8a6a3a'][i % 5], skin: ['#d8a078', '#a8704c', '#e4b48c'][i % 3], hair: ['#4a3028', '#2c2430', '#8a5a34'][(i >> 1) % 3], up: mood ? 0.8 + 0.15 * Math.sin(t * 6 + i) : 0.1, mood, i });
}
/** Seiltänzer: Füße auf 0, Stange quer, kippt um die Füße */
function walker(c: Ctx, x: number, y: number, a: number, step: number, mood: 'glad' | 'oh' | undefined): void {
  c.save(); c.translate(x, y); c.rotate(a * 0.72); c.scale(1.12, 1.12); for (const d of [-1, 1]) line(c, '#26304a', 6.5, 2 * d, -34, 5 * d * Math.sin(step), -3); box(c, '#a8443a', -11, -68, 22, 36, 6); for (let i = 0; i < 3; i++) box(c, '#f0e0c0', -11, -63 + i * 11, 22, 4, 0); line(c, '#e4b48c', 6, 0, -70, 0, -65); oval(c, '#4a3028', 0, -83, 11.5, 12.5); oval(c, '#e4b48c', 0, -81, 9.4, 10.6); box(c, '#2a2438', -9, -106, 18, 16, 2); box(c, '#2a2438', -14, -92, 28, 4, 2); box(c, '#a8443a', -9, -95, 18, 3.4, 0);
  for (const d of [-3.6, 3.6]) oval(c, '#1a1620', d, -81, 1.3, mood === 'oh' ? 2.2 : 1.6); if (mood === 'oh') oval(c, '#6a2a2a', 0, -75, 2.4, 2.8); else { c.strokeStyle = '#6a2a2a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -77.5, 3.2, 0.3, 2.8); c.stroke(); } c.save(); c.translate(0, -50); c.rotate(-a * 0.5); line(c, '#3a2a24', 6, -74, 7, -40, 1, 40, 1, 74, 7); line(c, '#e0b468', 3.4, -74, 7, -40, 1, 40, 1, 74, 7); for (const d of [-1, 1]) { oval(c, '#d8a040', d * 74, 8, 5, 5); line(c, '#a8443a', 5.5, d * 9, -12, d * 20, 0); oval(c, '#e4b48c', d * 21, 1, 3.6, 3.6); } c.restore(); c.restore();
}
export function drawRope(c: Ctx, s: RopeShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const wind = s.wind ?? 0; ships = !!s.kit; if (ships) sea(c, t, wind, s.what !== 'end'); else town(c, t, wind); const rope = (me: number): void => { c.strokeStyle = '#2a2034'; c.lineWidth = 5; c.beginPath(); c.moveTo(LX, RY); c.lineTo(me, sag(me, me)); c.lineTo(RX, RY); c.stroke(); c.strokeStyle = '#d8b880'; c.lineWidth = 2.6; c.stroke(); };
  if (s.what === 'walk') {
    const T = s.wait ? 0 : (s.from ?? 0) + (s.fall ? 0 : b), x = LX + 6 + (RX - LX - 12) * Math.min(1, T / ALL), l0 = s.lean ?? { a: 0, v: 0 }, l = s.wait || s.fall ? l0 : ropeAt(l0, wind, b), y = sag(x, x); if (s.clock && !s.wait) s.clock.v = b;
    if (s.fall) { const f = s.fall, d = ease(b, 0, 0.55), up = b > 0.55 ? Math.abs(Math.sin((b - 0.55) * 4.2)) * 60 * Math.max(0, 1 - (b - 0.55) / 1.4) : 0; rope(x); people(c, t, 'oh'); walker(c, x + f * 66 * d, y + (352 - y) * d * d - up, f * (1.4 + 1.6 * d) * (1 - ease(b, 0.7, 1.3)), 0, b < 1 ? 'oh' : 'glad'); }
    else { people(c, t, Math.abs(l.a) > 0.6 ? 'oh' : undefined); rope(x); walker(c, x, y, Math.max(-1.1, Math.min(1.1, l.a)), s.wait ? 1 : t * 5, Math.abs(l.a) > 0.5 ? 'oh' : 'glad'); if (Math.abs(l.a) > 0.32) { const d = l.a > 0 ? -1 : 1, q = 0.5 + 0.5 * Math.sin(t * 12); c.globalAlpha = Math.min(1, (Math.abs(l.a) - 0.32) * 4) * (0.55 + 0.45 * q); for (const [f, w] of [['#3a2a24', 13], ['#ffd45e', 8]] as const) { line(c, f, w, x + d * 88, y - 70, x + d * 118, y - 70); line(c, f, w, x + d * 106, y - 84, x + d * 120, y - 70, x + d * 106, y - 56); } c.globalAlpha = 1; } }
    if (!s.wait) for (let i = 0; i < 9; i++) { const u = (((t * wind * 1.7 + i * 0.23) % 1) + 1) % 1, wx = 160 + 700 * u, wy = 84 + ((i * 53) % 210) + 8 * Math.sin(t * 2 + i); c.globalAlpha = Math.min(0.75, Math.abs(wind) * 2.4) * Math.sin(Math.PI * u); if (i % 3) line(c, '#fff0dc', 2.4, wx, wy, wx - Math.sign(wind) * 46, wy + 3); else { c.save(); c.translate(wx, wy); c.rotate(t * 3 + i); oval(c, '#e0a048', 0, 0, 7, 3); c.restore(); } } c.globalAlpha = 1;
  } else {
    const end = s.what === 'end', n = s.n ?? 1; rope(end ? RX - 60 : LX + 30); people(c, t, end ? 'glad' : undefined); if (!end) walker(c, LX + 30, sag(LX + 30, LX + 30), 0.12 * Math.sin(t * 1.6), 1, 'oh'); else if (n > 1) { walker(c, RX - 60, sag(RX - 60, RX - 60) - 5 * Math.abs(Math.sin(t * 4)), 0.1 * Math.sin(t * 2), 1, 'glad'); if (ships) cat(c, RX - 60, sag(RX - 60, RX - 60) - 5 * Math.abs(Math.sin(t * 4)) - 118, 0.8, t, false); for (let i = 0; i < 9 * n; i++) { const u = (t * 0.35 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#c9a0ff'][i % 4], 210 + ((i * 137) % 580), 30 + 330 * u, 7, 10, 1); } } else { walker(c, 500, 358 - 26 * Math.abs(Math.sin(t * 3)), 0.12 * Math.sin(t * 3), 1, 'glad'); if (ships) cat(c, 590, 368 - 20 * Math.abs(Math.sin(t * 3 + 1)), 1, t, false); }
  }
  c.restore();
}
export function ropeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.rope!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'shipcat' : 'rope', 'play:rope')}<b>${esc(say(x.kit ? 'rop_t_1' : 'rop_t'))}</b><p>${esc(say(x.kit ? 'rop_in_1' : 'rop_in'))}</p><div class="aims"><button data-a="film" data-v="${ROPE_FILM}">${c.icon('Play')}<span>${esc(say('rop_go'))}<small>${esc(say('rop_go_s', { a: ROPE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'rope', falls: null }))}">${esc(say(x.kit ? 'rop_no_1' : 'rop_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
