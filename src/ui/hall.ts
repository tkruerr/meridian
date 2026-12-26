// Börsensaal als Szene, wenn das Börsenfieber endet (1000 breit, das Handy zeigt etwa 290 bis 710).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** crash: Kurs stürzt ab; hold: Kurs stürzt ab, aber die eigene Bank steht fest; sell: rechtzeitig verkauft, der Kurs steht oben */
export interface HallShot { what: 'crash' | 'hold' | 'sell'; line: readonly number[] }
const INK = '#0b1220', GOLD = '#ffd36b', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'], VEST = ['#a8453a', '#3f74a0', '#c98a2a', '#6a4a86', '#3f7d5c'];
export function drawHall(c: Ctx, s: HallShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const bad = s.what !== 'sell', g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#5a4a60'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460);
  for (let i = 0; i < 12; i++) { const x = -34 + i * 96; box(c, '#7d6f82', x, 20, 30, 330, 3); box(c, '#94869a', x + 4, 20, 7, 330, 2); box(c, '#a497a8', x - 7, 12, 44, 13, 3); }
  // Kurstafel: erst der Verlauf der Partie, dann der Sturz
  box(c, '#1b1020', 292, 40, 416, 236, 10); box(c, '#0c1a26', 302, 50, 396, 216, 6); for (let i = 1; i < 5; i++) line(c, 'rgba(130,180,210,.16)', 1.5, 306, 50 + i * 43, 694, 50 + i * 43);
  const up = s.line.length > 5 ? [...s.line] : [1, 1.08, 1.05, 1.22, 1.3, 1.52, 1.48, 1.8, 2.05], top = Math.max(...up), all = bad ? [...up, top * 0.94, top * 0.55, top * 0.6, top * 0.2] : up, q = ease(b, 0.2, 2.6), upto = q * (all.length - 1), xy = (i: number): [number, number] => { const k = Math.min(all.length - 1, Math.floor(i)), n = Math.min(all.length - 1, k + 1), v = all[k] + (all[n] - all[k]) * (i - k); return [318 + (i / (all.length - 1)) * 346, 250 - (v / top) * 172]; };
  const cut = bad ? up.length - 1 : all.length, draw = (a: number, z: number, col: string) => { if (z <= a) return; c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(...xy(a)); for (let i = Math.floor(a) + 1; i <= z; i++) c.lineTo(...xy(i)); c.lineTo(...xy(z)); c.stroke(); };
  draw(0, Math.min(upto, cut), '#6fe09a'); draw(cut, upto, '#ff5a5a'); const [hx, hy] = xy(upto), red = bad && upto > cut; glow(c, red ? 'rgba(255,80,80,.8)' : 'rgba(120,240,160,.7)', hx, hy, 26); oval(c, '#fff', hx, hy, 5);
  if (red) { c.fillStyle = `rgba(255,60,60,${0.1 + 0.08 * Math.sin(t * 9)})`; c.fillRect(302, 50, 396, 216); for (const x of [272, 728]) { glow(c, `rgba(255,70,70,${0.5 + 0.4 * Math.sin(t * 9)})`, x, 62, 44); oval(c, '#ff6a5a', x, 62, 10); } }
  c.fillStyle = '#6a5148'; c.fillRect(-60, 340, 1120, 420); for (let i = 0; i < 15; i++) line(c, 'rgba(0,0,0,.14)', 3, 500 + (i - 7) * 60, 340, 500 + (i - 7) * 150, 720);
  if (s.what === 'hold') { // die eigene Bank mit Schild
    box(c, '#d8cfae', 420, 288, 160, 96, 3); c.fillStyle = '#eadfbe'; c.beginPath(); c.moveTo(406, 290); c.lineTo(500, 246); c.lineTo(594, 290); c.fill(); for (let i = 0; i < 5; i++) box(c, '#fff6da', 432 + i * 31, 296, 13, 82, 3); box(c, '#b8ae8c', 408, 378, 184, 10, 2); glow(c, 'rgba(120,200,255,.35)', 500, 320, 130); c.strokeStyle = `rgba(150,215,255,${0.6 + 0.25 * Math.sin(t * 3)})`; c.lineWidth = 6; c.beginPath(); c.arc(500, 384, 128, Math.PI, 0); c.stroke();
  }
  // Beim Sturz jubelt niemand; ruhig und froh bleiben nur die Leute vor der eigenen Bank
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9 + r; i++) { const x = 500 + (i - (8 + r) / 2) * (92 + r * 16), glad = !bad || (s.what === 'hold' && Math.abs(x - 500) < 150), k = 1 + r * 0.32, y = 432 + r * 82; if (!r && s.what === 'hold' && Math.abs(x - 500) < 80) continue; trader(c, x + (red && !glad ? 3 * Math.sin(t * 13 + i * 2) : 0), y, k, i * 2 + r, t, glad ? 'glad' : red ? 'sad' : 'busy'); }
  for (let i = 0; i < (red ? 34 : bad ? 6 : 26); i++) { const y = ((i * 71 + t * (90 + (i % 4) * 26)) % 640) - 40, x = ((i * 137) % 1000) + 24 * Math.sin(t * 1.7 + i); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * 0.9); if (bad) { box(c, '#f5f0e2', -9, -12, 18, 24, 1); line(c, '#a8a294', 1.6, -5, -5, 5, -5); line(c, '#a8a294', 1.6, -5, 0, 5, 0); } else { oval(c, '#c98a2a', 0, 1, 8 * Math.abs(Math.cos(t * 4 + i)) + 1.5, 9); oval(c, GOLD, 0, 0, 8 * Math.abs(Math.cos(t * 4 + i)) + 1, 8); } c.restore(); }
  c.restore();
}
function trader(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'busy' | 'glad' | 'sad'): void {
  c.save(); c.translate(x, y - (mood === 'glad' ? 6 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(k, k); const sk = SK[i % 4]; for (const d of [-7, 7]) line(c, '#262c40', 9, d, -10, d, 26); box(c, '#f2eee4', -18, -50, 36, 46, 9); box(c, VEST[i % 5], -18, -50, 13, 44, 5); box(c, VEST[i % 5], 5, -50, 13, 44, 5); line(c, INK, 3, 0, -46, 0, -26);
  if (mood === 'sad') for (const d of [-1, 1]) { line(c, '#f2eee4', 8, 17 * d, -42, 27 * d, -58); line(c, sk, 7, 27 * d, -58, 13 * d, -76); } else for (const d of [-1, 1]) { const w = -80 - 6 * Math.sin(t * 7 + i + d); line(c, '#f2eee4', 8, 17 * d, -42, 25 * d, -58); line(c, sk, 7, 25 * d, -58, 27 * d, w); if (d > 0 && mood === 'busy') box(c, '#fff', 20, w - 12, 15, 19, 1); }
  oval(c, sk, 0, -66, 14, 16); c.fillStyle = HA[(i * 3) % 4]; c.beginPath(); c.ellipse(0, -71, 15, 12, 0, Math.PI, 0); c.fill(); for (const d of [-5, 5]) oval(c, INK, d, -65, 2); c.strokeStyle = '#6a2e22'; c.lineWidth = 2.4; c.beginPath(); if (mood === 'sad') { oval(c, '#5a2a22', 0, -56, 3.4, 4.6); } else { c.arc(0, -61, 5, 0.3, 2.8); c.stroke(); } c.restore();
}
