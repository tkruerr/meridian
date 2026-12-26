// Erfinderwerkstatt: oben die Zahnradkette vom Motor zur Maschine, unten sechs lose Räder (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { COG_MOTOR, COG_N, COG_PAY, COG_R, cogOrder } from '../sim/cogs';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const COG_FILM = 41; // Platz in FILMS (main.ts)
/** put: eben aufgesetztes Rad, ok: es passt */
export interface CogShot { what: 'bench' | 'end'; seed: number; step: number; put?: number; ok?: boolean; bad?: readonly number[]; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', STEEL = '#c3ccd6', TINT = ['#e2604a', '#f0a03a', '#4fa078', '#3f78b0', '#8d5aa8', '#c98a4a'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'];
const TRAY = 338;
/** Mitte jedes losen Rads auf der Werkbank */
export const cogTray = (i: number): number => { let x = 222; for (let k = 0; k < i; k++) x += 2 * COG_R[k] + 11; return x + COG_R[i]; };
export const cogSpot = (i: number): [number, number, number, number] => [cogTray(i) - COG_R[i] - 5, TRAY - 64, 2 * COG_R[i] + 10, 128];
/** Achsen vom Motor an; der Abstand zweier Achsen ist genau die Summe der Radien. */
export function cogPegs(seed: number): [number, number, number][] {
  const rs = [COG_MOTOR, ...cogOrder(seed).slice(0, COG_N).map((i) => COG_R[i])], out: [number, number, number][] = []; let x = 0, y = 0;
  rs.forEach((r, i) => { if (i) { const d = rs[i - 1] + r, a = i % 2 ? 0.34 : -0.34; x += d * Math.cos(a); y += d * Math.sin(a); } out.push([x, y, r]); });
  const top = Math.min(...out.map((p) => p[1] - p[2])), low = Math.max(...out.map((p) => p[1] + p[2])), w = out.at(-1)![0], dx = 500 - w / 2, dy = 158 - (top + low) / 2; return out.map(([a, b, r]) => [a + dx, b + dy, r]);
}
/** Zähne wachsen mit dem Umfang, so greifen alle Räder ineinander. */
function cog(c: Ctx, x: number, y: number, r: number, a: number, f: string, dim = 1): void {
  const n = Math.round(r / 2), R = r + 3.5, q = r - 4.5; c.save(); c.globalAlpha *= dim; c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n; i++) { const p = (i * 2 * Math.PI) / n, w = Math.PI / n; for (const [k, v] of [[-0.95, q], [-0.45, R], [0.45, R], [0.95, q]]) c.lineTo(v * Math.cos(p + k * w), v * Math.sin(p + k * w)); } c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(11,18,32,.55)'; c.lineWidth = 2; c.stroke();
  oval(c, 'rgba(255,255,255,.2)', 0, 0, r * 0.7); oval(c, f, 0, 0, r * 0.56); if (r > 28) for (let i = 0; i < 4; i++) oval(c, 'rgba(11,18,32,.35)', r * 0.4 * Math.cos(i * 1.571 + 0.78), r * 0.4 * Math.sin(i * 1.571 + 0.78), r * 0.12); oval(c, INK, 0, 0, 7); oval(c, STEEL, 0, 0, 4.5); c.restore();
}
function person(c: Ctx, x: number, y: number, k: number, i: number, coat: string, up: number): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, coat, -20, -48, 40, 110, 10); line(c, SK[i % 4], 7, 18, -40, 32, -40 - 28 * up); oval(c, SK[i % 4], 0, -66, 15, 17); c.fillStyle = HA[i % 4]; c.beginPath(); c.ellipse(0, -70, 16.5, 12, 0, Math.PI, 0); c.fill(); for (const d of [-5.5, 5.5]) oval(c, INK, d, -65, 2); c.strokeStyle = '#7a3a2a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -60, 5.5, 0.3, 2.8); c.stroke(); c.restore(); }
export function drawCogs(c: Ctx, s: CogShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') show(c, s, t, b); else bench(c, s, t, b); c.restore(); }
function bench(c: Ctx, s: CogShot, t: number, b: number): void {
  const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#2f4a5c'); g.addColorStop(1, '#3f6274'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 340); for (let i = 0; i < 16; i++) line(c, 'rgba(255,255,255,.05)', 2, -40 + i * 70, -60, -40 + i * 70, 270); glow(c, 'rgba(255,226,150,.35)', 500, 40, 420); box(c, '#55788a', 176, 40, 648, 226, 18); box(c, '#4a6b7c', 186, 50, 628, 206, 14); for (const [x, y] of [[194, 58], [806, 58], [194, 248], [806, 248]]) oval(c, STEEL, x, y, 5);
  const pegs = cogPegs(s.seed), l = cogOrder(s.seed), on = s.ok ? s.step - 1 : s.step, spin = (i: number): number => (i % 2 ? -1 : 1) * ((t * 44) / pegs[i][2]) + (i % 2 ? Math.PI / Math.round(pegs[i][2] / 2) : 0), fly = s.put === undefined ? 1 : ease(b, 0, 0.45);
  const [mx, my] = pegs[0], [ex, ey, er] = pegs[COG_N]; box(c, '#d9604a', mx - 74, my - 22, 50, 44, 6); for (let i = 0; i < 4; i++) line(c, '#a8402e', 3, mx - 66 + i * 11, my - 16, mx - 66 + i * 11, my + 16); box(c, STEEL, mx - 26, my - 5, 26, 10, 2);
  box(c, STEEL, ex, ey - 5, er + 26, 10, 2); const done = s.step === COG_N && fly >= 1; glow(c, done ? 'rgba(255,220,110,.9)' : 'rgba(0,0,0,0)', ex + er + 38, ey - 12, 70); oval(c, done ? '#ffe98a' : '#8fa4ae', ex + er + 38, ey - 14, 17); box(c, '#8a93a2', ex + er + 29, ey + 1, 18, 13, 3);
  pegs.forEach(([x, y, r], i) => { if (i > on) { const next = i === s.step + 1 && !s.ok || i === s.step + 1; oval(c, INK, x, y, 8); oval(c, next ? GOLD : STEEL, x, y, 5.5); if (next && fly >= 1) { c.strokeStyle = `rgba(255,211,107,${0.5 + 0.4 * Math.sin(t * 5)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 14 + 3 * Math.sin(t * 5), 0, 7); c.stroke(); } } else cog(c, x, y, r, spin(i), i ? TINT[l[i - 1]] : '#dfe3ea'); });
  // Werkbank mit den losen Rädern
  box(c, '#a8713f', -60, 268, 1120, 500, 0); box(c, '#c98f56', -60, 268, 1120, 12, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(60,30,10,.16)', 3, -60, 300 + i * 44, 1060, 304 + i * 44); const used = l.slice(0, on);
  COG_R.forEach((r, i) => { const x = cogTray(i); oval(c, 'rgba(40,20,8,.25)', x, TRAY + 3, r + 4); if (used.includes(i) || i === s.put) return; cog(c, x, TRAY, r, 0.1 * i, TINT[i], s.bad?.includes(i) ? 0.35 : 1); });
  if (s.put !== undefined) { const [px, py, pr] = pegs[s.ok ? s.step : s.step + 1], r = COG_R[s.put], back = s.ok ? 0 : ease(b, 1.5, 2), q = fly - back, x = cogTray(s.put) + (px - cogTray(s.put)) * q, y = TRAY + (py - TRAY) * q, big = r > pr, jam = !s.ok && fly >= 1 && back <= 0; cog(c, x + (jam && big ? 3 * Math.sin(t * 60) : 0), y, r, s.ok ? (fly >= 1 ? spin(s.step) : 0) : 0, TINT[s.put]);
    if (jam && big) for (let k = 0; k < 9; k++) { const p = pegs[s.step], a = k * 0.7 + t * 9, m = (p[2] / (p[2] + r)), ux = p[0] + (px - p[0]) * m, uy = p[1] + (py - p[1]) * m, d = 12 + 22 * ((t * 3 + k * 0.3) % 1); line(c, k % 2 ? GOLD : '#fff', 3, ux + d * 0.5 * Math.cos(a), uy + d * 0.5 * Math.sin(a), ux + d * Math.cos(a), uy + d * Math.sin(a)); }
    if (jam && !big) { const p = pegs[s.step], d = Math.hypot(px - p[0], py - p[1]), ux = (px - p[0]) / d, uy = (py - p[1]) / d, a = p[2] + 4, z = d - r - 4; line(c, '#ff8a7a', 4, p[0] + ux * a, p[1] + uy * a, p[0] + ux * z, p[1] + uy * z); }
    if (s.ok && fly >= 1 && b < 1.4) glow(c, `rgba(255,226,130,${0.7 * (1 - ease(b, 0.6, 1.4))})`, px, py, 90); }
  for (const [x, i, f] of [[270, 0, IVORY], [500, 2, '#5aa7e0'], [730, 1, IVORY]] as const) person(c, x, 540 - (s.ok ? 6 * Math.abs(Math.sin(t * 6 + i)) : 0), 1.3, i, f, s.ok ? 0.9 : 0.1);
}
function show(c: Ctx, s: CogShot, t: number, b: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#7a4a78'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (const [x, a] of [[250, 0.18], [750, -0.18]]) { c.save(); c.translate(x, -40); c.rotate(a + 0.06 * Math.sin(t)); c.fillStyle = 'rgba(255,240,190,.16)'; c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(110, 400); c.lineTo(-110, 400); c.fill(); c.restore(); } box(c, '#8a5a34', -60, 318, 1120, 440, 0); box(c, '#b98a54', -60, 318, 1120, 11, 0); oval(c, 'rgba(0,0,0,.3)', 500, 330, 190, 14);
  // Der Prototyp: eine Pfannkuchenmaschine mit Gesicht
  const j = 2 * Math.sin(t * 14), up = Math.abs(Math.sin(t * 2.6)); c.save(); c.translate(500, 326 + j * 0.4); box(c, '#2f8f8a', -92, -176, 184, 164, 20); box(c, '#3fa9a3', -80, -164, 160, 72, 12); for (const d of [-1, 1]) { oval(c, IVORY, 34 * d, -130, 19); oval(c, INK, 34 * d + 4 * Math.sin(t), -128, 9); box(c, INK, 52 * d - 16, -14, 32, 14, 5); } c.strokeStyle = IVORY; c.lineWidth = 6; c.beginPath(); c.arc(0, -112, 18, 0.3, 2.84); c.stroke(); box(c, INK, -8, -204, 16, 28, 3); oval(c, Math.sin(t * 8) > 0 ? '#ff8a5a' : GOLD, 0, -208, 11);
  cog(c, -38, -48, 27, t * 2, GOLD); cog(c, 14, -52, 25, -t * 2.16 + 0.2, TINT[0]); cog(c, 57, -39, 20, t * 2.7, IVORY); for (const d of [-1, 1]) { line(c, STEEL, 11, 90 * d, -92, 136 * d, -104 - 14 * up); line(c, INK, 7, 128 * d, -104 - 14 * up, 176 * d, -108 - 14 * up); oval(c, '#e8b05a', 158 * d, -114 - 14 * up - 92 * Math.abs(Math.sin(t * 2.6 + (d > 0 ? 0 : 1.2))), 21, 6 + 4 * up, t * 3 * d); } c.restore();
  if (n > 1) for (let i = 0; i < 34; i++) { const q = (t * 0.22 + i * 0.137) % 1; box(c, TINT[i % 6], 60 + ((i * 97) % 880) + 14 * Math.sin(t * 2 + i), -20 + 460 * q, 8, 12, 2); }
  for (let i = 0; i < 11; i++) { const x = 60 + i * 88, y = 478 + (i % 3) * 30 - (n > 1 ? 8 * Math.abs(Math.sin(t * 5 + i)) : 0); person(c, x, y, 1.1, i, ['#5aa7e0', '#e0a03a', '#8d5aa8', '#4fa078', '#d9604a'][i % 5], 0.6 + 0.4 * Math.sin(t * 4 + i)); if (i % 4 === 2 && (t * 0.9 + i * 0.21) % 1 < 0.12) glow(c, 'rgba(255,255,255,.95)', x + 30, y - 78, 70); } if (b < 0.4) { c.globalAlpha = 1 - b / 0.4; box(c, '#fff', -60, -60, 1120, 820, 0); }
}
export function cogCard(c: WinCtx): string {
  const { s, esc } = c, x = s.cogs!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('workshop')}<b>${esc(t('cog_t'))}</b><p>${esc(t('cog_in', { x: t('tech_' + x.tech) }))}</p><div class="aims"><button data-a="film" data-v="${COG_FILM}">${c.icon('Cog')}<span>${esc(t(x.step || x.miss ? 'cog_on' : 'cog_go'))}<small>${esc(t('cog_go_s', { g: c.fmt(Math.max(0, s.stats[s.player].income) * COG_PAY[3]) }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'cogs', at: -1 }))}">${esc(t('cog_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
