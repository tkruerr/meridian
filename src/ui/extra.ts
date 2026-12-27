// Extrablatt: Eine Zeitung wirbelt ins Bild und bleibt liegen, mit Schlagzeile und Foto (1000 breit, unter y 380 liegt der Text).
// Das Foto ist eine ganz normale Kulisse aus filmset.ts, verkleinert.

import { box, ease, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const INK = '#2a2430', W = 460, H = 330;
/** Schlagzeile auf höchstens zwei Zeilen, die Schrift wird bei langen Namen kleiner */
export function headline(text: string, wide: number, measure: (s: string, px: number) => number): { px: number; rows: string[] } {
  const words = text.split(' ');
  for (let px = 40; ; px -= 2) {
    const rows = ['']; for (const w of words) { const next = rows.at(-1) ? `${rows.at(-1)} ${w}` : w; if (rows.at(-1) && measure(next, px) > wide) rows.push(w); else rows[rows.length - 1] = next; }
    if (px <= 18 || (rows.length < 3 && rows.every((r) => measure(r, px) <= wide))) return { px, rows: rows.slice(0, 2) };
  }
}
export function drawExtra(c: Ctx, s: { name: string; head: string }, t: number, b: number, photo: () => void): void {
  box(c, '#4c3a34', -60, -60, 1120, 820, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(0,0,0,.16)', 3, -60, 20 + i * 84, 1060, 28 + i * 84);
  for (const [x, y] of [[150, 90], [860, 300]] as const) { oval(c, 'rgba(0,0,0,.2)', x + 5, y + 7, 46, 42); oval(c, '#fffaf0', x, y, 44, 40); oval(c, '#e8dcc8', x, y, 33, 30); oval(c, '#6a4028', x, y, 28, 25); }
  const q = ease(b, 0, 1.1), k = 0.07 + 0.81 * q + 0.05 * Math.sin(Math.PI * ease(b, 1, 1.4)), font = (px: number): string => `700 ${px}px Georgia, serif`;
  c.save(); c.translate(500, 216); c.rotate((1 - q) * -12.6 - 0.05 + 0.008 * Math.sin(t)); c.scale(k, k); c.translate(-W / 2, -H / 2);
  box(c, 'rgba(0,0,0,.35)', 9, 12, W, H, 2); box(c, '#d8ccb0', 5, 5, W, H, 2); box(c, '#fbf4e2', 0, 0, W, H, 2);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(30); c.fillText(s.name, W / 2, 26); line(c, INK, 3, 18, 46, W - 18, 46); line(c, INK, 1, 18, 51, W - 18, 51);
  const { px, rows } = headline(s.head, W - 40, (w, z) => { c.font = font(z); return c.measureText(w).width; }); c.font = font(px); rows.forEach((r, i) => c.fillText(r, W / 2, 78 + (rows.length === 1 ? 10 : 0) + i * px * 1.04));
  c.save(); c.beginPath(); c.rect(18, 140, 262, 170); c.clip(); c.translate(149, 306); c.scale(0.42, 0.42); c.translate(-500, -390); photo(); c.restore(); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(18, 140, 262, 170);
  for (let i = 0; i < 12; i++) box(c, '#a89c88', 294, 142 + i * 14.4, i % 5 === 4 ? 84 : 148, 5, 1);
  c.restore();
}
