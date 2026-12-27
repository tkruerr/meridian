// Zuschauer und Helfer der Minispiele: eine schlanke Gestalt in gedeckten Farben, mit einer Lichtkante von der Abendsonne. y ist der Boden, bei k = 1 ist sie etwa 96 hoch.

type Ctx = CanvasRenderingContext2D;
export interface Look { coat: string; skin: string; hair: string; up?: number; mood?: 'glad' | 'oh'; i?: number; helmet?: boolean; back?: boolean; hat?: string; legs?: string; salute?: boolean }
const INK = '#1a1620';
const oval = (c: Ctx, f: string, x: number, y: number, rx: number, ry = rx): void => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const cut = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const limb = (c: Ctx, f: string, w: number, ...p: number[]): void => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
/** Wo die Hand ist, wenn der Arm zu `up` (0 bis 1) gehoben ist */
export const hand = (up: number): [number, number] => [16 + 2 * up, -36 - 64 * up];
export function figure(c: Ctx, x: number, y: number, k: number, l: Look): void {
  const up = Math.max(0, Math.min(1, l.up ?? 0)), [hx, hy] = hand(up), dress = (l.i ?? 0) % 3 === 1 && !l.helmet && !l.hat; c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.26)', 0, 0, 17, 4);
  for (const d of [-1, 1]) { limb(c, l.legs ?? '#26304a', 6.5, 4.5 * d, -34, 5.5 * d, -4); cut(c, '#171c2a', 5.5 * d - 5, 1, 5.5 * d - 4, -5, 5.5 * d + 4, -5, 5.5 * d + 6, 1); }
  if (dress) cut(c, l.coat, -8, -66, 8, -66, 14, -22, -14, -22); else cut(c, l.coat, -10, -66, 10, -66, 12, -62, 10, -30, -10, -30, -12, -62); if (l.helmet) limb(c, '#ffe9a8', 4, -10, -48, 10, -48); cut(c, 'rgba(255,222,160,.3)', dress ? -8 : -11, -65, dress ? -5 : -8, -65, dress ? -10 : -6.5, -24, dress ? -13.5 : -10, -24);
  for (const d of [-1, 1]) { if (l.salute && d > 0) { limb(c, l.coat, 5.5, 9.5, -62, 20, -70); limb(c, l.skin, 4, 20, -70, 11, -83); continue; } const ey = -50 - 28 * up; limb(c, l.coat, 5.5, 9.5 * d, -62, (14 + 3 * up) * d, ey); limb(c, l.skin, 4, (14 + 3 * up) * d, ey, hx * d, hy); oval(c, l.skin, hx * d, hy, 2.8); }
  limb(c, l.skin, 6, 0, -70, 0, -66); oval(c, l.hair, 0, -82, 11.5, 12.5); if (dress) cut(c, l.hair, -11, -82, 11, -82, 12.5, -66, -12.5, -66);
  if (!l.back) {
    oval(c, l.skin, 0, -79.5, 9.2, 10.6); c.fillStyle = l.hair; c.beginPath(); c.ellipse(0, -84.5, 10.6, 8.6, 0, Math.PI * 0.98, Math.PI * 0.02); c.fill(); cut(c, 'rgba(255,222,160,.3)', -9, -84, -6.4, -84, -5.6, -72, -7, -72.5);
    for (const d of [-3.6, 3.6]) { oval(c, INK, d, -79, 1.2, l.mood === 'oh' ? 1.9 : 1.5); limb(c, l.hair, 1.2, d - 2, -82.4, d + 2, -82.4); } if (l.mood === 'oh') oval(c, '#5a2a22', 0, -73.6, 1.8, 2.4); else { c.strokeStyle = '#7a3a2c'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -76.4, 3.4, 0.5, 2.64); c.stroke(); }
  }
  if (l.hat) { c.fillStyle = l.hat; c.beginPath(); c.ellipse(0, -84, 13, 12, 0, Math.PI, 0); c.fill(); limb(c, l.hat, 3.4, -14.5, -84, 14.5, -84); limb(c, 'rgba(255,222,160,.35)', 1.6, -10, -89, -5, -94); limb(c, 'rgba(20,24,16,.5)', 3, -10, -34, 10, -34); }
  if (l.helmet) { c.fillStyle = '#d8a838'; c.beginPath(); c.arc(0, -84, 12, Math.PI, 0); c.fill(); limb(c, '#d8a838', 3.4, -14, -84, 14, -84); } c.restore();
}
