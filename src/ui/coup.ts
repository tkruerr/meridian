// Umsturz als Szene: der Platz vor dem Regierungssitz bei Nacht (1000 breit, das Handy zeigt etwa 290 bis 710).

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** march: Menschen mit Laternen ziehen zum Tor; quiet: Der Platz ist leer, nur Laternen und Schilder liegen noch da */
export interface CoupShot { what: 'march' | 'quiet'; color: readonly number[] }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#e9e2d0', SK = ['#c9a080', '#6f4730', '#b0835c', '#c09672'], CLOTH = ['#a8453a', '#3f74a0', '#c98a2a', '#6a4a86', '#3f7d5c'];
function lantern(c: Ctx, x: number, y: number, k: number, on: number): void { if (on > 0) glow(c, `rgba(255,190,90,${0.75 * on})`, x, y, 44 * k); line(c, INK, 2.5 * k, x, y - 16 * k, x, y - 10 * k); box(c, INK, x - 8 * k, y - 11 * k, 16 * k, 22 * k, 4 * k); box(c, on > 0 ? GOLD : '#4a4a55', x - 5.5 * k, y - 7 * k, 11 * k, 14 * k, 2 * k); }
export function drawCoup(c: Ctx, s: CoupShot, t: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const on = s.what === 'march', col = `rgb(${s.color.join()})`, g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#0d1433'); g.addColorStop(1, on ? '#4a3560' : '#263350'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420);
  for (let i = 0; i < 40; i++) oval(c, `rgba(255,255,255,${on ? 0.4 + 0.3 * Math.sin(t * 2 + i) : 0.12})`, (i * 173) % 1000, (i * 47) % 170, 1.6); oval(c, on ? '#fdf3cf' : '#7a86a0', 812, 74, 28); oval(c, on ? '#1b1f45' : '#1a2444', 801, 67, 24);
  for (let i = 0; i < 13; i++) { const h = 70 + ((i * 53) % 80), x = -50 + i * 88; box(c, '#1a1f3a', x, 330 - h, 82, h, 2); for (let k = 0; k < 4; k++) if ((i * 3 + k) % (on ? 2 : 5) === 0) box(c, '#e0a850', x + 14 + (k % 2) * 34, 346 - h + (k >> 1) * 30, 13, 17, 1); }
  // Regierungssitz: Treppe, Säulen, Giebel, Fahne
  box(c, '#59607c', 290, 168, 420, 162, 2); c.fillStyle = '#6b7392'; c.beginPath(); c.moveTo(268, 172); c.lineTo(500, 92); c.lineTo(732, 172); c.fill(); box(c, '#7d86a6', 268, 168, 464, 13, 2); for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) { box(c, '#868fb0', 304 + i * 53, 181, 20, 141, 3); if (i < 7) box(c, i % 3 && !on ? '#262d48' : '#ffcf78', 331 + i * 53 - (i === 2 ? 4 : 0), 210, 15, 38, 7); }
  box(c, '#2a2136', 462, 218, 76, 112, 5); if (on) { glow(c, 'rgba(255,214,130,.85)', 500, 276, 84); box(c, '#ffe7ae', 470, 226, 60, 104, 3); } else { box(c, '#4a3a2e', 466, 222, 33, 108, 2); box(c, '#4a3a2e', 501, 222, 33, 108, 2); line(c, '#8a96a8', 6, 478, 280, 522, 280); }
  line(c, IVORY, 4, 500, 94, 500, 28); c.fillStyle = col; c.beginPath(); c.moveTo(502, 30); for (let i = 0; i <= 8; i++) c.lineTo(502 + i * 10, 30 + 4 * Math.sin(t * 4 - i * 0.7)); for (let i = 8; i >= 0; i--) c.lineTo(502 + i * 10, 66 + 4 * Math.sin(t * 4 - i * 0.7)); c.fill();
  for (let i = 0; i < 4; i++) box(c, ['#7d86a6', '#6b7392', '#5d6583', '#4f5774'][i], 262 - i * 22, 326 + i * 9, 476 + i * 44, 10, 1); c.fillStyle = '#343a56'; c.fillRect(-60, 360, 1120, 400); for (let i = 0; i < 60; i++) oval(c, 'rgba(255,255,255,.035)', ((i * 137) % 1060) - 20, 372 + ((i * 53) % 220), 24, 7);
  if (on) for (let r = 0; r < 4; r++) for (let i = 0; i < 9 + r; i++) { // hinten klein, vorn groß; alle ziehen langsam nach oben zum Tor
    const k = 0.62 + r * 0.24, w = 74 + r * 22, x = 500 + (i - (8 + r) / 2) * w + 10 * Math.sin(i * 2.4 + r), y = 398 + r * 44 - 4 * Math.abs(Math.sin(t * 3.4 + i * 1.3 + r)), v = (i * 3 + r) % 5; box(c, CLOTH[v], x - 15 * k, y - 34 * k, 30 * k, 52 * k, 9 * k); oval(c, SK[(i + r) % 4], x, y - 46 * k, 11 * k, 13 * k); oval(c, ['#2a2024', '#15161c', '#7a4524', '#a8a49a'][(i * 2 + r) % 4], x, y - 48 * k, 12.5 * k, 13 * k);
    if ((i + r) % 3 === 0) { line(c, SK[(i + r) % 4], 5 * k, x + 13 * k, y - 26 * k, x + 21 * k, y - 58 * k); lantern(c, x + 21 * k, y - 62 * k + 2 * Math.sin(t * 3 + i), k, 0.85 + 0.15 * Math.sin(t * 7 + i)); } else if ((i + r) % 3 === 1 && r < 3) { line(c, '#8a6a4a', 4 * k, x + 10 * k, y - 20 * k, x + 10 * k, y - 82 * k); box(c, IVORY, x - 14 * k, y - 104 * k, 48 * k, 28 * k, 3 * k); oval(c, CLOTH[(v + 2) % 5], x + 10 * k, y - 90 * k, 8 * k); }
  } else {
    [[330, 432, 1.1, 0], [604, 402, 0.8, 0], [420, 492, 1.4, 1], [700, 468, 1.2, 0], [232, 398, 0.8, 0]].forEach(([x, y, k, a]) => lantern(c, x, y, k, a ? 0.35 + 0.2 * Math.sin(t * 5) : 0)); for (const [x, y, a] of [[520, 440, 0.25], [300, 486, -0.3], [640, 498, 0.1]]) { c.save(); c.translate(x, y); c.rotate(a); line(c, '#6a523a', 5, 26, 0, 78, 6); box(c, '#b8b2a2', -32, -18, 60, 34, 3); oval(c, '#8a4a44', -2, -1, 10, 9); c.restore(); }
    for (let i = 0; i < 70; i++) { const y = ((i * 97 + t * 480) % 680) - 60; line(c, 'rgba(180,200,230,.22)', 2, (i * 61) % 1040, y, ((i * 61) % 1040) - 4, y + 22); }
  }
  c.restore();
}
