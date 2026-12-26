// Fahrt durchs Minenfeld: Blick über das eigene Landungsboot auf drei Fahrrinnen (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const LANE_FILM = 14; // Platz in FILMS (main.ts)
/** free: die Rinne ohne Mine; step: wievielte Reihe; to: gewählte Rinne, danach zeigt die Szene, wie es ausging */
export interface LaneShot { free: number; step: number; clear?: boolean; to?: number }
export const LANE_X = [385, 500, 615];
/** Fläche einer Fahrrinne im Bild, zum Antippen. */
export const laneSpot = (i: number): [number, number, number, number] => [LANE_X[i] - 55, 200, 110, 130];
const TURN = 3.3, HOLD = [1.15, 0.85, 0.62], INK = '#0b1220';
/** Wie weit etwas in Rinne i gerade aus dem Wasser schaut, 0 bis 1. Jede Rinne ist einmal pro Umlauf dran. */
export const peek = (i: number, step: number, t: number): number => {
  const q = (((t - 0.7 - ((i * (step % 2 ? 2 : 1) + step) % 3) * (TURN / 3)) % TURN) + TURN) % TURN, h = HOLD[step] ?? HOLD[2];
  return Math.min(1, Math.max(0, Math.min(q / 0.16, (h - q) / 0.16)));
};
function mine(c: Ctx, x: number, y: number, up: number, t: number): void {
  c.save(); c.beginPath(); c.rect(x - 60, y - 90, 120, 94); c.clip(); c.translate(x, y + 8 + 46 * (1 - up)); c.rotate(0.1 * Math.sin(t * 3));
  for (let i = 0; i < 8; i++) { const a = -Math.PI + i * (Math.PI / 7) - 0.05; line(c, '#39404e', 6, Math.cos(a) * 24, -20 + Math.sin(a) * 24, Math.cos(a) * 37, -20 + Math.sin(a) * 37); oval(c, '#c9402f', Math.cos(a) * 38, -20 + Math.sin(a) * 38, 4.5); }
  oval(c, '#1b212d', 0, -20, 30); oval(c, '#3b4454', -4, -25, 23); oval(c, 'rgba(255,255,255,.35)', -13, -34, 7, 5, -0.6); if (t % 0.7 < 0.35) { oval(c, '#ff5a44', 0, -52, 5); glow(c, 'rgba(255,90,68,.7)', 0, -52, 22); } c.restore();
}
function seal(c: Ctx, x: number, y: number, up: number, t: number): void {
  c.save(); c.beginPath(); c.rect(x - 60, y - 100, 120, 104); c.clip(); c.translate(x, y + 8 + 66 * (1 - up)); oval(c, '#6d7a8c', 0, -8, 27, 34); oval(c, '#7f8da0', 0, -34, 23, 21); oval(c, '#aab6c6', 0, -26, 13, 9);
  for (const d of [-1, 1]) { oval(c, INK, d * 9, -39, 4.2, t % 2.4 < 0.12 ? 0.8 : 5); oval(c, '#fff', d * 9 + 1.5, -41, 1.5); line(c, '#dfe6ef', 1.6, d * 9, -27, d * 25, -30 + 2 * Math.sin(t * 4)); line(c, '#dfe6ef', 1.6, d * 9, -25, d * 25, -23); }
  oval(c, INK, 0, -31, 4, 3); line(c, INK, 2, -5, -24, 0, -22, 5, -24); c.restore();
}
function boat(c: Ctx, x: number, y: number, k: number, tilt: number, t: number, flag: (x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 2.1)); c.rotate(tilt + 0.02 * Math.sin(t * 1.7)); c.scale(k, k);
  c.fillStyle = 'rgba(235,245,250,.5)'; c.beginPath(); c.moveTo(-52, 20); c.lineTo(52, 20); c.lineTo(104, 66); c.lineTo(-104, 66); c.fill();
  for (let i = 0; i < 6; i++) { const q = i % 3, hx = -34 + q * 34 + (i > 2 ? 12 : 0), hy = i > 2 ? -30 : -40; oval(c, '#4b5a3a', hx, hy + Math.sin(t * 2 + i), 12, 11); box(c, '#3a472d', hx - 14, hy + 2 + Math.sin(t * 2 + i), 28, 4, 2); box(c, '#5d6e48', hx - 12, hy + 6, 24, 20, 5); }
  c.fillStyle = '#4d5b6b'; c.beginPath(); c.moveTo(-60, -20); c.lineTo(60, -20); c.lineTo(50, 28); c.lineTo(-50, 28); c.fill(); c.fillStyle = '#2f3b49'; c.fillRect(-60, -22, 120, 7); box(c, '#222b36', -16, 2, 32, 28, 4); oval(c, '#e6b93f', 0, 10, 5);
  line(c, '#d9dee6', 4, 46, -20, 46, -96); flag(48, -96, 42, 28); c.restore();
}
export function drawLanes(c: Ctx, s: LaneShot, t: number, b: number, still: boolean, flag: (x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const sky = c.createLinearGradient(0, 0, 0, 190); sky.addColorStop(0, '#33466b'); sky.addColorStop(0.7, '#c98f7c'); sky.addColorStop(1, '#f3cf9a'); c.fillStyle = sky; c.fillRect(-60, -60, 1120, 260);
  glow(c, 'rgba(255,226,160,.8)', 690, 178, 150); oval(c, '#fff1c4', 690, 178, 30);
  c.fillStyle = '#4b4a63'; c.beginPath(); c.moveTo(-60, 192); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 168 - 16 * Math.sin(x * 0.011) - 9 * Math.sin(x * 0.043)); c.lineTo(1060, 192); c.fill(); for (const x of [340, 470, 590, 820, 160]) { box(c, '#35344b', x, 164, 34, 22, 4); box(c, '#ffcf6b', x + 8, 170, 18, 4, 1); }
  const sea = c.createLinearGradient(0, 188, 0, 562); sea.addColorStop(0, '#8e9aa8'); sea.addColorStop(0.2, '#4c7288'); sea.addColorStop(1, '#17364a'); c.fillStyle = sea; c.fillRect(-60, 188, 1120, 440);
  c.strokeStyle = 'rgba(235,245,250,.28)'; for (let r = 0; r < 9; r++) { const y = 202 + r * r * 4.6; c.lineWidth = 1 + r * 0.3; for (let i = 0; i < 8; i++) { const x = ((i * 157 + r * 71 + t * (8 + r * 3)) % 1160) - 80, w = 14 + r * 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3 - r * 0.6, x + w, y); c.stroke(); } }
  // Drei Rinnen: helle Bahnen, die nach vorn zusammenlaufen
  LANE_X.forEach((x, i) => { const far = 500 + (x - 500) * 0.45; c.fillStyle = s.to === i ? 'rgba(255,236,170,.24)' : 'rgba(235,245,250,.11)'; c.beginPath(); c.moveTo(far - 15, 192); c.lineTo(far + 15, 192); c.lineTo(500 + (x - 500) * 1.35 + 56, 402); c.lineTo(500 + (x - 500) * 1.35 - 56, 402); c.fill(); });
  const done = s.to !== undefined, hit = done && s.to !== s.free, go = done ? ease(b, 0.1, 1.5) : 0;
  LANE_X.forEach((x, i) => {
    const y = 288, up = done || still ? 1 : peek(i, s.step, b), boom = hit && i === s.to && b > 1.25; if (s.clear || up <= 0 || boom) return;
    oval(c, 'rgba(235,245,250,.5)', x, y + 4, 46 + 4 * Math.sin(t * 5), 10); if (i === s.free) seal(c, x, y, up, t); else mine(c, x, y, up, t); oval(c, 'rgba(60,96,116,.55)', x, y + 7, 40, 6);
  });
  const x = 500 + ((done ? LANE_X[s.to!] : 500) - 500) * go, far = done && !hit ? ease(b, 1.5, 3.4) : 0;
  boat(c, x + (500 - x) * 0.5 * far, 368 - 44 * go - 104 * far, 0.92 - 0.2 * go - 0.42 * far, done ? ((LANE_X[s.to!] - 500) / 900) * Math.sin(Math.PI * go) : 0, t, flag);
  if (hit && b > 1.2) { const q = Math.min(1, (b - 1.2) / 1.6), px = LANE_X[s.to!]; for (let i = 0; i < 40; i++) { const a = -2.8 + (i % 10) * 0.25, r = (70 + 45 * (i >> 2 & 3)) * q * (1 + 0.3 * Math.sin(i * 7)); oval(c, `rgba(225,240,250,${0.85 * (1 - q)})`, px + Math.cos(a) * r * 0.55, 290 + Math.sin(a) * r * 1.2 + 130 * q * q, 15 - 5 * q + (i % 3) * 4); } glow(c, `rgba(255,190,90,${0.9 * (1 - q)})`, px, 280, 150); if (b < 1.32) { c.fillStyle = 'rgba(255,240,210,.55)'; c.fillRect(-60, -60, 1120, 700); } }
  for (let i = 0; i < 5; i++) oval(c, `rgba(240,236,228,${0.1 + 0.03 * Math.sin(t + i)})`, ((i * 260 + t * 14) % 1400) - 200, 196 + (i % 3) * 18, 190, 16); // Morgennebel
  c.restore();
}
