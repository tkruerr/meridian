// Jagd auf den Geleitzug: drei Seewege mit je sechs Feldern im Nebel, drei Frachter fahren hintereinander (1000 breit, das Handy zeigt nur etwa 311 bis 689).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const HUNT_FILM = 18; // Platz in FILMS (main.ts)
/** from: Feld des ersten Frachters, shots: beschossene Felder, what: zielen, Schuss (der letzte), Ende mit allen Schiffen */
export interface HuntShot { lane: number; from: number; storm: number; radio: number; boat: number; shots: readonly number[]; what: 'aim' | 'fire' | 'end'; flagOf: { tag: string; color: readonly number[] } }
const X0 = 320, Y0 = 92, CW = 60, CH = 82, INK = '#0b1220', IVORY = '#f4ead2';
/** Fläche eines Seefelds im Bild, zum Antippen. */
export const cellSpot = (i: number): [number, number, number, number] => [X0 + (i % 6) * CW, Y0 + Math.floor(i / 6) * CH, CW, CH - 4];

function freighter(c: Ctx, t: number, burn: number, flag: (x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.translate(0, 2 * Math.sin(t * 1.7)); c.rotate(burn ? 0.2 * Math.min(1, burn) : 0.02 * Math.sin(t * 1.3)); c.fillStyle = burn ? '#5a4a48' : '#7a4a3c'; c.beginPath(); c.moveTo(-27, 2); c.lineTo(28, 2); c.lineTo(21, 17); c.lineTo(-22, 17); c.fill(); box(c, burn ? '#6e6a66' : '#e8e2d2', -24, -15, 13, 17, 2); box(c, '#39424e', -20, -24, 5, 9, 1); for (let i = 0; i < 3; i++) box(c, burn ? '#4e4a4a' : ['#d9a23a', '#4f8fc0', '#5fa86b'][i], -7 + i * 10, -6, 9, 8, 1); if (!burn) { line(c, '#39424e', 1.6, 24, 2, 24, -22); flag(9, -22, 15, 10); } c.restore();
}
export function drawHunt(c: Ctx, s: HuntShot, t: number, b: number, flag: (x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 562); g.addColorStop(0, '#2f6d8c'); g.addColorStop(1, '#174260'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 760);
  c.strokeStyle = 'rgba(220,240,250,.16)'; c.lineWidth = 2.4; for (let r = 0; r < 13; r++) for (let i = 0; i < 10; i++) { const x = ((i * 118 + r * 47 + t * 9) % 1180) - 80, y = 14 + r * 44; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 8, x + 24, y); c.quadraticCurveTo(x + 36, y + 8, x + 48, y); c.stroke(); }
  // Küsten links und rechts
  for (const d of [0, 1]) { c.fillStyle = '#c9b37c'; c.beginPath(); c.moveTo(d * 1000 + (d ? 60 : -60), -60); for (let y = -60; y <= 700; y += 30) c.lineTo(d ? 806 + 26 * Math.sin(y * 0.023) + 12 * Math.sin(y * 0.07) : 180 - 26 * Math.sin(y * 0.02) + 12 * Math.sin(y * 0.08), y); c.lineTo(d * 1000 + (d ? 60 : -60), 700); c.fill(); c.fillStyle = '#7fa06a'; c.beginPath(); c.moveTo(d * 1000 + (d ? 60 : -60), -60); for (let y = -60; y <= 700; y += 30) c.lineTo(d ? 828 + 26 * Math.sin(y * 0.023) + 9 * Math.sin(y * 0.07) : 158 - 26 * Math.sin(y * 0.02) + 9 * Math.sin(y * 0.08), y); c.lineTo(d * 1000 + (d ? 60 : -60), 700); c.fill(); }
  const n = s.shots.length, last = s.shots[n - 1], isShip = (i: number): boolean => Math.floor(i / 6) === s.lane && i % 6 >= s.from && i % 6 < s.from + 3, flash = s.what === 'fire' ? ease(b, 0, 0.5) : 1;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    const i = r * 6 + k, x = X0 + k * CW, y = Y0 + r * CH, cx = x + CW / 2, cy = y + CH / 2 - 2, shot = s.shots.includes(i) && (i !== last || flash >= 1), hit = shot && isShip(i), age = i === last && s.what === 'fire' ? b - 0.5 : 9;
    box(c, (r + k) % 2 ? 'rgba(12,36,58,.42)' : 'rgba(20,52,78,.42)', x + 1.5, y + 1.5, CW - 3, CH - 7, 7);
    if (r === s.storm) { for (const [dx, dy, q] of [[-12, -6, 15], [8, -9, 18], [18, 1, 12], [-4, 2, 15]]) oval(c, '#3d4656', cx + dx, cy + dy, q, q * 0.72); if ((t * 1.3 + k * 0.37) % 1.7 < 0.16) line(c, '#ffe27a', 3.4, cx + 4, cy + 8, cx - 5, cy + 19, cx + 4, cy + 20, cx - 3, cy + 32); for (let q = 0; q < 3; q++) { const w = (t * 2.4 + q / 3 + k * 0.2) % 1; line(c, 'rgba(180,205,230,.5)', 1.6, cx - 12 + q * 12, cy + 12 + 16 * w, cx - 15 + q * 12, cy + 19 + 16 * w); } continue; }
    if (hit || (s.what === 'end' && isShip(i))) {
      c.save(); c.translate(cx + (s.what === 'end' && !hit ? 9 * Math.sin(t * 0.7) : 0), cy + 6 + (hit ? 5 : 0)); freighter(c, t + k, hit ? Math.max(0.01, age) : 0, flag); c.restore();
      if (hit) { for (let q = 0; q < 5; q++) { const w = (t * 0.55 + q / 5) % 1; oval(c, `rgba(${q % 2 ? '50,52,60' : '96,92,96'},${0.6 * (1 - w)})`, cx + 8 * Math.sin(q * 2 + t), cy - 2 - 36 * w, 6 + 11 * w); } for (const d of [-8, 3, 13]) { const h = 11 + 5 * Math.sin(t * 13 + d); c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(cx + d - 5, cy + 7); c.quadraticCurveTo(cx + d - 4, cy + 1, cx + d, cy + 7 - h); c.quadraticCurveTo(cx + d + 5, cy + 1, cx + d + 5, cy + 7); c.fill(); } }
      c.fillStyle = 'rgba(28,74,104,.85)'; c.beginPath(); c.ellipse(cx, cy + 27, 29, 6, 0, 0, 7); c.fill();
    } else if (shot) { for (let q = 0; q < 2; q++) { const w = (t * 0.45 + q / 2) % 1; c.strokeStyle = `rgba(225,242,250,${0.55 * (1 - w)})`; c.lineWidth = 2.4; c.beginPath(); c.ellipse(cx, cy + 10, 6 + 20 * w, 3 + 9 * w, 0, 0, 7); c.stroke(); } line(c, 'rgba(244,234,210,.55)', 4, cx - 7, cy - 1, cx + 7, cy + 13); line(c, 'rgba(244,234,210,.55)', 4, cx + 7, cy - 1, cx - 7, cy + 13); }
    else if (s.what !== 'end') for (const [dx, dy, q] of [[-13, 4, 15], [9, -3, 18], [17, 9, 13], [-3, 12, 15]]) oval(c, 'rgba(214,226,236,.36)', cx + dx + 3 * Math.sin(t * 0.6 + i), cy + dy, q, q * 0.66); // Nebel
    if (i === last && s.what === 'fire' && age >= 0 && age < 0.9) { const w = age / 0.9; if (isShip(i)) glow(c, `rgba(255,200,100,${1 - w})`, cx, cy, 70); for (let q = 0; q < 9; q++) { const a = -2.7 + q * 0.28; oval(c, `rgba(${isShip(i) ? '255,190,110' : '232,246,252'},${1 - w})`, cx + Math.cos(a) * 46 * w, cy + 6 + Math.sin(a) * 58 * w + 34 * w * w, 7 - 4 * w); } }
  }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 17px Georgia, serif'; for (let k = 0; k < 6; k++) { c.fillStyle = IVORY; c.fillText(String(k + 1), X0 + k * CW + CW / 2, Y0 - 13); } for (let r = 0; r < 3; r++) { oval(c, INK, X0 - 1, Y0 + r * CH + 13, 12); c.fillStyle = IVORY; c.font = '700 15px Georgia, serif'; c.fillText('ABC'[r], X0 - 1, Y0 + r * CH + 14); }
  // Meldungen: Funkmast und Fischerboot stehen am Weg, den sie nennen
  for (const [who, r] of [['radio', s.radio], ['boat', s.boat]] as const) { const x = who === 'radio' ? X0 + 6 * CW + 12 : X0 + 6 * CW + 12, y = Y0 + r * CH + (who === 'radio' ? 18 : 56); oval(c, INK, x - 6, y, 16); if (who === 'radio') { line(c, '#ffd36b', 2.6, x - 11, y + 9, x - 6, y - 5, x - 1, y + 9); for (const q of [5, 9]) { c.strokeStyle = '#ffd36b'; c.lineWidth = 1.8; c.beginPath(); c.arc(x - 6, y - 5, q, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(x - 6, y - 5, q, 2.35, 3.95); c.stroke(); } } else { c.fillStyle = '#7fd0f0'; c.beginPath(); c.moveTo(x - 16, y + 3); c.lineTo(x + 4, y + 3); c.lineTo(x, y + 9); c.lineTo(x - 12, y + 9); c.fill(); c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x + 3, y + 1); c.lineTo(x - 5, y + 1); c.fill(); } }
  // Eigenes Kriegsschiff und fliegende Granate
  const sx = 500, sy = 392; c.save(); c.translate(sx, sy + 2 * Math.sin(t * 1.5)); c.fillStyle = '#93a3b6'; c.beginPath(); c.moveTo(-72, 0); c.lineTo(78, -4); c.lineTo(60, 26); c.lineTo(-60, 26); c.fill(); box(c, '#b4c2d2', -26, -20, 48, 21, 4); box(c, '#93a3b6', -12, -34, 24, 15, 3); for (const x of [-50, 44]) { box(c, '#6f7f92', x - 9, -11, 20, 12, 4); line(c, '#39424e', 5, x + 2, -8, x + 8, -26); } c.restore();
  if (s.what === 'fire' && b < 0.5 && last !== undefined) { const q = b / 0.5, tx = X0 + (last % 6) * CW + CW / 2, ty = Y0 + Math.floor(last / 6) * CH + CH / 2; if (b < 0.2) glow(c, `rgba(255,200,110,${1 - b * 5})`, sx + 50, sy - 26, 60); oval(c, INK, sx + 50 + (tx - sx - 50) * q, sy - 26 + (ty - sy + 26) * q - 46 * Math.sin(Math.PI * q), 5 + 3 * Math.sin(Math.PI * q)); }
  c.restore();
}
