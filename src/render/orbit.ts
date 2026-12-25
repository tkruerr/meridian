// Raumfahrt auf der Karte: Raketenstart an der Hauptstadt und die Satelliten und Raumstationen, die danach über die Welt ziehen.
// Alles in Weltkoordinaten; u ist ein Bildpunkt.

import type { Graphics } from 'pixi.js';

export interface Launch { x: number; y: number; t: number; fail?: boolean }
export interface Craft { station: boolean; mine: boolean; seed: number }
const INK = 0x0b1624, IVORY = 0xf4efe3, GOLD = 0xe6b93f, RIVAL = 0x8fb7d6, PANEL = 0x3f74a8, FLAME = 0xffb060, FIRE = 0xee4a2c;
export const LAUNCH_TIME = 5600;
const BURST = 2700, LAP = 110, TILT = 0.3; // Umlauf in Sekunden, Ausschlag nach Norden und Süden als Anteil der Kartenhöhe
const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

/** Ort über der Karte zur Zeit t in Sekunden; die Bahn wandert von Umlauf zu Umlauf weiter. */
export function overhead(c: Craft, t: number, w: number, h: number): [number, number] {
  const k = t / (c.station ? LAP * 1.25 : LAP) + c.seed;
  return [(((k % 1) + 1) % 1) * w, h * (0.46 + TILT * Math.sin(k * Math.PI * 2 * 1.13 + c.seed * 9))];
}
/** Welche Flugkörper kreisen, wenn du und dein Gegner so viele Etappen geschafft habt? */
export function crafts(mine: number, foe: number): Craft[] {
  const l: Craft[] = [];
  for (const [n, me] of [[mine, true], [foe, false]] as const) { if (n >= 1) l.push({ station: false, mine: me, seed: me ? 0.47 : 0.61 }); if (n >= 3) l.push({ station: true, mine: me, seed: me ? 0.05 : 0.83 }); }
  return l;
}

export function drawOrbit(g: Graphics, list: Craft[], t: number, w: number, h: number, u: number): void {
  for (const c of list) {
    const [x, y] = overhead(c, t, w, h), [px, py] = overhead(c, t - 0.2, w, h), turn = Math.abs(x - px) > w / 2 ? 0 : Math.atan2(y - py, x - px), col = c.mine ? GOLD : RIVAL;
    // Spur: die letzten Sekunden der Bahn
    let last: [number, number] = [x, y];
    for (let i = 1; i <= 14; i++) { const p = overhead(c, t - i * 0.55, w, h); if (Math.abs(p[0] - last[0]) < w / 2) g.moveTo(last[0], last[1]).lineTo(p[0], p[1]).stroke({ color: col, width: 1.8 * u, alpha: 0.6 * (1 - i / 15) }); last = p; }
    const s = u * (c.station ? 1.35 : 1.05), a = Math.cos(turn), b = Math.sin(turn);
    const box = (x0: number, y0: number, x1: number, y1: number, d = 0) => [x0, y0, x1, y0, x1, y1, x0, y1].map((_, i, v) => (i % 2 ? y + d * 1.5 + (v[i - 1] * b + v[i] * a) * s : x + d + (v[i] * a - v[i + 1] * b) * s));
    const parts: [number, number, number, number, number][] = c.station ? [[-1.4, -13, 1.4, 13, IVORY], [-8, -13, -2, -7.5, PANEL], [2, -13, 8, -7.5, PANEL], [-8, 7.5, -2, 13, PANEL], [2, 7.5, 8, 13, PANEL], [-7.5, -2.8, 7.5, 2.8, IVORY], [-2.6, -4.2, 2.6, 4.2, col]] : [[-2.4, -12, 2.4, -4.4, PANEL], [-2.4, 4.4, 2.4, 12, PANEL], [-0.7, -4.6, 0.7, 4.6, IVORY], [-3.6, -3.4, 3.6, 3.4, col]];
    for (const p of parts) g.poly(box(p[0], p[1], p[2], p[3], 13 * u)).fill({ color: 0x000000, alpha: 0.2 }); // Schatten weit darunter
    for (const p of parts) g.poly(box(p[0], p[1], p[2], p[3])).fill({ color: p[4] }).stroke({ color: INK, width: 1.1 * u, join: 'round' });
  }
}

/** Start zum Zeitpunkt ms: Zündung, Aufstieg mit Rauchfahne, oben wird die Rakete klein. Misslingt er, zerbricht sie auf halbem Weg. */
export function drawLaunch(g: Graphics, m: Launch, ms: number, u: number, size: number): void {
  const q = u * size, top = m.fail ? Math.min(ms, BURST) : ms, climb = (v: number) => { const k = Math.max(0, v - 700) / (LAUNCH_TIME - 1700); return 330 * k * k * (1.6 - 0.6 * Math.min(1, k)); };
  const pos = (v: number): [number, number] => { const h = climb(v); return [m.x + (h * h) / 900 * q, m.y - 6 * q - h * q]; };
  const [x, y] = pos(top), fade = Math.min(1, (LAUNCH_TIME - ms) / 1400), gone = ms > LAUNCH_TIME - 1000;
  // Bodenwolke
  const z = Math.min(1, ms / 2600);
  for (let i = 0; i < 12; i++) { const d = (i - 5.5) / 5.5; g.circle(m.x + d * (8 + 34 * z) * q, m.y - (2 + 7 * noise(i) * z) * q, (3 + 8 * z * (0.6 + 0.7 * noise(i + 3))) * q).fill({ color: i % 3 ? 0xd9d2c8 : 0xb3aeb0, alpha: 0.62 * Math.min(1, ms / 250) * fade * (1 - 0.5 * z) }); }
  // Rauchfahne, unten breit und blass
  const n = 26;
  for (let i = 0; i < n && top > 750; i++) { const v = 700 + (top - 700) * (i / n), p = pos(v), e = pos(v + (top - 700) / n), age = Math.min(1, (ms - v) / 3600); g.moveTo(p[0], p[1] + 9 * q).lineTo(e[0], e[1] + 9 * q).stroke({ color: IVORY, width: (3.6 + 9 * age) * q, alpha: 0.42 * (1 - age) * fade, cap: 'butt' }); }
  for (let i = 0; i < n; i++) { const v = 700 + (top - 700) * (i / n); if (top < 750) break; const p = pos(v), age = Math.min(1, (ms - v) / 3600); g.circle(p[0] + Math.sin(i * 1.7) * 3 * age * q, p[1] + 9 * q, (2.4 + 7.5 * age) * q).fill({ color: age < 0.12 ? FLAME : IVORY, alpha: 0.5 * (1 - age) * fade }); }
  if (m.fail && ms >= BURST) {
    const k = Math.min(1, (ms - BURST) / 1700), f = Math.min(1, k * 2.6);
    g.circle(x, y, (6 + 32 * f) * q).stroke({ color: 0xffd9a0, width: 3 * u * (1 - f), alpha: 1 - f });
    for (let i = 0; i < 7; i++) g.circle(x + (noise(i) - 0.5) * 34 * k * q, y + (noise(i + 9) - 0.6) * 26 * k * q, (4 + 9 * k) * q).fill({ color: i % 2 ? 0x3a3a42 : 0x5a5660, alpha: 0.6 * (1 - k) });
    if (f < 1) g.star(x, y, 11, (12 + 14 * f) * q, (6 + 6 * f) * q).fill({ color: FIRE, alpha: 1 - f }).circle(x, y, (8 - 4 * f) * q).fill({ color: 0xfff0c8, alpha: 1 - f });
    for (let i = 0; i < 9; i++) { const w = noise(i * 2.7) * 6.3, v = (14 + 22 * noise(i + 2)) * k * q; g.circle(x + Math.cos(w) * v, y + Math.sin(w) * v * 0.7 + 46 * k * k * q, 1.8 * q).fill({ color: FLAME, alpha: 1 - k }); }
    return;
  }
  if (gone) { const k = (ms - LAUNCH_TIME + 1000) / 1000; g.star(x, y, 4, (9 - 6 * k) * q, (2 - k) * q).fill({ color: 0xfff6da, alpha: 1 - k }); return; }
  const [ax, ay] = pos(top + 30), w = top > 720 ? Math.atan2(ay - y, ax - x) : -Math.PI / 2, a = Math.cos(w), b = Math.sin(w), s = q * (1.25 - 0.75 * Math.max(0, top - 700) / (LAUNCH_TIME - 1700));
  const pts = (v: number[]) => v.map((_, i) => (i % 2 ? y + (v[i - 1] * b + v[i] * a) * s : x + (v[i] * a - v[i + 1] * b) * s));
  const flick = 0.8 + 0.4 * noise(Math.floor(ms / 45));
  if (ms > 250) { g.circle(x - a * 12 * s, y - b * 12 * s, 13 * s * flick).fill({ color: FLAME, alpha: 0.35 }); g.poly(pts([-9, -3.4, -30 * flick, 0, -9, 3.4])).fill({ color: 0xffd27a }); g.poly(pts([-9, -1.8, -20 * flick, 0, -9, 1.8])).fill({ color: 0xfffbe6 }); }
  g.poly(pts([-10, -6.6, 1, -6.6, 5, -4.6, 1, -2.6, -10, -2.6])).fill({ color: 0xc9c3c0 }).stroke({ color: INK, width: 1.1 * u }); g.poly(pts([-10, 6.6, 1, 6.6, 5, 4.6, 1, 2.6, -10, 2.6])).fill({ color: 0xc9c3c0 }).stroke({ color: INK, width: 1.1 * u });
  g.poly(pts([19, 0, 13, -3, -10, -3, -10, 3, 13, 3])).fill({ color: IVORY }).stroke({ color: INK, width: 1.2 * u, join: 'round' }); g.poly(pts([6, -3, 9, -3, 9, 3, 6, 3])).fill({ color: FIRE });
}
