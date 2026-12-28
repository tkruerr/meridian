// Friedensfoto: Blick durch den Sucher auf die Grenzbrücke, danach das fertige Bild und die Titelseite (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 340 liegt am Rechner die Auswahl).

import { PHOTO_SHOTS, PHOTO_STAB, photoFaces } from '../sim/photo';
import { topicHtml } from './art';
import { t } from './i18n';
import { looksOf } from './portrait';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Team = { color: readonly number[]; tag: string };
type Flag = (l: Team, x: number, y: number, w: number, h: number) => void;
export const PHOTO_FILM = 32; // Platz in FILMS (main.ts)
/** clock.v: Zehntelsekunden seit dem Aufstellen, schreibt der Zeichner; pic: Nummer des Bildes; at: ausgelöst; end: Titelseite */
export interface PhotoShot { /** 0 Grenzbrücke mit Ziege, 1 Hafen mit Möwe, 2 Alm mit Kuh */ site?: number; own: Team; foe: Team; seed: number; pic: number; what: 'pose' | 'aim' | 'print' | 'end'; clock?: { v: number }; at?: number; stars: readonly number[]; names: readonly [string, string]; head?: string }
const INK = '#0b1220', GOLD = '#ffd36b', RED = '#e8583f';
const css = (k: readonly number[]): string => `rgb(${k[0]},${k[1]},${k[2]})`;

/** Gesicht mit Mittelpunkt 0,0 und Radius 40. f: 0 lächelt, 1 Augen zu, 2 gähnt oder streckt die Zunge raus, 3 schaut weg */
function face(c: Ctx, skin: string, hair: string, f: number, child: boolean, side: number): void {
  const turn = f === 3 ? side * 13 : 0;
  oval(c, skin, -39 + turn * 0.3, 3, 7, 10); oval(c, skin, 39 + turn * 0.3, 3, 7, 10); oval(c, skin, 0, 0, 38, 43);
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -12, 41, 36, 0, Math.PI, 0); c.quadraticCurveTo(22, -26, 4 + turn, -25); c.quadraticCurveTo(-22, -26, -41, -12); c.fill();
  for (const d of [-14, 14]) { const x = d + turn;
    if (f === 1) { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(x, -4, 7, 0.2, 2.94); c.stroke(); }
    else if (f === 2 && !child) line(c, INK, 3.4, x - 7, -5 + d * 0.12, x + 7, -5 - d * 0.12);
    else { oval(c, '#fffdf6', x, -3, 8, 9); oval(c, INK, x + (f === 3 ? side * 4.5 : 0), -2, 4.4, 5.2); oval(c, '#fff', x + (f === 3 ? side * 4.5 : 0) + 1.6, -4, 1.5); }
    line(c, hair, 3.6, x - 8, -17 - (f === 2 ? 5 : 0), x + 8, -17 - (f === 2 ? 5 : 0)); }
  oval(c, 'rgba(180,80,50,.35)', turn * 1.2, 9, 5, 4);
  if (f === 0) { c.fillStyle = '#7a2a26'; c.beginPath(); c.arc(0, 15, 16, 0.05, Math.PI - 0.05); c.fill(); box(c, '#fffdf6', -12, 15, 24, 5.5, 2); oval(c, 'rgba(235,110,90,.35)', -26, 13, 8, 5); oval(c, 'rgba(235,110,90,.35)', 26, 13, 8, 5); }
  else if (f === 1) line(c, '#7a2a26', 3.4, -9, 24, 0, 22, 10, 25);
  else if (f === 2) { oval(c, '#6a201e', 0, 23, child ? 13 : 13, child ? 8 : 15); if (child) { box(c, '#f0788a', -7, 22, 14, 18, 7); line(c, '#c9566a', 1.6, 0, 24, 0, 34); } else oval(c, '#e0707c', 0, 31, 8, 5); }
  else oval(c, '#7a2a26', turn, 24, 5.5, 4);
}
/** Staatsleute von vorn, Kopf bei x, y */
function chief(c: Ctx, x: number, y: number, k: number, suit: readonly number[], skin: string, hair: string, f: number, side: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#26304a'; c.beginPath(); c.moveTo(-20, 38); c.quadraticCurveTo(-66, 48, -72, 92); c.lineTo(-78, 330); c.lineTo(78, 330); c.lineTo(72, 92); c.quadraticCurveTo(66, 48, 20, 38); c.fill();
  c.fillStyle = '#fbf8ef'; c.beginPath(); c.moveTo(-17, 40); c.lineTo(17, 40); c.lineTo(0, 108); c.fill(); c.fillStyle = css(suit); c.beginPath(); c.moveTo(-6, 48); c.lineTo(6, 48); c.lineTo(9, 96); c.lineTo(0, 108); c.lineTo(-9, 96); c.fill();
  c.strokeStyle = css(suit); c.lineWidth = 15; c.beginPath(); c.moveTo(-side * 56, 52); c.lineTo(side * 58, 176); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-side * 56, 52); c.lineTo(side * 58, 176); c.stroke();
  box(c, skin, -13, 28, 26, 20, 8); c.translate(0, -2 + 1.6 * Math.sin(t * 2.2 + x)); c.rotate(f === 2 ? -0.09 * side : f === 3 ? 0.07 * side : 0.02 * Math.sin(t * 1.4 + x)); face(c, skin, hair, f, false, side);
  if (f === 2) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(48, -26, 8, 0, 5); c.stroke(); }
  c.restore();
}
function child(c: Ctx, x: number, y: number, k: number, f: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#f0b93a'; c.beginPath(); c.moveTo(-16, 36); c.quadraticCurveTo(-46, 46, -56, 260); c.lineTo(56, 260); c.quadraticCurveTo(46, 46, 16, 36); c.fill(); box(c, '#fff6df', -20, 36, 40, 12, 6);
  c.save(); c.translate(0, 1.8 * Math.sin(t * 3)); c.rotate(f === 3 ? -0.12 : 0.03 * Math.sin(t * 2)); oval(c, '#8a4a22', -42, 10, 12, 17, 0.4); oval(c, '#8a4a22', 42, 10, 12, 17, -0.4); oval(c, RED, -38, -4, 7, 5); oval(c, RED, 38, -4, 7, 5); face(c, '#f0c9a4', '#8a4a22', f, true, -1); c.restore();
  for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36, r = i % 2 ? 42 : 30, px = r * Math.cos(a), py = 92 + r * Math.sin(a) * 0.8; line(c, '#3f8a46', 3, 0, 116, px, py); for (let j = 0; j < 5; j++) oval(c, ['#ff7d92', '#fff6df', '#7fb8ff'][i % 3], px + 6 * Math.cos(j * 1.257), py + 6 * Math.sin(j * 1.257), 5); oval(c, GOLD, px, py, 4); }
  c.fillStyle = '#fbf3df'; c.beginPath(); c.moveTo(-24, 96); c.lineTo(24, 96); c.lineTo(0, 150); c.fill(); oval(c, '#f0c9a4', -9, 120, 9, 8); oval(c, '#f0c9a4', 10, 124, 9, 8); c.restore();
}
/** Die Ziege vom Grenzhof; 1 frisst den Vertrag, 2 Zunge raus, 3 dreht sich weg */
function goat(c: Ctx, x: number, y: number, k: number, f: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const W = '#f6f1e6', G = '#cfc6b4';
  c.fillStyle = W; c.beginPath(); c.moveTo(-30, 20); c.quadraticCurveTo(-54, 70, -50, 260); c.lineTo(58, 260); c.quadraticCurveTo(60, 70, 30, 20); c.fill(); oval(c, G, 0, 128, 26, 40); box(c, RED, -31, 48, 62, 11, 5); oval(c, GOLD, 0, 66, 10, 11); oval(c, INK, 0, 71, 2.6);
  c.rotate(f === 3 ? 0.16 : 0.03 * Math.sin(t * 1.8)); const q = f === 3 ? 12 : 0;
  for (const d of [-1, 1]) { c.strokeStyle = '#a58c62'; c.lineWidth = 10; c.beginPath(); c.moveTo(d * 13, -34); c.quadraticCurveTo(d * 20, -70, d * 38, -74); c.stroke(); c.save(); c.translate(d * 31, -14); c.rotate(d * (0.35 + 0.12 * Math.sin(t * 5 + d))); oval(c, W, d * 13, 0, 20, 8.5); oval(c, '#f0b8a8', d * 14, 1, 13, 4.5); c.restore(); }
  c.fillStyle = W; c.beginPath(); c.moveTo(-31, -22); c.quadraticCurveTo(0, -54, 31, -22); c.quadraticCurveTo(30, 16, 19 + q, 34); c.quadraticCurveTo(q, 52, -19 + q, 34); c.quadraticCurveTo(-30, 16, -31, -22); c.fill();
  for (const d of [-15, 15]) { oval(c, '#ffd98a', d + q, -10, 8, 7.5); if (f === 2) line(c, INK, 3.4, d - 7, -10, d + 7, -10); else box(c, INK, d - 5 + q * 1.5, -12.5, 10, 5, 2); }
  oval(c, '#f3c4b4', q, 27, 17, 13); oval(c, '#8a4a44', q - 6, 23, 2.6, 3.4); oval(c, '#8a4a44', q + 6, 23, 2.6, 3.4); c.fillStyle = G; c.beginPath(); c.moveTo(-9 + q, 40); c.lineTo(9 + q, 40); c.lineTo(q, 66 + 2 * Math.sin(t * 4)); c.fill();
  if (f === 0) { c.strokeStyle = '#8a4a44'; c.lineWidth = 3; c.beginPath(); c.arc(0, 27, 10, 0.25, 2.9); c.stroke(); } else if (f === 2) box(c, '#f0788a', 1, 34, 13, 22, 6);
  if (f === 1) { c.save(); c.translate(2, 35); c.rotate(0.16 * Math.sin(t * 11)); box(c, '#fffaf0', -34, -6, 68, 40, 2); for (let i = 0; i < 4; i++) line(c, '#9aa4b4', 2.4, -27, 3 + i * 7, i === 3 ? 2 : 27, 3 + i * 7); oval(c, RED, 21, 25, 6); for (const d of [-22, -8, 7]) oval(c, W, d, -8, 8, 5); c.restore(); }
  c.restore();
}
/** Die Kuh von der Alm; 1 frisst die Blumen, 2 Zunge bis zur Nase, 3 dreht sich weg */
function cow(c: Ctx, x: number, y: number, k: number, f: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const W = '#fbf4ea', B = '#8a5234', q = f === 3 ? 13 : 0;
  c.fillStyle = B; c.beginPath(); c.moveTo(-34, 20); c.quadraticCurveTo(-66, 70, -62, 260); c.lineTo(74, 260); c.quadraticCurveTo(74, 70, 34, 20); c.fill(); oval(c, W, 0, 140, 34, 52); oval(c, W, 52, 110, 20, 26); box(c, RED, -35, 50, 70, 12, 5); box(c, GOLD, -15, 60, 30, 28, 9); oval(c, INK, 0, 90, 5, 4);
  c.rotate(f === 3 ? 0.16 : 0.03 * Math.sin(t * 1.6)); for (const d of [-1, 1]) { c.strokeStyle = '#e8dcc0'; c.lineWidth = 9; c.beginPath(); c.moveTo(d * 20, -34); c.quadraticCurveTo(d * 42, -40, d * 40, -62); c.stroke(); c.save(); c.translate(d * 34, -18); c.rotate(d * (0.2 + 0.12 * Math.sin(t * 4 + d))); oval(c, B, d * 15, 0, 20, 10); oval(c, '#f0b8a8', d * 15, 1, 12, 5); c.restore(); }
  c.fillStyle = B; c.beginPath(); c.moveTo(-36, -26); c.quadraticCurveTo(0, -56, 36, -26); c.quadraticCurveTo(34, 12, 26 + q, 34); c.lineTo(-26 + q, 34); c.quadraticCurveTo(-34, 12, -36, -26); c.fill(); c.fillStyle = W; c.beginPath(); c.moveTo(-8, -44); c.quadraticCurveTo(0, -48, 8, -44); c.lineTo(15 + q, 30); c.lineTo(-15 + q, 30); c.fill(); for (let i = -2; i < 3; i++) line(c, '#6a3c24', 6, i * 6, -46, i * 8, -32);
  for (const d of [-18, 18]) { if (f === 2) line(c, INK, 3.4, d - 7 + q, -9, d + 7 + q, -9); else { oval(c, '#fffdf6', d + q, -10, 8.5, 9); oval(c, INK, d + q * 1.4, -9, 5, 6); oval(c, '#fff', d + q * 1.4 + 1.6, -11.5, 1.7); line(c, INK, 2.4, d + q - 9, -17, d + q + 9, -19); } }
  oval(c, '#f3b8ac', q, 34, 31, 20); for (const d of [-11, 11]) oval(c, '#9a4c4a', q + d, 29, 4, 5); if (f === 0) { c.strokeStyle = '#9a4c4a'; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 32, 15, 0.35, 2.8); c.stroke(); } else if (f === 2) { c.save(); c.translate(6, 44); c.rotate(-2.5); box(c, '#ee6f84', -7, 0, 14, 34, 7); c.restore(); } else if (f === 3) oval(c, '#9a4c4a', q + 6, 45, 5, 3);
  if (f === 1) for (let i = 0; i < 5; i++) { const a = i * 0.62 - 1.24 + 0.1 * Math.sin(t * 9 + i), px = q + 40 * Math.sin(a), py = 47 + 26 * Math.cos(a); line(c, '#3f8a46', 3.4, q, 42, px, py); for (let j = 0; j < 5; j++) oval(c, ['#ff7d92', '#fff6df', '#7fb8ff'][i % 3], px + 6 * Math.cos(j * 1.257), py + 6 * Math.sin(j * 1.257), 5); oval(c, GOLD, px, py, 4); }
  c.restore();
}
/** Die Möwe vom Hafen auf ihrem Poller; 1 hat ein Fischbrötchen geklaut, 2 kreischt, 3 schaut aufs Meer */
function gull(c: Ctx, x: number, y: number, k: number, f: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const W = '#fffdf6', G = '#9fb0c0', d = f === 3 ? 1 : -1;
  box(c, '#3a4656', -34, 122, 68, 150, 8); box(c, '#566578', -42, 112, 84, 20, 9); for (const p of [-10, 12]) { line(c, '#f0923c', 6, p, 88, p, 112); line(c, '#f0923c', 5, p - 9, 113, p + 9, 113); }
  c.translate(0, 1.6 * Math.sin(t * 3)); oval(c, W, 0, 58, 42, 40); c.fillStyle = G; c.beginPath(); c.moveTo(-14 * d, 30); c.quadraticCurveTo(-58 * d, 40, -72 * d, 92); c.quadraticCurveTo(-30 * d, 96, -8 * d, 74); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(-52 * d, 68); c.lineTo(-74 * d, 94); c.lineTo(-44 * d, 88); c.fill();
  c.translate(8 * d, 0); c.rotate(f === 2 ? 0.2 * d * -1 : 0.04 * Math.sin(t * 2)); oval(c, W, 0, 14, 22, 32); oval(c, W, 0, -8, 27, 25); oval(c, W, -6 * d, -30, 8, 9);
  const beak = (a: number, b: number): void => { c.save(); c.translate(19 * d, b); c.rotate(a * d); c.fillStyle = '#ffb43c'; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(34 * d, -9, 40 * d, 5); c.lineTo(0, 7); c.fill(); oval(c, RED, 30 * d, 2, 3.4); c.restore(); };
  if (f === 2) { oval(c, '#8a2c2a', 26 * d, -2, 13, 11); beak(-0.5, -10); beak(0.55, 6); for (let i = 0; i < 3; i++) line(c, W, 4, 68 * d, -26 + i * 18, 86 * d, -34 + i * 24); } else if (f === 0) { beak(-0.08, -5); beak(0.2, 3); } else beak(0.05, -2);
  oval(c, W, 9 * d, -14, 9, 10); if (f === 1) { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(9 * d, -13, 7, 3.4, 6); c.stroke(); } else oval(c, INK, 11 * d, -13, 4.6, 5.4); line(c, '#8a98a8', 3, d, -25 - (f === 2 ? 4 : 0), 18 * d, -23);
  if (f === 1) { c.save(); c.translate(50 * d, 4); c.rotate(0.14 * Math.sin(t * 10)); oval(c, '#d8923e', 0, -7, 30, 12); oval(c, '#8fc46a', 0, 1, 31, 5); c.fillStyle = '#a8bcd0'; c.beginPath(); c.moveTo(-30, 4); c.lineTo(26, 1); c.lineTo(42, -7); c.lineTo(40, 13); c.lineTo(26, 7); c.fill(); oval(c, '#e8a85a', 0, 11, 28, 9); c.restore(); }
  c.restore();
}
/** Hafen mit Leuchtturm */
function harbour(c: Ctx, t: number): void {
  box(c, '#4f9cc4', -60, 214, 1120, 200, 0); for (let i = 0; i < 26; i++) { const x = ((i * 173 + t * 14) % 1160) - 70; line(c, 'rgba(255,255,255,.4)', 3, x, 226 + (i * 37) % 74, x + 34, 226 + (i * 37) % 74); }
  c.fillStyle = '#7a8a80'; c.beginPath(); c.moveTo(20, 232); c.quadraticCurveTo(110, 170, 210, 232); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fffdf6' : RED; c.beginPath(); c.moveTo(96 - 22 + i * 2, 196 - i * 22); c.lineTo(96 + 22 - i * 2, 196 - i * 22); c.lineTo(96 + 20 - i * 2, 174 - i * 22); c.lineTo(96 - 20 + i * 2, 174 - i * 22); c.fill(); } box(c, GOLD, 86, 66, 20, 20, 2); c.fillStyle = '#3a4656'; c.beginPath(); c.moveTo(80, 67); c.lineTo(96, 50); c.lineTo(112, 67); c.fill(); glow(c, 'rgba(255,230,140,.8)', 96, 76, 44);
  for (const [a, k, f] of [[842, 1, '#f0b93a'], [940, 0.6, RED]] as const) { const x = a + 9 * Math.sin(t * 0.5 + a), y = 240 + 2 * Math.sin(t * 2 + a); c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = f; c.beginPath(); c.moveTo(-44, -10); c.lineTo(48, -10); c.lineTo(30, 14); c.lineTo(-32, 14); c.fill(); line(c, '#5a3a28', 5, 0, -10, 0, -96); c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(5, -92); c.lineTo(44, -22); c.lineTo(5, -22); c.fill(); c.fillStyle = '#e4ecf0'; c.beginPath(); c.moveTo(-5, -80); c.lineTo(-32, -22); c.lineTo(-5, -22); c.fill(); c.restore(); }
  box(c, '#a87c50', -60, 296, 1120, 440, 0); for (let i = 0; i < 17; i++) line(c, '#8a6440', 3, -60 + i * 70, 298, -110 + i * 76, 740); box(c, '#8a6440', -60, 290, 1120, 10, 3); for (const x of [40, 940]) { c.strokeStyle = '#fffdf6'; c.lineWidth = 13; c.beginPath(); c.arc(x, 268, 24, 0, 7); c.stroke(); c.strokeStyle = RED; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, 268, 24, i * 1.57 + 0.4, i * 1.57 + 1.17); c.stroke(); } }
}
/** Alm mit Hütte und Schneebergen */
function alp(c: Ctx, t: number): void {
  for (const [x, h, w] of [[90, 168, 190], [330, 212, 220], [640, 186, 210], [900, 220, 230]]) { c.fillStyle = '#7f94b8'; c.beginPath(); c.moveTo(x - w, 270); c.lineTo(x, 270 - h); c.lineTo(x + w, 270); c.fill(); c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x - w * 0.3, 270 - h * 0.7); c.lineTo(x, 270 - h); c.lineTo(x + w * 0.3, 270 - h * 0.7); c.lineTo(x + w * 0.12, 270 - h * 0.76); c.lineTo(x, 270 - h * 0.62); c.lineTo(x - w * 0.14, 270 - h * 0.77); c.fill(); }
  c.fillStyle = '#7fbf6a'; c.beginPath(); c.moveTo(-60, 720); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 236 + 16 * Math.sin(x * 0.011 + 1)); c.lineTo(1060, 720); c.fill(); c.fillStyle = '#93cf74'; c.beginPath(); c.moveTo(-60, 720); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 292 + 10 * Math.sin(x * 0.016)); c.lineTo(1060, 720); c.fill();
  box(c, '#8a5a38', 832, 196, 112, 64, 2); for (let i = 0; i < 4; i++) line(c, '#6e4428', 2.4, 832, 210 + i * 14, 944, 210 + i * 14); c.fillStyle = '#5a3a28'; c.beginPath(); c.moveTo(814, 200); c.lineTo(888, 150); c.lineTo(962, 200); c.fill(); box(c, '#ffe08a', 850, 214, 24, 22, 2); box(c, '#5a3a28', 902, 214, 24, 46, 2); box(c, RED, 847, 236, 30, 6, 2); for (let i = 0; i < 3; i++) { const u = (t * 0.2 + i / 3) % 1; oval(c, `rgba(255,255,255,${0.6 * (1 - u)})`, 920 + 14 * u, 158 - 60 * u, 7 + 10 * u, 6 + 8 * u); }
  for (let i = 0; i < 46; i++) { const x = (i * 211) % 1040, y = 312 + (i * 67) % 250; line(c, '#5fa04c', 2, x, y, x, y + 9); oval(c, ['#ff7d92', '#fffdf6', GOLD, '#a88ae0'][i % 4], x + 1.5 * Math.sin(t * 2 + i), y, 4.4, 4); }
}
/** Die Grenzbrücke mit offenem Schlagbaum */
function bridge(c: Ctx): void {
  c.fillStyle = '#7fb098'; c.beginPath(); c.moveTo(-60, 400); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 226 + 30 * Math.sin(x * 0.012)); c.lineTo(1060, 400); c.fill(); c.fillStyle = '#8fc274'; c.beginPath(); c.moveTo(-60, 720); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 268 + 14 * Math.sin(x * 0.014 + 2)); c.lineTo(1060, 720); c.fill();
  box(c, '#c9b48c', -60, 306, 1120, 420, 0); for (let i = 0; i < 9; i++) line(c, '#ad966c', 3, -60, 330 + i * 40, 1060, 330 + i * 40); box(c, '#9a8460', -60, 262, 1120, 12, 4); for (let x = -40; x < 1050; x += 46) box(c, '#9a8460', x, 268, 9, 44, 2);
  c.save(); c.translate(860, 300); c.rotate(-1.15); for (let i = 0; i < 9; i++) box(c, i % 2 ? RED : '#fffdf6', i * 30, -6, 30, 12, 0); c.restore(); box(c, '#4a5566', 842, 270, 34, 60, 5); // offener Schlagbaum
}
function group(c: Ctx, s: PhotoShot, f: readonly number[], t: number, flag: Flag): void {
  const g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#5fb0e0'); g.addColorStop(1, '#fdeccb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460);
  glow(c, 'rgba(255,240,190,.9)', 505, 60, 210); for (const [a, d, k] of [[120, 80, 1], [400, 44, 0.7], [880, 96, 1.1]]) { const q = a + 12 * Math.sin(t * 0.2 + a); oval(c, 'rgba(255,255,255,.85)', q, d, 48 * k, 15 * k); oval(c, 'rgba(255,255,255,.85)', q + 14, d - 12, 26 * k, 17 * k); }
  if (s.site === 1) harbour(c, t); else if (s.site === 2) alp(c, t); else bridge(c);
  for (const [l, x] of [[s.own, 212], [s.foe, 676]] as const) { box(c, '#7a828c', x - 5, 58, 6, 250, 3); oval(c, GOLD, x - 2, 56, 6); flag(l, x + 1, 66, 104, 66); }
  for (let i = 0; i < 13; i++) { const x = 190 + i * 52, y = 22 + 26 * Math.sin((i / 12) * Math.PI); c.fillStyle = css(i % 2 ? s.foe.color : s.own.color); c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 24); c.fill(); }
  const [me, you] = s.names.map(looksOf); chief(c, 338, 168, 1.06, s.own.color, me[0], me[1], f[0], -1, t); chief(c, 590, 162, 1.06, s.foe.color, you[0], you[1], f[1], 1, t); (s.site === 1 ? gull : s.site === 2 ? cow : goat)(c, 716, s.site === 1 ? 206 : 236, 0.98, f[3], t); child(c, 464, 232, 0.82, f[2], t);
}
const star = (c: Ctx, f: string, x: number, y: number, r: number): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.44 : r, a = -1.571 + i * 0.628; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); };
/** Fertiges Bild im weißen Rahmen, Mitte bei x, y */
function print(c: Ctx, s: PhotoShot, x: number, y: number, k: number, r: number, flag: Flag, grey = false): void {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); box(c, 'rgba(8,14,26,.35)', -306, -168, 624, 352, 6); box(c, '#fffdf6', -312, -176, 624, 352, 4);
  c.beginPath(); c.rect(-296, -160, 592, 312); c.clip(); c.translate(-505, -188); group(c, s, photoFaces(s.seed, s.pic, s.at ?? 0), 1, flag);
  if (grey) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#777'; c.fillRect(-60, -60, 1120, 600); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(214,190,140,.16)'; c.fillRect(-60, -60, 1120, 600); }
  c.restore();
}
export function drawPhoto(c: Ctx, s: PhotoShot, t: number, b: number, flag: Flag): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const now = Math.max(0, Math.round(b * 10));
  if (s.what === 'pose' || s.what === 'aim') {
    if (s.what === 'aim' && s.clock) s.clock.v = now;
    group(c, s, s.what === 'aim' ? photoFaces(s.seed, s.pic, now) : [0, 0, 0, 0], t, flag);
    if (s.what === 'aim') { // Sucher: Rand abgedunkelt, vier Ecken, übrige Bilder
      c.fillStyle = 'rgba(8,14,26,.42)'; c.beginPath(); c.rect(-200, -200, 1400, 1100); c.roundRect(236, 56, 540, 280, 16); c.fill('evenodd');
      for (const [x, y, dx, dy] of [[236, 56, 1, 1], [776, 56, -1, 1], [236, 336, 1, -1], [776, 336, -1, -1]]) line(c, '#fffdf6', 5, x + dx * 40, y, x + dx * 4, y, x, y + dy * 4, x, y + dy * 34);
      if (t % 1.2 < 0.7) oval(c, RED, 260, 82, 8);
      for (let i = 0; i < PHOTO_SHOTS; i++) { const x = 676 + i * 30, on = i >= s.pic; box(c, on ? '#fffdf6' : 'rgba(255,255,255,.28)', x, 72, 24, 18, 3); if (on) box(c, '#5fb0e0', x + 3, 75, 18, 12, 1); }
    }
  } else if (s.what === 'print') {
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#6b4a30'); g.addColorStop(1, '#3e2a1c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 800); for (let i = 0; i < 9; i++) line(c, 'rgba(0,0,0,.18)', 3, -60, 30 + i * 74, 1060, 24 + i * 74);
    const u = ease(b, 0.15, 0.8), n = s.stars[s.pic] ?? 0; print(c, s, 500, 212 + 60 * (1 - u), 0.92, -0.035 * u, flag);
    for (let i = 0; i < 3; i++) { const q = ease(b, 0.7 + i * 0.22, 1 + i * 0.22); star(c, 'rgba(8,14,26,.5)', 440 + i * 60, 382, 25); if (i < n) star(c, GOLD, 440 + i * 60, 382, 25 * q); }
    if (b < 0.4) { c.fillStyle = `rgba(255,255,255,${1 - ease(b, 0.05, 0.4)})`; c.fillRect(-200, -200, 1400, 1100); }
  } else {
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#8fb7c8'); g.addColorStop(1, '#c9a77a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 800); oval(c, 'rgba(60,40,24,.25)', 520, 400, 420, 60);
    const u = ease(b, 0, 0.7); c.translate(500, 296); c.rotate((1 - u) * 5 - 0.02); c.scale(0.3 + 0.62 * u, 0.3 + 0.62 * u);
    box(c, 'rgba(8,14,26,.3)', -276, -236, 566, 560, 4); box(c, '#f6f0e0', -286, -246, 572, 560, 3); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 40; do c.font = `800 ${z}px Georgia, serif`; while (c.measureText(s.head ?? '').width > 530 && --z > 16); c.fillText(s.head ?? '', 0, -205);
    line(c, INK, 3, -266, -176, 266, -176); line(c, INK, 1.4, -266, -170, 266, -170); print(c, s, 0, -14, 0.84, 0, flag, true);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) line(c, '#a9a08c', 5, -262 + k * 182, 160 + i * 16, -262 + k * 182 + (i === 8 ? 80 : 158), 160 + i * 16);
    const n = s.stars[s.pic] ?? 0; for (let i = 0; i < 10 * n; i++) { const q = (t * 0.16 + i * 0.137) % 1; c.save(); c.translate(-420 + ((i * 197) % 840), -300 + 620 * q); c.rotate(t * 2 + i); box(c, [GOLD, '#7fe08a', '#ff8a7a', '#8ac8ff'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
  }
  c.restore();
}
export function photoCard(c: WinCtx): string {
  const { s, esc } = c, x = s.photo!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('homecoming', 'play:photo', x.foe)}<b>${esc(t('pho_t'))}</b><p>${esc(t('pho_in' + (x.site || ''), { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${PHOTO_FILM}">${c.icon('Eye')}<span>${esc(t(x.at.length ? 'pho_on' : 'pho_go'))}<small>${esc(t('pho_go_s', { a: PHOTO_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'photo', at: -1 }))}">${esc(t('pho_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
