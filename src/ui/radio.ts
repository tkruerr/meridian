// Radio Heimat im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): das Heimatdorf bei Nacht, sechs Häuser an der
// Ringstraße, erleuchtete Fenster sind Zuhörer. Der Störwagen mit der Schüssel fährt von Haus zu Haus, seine letzten Fahrten bleiben als Pfeile auf der Straße stehen.

import { RADIO_AID, RADIO_HOUSES, radioJam, radioPlan } from '../sim/radio';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const RADIO_FILM = 168; // Platz in FILMS (main.ts)
/** r: Runde; i: Sendung; pick: gewähltes Haus; n: Ergebnis am Ende */
export interface RadioShot { /** 1: Kuchen am Fallschirm */ kit?: number; what: 'scene' | 'watch' | 'play' | 'air' | 'end'; seed: number; r?: number; i?: number; pick?: number; n?: number }
/** Beim ersten Mal wird der Sender gebaut, danach wechseln drei Einleitungen ab. */
export const radioIntro = (x: { nth: number; kit?: number }): string => (x.kit ? (x.nth % 4 === 3 ? 'rho_in1_1' : 'rho_in_1') : x.nth ? 'rho_in' + (1 + ((x.nth - 1) % 3)) : 'rho_in');
export const RADIO_HOP = 0.95; // Sekunden je Fahrt beim Zusehen
const CX = 500, CY = 244, turn = (h: number): number => (h * Math.PI) / 3;
const at = (h: number, a: number, b: number): [number, number] => [CX + a * Math.cos(turn(h)), CY + b * Math.sin(turn(h))];
const home = (h: number): [number, number] => at(h, 214, 122), road = (h: number): [number, number] => at(h, 128, 62);
export const homeSpot = (h: number): readonly [number, number, number, number] => { const [x, y] = home(h); return [x - 52, y - 50, 104, 100]; };
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
/** Kürzere Richtung von Halt zu Halt, damit der Wagen so fährt, wie man es zählt */
const way = (a: number, b: number): number => { const d = (b - a + RADIO_HOUSES) % RADIO_HOUSES; return d > RADIO_HOUSES / 2 ? d - RADIO_HOUSES : d; };
const WALLS = ['#c8a07a', '#b8886e', '#c4b08a', '#a89078', '#ccaa84', '#b49a86'], ROOFS = ['#8a4438', '#6a4a5a', '#94503a', '#5a5470', '#86483e', '#6e4c44'];
function house(c: Ctx, h: number, ears: number, k: number, noise: number, t: number): void {
  const [x, y] = home(h); c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.3)', 0, 40, 46, 8);
  box(c, WALLS[h], -34, -8, 68, 48, 2); box(c, 'rgba(30,20,50,.18)', 14, -8, 20, 48, 0); poly(c, ROOFS[h], -42, -6, -24, -40, 24, -40, 42, -6); poly(c, 'rgba(255,220,170,.16)', -42, -6, -24, -40, -8, -40, -20, -6); box(c, '#5a3c34', 18, -50, 9, 18, 1);
  if (ears) glow(c, `rgba(255,200,110,${0.1 + 0.07 * ears})`, 0, 12, 62);
  for (let i = 0; i < 5; i++) { const on = i < ears && !noise, wx = i < 3 ? -26 + i * 19.5 : -26 + (i - 3) * 39, wy = i < 3 ? -2 : 20; box(c, '#3a2a30', wx - 1.5, wy - 1.5, 16, 17, 2); box(c, on ? '#ffd87a' : '#4a4660', wx, wy, 13, 14, 1); if (on) { oval(c, '#6a4030', wx + 6.5, wy + 7.5 + Math.sin(t * 4 + i * 2 + h) * 0.7, 3.2); box(c, '#6a4030', wx + 2.5, wy + 10.5, 8, 3.5, 1.5); } }
  box(c, '#4a2e28', -5, 21, 11, 19, 1);
  c.restore();
  if (noise) for (let q = 0; q < 4; q++) { c.globalAlpha = noise * (0.5 + 0.5 * Math.sin(t * 30 + q * 2)); const p: number[] = []; for (let i = 0; i < 7; i++) p.push(x - 48 + i * 16, y - 34 + q * 20 + (i % 2 ? -9 : 9) * Math.sin(t * 23 + i + q)); line(c, q % 2 ? '#ff7a5a' : '#ffe0b0', 3.4, ...p); c.globalAlpha = 1; }
}
/** Schild mit der Zahl der Zuhörer */
function plate(c: Ctx, h: number, ears: number): void { const [x, y] = home(h); oval(c, '#2a2434', x + 38, y - 32, 16); oval(c, ears > 3 ? '#ffd87a' : '#f4ead4', x + 38, y - 32, 13.4); c.fillStyle = '#2a2434'; c.font = '700 19px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(ears), x + 38, y - 31); }
function note(c: Ctx, x: number, y: number, k: number, f = '#ffe09a'): void { oval(c, f, x, y, 6 * k, 4.6 * k, -0.4); line(c, f, 2.6 * k, x + 5 * k, y - 1, x + 5 * k, y - 20 * k); line(c, f, 3.4 * k, x + 5 * k, y - 19 * k, x + 13 * k, y - 14 * k); }
function van(c: Ctx, a: number, t: number, going: boolean, left: boolean): void {
  const [x, y] = road(a), hop = going ? Math.abs(Math.sin(t * 16)) * 1.6 : 0; c.save(); c.translate(x, y - hop); if (left) c.scale(-1, 1); oval(c, 'rgba(0,0,0,.35)', 0, 13 + hop, 30, 6);
  box(c, '#1f2620', -28, -13, 56, 24, 4); box(c, '#6a7458', -26, -11, 36, 19, 3); box(c, '#7e8a68', -26, -11, 36, 6, 3); box(c, '#5a644c', 9, -6, 17, 14, 3); box(c, '#c8e0e8', 13, -4, 10, 6, 1.5); oval(c, '#ffe9a0', 27, 4, 3);
  for (const d of [-15, 15]) { oval(c, '#171a18', d, 10, 6.5); oval(c, '#8a8a80', d, 10, 2.6); }
  c.translate(-8, -13); line(c, '#2a302a', 3, 0, 0, 0, -9); c.save(); c.translate(0, -12); c.rotate(-0.5 + Math.sin(t * 2.4) * 0.4); c.fillStyle = '#d8d0c0'; c.beginPath(); c.arc(0, 0, 13, 0.2, Math.PI - 0.2); c.fill(); line(c, '#c4523c', 2.4, 0, 5, 0, -7); oval(c, '#ff6a4a', 0, -8, 2.8 + 0.8 * Math.sin(t * 9)); c.restore(); c.restore();
}
function village(c: Ctx, t: number, glad = false): void {
  box(c, '#232a4c', -60, -60, 1120, 640, 0); for (let i = 0; i < 26; i++) oval(c, `rgba(255,244,214,${0.35 + 0.3 * Math.sin(t * 1.3 + i * 2)})`, (i * 173) % 1000, (i * 37) % 60, 1.5); oval(c, '#ffe8b8', 836, 22, 24); oval(c, '#232a4c', 826, 16, 21);
  poly(c, '#2c3a4e', -60, 580, -60, 62, 120, 34, 300, 56, 520, 30, 720, 58, 900, 40, 1060, 60, 1060, 580); poly(c, '#33484a', -60, 580, -60, 84, 220, 66, 480, 80, 760, 64, 1060, 90, 1060, 580);
  for (const [x, y, k] of [[120, 150, 1.2], [160, 330, 1.4], [70, 260, 1], [880, 170, 1.2], [850, 320, 1.4], [940, 260, 1]]) { box(c, '#3a2c2c', x - 3 * k, y, 6 * k, 18 * k, 1); for (const [q, w] of [[0, 24], [-16, 19], [-30, 13]]) poly(c, '#28463e', x - w * k, y + q * k + 4, x, y + (q - 26) * k, x + w * k, y + q * k + 4); }
  c.strokeStyle = '#4a4654'; c.lineWidth = 44; c.beginPath(); c.ellipse(CX, CY + 10, 128, 62, 0, 0, 7); c.stroke(); c.strokeStyle = '#625c68'; c.lineWidth = 38; c.beginPath(); c.ellipse(CX, CY + 10, 128, 62, 0, 0, 7); c.stroke();
  oval(c, '#2f5a50', CX, CY + 8, 99, 38); oval(c, '#3a6a86', CX, CY + 10, 62, 20); oval(c, 'rgba(200,230,240,.25)', CX - 14 + Math.sin(t) * 4, CY + 6, 26, 5); if (!glad) for (const [d, e] of [[-10, 0], [14, 6]]) { const q = d + Math.sin(t * 0.7 + d) * 10; oval(c, '#f0ead8', CX + q, CY + 8 + e, 7, 4); oval(c, '#f0ead8', CX + q + 6, CY + 2 + e, 3.4); poly(c, '#f0a040', CX + q + 9, CY + 1 + e, CX + q + 14, CY + 3 + e, CX + q + 9, CY + 4 + e); }
}
const TRAIL = (): string => (sweet ? '#3f62a8' : '#ff9a6a');
/** 1: Kuchen am Fallschirm im verschneiten Dorf; statt des Störwagens dreht ein hungriger Wachtmeister seine Runden */
let sweet = false;
function gateau(c: Ctx, x: number, y: number, k: number, i: number, chute = 0, t = 0): void {
  c.save(); c.translate(x, y); if (chute) c.rotate(0.1 * Math.sin(t * 3 + i)); c.scale(k, k); const f = [['#c4844a', '#ffd6dc', '#d8404f'], ['#6a4030', '#fff4e0', '#e2483c'], ['#e8b85a', '#fffaf0', '#7a4aa0']][((i % 3) + 3) % 3];
  if (chute) { for (const d of [-26, -9, 9, 26]) line(c, '#7a6a70', 1.4, d * 0.6, -12, d, -46); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, -46, 32, Math.PI, 0); for (let q = 0; q < 4; q++) c.quadraticCurveTo(24 - q * 16, -53, 16 - q * 16, -46); c.fill(); for (let q = 0; q < 7; q++) oval(c, '#d8404f', -22 + q * 7.4, -56 - 11 * Math.sin((q + 0.6) * 0.42), 2.8); }
  oval(c, '#d8dce8', 0, 14, 24, 4.5); box(c, f[0], -18, -8, 36, 21, 4); box(c, f[1], -18, -9, 36, 9, 4); for (let q = 0; q < 4; q++) oval(c, f[1], -13 + q * 8.8, 1, 4.2, 4 + (q % 2) * 2.6); for (const d of [-10, 0, 10]) oval(c, f[2], d, -11, 3.8); c.restore();
}
/** Schnee auf Dach und Fensterbrett */
function snowcap(c: Ctx, h: number, k: number): void { const [x, y] = home(h); c.save(); c.translate(x, y); c.scale(k, k); poly(c, '#fff8ee', -45, -8, -26, -43, 26, -43, 45, -8, 34, -13, 24, -7, 12, -14, 0, -8, -13, -14, -24, -7, -35, -13); poly(c, 'rgba(190,130,130,.22)', 45, -8, 26, -43, 8, -43, 22, -9, 34, -13); box(c, '#7a4c40', 17, -58, 11, 17, 1); box(c, '#fff8ee', 15, -61, 15, 5, 2.5); for (let q = 0; q < 2; q++) oval(c, '#fff8ee', -30 + q * 60, 40, 14, 5); c.restore(); }
/** Wachtmeister mit Latz und Löffel; full: satt und eingeschlafen */
function warden(c: Ctx, x: number, y: number, t: number, going: boolean, left: boolean, munch: number): void {
  const hop = going ? Math.abs(Math.sin(t * 12)) * 4 : 0; c.save(); c.translate(x, y + 14); if (left) c.scale(-1, 1); oval(c, 'rgba(50,70,110,.28)', 0, 0, 22, 5); c.translate(0, -hop); if (going) c.rotate(0.07 * Math.sin(t * 12));
  for (const d of [-1, 1]) line(c, '#26304a', 7, d * 6, -14, d * 6 + (going ? d * 4 * Math.sin(t * 12) : 0), -2); oval(c, '#4a6a9a', 0, -27, 18, 17); box(c, '#2a3a5a', -17, -22, 34, 5, 2); box(c, '#ffd23c', -4, -23, 8, 7, 1.5); poly(c, '#fffaf0', -9, -41, 9, -41, 7, -25, -7, -25); line(c, '#4a6a9a', 6.5, -14, -34, -20, -22); line(c, '#4a6a9a', 6.5, 14, -35, 23, -42 - 5 * Math.sin(t * 5)); { const hy = -44 - 5 * Math.sin(t * 5); line(c, '#aab4c4', 3, 24, hy + 5, 26, hy - 14); oval(c, '#c8d2e0', 26, hy - 18, 4.6, 6.4); }
  oval(c, '#e8b48c', 0, -51, 12, 11.5); for (const d of [-1, 1]) { oval(c, '#f09a88', d * 8, -47, 3, 2.2); oval(c, '#1a1620', d * 4 + 1, -53, 1.6, munch ? 0.7 : 2.1); } oval(c, '#e09a78', 1.5, -49.5, 2.6, 2.2); for (const d of [-1, 1]) oval(c, '#6a4a34', 1 + d * 4.6, -46 + (munch ? Math.sin(t * 18) : 0), 5, 2.3, d * 0.35); box(c, '#2a3a5a', -12, -63, 24, 8, 3); box(c, '#1a2238', -3, -57, 19, 3.4, 1.6); oval(c, '#ffd23c', 1, -61, 2.4); c.restore();
}
function hamlet(c: Ctx, t: number): void {
  box(c, '#c08a9a', -60, -60, 1120, 640, 0); glow(c, 'rgba(255,214,170,.75)', 760, 40, 260); poly(c, '#e0c0c4', -60, 580, -60, 62, 120, 20, 300, 56, 520, 14, 720, 58, 900, 26, 1060, 60, 1060, 580); poly(c, '#fbe6da', -60, 580, -60, 88, 220, 66, 480, 82, 760, 64, 1060, 92, 1060, 580);
  for (const [x, y, k] of [[120, 150, 1.2], [160, 330, 1.4], [70, 260, 1], [880, 170, 1.2], [850, 320, 1.4], [940, 260, 1]]) { box(c, '#6a4a3c', x - 3 * k, y, 6 * k, 18 * k, 1); for (const [q, w] of [[0, 24], [-16, 19], [-30, 13]]) { poly(c, '#4a7a6c', x - w * k, y + q * k + 4, x, y + (q - 26) * k, x + w * k, y + q * k + 4); poly(c, '#fff8ee', x - w * k * 0.55, y + (q - 10) * k, x, y + (q - 26) * k, x + w * k * 0.55, y + (q - 10) * k, x + w * k * 0.2, y + (q - 14) * k, x, y + (q - 9) * k, x - w * k * 0.25, y + (q - 14) * k); } }
  c.strokeStyle = '#dcbcb4'; c.lineWidth = 46; c.beginPath(); c.ellipse(CX, CY + 10, 128, 62, 0, 0, 7); c.stroke(); c.strokeStyle = '#ecd2c6'; c.lineWidth = 38; c.beginPath(); c.ellipse(CX, CY + 10, 128, 62, 0, 0, 7); c.stroke(); oval(c, '#fff4ea', CX, CY + 8, 99, 38); oval(c, '#a8d4ea', CX - 36, CY + 14, 34, 12); oval(c, '#d4eefa', CX - 42, CY + 12, 14, 4);
  box(c, '#6a4a3c', CX + 27, CY + 10, 8, 12, 1); for (const [q, w] of [[0, 25], [-17, 20], [-32, 13]]) poly(c, '#3f7a5c', CX + 31 - w, CY + 13 + q, CX + 31, CY - 14 + q, CX + 31 + w, CY + 13 + q); for (let i = 0; i < 8; i++) oval(c, i % 2 ? (Math.sin(t * 4 + i) > 0 ? '#ffe08a' : '#e0a850') : '#e2483c', CX + 31 + ((i * 13) % 30) - 15 + (i > 5 ? 3 : 0), CY + 9 - ((i * 11) % 34), 2.8); oval(c, '#ffd23c', CX + 31, CY - 47, 5);
}
function flakes(c: Ctx, t: number): void { for (let i = 0; i < 44; i++) { const u = (t * (0.07 + (i % 4) * 0.015) + i * 0.137) % 1; oval(c, 'rgba(255,255,255,.85)', ((i * 197) % 1060) - 30 + 14 * Math.sin(t + i), 440 * u - 20, 1.8 + (i % 3)); } }
function bakery(c: Ctx, t: number): void {
  box(c, '#f0d8b8', -60, -60, 1120, 640, 0); for (let i = 0; i < 12; i++) for (let q = 0; q < 6; q++) oval(c, 'rgba(216,120,90,.22)', -20 + i * 92 + (q % 2) * 46, 20 + q * 62, 7); box(c, '#a8744a', -60, 372, 1120, 300, 0);
  box(c, '#8a5c3a', 256, 66, 146, 126, 8); box(c, '#5a78a8', 266, 76, 126, 106, 4); poly(c, '#e8f0fa', 266, 182, 266, 150, 310, 132, 350, 152, 392, 138, 392, 182); for (let i = 0; i < 10; i++) oval(c, '#fff', 270 + ((i * 47) % 118), 80 + ((i * 31 + t * 16) % 98), 2); line(c, '#8a5c3a', 5, 329, 76, 329, 182);
  box(c, '#7a4a44', 640, 90, 170, 290, 12); box(c, '#94605a', 648, 98, 154, 40, 6); for (let i = 0; i < 3; i++) oval(c, '#ffe08a', 672 + i * 52, 118, 8); box(c, '#3a2024', 660, 156, 130, 106, 8); glow(c, 'rgba(255,160,70,.8)', 725, 220, 100 + 8 * Math.sin(t * 7)); gateau(c, 725, 226, 1.5, 0); box(c, '#d8b078', 668, 148, 114, 7, 3);
  line(c, '#d8c8a8', 2, 420, 92, 520, 104, 624, 88); for (let i = 0; i < 4; i++) { c.save(); c.translate(440 + i * 50, 97 + 3 * Math.sin(i * 2)); c.rotate(0.06 * Math.sin(t * 2 + i)); box(c, ['#fffaf0', '#ffd6dc', '#d8e8f4', '#fff0c0'][i], -15, 0, 30, 30, 2); for (let q = 0; q < 4; q++) oval(c, '#d8404f', -8 + (q % 2) * 16, 8 + (q >> 1) * 14, 2.4); c.restore(); }
  figure(c, 500, 362, 2, { coat: '#d8604c', skin: '#f0c8a0', hair: '#e8e4e0', up: 0.5 + 0.06 * Math.sin(t * 3), mood: 'glad', i: 1 }); box(c, '#fffaf0', 480, 262, 40, 62, 8);
  box(c, '#8c5c38', 220, 306, 560, 18, 5); box(c, '#c08a58', 220, 302, 560, 12, 5); box(c, '#a06c42', 240, 320, 520, 120, 0); for (let i = 0; i < 3; i++) gateau(c, 290 + i * 84, 284, 1.45, i); { const u = 0.5 + 0.5 * Math.sin(t * 1.4); gateau(c, 610, 262 - 34 * u, 1.35, 1, 1, t); }
}
function feast(c: Ctx, t: number, n: number): void {
  for (const h of [4, 5, 3, 0]) { house(c, h, n + 2, 1, 0, t); snowcap(c, h, 1); }
  if (n > 2) { c.save(); c.translate(CX - 40, CY + 12); c.rotate(-1.35); warden(c, 0, 0, 0, false, false, 1); c.restore(); c.fillStyle = '#3a5a8c'; c.font = '700 24px sans-serif'; for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; c.globalAlpha = 1 - u; c.fillText('z', CX - 98 - 14 * u, CY - 22 - 40 * u); c.globalAlpha = 1; } } else { const [x, y] = road(3.2 + t * 0.5); warden(c, x, y, t, true, Math.sin(turn(3.2 + t * 0.5)) > 0, 0); }
  for (const h of [2, 1]) { house(c, h, n + 2, 1, 0, t); snowcap(c, h, 1); }
  for (let i = 0; i < 2 * n; i++) { const x = [470, 532, 310, 690, 256, 746][i], y = 408 + (i % 2) * 8 - Math.abs(Math.sin(t * 4 + i)) * 7; figure(c, x, y, 1.05, { coat: ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e', '#a86a4a'][i], skin: ['#e4b48c', '#a8704c', '#d8a078'][i % 3], hair: ['#4a3028', '#2c2430', '#c8a060'][(i * 2) % 3], up: 0.9, mood: 'glad', i }); gateau(c, x, y - 108, 1, i); }
}
/** Letzte Fahrten als gepunktete Bögen mit Spitze, die neueste am hellsten */
function trail(c: Ctx, stops: readonly number[], n: number): void {
  const from = Math.max(0, stops.length - 1 - n);
  for (let q = from; q < stops.length - 1; q++) {
    const a = stops[q], d = way(a, stops[q + 1]), m = Math.abs(d) * 5, late = (q - from + 1) / Math.max(1, stops.length - 1 - from); c.globalAlpha = 0.35 + 0.65 * late;
    for (let i = 1; i < m; i++) { const [x, y] = road(a + (d * i) / m); if (i < m - 1) oval(c, TRAIL(), x, y + 10, 3.4, 2.6); else { const [u, v] = road(a + (d * (i + 0.4)) / m), g = Math.atan2(v - y, u - x); c.save(); c.translate(x, y + 10); c.rotate(g); poly(c, TRAIL(), -7, -8, 9, 0, -7, 8); c.restore(); } }
    const [x, y] = road(a); c.strokeStyle = TRAIL(); c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 10, 13, 9, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
  }
}
export function drawRadio(c: Ctx, s: RadioShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; sweet = !!s.kit; if (s.what === 'scene') { if (sweet) bakery(c, t); else attic(c, t); c.restore(); return; }
  if (sweet) hamlet(c, t); else village(c, t, s.what === 'end' && (s.n ?? 0) > 2);
  if (sweet && s.what === 'end') { feast(c, t, s.n ?? 1); flakes(c, t); c.restore(); return; }
  if (s.what === 'end') {
    const n = s.n ?? 1; for (const h of [4, 5, 3, 0]) house(c, h, n + 2 - (h % 2 && n < 3 ? 1 : 0), 1, 0, t);
    if (n > 2) { c.save(); c.translate(CX + 4, CY + 4); c.rotate(0.32); c.translate(-road(0)[0], -road(0)[1]); van(c, 0, t, false, false); c.restore(); box(c, 'rgba(70,125,150,.85)', CX - 40, CY + 12, 80, 12, 6); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(210,235,245,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(CX, CY + 16, 34 + ((t * 14 + i * 12) % 36), 9 + ((t * 4 + i * 4) % 11), 0, 0, 7); c.stroke(); } } else van(c, 3.2 + t * 0.5, t, true, Math.sin(turn(3.2 + t * 0.5)) > 0);
    for (const h of [2, 1]) house(c, h, n + 2 - (h % 2 && n < 3 ? 1 : 0), 1, 0, t); for (let i = 0; i < 2 * n; i++) { const x = [470, 532, 310, 690, 256, 746][i]; figure(c, x, 408 + (i % 2) * 8 - Math.abs(Math.sin(t * 4 + i)) * 7, 1.05, { coat: ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e', '#a86a4a'][i], skin: ['#e4b48c', '#a8704c', '#d8a078'][i % 3], hair: ['#4a3028', '#2c2430', '#c8a060'][(i * 2) % 3], up: 0.6 + 0.35 * Math.sin(t * 4 + i), mood: 'glad', i }); }
    for (let i = 0; i < 3 * n; i++) { const u = (t * 0.22 + i / (3 * n)) % 1; c.globalAlpha = Math.sin(u * Math.PI); note(c, 250 + ((i * 197) % 500), 300 - 220 * u, 1.1, ['#ffe09a', '#ffb08a', '#a8e0d8'][i % 3]); } c.globalAlpha = 1; c.restore(); return;
  }
  const r = radioPlan(s.seed)[s.r ?? 0], i = s.i ?? 0, watch = s.what === 'watch', air = s.what === 'air', ears = r.ears[i], jam = radioJam(r, i);
  let pos: number, going = false, d = 0, past: readonly number[];
  if (watch) { const q = Math.min(r.shown - 1, Math.max(0, Math.floor((b - 0.7) / RADIO_HOP))), u = q < r.shown - 1 && b > 0.7 ? ease(b - 0.7 - q * RADIO_HOP, 0.1, 0.66) : 0; d = q < r.shown - 1 ? way(r.stops[q], r.stops[q + 1]) : 0; pos = r.stops[q] + d * u; going = u > 0 && u < 1; past = r.stops.slice(0, q + 1); }
  else { const from = r.stops[r.shown + i - 1], u = air ? ease(b, 0, 0.6) : 0; d = way(from, jam); pos = from + d * u; going = air && u < 1; past = r.stops.slice(0, r.shown + i + (air && u >= 1 ? 1 : 0)); }
  const hit = air && s.pick === jam, late = air ? ease(b, 0.55, 0.8) : 0, left = d ? -Math.sin(turn(pos)) * d < 0 : Math.sin(turn(pos)) > 0;
  const put = (h: number): void => { house(c, h, watch ? 0 : ears[h], air && h === s.pick ? 1.08 : 1, air && h === jam && !sweet ? late : 0, t); if (sweet) snowcap(c, h, air && h === s.pick ? 1.08 : 1); };
  for (const h of [4, 5]) put(h); trail(c, past, r.steps.length + 1); for (const h of [3, 0]) put(h); if (sweet) { const [x, y] = road(pos); warden(c, x, y, t, going, left, hit && b > 1.1 ? 1 : 0); } else van(c, pos, t, going, left); for (const h of [2, 1]) put(h);
  if (!watch && !air) for (let h = 0; h < RADIO_HOUSES; h++) plate(c, h, ears[h]);
  if (sweet) { flakes(c, t); if (air && s.pick !== undefined) { // der Kuchen schwebt ein; steht der Wachtmeister dort, isst er ihn
    const [x, y] = home(s.pick), [wx, wy] = road(jam), u = ease(b, 0, 0.8), e = hit ? ease(b, 0.8, 1.1) : 0, gx = x + (wx - x) * e, gy = y - 40 + (wy - 24 - y + 40) * e; if (!hit) plate(c, s.pick, ears[s.pick]);
    if (b < 0.85) gateau(c, 500 + (x - 500) * u, -10 + (y - 30) * u, 1.15, picked(s), 1, t); else if (b < 1.5) { c.globalAlpha = 1 - ease(b, hit ? 1.1 : 1, 1.5); gateau(c, gx, gy, 1.15 * (1 - 0.5 * ease(b, 1.1, 1.5)), picked(s)); c.globalAlpha = 1; }
    if (hit && b > 1.1) for (let i = 0; i < 10; i++) { const f = Math.min(1, (b - 1.1) / 0.8), a = i * 0.63; c.globalAlpha = 1 - f; oval(c, i % 2 ? '#c4844a' : '#ffd6dc', wx + Math.cos(a) * 34 * f, wy - 34 + Math.sin(a) * 22 * f + 30 * f * f, 3.4); c.globalAlpha = 1; }
    if (!hit) for (let i = 0; i < Math.max(1, ears[s.pick]); i++) { const f = b - 0.95 - i * 0.08; if (f > 0) { c.globalAlpha = Math.max(0, 1 - f); gateau(c, x - 36 + i * 18, y - 48 - 34 * f, 0.42, i); c.globalAlpha = 1; } }
  } c.restore(); return; }
  if (air && s.pick !== undefined) { // das Lied fliegt herbei: beim falschen Haus zerbricht es im Rauschen
    const [x, y] = home(s.pick); for (let q = 0; q < 6; q++) { const u = Math.max(0, Math.min(1, b / 0.8 - q * 0.13)), e = u * (2 - u); if (u <= 0 || (u >= 1 && !hit)) continue; if (hit && u >= 1) { const f = Math.min(1, (b - 0.8 - q * 0.1) / 0.7); c.globalAlpha = Math.max(0, 1 - f); c.save(); c.translate(x - 40 + q * 16, y - 30 + 70 * f * f); c.rotate(q + f * 4); note(c, 0, 0, 0.9, '#c8a8a0'); c.restore(); c.globalAlpha = 1; } else note(c, CX + (x - CX) * e + Math.sin(u * 9 + q) * 12, 20 + (y - 30) * e, 1.1); }
    if (!hit) { plate(c, s.pick, ears[s.pick]); for (let q = 0; q < Math.max(2, ears[s.pick] + 1); q++) { const u = Math.max(0, b - 0.75 - q * 0.08); if (u > 0) { c.globalAlpha = Math.max(0, 1 - u); note(c, x - 34 + q * 15, y - 48 - 34 * u, 0.9, q % 2 ? '#a8e0d8' : '#ffe09a'); c.globalAlpha = 1; } } }
  }
  c.restore();
}
const picked = (s: RadioShot): number => (s.r ?? 0) + (s.i ?? 0);
function attic(c: Ctx, t: number): void {
  box(c, '#4a3630', -60, -60, 1120, 640, 0); poly(c, '#6a4c3c', 120, 420, 120, 240, 500, -40, 880, 240, 880, 420); for (let i = 0; i < 7; i++) line(c, 'rgba(40,24,24,.35)', 3, 180 + i * 107, 30 + Math.abs(i - 3) * 62, 180 + i * 107, 420);
  for (const d of [-1, 1]) { line(c, '#3a2622', 26, 500 + 400 * d, 254, 500, -40); line(c, '#8a6248', 6, 500 + 394 * d, 240, 500, -50); } line(c, '#3a2622', 18, 270, 130, 730, 130); line(c, '#8a6248', 4, 276, 124, 724, 124);
  oval(c, '#3a2622', 500, 66, 47); oval(c, '#26305a', 500, 66, 39); oval(c, '#ffe8b8', 512, 56, 13); oval(c, '#26305a', 506, 52, 11); line(c, '#3a2622', 5, 461, 66, 539, 66); line(c, '#3a2622', 5, 500, 27, 500, 105);
  line(c, '#2a1e1e', 2.4, 304, 130, 304, 182); glow(c, 'rgba(255,205,120,.55)', 304, 206, 200); poly(c, '#c4523c', 280, 202, 328, 202, 316, 178, 292, 178); oval(c, '#fff0c0', 304, 204, 11, 7); // Lampe
  line(c, '#d8c8a8', 2, 470, 150, 640, 142); for (let i = 0; i < 4; i++) box(c, ['#e8dcc0', '#a8c0c8', '#d8a878', '#c8d0a8'][i], 484 + i * 38, 150 - i * 2, 26, 32, 1); // Wäscheleine mit Zetteln
  figure(c, 392, 352, 2, { coat: '#4e6a86', skin: '#d8a078', hair: '#4a3028', up: 0.42 + 0.06 * Math.sin(t * 2), mood: 'glad', i: 0 });
  box(c, '#2e1e1c', 236, 304, 528, 18, 4); box(c, '#9a6a48', 236, 300, 528, 14, 4); box(c, '#6a4632', 236, 314, 528, 120, 0); for (let i = 0; i < 4; i++) box(c, '#58382a', 256 + i * 126, 326, 110, 70, 4);
  box(c, '#3a221c', 526, 196, 176, 106, 14); box(c, '#a8683c', 530, 200, 168, 98, 12); box(c, '#c8854c', 530, 200, 168, 10, 8); oval(c, '#3a2620', 574, 250, 33); for (let i = -2; i < 3; i++) line(c, '#d8b078', 3, 574 - Math.sqrt(900 - i * i * 100), 250 + i * 10, 574 + Math.sqrt(900 - i * i * 100), 250 + i * 10); // Radio
  box(c, '#ffe6a8', 618, 216, 68, 26, 4); for (let i = 0; i < 6; i++) line(c, '#8a5a30', 1.6, 625 + i * 11, 220, 625 + i * 11, i % 2 ? 228 : 233); line(c, '#d8382c', 3, 652 + 24 * Math.sin(t * 0.8), 219, 652 + 24 * Math.sin(t * 0.8), 239); for (const x of [632, 672]) { oval(c, '#3a2620', x, 268, 13); oval(c, '#e0b070', x, 267, 10); line(c, '#3a2620', 3, x, 267, x + 7 * Math.sin(t * 0.8), 260); }
  line(c, '#2a2424', 3.4, 672, 198, 706, 150, 690, 120, 730, 76); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#ffe09a'; c.lineWidth = 3; c.beginPath(); c.arc(730, 76, 10 + 40 * u, -1.1, 0.5); c.stroke(); } c.globalAlpha = 1;
  line(c, '#2a2424', 5, 456, 300, 456, 236); box(c, '#2a2424', 440, 298, 32, 7, 3); oval(c, '#2a2424', 456, 222, 15, 20); oval(c, '#c8ccd0', 456, 222, 12, 17); for (const d of [-6, 0, 6]) line(c, '#6a7078', 2, 446, 222 + d, 466, 222 + d); // Mikrofon
  for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); note(c, 580 + 40 * i + 12 * Math.sin(u * 7), 186 - 110 * u, 1.1); } c.globalAlpha = 1;
  oval(c, '#2c2430', 722, 292, 21, 11); oval(c, '#2c2430', 704, 281, 9); poly(c, '#2c2430', 697, 276, 699, 266, 704, 274); poly(c, '#2c2430', 705, 274, 710, 267, 711, 277); line(c, '#2c2430', 5, 742, 292, 756, 284 + 6 * Math.sin(t * 2)); // Katze
}
export function radioCard(c: WinCtx): string {
  const { s, esc } = c, x = s.radio!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'cakedrop' : 'radio', 'play:radio')}<b>${esc(say(x.kit ? 'rho_t_1' : 'rho_t'))}</b><p>${esc(say(radioIntro(x)))}</p><div class="aims"><button data-a="film" data-v="${RADIO_FILM}">${c.icon('Play')}<span>${esc(say(x.kit ? 'rho_go_1' : 'rho_go'))}<small>${esc(say(x.kit ? 'rho_go_s_1' : 'rho_go_s', { a: RADIO_AID[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'radio', picks: null }))}">${esc(say(x.kit ? 'rho_no_1' : 'rho_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
