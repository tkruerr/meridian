// Dein Feuerwerk an Silvester: Aus sechs Raketen sucht man drei aus, und jede malt ihr Bild aus Funken in den Himmel. Ein Kind wünscht sich eine davon.
// 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; unten ab y 390 der Text.

import type { SkyId } from '../sim/types';
import { SKY_IDS } from '../sim/year';
import { figure } from './folk';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** fired: gezündete Raketen der Reihe nach, wish: was sich das Kind wünscht, all: alles leuchtet noch einmal */
export interface SkyShot { fired: readonly SkyId[]; wish: SkyId; all?: boolean }
type Line = readonly (readonly [number, number])[];
const ring = (x: number, y: number, a: number, b = a, n = 24, from = 0, to = 2 * Math.PI): Line => Array.from({ length: n + 1 }, (_, i) => { const q = from + ((to - from) * i) / n; return [x + a * Math.cos(q), y + b * Math.sin(q)] as const; });
/** Linien von -1 bis 1 */
export const SKY_LINES: Record<SkyId, readonly Line[]> = {
  heart: [Array.from({ length: 33 }, (_, i) => { const a = (i * Math.PI) / 16; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16] as const; })],
  star: [Array.from({ length: 11 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 0.42 : 1; return [r * Math.cos(a), r * Math.sin(a)] as const; })],
  cat: [[[-0.72, -0.2], [-0.8, -1], [-0.32, -0.62], [0.32, -0.62], [0.8, -1], [0.72, -0.2], [0.72, 0.28], [0.4, 0.68], [0, 0.8], [-0.4, 0.68], [-0.72, 0.28], [-0.72, -0.2]], ring(-0.3, -0.08, 0.08, 0.13, 5), ring(0.3, -0.08, 0.08, 0.13, 5), [[-0.2, 0.34], [0, 0.46], [0.2, 0.34]], [[-0.42, 0.24], [-1, 0.12]], [[-0.42, 0.36], [-1, 0.46]], [[0.42, 0.24], [1, 0.12]], [[0.42, 0.36], [1, 0.46]]],
  fish: [ring(-0.2, 0, 0.72, 0.46), [[0.5, 0], [1, -0.5], [0.86, 0], [1, 0.5], [0.5, 0]], ring(-0.56, -0.1, 0.07, 0.07, 5), [[-0.2, -0.24], [-0.06, 0], [-0.2, 0.24]]],
  flower: [Array.from({ length: 51 }, (_, i) => { const a = (i * Math.PI) / 25, r = 0.62 + 0.32 * Math.cos(5 * a); return [r * Math.sin(a), -0.16 - r * Math.cos(a)] as const; }), ring(0, -0.16, 0.18, 0.18, 9), [[0, 0.2], [0.04, 0.62], [0, 1]], [[0.02, 0.76], [0.36, 0.56]]],
  duck: [[[-0.98, 0.12], [-0.6, 0.62], [0.1, 0.72], [0.62, 0.5], [0.72, 0.1], [0.5, -0.16], [0.66, -0.4], [0.6, -0.72], [0.32, -0.9], [0.04, -0.74], [-0.04, -0.42], [0.08, -0.08], [-0.3, 0], [-0.62, 0.14], [-0.98, 0.12]], [[0.66, -0.56], [1, -0.44], [0.66, -0.34]], ring(0.38, -0.58, 0.05, 0.05, 4), [[-0.42, 0.26], [0, 0.42], [0.32, 0.2]]],
};
const TINT: Record<SkyId, string> = { heart: '#ff7a8a', star: '#ffd86b', cat: '#ffb060', fish: '#8fd3ff', flower: '#e0a0ff', duck: '#fff08a' };
/** Funken gleichmäßig auf den Linien verteilt */
const dots = Object.fromEntries(SKY_IDS.map((id) => [id, SKY_LINES[id].flatMap((l) => l.slice(1).flatMap((p, i) => { const a = l[i], n = Math.max(1, Math.round(Math.hypot(p[0] - a[0], p[1] - a[1]) / 0.13)); return Array.from({ length: n }, (_, k) => [a[0] + ((p[0] - a[0]) * k) / n, a[1] + ((p[1] - a[1]) * k) / n] as const); }))])) as unknown as Record<SkyId, Line>;
const GX = 92, rx = (i: number): number => 270 + i * GX, SPOT = [[338, 196], [662, 196], [500, 150]] as const;
export const skySpot = (i: number): readonly [number, number, number, number] => [rx(i) - GX / 2 + 1, 268, GX - 2, 118];
function sign(c: Ctx, id: SkyId, x: number, y: number, r: number, w: number, f: string): void { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; for (const l of SKY_LINES[id]) { c.beginPath(); l.forEach(([u, v]) => c.lineTo(x + u * r, y + v * r)); c.stroke(); } }
/** Das Funkenbild; u läuft ab dem Knall in Sekunden */
function burst(c: Ctx, id: SkyId, x: number, y: number, r: number, u: number, t: number): void {
  if (u < 0) return; const e = 1 - (1 - Math.min(1, u / 0.55)) ** 3, f = TINT[id]; if (u < 0.5) glow(c, `rgba(255,250,220,${0.9 - 1.8 * u})`, x, y, 150); glow(c, 'rgba(255,220,160,.2)', x, y, r * 1.9);
  dots[id].forEach(([a, b], i) => { const px = x + a * r * e, py = y + b * r * e + 3 * Math.sin(t * 0.8 + i), tw = 0.66 + 0.34 * Math.sin(t * 5 + i * 2.3); c.globalAlpha = tw; oval(c, f, px, py, 3.9); oval(c, '#ffffff', px, py, 1.7); c.globalAlpha = 1; });
  for (let i = 0; i < 12; i++) { const q = (u * 0.5 + i / 12) % 1, a = i * 2.4; c.globalAlpha = 0.7 * (1 - q); oval(c, f, x + r * (0.7 + 0.5 * q) * Math.cos(a), y + r * (0.7 + 0.5 * q) * Math.sin(a) + 46 * q * q, 2); } c.globalAlpha = 1;
}
export function drawSky(c: Ctx, s: SkyShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; box(c, '#161a3c', -60, -60, 1120, 820, 0); glow(c, 'rgba(120,100,190,.5)', 500, 330, 460); for (let i = 0; i < 46; i++) oval(c, '#fff4d0', (i * 211) % 1000, -20 + ((i * i * 13 + i * 67) % 270), 1 + (i % 3) * 0.5);
  for (let i = 0; i < 12; i++) { const h = 56 + ((i * 53) % 52), x = -30 + i * 90; box(c, i % 2 ? '#2a2c54' : '#232648', x, 322 - h, 86, h + 20, 0); for (let k = 0; k < 6; k++) if ((i * 7 + k * 5) % 3) box(c, '#ffd88a', x + 14 + (k % 3) * 22, 332 - h + Math.floor(k / 3) * 26, 11, 14, 2); }
  box(c, '#d4dcf0', -60, 332, 1120, 460, 0); box(c, '#b8c4e0', -60, 332, 1120, 5, 0); for (let i = 0; i < 20; i++) oval(c, 'rgba(150,165,205,.4)', (i * 173) % 1000, 352 + ((i * 47) % 200), 34, 4);
  // Der Schein der Bilder liegt auf dem Schnee
  s.fired.forEach((id, i) => { const [x, y] = SPOT[i], last = i === s.fired.length - 1 && !s.all, rise = last ? ease(b, 0, 0.5) : 1, u = s.all ? b - 0.35 * i : last ? b - 0.5 : 9; if (rise < 1) { const sx = rx(SKY_IDS.indexOf(id)), px = sx + (x - sx) * rise, py = 310 + (y - 310) * rise; for (let k = 0; k < 9; k++) oval(c, `rgba(255,${220 - k * 14},130,${0.9 - k * 0.09})`, px - (x - sx) * 0.03 * k + 3 * Math.sin(k * 3 + t * 30), py + 11 * k, 5 - k * 0.4); } else { if (u > 0) { c.globalAlpha = 0.5; oval(c, TINT[id] + '66', x, 360, 120, 16); c.globalAlpha = 1; } burst(c, id, x, y, s.all ? 78 : 72, u, t); } });
  if (!s.all) { box(c, '#6a4a34', 226, 372, 548, 12, 3); SKY_IDS.forEach((id, i) => { if (s.fired.includes(id)) return; const x = rx(i), y = 372, w = 1.5 * Math.sin(t * 2 + i); line(c, '#a87848', 4, x + 13, y, x + 13, y - 60); c.save(); c.translate(x, y); c.rotate(0.01 * w); box(c, TINT[id], -11, -48, 22, 42, 3); box(c, 'rgba(255,255,255,.55)', -11, -36, 22, 5, 0); box(c, 'rgba(255,255,255,.55)', -11, -20, 22, 5, 0); line(c, '#5a4a40', 2.4, 0, -6, 6, 3); c.restore(); oval(c, '#232648', x, y - 74, 29); c.strokeStyle = TINT[id]; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 74, 28, 0, 7); c.stroke(); sign(c, id, x, y - 74, 17, 3.2, '#fff6dc'); }); }
  // Zuschauer; das Kind sitzt auf den Schultern und denkt an seine Rakete
  const joy = s.all || (s.fired.length > 0 && b > 0.5 && b < 2.2), up = (i: number): number => (joy ? 0.8 + 0.2 * Math.sin(t * 7 + i) : 0.1), kx = s.all ? 372 : 174, ky = s.all ? 424 : 420;
  if (s.all) [[250, 1], [500, 2], [610, 4], [720, 5]].forEach(([x, i]) => figure(c, x, 428, 1.25, { coat: ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e', '#a86a4a'][i], skin: ['#e4b48c', '#a8704c', '#d8a078'][i % 3], hair: ['#4a3028', '#c8a060', '#2c2430'][i % 3], i, mood: 'glad', up: up(i) }));
  figure(c, kx, ky, 1.3, { coat: '#4e7a86', skin: '#d8a078', hair: '#4a3028', i: 0, mood: 'glad', up: 0.1 }); figure(c, kx, ky - 88, 0.84, { coat: '#d8503e', skin: '#e4b48c', hair: '#c8a060', i: 0, mood: 'glad', up: up(0), hat: '#f0c040' });
  if (!s.all && !s.fired.includes(s.wish)) { const bx = 246, by = 214; oval(c, 'rgba(255,255,255,.95)', 200, 262, 5); oval(c, 'rgba(255,255,255,.95)', 213, 250, 8); oval(c, 'rgba(255,255,255,.95)', bx, by, 36, 32); sign(c, s.wish, bx, by, 19, 3.6, '#c8503e'); }
  c.restore();
}
