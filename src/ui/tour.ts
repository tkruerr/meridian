// Abenteuerrunde: die Punktetafel zwischen fünf Abenteuern (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** got: Sterne der gespielten Runden; now: nächste Runde, ab der Länge der Liste ist Schluss */
export interface TourShot { names: string[]; got: number[]; now: number }
function star(c: Ctx, x: number, y: number, r: number, col: string): void { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
export function drawTour(c: Ctx, s: TourShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const over = s.now >= s.names.length, g = c.createLinearGradient(0, -20, 0, 560); g.addColorStop(0, '#1a2350'); g.addColorStop(1, '#3a2a5c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830);
  for (const d of [-1, 1]) { const x = 500 + d * 330, a = Math.sin(t * 0.7 + d) * 0.16; c.save(); c.translate(x, -30); c.rotate(a - d * -0.35); c.fillStyle = 'rgba(255,240,190,.10)'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(110, 700); c.lineTo(-110, 700); c.fill(); c.restore(); }
  for (let i = 0; i < 26; i++) { const x = (i * 42) - 24; oval(c, ['#2a1f48', '#33265a', '#241a40'][i % 3], x, 520 + (i % 3) * 14 - 4 * Math.abs(Math.sin(t * 3 + i)), 24); box(c, ['#2a1f48', '#33265a', '#241a40'][i % 3], x - 30, 540 + (i % 3) * 14, 60, 240, 20); }
  const top = over ? 148 : 62, h = over ? 54 : 58; line(c, '#8a6a3a', 8, 340, -40, 340, top); line(c, '#8a6a3a', 8, 660, -40, 660, top); box(c, '#8a5a2e', 294, top - 12, 412, h * 5 + 28, 12); box(c, '#22483c', 304, top - 2, 392, h * 5 + 8, 6); c.textBaseline = 'middle';
  for (let i = 0; i < s.names.length; i++) {
    const y = top + 2 + (i + 0.5) * h, on = i === s.now, done = i < s.got.length; if (on) box(c, `rgba(255,226,140,${0.16 + 0.06 * Math.sin(t * 4)})`, 308, y - h / 2 + 3, 384, h - 6, 6); if (i) line(c, 'rgba(255,255,255,.14)', 1.6, 314, y - h / 2, 686, y - h / 2);
    c.textAlign = 'left'; c.fillStyle = on ? '#ffe9a8' : done ? '#f4f7f0' : 'rgba(244,247,240,.55)'; c.font = '700 21px sans-serif'; c.fillText(`${i + 1}.`, 318, y); c.fillText(s.names[i], 346, y, 222);
    const fresh = i === s.got.length - 1; for (let k = 0; k < 3; k++) { const full = done && k < s.got[i], q = full && fresh ? ease(b, 0.3 + k * 0.28, 0.6 + k * 0.28) : 1, x = 598 + k * 34; star(c, x, y, 14, 'rgba(255,255,255,.16)'); if (full && q > 0) { if (fresh) glow(c, `rgba(255,214,90,${0.5 * q})`, x, y, 30); star(c, x, y, 14 * (q < 1 ? q * 1.25 : 1), '#ffcf3f'); } }
  }
  if (over && s.got.reduce((x, y) => x + y, 0) > 4) for (let i = 0; i < 54; i++) { const q = (t * 0.22 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#4ac0a0', '#5a9cf0'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 600 * q, 8, 12, 2); }
  c.restore();
}
