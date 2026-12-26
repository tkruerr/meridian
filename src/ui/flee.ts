// Flucht bei Nacht: Spielfeld von oben mit Wächtern, Laternenlicht und Verstecken (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), dann die Grenze im Morgenrot.

import { FLEE_AID, FLEE_H, FLEE_TURN, FLEE_W, fleeLit, fleeMoves, fleeTo, guardRow, type FleeLevel } from '../sim/flee';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const FLEE_FILM = 52; // Platz in FILMS (main.ts)
/** at: Feld nach dem Zug; from: Feld davor; step: Zahl der Züge; ask: Man darf wählen; seen: erwischt */
export interface FleeShot { what: 'start' | 'map' | 'end'; l?: FleeLevel; stage?: number; at?: number; from?: number; step?: number; ask?: boolean; seen?: boolean; n?: number }
const INK = '#0b1220', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], X0 = 224, Y0 = 82, CW = 92, CH = 82;
const mid = (cell: number): [number, number] => [X0 + (cell % FLEE_W) * CW + CW / 2, Y0 + Math.floor(cell / FLEE_W) * CH + CH / 2];
export const fleeSpot = (cell: number): [number, number, number, number] => { const [x, y] = mid(cell); return [x - CW / 2 + 3, y - CH / 2 + 3, CW - 6, CH - 6]; };
function person(c: Ctx, x: number, y: number, k: number, i: number, t: number, o: { walk?: boolean; bag?: boolean; guard?: boolean; mood?: 'calm' | 'oh' | 'glad'; flip?: boolean; lamp?: boolean } = {}): void {
  const sk = SK[i % 4], coat = o.guard ? '#5a6b4a' : ['#3f4f78', '#8a4a5a', '#4a7a6a', '#b0803a'][i % 4], w = o.walk ? Math.sin(t * 11 + i) * 6 : 0, glad = o.mood === 'glad'; c.save(); c.translate(x, y - (glad ? 6 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(o.flip ? -k : k, k); oval(c, 'rgba(0,0,0,.35)', 0, 27, 20, 5);
  for (const d of [-1, 1]) { line(c, '#2a3040', 8, 6 * d, -6, 6 * d + w * d, 20); box(c, '#14181f', 6 * d + w * d - 6, 18, 14, 8, 3); } box(c, coat, -17, -48, 34, 46, 9); if (o.guard) { box(c, '#2f3a26', -17, -20, 34, 6, 1); oval(c, '#ffd36b', 0, -17, 3); } else line(c, 'rgba(255,255,255,.25)', 2, 0, -44, 0, -6);
  if (glad) for (const d of [-1, 1]) { line(c, coat, 8, 15 * d, -42, 24 * d, -62); line(c, sk, 6, 24 * d, -62, 25 * d, -80); } else { line(c, coat, 8, -15, -42, -21, -24); line(c, sk, 6, -21, -24, -19, -14); if (o.lamp) { line(c, coat, 8, 15, -42, 25, -34); line(c, '#3a3a3a', 2.4, 28, -36, 28, -28); glow(c, 'rgba(255,220,120,.8)', 28, -20, 26); box(c, '#ffe9a0', 22, -28, 12, 15, 3); } else { line(c, coat, 8, 15, -42, 21, -24); line(c, sk, 6, 21, -24, 20, -14); } if (o.bag) { box(c, '#8a5a34', 12, -12, 24, 19, 3); line(c, '#5a3a20', 3, 18, -12, 18, -17, 30, -17, 30, -12); line(c, '#d8a860', 2, 12, -3, 36, -3); } }
  oval(c, sk, 0, -64, 13, 15); if (o.guard) { box(c, '#46563a', -15, -80, 30, 11, 5); box(c, '#2f3a26', -4, -72, 22, 4, 2); } else { oval(c, '#2a2f3d', 0, -73, 20, 4.6); c.fillStyle = '#343a4c'; c.beginPath(); c.ellipse(0, -74, 13, 12, 0, Math.PI, 0); c.fill(); } for (const d of [-5, 5]) oval(c, INK, d + 1, -63, 1.9); if (o.mood === 'oh') oval(c, '#5a2a22', 1, -55, 3, 4); else { c.strokeStyle = '#6a2e22'; c.lineWidth = 2.2; c.beginPath(); c.arc(1, -59, 4.4, 0.3, 2.8); c.stroke(); } c.restore();
}
function bush(c: Ctx, x: number, y: number, k: number): void { oval(c, 'rgba(0,0,0,.35)', x, y + 20 * k, 38 * k, 8 * k); for (const [a, b, r] of [[-20, 4, 18], [20, 4, 18], [0, -8, 22], [0, 8, 20]] as const) oval(c, '#2f6a44', x + a * k, y + b * k, r * k); for (const [a, b] of [[-16, -4], [4, -16], [20, -2]] as const) oval(c, '#4a8f5a', x + a * k, y + b * k, 8 * k, 5 * k); }
function hut(c: Ctx, x: number, y: number, k: number, lit: boolean): void { box(c, '#3a4258', x - 34 * k, y - 34 * k, 68 * k, 46 * k, 3); c.fillStyle = '#6a3f44'; c.beginPath(); c.moveTo(x - 44 * k, y - 32 * k); c.lineTo(x, y - 66 * k); c.lineTo(x + 44 * k, y - 32 * k); c.fill(); if (lit) glow(c, 'rgba(255,210,110,.5)', x, y - 12 * k, 40 * k); box(c, lit ? '#ffdf8a' : '#1c2434', x - 9 * k, y - 22 * k, 18 * k, 16 * k, 2); }
/** Schlagbaum an der Grenze oder die nächste Etappe */
function goal(c: Ctx, x: number, y: number, last: boolean, t: number): void {
  glow(c, `rgba(130,240,160,${0.45 + 0.15 * Math.sin(t * 3)})`, x, y, 62); if (last) { for (const d of [-30, 30]) box(c, '#e8edf4', x + d - 5, y - 26, 10, 50, 3); for (let i = 0; i < 5; i++) box(c, i % 2 ? '#fff' : '#d8453a', x - 30 + i * 12, y - 22, 12, 9, 1); } else { box(c, '#3a2614', x - 25, y - 32, 50, 56, 5); box(c, '#ffdf8a', x - 19, y - 27, 38, 51, 3); oval(c, '#8a6234', x + 11, y, 3); }
  c.fillStyle = '#8af0a8'; c.beginPath(); const u = y - 44 - 5 * Math.abs(Math.sin(t * 3)); c.moveTo(x - 11, u - 10); c.lineTo(x + 11, u - 10); c.lineTo(x, u + 4); c.fill();
}
export function drawFlee(c: Ctx, s: FleeShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'start') leave(c, t); else if (s.what === 'end') border(c, s.n ?? 1, t); else map(c, s, t, b); c.restore(); }
function map(c: Ctx, s: FleeShot, t: number, b: number): void {
  const l = s.l!, at = s.at ?? 0, from = s.from ?? at, step = s.step ?? 0, q = step ? ease(b, 0, 0.45) : 1, wood = (s.stage ?? 0) > 0; c.fillStyle = wood ? '#16302a' : '#1c2740'; c.fillRect(-60, -60, 1120, 820);
  if (wood) for (let i = 0; i < 46; i++) { const x = ((i * 137) % 1100) - 40, y = ((i * 89) % 740) - 20; if (x > X0 - 40 && x < X0 + FLEE_W * CW + 40 && y > Y0 - 30 && y < Y0 + FLEE_H * CH + 40) continue; box(c, '#2a2018', x - 4, y, 8, 16, 2); c.fillStyle = i % 2 ? '#1f4a38' : '#25563f'; c.beginPath(); c.moveTo(x - 26, y + 4); c.lineTo(x, y - 52); c.lineTo(x + 26, y + 4); c.fill(); } else for (let i = 0; i < 22; i++) { const x = ((i * 173) % 1100) - 40, y = 40 + ((i * 97) % 640); if (x > X0 - 50 && x < X0 + FLEE_W * CW + 50 && y > Y0 - 16 && y < Y0 + FLEE_H * CH + 64) continue; hut(c, x, y, 1, i % 3 === 0); }
  const now = fleeLit(l, step), soon = fleeLit(l, step + 1), can = s.ask ? fleeMoves(at).map((a) => fleeTo(at, a)) : [];
  for (let i = 0; i < FLEE_W * FLEE_H; i++) { const [x, y] = mid(i), odd = (i + Math.floor(i / FLEE_W)) % 2; box(c, wood ? (odd ? '#31584a' : '#2b4f43') : odd ? '#3a4868' : '#344160', x - CW / 2 + 1.5, y - CH / 2 + 1.5, CW - 3, CH - 3, 7);
    if (now.includes(i)) { box(c, `rgba(255,222,120,${0.62 * (0.4 + 0.6 * q)})`, x - CW / 2 + 1.5, y - CH / 2 + 1.5, CW - 3, CH - 3, 7); } if (s.ask && soon.includes(i)) { c.save(); c.setLineDash([9, 8]); c.lineDashOffset = -t * 14; c.strokeStyle = '#ffd36b'; c.lineWidth = 4; c.strokeRect(x - CW / 2 + 8, y - CH / 2 + 8, CW - 16, CH - 16); c.restore(); }
    if (can.includes(i)) { const p = 0.5 + 0.5 * Math.sin(t * 3.6); c.fillStyle = `rgba(150,215,255,${0.28 + 0.3 * p})`; c.beginPath(); c.ellipse(x, y + 24, 22 + 4 * p, 8 + 1.5 * p, 0, 0, 7); c.fill(); } }
  const [gx, gy] = mid(l.goal * FLEE_W + FLEE_W - 1); goal(c, gx, gy, wood, t); for (const i of l.bush) if (i !== at) bush(c, ...mid(i), 1);
  const [ax, ay] = mid(from), [ex, ey] = mid(at), x = ax + (ex - ax) * q, y = ay + (ey - ay) * q, moving = q < 1 && from !== at;
  const meet = !!s.seen && l.guards.some((g) => g.x === at % FLEE_W && guardRow(g.off, step) === Math.floor(at / FLEE_W));
  const who = (): void => { if (s.seen) glow(c, 'rgba(255,230,140,.9)', x, y - 8, 70); person(c, x - (meet ? 20 * q : 0), y + 8, 0.72, 0, t, { bag: true, walk: moving, mood: s.seen ? 'oh' : 'calm' }); if (l.bush.includes(at) && q > 0.6) bush(c, ex, ey + 12, 0.86); };
  const list: { y: number; f: () => void }[] = [{ y, f: who }]; l.guards.forEach((g, i) => { const r0 = guardRow(g.off, Math.max(0, step - 1)), r1 = guardRow(g.off, step), r = step ? r0 + (r1 - r0) * q : r1, px = X0 + g.x * CW + CW / 2, py = Y0 + r * CH + CH / 2; list.push({ y: py, f: () => { person(c, px + (meet && g.x === at % FLEE_W ? 20 * q : 0), py + 8, 0.72, i + 1, t, { guard: true, lamp: true, walk: q < 1 }); const down = (g.off + step) % FLEE_TURN < FLEE_H - 1, d = down ? 1 : -1, vy = py + (down ? 36 : -52); c.fillStyle = '#fff2b8'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 9, vy - 5 * d); c.lineTo(px + 9, vy - 5 * d); c.lineTo(px, vy + 8 * d); c.closePath(); c.fill(); c.stroke(); } }); });
  for (const p of list.sort((a, b) => a.y - b.y)) p.f(); if (s.seen && q > 0.8) { const [sx, sy] = [x, y - 62 - 4 * Math.abs(Math.sin(t * 6))]; box(c, '#d8453a', sx - 13, sy - 22, 26, 34, 8); c.fillStyle = '#fff'; c.font = '800 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', sx, sy - 4); }
}
function sky(c: Ctx, a: string, b: string): void { const g = c.createLinearGradient(0, -20, 0, 380); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820); }
/** Der Hinterausgang des Palasts */
function leave(c: Ctx, t: number): void {
  sky(c, '#0f1730', '#3a3f68'); for (let i = 0; i < 40; i++) oval(c, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`, (i * 131) % 1000, (i * 47) % 190, 1.7); glow(c, 'rgba(240,240,210,.5)', 690, 96, 90); oval(c, '#f4efd2', 690, 96, 30); oval(c, '#2a3156', 702, 88, 26);
  box(c, '#5a6282', 250, 130, 330, 260, 4); box(c, '#6b7496', 240, 118, 350, 18, 3); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const on = r === 0 && i === 2; if (on) glow(c, 'rgba(255,215,120,.5)', 303 + i * 74, 182 + r * 90, 60); box(c, on ? '#ffdf8a' : '#2a3150', 288 + i * 74, 160 + r * 90, 30, 46, 3); }
  box(c, '#2a1c14', 520, 298, 46, 92, 3); glow(c, 'rgba(255,215,120,.7)', 545, 345, 110); box(c, '#ffdf8a', 526, 304, 34, 86, 2); c.fillStyle = '#26324a'; c.fillRect(-60, 388, 1120, 380); c.fillStyle = 'rgba(255,223,138,.28)'; c.beginPath(); c.moveTo(526, 390); c.lineTo(562, 390); c.lineTo(690, 520); c.lineTo(500, 520); c.fill();
  for (const x of [190, 800]) hut(c, x, 390, 1.4, false); bush(c, 330, 420, 1.3); bush(c, 742, 424, 1.4); person(c, 602, 446, 1.35, 0, t, { bag: true }); person(c, 672, 460, 1.25, 1, t, { bag: true }); const w = 60 * Math.sin(t * 0.7); person(c, 392 + w, 436, 1, 2, t, { guard: true, lamp: true, walk: true, flip: Math.cos(t * 0.7) < 0 });
}
/** Hinter der Grenze: Morgenrot und warmer Empfang */
function border(c: Ctx, n: number, t: number): void {
  sky(c, '#4a5a9a', '#ffc48a'); glow(c, 'rgba(255,225,150,.95)', 500, 268, 210); oval(c, '#fff0b8', 500, 268, 44); c.fillStyle = '#7a86b0'; c.beginPath(); c.moveTo(-60, 300); for (const [x, y] of [[120, 190], [250, 270], [380, 206], [500, 290], [640, 200], [780, 274], [900, 186], [1060, 300]] as const) c.lineTo(x, y); c.lineTo(1060, 400); c.lineTo(-60, 400); c.fill(); c.fillStyle = '#5f9a5a'; c.fillRect(-60, 316, 1120, 440); c.fillStyle = '#dcc48e'; c.beginPath(); c.moveTo(470, 316); c.lineTo(530, 316); c.lineTo(720, 760); c.lineTo(280, 760); c.fill();
  for (const x of [330, 670]) { box(c, '#e8edf4', x - 9, 250, 18, 110, 3); for (let i = 0; i < 3; i++) box(c, '#d8453a', x - 9, 258 + i * 34, 18, 16); } c.save(); c.translate(330, 268); c.rotate(-1.05); for (let i = 0; i < 11; i++) box(c, i % 2 ? '#fff' : '#d8453a', i * 24, -7, 24, 14, 1); c.restore();
  // Heuwagen, wenn es nicht anders ging
  if (!n) { box(c, '#8a5a34', 690, 380, 130, 34, 4); for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#e0bc4a' : '#f2d470', 704 + i * 13, 372 - (i % 3) * 9, 20, 15); for (const x of [716, 794]) { oval(c, '#4a3018', x, 420, 19); oval(c, '#c9a468', x, 420, 7); } }
  person(c, 452, 440, 1.4, 0, t, { mood: 'glad' }); person(c, 540, 446, 1.35, 1, t, { mood: 'glad' }); box(c, '#8a5a34', 486, 462, 30, 24, 3); for (let i = 0; i < 1 + n; i++) { person(c, 300 + i * 50 - (i > 1 ? -220 : 0), 470 + (i % 2) * 14, 1.25, i + 2, t, { mood: 'glad' }); }
}
/** Knopf in der Exilübersicht, solange die Flucht noch offen ist */
export function fleeButton(c: WinCtx): string { return c.s.flee ? `<button class="opt" data-a="film" data-v="${FLEE_FILM}">${c.icon('Footprints')}<span><b>${c.esc(t(c.s.flee.moves ? 'fle_on' : 'fle_go'))}</b><small>${c.esc(t('fle_go_s', { a: FLEE_AID[3] }))}</small></span></button>` : ''; }
