// Der Staatsball im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): der Saal schräg von oben, 12 mal 7 Felder Parkett,
// vorn in der Schlange du mit Partyhut, hinter dir die Gäste. Zwischen zwei Schritten gleiten alle von ihrem alten auf ihr neues Feld.

import { CONGA_H, CONGA_STAB, CONGA_W, congaHall, type Hall, type Tile } from '../sim/conga';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CONGA_FILM = 107; // Platz in FILMS (main.ts)
/** was: Saal vor diesem Schritt; from: Sekunden, die in diesem Schritt schon vorbei sind; pace: Länge des Schritts; n: Ergebnis am Ende */
export interface CongaShot { what: 'scene' | 'dance' | 'end'; hall?: Hall; was?: Hall; from?: number; pace?: number; clock?: { v: number }; n?: number; turn?: number }
const CELL = 42, X0 = 500 - (CELL * CONGA_W) / 2, Y0 = 82, COAT = ['#ff8a5c', '#7cc4f4', '#ffd05c', '#a8dc8c', '#e8a0d8', '#8ce0d4', '#ff9ab0', '#b8a8f8'], SKIN = ['#f0c8a0', '#c89068', '#8a5a3c', '#e0b088', '#f4d4b4'], HAIR = ['#4a3020', '#1c1a24', '#d8b060', '#8a4a2c', '#d8d4cc', '#b8603c'];
/** Mitte eines Feldes, für die Tippflächen im Film */
export const congaSpot = (a: Tile): [number, number] => [X0 + CELL * (a[0] + 0.5), Y0 + CELL * (a[1] + 0.5)];
function room(c: Ctx, t: number): void {
  box(c, '#8a4458', -60, -60, 1120, 160, 0); for (let i = 0; i < 9; i++) { const x = i * 128 - 24; box(c, '#a45a6c', x + 8, -20, 108, 78, 3); if (i % 2) { box(c, '#f8dca8', x + 38, -20, 48, 74, 0); box(c, '#5c74b0', x + 42, -20, 40, 70, 0); line(c, '#f8dca8', 3, x + 62, -20, x + 62, 50); for (let q = 0; q < 3; q++) oval(c, '#fff4d0', x + 48 + q * 13, 14 + ((q * 17) % 26), 1.6); } else for (const d of [-1, 1]) { line(c, '#ffd88a', 4, x + 62, 40, x + 62 + 13 * d, 28); glow(c, 'rgba(255,225,150,.55)', x + 62 + 13 * d, 20, 24); oval(c, '#fff0b8', x + 62 + 13 * d, 20 + Math.sin(t * 7 + i), 3.4, 6); } } box(c, '#ffd88a', -60, 60, 1120, 6, 0); box(c, '#6c3446', -60, 66, 1120, 12, 0);
  for (let y = -1; y < 12; y++) for (let x = -7; x < 21; x++) box(c, (x + y) % 2 ? '#e0b078' : '#eec48c', X0 + x * CELL, Math.max(78, Y0 + y * CELL), CELL + 0.6, CELL + 0.6, 0); c.strokeStyle = '#a8443a'; c.lineWidth = 5; c.strokeRect(X0 - 5, Y0 - 3, CELL * CONGA_W + 10, CELL * CONGA_H + 6); c.strokeStyle = '#ffd88a'; c.lineWidth = 1.6; c.strokeRect(X0 - 9, Y0 - 7, CELL * CONGA_W + 18, CELL * CONGA_H + 14);
  for (let i = 0; i < 9; i++) figure(c, 212 + i * 72, 512 + (i % 2) * 14 - 5 * Math.abs(Math.sin(t * 4 + i * 1.3)), 1.05, { coat: COAT[(i * 3 + 1) % 8], skin: SKIN[i % 5], hair: HAIR[(i * 2 + 1) % 6], back: true, up: 0.3 + 0.12 * Math.sin(t * 8 + i), i, legs: '#3c4468' });
  for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.257; c.save(); c.globalAlpha = 0.24; oval(c, ['#ffef9a', '#ff9ac0', '#9ad8ff', '#b8f0a0', '#ffc080'][i], 500 + 210 * Math.cos(a), 225 + 105 * Math.sin(a * 1.3), 46, 26); c.restore(); }
}
function table(c: Ctx, x: number, y: number): void { oval(c, 'rgba(70,30,20,.3)', x, y + 14, 22, 8); box(c, '#d8e0f4', x - 19, y - 8, 38, 20, 6); oval(c, '#ffffff', x, y - 8, 20, 9); box(c, '#ffb0c4', x - 11, y - 23, 22, 14, 4); oval(c, '#fff0e0', x, y - 23, 11, 5); box(c, '#fff0e0', x - 6, y - 32, 12, 9, 3); oval(c, '#ff5a5a', x, y - 34, 3); }
function hat(c: Ctx, x: number, y: number, k: number, f: string): void { c.fillStyle = f; c.beginPath(); c.moveTo(x - 9 * k, y); c.lineTo(x, y - 25 * k); c.lineTo(x + 9 * k, y); c.fill(); line(c, '#fff4d0', 2.4 * k, x - 5.5 * k, y - 7 * k, x + 4 * k, y - 11 * k); oval(c, '#fff4d0', x, y - 26 * k, 3.6 * k); }
/** no: Nummer des Gastes, -1 bist du */
function dancer(c: Ctx, x: number, y: number, no: number, up: number, tilt: number, oh = false): void {
  const k = 0.56; c.save(); c.translate(x, y); c.rotate(tilt); figure(c, 0, 0, k, { coat: no < 0 ? '#e8443c' : COAT[no % 8], skin: SKIN[(no + 1) % 5], hair: HAIR[(no * 5 + 5) % 6], up, mood: oh ? 'oh' : 'glad', i: no < 0 ? 0 : no, legs: '#3c4468' }); if (no < 0) hat(c, 0, -92 * k, 0.8, '#ffd84a'); else if (no % 3 === 0) hat(c, 2, -92 * k, 0.6, COAT[(no + 3) % 8]); c.restore();
}
export function drawConga(c: Ctx, s: CongaShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; room(c, t); if (s.clock) s.clock.v = b;
  if (s.what === 'end') {
    const n = s.n ?? 1, many = [0, 5, 9, 13][n]; for (let i = 0; i < 14 * n; i++) { const u = (t * 0.33 + i / 19) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#ffffff', '#b8f0a0'][i % 5], 205 + ((i * 137) % 590), 60 + 320 * u, 8, 10, 1); }
    const all = Array.from({ length: many }, (_, i) => { const a = t * 0.7 + (i * 6.283) / many; return [500 + 205 * Math.cos(a), 252 + 82 * Math.sin(a), i] as const; }).sort((p, q) => p[1] - q[1]); let done = false; for (const [x, y, i] of all) { if (!done && y > 270) { done = true; table(c, 500, 256); } dancer(c, x, y + 14 - 9 * Math.abs(Math.sin(t * 5 + i)), i - 1, 0.55 + 0.35 * Math.sin(t * 5 + i), 0.09 * Math.sin(t * 5 + i)); } if (!done) table(c, 500, 256); c.restore(); return;
  }
  const now = s.hall ?? congaHall(1), was = s.was ?? now, u = s.was ? Math.min(1, ((s.from ?? 0) + b) / (s.pace ?? 0.4)) : 0, live = !!s.was, beat = live ? now.step + u : t * 1.6, joined = live && now.how === 'join', lost = live && now.how === 'bump' ? was.line.slice(now.line.length) : [];
  const spot = (i: number): [number, number] => { const last = joined && i === now.line.length - 1, [x1, y1] = congaSpot(now.line[i]), [x0, y0] = congaSpot(last ? now.line[0] : (was.line[i] ?? now.line[i])), v = live ? u : 1; return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v]; };
  const list: { y: number; go: () => void }[] = now.tables.map((a) => { const [x, y] = congaSpot(a); return { y: y + 8, go: () => table(c, x, y + 4) }; });
  now.line.forEach((_, i) => { const last = joined && i === now.line.length - 1, [x, y] = spot(i), hop = last ? 46 * 4 * u * (1 - u) : 5 * Math.abs(Math.sin(beat * 3.1416 + i * 0.8)), no = i ? now.who[i - 1] : -1; list.push({ y: y + (i ? 0 : 0.5), go: () => { dancer(c, x, y + 17 - hop, no, last ? 0.9 : i ? 0.36 : 0.62 + 0.25 * Math.sin(beat * 3.1416), 0.1 * Math.sin(beat * 3.1416 + i * 0.8), now.how === 'bump' && i < 1 && u < 0.8); if (i && !last) { const [fx, fy] = spot(i - 1); if (Math.abs(fx - x) < Math.abs(fy - y)) return; const d = Math.hypot(fx - x, fy - y) || 1; line(c, COAT[no % 8], 4.4, x + (5 * (fx - x)) / d, y - 16 - hop, x + (fx - x) * 0.72, y - 15 + (fy - y) * 0.72); } } }); });
  now.wait.forEach((g) => { const [x, y] = congaSpot(g.at); list.push({ y, go: () => { c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 16, 17 + 2 * Math.sin(t * 5), 7 + Math.sin(t * 5), 0, 0, 7); c.stroke(); c.restore(); dancer(c, x, y + 17, g.no, 0.6 + 0.35 * Math.sin(t * 8 + g.no), 0.06 * Math.sin(t * 4 + g.no)); } }); });
  lost.forEach((a, i) => { const [x, y] = congaSpot(a), no = was.who[now.line.length - 1 + i]; list.push({ y, go: () => { c.save(); c.globalAlpha = 1 - u; dancer(c, x + (i % 2 ? 26 : -26) * u, y + 17 - 30 * 4 * u * (1 - u), no, 0.9, (i % 2 ? 0.7 : -0.7) * u, true); c.restore(); } }); });
  list.sort((p, q) => p.y - q.y).forEach((q) => q.go());
  const [hx, hy] = spot(0), w = s.turn ?? now.way, dx = w === 1 ? 1 : w === 3 ? -1 : 0, dy = w === 2 ? 1 : w === 0 ? -1 : 0, ax = hx + dx * 36, ay = hy + (dy < 0 ? -58 : 34 * dy) + (dy ? 0 : -6); c.save(); c.translate(ax, ay); c.rotate(Math.atan2(dy, dx)); c.fillStyle = s.turn === undefined ? '#ffffff' : '#ffe04a'; c.strokeStyle = '#8a4458'; c.lineWidth = 3; c.beginPath(); c.moveTo(11, 0); c.lineTo(-6, -10); c.lineTo(-6, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
  if (joined) { c.fillStyle = '#fff'; c.strokeStyle = '#8a4458'; c.lineWidth = 4; c.font = '700 24px sans-serif'; c.textAlign = 'center'; c.globalAlpha = 1 - u * u; for (const [i, d] of [[0, -24], [1, 24]]) { c.strokeText(i ? '♫' : '♪', hx + d, hy - 46 - 26 * u); c.fillText(i ? '♫' : '♪', hx + d, hy - 46 - 26 * u); } c.globalAlpha = 1; }
  c.restore();
}
export function congaCard(c: WinCtx): string {
  const { s, esc } = c, x = s.conga!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('conga', 'play:conga')}<b>${esc(say('cga_t'))}</b><p>${esc(say('cga_in'))}</p><div class="aims"><button data-a="film" data-v="${CONGA_FILM}">${c.icon('Play')}<span>${esc(say('cga_go'))}<small>${esc(say('cga_go_s', { a: CONGA_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'conga', guests: null }))}">${esc(say('cga_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
