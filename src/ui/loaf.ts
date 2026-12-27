// Brot für alle: Dorf von oben mit Lieferwagen, wartenden Häusern und Schutt, dazu Backstube und Dorfplatz (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegt am Rechner der Text).

import { LOAF_STAB, type LoafTown } from '../sim/loaf';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LOAF_FILM = 77; // Platz in FILMS (main.ts)
/** path: Weg bis jetzt, was: Weg vor dem letzten Zug, next: Felder, die jetzt gehen */
export interface LoafShot { what: 'start' | 'town' | 'end'; town?: LoafTown; path?: readonly number[]; was?: readonly number[]; next?: readonly number[]; n?: number }
const size = (g: LoafTown): number => (g.w > 4 ? 72 : 88), at = (g: LoafTown, c: number): [number, number] => { const k = size(g); return [500 + ((c % g.w) - (g.w - 1) / 2) * k, 222 + (Math.floor(c / g.w) - (g.h - 1) / 2) * k]; };
/** Tippfläche eines Feldes */
export const loafSpot = (g: LoafTown, c: number): [number, number, number, number] => { const [x, y] = at(g, c), k = size(g); return [x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4]; };
function bread(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); oval(c, '#a86428', 0, 1, 15, 9); oval(c, '#d9923e', 0, -1, 14, 8); for (const d of [-6, 0, 6]) line(c, '#f4d08a', 2.4, d - 2, -5, d + 2, 2); c.restore(); }
function house(c: Ctx, x: number, y: number, k: number, i: number, fed: boolean, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.16)', 0, 19, 27, 6); box(c, ['#f3e4c8', '#e8d3b4', '#dfe3e0', '#f0dcd0'][i % 4], -21, -8, 42, 27, 2); c.fillStyle = ['#b8503a', '#8a5a4a', '#5a6f86', '#a8663a'][(i * 3) % 4]; c.beginPath(); c.moveTo(-27, -6); c.lineTo(0, -29); c.lineTo(27, -6); c.fill(); box(c, '#6a4a36', -6, 3, 12, 16, 2); for (const d of [-14, 14]) box(c, fed ? '#ffd86a' : '#6f7f90', d - 4, -1, 8, 8, 1); if (i % 3 === 0) line(c, '#5a4a42', 3, 10, -6, 16, -14); c.restore();
  if (fed) { const q = (t * 0.5 + i * 0.3) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; const hx = x + 13 * k, hy = y - (26 + 16 * q) * k; c.beginPath(); c.moveTo(hx, hy + 6); c.bezierCurveTo(hx - 11, hy - 2, hx - 5, hy - 9, hx, hy - 3); c.bezierCurveTo(hx + 5, hy - 9, hx + 11, hy - 2, hx, hy + 6); c.fill(); c.restore(); }
  else { const by = y - (32 + 2 * Math.sin(t * 3 + i)) * k, bx = x + 14 * k; oval(c, '#fff', bx, by, 17 * k, 12 * k); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx - 9 * k, by + 7 * k); c.lineTo(bx - 14 * k, by + 17 * k); c.lineTo(bx - 1 * k, by + 10 * k); c.fill(); bread(c, bx, by, 0.72 * k); }
}
function rubble(c: Ctx, x: number, y: number, k: number, i: number): void { for (const [a, b, r, f] of [[-15, 9, 13, '#8a837c'], [12, 11, 15, '#9c948c'], [-2, -3, 15, '#a8a098'], [6, 1, 8, '#7c756e'], [-13, -4, 7, '#b0a89e']] as const) { c.save(); c.translate(x + a * k, y + b * k); c.rotate(i + a); box(c, f, (-r * k) / 1.3, (-r * k) / 1.6, r * 1.5 * k, r * 1.15 * k, 3); c.restore(); } line(c, '#6a4a30', 5 * k, x - 20 * k, y + 13 * k, x + 13 * k, y - 15 * k); }
function van(c: Ctx, x: number, y: number, k: number, look: number, bump: number): void {
  c.save(); c.translate(x, y - bump); c.scale(k * look, k); oval(c, 'rgba(0,0,0,.2)', 0, 21 + bump, 33, 6); box(c, '#fff6e4', -31, -20, 42, 34, 5); box(c, '#e08a2c', -31, 4, 42, 10, 3); bread(c, -11, -7, 1); c.fillStyle = '#e08a2c'; c.beginPath(); c.moveTo(11, -14); c.lineTo(22, -14); c.quadraticCurveTo(29, -10, 32, 1); c.lineTo(32, 14); c.lineTo(11, 14); c.fill(); c.fillStyle = '#a8dcf4'; c.beginPath(); c.moveTo(15, -10); c.lineTo(21, -10); c.quadraticCurveTo(26, -7, 28, 1); c.lineTo(15, 1); c.fill(); for (const d of [-18, 19]) { oval(c, '#23272f', d, 15, 7.5); oval(c, '#c9d0d8', d, 15, 3); } oval(c, '#ffe680', 32, 7, 2.6, 3.4); c.restore();
}
function town(c: Ctx, s: LoafShot, t: number, b: number): void {
  const g = s.town!, path = s.path ?? [g.start], was = s.was ?? path, k = size(g), z = k / 72, w = g.w * k, h = g.h * k, x0 = 500 - w / 2, y0 = 222 - h / 2, q = s.was ? ease(b, 0.05, 0.25 + 0.14 * Math.min(4, Math.abs(path.length - was.length))) : 1;
  c.fillStyle = '#93b77a'; c.fillRect(-60, -60, 1120, 840); for (let i = 0; i < 46; i++) { const x = (i * 173) % 1000, y = ((i * 97) % 520) - 20; if (x > x0 - 40 && x < x0 + w + 40) continue; if (i % 4) line(c, '#7fa568', 3, x, y, x + 3, y - 9); else { box(c, '#6a4a30', x - 3, y - 6, 6, 14, 1); oval(c, '#5f9a56', x, y - 20, 17, 19); } } box(c, '#c9bfa8', x0 - 10, y0 - 10, w + 20, h + 20, 14);
  for (let i = 0; i < g.w * g.h; i++) { const [x, y] = at(g, i); box(c, '#b5aa92', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 8); if (s.next?.includes(i)) { c.save(); c.globalAlpha = 0.72 + 0.22 * Math.sin(t * 4); box(c, '#ffe27a', x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, 8); c.restore(); } }
  const long = path.length >= was.length ? path : was, u = was.length - 1 + (path.length - was.length) * q, i0 = Math.min(long.length - 1, Math.floor(u)), i1 = Math.min(long.length - 1, i0 + 1), f = u - i0, [ax, ay] = at(g, long[i0]), [bx, by] = at(g, long[i1]), vx = ax + (bx - ax) * f, vy = ay + (by - ay) * f; c.strokeStyle = '#8f4f2a'; c.lineWidth = 11 * z; c.globalAlpha = 0.75; c.beginPath(); for (let i = 0; i <= i0; i++) { const [x, y] = at(g, long[i]); if (i) c.lineTo(x, y + 15 * z); else c.moveTo(x, y + 15 * z); } c.lineTo(vx, vy + 15 * z); c.stroke(); c.globalAlpha = 1;
  const [sx, sy] = at(g, g.start); if (long.length > 1) { box(c, '#8a4a2a', sx - 23 * z, sy - 14 * z, 46 * z, 32 * z, 3); box(c, '#fff6e4', sx - 26 * z, sy - 22 * z, 52 * z, 14 * z, 3); bread(c, sx, sy - 15 * z, 0.75 * z); box(c, '#e08a2c', sx - 9 * z, sy, 18 * z, 18 * z, 2); }
  for (let i = 0; i < g.w * g.h; i++) { const [x, y] = at(g, i), m = long.indexOf(i); if (i === g.start) continue; if (!g.homes.includes(i)) rubble(c, x, y, z * 1.05, i); else house(c, x, y - 3 * z, 0.96 * z, i, m >= 0 && m <= u, t); }
  let look = 1; for (let i = i1; i > 0; i--) { const d = (long[i] % g.w) - (long[i - 1] % g.w); if (d) { look = d; break; } } van(c, vx, vy + 11 * z, 0.86 * z, look, q < 1 ? 2 * Math.abs(Math.sin(t * 20)) : 0);
}
export function drawLoaf(c: Ctx, s: LoafShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'town') town(c, s, t, b);
  else {
    const end = s.what === 'end', g = c.createLinearGradient(0, -20, 0, 300); g.addColorStop(0, end ? '#8cc8ec' : '#8f9cb4'); g.addColorStop(1, end ? '#fdeecb' : '#e8cfa8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); c.fillStyle = end ? '#93b77a' : '#8a9a78'; c.fillRect(-60, 268, 1120, 500); oval(c, end ? '#d8cbb0' : '#c0b49c', 500, 400, 420, 88);
    for (const [x, k, i] of [[250, 2.6, 1], [386, 2.1, 6], [640, 2.2, 3], [772, 2.7, 4]] as const) { if (!end && i === 6) rubble(c, x, 262, 1.9, 2); else house(c, x, 246, k, i, end, t); }
    van(c, 500, 338, end ? 1.9 : 2.1, 1, end ? 0 : 1.2 * Math.abs(Math.sin(t * 9))); const m = end ? 'glad' : 'ask'; for (const [x, y, i] of [[330, 392, 1], [392, 412, 2], [606, 410, 3], [668, 392, 4]] as const) { child(c, x, y, 1.15, i, t + i, m); if (end) bread(c, x, y - 32 - 9 * Math.abs(Math.sin((t + i) * 6 + i)), 1.05); }
    if (end) for (let i = 0; i < 14; i++) { const q = (t * 0.2 + i * 0.137) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; const x = 230 + ((i * 97) % 560), y = 330 - 260 * q; c.beginPath(); c.moveTo(x, y + 9); c.bezierCurveTo(x - 17, y - 3, x - 7, y - 13, x, y - 4); c.bezierCurveTo(x + 7, y - 13, x + 17, y - 3, x, y + 9); c.fill(); c.restore(); }
    else for (let i = 0; i < 3; i++) { const q = (t * 0.12 + i / 3) % 1; oval(c, `rgba(90,86,92,${0.35 * (1 - q)})`, 386 + 30 * q, 220 - 190 * q, 20 + 34 * q, 16 + 24 * q); }
  }
  c.restore();
}
export function loafCard(c: WinCtx): string {
  const { s, esc } = c, x = s.loaf!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('oven', 'play:loaf')}<b>${esc(say('lof_t'))}</b><p>${esc(say('lof_in'))}</p><div class="aims"><button data-a="film" data-v="${LOAF_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.backs || x.path.length > 1 ? 'lof_on' : 'lof_go'))}<small>${esc(say('lof_go_s', { a: LOAF_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'loaf', cell: -1 }))}">${esc(say('lof_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
