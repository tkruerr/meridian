// Stellwerk: Gleisfeld mit Weichen, Lazarettzüge, Bahnhöfe (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 380 liegen Text und Knopf).

import { JUNCTION_STAB, junctionAt, junctionRun } from '../sim/junction';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { figure } from './folk';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const JUNCTION_FILM = 65; // Platz in FILMS (main.ts)
/** sw: Weichen (0 links, 1 rechts), to: Ziel je Zug, last: eben umgestellte Weiche, n: bei run sind alle schon angekommen, bei end die Sterne */
export interface JunctionShot { /** 1: Rohrpost */ kit?: number; what: 'tower' | 'plan' | 'run' | 'end'; rows?: number; sw?: readonly number[]; to?: readonly number[]; last?: number; n?: number }
const HUE = ['#e2483c', '#3f8fe0', '#f2b91e', '#3fae5a'], INK = '#20262e', IVORY = '#fbf5e4', Y0 = 96;
const GAP = 1.5, RIDE = 0.55, LEG = 0.55; // Sekunden: Abstand der Züge, Anfahrt, Strecke zwischen zwei Reihen
const spot = (rows: number, r: number, i: number): [number, number] => [500 + (i - r / 2) * (rows > 2 ? 138 : 180), Y0 + r * (rows > 2 ? 76 : 108)];
export const junctionSpot = (rows: number, k: number): [number, number, number, number] => { const r = k > 2 ? 2 : k ? 1 : 0, [x, y] = spot(rows, r, k - junctionAt(r, 0)); return [x - 34, y - 32, 68, 64]; };
/** Dauer einer Durchfahrt in Millisekunden */
export const junctionMs = (rows: number, n: number): number => Math.round(((n - 1) * GAP + RIDE + rows * LEG + 1.7) * 1000);
/** Zeichen je Bahnhof, damit nicht nur die Farbe zählt */
function mark(c: Ctx, i: number, x: number, y: number, r: number, f: string): void {
  c.fillStyle = f; c.beginPath(); if (i === 0) c.arc(x, y, r * 0.9, 0, 7); else if (i === 1) c.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); else if (i === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); } else for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.48 : r * 1.15, a = k * 0.6283 - Math.PI / 2; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill();
}
function cross(c: Ctx, x: number, y: number, k: number): void { box(c, '#fff', x - 9 * k, y - 9 * k, 18 * k, 18 * k, 3 * k); box(c, '#d8323c', x - 2.4 * k, y - 7 * k, 4.8 * k, 14 * k, 1); box(c, '#d8323c', x - 7 * k, y - 2.4 * k, 14 * k, 4.8 * k, 1); }
/** Kleiner Lazarettzug von oben gesehen, fährt in Richtung a */
function train(c: Ctx, x: number, y: number, a: number, to: number, k = 1): void { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); box(c, 'rgba(0,0,0,.25)', -27, -11, 56, 28, 8); box(c, HUE[to], -28, -14, 56, 28, 9); box(c, IVORY, -23, -10, 35, 20, 5); box(c, '#bfe6f7', 17, -9, 7, 18, 3); c.save(); c.translate(-5, 0); c.rotate(-a); mark(c, to, 0, 0, 8, HUE[to]); c.restore(); c.restore(); }
function rail(c: Ctx, x0: number, y0: number, x1: number, y1: number, on: boolean): void {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; for (let q = 8; q < l; q += 14) { const x = x0 + (dx * q) / l, y = y0 + (dy * q) / l; line(c, on ? '#8a6242' : '#5d564c', 5, x - nx * 13, y - ny * 13, x + nx * 13, y + ny * 13); }
  for (const d of [-7, 7]) line(c, on ? '#f4f7fa' : '#8b9196', on ? 4 : 3, x0 + nx * d, y0 + ny * d, x1 + nx * d, y1 + ny * d);
}
function station(c: Ctx, i: number, x: number, y: number, t: number, ok: number): void {
  box(c, '#b9b2a2', x - 56, y + 22, 112, 12, 4); box(c, IVORY, x - 40, y - 16, 80, 40, 4); c.fillStyle = HUE[i]; c.beginPath(); c.moveTo(x - 50, y - 14); c.lineTo(x - 32, y - 38); c.lineTo(x + 32, y - 38); c.lineTo(x + 50, y - 14); c.fill(); mark(c, i, x, y - 25, 8, '#fff'); box(c, '#5a4636', x - 9, y, 18, 24, 3); for (const d of [-26, 26]) box(c, ok > 0 ? '#ffe27a' : '#a9cfe0', x + d - 8, y - 4, 16, 13, 2);
  if (ok > 0) { const z = 1 + 0.12 * Math.sin(t * 6); oval(c, '#35a853', x + 42, y - 32, 14 * z); line(c, '#fff', 4, x + 35, y - 32, x + 40, y - 26, x + 49, y - 38); } else if (ok < 0) { oval(c, '#d8323c', x + 42, y - 32, 14); line(c, '#fff', 4, x + 37, y - 37, x + 47, y - 27); line(c, '#fff', 4, x + 47, y - 37, x + 37, y - 27); }
}
function meadow(c: Ctx): void { const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#6f9a62'); g.addColorStop(1, '#3f6a48'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 780); for (let i = 0; i < 46; i++) { const x = (i * 227) % 1040 - 20, y = (i * 89) % 420; oval(c, i % 3 ? 'rgba(255,255,255,.07)' : 'rgba(20,60,30,.16)', x, y, 16 + (i % 4) * 7, 8 + (i % 3) * 4); } for (const [x, y] of [[96, 236], [150, 300], [62, 330], [884, 88], [930, 150], [868, 214], [946, 300], [240, 200], [262, 262], [770, 110], [742, 172]]) { oval(c, 'rgba(0,0,0,.18)', x + 5, y + 8, 24, 18); oval(c, '#2f6a40', x, y, 22); oval(c, '#46894f', x - 5, y - 6, 13); } }
/** 1: Rohrpost mit Liebesbriefen statt Lazarettzügen */
let postal = false;
const BRASS = '#b8883a', SHINE = '#f0cc7a', heart = (c: Ctx, x: number, y: number, r: number, f: string): void => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - 1.9 * r, y - 0.2 * r, x - 0.9 * r, y - 1.5 * r, x, y - 0.4 * r); c.bezierCurveTo(x + 0.9 * r, y - 1.5 * r, x + 1.9 * r, y - 0.2 * r, x, y + r); c.fill(); };
function envelope(c: Ctx, x: number, y: number, a: number, k: number, i: number): void { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); box(c, 'rgba(60,40,30,.18)', -16, -9, 36, 24, 2); box(c, ['#fffaf0', '#ffe4e0', '#fff0c8'][((i % 3) + 3) % 3], -18, -12, 36, 24, 2); line(c, '#c8b48e', 1.6, -18, -12, 0, 3, 18, -12); heart(c, 0, 1, 4.6, '#e2483c'); c.restore(); }
/** Poststube: Streifentapete, Holzboden, unten Dielen */
function office(c: Ctx, t: number, wide: boolean): void {
  box(c, '#e6d3ae', -60, -60, 1120, 780, 0); for (let i = 0; i < 24; i++) box(c, 'rgba(196,150,96,.2)', -50 + i * 48, -60, 22, 780, 0);
  if (wide) return; box(c, '#a8744a', -60, 336, 1120, 400, 0); for (let i = 0; i < 6; i++) line(c, '#8c5c38', 3, -60, 362 + i * 34, 1060, 362 + i * 34); box(c, '#7c5234', -60, 326, 1120, 14, 0);
  for (const x of [120, 850]) { box(c, '#8a5c3a', x - 50, 96, 100, 132, 8); box(c, '#bfe0ec', x - 41, 105, 82, 114, 4); oval(c, '#fff', x - 12 + 8 * Math.sin(t * 0.3), 140, 20, 8); line(c, '#8a5c3a', 5, x, 105, x, 219); line(c, '#8a5c3a', 5, x - 41, 160, x + 41, 160); }
}
/** Glasrohr mit Messingringen; on: Klappe führt hierher */
function tube(c: Ctx, x0: number, y0: number, x1: number, y1: number, on: boolean): void {
  line(c, on ? BRASS : '#a89a82', 34, x0, y0, x1, y1); line(c, on ? '#fdf6e0' : '#cbbfa8', 27, x0, y0, x1, y1); const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; line(c, on ? '#fff' : '#ddd3c0', 5, x0 - nx * 8, y0 - ny * 8, x1 - nx * 8, y1 - ny * 8);
  for (let q = 34; q < l - 20; q += 46) { const x = x0 + (dx * q) / l, y = y0 + (dy * q) / l; line(c, on ? BRASS : '#a89a82', 6, x - nx * 18, y - ny * 18, x + nx * 18, y + ny * 18); }
}
/** Kapsel mit Briefen, fliegt in Richtung a */
function pod(c: Ctx, x: number, y: number, a: number, to: number, k: number): void { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); box(c, HUE[to], -27, -14, 54, 28, 13); box(c, BRASS, -27, -13, 9, 26, 5); box(c, BRASS, 18, -13, 9, 26, 5); box(c, '#fffaf0', -14, -11, 28, 22, 5); c.rotate(-a); mark(c, to, 0, 0, 8.5, HUE[to]); c.restore(); }
/** Briefkasten, der sich über Post freut */
function letterbox(c: Ctx, i: number, x: number, y: number, t: number, ok: number): void {
  const j = ok > 0 ? 3 * Math.abs(Math.sin(t * 7 + i)) : 0; c.save(); c.translate(x, y - j); box(c, '#6e4a34', -7, 20, 14, 44 + j, 2); box(c, 'rgba(60,40,20,.25)', -34, -30, 76, 62, 12); c.fillStyle = HUE[i]; c.beginPath(); c.roundRect(-38, -36, 76, 64, [30, 30, 8, 8]); c.fill(); box(c, 'rgba(255,255,255,.28)', -28, -28, 10, 40, 5); mark(c, i, 0, -23, 8, '#fff'); for (const d of [-1, 1]) { oval(c, '#fff', d * 13, -5, 6, 6.6); oval(c, INK, d * 13 + 1.6 * Math.sin(t * 1.3 + i), -7 + (ok > 0 ? 0 : 1), 2.8, 3.2); }
  if (ok > 0) { c.fillStyle = INK; c.beginPath(); c.arc(0, 6, 14, 0, Math.PI); c.fill(); heart(c, 0, 13, 5, '#ff8a9a'); for (let q = 0; q < 3; q++) { const u = (t * 0.7 + q / 3) % 1; c.globalAlpha = 1 - u; heart(c, 20 + 10 * Math.sin(t * 3 + q * 2), -34 - 34 * u, 6, '#e8506a'); c.globalAlpha = 1; } } else { box(c, INK, -17, 9, 34, 7, 3); if (ok < 0) line(c, INK, 4, -21, -17, -8, -13), line(c, INK, 4, 21, -17, 8, -13); } c.restore();
  if (ok < 0) { oval(c, '#d8323c', x + 42, y - 32, 14); line(c, '#fff', 4, x + 37, y - 37, x + 47, y - 27); line(c, '#fff', 4, x + 47, y - 37, x + 37, y - 27); }
}
function postroom(c: Ctx, t: number, b: number): void {
  office(c, t, false); for (const [x, y] of [[330, 60], [430, 60]]) tube(c, x, -70, x, y + 60, true); tube(c, 380, 110, 760, 110, true); tube(c, 760, 110, 760, -70, true); { const u = (t * 0.5) % 1; pod(c, 410 + 330 * u, 110, 0, Math.floor(t * 0.5) % 4, 0.8); }
  box(c, '#8a5c3a', 270, 116, 220, 216, 12); box(c, '#a8744a', 280, 126, 200, 196, 8); for (let i = 0; i < 4; i++) { const x = 330 + (i % 2) * 100, y = 170 + Math.floor(i / 2) * 84; oval(c, BRASS, x, y, 36); oval(c, SHINE, x, y, 31); oval(c, '#4a3424', x, y, 25); mark(c, i, x, y, 13, HUE[i]); if (i === 3) envelope(c, x + 8, y + 12, 0.5, 0.9, 0); } oval(c, BRASS, 380, 212, 17); oval(c, '#fffaf0', 380, 212, 13); line(c, '#d8323c', 3, 380, 212, 380 + 11 * Math.cos(-0.6 + 0.4 * Math.sin(t * 9)), 212 + 11 * Math.sin(-0.6 + 0.4 * Math.sin(t * 9)));
  for (let i = 0; i < 24; i++) { const r = Math.floor(i / 8), x = 520 + (i % 8) * 34 + r * 16, y = 336 - r * 15 - 5 * ((i * 5) % 3); if (x < 804) envelope(c, x, y, ((i * 7) % 9) * 0.12 - 0.5, 1, i); }
  figure(c, 594, 352, 1.75, { coat: '#3a5a8c', skin: '#e0b088', hair: '#8a4a28', up: 0.85 + 0.1 * Math.sin(t * 5), mood: 'oh', i: 0, hat: '#3a5a8c' }); for (let i = 0; i < 6; i++) envelope(c, 660 + i * 26, 352 - ((i * 7) % 3) * 5, 0.3 - i * 0.13, 1.1, i + 1);
  for (let i = 0; i < 5; i++) { const u = (t * 0.28 + i / 5 + b * 0.05) % 1; envelope(c, 470 + 260 * u, 150 + 180 * u * u - 60 * u, t * 1.4 + i, 0.8, i); }
}
function reunion(c: Ctx, t: number, n: number): void {
  office(c, t, false); glow(c, 'rgba(255,240,190,.9)', 500, 220, 300); for (let i = 0; i < 4; i++) letterbox(c, i, 250 + i * 167, 146, t, 1);
  const P = [['#5a7a4a', '#8a5a34', '#2a2024'], ['#b84a6a', '#f0c8a0', '#c87a34'], ['#3f8f86', '#d8a078', '#4a3428']] as const; P.forEach(([coat, skin, hair], i) => { const x = 330 + i * 170; figure(c, x, 366 - 5 * Math.abs(Math.sin(t * 3 + i)), 1.6, { coat, skin, hair, up: 0.55, mood: 'glad', i }); envelope(c, x + 34, 268 - 5 * Math.abs(Math.sin(t * 3 + i)), 0.1 * Math.sin(t * 2 + i), 1.25, i); });
  if (n > 1) for (let i = 0; i < 9 * n; i++) { const u = (t * 0.14 + i * 0.173) % 1; c.globalAlpha = 0.85 * Math.min(1, 4 * (1 - u)); heart(c, 210 + ((i * 137) % 580) + 14 * Math.sin(t * 1.5 + i), 370 - 350 * u, 7 + (i % 3) * 3, ['#e2483c', '#ff8a9a', '#f2b91e'][i % 3]); } c.globalAlpha = 1;
}
function field(c: Ctx, s: JunctionShot, t: number, b: number): void {
  const rows = s.rows!, to = s.to!, run = s.what === 'run', ways = junctionRun(rows, s.sw!, to.length), sw = [...s.sw!], ok = Array<number>(rows + 1).fill(0), turned = Array<number>(sw.length).fill(-9), at: { x: number; y: number; a: number; k: number }[] = []; if (postal) office(c, t, true); else meadow(c);
  // Wo ist welcher Zug, welche Weichen sind schon umgesprungen?
  to.forEach((_, k) => {
    const q = run ? b - k * GAP : -1, gone = run ? Math.max(0, Math.min(k, (b + 0.2) / GAP)) : 0, wait = 420 - (k - gone) * 64; if (q < 0) { at.push({ x: wait, y: Y0, a: 0, k: 1 }); return; }
    ways[k].forEach((i, r) => { if (r < rows && q > RIDE + r * LEG + 0.18) { const n = junctionAt(r, i); sw[n] = 1 - sw[n]; turned[n] = k * GAP + RIDE + r * LEG + 0.18; } });
    if (q < RIDE) { at.push({ x: 420 + 80 * ease(q, 0, RIDE), y: Y0, a: 0, k: 1 }); return; }
    const r = Math.min(rows - 1, Math.floor((q - RIDE) / LEG)), u = Math.min(1, (q - RIDE - r * LEG) / LEG), [x0, y0] = spot(rows, r, ways[k][r]), [x1, y1] = spot(rows, r + 1, ways[k][r + 1]), last = r === rows - 1, end = last ? Math.min(u, 0.62) : u, late = q - RIDE - rows * LEG; if (late > 0) ok[ways[k][rows]] = ways[k][rows] === to[k] && ok[ways[k][rows]] >= 0 ? 1 : -1;
    at.push({ x: x0 + (x1 - x0) * end, y: y0 + (y1 - y0) * end, a: Math.atan2(y1 - y0, x1 - x0), k: last ? 1 - 0.3 * ease(late, 0, 0.4) - 0.7 * ease(late, 0.9, 1.3) : 1 });
  });
  const lane = postal ? tube : rail; lane(c, -60, Y0, 500, Y0, true); const legs: [number, number, number, boolean][] = []; for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) for (const d of [0, 1]) legs.push([r, i, d, sw[junctionAt(r, i)] === d]);
  for (const on of [false, true]) for (const [r, i, d, q] of legs) if (q === on) { const [x0, y0] = spot(rows, r, i), [x1, y1] = spot(rows, r + 1, i + d); lane(c, x0, y0, x1, y1, on); }
  for (let i = 0; i <= rows; i++) { const [x, y] = spot(rows, rows, i); (postal ? letterbox : station)(c, i, x, y + 4, t, ok[i]); }
  for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) {
    const n = junctionAt(r, i), [x, y] = spot(rows, r, i), [x1, y1] = spot(rows, r + 1, i + 1), v = sw[n], q = run ? ease(b - turned[n], 0, 0.22) : n === s.last ? ease(b, 0, 0.25) : 1, side = (v ? 1 : -1) * (2 * q - 1), a = Math.atan2(x1 - x, y1 - y) * side; if (run && b - turned[n] < 0.45) glow(c, 'rgba(255,235,140,.75)', x, y, 46);
    oval(c, 'rgba(0,0,0,.28)', x + 2, y + 4, 25); oval(c, INK, x, y, 24); oval(c, '#f7f3e6', x, y, 19.5); c.save(); c.translate(x, y); c.rotate(-a); line(c, '#1f8a4c', 7, 0, -11, 0, 8); c.fillStyle = '#1f8a4c'; c.beginPath(); c.moveTo(-9, 5); c.lineTo(9, 5); c.lineTo(0, 17); c.fill(); c.restore();
  }
  at.forEach((q, k) => { if (q.k > 0.02) { (postal ? pod : train)(c, q.x, q.y, q.a, to[k], q.k); if (!run) { oval(c, INK, q.x, q.y - 28, 11); c.fillStyle = '#fff'; c.font = '800 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), q.x, q.y - 27.5); } } });
}
/** Zug von der Seite für die erste und die letzte Szene */
function coach(c: Ctx, x: number, y: number, t: number, moving: boolean): void {
  const j = moving ? 1.2 * Math.sin(t * 16) : 0; c.save(); c.translate(x, y + j);
  for (const [d, f] of [[-318, HUE[1]], [-162, HUE[3]]] as const) { box(c, IVORY, d, -84, 146, 76, 8); box(c, f, d, -30, 146, 14, 0); for (let i = 0; i < 3; i++) { box(c, '#ffe7a0', d + 14 + i * 44, -72, 30, 26, 4); oval(c, ['#d9a274', '#f0c8a0', '#7a4a30'][i], d + 29 + i * 44, -54, 7); } cross(c, d + 73, -23, 0.9); for (const w of [28, 118]) { oval(c, INK, d + w, -2, 13); oval(c, '#9aa4ac', d + w, -2, 5); } line(c, INK, 5, d + 146, -14, d + 158, -14); }
  box(c, '#c23a34', 0, -58, 128, 46, 8); box(c, '#9c2b28', 74, -100, 54, 52, 6); box(c, '#ffe7a0', 86, -90, 30, 24, 4); box(c, INK, 20, -92, 18, 36, 3); box(c, INK, 14, -98, 30, 10, 3); c.fillStyle = INK; c.beginPath(); c.moveTo(126, -12); c.lineTo(150, 4); c.lineTo(126, 4); c.fill(); for (const w of [22, 62, 102]) { oval(c, INK, w, -2, 16); oval(c, '#c9ced2', w, -2, 6); }
  for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i / 6) % 1; oval(c, `rgba(255,255,255,${0.55 * (1 - q)})`, 29 - q * (moving ? 170 : 40), -106 - q * 62, 9 + q * 22); } c.restore();
}
function hills(c: Ctx, a: string, m: string, t: number): void { const g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, a); g.addColorStop(1, m); c.fillStyle = g; c.fillRect(-60, -60, 1120, 440); for (let i = 0; i < 4; i++) { const x = ((i * 290 + t * 6) % 1200) - 100; oval(c, 'rgba(255,255,255,.35)', x, 86 + (i % 2) * 44, 62, 14); oval(c, 'rgba(255,255,255,.35)', x + 26, 76 + (i % 2) * 44, 34, 15); } c.fillStyle = '#5d8a72'; c.beginPath(); c.moveTo(-60, 330); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 262 + 26 * Math.sin(x * 0.009) + 9 * Math.sin(x * 0.03)); c.lineTo(1060, 400); c.lineTo(-60, 400); c.fill(); box(c, '#55784f', -60, 322, 1120, 400, 0); box(c, '#7d7466', -60, 388, 1120, 30, 0); for (let x = -50; x < 1060; x += 34) box(c, '#5c4634', x, 392, 20, 9, 1); line(c, '#d5dbe0', 5, -60, 391, 1060, 391); }
export function drawJunction(c: Ctx, s: JunctionShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; postal = !!s.kit;
  if (s.what === 'plan' || s.what === 'run') field(c, s, t, s.n ? b + 60 : b);
  else if (postal) { if (s.what === 'tower') postroom(c, t, b); else reunion(c, t, s.n ?? 3); }
  else if (s.what === 'tower') {
    hills(c, '#8fa9d8', '#ffd9a8', t); box(c, '#8a4f3a', 588, 232, 92, 150, 4); for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) box(c, 'rgba(255,255,255,.08)', 592 + i * 22 + (r % 2) * 8, 238 + r * 24, 18, 9, 1); box(c, IVORY, 566, 150, 136, 84, 6); for (let i = 0; i < 3; i++) box(c, '#ffe7a0', 576 + i * 41, 164, 34, 44, 4); child(c, 634, 206, 0.62, 2, t, 'ask'); box(c, IVORY, 566, 206, 136, 30, 4); c.fillStyle = '#3f5a72'; c.beginPath(); c.moveTo(548, 154); c.lineTo(588, 112); c.lineTo(680, 112); c.lineTo(720, 154); c.fill();
    line(c, '#4a4f56', 7, 752, 384, 752, 196); c.save(); c.translate(752, 206); c.rotate(0.05 * Math.sin(t)); box(c, '#e8e8e8', -62, -8, 66, 16, 4); box(c, '#d8323c', -56, -8, 14, 16, 2); c.restore(); oval(c, INK, 752, 232, 13); oval(c, Math.sin(t * 4) > 0 ? '#ff5a4a' : '#7a2a26', 752, 232, 8); coach(c, 416 - 60 * (1 - ease(b, 0, 1.6)), 388, t, b < 1.6);
  } else {
    hills(c, '#5fb0e6', '#fff0c4', t); glow(c, 'rgba(255,240,160,.8)', 214, 112, 120); oval(c, '#ffe27a', 214, 112, 34); box(c, '#f7f7f2', 470, 156, 270, 176, 6); box(c, '#c9574a', 456, 142, 298, 20, 5); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) if (r || i !== 2) box(c, '#9fd4ea', 488 + i * 50, 186 + r * 68, 34, 40, 4); cross(c, 605, 206, 2.3); box(c, '#5a86a0', 584, 274, 42, 58, 4);
    const go = ease(b, 0, 2); coach(c, 470 - 260 * (1 - go), 388, t, go < 0.98); for (const [x, i] of [[656, 0], [704, 1], [752, 3]] as const) child(c, x, 366, 0.86, i, t, 'glad'); if ((s.n ?? 3) > 1) for (let i = 0; i < 16; i++) { const q = (t * 0.12 + i * 0.173) % 1; c.save(); c.translate(((i * 137) % 760) + 120 + 20 * Math.sin(t + i), 350 - 330 * q); c.fillStyle = HUE[i % 4]; c.beginPath(); c.ellipse(0, 0, 10, 13, 0, 0, 7); c.fill(); line(c, 'rgba(255,255,255,.7)', 1.5, 0, 13, 3 * Math.sin(t * 2 + i), 34); c.restore(); }
  }
  c.restore();
}
export function junctionCard(c: WinCtx): string {
  const { s, esc } = c, x = s.junction!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'tubepost' : 'train', 'play:junction', x.foe)}<b>${esc(say(x.kit ? 'wx_t_1' : 'wx_t'))}</b><p>${esc(say(x.kit ? 'wx_in_1' : 'wx_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${JUNCTION_FILM}">${c.icon(x.kit ? 'Heart' : 'TrainFront')}<span>${esc(say((x.round || x.miss ? 'wx_on' : 'wx_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'wx_go_s_1' : 'wx_go_s', { a: JUNCTION_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'junction', at: 'no' }))}">${esc(say(x.kit ? 'wx_no_1' : 'wx_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
