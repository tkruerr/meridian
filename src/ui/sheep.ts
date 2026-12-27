// Schafe auf der Landebahn: Wiese von oben mit Hund, Anhänger und vier Richtungen zum Antippen, davor und danach das Flugzeug (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 430 liegt am Rechner der Text).

import { SHEEP_H, SHEEP_STAB, SHEEP_W, type SheepField } from '../sim/sheep';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SHEEP_FILM = 75; // Platz in FILMS (main.ts)
/** at und from: Feld je Schaf jetzt und vor dem Bellen, -1 im Anhänger; dir: letzte Laufrichtung; can: welche Richtungen gehen */
export interface SheepShot { what: 'start' | 'field' | 'end'; field?: SheepField; at?: readonly number[]; from?: readonly number[]; dir?: number; can?: readonly boolean[]; n?: number }
const C = 56, X0 = 500 - (SHEEP_W * C) / 2, Y0 = 114, BTN = [[272, 226], [728, 226], [500, 77], [500, 375]] as const;
/** Tippfläche für eine Richtung: links, rechts, hoch, runter */
export const sheepSpot = (dir: number): [number, number, number, number] => [BTN[dir][0] - 36, BTN[dir][1] - 36, 72, 72];
const mid = (c: number): [number, number] => [X0 + ((c % SHEEP_W) + 0.5) * C, Y0 + (Math.floor(c / SHEEP_W) + 0.5) * C];
function sheep(c: Ctx, x: number, y: number, k: number, look: number, hop: number, t: number): void {
  c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.2)', 0, 17 * k, 22 * k, 6 * k); c.scale(k * look, k); c.translate(0, -hop);
  for (const [d, q] of [[-10, 0], [-3, 1.5], [6, 3], [12, 4.5]] as const) line(c, '#3a3036', 4, d, 8, d + (hop > 0.5 ? 4 * Math.sin(t * 22 + q) : 0), 18);
  for (const [a, b, r] of [[-13, -2, 9], [-7, -10, 9], [3, -12, 9], [11, -5, 9], [8, 4, 9], [-3, 5, 10], [-11, 4, 8], [0, -3, 13]] as const) oval(c, '#cfc8bd', a, b + 1.5, r); for (const [a, b, r] of [[-13, -3, 8], [-7, -11, 8], [3, -13, 8], [11, -6, 8], [8, 2, 8], [-3, 3, 9], [-11, 2, 7], [0, -4, 13]] as const) oval(c, '#fffaf0', a, b, r);
  oval(c, '#3a3036', 19, -6, 8, 9); line(c, '#3a3036', 5, 13, -13, 9, -8); oval(c, '#fffaf0', 16, -15, 6, 4); oval(c, '#fff', 21, -8, 2.6); oval(c, '#1c181b', 21.8, -8, 1.3); c.restore();
}
function dog(c: Ctx, x: number, y: number, look: number, bark: number): void {
  c.save(); c.translate(x, y); c.scale(look, 1); oval(c, 'rgba(0,0,0,.2)', 0, 21, 24, 5); for (const d of [-13, -7, 7, 12]) line(c, '#fff', 5, d, 8, d, 20); line(c, '#23272f', 7, -17, 0, -28, -10 - 5 * bark); oval(c, '#23272f', 0, 2, 19, 11); oval(c, '#fff', 11, 5, 9, 9);
  c.translate(18, -10); c.rotate(-0.25 * bark); oval(c, '#23272f', 0, 0, 11, 10); oval(c, '#fff', 5, 3, 8, 6); oval(c, '#23272f', 13, 1, 3); line(c, '#23272f', 6, -5, -7, -9, -14); oval(c, '#fff', 3, -3, 2.6); oval(c, '#111', 4, -3, 1.4); if (bark > 0.1) { oval(c, '#c23a3a', 8, 8, 5, 4 * bark); for (const q of [-0.5, 0, 0.5]) line(c, '#fff', 3, 20 + 4 * bark, 2 + 14 * q, 30 + 6 * bark, 2 + 26 * q); } c.restore();
}
function plane(c: Ctx, x: number, y: number, k: number, a: number): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); line(c, '#4a4f58', 6, -40, 24, -40, 42); line(c, '#4a4f58', 6, 110, 24, 110, 42); for (const d of [-46, -32, 110]) oval(c, '#23272f', d, 46, 9);
  c.fillStyle = '#d8402f'; c.beginPath(); c.moveTo(-190, -14); c.lineTo(-222, -82); c.lineTo(-186, -82); c.lineTo(-136, -20); c.fill(); c.fillStyle = '#f6f8fa'; c.beginPath(); c.moveTo(-200, -12); c.quadraticCurveTo(-150, -34, -60, -34); c.lineTo(110, -34); c.quadraticCurveTo(168, -30, 176, 0); c.quadraticCurveTo(168, 26, 110, 28); c.lineTo(-90, 28); c.quadraticCurveTo(-160, 18, -200, -12); c.fill();
  box(c, '#d8402f', -120, 4, 270, 7, 3); c.fillStyle = '#3f7fb0'; c.beginPath(); c.moveTo(126, -28); c.quadraticCurveTo(154, -24, 164, -10); c.lineTo(130, -10); c.fill(); for (let i = 0; i < 9; i++) box(c, '#3f7fb0', -100 + i * 24, -20, 12, 14, 5); c.fillStyle = '#c3ccd5'; c.beginPath(); c.moveTo(20, 10); c.lineTo(-70, 58); c.lineTo(-38, 58); c.lineTo(70, 12); c.fill(); oval(c, '#9aa5b0', 10, 40, 24, 11); c.restore();
}
function air(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#6fb9ea'); g.addColorStop(1, '#e8f5fa'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 340); for (let i = 0; i < 4; i++) { const x = ((i * 300 + t * 7) % 1240) - 120, y = 96 + (i % 2) * 40; for (const [d, r] of [[-26, 14], [0, 22], [28, 15]]) oval(c, 'rgba(255,255,255,.85)', x + d, y, r * 1.4, r * 0.7); }
  c.fillStyle = '#8cc07c'; c.fillRect(-60, 236, 1120, 540); box(c, '#dfe5ea', 736, 128, 30, 110, 3); box(c, '#3f7fb0', 722, 104, 58, 28, 5); box(c, '#d8402f', 730, 96, 42, 9, 3); box(c, '#5c636d', -60, 262, 1120, 96, 0); for (let i = 0; i < 12; i++) box(c, '#fff', i * 100 - 60, 306, 54, 6, 0);
}
function arrow(c: Ctx, dir: number, on: boolean, t: number): void {
  const [x, y] = BTN[dir], k = on ? 1 + 0.04 * Math.sin(t * 4 + dir) : 0.86; c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = on ? 1 : 0.35; oval(c, 'rgba(0,0,0,.25)', 0, 4, 34); oval(c, '#fff6dc', 0, 0, 33); oval(c, '#e08a2c', 0, 0, 28); c.rotate([Math.PI, 0, -Math.PI / 2, Math.PI / 2][dir]); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(18, 0); c.lineTo(0, -16); c.lineTo(0, -6); c.lineTo(-16, -6); c.lineTo(-16, 6); c.lineTo(0, 6); c.lineTo(0, 16); c.fill(); c.restore();
}
function field(c: Ctx, s: SheepShot, t: number, b: number): void {
  const f = s.field!, at = s.at ?? f.sheep, from = s.from ?? at, w = SHEEP_W * C, h = SHEEP_H * C; c.fillStyle = '#7db865'; c.fillRect(-60, -60, 1120, 840); box(c, '#5c636d', -60, -60, 1120, 86, 0); for (let i = 0; i < 12; i++) box(c, '#fff', i * 100 - 60, -4, 54, 6, 0); for (let i = 0; i < 40; i++) { const x = (i * 173) % 1000, y = 60 + ((i * 97) % 420); line(c, '#69a554', 3, x, y, x - 4, y - 9); line(c, '#69a554', 3, x, y, x + 4, y - 9); }
  for (let y = 0; y < SHEEP_H; y++) for (let x = 0; x < SHEEP_W; x++) box(c, (x + y) % 2 ? '#a5d486' : '#98ca79', X0 + x * C, Y0 + y * C, C, C, 0);
  for (const [a, e, q, z] of [[X0, Y0, X0 + w, Y0], [X0, Y0 + h, X0 + w, Y0 + h], [X0, Y0, X0, Y0 + h], [X0 + w, Y0, X0 + w, Y0 + h]] as const) { line(c, '#7a5236', 7, a, e, q, z); line(c, '#b98a5a', 3, a, e - 2, q, z - 2); } for (let i = 0; i <= SHEEP_W; i++) for (const y of [Y0, Y0 + h]) box(c, '#8a6040', X0 + i * C - 4, y - 11, 8, 18, 2); for (let i = 1; i < SHEEP_H; i++) for (const x of [X0, X0 + w]) box(c, '#8a6040', x - 4, Y0 + i * C - 11, 8, 18, 2);
  const [gx, gy] = mid(f.gate), home = at.filter((v) => v < 0).length; box(c, '#5a3a24', gx - 26, gy - 26, 52, 52, 6); box(c, '#e0b04a', gx - 24, gy - 24, 48, 48, 4); for (let i = 0; i < 9; i++) line(c, '#c8942e', 2, gx - 20 + ((i * 17) % 40), gy - 18 + ((i * 11) % 36), gx - 12 + ((i * 17) % 40), gy - 14 + ((i * 11) % 36)); for (const [x, y] of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) oval(c, '#d8402f', gx + x, gy + y, 6); c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3); c.strokeStyle = '#ffe680'; c.lineWidth = 4; c.strokeRect(gx - 28, gy - 28, 56, 56); c.restore();
  f.rocks.forEach((r, i) => { const [x, y] = mid(r); oval(c, 'rgba(0,0,0,.2)', x, y + 20, 25, 7); if (i % 3 === 0) { box(c, '#c8503a', x - 21, y - 13, 42, 33, 5); box(c, '#8c3426', x - 21, y - 1, 42, 5, 0); c.strokeStyle = '#5a2a20'; c.lineWidth = 4; c.strokeRect(x - 8, y - 21, 16, 8); } else if (i % 3 === 1) { oval(c, '#8a929c', x, y + 4, 24, 18); oval(c, '#aab2bc', x - 4, y - 2, 17, 11); } else { box(c, '#7a5236', x - 5, y, 10, 20, 2); oval(c, '#3f8a48', x, y - 6, 23, 20); oval(c, '#5aa85e', x - 5, y - 12, 13, 10); } });
  const q = s.dir === undefined ? 1 : ease(b, 0.25, 0.95), dir = s.dir ?? 1, look = dir === 0 ? -1 : 1;
  from.forEach((a, i) => { if (a < 0) return; const [x, y] = mid(a), [u, v] = at[i] < 0 ? [gx, gy] : mid(at[i]), move = a !== at[i] && q < 1; if (at[i] < 0 && q >= 1) return; sheep(c, x + (u - x) * q, y + (v - y) * q - 2, at[i] < 0 ? 1.05 - 0.35 * q : 1.05, i % 2 && s.dir === undefined ? -1 : look, move ? 6 * Math.abs(Math.sin(t * 16 + i)) : 0, t + i); });
  for (let i = 0; i < home; i++) if (from[at.findIndex((v, k) => v < 0 && at.slice(0, k).filter((z) => z < 0).length === i)] < 0 || q >= 1) sheep(c, gx - 11 + i * 11, gy - 8 + (i % 2) * 13, 0.62, i % 2 ? -1 : 1, 0, t);
  for (let d = 0; d < 4; d++) arrow(c, d, s.can?.[d] ?? false, t); const back = s.dir === undefined ? 0 : [1, 0, 3, 2][s.dir], [bx, by] = BTN[back], bark = s.dir === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, b / 0.5) * Math.PI)); dog(c, bx + (back === 0 ? -4 : back === 1 ? 4 : back === 2 ? 78 : 78), by + (back < 2 ? 66 : 0), back === 1 || back === 2 ? (back === 1 ? -1 : 1) : 1, bark);
}
export function drawSheep(c: Ctx, s: SheepShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'field') field(c, s, t, b);
  else {
    air(c, t); const end = s.what === 'end', n = s.n ?? 0, q = ease(b, 0.6, 4); if (end) plane(c, 420 + 260 * q, 262 - 130 * q, 1, -0.2 * ease(b, 0.6, 1.8)); else plane(c, 400, 262, 1, 0);
    if (end) { box(c, '#5a3a24', 330, 372, 190, 44, 5); for (const x of [366, 484]) { oval(c, '#23272f', x, 420, 17); oval(c, '#c9d0d8', x, 420, 7); } for (let i = 0; i < 5; i++) sheep(c, 356 + i * 34, 356 - (i % 2) * 5, 1, i % 2 ? -1 : 1, 0, t + i); for (let i = 0; i < 5; i++) line(c, '#8a6040', 6, 334 + i * 45, 346, 334 + i * 45, 378); line(c, '#8a6040', 6, 332, 358, 518, 358); child(c, 590, 420, 1.15, 1, t, 'glad'); child(c, 652, 424, 1.05, 3, t + 1, n > 1 ? 'glad' : 'calm'); dog(c, 300, 404, 1, Math.max(0, Math.sin(t * 5)) * 0.8); }
    else { for (const [x, y, k, l] of [[640, 306, 1.5, -1], [700, 338, 1.7, -1], [592, 346, 1.6, 1], [330, 380, 1.5, 1], [660, 392, 1.8, -1]] as const) sheep(c, x, y, k, l, 0, t); child(c, 420, 424, 1.2, 2, t, 'ask'); dog(c, 500, 404, 1, Math.max(0, Math.sin(t * 3)) * 0.8); }
  }
  c.restore();
}
export function sheepCard(c: WinCtx): string {
  const { s, esc } = c, x = s.sheep!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('runway', 'play:sheep')}<b>${esc(say('shp_t'))}</b><p>${esc(say('shp_in'))}</p><div class="aims"><button data-a="film" data-v="${SHEEP_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.barks.length ? 'shp_on' : 'shp_go'))}<small>${esc(say('shp_go_s', { a: SHEEP_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'sheep', dir: -1 }))}">${esc(say('shp_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
