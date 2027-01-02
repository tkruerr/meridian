// Konfetti-Alarm: die Altstadt von oben, 7 mal 4 Felder (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), am Ende der blanke Marktplatz.

import { figure } from './folk';
import { SWEEP_CELLS, SWEEP_STAB, SWEEP_W } from '../sim/sweep';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SWEEP_FILM = 46; // Platz in FILMS (main.ts)
/** run: so viele Felder am Ende von done werden gerade geputzt; dirs: mögliche Richtungen; stuck: festgefahren */
export interface SweepShot { /** 1: Seifenschaum */ kit?: number; what: 'town' | 'end'; house: readonly number[]; done: readonly number[]; run?: number; dirs?: readonly number[]; stuck?: boolean; n?: number }
const X0 = 220, Y0 = 84, W = 80, H = 63, INK = '#0b1220', GOLD = '#ffd36b', BITS = ['#ff5f6d', '#ffd36b', '#5ad1ff', '#8be28b', '#d79bff', '#ff9d4a'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'], ROOF = ['#c2583f', '#a8453a', '#4f7a9a', '#8a6a9a', '#b0803a'];
const mid = (k: number): [number, number] => [X0 + (k % SWEEP_W) * W + W / 2, Y0 + Math.floor(k / SWEEP_W) * H + H / 2];
/** Seifenblase mit Regenbogenrand */
function bubble(c: Ctx, x: number, y: number, r: number): void { oval(c, 'rgba(215,240,255,.28)', x, y, r); c.lineWidth = Math.max(1.4, r * 0.1); [['#ffb0d8', 0.3], ['#a8e8ff', 2.3], ['#fff0a0', 4.3]].forEach(([f, a]) => { c.strokeStyle = f as string; c.beginPath(); c.arc(x, y, r, a as number, (a as number) + 1.9); c.stroke(); }); oval(c, 'rgba(255,255,255,.9)', x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.14); }
/** Schaumberg auf einem Feld */
function foam(c: Ctx, x: number, y: number, k: number, t: number): void { box(c, '#dcecf6', x - W / 2 + 1, y - H / 2 + 1, W - 2, H - 2, 6); for (let d = 0; d < 13; d++) { const a = x - 31 + ((d * 23 + k * 11) % 63), b = y - 20 + ((d * 13 + k * 5) % 42), r = 9 + ((d * 5 + k) % 7) + 1.2 * Math.sin(t * 2 + d + k); oval(c, 'rgba(120,160,195,.35)', a + 1, b + 2.4, r); oval(c, '#fdfeff', a, b, r); oval(c, ['rgba(255,190,225,.35)', 'rgba(170,225,255,.45)', 'rgba(255,240,170,.35)'][d % 3], a + 2, b + 2, r * 0.6); oval(c, '#fff', a - r * 0.35, b - r * 0.4, r * 0.28, r * 0.2); } }
/** Fläche einer ganzen Fahrt zum Antippen */
export function sweepSpot(run: readonly number[]): [number, number, number, number] { const p = run.map(mid), x = p.map((q) => q[0]), y = p.map((q) => q[1]), l = Math.min(...x) - W / 2, o = Math.min(...y) - H / 2; return [l, o, Math.max(...x) + W / 2 - l, Math.max(...y) + H / 2 - o]; }
/** Kehrmaschine von der Seite, Räder auf y */
export function sweeper(c: Ctx, x: number, y: number, k: number, t: number, dir = 1): void {
  c.save(); c.translate(x, y - Math.abs(Math.sin(t * 14))); c.scale(k * dir, k); oval(c, 'rgba(0,0,0,.28)', 0, 1, 30, 5); box(c, '#f08a2a', -27, -30, 36, 24, 6); box(c, '#ffb04a', -23, -27, 18, 5, 2); box(c, '#f08a2a', 5, -25, 21, 19, 5); box(c, '#cfeaf5', 9, -36, 16, 16, 4); oval(c, SK[0], 17, -28, 4.6); oval(c, INK, 18.6, -28.4, 1); box(c, '#d9604a', 11, -37, 12, 4, 2); oval(c, GOLD, -9, -33, 3.6 + Math.sin(t * 9)); for (const d of [-17, 15]) { oval(c, INK, d, -4, 7); oval(c, '#aab4c0', d, -4, 3); }
  c.save(); c.translate(30, -4); c.rotate(t * 11); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); line(c, i % 2 ? '#3f8f5a' : '#57b468', 3.4, 0, 0, 9, 0); } c.restore(); c.restore();
}
export function drawSweep(c: Ctx, s: SweepShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') market(c, s, t); else town(c, s, t, b); c.restore(); }
function town(c: Ctx, s: SweepShot, t: number, b: number): void {
  c.fillStyle = '#7fb069'; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 90; i++) oval(c, i % 2 ? 'rgba(50,100,50,.2)' : 'rgba(255,255,255,.12)', (i * 197) % 1010, (i * 83) % 620, 14, 6);
  for (let i = 0; i < 18; i++) { const x = i % 2 ? 836 + ((i * 47) % 150) : 24 + ((i * 47) % 150), y = 60 + i * 32; box(c, '#6b4630', x - 3, y, 6, 14, 1); oval(c, i % 3 ? '#4c8a52' : '#5f9e54', x, y - 10, 19, 21); oval(c, 'rgba(255,255,255,.14)', x - 6, y - 17, 7); }
  box(c, '#8d8a96', X0 - 10, Y0 - 10, W * SWEEP_W + 20, H * 4 + 20, 12); box(c, '#b9b4bd', X0 - 4, Y0 - 4, W * SWEEP_W + 8, H * 4 + 8, 8);
  const n = s.run ?? 0, keep = s.done.length - n, q = n ? ease(b, 0, 0.25 + 0.11 * n) : 1, a = mid(s.done[Math.max(0, keep - 1)]), z = mid(s.done.at(-1)!), px = a[0] + (z[0] - a[0]) * q, py = a[1] + (z[1] - a[1]) * q;
  for (let k = 0; k < SWEEP_CELLS; k++) {
    const [x, y] = mid(k); if (s.house.includes(k)) continue;
    const i = s.done.indexOf(k), clean = i >= 0 && (i < keep || q * n >= i - keep + 0.6); box(c, clean ? '#a9dcec' : '#cfc6cb', x - W / 2 + 1.5, y - H / 2 + 1.5, W - 3, H - 3, 4);
    if (clean) { for (let d = 0; d < 2; d++) line(c, 'rgba(255,255,255,.75)', 3, x - 22 + d * 24, y + 12 - d * 6, x - 8 + d * 24, y - 8 - d * 6); const w = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.9); c.globalAlpha = w; line(c, '#fff', 2.4, x + 22, y - 20, x + 22, y - 10); line(c, '#fff', 2.4, x + 17, y - 15, x + 27, y - 15); c.globalAlpha = 1; }
    else if (s.kit) foam(c, x, y, k, t); else for (let d = 0; d < 17; d++) { c.save(); c.translate(x - 33 + ((d * 29 + k * 13) % 67), y - 25 + ((d * 17 + k * 7) % 51)); c.rotate(d + k); box(c, BITS[(d + k) % 6], -3.6, -2.4, 7.2, 4.8, 1); c.restore(); }
  }
  for (const k of s.house) { const [x, y] = mid(k), v = (k * 7 + 3) % 5; if (v === 4) { box(c, '#8fc27a', x - 37, y - 28, 74, 57, 9); for (let d = 0; d < 3; d++) { oval(c, '#4c8a52', x - 21 + d * 21, y - 5 + (d % 2) * 11, 13); oval(c, '#ff8a9a', x - 18 + d * 21, y - 9 + (d % 2) * 11, 3); } continue; } box(c, 'rgba(0,0,0,.2)', x - 33, y - 20, 72, 50, 4); box(c, ['#f3dfb8', '#e8c9b0', '#dfe3d0', '#f0d0c0'][v], x - 35, y - 6, 70, 33, 3); c.fillStyle = ROOF[(k * 3) % 5]; c.beginPath(); c.moveTo(x - 40, y - 4); c.lineTo(x - 25, y - 28); c.lineTo(x + 25, y - 28); c.lineTo(x + 40, y - 4); c.fill(); for (const d of [-24, 12]) box(c, '#6a8fa8', x + d, y + 3, 12, 12, 2); box(c, '#7a4a2e', x - 6, y + 6, 12, 21, 2); }
  if (s.dirs && q >= 1) for (const d of s.dirs) { const w = 5 * Math.sin(t * 6), [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d], x = px + dx * (W * 0.78 + w), y = py + dy * (H * 0.92 + w); c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.fillStyle = INK; c.beginPath(); c.moveTo(20, 0); c.lineTo(-9, -18); c.lineTo(-9, 18); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.moveTo(14, 0); c.lineTo(-6, -12); c.lineTo(-6, 12); c.fill(); c.restore(); }
  if (n && q < 1) for (let i = 0; i < 9; i++) { const u = (t * 2.2 + i * 0.13) % 1; const a = px + (i % 2 ? 1 : -1) * 30 * u, e = py - 22 * Math.sin(u * 3.1) - 8; if (s.kit) bubble(c, a, e - 14 * u, 5 + (i % 3) * 2); else oval(c, BITS[i % 6], a, e, 3.6); } sweeper(c, px, py + 21, 1.02, q < 1 ? t : 0, z[0] < a[0] ? -1 : 1);
  if (s.kit) for (let i = 0; i < 9; i++) { const u = (t * 0.08 + i * 0.117) % 1; bubble(c, X0 + 20 + ((i * 197) % 520) + 12 * Math.sin(t + i), 360 - 330 * u, 7 + (i % 4) * 4); }
  if (s.stuck && q >= 1) { for (let i = 0; i < 3; i++) { const an = t * 3 + i * 2.1; c.fillStyle = GOLD; c.font = '700 20px sans-serif'; c.textAlign = 'center'; c.fillText('★', px + 26 * Math.cos(an), py - 26 + 7 * Math.sin(an)); } }
  for (let i = 0; i < 7; i++) person(c, 292 + i * 70, 470 + (i % 2) * 24, 1.1, i, t, !s.stuck); // unten nur auf dem Handy zu sehen
}
function person(c: Ctx, x: number, y: number, k: number, i: number, t: number, glad: boolean): void { figure(c, x, y - (glad ? 5 * Math.abs(Math.sin(t * 5 + i)) : 0), 0.92 * k, { coat: ['#a84c3e', '#4a769c', '#b0803a', '#735484', '#4a7a62'][i % 5], skin: SK[i % 4], hair: HA[(i * 3) % 4], up: glad ? 0.9 + 0.1 * Math.sin(t * 6 + i) : 0, mood: glad ? 'glad' : 'oh', i }); if (i % 3 === 1) { line(c, '#8a6238', 3.4 * k, x + 24 * k, y - 46 * k, x + 24 * k, y); box(c, GOLD, x + 16 * k, y - 3 * k, 16 * k, 9 * k, 2); } }
function market(c: Ctx, s: SweepShot, t: number): void {
  const n = s.n ?? 1, g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#5ab0e0'); g.addColorStop(1, '#d9f0f5'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); oval(c, '#fff3c4', 170, 70, 38); for (let i = 0; i < 4; i++) { const x = ((i * 290 + t * 12) % 1200) - 100; oval(c, 'rgba(255,255,255,.85)', x, 66 + (i % 2) * 36, 48, 16); oval(c, 'rgba(255,255,255,.85)', x + 26, 56 + (i % 2) * 36, 30, 17); }
  for (let i = 0; i < 9; i++) { const x = -40 + i * 122, h = 130 + ((i * 53) % 60); box(c, ['#f3dfb8', '#e8b9a0', '#cfe0c8', '#f0d0c0', '#c8d4e8'][i % 5], x, 330 - h, 114, h, 2); c.fillStyle = ROOF[i % 5]; c.beginPath(); c.moveTo(x - 6, 332 - h); c.lineTo(x + 57, 272 - h); c.lineTo(x + 120, 332 - h); c.fill(); for (let k = 0; k < 6; k++) { box(c, '#6a8fa8', x + 16 + (k % 3) * 31, 348 - h + (k > 2 ? 48 : 0), 20, 28, 2); box(c, '#ff8a9a', x + 14 + (k % 3) * 31, 376 - h + (k > 2 ? 48 : 0), 24, 5, 2); } }
  c.fillStyle = '#b8dde8'; c.fillRect(-60, 328, 1120, 440); for (let i = 0; i < 44; i++) box(c, i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(80,130,150,.12)', ((i * 137) % 1080) - 50, 336 + ((i * 47) % 230), 66, 9, 4); for (let i = 0; i < 9; i++) { const w = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7), x = 90 + i * 104, y = 356 + ((i * 61) % 60); c.globalAlpha = w; line(c, '#fff', 4, x, y - 12, x, y + 12); line(c, '#fff', 4, x - 12, y, x + 12, y); } c.globalAlpha = 1;
  // Brunnen
  oval(c, '#8d8a96', 640, 372, 74, 20); oval(c, '#5ab8d8', 640, 367, 62, 14); box(c, '#a5a1ae', 631, 296, 18, 70, 4); oval(c, '#a5a1ae', 640, 298, 30, 8); for (let i = 0; i < 10; i++) { const q = (t * 0.8 + i * 0.1) % 1, d = i % 2 ? 1 : -1; oval(c, '#e6f8ff', 640 + d * 48 * q, 290 - 34 * Math.sin(q * 2.6) + 58 * q * q, 4); }
  sweeper(c, 440 + 26 * Math.sin(t * 0.9), 418, 3, t, Math.cos(t * 0.9) > 0 ? 1 : -1); for (let i = 0; i < 9; i++) person(c, 172 + i * 82, 512 + (i % 2) * 18, 1.15, i, t, true); for (let i = 0; i < 5 * n; i++) { const q = (t * 0.3 + i * 0.137) % 1; c.globalAlpha = 1 - q; const r = 6 + (i % 4) * 3; if (s.kit) bubble(c, 320 + ((i * 53) % 360), 370 - 260 * q, r * 1.7); else oval(c, 'rgba(255,255,255,.9)', 420 + ((i * 53) % 170), 370 - 190 * q, r); c.globalAlpha = 1; }
}
export function sweepCard(c: WinCtx): string {
  const { s, esc } = c, x = s.sweep!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'foam' : 'confetti', 'play:sweep')}<b>${esc(t(x.kit ? 'swp_t_1' : 'swp_t'))}</b><p>${esc(t(x.kit ? 'swp_in_1' : 'swp_in'))}</p><div class="aims"><button data-a="film" data-v="${SWEEP_FILM}">${c.icon('Truck')}<span>${esc(t(x.round || x.resets || x.done.length > 1 ? 'swp_on' : 'swp_go'))}<small>${esc(t('swp_go_s', { a: SWEEP_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'sweep', dir: -1 }))}">${esc(t('swp_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
