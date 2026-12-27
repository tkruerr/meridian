// Brückenbau: Fluss von der Seite, Brückenteile mit Länge zum Antippen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { SPAN_STAB, type SpanRiver } from '../sim/span';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const SPAN_FILM = 57; // Platz in FILMS (main.ts)
/** laid: liegende Teile, fresh: das letzte wird gerade gelegt, slip: dieses Teil ist zu lang, over: Kolonne fährt hinüber */
export interface SpanShot { what: 'camp' | 'river' | 'end'; r?: SpanRiver; laid?: readonly number[]; fresh?: boolean; slip?: number; over?: boolean; own: Land; n?: number }
type Flag = (l: Land, x: number, y: number, w: number, h: number) => void;
const U = 22, BY = 232, SX = 24;
/** Platz eines Teils im Lager: drei oben, zwei unten */
export function spanSpot(r: SpanRiver, i: number): [number, number, number, number] { const row = i < 3 ? [0, 1, 2] : [3, 4], w = row.reduce((a, k) => a + r.parts[k] * U, 0) + (row.length - 1) * SX; let x = 500 - w / 2; for (const k of row) { if (k === i) break; x += r.parts[k] * U + SX; } return [x, i < 3 ? 306 : 362, r.parts[i] * U, 48]; }
function part(c: Ctx, n: number, x: number, y: number, a = 0): void {
  const w = n * U; c.save(); c.translate(x + w / 2, y + 16); c.rotate(a); c.translate(-w / 2, -16); box(c, '#4d5a3c', 1, 12, w - 2, 20, 5); box(c, '#6c7c52', 1, 10, w - 2, 9, 4); box(c, '#b98a52', 1, 0, w - 2, 11, 2); for (let i = 1; i < n; i++) line(c, 'rgba(70,40,16,.55)', 2, i * U, 1, i * U, 10);
  oval(c, '#fff8e4', w / 2, 21, 12); c.fillStyle = '#3a2a1a'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), w / 2, 22); c.restore();
}
function lorry(c: Ctx, x: number, y: number, k: number, l: Land, t: number, go: boolean): void { const col = `rgb(${l.color.map((v) => Math.round(v * 0.5 + 40)).join(',')})`; c.save(); c.translate(x, y + (go ? Math.sin(t * 22) * 0.8 : 0)); c.scale(k, k); box(c, '#5c6a44', -52, -46, 66, 36, 8); for (let i = 0; i < 3; i++) line(c, 'rgba(255,255,255,.16)', 2, -40 + i * 20, -45, -40 + i * 20, -12); box(c, col, 14, -36, 32, 27, 5); box(c, '#bfe0ee', 26, -32, 15, 12, 2); box(c, '#2b2f38', -54, -13, 102, 7, 2); for (const u of [-38, -16, 32]) { oval(c, '#1c1f26', u, -5, 9); oval(c, '#8a94a2', u, -5, 3.6); } box(c, '#fff4c0', 45, -20, 4, 6, 1); c.restore(); }
/** Pionier mit Helm */
function digger(c: Ctx, x: number, y: number, k: number, d: number, t: number, glad = false): void { c.save(); c.translate(x, y); c.scale(k * d, k); line(c, '#3a4152', 7, -5, -18, -6, 0); line(c, '#3a4152', 7, 5, -18, 6, 0); box(c, '#74845a', -12, -46, 24, 30, 7); line(c, '#e08a2c', 4, -10, -30, 10, -30); line(c, '#74845a', 7, 9, -40, 22, glad ? -60 + 3 * Math.sin(t * 8) : -30 + 2 * Math.sin(t * 4)); if (glad) line(c, '#74845a', 7, -9, -40, -22, -60 - 3 * Math.sin(t * 8)); oval(c, '#e9b48c', 1, -56, 11); oval(c, '#22242c', 5, -56, 1.5); c.fillStyle = '#e8a02c'; c.beginPath(); c.arc(0, -59, 12.5, Math.PI, 0); c.fill(); box(c, '#e8a02c', -14, -61, 31, 4, 2); c.restore(); }
function scene(c: Ctx, t: number, l: number, r: number): void {
  const g = c.createLinearGradient(0, -20, 0, 250); g.addColorStop(0, '#5b7fa6'); g.addColorStop(1, '#f0cfa0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 330); glow(c, 'rgba(255,226,160,.6)', 730, 120, 170); oval(c, '#ffe9b8', 730, 120, 24); for (let i = 0; i < 3; i++) for (const [u, v] of [[0, 0], [24, -8], [48, 2]]) oval(c, 'rgba(255,255,255,.55)', ((i * 370 + t * 6) % 1160) - 80 + u, 66 + i * 26 + v, 26, 14);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#6f8f6c' : '#7f9d78'; c.beginPath(); c.ellipse(i * 130 - 10, 236, 110, 44 + (i % 3) * 14, 0, 0, 7); c.fill(); } for (let i = 0; i < 16; i++) { const x = i * 66 - 10; if (x > l - 40 && x < r + 40) continue; box(c, '#4a3524', x - 3, 206, 6, 24, 1); c.fillStyle = '#3f6a48'; c.beginPath(); c.moveTo(x - 17, 212); c.lineTo(x, 164 - (i % 3) * 8); c.lineTo(x + 17, 212); c.fill(); }
  c.fillStyle = '#3f7f9e'; c.fillRect(l - 40, BY + 8, r - l + 80, 60); for (let i = 0; i < 18; i++) { const x = l + ((i * 47 + t * 26) % Math.max(1, r - l)); line(c, 'rgba(255,255,255,.35)', 2.6, x, BY + 26 + (i % 4) * 9, Math.min(r, x + 18), BY + 26 + (i % 4) * 9); }
  for (const d of [-1, 1]) { const e = d < 0 ? l : r; c.fillStyle = '#8a6a44'; c.beginPath(); c.moveTo(e, BY); c.lineTo(e - d * 18, BY + 62); c.lineTo(d < 0 ? -60 : 1060, BY + 62); c.lineTo(d < 0 ? -60 : 1060, BY); c.fill(); box(c, '#6a9450', d < 0 ? -60 : e, BY - 6, d < 0 ? e + 60 : 1060 - e, 12, 3); }
}
export function drawSpan(c: Ctx, s: SpanShot, t: number, b: number, flag: Flag): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what !== 'river') {
    const end = s.what === 'end'; scene(c, t, 330, 670); c.fillStyle = '#3f7f9e'; c.fillRect(-60, BY + 62, 1120, 500); for (let i = 0; i < 26; i++) line(c, 'rgba(255,255,255,.22)', 3, (i * 131 + t * 18) % 1040 - 30, 312 + (i * 37) % 300, (i * 131 + t * 18) % 1040 + 14, 312 + (i * 37) % 300);
    if (end) { for (let i = 0; i < 3; i++) part(c, [6, 5, 5][i], 324 + [0, 6, 11][i] * U, BY - 2); for (let i = 0; i < 3; i++) lorry(c, ((t * 62 + i * 250) % 900) + 40, BY - 3, 1, s.own, t, true); for (const [x, d] of [[318, 1], [690, -1], [724, -1]] as const) digger(c, x, BY - 4, 1, d, t, true); if ((s.n ?? 3) > 1) for (let i = 0; i < 38; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#5ad0a0', '#ffffff'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 480 * q, 8, 11, 2); } }
    else { lorry(c, 236, BY - 3, 0.95, s.own, t, false); digger(c, 304, BY - 4, 1.05, 1, t); line(c, '#c9a45a', 4, 318, BY - 4, 318, 118); flag(s.own, 320, 120, 54, 36); for (let i = 0; i < 2; i++) digger(c, 700 + i * 40, BY - 4, 0.9, -1, t, true); c.fillStyle = '#6a9450'; c.beginPath(); c.ellipse(500, 426, 230, 34, 0, 0, 7); c.fill(); part(c, 7, 322, 376); part(c, 5, 490, 382); part(c, 4, 612, 374); }
    c.restore(); return;
  }
  const r = s.r!, laid = s.laid ?? [], l = 500 - (r.wide * U) / 2, e = 500 + (r.wide * U) / 2; scene(c, t, l, e); c.fillStyle = '#7d9b5a'; c.fillRect(-60, BY + 62, 1120, 480); for (let i = 0; i < 40; i++) line(c, 'rgba(50,80,34,.35)', 2.4, (i * 71) % 1000, 306 + (i * 43) % 260, (i * 71) % 1000 + 5, 298 + (i * 43) % 260);
  for (let i = 0; i <= r.wide; i++) line(c, 'rgba(255,255,255,.55)', i % 5 ? 1.6 : 2.6, l + i * U, BY + 40, l + i * U, BY + (i % 5 ? 47 : 52)); const my = 176; line(c, '#fff8e4', 3, l + 4, my, e - 4, my); for (const [x, d] of [[l + 2, 1], [e - 2, -1]] as const) { line(c, '#fff8e4', 3, x, my, x + 9 * d, my - 7); line(c, '#fff8e4', 3, x, my, x + 9 * d, my + 7); } box(c, '#fff8e4', 474, my - 17, 52, 34, 9); c.fillStyle = '#3a2a1a'; c.font = '800 23px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(r.wide), 500, my + 1);
  let x = l; laid.forEach((k, j) => { const last = s.fresh && j === laid.length - 1, q = last ? ease(b, 0, 0.45) : 1; part(c, r.parts[k], x, BY - 2 - 74 * (1 - q) + (q >= 1 ? 1.2 * Math.sin(t * 2 + j) : 0)); x += r.parts[k] * U; });
  if (s.slip !== undefined) { const n = r.parts[s.slip], q = ease(b, 0.55, 1.5); part(c, n, x - 34 * q, BY - 2 - 46 * (1 - ease(b, 0, 0.45)) + 40 * q + 2 * Math.sin(t * 3) * q, 0.16 * q); if (b > 1.1 && b < 2.6) for (let i = 0; i < 12; i++) { const z = (b - 1.1) / 1.5, a = -Math.PI * ((i + 1) / 13); oval(c, `rgba(225,242,250,${0.9 * (1 - z)})`, x + (n * U) / 2 + Math.cos(a) * 80 * z, BY + 30 + Math.sin(a) * 90 * z + 70 * z * z, 6 * (1 - z * 0.5)); } }
  const go = s.over ? ease(b, 0.6, 3) : 0; for (let i = 0; i < 2; i++) lorry(c, l - 62 - i * 112 + go * (r.wide * U + 330), BY - 4, 0.9, s.own, t, go > 0 && go < 1); digger(c, e + 30, BY - 5, 0.95, -1, t, !!s.over); digger(c, e + 66, BY - 5, 0.9, -1, t + 1, !!s.over);
  if (!s.over && s.slip === undefined) r.parts.forEach((n, i) => { if (laid.includes(i)) return; const [px, py] = spanSpot(r, i); c.fillStyle = 'rgba(40,60,24,.35)'; c.beginPath(); c.ellipse(px + (n * U) / 2, py + 41, (n * U) / 2, 6, 0, 0, 7); c.fill(); part(c, n, px, py + 7); });
  c.restore();
}
export function spanCard(c: WinCtx): string {
  const { s, esc } = c, x = s.span!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('bridge', 'play:span', x.foe)}<b>${esc(t('yb_t'))}</b><p>${esc(t('yb_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${SPAN_FILM}">${c.icon('Truck')}<span>${esc(t(x.round || x.laid.length || x.oops ? 'yb_on' : 'yb_go'))}<small>${esc(t('yb_go_s', { a: SPAN_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'span', pick: -1 }))}">${esc(t('yb_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
