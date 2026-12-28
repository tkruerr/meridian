// Blickduell am roten Telefon: Beide starren sich über den Bildschirm an, und wer zuerst blinzelt, hat verloren. Bevor dem Gegenüber die Augen wirklich
// zufallen, zwinkert es, kneift die Augen zusammen oder ärgert sich über eine Fliege. 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; unter y 380
// liegt am Rechner der Text.

import { STARE_NEAR, STARE_SHUT } from '../sim/showdown';
import { looksOf } from './portrait';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** clock.v: wie weit beide Augen gerade zu sind (0 bis 1), way: Verlauf, hit: nach dem Tippen 0 bis 2 */
export interface BlinkState { clock: { v: number }; way: number; hit?: number }
type Trick = 'squint' | 'wink' | 'fly' | 'blink';
/** Je Verlauf: Länge einer Runde und was darin passiert (Beginn in Sekunden) */
const WAYS: readonly { len: number; at: readonly (readonly [number, Trick])[] }[] = [
  { len: 8, at: [[1.4, 'squint'], [3.3, 'wink'], [5.4, 'blink']] },
  { len: 10, at: [[1.1, 'fly'], [3.9, 'wink'], [5.6, 'squint'], [7.4, 'blink']] },
  { len: 8.6, at: [[1.2, 'wink'], [3.2, 'blink'], [6.2, 'squint']] },
];
export const BLINK_WAYS = WAYS.length;
const LASTS: Record<Trick, number> = { squint: 1.2, wink: 0.9, fly: 2.4, blink: 1.9 };
/** Was gerade geschieht und wie weit linkes und rechtes Auge zu sind */
export function lidsAt(way: number, b: number): { l: number; r: number; what: Trick | null; u: number; at: number } {
  const w = WAYS[way % BLINK_WAYS], x = b % w.len, last = w.at.find((q) => q[1] === 'blink')![0];
  for (const [p, what] of w.at) if (x >= p && x < p + LASTS[what]) { const q = x - p, d = LASTS[what], h = Math.min(1, q / 0.3, (d - q) / 0.25), top = what === 'squint' ? 0.4 : what === 'fly' ? 0.12 : 1; return { l: what === 'wink' ? 0.1 * h : top * h, r: top * h, what, u: q / d, at: x / last }; }
  return { l: 0.06, r: 0.06, what: null, u: 0, at: x / last };
}
export const lidShut = (way: number, b: number): number => { const q = lidsAt(way, b); return Math.min(q.l, q.r); };
const shade = (hex: string, k: number): string => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.min(255, Math.round(v * k))).join()})`; };
/** Ein großes Auge: Augapfel, Regenbogenhaut, Lid und Wimpern. shut 0 bis 1, sore: wie rot es schon ist */
function eye(c: Ctx, x: number, shut: number, sore: number, gx: number, gy: number, skin: string, iris: string): void {
  const y = 196, rx = 88, ry = 60; oval(c, shade(skin, 0.86), x, y, rx + 13, ry + 15); c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip(); oval(c, '#fffdf6', x, y, rx, ry);
  for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { const a = (i - 3) * 0.2, u = 0.52 - 0.2 * sore; c.globalAlpha = Math.min(1, 0.15 + sore); line(c, '#e2483c', 2.6, x + d * rx * Math.cos(a), y + ry * Math.sin(a) * 1.2, x + d * rx * (u + 0.1) + 3 * Math.sin(i * 5), y + ry * Math.sin(a) * 0.7 + 4 * Math.cos(i * 3)); } c.globalAlpha = 1;
  const X = x + gx, Y = y + gy; oval(c, shade(iris, 0.6), X, Y, 40, 40); oval(c, iris, X, Y, 35, 35); for (let i = 0; i < 12; i++) line(c, 'rgba(255,255,255,.2)', 2, X + 19 * Math.cos(i * 0.524), Y + 19 * Math.sin(i * 0.524), X + 33 * Math.cos(i * 0.524), Y + 33 * Math.sin(i * 0.524)); oval(c, '#14121a', X, Y, 18, 18); oval(c, '#fff', X - 12, Y - 14, 9, 9); oval(c, 'rgba(255,255,255,.7)', X + 12, Y + 12, 4, 4);
  const top = y - ry + shut * 1.55 * ry, low = y + ry - shut * 0.45 * ry; box(c, skin, x - rx - 4, y - ry - 20, 2 * rx + 8, top - y + ry + 20, 0); box(c, shade(skin, 0.93), x - rx - 4, low, 2 * rx + 8, y + ry - low + 20, 0); c.restore();
  c.strokeStyle = '#2c1c1a'; c.lineCap = 'round'; const lid = (yy: number): number => rx * Math.sqrt(Math.max(0, 1 - ((yy - y) / ry) ** 2)), w = Math.max(34, lid(top)); c.lineWidth = 8; c.beginPath(); if (shut < 0.12) c.ellipse(x, y, rx, ry, 0, Math.PI * 1.03, Math.PI * 1.97); else { c.moveTo(x - w, top - 2); c.quadraticCurveTo(x, top + 9 * shut, x + w, top - 2); } c.stroke();
  for (let i = 0; i < 5; i++) { const q = (i - 2) / 2.4, px = x + q * w * 0.94, py = shut < 0.12 ? y - ry * Math.sqrt(1 - q * q * 0.86) : top + 4 * shut; line(c, '#2c1c1a', 5, px, py, px + q * 16, py + (shut > 0.6 ? 17 : -15)); }
}
function fly(c: Ctx, x: number, y: number, t: number): void { const f = 0.5 + 0.5 * Math.sin(t * 60); c.save(); c.globalAlpha = 0.7; oval(c, '#dff2ff', x - 11, y - 9, 13, 5 + 5 * f, 0.6); oval(c, '#dff2ff', x + 11, y - 9, 13, 5 + 5 * f, -0.6); c.restore(); oval(c, '#23262e', x, y, 9, 12); oval(c, '#c8402c', x - 4, y - 10, 4, 4); oval(c, '#c8402c', x + 4, y - 10, 4, 4); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(c, '#23262e', 2, x + d * 7, y - 4 + i * 5, x + d * 15, y + i * 6); }
export function drawBlink(c: Ctx, s: BlinkState, name: string, t: number, b: number): void {
  const live = s.hit === undefined, q = lidsAt(s.way, live ? b : 0); if (live) s.clock.v = Math.min(q.l, q.r); const [skin, hair] = looksOf(name), won = s.hit === 2, half = s.hit === 1, iris = ['#4a90c8', '#6a9a4a', '#9a6a3a'][name.length % 3];
  c.save(); c.lineCap = c.lineJoin = 'round'; box(c, '#070d18', -60, -60, 1120, 760, 0); for (let i = 0; i < 8; i++) { const x = i < 4 ? 20 + i * 42 : 836 + (i - 4) * 42; for (let j = 0; j < 7; j++) box(c, (i * 3 + j * 5 + Math.floor(t * 2)) % 7 ? '#16324a' : '#ff7a55', x, 40 + j * 46, 28, 9, 3); } glow(c, `rgba(255,70,48,${0.25 + 0.15 * Math.sin(t * 4)})`, 500, 380, 420);
  box(c, '#3c6a84', 182, 6, 636, 372, 22); c.save(); c.beginPath(); c.roundRect(192, 16, 616, 352, 16); c.clip(); const shake = live ? 1.6 * Math.min(1, q.at) * Math.sin(t * 37) : 0; c.translate(shake, 26);
  box(c, skin, 180, -40, 640, 420, 0); glow(c, 'rgba(255,255,255,.16)', 500, 90, 260); for (const x of [262, 738]) glow(c, 'rgba(240,90,70,.35)', x, 330, 120);
  for (let i = 0; i < 11; i++) { c.fillStyle = shade(hair, i % 2 ? 1 : 1.22); c.beginPath(); c.moveTo(170 + i * 62, -20); c.lineTo(250 + i * 62, -20); c.quadraticCurveTo(232 + i * 62, 20, 196 + i * 62, 34 + 9 * Math.sin(i * 2.1)); c.fill(); }
  c.strokeStyle = shade(skin, 0.72); c.lineWidth = 7; c.beginPath(); c.moveTo(474, 150); c.quadraticCurveTo(464, 262, 446, 300); c.quadraticCurveTo(444, 338, 474, 334); c.moveTo(554, 300); c.quadraticCurveTo(556, 338, 526, 334); c.stroke(); oval(c, shade(skin, 0.55), 482, 330, 9, 6); oval(c, shade(skin, 0.55), 518, 330, 9, 6); glow(c, 'rgba(255,255,255,.3)', 500, 296, 34);
  // Die Fliege umkreist die Nase, setzt sich und fliegt wieder ab
  const fx = q.what === 'fly' ? (q.u < 0.35 ? 760 - 740 * q.u + 30 * Math.sin(q.u * 40) : q.u < 0.75 ? 500 : 500 - 1300 * (q.u - 0.75)) : 0, fy = q.what === 'fly' ? (q.u < 0.35 ? 90 + 530 * q.u + 26 * Math.cos(q.u * 34) : q.u < 0.75 ? 276 : 276 - 700 * (q.u - 0.75)) : 0, look = q.what === 'fly';
  const sore = live ? 0.75 * Math.min(1, q.at) : won ? 0.9 : 0.4, drift = 3 * Math.sin(t * 1.3), rub = won ? Math.max(0, 1 - ease(b, 0.2, 1.2)) : 0, L = live ? q.l : won ? 0.5 + 0.5 * rub + 0.2 * Math.max(0, Math.sin(t * 9)) : half ? 0.45 : 0.3, Rr = live ? q.r : L;
  const g = (x: number): [number, number] => (look ? [Math.max(-34, Math.min(34, (fx - x) * 0.2)), Math.max(-16, Math.min(22, (fy - 196) * 0.25))] : won ? [18 * Math.sin(t * 5), 6] : [drift, 0]); { const [ax, ay] = g(380), [bx, by] = g(620); eye(c, 380, Math.min(1, L), sore, ax, ay, skin, iris); eye(c, 620, Math.min(1, Rr), sore, bx, by, skin, iris); }
  const brow = q.what === 'wink' && live ? -16 * Math.sin(q.u * Math.PI) : 0, mad = won ? -14 : s.hit === 0 ? 4 : 16; for (const d of [-1, 1]) { const x = 500 + d * 120, up = d < 0 ? brow : 0; c.strokeStyle = shade(hair, 0.92); c.lineWidth = 21; c.beginPath(); c.moveTo(x - d * 74, 116 + mad + up); c.quadraticCurveTo(x, 88 + up, x + d * 88, 118 - mad * 0.4 + up); c.stroke(); }
  if (q.what === 'fly' && live) fly(c, fx, fy, t);
  if (live && q.at > 0.45) { const u = (t * 0.5) % 1; oval(c, 'rgba(150,215,255,.9)', 748, 90 + 210 * u, 9, 14); } if (won) for (const x of [380, 620]) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; oval(c, `rgba(150,215,255,${0.95 - 0.7 * u})`, x + (i - 1) * 32, 260 + 110 * u, 9, 14); }
  c.translate(-shake, -26); c.fillStyle = 'rgba(4,10,20,.10)'; for (let y = 16; y < 368; y += 6) c.fillRect(192, y, 616, 2); c.restore();
  for (const x of [214, 786]) { oval(c, '#ff4630', x, 6, 9, 9); glow(c, 'rgba(255,70,48,.6)', x, 6, 40 + 10 * Math.sin(t * 5)); }
  if (s.hit === 0) { const k = b < 0.35 ? ease(b, 0, 0.18) : 1 - ease(b, 0.35, 0.9); if (k > 0.01) { c.fillStyle = '#0b0710'; c.beginPath(); c.moveTo(-60, -60); c.lineTo(1060, -60); c.lineTo(1060, 240 * k - 60); c.quadraticCurveTo(500, 330 * k - 60, -60, 240 * k - 60); c.fill(); c.beginPath(); c.moveTo(-60, 700); c.lineTo(1060, 700); c.lineTo(1060, 700 - 500 * k); c.quadraticCurveTo(500, 700 - 430 * k, -60, 700 - 500 * k); c.fill(); } }
  c.restore();
}
/** Für die Prüfung: Zu und fast zu müssen lang genug dauern, dass man sie trifft */
export const blinkSpan = (way: number): { shut: number; near: number } => { let shut = 0, near = 0; for (let i = 0; i < 1000; i++) { const v = lidShut(way, i / 100); if (i / 100 >= WAYS[way].len) break; if (v >= STARE_SHUT) shut++; else if (v >= STARE_NEAR) near++; } return { shut: shut / 100, near: near / 100 }; };
