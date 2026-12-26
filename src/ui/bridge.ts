// Die Schneebrücke: vier Reihen Eisplatten über einer Spalte, je Reihe trägt nur eine (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { ease, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const POLAR_FILM = 17; // Platz in FILMS (main.ts)
/** path: tragende Platten, steps: gewählte; look zeigt den Weg, step den letzten Schritt, fall den Einbruch, over das Ziel */
export interface BridgeShot { path: readonly number[]; steps: readonly number[]; what: 'look' | 'ask' | 'step' | 'fall' | 'over' }
const INK = '#0b1220', ROW = [{ y: 346, k: 1 }, { y: 291, k: 0.8 }, { y: 246, k: 0.64 }, { y: 210, k: 0.51 }];
const spot = (row: number, lane: number): [number, number, number] => { const r = ROW[row]; return [500 + (lane - 1) * 122 * r.k, r.y, r.k]; };
/** Fläche einer Eisplatte im Bild, zum Antippen. */
export const plateSpot = (row: number, lane: number): [number, number, number, number] => { const [x, y, k] = spot(row, lane); return [x - 58 * k, y - 26 * k, 116 * k, 66 * k]; };
export const LOOK_S = 0.75; // so lange leuchtet jede Platte, bevor die nächste dran ist

function hiker(c: Ctx, x: number, t: number, i: number, walk: number, coat: string): void {
  const a = Math.sin(t * 9 + i * 2) * 5 * walk; c.save(); c.translate(x, -Math.abs(a) * 0.5); line(c, '#26324a', 8, -4, -16, -4 - a, -2); line(c, '#26324a', 8, 5, -16, 5 + a, -2);
  c.fillStyle = coat; c.beginPath(); c.roundRect(-14, -48, 28, 36, 10); c.fill(); oval(c, '#f4ead2', 0, -58, 15, 15); oval(c, coat, 0, -61, 14, 12); oval(c, '#e8b98c', 1, -56, 9, 8); for (const d of [-3, 5]) oval(c, INK, d, -57, 1.8, 2.2); line(c, coat, 7, 10, -40, 20, -30 + a); line(c, '#8a6434', 2.6, 21, -46 + a, 24, -2); c.restore();
}
function team(c: Ctx, x: number, y: number, k: number, t: number, walk: number, sink: number): void {
  c.save(); c.translate(x, y + 60 * sink * k); c.scale(k, k); if (sink) { c.beginPath(); c.rect(-90, -110, 180, 112 - 60 * sink); c.clip(); c.rotate(0.12 * Math.sin(t * 14)); } oval(c, 'rgba(20,40,70,.25)', 0, 1, 46, 7);
  hiker(c, -24, t, 0, walk, '#d9483a'); hiker(c, 0, t, 1, walk, '#e6a43a'); hiker(c, 24, t, 2, walk, '#3c7fc0'); line(c, '#8a6434', 2.4, -14, -32, 10, -30, 34, -32); c.restore();
}
function plate(c: Ctx, row: number, lane: number, lit: number, bad: number, t: number): void {
  const [x, y, k] = spot(row, lane), sway = 1.6 * Math.sin(t * 1.3 + row * 2 + lane * 3) * k, w = 53 * k, h = 17 * k; c.save(); c.translate(x, y + sway + 26 * bad * k); if (bad) c.rotate(0.13 * bad * (lane - 0.5));
  c.fillStyle = '#5f8fb4'; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * 0.72, 30 * k); c.lineTo(-w * 0.1, 46 * k); c.lineTo(w * 0.6, 32 * k); c.lineTo(w, 0); c.fill();
  c.fillStyle = lit ? `rgb(${Math.round(222 + 33 * lit)},${Math.round(238 - 14 * lit)},${Math.round(248 - 130 * lit)})` : '#deeef8'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i * Math.PI * 2) / 9, r = 1 + 0.09 * Math.sin(i * 5 + row * 3 + lane * 7); c.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r); } c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2 * k; c.beginPath(); c.ellipse(0, -2 * k, w * 0.82, h * 0.72, 0, 3.4, 5.6); c.stroke();
  if (lit) for (const [dx, dy] of [[-12, 3], [3, -5], [15, 4]]) { oval(c, `rgba(150,96,20,${lit})`, dx * k, dy * k, 5 * k, 3.4 * k); }
  if (bad) { c.strokeStyle = '#2c587c'; c.lineWidth = 2.6 * k; for (const a of [0.3, 1.7, 2.9, 4.2, 5.4]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w * 0.45, Math.sin(a) * h * 0.5 + 2); c.lineTo(Math.cos(a + 0.25) * w * 0.9, Math.sin(a + 0.25) * h * 0.9); c.stroke(); } }
  c.restore();
}
export function drawBridge(c: Ctx, s: BridgeShot, t: number, b: number, still: boolean): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#101c3f'); g.addColorStop(1, '#4a6a9c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 760);
  for (let i = 0; i < 50; i++) oval(c, `rgba(240,246,255,${0.3 + 0.3 * Math.sin(t * 1.4 + i * 2.3)})`, (i * 187.3) % 1000, (i * 53.7) % 130, 1 + (i % 3) * 0.5);
  for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -60; x <= 1060; x += 25) c.lineTo(x, 34 + k * 20 + 17 * Math.sin(x * 0.009 + t * 0.35 + k)); for (let x = 1060; x >= -60; x -= 25) c.lineTo(x, 92 + k * 22 + 21 * Math.sin(x * 0.009 + t * 0.35 + k + 0.4)); c.fillStyle = ['rgba(110,230,170,.17)', 'rgba(90,200,220,.13)', 'rgba(170,130,240,.11)'][k]; c.fill(); }
  c.fillStyle = '#9fbcdc'; c.beginPath(); c.moveTo(-60, 200); for (let i = 0; i <= 14; i++) c.lineTo(-60 + i * 80, i % 2 ? 176 - ((i * 37) % 44) : 180); c.lineTo(1060, 200); c.fill();
  c.fillStyle = '#e4f0f9'; c.beginPath(); c.moveTo(-60, 176); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 172 + 5 * Math.sin(x * 0.02)); c.lineTo(1060, 196); c.lineTo(-60, 196); c.fill(); // andere Seite
  line(c, '#8a6434', 4, 560, 172, 560, 134); c.fillStyle = '#d9483a'; c.beginPath(); c.moveTo(560, 134); c.lineTo(588, 142 + 2 * Math.sin(t * 5)); c.lineTo(560, 151); c.fill();
  const d = c.createLinearGradient(0, 190, 0, 420); d.addColorStop(0, '#5486ad'); d.addColorStop(0.35, '#1f4569'); d.addColorStop(1, '#0a1c33'); c.fillStyle = d; c.fillRect(-60, 192, 1120, 240); // Spalte
  for (let i = 0; i < 15; i++) { const x = -50 + i * 78; c.fillStyle = `rgba(150,200,232,${0.1 + (i % 3) * 0.05})`; c.beginPath(); c.moveTo(x, 194); c.lineTo(x + 54, 194); c.lineTo(x + 30, 236 + (i % 4) * 16); c.fill(); }
  const n = s.steps.length, last = n - 1, wrong = last >= 0 && s.steps[last] !== s.path[last], from = (s.what === 'step' || s.what === 'fall') && n ? n - 1 : n;
  const place = (i: number): [number, number, number] => (i ? spot(i - 1, s.steps[i - 1]) : [500, 434, 0.86]), q = s.what === 'step' || s.what === 'fall' ? ease(b, 0.1, 1) : s.what === 'over' ? ease(b, 0.2, 1.3) : 0;
  for (let r = 3; r >= 0; r--) for (let l = 0; l < 3; l++) {
    const on = s.path[r] === l, look = s.what === 'look' && on ? (still ? 1 : Math.max(0, Math.min(1, (b - 0.5 - r * LOOK_S) / 0.18, (0.5 + r * LOOK_S + 1.15 - b) / 0.3))) : 0, gone = r < n && s.steps[r] === l && !on;
    plate(c, r, l, look || (r < n && s.steps[r] === l && on && (r < last || q > 0.9) ? 0.55 : 0), gone ? (r < last || s.what === 'ask' || s.what === 'over' ? 1 : ease(b, 0.9, 1.3)) : 0, t);
  }
  c.fillStyle = '#eef6fc'; c.beginPath(); c.moveTo(-60, 700); c.lineTo(-60, 396); for (let x = -60; x <= 1060; x += 30) c.lineTo(x, 392 + 6 * Math.sin(x * 0.03) + ((x / 30) % 2 ? 5 : 0)); c.lineTo(1060, 700); c.fill(); c.fillStyle = 'rgba(120,170,205,.28)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(80 + i * 180, 436 + (i % 2) * 28, 90, 9, 0, 0, 7); c.fill(); }
  const A = place(from), B = s.what === 'over' ? [500, 184, 0.44] : place(n), m = (i: number): number => A[i] + (B[i] - A[i]) * q, sink = s.what === 'fall' ? ease(b, 1.1, 1.9) : 0, shake = wrong && s.what === 'step' && b > 1 && b < 1.9 ? 4 * Math.sin(b * 50) : 0;
  team(c, m(0) + shake, m(1) - 30 * Math.sin(Math.PI * q) * m(2) + (wrong && (s.what === 'ask' || (s.what === 'step' && b > 1)) ? 20 * m(2) : 0), m(2), t, q > 0 && q < 1 ? 1 : 0, sink);
  if (sink) { for (let i = 0; i < 12; i++) { const e = Math.min(1, (b - 1.1) / 1.3), a = -2.8 + i * 0.22; oval(c, `rgba(235,246,255,${0.85 * (1 - e)})`, B[0] + Math.cos(a) * 95 * e * B[2], B[1] + Math.sin(a) * 90 * e * B[2] + 40 * e * e, 11 * B[2]); } line(c, '#e6b93f', 3, B[0], B[1] + 6, 500 + (B[0] - 500) * 0.4, 400); }
  for (let i = 0; i < 34; i++) { const x = ((i * 97 + t * (26 + (i % 5) * 9)) % 1100) - 50, y = ((i * 61 + t * (18 + (i % 4) * 9)) % 600) - 30; oval(c, 'rgba(255,255,255,.7)', x, y, 1.4 + (i % 3) * 0.7); }
  c.restore();
}
