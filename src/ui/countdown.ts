// Der Countdown: Rakete auf der Rampe und ein großes Messgerät daneben (Bühne 1000 breit, das Handy zeigt nur etwa 311 bis 689).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const COUNT_FILM = 13; // Platz in FILMS (main.ts)
/** clock wird beim Malen gestellt, damit der Knopf genau den Stand nimmt, den man sieht. */
export interface CountShot { color: readonly number[]; what: 'ready' | 'dial' | 'go' | 'boom'; digit?: string; zone?: readonly [number, number, number]; speed?: number; clock?: { v: number }; hit?: 0 | 1 | 2 }
const INK = '#0b1220', IVORY = '#f4ead2', GREEN = '#58b368', GOLD = '#e6b93f', RED = '#d9483a', FLOOR = 398;
export const needle = (b: number, speed: number): number => 50 - 50 * Math.cos(b * speed);
const rnd = (i: number) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export function rocket(c: Ctx, color: string, x: number, y: number, t: number, fire: number): void {
  c.save(); c.translate(x, y);
  if (fire > 0) { glow(c, `rgba(255,190,90,${0.75 * fire})`, 0, 30, 190); for (let i = 0; i < 3; i++) { const l = (90 + 26 * Math.sin(t * 31 + i * 2)) * fire * (1 - i * 0.25); c.fillStyle = ['#ff7a3c', '#ffc04d', '#fff4cf'][i]; c.beginPath(); c.moveTo(-17 + i * 5, 0); c.quadraticCurveTo(-13 + i * 4, l * 0.6, 0, l); c.quadraticCurveTo(13 - i * 4, l * 0.6, 17 - i * 5, 0); c.fill(); } }
  for (const d of [-1, 1]) { c.fillStyle = color; c.beginPath(); c.moveTo(d * 24, -72); c.quadraticCurveTo(d * 52, -40, d * 48, 6); c.lineTo(d * 22, -12); c.fill(); }
  box(c, '#7e8b98', -18, -14, 36, 16, 4); c.fillStyle = '#eef1f4'; c.beginPath(); c.moveTo(-28, -12); c.lineTo(-28, -180); c.quadraticCurveTo(-26, -232, 0, -262); c.quadraticCurveTo(26, -232, 28, -180); c.lineTo(28, -12); c.fill();
  c.fillStyle = 'rgba(16,26,46,.13)'; c.beginPath(); c.moveTo(8, -12); c.lineTo(8, -180); c.quadraticCurveTo(10, -232, 0, -262); c.quadraticCurveTo(26, -232, 28, -180); c.lineTo(28, -12); c.fill();
  c.fillStyle = color; c.beginPath(); c.moveTo(-22, -214); c.quadraticCurveTo(-14, -246, 0, -262); c.quadraticCurveTo(14, -246, 22, -214); c.fill(); box(c, color, -28, -98, 56, 16, 0); oval(c, '#55677f', 0, -168, 15); oval(c, '#a9d8ee', 0, -168, 11); oval(c, '#fff', -4, -172, 3.4); for (const q of [-60, -46, -32]) line(c, 'rgba(16,26,46,.25)', 2, -20, q, 20, q); c.restore();
}
function dial(c: Ctx, s: CountShot, v: number): void {
  const X = 578, Y = 262, R = 98, at = (p: number) => Math.PI * (0.85 + 1.3 * p / 100), arc = (a: number, b: number, f: string) => { c.strokeStyle = f; c.lineWidth = 24; c.beginPath(); c.arc(X, Y, R - 22, at(Math.max(0, a)), at(Math.min(100, b))); c.stroke(); };
  oval(c, 'rgba(0,0,0,.35)', X + 4, Y + 8, R + 8); oval(c, '#5c6c86', X, Y, R + 8); oval(c, '#e9e2cf', X, Y, R); c.lineCap = 'butt'; const [lo, hi, soft] = s.zone!; arc(0, 100, RED); arc(lo - soft, hi + soft, GOLD); arc(lo, hi, GREEN);
  for (let i = 0; i <= 10; i++) { const a = at(i * 10); line(c, INK, i % 5 ? 2 : 4, X + (R - 8) * Math.cos(a), Y + (R - 8) * Math.sin(a), X + (R - 2) * Math.cos(a), Y + (R - 2) * Math.sin(a)); } c.lineCap = 'round';
  const a = at(v); line(c, INK, 7, X - 16 * Math.cos(a), Y - 16 * Math.sin(a), X + (R - 16) * Math.cos(a), Y + (R - 16) * Math.sin(a)); oval(c, INK, X, Y, 12); oval(c, GOLD, X, Y, 5);
  if (s.hit !== undefined) { c.strokeStyle = [RED, GOLD, GREEN][s.hit]; c.lineWidth = 8; c.beginPath(); c.arc(X, Y, R + 14, 0, 7); c.stroke(); }
}
export function drawCount(c: Ctx, s: CountShot, t: number, b: number, real: number): void {
  const col = `rgb(${s.color.join(',')})`, lift = s.what === 'go' ? 26 * Math.max(0, b - 0.9) ** 2.2 : 0; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#101c3e'); g.addColorStop(0.7, '#3a4a78'); g.addColorStop(1, '#c9805c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 700); for (let i = 0; i < 50; i++) oval(c, `rgba(240,244,255,${0.3 + 0.3 * Math.sin(t + i * 2)})`, rnd(i) * 1000, rnd(i + 70) * 190, 1.2);
  c.fillStyle = '#4a4260'; c.beginPath(); c.moveTo(-60, 400); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 366 - 22 * Math.sin(x * 0.011) - 8 * Math.sin(x * 0.05)); c.lineTo(1060, 400); c.fill(); c.fillStyle = '#1d2033'; c.fillRect(-60, FLOOR, 1120, 260); box(c, '#3a4058', 336, FLOOR - 12, 142, 20, 3);
  const shake = s.what === 'go' && b < 2.4 ? Math.sin(t * 60) * 1.8 : 0; for (const x of [334, 356]) line(c, '#8a3f34', 6, x, FLOOR - 10, x, 108); for (let y = 0; y < 7; y++) line(c, '#8a3f34', 3, 334, 120 + y * 40, 356, 160 + y * 40); const arm = s.what === 'go' ? ease(b, 0, 0.9) * 40 : 0; if (s.what !== 'boom') for (const y of [186, 268]) line(c, '#b05a48', 7, 350, y - arm * 0.4, 380 - arm, y);
  if (s.what === 'boom') {
    const q = ease(b, 0, 0.5); glow(c, `rgba(255,170,80,${0.9 * (1 - ease(b, 0.4, 2.6))})`, 408, 300, 60 + 300 * q); for (let i = 0; i < 22; i++) { const a = rnd(i) * 6.3, r = (30 + 95 * rnd(i + 9)) * q, up = 26 * b * rnd(i + 3); oval(c, `rgba(${90 + 60 * rnd(i + 5)},${84 + 50 * rnd(i + 5)},${96 + 44 * rnd(i + 5)},${Math.max(0.2, 0.8 - b * 0.09)})`, 408 + r * Math.cos(a) * 1.1, 304 + r * Math.sin(a) - up, 24 + 34 * rnd(i + 2) * q); }
  } else {
    if (s.what === 'go') for (let i = 0; i < 26; i++) { const q = Math.min(1, b / 1.6), d = (rnd(i) - 0.5) * 2, u = (t * 0.5 + rnd(i + 4)) % 1; oval(c, `rgba(232,226,232,${0.6 * q * (1 - 0.5 * u)})`, 408 + d * (70 + 250 * q * u), FLOOR + 4 - 26 * rnd(i + 8) * u, 16 + 34 * rnd(i + 2) * q); }
    else for (let i = 0; i < 4; i++) { const q = (t * 0.35 + i / 4) % 1; oval(c, `rgba(235,240,248,${0.4 * (1 - q)})`, 440 + 44 * q, 372 - 8 * q, 6 + 14 * q); }
    rocket(c, col, 408 + shake, FLOOR - 24 - lift, t, s.what === 'go' ? ease(b, 0.1, 0.9) : 0);
  }
  if (s.what === 'dial') { const v = s.hit === undefined ? needle(real, s.speed ?? 1.5) : s.clock!.v; if (s.hit === undefined) s.clock!.v = v; dial(c, s, v); }
  if (s.digit) { c.font = '700 86px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(11,18,32,.5)'; c.fillText(s.digit, 581, 131); c.fillStyle = IVORY; c.fillText(s.digit, 578, 128); }
  c.restore();
}
