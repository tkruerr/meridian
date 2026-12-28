// Ankunft zum Gipfel, aber nicht mit dem Flugzeug: Fünf Auftritte, über die am nächsten Tag alle reden
// (1000 breit, das Handy zeigt etwa 290 bis 710; Text ab 440).

import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const ENTRANCES = 5;
/** e1: Sonderzug, e2: Staatsschiff, e3: Heißluftballon, e4: Tandem mit Leibwächter, e5: Limousine, die geschoben wird */
export type EntranceId = 'e1' | 'e2' | 'e3' | 'e4' | 'e5';
export interface EntranceShot { id: EntranceId; tint: string }
type Bust = (x: number, y: number, k: number, mood: number) => void;
export interface EntranceArt { guest: Bust; host: Bust; flag: (guest: boolean, x: number, y: number, w: number, h: number) => void }

const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function sky(c: Ctx, a: string, b: string, ground: string, y = 372): void { const g = c.createLinearGradient(0, -20, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1120, y + 60); box(c, ground, -60, y, 1120, 420, 0); }
const cloud = (c: Ctx, x: number, y: number, k: number, f = 'rgba(255,255,255,.75)'): void => { for (const [a, b, r] of [[-26, 4, 17], [0, -6, 24], [27, 4, 16], [0, 8, 30]]) oval(c, f, x + a * k, y + b * k, r * k, r * k * 0.72); };
/** Büste, unten sauber abgeschnitten */
function cutBust(c: Ctx, bust: Bust, x: number, y: number, k: number, mood: number, low: number): void { c.save(); c.beginPath(); c.rect(x - 60 * k, y - 40, 120 * k, low - y + 40); c.clip(); bust(x, y, k, mood); c.restore(); }
/** Gastgeber am Ende des roten Teppichs, hinter einem Blumenkasten */
function welcome(c: Ctx, art: EntranceArt, t: number, mood: number): void {
  for (const [i, x] of [594, 700].entries()) { line(c, '#c9a040', 5, x, 172, x, 402); oval(c, '#e6c25a', x, 170, 7); art.flag(i > 0, x + 3, 178, 84, 58); }
  cutBust(c, art.host, 650, 262 - (mood > 0.7 ? 3 * Math.abs(Math.sin(t * 5)) : 0), 1.55, mood, 398); box(c, '#8a4a2c', 584, 394, 132, 32, 5); box(c, 'rgba(0,0,0,.18)', 584, 418, 132, 8, 4);
  for (let i = 0; i < 9; i++) { const x = 594 + i * 14; line(c, '#3f7a40', 3, x, 396, x + 2 * Math.sin(t * 1.5 + i), 384); oval(c, ['#e2583c', '#f5c23a', '#f3f0e6', '#d86aa0'][i % 4], x + 2 * Math.sin(t * 1.5 + i), 382, 6.5); }
}
function guard(c: Ctx, x: number, y: number, k: number, t: number, how: 'run' | 'push' | 'stand'): void { // Leibwächter mit Sonnenbrille
  const w = how === 'stand' ? 0 : Math.sin(t * 9 + x); c.save(); c.translate(x, y - (how === 'run' ? 4 * Math.abs(w) : 0)); c.scale(k, k); if (how === 'push') c.rotate(0.3);
  for (const d of [-1, 1]) line(c, '#14161f', 8, 0, -34, d * 9 * w, -16, d * 13 * w - (how === 'stand' ? -d * 5 : 3), 0); box(c, '#1f2431', -12, -76, 24, 46, 8); poly(c, '#f2efe6', 1, -76, 11, -76, 8, -56); line(c, '#a3242c', 2.6, 7, -74, 7, -58);
  if (how === 'push') for (const y0 of [-68, -60]) line(c, '#262c3b', 7, 2, y0, 27, y0 + 6); else line(c, '#262c3b', 7, -2, -70, 6 - 9 * w, -52, 14 - 9 * w, -60); oval(c, '#d9a983', 2, -88, 10, 11.5); box(c, '#10131b', -1, -92, 14, 5, 2); c.fillStyle = '#3a2a20'; c.beginPath(); c.arc(1, -91, 10.5, Math.PI, 0); c.fill(); c.restore();
}
const wheel = (c: Ctx, x: number, y: number, r: number, a: number, col = '#20242e'): void => { oval(c, col, x, y, r); oval(c, '#9aa0aa', x, y, r * 0.62); for (let i = 0; i < 4; i++) line(c, col, 2.4, x, y, x + r * 0.6 * Math.cos(a + i * 1.571), y + r * 0.6 * Math.sin(a + i * 1.571)); };

function train(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void {
  sky(c, '#7fa6c4', '#f0d9b4', '#8d8478', 388); box(c, '#5b4b46', -60, 40, 1120, 26, 0); for (let i = 0; i < 9; i++) { const x = i * 130 - 20; box(c, '#6d5a52', x, 60, 12, 330, 0); c.strokeStyle = '#5b4b46'; c.lineWidth = 9; c.beginPath(); c.arc(x + 71, 122, 60, Math.PI, 0); c.stroke(); } poly(c, 'rgba(210,235,250,.5)', -60, -60, 1060, -60, 1060, 40, -60, 40);
  const q = ease(t, 0, 2.6), x = -520 * (1 - q), roll = x / 26, puff = q < 1; c.save(); c.translate(x, 0);
  box(c, s.tint, -120, 214, 400, 164, 12); box(c, 'rgba(0,0,0,.28)', -120, 214, 400, 14, 8); box(c, '#e6c25a', -120, 336, 400, 7, 0); for (const w of [-100, -20, 60]) { box(c, '#ffe9b8', w, 244, 58, 58, 6); box(c, 'rgba(140,60,40,.5)', w, 244, 12, 58, 3); }
  box(c, s.tint, 292, 196, 240, 182, 14); box(c, 'rgba(0,0,0,.28)', 292, 196, 240, 14, 8); box(c, '#e6c25a', 292, 336, 240, 7, 0); box(c, '#3a2a26', 342, 226, 132, 126, 10); box(c, '#ffe9b8', 350, 234, 116, 118, 6); cutBust(c, art.guest, 408, 246, 1.3, q > 0.9 ? 0.9 : 0.4, 352); box(c, '#3a2a26', 336, 348, 144, 12, 3); for (const w of [306, 486]) box(c, '#ffe9b8', w, 244, 28, 58, 5);
  for (const w of [-80, -30, 200, 250, 326, 372, 452, 498]) wheel(c, w, 384, 18, roll); box(c, '#30343c', 280, 356, 14, 10, 2); c.restore();
  if (puff) for (let i = 0; i < 6; i++) cloud(c, x + 540 + i * 22, 384 - i * 6 - 12 * ((t * 2 + i * 0.3) % 1), 0.5 + 0.12 * i, 'rgba(255,255,255,.55)'); box(c, '#b7a892', -60, 402, 1120, 330, 0); box(c, '#f0e6cc', -60, 402, 1120, 7, 0); const r = ease(t, 2.4, 3.4); poly(c, '#a3262b', 584 - 190 * r, 412, 590, 412, 590, 436, 584 - 206 * r, 436); welcome(c, art, t, q > 0.9 ? 0.9 : 0.4);
}
function ship(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void {
  sky(c, '#5d9fd0', '#d9ecf2', '#2f78a4', 330); glow(c, 'rgba(255,246,210,.8)', 560, 90, 150); cloud(c, 200, 90, 1.3); cloud(c, 720, 120, 1); const q = ease(t, 0, 3), x = -430 * (1 - q), bob = 3 * Math.sin(t * 1.5);
  c.save(); c.translate(x, bob); box(c, '#f4f0e6', 60, 176, 330, 116, 10); box(c, '#dcd4c2', 60, 226, 330, 7, 0); for (let i = 0; i < 6; i++) box(c, '#3b5872', 76 + i * 38, 192, 24, 22, 4); box(c, s.tint, 120, 90, 62, 92, 6); box(c, '#f4f0e6', 120, 112, 62, 16, 0); box(c, '#20242e', 116, 84, 70, 12, 4); for (let i = 0; i < 4; i++) cloud(c, 150 - i * 30, 66 - i * 14 - 6 * Math.sin(t + i), 0.5 + i * 0.16, 'rgba(236,236,240,.7)');
  line(c, '#c8b9a6', 5, 470, 176, 470, 292); art.flag(true, 472, 178, 74, 50); poly(c, s.tint, -60, 286, 560, 286, 498, 408, -60, 408); poly(c, 'rgba(255,255,255,.9)', -60, 286, 560, 286, 556, 296, -60, 296); for (let i = 0; i < 6; i++) { oval(c, '#e6c25a', 40 + i * 60, 336, 12); oval(c, '#22384c', 40 + i * 60, 336, 8); }
  cutBust(c, art.guest, 424, 176, 1.3, 0.8, 288); line(c, '#d9d2c2', 4, 380, 262, 500, 262); for (const w of [380, 420, 460, 500]) line(c, '#d9d2c2', 4, w, 262, w, 288);
  const g = 176 + 2 * Math.sin(t * 3); oval(c, '#f8f8f4', 424, g, 17, 9); poly(c, '#b9c0c8', 408, g - 4, 392, g - 9, 416, g + 5); oval(c, '#f8f8f4', 438, g - 10, 8); poly(c, '#eda02c', 445, g - 12, 457, g - 8, 445, g - 6); oval(c, '#1a2030', 440, g - 12, 1.7); c.restore(); // Möwe auf dem Kopf
  for (let i = 0; i < 16; i++) line(c, 'rgba(255,255,255,.35)', 3, i * 70 - 40 + 12 * Math.sin(t + i), 404 + (i % 3) * 9, i * 70 + 4 + 12 * Math.sin(t + i), 404 + (i % 3) * 9); box(c, '#8c7a64', 540, 402, 560, 330, 0); box(c, '#a99578', 540, 402, 560, 9, 0); welcome(c, art, t, 0.8);
}
function balloon(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void {
  sky(c, '#79b4dc', '#f6e6c6', '#6fa35a', 356); cloud(c, 230, 120, 1.2); cloud(c, 800, 80, 1.3); box(c, '#e4d3ae', 640, 226, 420, 132, 0); poly(c, '#a65a40', 620, 228, 1060, 228, 1060, 184, 652, 184); for (let i = 0; i < 9; i++) box(c, '#6f8aa0', 664 + i * 44, 254, 22, 40, 4); for (let i = 0; i < 12; i++) oval(c, '#4f8344', i * 60 - 20, 358, 40, 17);
  const q = ease(t, 0, 3.2), y = -150 * (1 - q), sw = (1 - q) * 14 * Math.sin(t * 2) + 1.5 * Math.sin(t * 1.3); c.save(); c.translate(418 + sw, y); c.rotate(0.012 * sw); oval(c, '#f3e6c4', 0, 96, 122, 126); c.save(); c.beginPath(); c.ellipse(0, 96, 122, 126, 0, 0, 7); c.clip(); for (const d of [-1, 1]) oval(c, s.tint, d * 66, 96, 26, 140); box(c, s.tint, -13, -60, 26, 320, 0); oval(c, 'rgba(255,255,255,.2)', -46, 44, 42, 62, 0.4); c.restore(); poly(c, '#d8c79c', -44, 212, 44, 212, 30, 234, -30, 234);
  for (const d of [-1, 1]) line(c, '#5a4630', 3, d * 30, 234, d * 46, 336); const f = 0.6 + 0.4 * Math.sin(t * 13); if (q < 0.96) { glow(c, 'rgba(255,190,80,.6)', 0, 238, 34); oval(c, '#ffb43c', 0, 240, 7, 15 * f); } cutBust(c, art.guest, 0, 252, 1.12, 0.85, 340); box(c, '#a9743c', -52, 332, 104, 58, 9); for (let i = 0; i < 4; i++) line(c, 'rgba(70,40,14,.4)', 3, -48, 344 + i * 12, 48, 344 + i * 12); box(c, '#c98f50', -56, 328, 112, 11, 5); c.restore();
  for (let i = 0; i < 11; i++) { const x = 320 + i * 21, flat = q > 0.97 && Math.abs(x - 418) < 58; if (flat) { oval(c, ['#e2583c', '#f5c23a', '#d86aa0'][i % 3], x, 398, 9, 3.5); continue; } line(c, '#3f7a40', 3.4, x, 402, x + 3 * Math.sin(t * 2 + i), 378); oval(c, ['#e2583c', '#f5c23a', '#d86aa0'][i % 3], x + 3 * Math.sin(t * 2 + i), 376, 8); oval(c, '#fff3c0', x + 3 * Math.sin(t * 2 + i), 376, 3); }
  box(c, '#5d9149', -60, 402, 1120, 330, 0); welcome(c, art, t, q > 0.95 ? 0.2 : 0.7);
}
function tandem(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void {
  sky(c, '#86bce0', '#f7ecd0', '#8fae66', 350); cloud(c, 160, 90, 1.3); cloud(c, 560, 70, 1); for (let i = 0; i < 9; i++) { const x = i * 128 - 20; box(c, '#7a5a3a', x - 6, 262, 12, 96, 3); oval(c, '#5d8f48', x, 226, 46, 62); oval(c, '#74a558', x - 12, 208, 26, 34); } box(c, '#cdbb98', -60, 372, 1120, 360, 0); box(c, '#e2d3b2', -60, 372, 1120, 6, 0);
  const q = ease(t, 0, 3), x = 400 - 480 * (1 - q), go = q < 1 ? t : 0, a = x / 34, y = 392, hop = q < 1 ? 2 * Math.abs(Math.sin(t * 7)) : 0; for (const [i, d] of [-250, -196].entries()) guard(c, x + d + (i ? 0 : 6 * Math.sin(t)), 408, 1.05, go + i, q < 1 ? 'run' : 'stand');
  oval(c, 'rgba(0,0,0,.2)', x, 430, 150, 8); for (const d of [-104, 104]) { c.strokeStyle = '#22262f'; c.lineWidth = 6; c.beginPath(); c.arc(x + d, y, 35, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) line(c, 'rgba(60,66,78,.7)', 1.6, x + d, y, x + d + 33 * Math.cos(a + i * 1.047), y + 33 * Math.sin(a + i * 1.047)); }
  line(c, s.tint, 8, x - 104, y, x - 66, y - 52, x + 88, y - 52, x + 104, y); line(c, s.tint, 8, x - 66, y - 52, x - 40, y, x + 12, y - 52, x + 44, y, x + 84, y - 48); line(c, '#c8ccd4', 6, x + 88, y - 52, x + 82, y - 82, x + 64, y - 86); line(c, '#c8ccd4', 6, x + 12, y - 52, x + 8, y - 76, x - 10, y - 78);
  for (const [d, col] of [[-60, '#1f2431'], [22, '#2c3350']] as const) { for (const u of [0, Math.PI]) { const f = x + d + 20 + 13 * Math.cos(a * 1.4 + u), g = y + 13 * Math.sin(a * 1.4 + u); line(c, col, 12, x + d, y - 62, x + d + 28, y - 34 + 5 * Math.sin(a * 1.4 + u), f, g); box(c, '#14161f', f - 6, g - 2, 18, 7, 3); } box(c, '#22262f', x + d - 17, y - 62, 32, 8, 4); }
  box(c, '#1f2431', x - 80, y - 132 - hop, 40, 76, 11); line(c, '#262c3b', 9, x - 52, y - 118 - hop, x - 26, y - 92, x - 8, y - 80); oval(c, '#d9a983', x - 57, y - 150 - hop, 14, 16); box(c, '#10131b', x - 60, y - 156 - hop, 19, 7, 3); c.fillStyle = '#3a2a20'; c.beginPath(); c.arc(x - 58, y - 153 - hop, 14.5, Math.PI, 0); c.fill(); const w = (t * 1.3) % 1; oval(c, `rgba(140,205,245,${0.9 - 0.8 * w})`, x - 80 - 10 * w, y - 156 + 22 * w, 3, 4.6); // Der hintere tritt allein
  cutBust(c, art.guest, x + 24, y - 172 - hop, 1.32, 0.95, y - 58); welcome(c, art, t, 0.85);
}
function limo(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void {
  sky(c, '#5f7f9f', '#ead9bc', '#75796f', 356); box(c, '#d9c8a4', -60, 150, 560, 210, 0); for (let i = 0; i < 6; i++) { box(c, '#6f8aa0', -30 + i * 88, 184, 38, 62, 5); box(c, '#6f8aa0', -30 + i * 88, 276, 38, 62, 5); } box(c, '#a65a40', -60, 134, 580, 20, 3); box(c, '#5c6068', -60, 372, 1120, 360, 0); box(c, '#b9b4a8', -60, 364, 1120, 10, 0);
  const q = ease(t, 0, 4.2), x = 300 - 330 * (1 - q), a = x / 22, y = 396; for (let i = 0; i < 4; i++) { const p = (t * 0.45 + i * 0.25) % 1; cloud(c, x + 208 + 16 * Math.sin(i + t), 318 - 120 * p, 0.35 + 0.7 * p, `rgba(238,238,242,${0.75 * (1 - p)})`); } oval(c, 'rgba(0,0,0,.28)', x + 80, 420, 190, 9);
  box(c, '#1d222e', x - 100, 326, 350, 72, 16); poly(c, '#1d222e', x - 78, 330, x - 52, 272, x + 146, 272, x + 180, 330); poly(c, '#f6e6bc', x - 62, 328, x - 42, 282, x + 34, 282, x + 34, 328); poly(c, '#9fc0d4', x + 46, 328, x + 46, 282, x + 140, 282, x + 166, 328); cutBust(c, art.guest, x - 4, 262, 0.98, 0.2, 328);
  box(c, s.tint, x - 100, 346, 350, 9, 0); box(c, 'rgba(255,255,255,.16)', x - 96, 334, 342, 6, 3); box(c, '#c9ccd2', x - 104, 382, 358, 7, 3); poly(c, '#2c3342', x + 176, 328, x + 246, 330, x + 206, 272, x + 192, 268); oval(c, '#fff3c0', x + 246, 350, 6, 10); line(c, '#c9ccd2', 3, x + 232, 328, x + 232, 296); art.flag(true, x + 234, 294, 34, 22); for (const d of [-54, 200]) wheel(c, x + d, y + 2, 23, a);
  for (const [i, d] of [-128, -172].entries()) guard(c, x + d, 420, 1.12, q < 1 ? t + i * 0.5 : 0, 'push'); welcome(c, art, t, q > 0.85 ? 0.8 : 0.3);
}
const ART: Record<EntranceId, (c: Ctx, s: EntranceShot, t: number, art: EntranceArt) => void> = { e1: train, e2: ship, e3: balloon, e4: tandem, e5: limo };
export function drawEntrance(c: Ctx, s: EntranceShot, t: number, art: EntranceArt): void { c.save(); c.lineCap = c.lineJoin = 'round'; ART[s.id](c, s, t, art); c.restore(); }
