// Ballonrennen: Himmel mit drei Windhöhen und 14 Spalten über einer Landschaft (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { AIR_COLS, AIR_ROWS, AIR_STAB } from '../sim/balloon';
import type { BalloonRace } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type At = readonly [number, number];
export const AIR_FILM = 31; // Platz in FILMS (main.ts)
/** from: Lage beider Ballons vor der Runde; moves: wohin der Spieler kann; end: n Sterne */
export interface BalloonShot { x: Pick<BalloonRace, 'wind' | 'me' | 'them'>; what: 'look' | 'fly' | 'end'; from?: readonly [At, At]; moves?: readonly At[]; n?: number; own: readonly number[]; foe: readonly number[] }
const CW = 39, CH = 92, X0 = 228, Y0 = 52, INK = '#0b1220', GOLD = '#ffd36b', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070'], CO = ['#5aa7e0', '#f08a3a', '#8d5aa8', '#e2604a'];
/** Fläche eines Feldes im Bild, zum Antippen. */
export const airSpot = ([c, r]: At): [number, number, number, number] => [X0 + c * CW - 6, Y0 + r * CH, CW + 12, CH];
const mid = ([c, r]: At): [number, number] => [X0 + c * CW + CW / 2, Y0 + r * CH + CH / 2];
const rgb = (f: readonly number[], k = 1): string => `rgb(${f.map((v) => Math.round(Math.min(255, v * k))).join()})`;

function balloon(c: Ctx, x: number, y: number, k: number, f: readonly number[], t: number, skin: string, hot: boolean, glad = false): void {
  c.save(); c.translate(x, y + 2.5 * Math.sin(t * 1.8 + x * 0.01)); c.scale(k, k); c.rotate(0.03 * Math.sin(t * 1.4 + x)); const L = Math.max(...f) > 215 && Math.min(...f) > 180 ? 0.8 : 1;
  c.fillStyle = rgb(f, L); c.beginPath(); c.moveTo(-9, 16); c.bezierCurveTo(-34, -6, -32, -44, 0, -44); c.bezierCurveTo(32, -44, 34, -6, 9, 16); c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; for (const [a, w] of [[-20, 8], [0, 9], [20, 8]]) { c.beginPath(); c.ellipse(a, -14, w / 2 + 1, 34, 0, 0, 7); c.fill(); } box(c, rgb(f, 0.62), -40, 6, 80, 5, 0); oval(c, 'rgba(255,255,255,.28)', -13, -28, 8, 12, 0.4); c.restore();
  for (const d of [-7, 7]) line(c, '#5a4632', 1.6, d, 16, d * 0.9, 27); if (hot) { const u = 0.7 + 0.3 * Math.sin(t * 24); c.fillStyle = '#ffb13a'; c.beginPath(); c.moveTo(-4, 21); c.quadraticCurveTo(0, 21 - 16 * u, 4, 21); c.fill(); }
  oval(c, skin, 0, 23, 4.6, 5); oval(c, INK, -1.6, 23, 0.8); oval(c, INK, 1.6, 23, 0.8); if (glad) for (const d of [-1, 1]) line(c, skin, 2.2, d * 4, 28, d * 11, 18 + 2 * Math.sin(t * 9)); box(c, '#a8733c', -10, 27, 20, 12, 3); box(c, '#8a5a2c', -10, 27, 20, 3, 1); c.restore();
}
/** v Pfeile, damit man die Windstärke zählen kann; 0: ein kleines Wölkchen */
function wind(c: Ctx, x: number, y: number, v: number, t: number, lit: boolean): void {
  if (!v) { c.globalAlpha = 0.85; oval(c, '#fff', x - 6, y + 2, 9, 6); oval(c, '#fff', x + 5, y + 3, 9, 5); oval(c, '#fff', x, y - 3, 8, 6); c.globalAlpha = 1; return; }
  const f = ['', '#9fd0ea', '#3f9ad6', '#1f4fa8'][v], s = 3 * Math.sin(t * 3 + x * 0.05); for (let i = 0; i < v; i++) { const a = x + (i - (v - 1) / 2) * 9 + s; for (const [w, k] of [[7, '#fff'], [4, f]] as const) line(c, k, lit ? w + 0.8 : w, a - 4, y - 8, a + 4, y, a - 4, y + 8); }
}
function man(c: Ctx, x: number, y: number, i: number, up: number): void { line(c, '#33466b', 6, x - 5, y - 18, x - 5, y); line(c, '#33466b', 6, x + 5, y - 18, x + 5, y); box(c, CO[i % 4], x - 11, y - 46, 22, 30, 7); line(c, SK[i % 4], 5, x - 10, y - 40, x - 19, y - 40 - 24 * up); line(c, SK[i % 4], 5, x + 10, y - 40, x + 19, y - 40 - 24 * up); oval(c, SK[i % 4], x, y - 56, 10.5, 11.5); c.fillStyle = HA[(i + 1) % 4]; c.beginPath(); c.ellipse(x, y - 60, 11.5, 9, 0, Math.PI, 0); c.fill(); oval(c, INK, x - 4, y - 55, 1.6); oval(c, INK, x + 4, y - 55, 1.6); }
function land(c: Ctx, eve: boolean): void {
  const g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, eve ? '#5a78c0' : '#5fb0e0'); g.addColorStop(1, eve ? '#ffd9a0' : '#e6f4f6'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 500);
  c.fillStyle = '#9ac0c8'; c.beginPath(); c.moveTo(-60, 400); for (let x = -60; x <= 1060; x += 70) c.lineTo(x, 316 + 34 * Math.sin(x * 0.021) + (x % 140 ? 0 : -22)); c.lineTo(1060, 400); c.fill();
  c.fillStyle = '#7fb765'; c.beginPath(); c.moveTo(-60, 720); for (let x = -60; x <= 1060; x += 30) c.lineTo(x, 356 + 12 * Math.sin(x * 0.012 + 1)); c.lineTo(1060, 720); c.fill(); c.fillStyle = '#95c974'; c.beginPath(); c.moveTo(-60, 720); for (let x = -60; x <= 1060; x += 30) c.lineTo(x, 398 + 14 * Math.sin(x * 0.009 + 3)); c.lineTo(1060, 720); c.fill();
  c.strokeStyle = '#6fb6dc'; c.lineWidth = 20; c.beginPath(); c.moveTo(-60, 470); c.bezierCurveTo(240, 420, 420, 520, 640, 468); c.bezierCurveTo(800, 430, 900, 480, 1060, 452); c.stroke();
  for (let i = 0; i < 16; i++) { const x = (i * 173) % 1040 - 20, y = 402 + ((i * 37) % 40); box(c, '#7a5230', x - 3, y, 6, 12, 1); oval(c, i % 2 ? '#3a8246' : '#469a50', x, y - 8, 13, 14); }
  for (const [x, f] of [[300, '#d98a5a'], [352, '#e8d8b0'], [604, '#c9708a'], [660, '#e8d8b0']] as const) { box(c, f, x, 398, 34, 26, 2); c.fillStyle = '#8a3f32'; c.beginPath(); c.moveTo(x - 5, 400); c.lineTo(x + 17, 380); c.lineTo(x + 39, 400); c.fill(); box(c, '#fff3c8', x + 6, 406, 8, 9, 1); box(c, '#5a4632', x + 21, 406, 8, 18, 1); }
}
export function drawBalloon(c: Ctx, s: BalloonShot, t: number, b: number): void {
  const end = s.what === 'end', n = s.n ?? 0; c.save(); c.lineCap = c.lineJoin = 'round'; land(c, end); if (end) { finish(c, s, n, t, b); c.restore(); return; }
  const W = CW * AIR_COLS, open = new Set((s.moves ?? []).map((m) => m[1]));
  for (let r = 0; r < AIR_ROWS; r++) { box(c, r % 2 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.32)', X0 - 4, Y0 + r * CH + 3, W + 8, CH - 6, 16); for (let k = 0; k < 3; k++) { const x = X0 + ((k * 211 + r * 97 + t * 26) % (W - 60)); line(c, 'rgba(255,255,255,.5)', 2, x, Y0 + r * CH + 16 + k * 28, x + 46, Y0 + r * CH + 16 + k * 28); } }
  for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) box(c, (i + k) % 2 ? '#fff' : INK, X0 + (AIR_COLS - 1) * CW + 12 + k * 9, Y0 + 6 + i * 22, 9, 22, 0); // Ziellinie
  for (let r = 0; r < AIR_ROWS; r++) for (let q = 0; q < AIR_COLS - 1; q++) { const [x, y] = mid([q, r]), here = s.what === 'look' && q === s.x.me[0] && open.has(r); if (here && r !== s.x.me[1]) box(c, 'rgba(255,226,130,.5)', x - CW / 2 + 1, Y0 + r * CH + 6, CW - 2, CH - 12, 10); if (!(q === s.x.me[0] && r === s.x.me[1] && s.what === 'look') || !s.x.wind[r][q]) wind(c, x, y, s.x.wind[r][q], t, here); }
  const u = s.what === 'fly' ? ease(b, 0, 0.35) : 1, v = s.what === 'fly' ? ease(b, 0.3, 1) : 1, go = (from: At, to: At): [number, number] => { const [ax, ay] = mid(from), [bx, by] = mid(to); return [ax + (bx - ax) * v, ay + (by - ay) * u]; };
  const [mx, my] = go(s.from?.[0] ?? s.x.me, s.x.me), [tx, ty] = go(s.from?.[1] ?? s.x.them, s.x.them), near = Math.abs(mx - tx) < 34 && Math.abs(my - ty) < 50 ? 1 - Math.abs(mx - tx) / 34 : 0;
  if (s.what === 'look') for (const m of s.moves ?? []) { const [x, y] = mid(m); if (m[0] === s.x.me[0] && m[1] === s.x.me[1]) { glow(c, 'rgba(255,226,130,.7)', x, y, 62); c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([8, 7]); c.beginPath(); c.arc(x, y, 42, 0, 7); c.stroke(); c.setLineDash([]); continue; } const ay = mid([0, m[1]])[1]; c.setLineDash([3, 8]); line(c, INK, 4, mx, my, mx, ay, x, y); line(c, GOLD, 2.4, mx, my, mx, ay, x, y); c.setLineDash([]); const p = 1 + 0.06 * Math.sin(t * 5); glow(c, 'rgba(255,226,130,.75)', x, y, 34); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 17 * p, 0, 7); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); }
  balloon(c, tx + 10 * near, ty - 15 * near - 2, 0.8, s.foe, t + 1, SK[1], s.what === 'fly'); balloon(c, mx - 6 * near, my + 11 * near, 0.94, s.own, t, SK[0], s.what === 'fly'); glow(c, 'rgba(255,255,255,.18)', mx - 6 * near, my + 11 * near, 44);
  // Am Boden stehen Zuschauer, die mitlaufen
  for (let i = 0; i < 9; i++) man(c, 236 + i * 66, 540 + (i % 2) * 16 - 5 * Math.abs(Math.sin(t * 4 + i)), i, 0.6 + 0.4 * Math.sin(t * 3 + i)); c.restore();
}
function finish(c: Ctx, s: BalloonShot, n: number, t: number, b: number): void {
  const u = ease(b, 0, 1), win = n > 1, tie = n === 1, x1 = win || tie ? 430 : 336, x2 = win ? 660 : 604; for (const [x, k] of [[236, 0], [764, 0]] as const) box(c, '#7a5230', x - 6, 150 + k, 12, 270, 3); for (let i = 0; i < 24; i++) for (let k = 0; k < 2; k++) box(c, (i + k) % 2 ? '#fff' : INK, 236 + i * 22, 150 + k * 14, 22, 14, 0);
  balloon(c, tie ? 604 : x2, win ? 236 - 40 * (1 - u) : 306 - 120 * (1 - u), win ? 1.25 : 1.9, s.foe, t + 1, SK[1], win, !win); balloon(c, x1, win || tie ? 306 - 120 * (1 - u) : 226 - 40 * (1 - u), win || tie ? 1.9 : 1.25, s.own, t, SK[0], !win && !tie, true);
  if (n) { const x = win ? 520 : 500, y = 398; box(c, GOLD, x - 5, y - 22, 10, 16, 1); box(c, '#a8733c', x - 17, y - 8, 34, 11, 2); c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 19, y - 56); c.lineTo(x + 19, y - 56); c.quadraticCurveTo(x + 17, y - 22, x, y - 20); c.quadraticCurveTo(x - 17, y - 22, x - 19, y - 56); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 20, y - 45, 9, d > 0 ? -1.6 : 1.6, d > 0 ? 1.6 : 4.7); c.stroke(); } }
  for (let i = 0; i < 10; i++) man(c, 216 + i * 63, 516 + (i % 2) * 24 - 9 * Math.abs(Math.sin(t * 5 + i)), i, 1);
  for (let i = 0; i < 12 * n; i++) { const q = (t * 0.28 + i / 12) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)); c.translate(215 + ((i * 97) % 570) + 12 * Math.sin(t * 3 + i), 40 + 380 * q); c.rotate(t * 3 + i); box(c, [GOLD, '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
}
export function balloonCard(c: WinCtx): string {
  const { s, esc } = c, x = s.balloon!, n = { c: c.name(x.foe) };
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('festival')}<b>${esc(t('air_t'))}</b><p>${esc(t('air_in', n))}</p><div class="aims"><button data-a="film" data-v="${AIR_FILM}">${c.icon('Trophy')}<span>${esc(t(x.n ? 'air_on' : 'air_go'))}<small>${esc(t('air_go_s', { a: AIR_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'balloon', row: -1 }))}">${esc(t('air_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
