// Abstimmung im Weltrat auf fünf Arten. Die Verteilung stimmt immer mit dem Ergebnis überein
// (1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440).

import type { CastId } from './cast';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const POLLS = 5;
/** p1: Murmeln in zwei Gläser, p2: große Waage, p3: Kreidestriche, p4: durch zwei Türen, p5: Papierflieger in zwei Körbe */
export type PollId = 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
export interface PollShot { id: PollId; yes: number; labels: readonly [string, string] }
export interface PollArt { cast: (id: CastId, x: number, y: number, k: number) => void }
export const VOTES = 24;
/** Stimmen dafür: Mehr als die Hälfte gibt es genau dann, wenn der Antrag durchgeht */
export const yesVotes = (yes: number): number => (yes > 0.5 ? Math.max(VOTES / 2 + 1, Math.round(VOTES * yes)) : Math.min(VOTES / 2, Math.round(VOTES * yes)));

const GREEN = '#58b368', RED = '#e2583c', poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const back = (c: Ctx, a: string, b: string): void => { const g = c.createLinearGradient(0, -20, 0, 520); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830); };
const hash = (i: number): number => { const v = Math.sin(i * 77.7) * 43758.5; return v - Math.floor(v); };
interface Vote { yes: boolean; at: number; nr: number }
/** Reihenfolge gemischt, damit es bis zum Schluss spannend bleibt */
function votes(share: number): Vote[] { const y = yesVotes(share), mix = Array.from({ length: VOTES }, (_, i) => i).sort((a, b) => hash(a + 3) - hash(b + 3)), n = [0, 0]; return mix.map((v, k) => { const yes = v < y; return { yes, at: 0.5 + (k / VOTES) * 3.3, nr: n[yes ? 0 : 1]++ }; }); }
function sign(c: Ctx, s: PollShot, n: readonly [number, number], y: number, xs: readonly [number, number] = [386, 614]): void {
  c.textAlign = 'center'; for (const i of [0, 1] as const) { box(c, 'rgba(8,12,26,.86)', xs[i] - 56, y, 112, 44, 9); c.fillStyle = i ? '#ff9a80' : '#9be8ab'; c.font = '700 27px "Barlow Semi Condensed", sans-serif'; c.fillText(`${s.labels[i]} ${n[i]}`, xs[i], y + 32); }
}
const count = (v: readonly Vote[], b: number, d: number): [number, number] => [v.filter((x) => x.yes && b >= x.at + d).length, v.filter((x) => !x.yes && b >= x.at + d).length];
function bust(c: Ctx, art: PollArt, id: CastId, x: number, y: number, k: number, low: number): void { c.save(); c.beginPath(); c.rect(x - 70 * k, y - 160 * k, 140 * k, low - y + 160 * k); c.clip(); art.cast(id, x, y, k); c.restore(); }
function hall(c: Ctx, a: string, b: string): void { back(c, a, b); for (let i = 0; i < 9; i++) { box(c, 'rgba(255,235,200,.07)', i * 130 - 40, -60, 44, 470, 0); box(c, 'rgba(255,235,200,.1)', i * 130 - 48, 20, 60, 12, 2); } glow(c, 'rgba(255,220,150,.3)', 500, 100, 380); }

function marbles(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void {
  hall(c, '#3c4a78', '#1c2446'); const V = votes(s.yes); bust(c, art, 'emil', 500, 382, 1.2, 382); box(c, '#6b4630', -60, 376, 1120, 400, 0); box(c, '#8a5c40', -60, 376, 1120, 12, 0);
  const spot = (i: number, n: number): [number, number] => { const r = Math.floor(n / 5), k = n % 5; return [(i ? 606 : 394) - 44 + k * 22 + (r % 2) * 5 - 2, 366 - r * 20]; };
  for (const i of [0, 1] as const) { const x = i ? 606 : 394; box(c, 'rgba(210,235,250,.2)', x - 62, 236, 124, 144, 16); }
  for (const v of V) { const p = (b - v.at) / 0.55; if (p < 0) continue; const [x, y] = spot(v.yes ? 0 : 1, v.nr), q = Math.min(1, p), yy = 150 + (y - 150) * q * q - (p > 1 ? 7 * Math.exp(-(p - 1) * 3) * Math.abs(Math.sin((p - 1) * 7)) : 0); oval(c, v.yes ? GREEN : RED, x, yy, 11); oval(c, 'rgba(255,255,255,.65)', x - 3.5, yy - 4, 3); }
  for (const x of [394, 606]) { c.strokeStyle = 'rgba(230,245,255,.75)'; c.lineWidth = 4; c.beginPath(); c.roundRect(x - 62, 236, 124, 144, 16); c.stroke(); box(c, 'rgba(240,250,255,.85)', x - 68, 230, 136, 9, 4); line(c, 'rgba(255,255,255,.5)', 6, x - 48, 262, x - 48, 344); } sign(c, s, count(V, b, 0.5), 398); void t;
}
function scales(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void {
  hall(c, '#5a3f56', '#2a1e34'); const V = votes(s.yes), n = count(V, b, 0.6), a = Math.max(-0.2, Math.min(0.2, (n[1] - n[0]) * 0.04)) + 0.012 * Math.sin(t * 3); box(c, '#4a3036', -60, 404, 1120, 380, 0);
  box(c, '#b8862e', 490, 128, 20, 284, 5); poly(c, '#d9a93c', 440, 418, 560, 418, 524, 396, 476, 396); oval(c, '#f0c963', 500, 122, 17); bust(c, art, 'otto', 500, 440, 1.05, 440); box(c, '#4a3036', 430, 440, 140, 60, 0);
  const L = 120; c.save(); c.translate(500, 134); c.rotate(a); box(c, '#d9a93c', -L - 8, -6, 2 * L + 16, 12, 6); c.restore();
  for (const i of [0, 1] as const) { const d = i ? 1 : -1, x = 500 + d * L * Math.cos(a), y = 134 + d * L * Math.sin(a), p = y + 158; line(c, '#c9992e', 3, x, y, x - 54, p); line(c, '#c9992e', 3, x, y, x + 54, p);
    for (const v of V) { if (v.yes !== !i) continue; const q = Math.min(1, (b - v.at) / 0.6); if (q < 0) continue; const r = v.nr < 6 ? 0 : v.nr < 11 ? 1 : v.nr < 15 ? 2 : v.nr < 18 ? 3 : 4, k = v.nr - [0, 6, 11, 15, 18][r], w = 6 - r, vx = x + (k % w - (w - 1) / 2) * 17.6, vy = p - 2 - r * 21 - Math.floor(k / w) * 21; c.save(); c.translate(vx, vy - 210 * (1 - q * q)); box(c, v.yes ? GREEN : RED, -8, -18, 16, 18, 3); box(c, v.yes ? '#7fd08c' : '#f28a70', -4, -23, 8, 6, 2); c.restore(); }
    c.fillStyle = '#d9a93c'; c.beginPath(); c.ellipse(x, p, 62, 24, 0, 0, Math.PI); c.fill(); box(c, '#f0c963', x - 64, p - 4, 128, 7, 3); } sign(c, s, n, 398);
}
function chalk(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void {
  back(c, '#8a7a5c', '#4c4030'); box(c, '#7a4f30', 292, 92, 416, 282, 8); box(c, '#24483c', 304, 104, 392, 258, 3); for (let i = 0; i < 7; i++) line(c, 'rgba(255,255,255,.04)', 20, 320 + i * 58, 130, 366 + i * 52, 340); line(c, 'rgba(240,245,235,.7)', 4, 500, 118, 500, 348); box(c, '#5f3c24', 286, 372, 428, 12, 3);
  const V = votes(s.yes), n = count(V, b, 0.1); c.textAlign = 'center'; c.font = '700 34px Georgia, serif'; for (const i of [0, 1] as const) { c.fillStyle = i ? '#ffb09c' : '#b5f0c0'; c.fillText(s.labels[i], i ? 598 : 402, 142); }
  let last: [number, number] = [500, 250]; for (const v of V) { const q = Math.min(1, (b - v.at) / 0.12); if (q < 0) continue; const g = Math.floor(v.nr / 5), k = v.nr % 5, x = (v.yes ? 330 : 520) + (g % 2) * 80, y = 164 + Math.floor(g / 2) * 58, f = v.yes ? '#b5f0c0' : '#ffb09c'; if (k < 4) { line(c, f, 5, x + 10 + k * 14, y, x + 8 + k * 14, y + 42 * q); last = [x + 8 + k * 14, y + 42]; } else { line(c, f, 5, x, y + 34, x + 60 * q, y + 34 - 26 * q); last = [x + 64, y + 8]; } }
  box(c, '#57432f', -60, 420, 1120, 380, 0); bust(c, art, 'trude', 500, 446, 0.95, 446); box(c, '#57432f', -60, 446, 1120, 340, 0); if (b < 4) { line(c, 'rgba(255,255,255,.95)', 9, last[0] + 3, last[1] + 3, last[0] + 17, last[1] + 14); for (let i = 0; i < 4; i++) oval(c, 'rgba(255,255,255,.5)', last[0] + 5 * Math.sin(t * 9 + i * 2), last[1] + 10 + i * 8, 2); }
  sign(c, s, n, 398, [380, 620]);
}
function doors(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void {
  hall(c, '#4a6274', '#22323e'); box(c, '#7c3b3c', -60, 372, 1120, 420, 0); poly(c, '#9c4c48', 420, 372, 580, 372, 660, 560, 340, 560); const V = votes(s.yes), n = count(V, b, 0.75);
  for (const i of [0, 1] as const) { const x = i ? 610 : 390; box(c, '#5a3a26', x - 58, 158, 116, 218, 5); box(c, '#ffe9b4', x - 48, 168, 96, 208, 2); box(c, i ? '#8c3428' : '#2f6b41', x - 58, 118, 116, 36, 6); c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.font = '700 26px Georgia, serif'; c.fillText(s.labels[i], x, 145); }
  const C = ['#38435e', '#5a3f56', '#3f5a48', '#6b4a34', '#4a4a6a']; for (const [k, v] of V.entries()) { const q = (b - v.at) / 0.9; if (q < -0.6 || q > 1) continue; const p = Math.max(0, q), x = 500 + (v.yes ? -110 : 110) * p, k2 = 0.92 - 0.22 * p, y = 392 - 14 * p + (q < 0 ? 60 * -q : 0) - 5 * Math.abs(Math.sin(t * 9 + k)); c.save(); c.globalAlpha = Math.min(1, (1 - p) * 5); c.translate(x, y); c.scale(k2, k2); box(c, C[k % 5], -20, -74, 40, 76, 13); oval(c, ['#e6b08a', '#a8714e', '#f0c8a4', '#7a4c34'][k % 4], 0, -92, 17, 19); poly(c, '#2a2230', -18, -96, 18, -96, 13, -113, -13, -113); box(c, '#7a5230', 14, -36, 20, 24, 3); c.restore(); }
  bust(c, art, 'mara', 500, 446, 0.95, 446); box(c, '#5a3a26', 446, 442, 108, 60, 4); sign(c, s, n, 398);
}
function planes(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void {
  hall(c, '#3a5a86', '#1e2f52'); const V = votes(s.yes), n = count(V, b, 0.95); for (let i = 0; i < 9; i++) { const x = 250 + i * 62; box(c, ['#2c3654', '#40304c', '#2c4640'][i % 3], x - 20, 218, 40, 50, 12); oval(c, ['#e6b08a', '#a8714e', '#f0c8a4'][(i * 2) % 3], x, 204 + 2 * Math.sin(t * 2 + i), 15, 17); box(c, '#2a2230', x - 15, 186 + 2 * Math.sin(t * 2 + i), 30, 9, 4); } box(c, '#5c3d2a', 200, 246, 600, 26, 5); box(c, '#4a3022', 200, 272, 600, 34, 0); box(c, '#2a3a5c', -60, 404, 1120, 380, 0);
  const plane = (x: number, y: number, r: number, f: string, k = 1): void => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); poly(c, '#f4f1e6', 26, 0, -22, -14, -12, 0); poly(c, '#d5d0c0', 26, 0, -22, 10, -12, 0); poly(c, f, -12, 0, -22, -14, -16, -6); c.restore(); };
  for (const i of [0, 1] as const) { const x = i ? 610 : 390, m = Math.min(12, n[i]); for (let k = 0; k < m; k++) plane(x - 38 + (k % 5) * 19, 326 - Math.floor(k / 5) * 13 + (k % 2) * 6, -1.2 + ((k * 7) % 5) * 0.55, i ? RED : GREEN, 0.95); poly(c, i ? '#b5563c' : '#5f9a5c', x - 62, 322, x + 62, 322, x + 48, 400, x - 48, 400); for (let k = 0; k < 4; k++) line(c, 'rgba(255,240,210,.35)', 3, x - 58 + k * 3, 338 + k * 17, x + 58 - k * 3, 338 + k * 17); box(c, i ? '#d6755a' : '#7fba7a', x - 66, 316, 132, 10, 5); }
  for (const [k, v] of V.entries()) { const q = (b - v.at) / 0.95; if (q < 0 || q > 1) continue; const sx = 250 + ((k * 5) % 9) * 62, ex = v.yes ? 390 : 610, at = (p: number): [number, number] => [sx + (ex - sx) * p, 200 + 122 * p - 250 * p * (1 - p)], [x, y] = at(q), [u, w] = at(q + 0.02); plane(x, y, Math.atan2(w - y, u - x), v.yes ? GREEN : RED, 1.25); }
  bust(c, art, 'waldi', 500, 440, 0.9, 432); box(c, '#2a3a5c', 446, 430, 108, 60, 0); sign(c, s, n, 398);
}
const ART: Record<PollId, (c: Ctx, s: PollShot, t: number, b: number, art: PollArt) => void> = { p1: marbles, p2: scales, p3: chalk, p4: doors, p5: planes };
export function drawPoll(c: Ctx, s: PollShot, t: number, b: number, art: PollArt): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, s, t, b, art); c.restore(); }
