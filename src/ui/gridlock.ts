// Stau an der Grenze im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): Blick von oben auf sechs mal sechs Felder, rechts die Ausfahrt.
// Beim zweiten Mal ist es ein Hafenbecken, und das Rettungsboot will hinaus.

import { GRID_N, GRID_STAB, gridParse, type GridCar } from '../sim/gridlock';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const GRIDLOCK_FILM = 172; // Platz in FILMS (main.ts)
/** at: Felder der Fahrzeuge, hand: angetippt, goals: wohin es kann, moved: wer eben von wo kam, tip: Ottos Vorschlag */
export interface GridlockShot { /** 1: Hafen */ kit?: number; what: 'scene' | 'play' | 'out' | 'end'; board?: string; at?: readonly number[]; hand?: number; goals?: readonly number[]; moved?: readonly [number, number]; tip?: number; jam?: boolean; n?: number }
const C = 50, X0 = 350, Y0 = 80, S = C * GRID_N, INK = '#1c2030';
const xy = (i: number): [number, number] => [X0 + C * (i % GRID_N), Y0 + C * Math.floor(i / GRID_N)];
export const gridCell = (i: number): readonly [number, number, number, number] => [...xy(i), C, C];
export const gridCarSpot = (q: GridCar, at: number): readonly [number, number, number, number] => [...xy(at), q.down ? C : C * q.len, q.down ? C * q.len : C];
/** Das äußerste Feld, das ein Fahrzeug nach der Fahrt belegt */
export const gridNose = (q: GridCar, at: number, to: number): number => (to > at ? to + (q.len - 1) * (q.down ? GRID_N : 1) : to);
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const PAINT = ['#d8604a', '#4a86c0', '#e0a840', '#5a9a6a', '#8a6ab0', '#d88a5a', '#4a9a9a', '#b85a7a', '#7a8a4a', '#6a7aa0', '#c8784a', '#5a8a5a'] as const;
const heart = (c: Ctx, f: string, x: number, y: number, k: number): void => { oval(c, f, x - 3.4 * k, y - 2 * k, 4 * k); oval(c, f, x + 3.4 * k, y - 2 * k, 4 * k); poly(c, f, x - 7 * k, y, x + 7 * k, y, x, y + 8 * k); };
/** Fahrzeug von oben, die Schnauze zeigt nach rechts, Mitte bei 0; w ist die Länge */
function wagon(c: Ctx, i: number, len: number, t: number): void {
  const w = C * len - 8, h = C - 12, a = -w / 2, b = -h / 2, f = PAINT[i % PAINT.length], dark = 'rgba(20,24,40,.28)'; box(c, 'rgba(20,20,40,.3)', a + 2, b + 4, w, h, 8);
  for (const x of [a + 10, a + w - 24]) for (const y of [b - 2, b + h - 3]) box(c, '#23242e', x, y, 14, 5, 2);
  if (!i) { // Krankenwagen mit Herz und Blaulicht
    box(c, '#fbf7ee', a, b, w, h, 8); box(c, '#e0483c', a + 3, b + 5, w - 26, 4, 1); box(c, '#e0483c', a + 3, b + h - 9, w - 26, 4, 1); box(c, '#6a9ac0', a + w - 23, b + 5, 12, h - 10, 4); heart(c, '#e0483c', a + 26, -1, 1.25);
    const on = t % 0.8 < 0.4; box(c, on ? '#4aa8ff' : '#2a5a9a', a + 48, b + 9, 8, 8, 2); box(c, on ? '#2a5a9a' : '#4aa8ff', a + 48, b + h - 17, 8, 8, 2); glow(c, 'rgba(80,170,255,.55)', a + 52, on ? b + 13 : b + h - 13, 30);
  } else if (len > 2) {
    const k = i % 3; box(c, f, a + w - 36, b, 36, h, 7); box(c, '#a8d0e4', a + w - 17, b + 4, 9, h - 8, 3); if (k === 0) { box(c, '#efe4c8', a, b, w - 40, h, 4); for (let q = 0; q < 5; q++) line(c, 'rgba(120,90,50,.35)', 2, a + 12 + q * 19, b + 2, a + 12 + q * 19, b + h - 2); }
    else if (k === 1) { box(c, '#8a6440', a, b, w - 40, h, 4); for (let q = 0; q < 10; q++) box(c, q % 2 ? '#f0cc68' : '#e0b44c', a + 4 + (q % 5) * 19, b + 3 + Math.floor(q / 5) * 16, 18, 15, 5); for (let q = 0; q < 6; q++) line(c, '#b88a34', 1.6, a + 8 + q * 16, b + 10, a + 16 + q * 16, b + 17); }
    else { box(c, f, a, b, w - 4, h, 7); for (let q = 0; q < 5; q++) box(c, '#a8d0e4', a + 8 + q * 20, b + 4, 13, 5, 1.5); for (let q = 0; q < 5; q++) box(c, '#a8d0e4', a + 8 + q * 20, b + h - 9, 13, 5, 1.5); box(c, 'rgba(255,255,255,.28)', a + 16, b + 14, 68, h - 28, 3); }
  } else {
    const k = i % 4; box(c, f, a, b, w, h, 10); box(c, dark, a + 20, b + 4, w - 44, h - 8, 7); box(c, f, a + 27, b + 5, w - 60, h - 10, 5); box(c, 'rgba(255,255,255,.25)', a + 29, b + 7, w - 64, 6, 3); box(c, '#a8d0e4', a + w - 31, b + 5, 9, h - 10, 4); box(c, '#a8d0e4', a + 16, b + 6, 7, h - 12, 3);
    if (k === 1) { oval(c, '#fff4e4', a + 42, 0, 11); oval(c, '#f4a8b8', a + 42, 0, 8); oval(c, '#e0483c', a + 42, 0, 3); } else if (k === 2) { box(c, '#8a5a34', a + 30, b + 9, 24, 20, 3); line(c, '#e8c890', 2.4, a + 30, 0, a + 54, 0); line(c, '#e8c890', 2.4, a + 42, b + 9, a + 42, b + 29); } else if (k === 3) { oval(c, '#f4eee0', a + 40, 0, 11, 9); oval(c, '#4a3a34', a + 52, 0, 5, 4.4); }
  }
  for (const y of [b + 6, b + h - 6]) oval(c, '#fff2b0', a + w - 2.5, y, 2.4, 3.6);
}
function boat(c: Ctx, i: number, len: number, t: number): void {
  const w = C * len - 8, h = C - 14, a = -w / 2, b = -h / 2, f = PAINT[i % PAINT.length], hull = (col: string, q: number): void => { c.fillStyle = col; c.beginPath(); c.moveTo(a + q, b + q + 5); c.quadraticCurveTo(a + q, b + q, a + q + 6, b + q); c.lineTo(a + w - 30, b + q); c.quadraticCurveTo(a + w - 6, b + q, a + w - q * 1.4, 0); c.quadraticCurveTo(a + w - 6, b + h - q, a + w - 30, b + h - q); c.lineTo(a + q + 6, b + h - q); c.quadraticCurveTo(a + q, b + h - q, a + q, b + h - q - 5); c.fill(); };
  c.save(); c.translate(1, 4); hull('rgba(10,40,60,.35)', -1); c.restore(); if (!i) { hull('#f2643c', 0); hull('#fff8ec', 5); box(c, '#f2643c', a + 14, b + 10, 34, h - 20, 5); box(c, '#a8d0e4', a + 50, b + 10, 7, h - 20, 3); heart(c, '#fff8ec', a + 30, -1, 1.1); const on = t % 0.8 < 0.4; oval(c, on ? '#4aa8ff' : '#2a5a9a', a + 64, 0, 4); if (on) glow(c, 'rgba(80,170,255,.6)', a + 64, 0, 30); return; }
  hull(f, 0); hull(len > 2 ? '#f4ead2' : '#d8b48a', 4.5);
  if (len > 2) { if (i % 2) { oval(c, '#7a5030', a + 72, 0, 5); poly(c, '#fffaf0', a + 72, -4, a + 72, 4, a + 16, 12 + 3 * Math.sin(t * 1.6 + i)); poly(c, f, a + 76, 0, a + 112, -3, a + 84, 10); line(c, '#7a5030', 2.6, a + 14, 11, a + 112, 0); } else { box(c, f, a + 16, b + 8, 62, h - 16, 4); for (let q = 0; q < 4; q++) box(c, '#fff4d8', a + 21 + q * 14, b + 11, 9, h - 22, 2); oval(c, INK, a + 92, 0, 6); oval(c, '#e0483c', a + 92, 0, 4); } }
  else if (i % 3 === 0) { for (const x of [a + 20, a + 44]) box(c, '#9a7048', x, b + 5, 8, h - 10, 2); oval(c, '#e8c890', a + 34, 0, 8); oval(c, '#c89a5a', a + 34, 0, 5); line(c, '#7a5030', 3, a + 30, b + 4, a + 22, b - 4); line(c, '#7a5030', 3, a + 30, b + h - 4, a + 22, b + h + 4); }
  else if (i % 3 === 1) { box(c, f, a + 16, b + 9, 26, h - 18, 4); box(c, '#a8d0e4', a + 44, b + 9, 7, h - 18, 3); box(c, '#3a3c48', a - 1, -5, 10, 10, 2); } else { for (let q = 0; q < 5; q++) oval(c, q % 2 ? '#8ab0c8' : '#a8c8d8', a + 22 + q * 8, (q % 2) * 8 - 4, 7, 3.4, 0.4); }
}
function yard(c: Ctx, kit: number | undefined, t: number, open: number): void {
  if (kit) {
    const g = c.createLinearGradient(0, -60, 0, 480); g.addColorStop(0, '#5ab0c0'); g.addColorStop(1, '#2f7a9a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 46; i++) { const x = ((i * 211 + t * 7) % 1100) - 50, y = (i * 83) % 560; line(c, 'rgba(230,250,250,.28)', 2.4, x, y, x + 9, y - 3, x + 18, y); }
    box(c, '#8a6a4c', X0 - 26, Y0 - 24, S + 52, 22, 3); box(c, '#8a6a4c', X0 - 26, Y0 + S + 2, S + 52, 22, 3); box(c, '#8a6a4c', X0 - 26, Y0 - 24, 22, S + 48, 3); box(c, '#8a6a4c', X0 + S + 4, Y0 - 24, 22, C * 2 + 22, 3); box(c, '#8a6a4c', X0 + S + 4, Y0 + C * 3 + 2, 22, C * 3 + 22, 3);
    for (let i = 0; i < 17; i++) { line(c, 'rgba(60,40,30,.35)', 1.6, X0 - 20 + i * 20, Y0 - 23, X0 - 20 + i * 20, Y0 - 4); line(c, 'rgba(60,40,30,.35)', 1.6, X0 - 20 + i * 20, Y0 + S + 4, X0 - 20 + i * 20, Y0 + S + 23); } c.fillStyle = 'rgba(16,60,90,.28)'; c.fillRect(X0 - 4, Y0 - 2, S + 8, S + 4);
    for (const [x, y] of [[X0 + S + 15, Y0 + C * 2 - 10], [X0 + S + 15, Y0 + C * 3 + 12]]) { oval(c, '#f4ead2', x, y, 9); oval(c, open > 0.5 ? '#4ac07a' : '#e0483c', x, y, 6); }
  } else {
    box(c, '#86a864', -60, -60, 1120, 820, 0); for (let i = 0; i < 60; i++) oval(c, i % 2 ? 'rgba(200,220,130,.4)' : 'rgba(60,90,50,.25)', (i * 263) % 1000, (i * 97) % 560, 13, 6);
    box(c, '#5a5c6a', X0 - 34, Y0 - 32, S + 68, S + 64, 12); box(c, '#5a5c6a', X0 + S, Y0 + C * 2 - 4, 420, C + 8, 0); for (let i = 0; i < 8; i++) box(c, '#f0e4b0', X0 + S + 56 + i * 42, Y0 + C * 2.5 - 2, 22, 4, 1);
    for (let i = 0; i < 16; i++) for (const y of [Y0 - 15, Y0 + S + 7]) box(c, i % 2 ? '#e0483c' : '#fbf4e4', X0 - 4 + i * 19.3, y, 19.3, 8, 0); for (let i = 0; i < 16; i++) { box(c, i % 2 ? '#e0483c' : '#fbf4e4', X0 - 15, Y0 - 7 + i * 19.6, 8, 19.6, 0); const y = Y0 - 7 + i * 19.6; if (y < Y0 + C * 2 - 19 || y > Y0 + C * 3) box(c, i % 2 ? '#e0483c' : '#fbf4e4', X0 + S + 7, y, 8, 19.6, 0); }
    c.save(); c.translate(X0 + S + 11, Y0 + C * 2 - 8); c.rotate(-1.45 * open); for (let i = 0; i < 4; i++) box(c, i % 2 ? '#e0483c' : '#fbf4e4', -4, i * 16, 8, 16, 1); c.restore(); box(c, '#3a4a6a', X0 + S + 2, Y0 + C * 2 - 24, 18, 18, 4);
  }
  c.strokeStyle = kit ? 'rgba(230,250,250,.16)' : 'rgba(255,255,255,.14)'; c.lineWidth = 1.6; for (let i = 1; i < GRID_N; i++) { c.beginPath(); c.moveTo(X0 + i * C, Y0); c.lineTo(X0 + i * C, Y0 + S); c.moveTo(X0, Y0 + i * C); c.lineTo(X0 + S, Y0 + i * C); c.stroke(); }
  const u = 5 * Math.sin(t * 4), y = Y0 + C * 2.5; for (let i = 0; i < 2; i++) poly(c, i ? '#ffe07a' : 'rgba(255,224,122,.55)', X0 + S + 34 + i * 20 + u, y - 15, X0 + S + 50 + i * 20 + u, y, X0 + S + 34 + i * 20 + u, y + 15);
}
/** Otto dirigiert, daneben schaut jemand zu */
function crew(c: Ctx, kit: number | undefined, t: number, joy: boolean, oh = false): void {
  if (kit) for (const x of [268, 738]) { for (const d of [-34, 34]) box(c, '#5a4230', x + d - 5, 392, 10, 46, 3); box(c, '#8a6a4c', x - 48, 380, 96, 30, 4); for (let i = 0; i < 5; i++) line(c, 'rgba(60,40,30,.35)', 1.6, x - 30 + i * 18, 381, x - 30 + i * 18, 409); }
  figure(c, 268, 392, 1.5, { coat: kit ? '#e8a03c' : '#3a5a9a', skin: '#f0c8a0', hair: '#4a3020', up: joy ? 0.85 + 0.12 * Math.sin(t * 7) : 0.4 + 0.3 * Math.sin(t * 2.2), mood: oh ? 'oh' : 'glad', i: 0, hat: kit ? '#f0c04a' : '#2c4478' }); figure(c, 738, 400, 1.35, { coat: '#c8566a', skin: '#c08a60', hair: '#2a1c18', up: joy ? 0.8 + 0.15 * Math.sin(t * 6) : 0.1, mood: oh || !joy ? 'oh' : 'glad', i: 1 });
}
function fleet(c: Ctx, s: GridlockShot, t: number, b: number): void {
  const { cars } = gridParse(s.board!), at = s.at!; cars.forEach((q, i) => {
    let [x, y] = xy(at[i]); if (s.moved?.[0] === i) { const [u, v] = xy(s.moved[1]), e = ease(b, 0, 0.24); x = u + (x - u) * e; y = v + (y - v) * e; } const out = s.what === 'out' && !i; if (out) x += 620 * Math.pow(Math.max(0, b - (s.jam ? 1.1 : 0.5)) / 1.5, 2);
    if (s.jam && s.what === 'out' && i && !q.down === false && Math.floor(at[i] / GRID_N) <= 2 && Math.floor(at[i] / GRID_N) + q.len > 2) y += (Math.floor(at[i] / GRID_N) + q.len / 2 < 2.5 ? -1 : 1) * C * q.len * 0.8 * ease(b, 0.2, 1);
    const w = q.down ? C : C * q.len, h = q.down ? C * q.len : C; if (s.hand === i || s.tip === i) { const p = 0.5 + 0.5 * Math.sin(t * 6); c.strokeStyle = s.hand === i ? '#ffe07a' : `rgba(255,255,255,${0.35 + 0.5 * p})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, h - 2, 11); c.stroke(); }
    c.save(); c.translate(x + w / 2, y + h / 2); if (q.down) c.rotate(i % 2 ? Math.PI / 2 : -Math.PI / 2); else if (i && i % 2) c.scale(-1, 1); if (s.hand === i) c.scale(1.05, 1.05); if (s.kit) c.rotate(0.025 * Math.sin(t * 1.7 + i)); (s.kit ? boat : wagon)(c, i, q.len, t); c.restore();
  });
  if (s.goals && s.hand !== undefined && s.hand >= 0) for (const g of s.goals) { const [x, y] = xy(gridNose(cars[s.hand], at[s.hand], g)), p = 1 + 0.12 * Math.sin(t * 6); oval(c, 'rgba(255,224,122,.35)', x + C / 2, y + C / 2, 19 * p); oval(c, '#ffe07a', x + C / 2, y + C / 2, 9 * p); }
}
export function drawGridlock(c: Ctx, s: GridlockShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit, open = s.what === 'out' ? ease(b, 0, 0.5) : s.what === 'end' ? 1 : 0; yard(c, kit, t, open);
  if (s.what === 'play' || s.what === 'out') { crew(c, kit, t, s.what === 'out', s.what === 'out' && !!s.jam && b < 1); fleet(c, s, t, b); }
  else if (s.what === 'scene') { const board = 'FDDD..F...H.AAB.HIG.B..IGJJEEI.CCC..', { start } = gridParse(board); crew(c, kit, t, false, true); fleet(c, { ...s, board, at: start }, t, b); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, x = [400, 560, 610][i], y = [150, 230, 330][i]; c.globalAlpha = 1 - u; c.strokeStyle = '#fff4d8'; c.lineWidth = 3; for (const r of [12, 20]) { c.beginPath(); c.arc(x, y, r + 14 * u, -0.7, 0.7); c.stroke(); } } c.globalAlpha = 1; }
  else { crew(c, kit, t, true); const x = 500 + 6 * Math.sin(t * 2); c.save(); c.translate(x, Y0 + 165); c.scale(2.5, 2.5); if (kit) c.rotate(0.04 * Math.sin(t * 1.6)); (kit ? boat : wagon)(c, 0, 2, t); c.restore(); for (let i = 0; i < 10 * (s.n ?? 1); i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 390 * u - 20, 7, 10, 1); } }
  c.restore();
}
export function gridlockCard(c: WinCtx): string {
  const { s, esc } = c, x = s.gridlock!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'harbourjam' : 'gridlock', 'play:gridlock')}<b>${esc(say('gdl_t' + k))}</b><p>${esc(say('gdl_in' + k))}</p><div class="aims"><button data-a="film" data-v="${GRIDLOCK_FILM}">${c.icon('Play')}<span>${esc(say('gdl_go' + k))}<small>${esc(say('gdl_go_s' + k, { a: GRID_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'gridlock', over: null }))}">${esc(say('gdl_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
