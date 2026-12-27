// Spieleabend: Wohnzimmer mit Gast und „Vier gewinnt“ (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { FOUR_H, FOUR_STAB, FOUR_W, fourBoard, fourFree } from '../sim/four';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const FOUR_FILM = 54; // Platz in FILMS (main.ts)
/** drop: so viele der letzten Züge fallen gerade; line: gewonnene Reihe; n: Ergebnis wie im Spielstand */
export interface FourShot { what: 'door' | 'play' | 'line' | 'end'; moves?: readonly number[]; drop?: number; line?: readonly number[]; own: Land; foe: Land; face: { name: string; trait: string; level: number }; n?: number }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (x: number, y: number, k: number, mood: number) => void }
const CW = 55, CH = 54, X0 = 392, X1 = 300, Y0 = 102, CHIP = ['#e2483c', '#f5c23a'], RIM = ['#a82c24', '#c48f1c'];
export const fourSpot = (x: number): [number, number, number, number] => [X0 + x * CW, Y0 - 34, CW, CH * FOUR_H + 40];
function chip(c: Ctx, who: number, x: number, y: number, r: number): void { oval(c, RIM[who], x, y, r); oval(c, CHIP[who], x, y - 1, r * 0.88); c.strokeStyle = RIM[who]; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y - 1, r * 0.55, 0, 7); c.stroke(); oval(c, 'rgba(255,255,255,.4)', x - r * 0.35, y - r * 0.45, r * 0.22, r * 0.13, -0.6); }
/** Wie weit ein Stein nach q Sekunden gefallen ist: fällt, hüpft einmal nach */
const fall = (q: number, rows: number): number => { const d = 0.1 + 0.06 * rows, z = q / d; if (z <= 0) return 0; if (z < 1) return z * z; const u = (z - 1) / 0.5; return u < 1 ? 1 - 0.09 * 4 * u * (1 - u) : 1; };
function board(c: Ctx, s: FourShot, x0: number, t: number, b: number, ask: boolean): void {
  const moves = s.moves ?? [], old = moves.slice(0, moves.length - (s.drop ?? 0)), now = fourBoard(moves), was = fourBoard(old), H = CH * FOUR_H, W = CW * FOUR_W;
  for (const d of [0, W]) box(c, '#1d3f8a', x0 + d - 10, Y0 - 6, 20, H + 34, 5); box(c, 'rgba(0,0,0,.3)', x0 - 34, Y0 + H + 22, W + 68, 12, 6); box(c, '#1d3f8a', x0 - 34, Y0 + H + 14, 48, 14, 5); box(c, '#1d3f8a', x0 + W - 14, Y0 + H + 14, 48, 14, 5); box(c, '#132a5e', x0, Y0, W, H, 4);
  for (let i = 0; i < now.length; i++) if (now[i]) { const col = i % FOUR_W, row = Math.floor(i / FOUR_W), fresh = !was[i], start = fresh && now[i] === 2 && (s.drop ?? 0) > 1 ? 0.75 : 0.05, q = fresh ? fall(b - start, FOUR_H - row) : 1, y = Y0 + H - (row + 0.5) * CH, from = Y0 - 30; if (fresh && b < start) continue; chip(c, now[i] - 1, x0 + (col + 0.5) * CW, from + (y - from) * q, 22.5); }
  // Blauer Rahmen mit Löchern davor
  c.fillStyle = '#2f62c8'; c.beginPath(); c.roundRect(x0 - 4, Y0 - 4, W + 8, H + 8, 8); for (let r = 0; r < FOUR_H; r++) for (let k = 0; k < FOUR_W; k++) { c.moveTo(x0 + (k + 0.5) * CW + 20.5, Y0 + (r + 0.5) * CH); c.arc(x0 + (k + 0.5) * CW, Y0 + (r + 0.5) * CH, 20.5, 0, 7, true); } c.fill('evenodd'); c.strokeStyle = 'rgba(12,28,70,.55)'; c.lineWidth = 2.4; for (let r = 0; r < FOUR_H; r++) for (let k = 0; k < FOUR_W; k++) { c.beginPath(); c.arc(x0 + (k + 0.5) * CW, Y0 + (r + 0.5) * CH, 20.5, 0, 7); c.stroke(); } box(c, 'rgba(255,255,255,.18)', x0 + 4, Y0 - 1, W - 8, 4, 2);
  if (s.line) { const p = 0.5 + 0.5 * Math.sin(t * 7); for (const i of s.line) { const x = x0 + ((i % FOUR_W) + 0.5) * CW, y = Y0 + H - (Math.floor(i / FOUR_W) + 0.5) * CH; c.strokeStyle = `rgba(255,255,255,${0.65 + 0.35 * p})`; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 21 + 3 * p, 0, 7); c.stroke(); } }
  if (ask) for (const k of fourFree(now)) { const x = x0 + (k + 0.5) * CW, y = Y0 - 21 - 4 * Math.abs(Math.sin(t * 3 + k * 0.4)); c.fillStyle = CHIP[0]; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x + 9, y - 6); c.lineTo(x, y + 7); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.6; c.stroke(); }
}
function room(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 400); g.addColorStop(0, '#4a2f3c'); g.addColorStop(1, '#7a4a44'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 520); for (let i = 0; i < 14; i++) box(c, 'rgba(255,220,180,.045)', -50 + i * 82, -60, 40, 520, 0);
  box(c, '#5a3a24', 60, 40, 150, 190, 5); box(c, '#141c3a', 70, 50, 130, 170, 2); for (let i = 0; i < 12; i++) oval(c, 'rgba(255,255,255,.7)', 78 + ((i * 47) % 116), 58 + ((i * 29) % 90), 1.6); oval(c, '#f4efd2', 160, 88, 15); oval(c, '#141c3a', 167, 83, 13); line(c, '#5a3a24', 6, 135, 50, 135, 220); line(c, '#5a3a24', 6, 70, 135, 200, 135);
  box(c, '#5a3a24', 838, 46, 140, 330, 4); for (let r = 0; r < 4; r++) { box(c, '#2f1d14', 846, 56 + r * 80, 124, 70, 2); for (let i = 0; i < 9; i++) { const h = 40 + ((i * 23 + r * 17) % 22); box(c, ['#c0503f', '#3f7a8a', '#d9a640', '#5f8f58', '#8a5a94'][(i + r * 2) % 5], 850 + i * 13, 126 + r * 80 - h, 11, h, 1); } }
  glow(c, `rgba(255,205,120,${0.42 + 0.03 * Math.sin(t * 2)})`, 270, 60, 330); c.fillStyle = '#6b4028'; c.fillRect(-60, 440, 1120, 330); box(c, '#8a5636', -60, 434, 1120, 12, 0); for (let i = 0; i < 6; i++) line(c, 'rgba(40,20,10,.25)', 3, -60, 474 + i * 42, 1060, 474 + i * 42);
}
/** Schale mit Knabbereien und zwei Tassen auf dem Tisch */
function snacks(c: Ctx, x: number, y: number, t: number): void { oval(c, 'rgba(0,0,0,.25)', x, y + 20, 52, 9); c.fillStyle = '#e8edf2'; c.beginPath(); c.ellipse(x, y, 44, 24, 0, 0, Math.PI); c.fill(); for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#d89a4a' : '#e8b868', x - 32 + i * 8, y - 3 - (i % 3) * 5, 8, 5, i); for (const d of [-1, 1]) { const u = x + d * 78; box(c, d < 0 ? CHIP[0] : CHIP[1], u - 13, y - 14, 26, 30, 5); oval(c, '#5a3420', u, y - 13, 12, 4); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(u, y - 22); c.quadraticCurveTo(u + 7 * Math.sin(t * 2 + d), y - 32, u, y - 42); c.stroke(); } }
export function drawFour(c: Ctx, s: FourShot, t: number, b: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; room(c, t);
  if (s.what === 'play') { k.bust(214, 128, 1.95, 0.25); box(c, '#5a3a24', 212, 296, 168, 76, 8); k.flag(s.foe, 262, 304, 66, 42); chip(c, 1, 240, 326, 13); chip(c, 1, 350, 326, 13); c.fillStyle = '#ffe9c8'; label(c, s.face.name, 296, 360, 158, 14); snacks(c, 292, 408, t); board(c, s, X0, t, b, true); }
  else if (s.what === 'line') board(c, s, X1, t, b, false);
  else {
    const end = s.what === 'end', n = s.n ?? 3; k.bust(500 - 42 * 3.1, 96, 3.1, end ? (n === 1 ? 0.9 : 0.55) : 0.5); for (const [l, x] of [[s.own, 316], [s.foe, 602]] as const) { line(c, '#c9a45a', 5, x + (x < 500 ? 0 : 82), 170, x + (x < 500 ? 0 : 82), 372); k.flag(l, x + (x < 500 ? 3 : -1), 176, 80, 52); }
    box(c, '#8a5636', 240, 372, 520, 26, 6); box(c, '#5a3420', 262, 398, 476, 260, 0); snacks(c, 392, 350, t);
    if (end) { c.save(); c.translate(585, 330); c.scale(0.8, 0.8); box(c, '#2f62c8', -52, -44, 104, 84, 6); for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) oval(c, r + q > 3 && (q * 3 + r) % 5 ? CHIP[(q + r) % 2] : '#132a5e', -40 + q * 20, -34 + r * 20, 7.5); c.restore(); if (n > 1) for (let i = 0; i < 46; i++) { const q = (t * 0.22 + i * 0.137) % 1; box(c, ['#e2483c', '#f5c23a', '#4a9be0', '#7ac06a'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 580 * q, 8, 12, 2); } }
    else { box(c, '#e8edf2', 536, 316, 112, 56, 5); box(c, '#2f62c8', 541, 321, 102, 46, 3); for (let i = 0; i < 4; i++) chip(c, i % 2, 560 + i * 21, 344, 9); }
  }
  c.restore();
}
function label(c: Ctx, s: string, x: number, y: number, w: number, z: number): void { c.font = `700 ${z}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y, w); }
export function fourCard(c: WinCtx): string {
  const { s, esc } = c, x = s.four!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('fourrow', 'play:four', x.foe)}<b>${esc(t('vg_t'))}</b><p>${esc(t('vg_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${FOUR_FILM}">${c.icon('Play')}<span>${esc(t(x.moves.length ? 'vg_on' : 'vg_go'))}<small>${esc(t('vg_go_s', { a: FOUR_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'four', x: -1 }))}">${esc(t('vg_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
