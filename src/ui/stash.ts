// Wo der Tresor versteckt ist: Fünf Verstecke, auf die der Agent bei Nacht stößt
// (1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const STASHES = 5;
/** h1: hinter dem Gemälde einer Kuh, h2: im Kühlschrank, h3: im Aquarium, h4: im Bauch eines Riesenteddys, h5: hinter falschen Büchern */
export type StashId = 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
export interface StashShot { id: StashId }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const back = (c: Ctx, a: string, b: string): void => { const g = c.createLinearGradient(0, -20, 0, 520); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830); };
/** Tresortür mit Zahlenrad, Mitte bei 0, 0, etwa 120 breit */
function door(c: Ctx, t: number, k: number): void {
  c.save(); c.scale(k, k); box(c, '#39424f', -62, -56, 124, 112, 8); box(c, '#7c8798', -56, -50, 112, 100, 6); box(c, '#93a0b2', -48, -42, 96, 84, 4); for (const x of [-50, 50]) for (const y of [-44, 44]) oval(c, '#4a5464', x, y, 3.4);
  oval(c, '#2a313c', -6, 0, 28); oval(c, '#e9e4d4', -6, 0, 24); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; line(c, '#2a313c', 2.4, -6 + 17 * Math.cos(a), 17 * Math.sin(a), -6 + 22 * Math.cos(a), 22 * Math.sin(a)); }
  c.save(); c.translate(-6, 0); c.rotate(0.5 * Math.sin(t * 0.8)); oval(c, '#3c4654', 0, 0, 12); line(c, '#e8583f', 3.4, 0, -4, 0, -15); c.restore(); box(c, '#d9ae3c', 32, -20, 9, 40, 4); c.restore();
}
/** Taschenlampe: Dunkel ringsum, hell bei x, y */
function torch(c: Ctx, t: number, x: number, y: number, r: number): void {
  const a = x + 9 * Math.sin(t * 0.9), b = y + 6 * Math.sin(t * 1.3), g = c.createRadialGradient(a, b, r * 0.55, a, b, r * 1.5); g.addColorStop(0, 'rgba(8,10,24,0)'); g.addColorStop(0.45, 'rgba(8,10,24,.2)'); g.addColorStop(1, 'rgba(8,10,24,.56)'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830); glow(c, 'rgba(255,240,190,.34)', a, b, r);
}
/** Handschuh, der von rechts unten ins Bild greift */
function glove(c: Ctx, x: number, y: number, r = -0.5): void {
  c.save(); c.translate(x, y); c.rotate(r); box(c, '#1a1e2c', 22, -20, 620, 46, 14); box(c, '#30384e', 16, -23, 26, 52, 8); oval(c, '#3c455e', 2, 2, 28, 24); for (let i = 0; i < 4; i++) box(c, '#3c455e', -40, -20 + i * 11, 40, 10, 5); box(c, '#3c455e', -14, -34, 32, 13, 6); c.restore();
}
function cow(c: Ctx, t: number, b: number): void {
  back(c, '#6d4552', '#3f2836'); for (let i = 0; i < 14; i++) box(c, 'rgba(255,225,190,.07)', i * 80 - 40, -60, 34, 480, 0); box(c, '#4a2f26', -60, 392, 1120, 400, 0); box(c, '#7a5038', -60, 384, 1120, 12, 0);
  box(c, '#241a20', 372, 116, 216, 196, 4); c.save(); c.translate(480, 214); door(c, t, 1.45); c.restore();
  const q = ease(b, 0.6, 1.8), w = 256 * (1 - 0.55 * q); c.save(); c.transform(w / 256, -0.16 * q, 0, 1, 352, 96); box(c, '#c9992e', 0, 0, 256, 236, 6); box(c, '#8a6418', 14, 14, 228, 208, 3); box(c, '#a9d0e2', 20, 20, 216, 196, 0); oval(c, '#fff6cf', 46, 54, 17); box(c, '#7fb05a', 20, 140, 216, 76, 0);
  box(c, '#f6f1e6', 62, 96, 112, 58, 24); oval(c, '#4a3830', 92, 112, 19, 13); oval(c, '#4a3830', 144, 130, 16, 11); for (const x of [74, 94, 142, 160]) box(c, '#f6f1e6', x, 142, 11, 44, 3); oval(c, '#e9a6a0', 124, 156, 13, 8); line(c, '#f6f1e6', 5, 64, 106, 50, 126, 54, 146); oval(c, '#f6f1e6', 186, 94, 24, 21); oval(c, '#e9a6a0', 194, 106, 17, 11); for (const x of [188, 200]) oval(c, '#7a4440', x, 107, 2.6); for (const x of [178, 194]) oval(c, '#1a1420', x, 88, 3.4, t % 3.2 < 0.14 ? 0.6 : 4); poly(c, '#d8c49a', 170, 78, 164, 60, 178, 74); poly(c, '#d8c49a', 196, 74, 208, 60, 204, 78); oval(c, '#4a3830', 160, 86, 11, 6, 0.4); c.restore();
  torch(c, t, 490, 226, 210); glove(c, 372 + w - 4, 330 - 40 * q, 0.75);
}
function fridge(c: Ctx, t: number, b: number): void {
  back(c, '#35506a', '#1c2a3c'); for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) box(c, (r + i) % 2 ? '#3d5a76' : '#36526c', i * 80 - 60, r * 50 - 50, 76, 46, 2); box(c, '#22303f', -60, 400, 1120, 400, 0);
  const q = ease(b, 0.4, 1.5); box(c, '#dfe5ea', 372, 70, 256, 350, 14); box(c, '#f7fbfc', 388, 86, 224, 318, 6); glow(c, `rgba(235,250,255,${0.5 * q})`, 500, 230, 330);
  for (const y of [176, 304, 384]) box(c, '#a8c0cc', 388, y, 224, 7, 0);
  poly(c, '#f2c23a', 398, 176, 452, 176, 452, 136); for (const [x, y] of [[436, 166], [446, 152], [420, 170]]) oval(c, '#c9901e', x, y, 4); for (let i = 0; i < 3; i++) box(c, '#5d9c4a', 466, 162 - i * 13, 74, 12, 6); box(c, '#f6f6f0', 556, 112, 38, 64, 4); poly(c, '#f6f6f0', 556, 112, 594, 112, 584, 96, 566, 96); box(c, '#4f8fd0', 556, 134, 38, 16, 0);
  c.save(); c.translate(500, 244); door(c, t, 1.02); c.restore(); box(c, '#e2583c', 400, 268, 28, 36, 5); box(c, '#f7f0e0', 402, 280, 24, 12, 1); oval(c, '#f3dcc0', 590, 290, 12, 14);
  for (let i = 0; i < 4; i++) oval(c, i % 2 ? '#d64a3a' : '#e8793a', 414 + i * 34, 370, 15, 14); oval(c, '#83b85a', 574, 360, 28, 24); for (let i = 0; i < 3; i++) line(c, '#a9d57e', 3, 574, 380, 556 + i * 18, 342);
  for (let i = 0; i < 5; i++) { const p = (t * 0.3 + i / 5) % 1; oval(c, `rgba(235,248,255,${0.25 * (1 - p)})`, 400 + i * 50 + 10 * Math.sin(t + i), 404 + 34 * p, 34, 12); }
  const w = 250 * (1 - 0.72 * q); c.save(); c.transform(w / 250, 0.12 * q, 0, 1, 372, 70); box(c, '#eef2f4', 0, 0, 250, 350, 14); box(c, '#cdd7dd', 214, 120, 14, 110, 7); if (q < 1) { box(c, '#f5d34e', 60, 70, 60, 56, 2); line(c, '#8a6a1c', 3, 70, 88, 108, 88); line(c, '#8a6a1c', 3, 70, 102, 98, 102); } c.restore(); glove(c, 372 + w + 6, 330, 0.7);
}
function tank(c: Ctx, t: number, b: number): void {
  back(c, '#2c3a50', '#171d2c'); box(c, '#5a3a2a', 270, 372, 460, 34, 6); box(c, '#472c20', 296, 404, 34, 300, 0); box(c, '#472c20', 670, 404, 34, 300, 0); glow(c, 'rgba(110,220,240,.4)', 500, 230, 330);
  box(c, '#1f2633', 300, 82, 400, 20, 5); const g = c.createLinearGradient(0, 100, 0, 372); g.addColorStop(0, '#63c6dc'); g.addColorStop(1, '#22698e'); c.fillStyle = g; c.fillRect(306, 102, 388, 270); for (let i = 0; i < 20; i++) oval(c, i % 3 ? '#e3cd94' : '#cfae6c', 312 + i * 20, 368, 17, 11);
  c.save(); c.translate(500, 296); door(c, t, 1.2); c.restore();
  for (const [x, n] of [[340, 5], [372, 3], [652, 4]] as const) for (let i = 0; i < n; i++) { const y = 360 - i * 30, d = 7 * Math.sin(t * 1.4 + i * 0.7 + x); oval(c, '#3f9a5c', x + d - 8, y - 12, 7, 18, -0.4); oval(c, '#56b56e', x + d + 8, y - 20, 7, 18, 0.4); }
  for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; c.strokeStyle = `rgba(230,250,255,${0.8 * (1 - p)})`; c.lineWidth = 2; c.beginPath(); c.arc(588 + 6 * Math.sin(t * 2 + i), 350 - 236 * p, 4 + (i % 3) * 2, 0, 7); c.stroke(); }
  const fish = (x: number, y: number, k: number, f: string, d: number): void => { c.save(); c.translate(x, y); c.scale(k * d, k); poly(c, f, 20, 0, 46, -16 + 4 * Math.sin(t * 7), 46, 16 + 4 * Math.sin(t * 7)); oval(c, f, 0, 0, 28, 17); poly(c, 'rgba(255,255,255,.35)', -4, -14, 12, -26, 14, -11); oval(c, '#fff', -14, -4, 6.5); oval(c, '#1a1420', -16, -4, 3.3); line(c, 'rgba(60,20,10,.7)', 2, -26, 5, -19, 6); c.restore(); };
  const s = Math.sin(t * 0.6), d = Math.cos(t * 0.6) > 0 ? -1 : 1; fish(480 + 120 * s, 176 + 10 * Math.sin(t * 1.7), 1.25, '#f28a2c', d); fish(430 - 70 * Math.sin(t * 0.5 + 1), 136, 0.7, '#f5cf4a', Math.cos(t * 0.5 + 1) > 0 ? 1 : -1);
  line(c, 'rgba(255,255,255,.5)', 5, 326, 122, 326, 216); const q = ease(b, 0.7, 1.9); c.save(); c.beginPath(); c.rect(560, -60, 500, 390); c.clip(); c.translate(0, 40 * (1 - q)); glove(c, 610, 214 - 120 * (1 - q), -0.95); c.restore(); box(c, 'rgba(255,255,255,.12)', 306, 102, 388, 8, 0);
}
function teddy(c: Ctx, t: number, b: number): void {
  back(c, '#51406c', '#2a2140'); for (let i = 0; i < 30; i++) oval(c, 'rgba(255,220,140,.35)', (i * 137) % 1000, (i * 71) % 360, 5); box(c, '#3b2c4a', -60, 386, 1120, 400, 0); oval(c, '#7a4c72', 500, 414, 290, 34);
  for (const [x, f, l] of [[322, '#d8453a', 'A'], [366, '#3f83c4', 'B'], [648, '#e9b53a', 'C']] as const) { box(c, f, x, 372, 42, 42, 5); c.fillStyle = '#fff'; c.font = '800 28px Georgia, serif'; c.textAlign = 'center'; c.fillText(l, x + 21, 403); }
  const F = '#b98049', D = '#94602f', L = '#e6c293'; for (const d of [-1, 1]) { oval(c, D, 500 + d * 62, 74, 32, 32); oval(c, L, 500 + d * 62, 76, 18, 18); oval(c, D, 500 + d * 122, 246, 30, 62, d * 0.55); oval(c, F, 500 + d * 96, 390, 50, 38); oval(c, L, 500 + d * 100, 392, 29, 24); } oval(c, F, 500, 290, 122, 122); oval(c, F, 500, 130, 88, 76);
  oval(c, L, 500, 158, 42, 31); oval(c, '#2a1a16', 500, 144, 13, 9); line(c, '#2a1a16', 3.4, 500, 152, 500, 164); c.strokeStyle = '#2a1a16'; c.lineWidth = 3.4; c.beginPath(); c.arc(500, 158, 14, 0.4, 2.74); c.stroke(); const look = 4 * Math.sin(t * 0.8); for (const d of [-1, 1]) { oval(c, '#fff', 500 + d * 33, 116, 10, 11); oval(c, '#1a1420', 500 + d * 33 + look, 117, 5.4); } poly(c, '#d8453a', 500, 212, 456, 190, 456, 234); poly(c, '#d8453a', 500, 212, 544, 190, 544, 234); oval(c, '#a83026', 500, 212, 11, 12);
  const q = ease(b, 0.5, 1.7); c.save(); c.beginPath(); c.ellipse(500, 316, 4 + 88 * q, 82, 0, 0, 7); c.clip(); c.fillStyle = '#2a1a16'; c.fillRect(390, 220, 220, 200); c.translate(500, 316); door(c, t, 1.14); c.restore(); for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.383; oval(c, '#e8c25a', 500 + d * (7 + 90 * q) * Math.cos(a), 316 + 85 * Math.sin(a), 4.4, 3.4); }
  torch(c, t, 500, 240, 240); glove(c, 500 + 98 * q, 366 + 16 * q, 0.6);
}
function books(c: Ctx, t: number, b: number): void {
  back(c, '#4a3226', '#2a1c18'); const C = ['#8a3a34', '#37597a', '#4f7046', '#b08a3c', '#6a4a78', '#a86038']; const row = (y: number, x0: number, x1: number, n: number): void => { let x = x0, i = n; while (x < x1 - 14) { const w = Math.min(20 + ((i * 7) % 15), x1 - x), h = 74 + ((i * 13) % 22); box(c, C[(i * 5 + n) % 6], x, y - h, w - 2, h, 2); box(c, 'rgba(255,230,170,.55)', x + 2, y - h + 12, w - 6, 4, 0); box(c, 'rgba(255,230,170,.35)', x + 2, y - 16, w - 6, 3, 0); x += w; i++; } };
  box(c, '#5e4030', 180, -20, 640, 440, 0); for (const [i, y] of [96, 306, 410].entries()) { box(c, '#2c1c16', 200, y - (i === 1 ? 192 : 98), 600, i === 1 ? 192 : 98, 0); if (i !== 1) row(y, 204, 796, i * 3 + 1); box(c, '#7a5540', 190, y, 620, 11, 0); }
  row(306, 204, 398, 4); row(306, 604, 796, 9); c.save(); c.translate(500, 214); door(c, t, 1.4); c.restore();
  const q = ease(b, 0.6, 1.9); c.save(); c.transform(1 - 0.62 * q, 0.18 * q, 0, 1, 400, 0); box(c, '#5a3a2a', 0, 122, 202, 184, 2); let x = 4; for (let i = 0; i < 7; i++) { const w = 27.6, h = 150 + ((i * 17) % 26); box(c, C[(i * 5 + 2) % 6], x, 304 - h, w - 2, h, 2); box(c, 'rgba(255,230,170,.6)', x + 3, 318 - h, w - 8, 5, 0); box(c, 'rgba(255,230,170,.4)', x + 3, 286, w - 8, 4, 0); x += w; } c.restore();
  box(c, '#241816', -60, 420, 1120, 380, 0); torch(c, t, 500, 214, 215); glove(c, 400 + 200 * (1 - 0.62 * q), 292 + 20 * q, 0.75); const m = (t * 0.12) % 1; oval(c, '#9a92a0', 270 + 470 * m, 414, 17, 9); oval(c, '#9a92a0', 288 + 470 * m, 408, 8, 7); oval(c, '#e3b0b0', 286 + 470 * m, 401, 5); oval(c, '#1a1420', 291 + 470 * m, 407, 1.7); line(c, '#c79a9a', 2.4, 254 + 470 * m, 416, 238 + 470 * m, 410 + 3 * Math.sin(t * 6), 226 + 470 * m, 416);
}
const ART: Record<StashId, (c: Ctx, t: number, b: number) => void> = { h1: cow, h2: fridge, h3: tank, h4: teddy, h5: books };
export function drawStash(c: Ctx, s: StashShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, t, b); c.restore(); }
