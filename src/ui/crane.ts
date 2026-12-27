// Schlussstein: Kran über der Baustelle, darunter wächst das Denkmal Stein um Stein (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { figure } from './folk';
import { CRANE_MISSES, CRANE_ROWS, CRANE_STAB, CRANE_SWING, CRANE_WIDE } from '../sim/crane';
import type { CraneJob } from '../sim/types';
import { wideArt } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CRANE_FILM = 30; // Platz in FILMS (main.ts)
/** clock.v: Lage des schwingenden Steins, schreibt der Zeichner; at, w: der eben losgelassene Stein; hit: genau, daneben oder dazwischen */
export interface CraneShot { rows: CraneJob['rows']; miss: number; what: 'swing' | 'drop' | 'end'; clock?: { v: number }; at?: number; w?: number; hit?: 'perfect' | 'ok' | 'miss'; n?: number; color: readonly number[] }
const H = 35, BASE = 330, INK = '#0b1220', GOLD = '#ffd36b', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070'], CO = ['#4a769c', '#b87038', '#735484', '#a84c3e'], PERIOD = [4.4, 4, 3.6, 3.2, 2.9];
/** Gleichmäßig hin und her, je Stein etwas schneller. */
export const swing = (row: number, b: number): number => { const p = (b / PERIOD[Math.min(row, 4)] + (row % 2 ? 0.5 : 0)) % 1; return Math.round(CRANE_SWING * (p < 0.5 ? 4 * p - 1 : 3 - 4 * p)); };
function stone(c: Ctx, x: number, y: number, w: number, i: number, r = 0): void { c.save(); c.translate(x, y); c.rotate(r); box(c, ['#e9e1cf', '#dcd2bc'][i % 2], -w / 2, -H, w, H - 1, 4); box(c, 'rgba(255,255,255,.5)', -w / 2 + 3, -H + 3, w - 6, 5, 2); box(c, 'rgba(120,96,60,.28)', -w / 2, -9, w, 8, 3); box(c, '#d8a53a', -w / 2, -H + 14, w, 9, 1); for (let a = -w / 2 + 14; a < w / 2 - 8; a += 24) oval(c, '#fff0b8', a, -H + 18.5, 2.6); c.restore(); }
function man(c: Ctx, x: number, y: number, k: number, i: number, up: number, helmet: boolean): void { figure(c, x, y, 0.86 * k, { coat: helmet ? '#c07038' : CO[i % 4], skin: SK[i % 4], hair: HA[i % 4], up, i, helmet }); }
export function drawCrane(c: Ctx, s: CraneShot, t: number, b: number): void {
  const end = s.what === 'end', n = s.n ?? 0, eve = end; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, eve ? '#1c2350' : '#6fb6dc'); g.addColorStop(1, eve ? '#e08a5a' : '#f3ead0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460);
  if (eve) for (let i = 0; i < 24; i++) oval(c, `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 2 + i)})`, (i * 173) % 1000, (i * 61) % 190, 1.6); else for (const [a, d, k] of [[140, 90, 1], [420, 60, 0.7], [860, 110, 1.1]]) { const q = a + 10 * Math.sin(t * 0.2 + a); oval(c, 'rgba(255,255,255,.8)', q, d, 46 * k, 15 * k); oval(c, 'rgba(255,255,255,.8)', q + 16, d - 12, 25 * k, 17 * k); }
  for (let i = 0; i < 14; i++) { const x = -40 + i * 78, h = 70 + ((i * 53) % 90); box(c, eve ? '#3a2f56' : ['#c9d6dc', '#bccad2', '#d3dbd8'][i % 3], x, 328 - h, 70, h + 10, 3); for (let k = 0; k < 6; k++) box(c, eve ? (((i + k) % 3) ? '#ffd98a' : '#5a4a70') : '#e9f1f4', x + 10 + (k % 3) * 19, 340 - h + Math.floor(k / 3) * 24, 11, 14, 1); }
  c.fillStyle = eve ? '#4a4a3c' : '#c8a878'; c.fillRect(-60, 322, 1120, 400); oval(c, eve ? '#5a5846' : '#d8bb8c', 500, 356, 380, 34);
  // Kran: Mast links, Ausleger quer, Laufkatze über dem Stein
  const cx0 = s.rows.at(-1)?.[0] ?? 0, top = s.rows.length, live = s.what === 'swing', px = live ? swing(top, b) : s.at ?? cx0; if (live && s.clock) s.clock.v = px;
  if (!end) { for (const [x1, x2] of [[214, 240]]) { line(c, '#e0a02a', 6, x1, 358, x1, 20); line(c, '#e0a02a', 6, x2, 358, x2, 20); for (let y = 30; y < 340; y += 26) line(c, '#c98a1c', 3, x1, y, x2, y + 26); } line(c, '#e0a02a', 6, 180, 52, 760, 52); line(c, '#e0a02a', 5, 200, 72, 750, 72); for (let x = 200; x < 750; x += 24) line(c, '#c98a1c', 2.6, x, 72, x + 12, 52); box(c, '#5a626a', 170, 52, 34, 40, 4); box(c, '#3f78b0', 208, 74, 40, 36, 4); box(c, '#cfeaf6', 214, 80, 22, 18, 2); oval(c, SK[2], 226, 92, 6, 7);
    const kx = 500 + px; box(c, INK, kx - 16, 68, 32, 12, 3); const y = live ? 140 : 100; line(c, '#33383e', 2.6, kx, 80, kx, y - H - 14); if (live) { const w = s.w ?? CRANE_WIDE; line(c, '#33383e', 2.4, kx, y - H - 14, kx - w * 0.36, y - H); line(c, '#33383e', 2.4, kx, y - H - 14, kx + w * 0.36, y - H); stone(c, kx, y, w, top); c.setLineDash([4, 8]); line(c, 'rgba(40,50,70,.35)', 2, kx, y + 4, kx, BASE - top * H - 4); c.setLineDash([]); } else oval(c, '#33383e', kx, y - H - 10, 5, 7); }
  // Sockel und Steine
  box(c, '#8a8478', 500 - 138, BASE + 14, 276, 18, 4); box(c, '#a8a294', 500 - 118, BASE, 236, 16, 4); const drop = s.what === 'drop', fall = drop ? ease(b, 0, 0.32) : 1, last = s.rows.length - 1;
  s.rows.forEach(([x, w], i) => { if (drop && i === last && s.hit !== 'miss') { const y = 140 + (BASE - i * H - 140) * fall * fall; if (fall < 1) { stone(c, 500 + (s.at ?? x), y, s.w ?? w, i); return; } stone(c, 500 + x, BASE - i * H, w, i);
      const cut = (s.w ?? w) - w; if (cut > 0) { const d = Math.sign((s.at ?? 0) - x) || 1, u = Math.max(0, b - 0.32); stone(c, 500 + x + d * (w / 2 + cut / 2 + 50 * u), BASE - i * H + 420 * u * u, cut, i, d * u * 2.2); } if (s.hit === 'perfect' && b < 1.3) { glow(c, `rgba(255,226,130,${0.8 * (1 - ease(b, 0.4, 1.3))})`, 500 + x, BASE - i * H - 20, 150); for (let k = 0; k < 10; k++) { const a = k * 0.63, r = 40 + 90 * ease(b, 0.32, 1); oval(c, GOLD, 500 + x + r * 1.4 * Math.cos(a), BASE - i * H - 20 + r * 0.6 * Math.sin(a), 4 * (1 - ease(b, 0.6, 1.3))); } } return; } stone(c, 500 + x, BASE - i * H, w, i); });
  if (s.hit === 'miss' && drop) { const u = Math.max(0, b), d = Math.sign((s.at ?? 0) - cx0) || 1, y = Math.min(366, 140 + 520 * u * u); stone(c, 500 + (s.at ?? 0) + d * 26 * u, y, s.w ?? CRANE_WIDE, top, y < 366 ? d * u * 0.5 : d * 0.3); if (y >= 366) for (let k = 0; k < 7; k++) { const q = ease(b, 0.7, 1.7); oval(c, `rgba(190,160,110,${0.7 * (1 - q)})`, 500 + (s.at ?? 0) + (k - 3) * 38 * (0.6 + q), 360 - 22 * q, 18 + 14 * q); } }
  if (end) { const [x, w] = s.rows.at(-1) ?? [0, CRANE_WIDE], y = BASE - s.rows.length * H, u = ease(b, 0, 0.7); if (n) { glow(c, 'rgba(255,220,120,.6)', 500 + x, y - 34, 130); c.save(); c.translate(500 + x, y - 34 - 60 * (1 - u)); c.scale(0.9 + 0.1 * Math.sin(t * 2), 1); c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 33, a = -1.571 + i * 0.628; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.fill(); c.restore(); } else { box(c, '#8a929a', 500 + x - 5, y - 40, 10, 40, 2); c.fillStyle = `rgb(${s.color.join()})`; c.beginPath(); c.moveTo(500 + x + 5, y - 40); c.quadraticCurveTo(500 + x + 30, y - 46 + 4 * Math.sin(t * 4), 500 + x + Math.min(60, w), y - 28); c.lineTo(500 + x + 5, y - 14); c.fill(); }
    for (let i = 0; i < n * 2; i++) { const q = (t * 0.45 + i * 0.37) % 1, fx = 250 + ((i * 211) % 520), fy = 90 + ((i * 67) % 90); if (q < 0.3) line(c, 'rgba(255,230,160,.7)', 3, fx, 320 - (320 - fy) * (q / 0.3), fx, 332 - (360 - fy) * (q / 0.3)); else for (let k = 0; k < 12; k++) { const r = 66 * ease(q, 0.3, 0.8), a = k * 0.524; c.globalAlpha = 1 - ease(q, 0.6, 1); oval(c, [GOLD, '#7fe08a', '#ff8a7a', '#8ac8ff'][i % 4], fx + r * Math.cos(a), fy + r * Math.sin(a) + 14 * q, 3.6); c.globalAlpha = 1; } } }
  // Leute auf der Baustelle; zum Schluss kommt die ganze Stadt
  const glad = end || s.hit === 'perfect'; for (const [x, i] of [[278, 0], [316, 1], [762, 2]] as const) man(c, x, 392 - (glad ? 7 * Math.abs(Math.sin(t * 6 + i)) : 0), 1, i, glad ? 1 : 0.25 + 0.1 * Math.sin(t * 3 + i), true);
  for (let i = 0; i < 13; i++) man(c, 60 + i * 74, 500 + (i % 2) * 26 - (glad ? 8 * Math.abs(Math.sin(t * 5 + i)) : 0), 1.05, i, glad ? 0.9 : 0.1 + 0.1 * Math.sin(t * 2 + i), false);
  if (!end) { for (let x = -40; x < 1050; x += 60) box(c, '#8a6a42', x, 462, 9, 84, 2); for (let i = 0; i < 2; i++) box(c, i ? '#b98a54' : '#c99a60', -60, 480 + i * 30, 1120, 13, 2); }
  if (!end) for (let i = 0; i < CRANE_MISSES; i++) { const x = 700 + i * 26, on = i < CRANE_MISSES - s.miss; box(c, on ? '#e9e1cf' : 'rgba(20,28,44,.35)', x - 10, 110, 20, 15, 3); if (on) box(c, '#d8a53a', x - 10, 115, 20, 4, 0); }
  if (!end) for (let i = 0; i < CRANE_ROWS; i++) { const y = BASE - i * H - 20, on = i < s.rows.length; oval(c, INK, 766, y, 9); oval(c, on ? '#7fe08a' : '#5a6478', 766, y, 6.5); }
  c.restore();
}
export function craneCard(c: WinCtx): string {
  const { s, esc } = c, x = s.crane!, w = { w: t('wo_' + x.id) };
  return `<div class="offer dilemma waraim" role="dialog">${wideArt(x.id)}<b>${esc(t('crn_t'))}</b><p>${esc(t('crn_in', w))}</p><div class="aims"><button data-a="film" data-v="${CRANE_FILM}">${c.icon('Building2')}<span>${esc(t(x.rows.length || x.miss ? 'crn_on' : 'crn_go'))}<small>${esc(t('crn_go_s', { a: CRANE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'crane', at: null }))}">${esc(t('crn_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
