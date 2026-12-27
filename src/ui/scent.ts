// Mimis Spur im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): Waldis Pinnwand mit einer Postkarte aus jeder Stadt.
// Klima, Küste, Fahne und Himmelsrichtung stehen im Bild, so lassen sich die Hinweise mit den Augen prüfen. Danach sitzt Waldi im Zug.

import { waldi } from './roof';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const SCENT_FILM = 109; // Platz in FILMS (main.ts)
/** city: Nummer der Stadt, damit jede Stadt immer gleich aussieht; dir: Richtung vom letzten Fundort aus (Osten 0, Norden π/2) */
export interface Postcard { land: Land; city: number; climate: 'warm' | 'mild' | 'cold'; sea: boolean; dir: number }
export interface ScentShot { what: 'board' | 'train'; cards: Postcard[] }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void }
const W = 272, H = 146;
/** Am Rechner ist unten wenig Platz: Dort hängen die Karten nebeneinander */
export const wide = (): boolean => typeof innerWidth === 'number' && innerWidth > innerHeight;
/** Linke obere Ecke und Größe einer Karte */
export function scentSpot(i: number, n: number): [number, number, number, number] {
  if (wide()) { const f = Math.min(n === 2 ? 1.2 : 0.82, (940 / n - 10) / W), w = W * f; return [500 + (i - n / 2) * (w + 10) + 5, 66, w, H * f]; }
  const last = n % 2 === 1 && i === n - 1; return [last ? 500 - W / 2 : 220 + (i % 2) * 288, n > 4 ? 54 + (i >> 1) * 160 : n > 2 ? 86 + (i >> 1) * 158 : 130, W, H];
}
/** Bilderwand der Antworten (dealart.ts): Am Rechner hängen vier und fünf Bilder in zwei Reihen, so bleiben sie groß */
export function wallSpot(i: number, n: number): [number, number, number, number] {
  if (!wide() || n < 4 || n > 5) return scentSpot(i, n);
  const top = n === 4 ? 2 : 3, f = 0.88, w = W * f, h = H * f, row = i < top ? 0 : 1, m = row ? n - top : top, k = row ? i - top : i;
  return [500 + (k - m / 2) * (w + 14) + 7, 62 + row * (h + 12), w, h];
}
/** Verschwörung im Keller (filmset.ts): Platz am Tisch und die Fläche um den Kopf */
export function plotSeat(i: number, n: number): [number, number] { const p = n === 1 ? 0.5 : i / (n - 1); return [500 + (p - 0.5) * Math.min(500, 180 + n * 90), 380 - 26 * Math.sin(p * Math.PI)]; }
export function plotSpot(i: number, n: number): [number, number, number, number] { const [x, y] = plotSeat(i, n); return [x - 44, y - 146, 88, 190]; }
/** Bilderwand aus Kulissen (filmset.ts): Neben den Bildern steht niemand, darum dürfen drei größer sein */
export function sceneSpot(i: number, n: number): [number, number, number, number] {
  if (!wide() || n !== 3) return wallSpot(i, n);
  const f = 1.06, w = W * f; return [500 + (i - 1.5) * (w + 14) + 7, 84, w, H * f];
}
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3b1, 0x9e3779b1) ^ Math.imul(b + 0x77, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Das Bild auf der Postkarte, 252 mal 126 */
export function view(c: Ctx, p: Postcard, t: number): void {
  const { climate: k, city } = p, sky = { warm: '#ffc878', mild: '#8cd0f4', cold: '#b8d4f0' }[k], ground = { warm: '#f0cc80', mild: '#8cc870', cold: '#f4f8ff' }[k], back = { warm: '#e8a860', mild: '#6cb070', cold: '#98b0d4' }[k], wall = { warm: ['#fff0d0', '#ffd8a8', '#f8b888', '#fff8e8'], mild: ['#f8d0a0', '#e89878', '#f4e4c4', '#c4d8e8'], cold: ['#d87858', '#e8b860', '#7898c0', '#c8d4e4'] }[k], roof = { warm: '#d88050', mild: '#c05c48', cold: '#ffffff' }[k];
  box(c, sky, 0, 0, 252, 126, 0); if (k === 'warm') { glow(c, 'rgba(255,250,200,.9)', 62, 32, 50); oval(c, '#fff4b0', 62, 32, 17, 17); } else for (let i = 0; i < 3; i++) { const x = ((i * 96 + t * 4 + city * 13) % 320) - 34; oval(c, 'rgba(255,255,255,.85)', x, 24 + i * 9, 20, 7); oval(c, 'rgba(255,255,255,.85)', x + 12, 19 + i * 9, 13, 8); }
  if (k === 'cold') for (const [x, w, h] of [[36, 62, 62], [118, 76, 80], [214, 66, 58]]) { poly(c, back, x - w, 92, x, 92 - h, x + w, 92); poly(c, '#ffffff', x - w * 0.34, 92 - h * 0.66, x, 92 - h, x + w * 0.34, 92 - h * 0.66, x + w * 0.12, 92 - h * 0.56, x - w * 0.1, 92 - h * 0.6); } else for (const [x, w, h] of [[30, 90, 32], [140, 110, 40], [234, 80, 30]]) oval(c, back, x, 92, w, h);
  const n = 6, mark = mix(city, 9) % n; for (let i = 0; i < n; i++) { const v = mix(city, i), w = 20 + (v % 8), h = 24 + ((v >>> 4) % 26), x = 62 + i * 25; if (i === mark) continue; box(c, wall[(v >>> 9) % 4], x, 92 - h, w, h + 4, 1); if (k === 'warm') box(c, roof, x - 1, 90 - h, w + 2, 4, 1); else poly(c, roof, x - 3, 92 - h, x + w / 2, 80 - h, x + w + 3, 92 - h); for (let q = 0; q < Math.floor(h / 13); q++) for (const d of [4, w - 9]) box(c, '#5c7098', x + d, 98 - h + q * 13, 5, 6, 1); }
  const x = 62 + mark * 25, kind = mix(city, 77) % 3; if (kind === 0) { box(c, '#f8f0dc', x + 1, 48, 20, 46, 1); c.fillStyle = '#ffc84a'; c.beginPath(); c.arc(x + 11, 48, 14, Math.PI, 0); c.fill(); line(c, '#ffc84a', 2.4, x + 11, 36, x + 11, 24); } else if (kind === 1) { poly(c, '#d8705c', x + 2, 94, x + 7, 34, x + 15, 34, x + 20, 94); oval(c, '#fff8e8', x + 11, 46, 5.4, 5.4); line(c, '#3a3440', 1.6, x + 11, 46, x + 11, 42); poly(c, '#5c88b0', x + 4, 34, x + 11, 14, x + 18, 34); } else { for (const d of [0, 14]) box(c, '#a8b8d8', x + d, 34, 8, 60, 1); box(c, '#d8705c', x - 1, 52, 24, 5, 1); box(c, '#d8705c', x - 1, 72, 24, 5, 1); line(c, '#ff7a6a', 2, x + 4, 34, x + 4, 22); }
  if (p.sea) { box(c, '#4ca8dc', 0, 92, 252, 40, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(255,255,255,.6)', 1.8, ((i * 47 + t * 7) % 270) - 12, 99 + (i % 3) * 9, ((i * 47 + t * 7) % 270) + 2, 99 + (i % 3) * 9); const bx = 196 + 6 * Math.sin(t * 0.5 + city), by = 106 + Math.sin(t * 1.8); poly(c, '#ffffff', bx, by, bx, by - 27, bx + 16, by - 4); poly(c, '#ff8a6a', bx - 3, by, bx - 3, by - 20, bx - 13, by - 3); poly(c, '#7a4630', bx - 16, by + 1, bx + 19, by + 1, bx + 13, by + 9, bx - 10, by + 9); }
  else { box(c, ground, 0, 92, 252, 40, 0); poly(c, k === 'cold' ? '#d0dcf0' : '#e4d0a8', 118, 92, 130, 92, 164, 128, 96, 128); }
  if (k === 'warm') for (const [px, h] of [[26, 46], [232, 40]]) { line(c, '#a87040', 4.4, px, 110, px + 4, 110 - h * 0.6, px + 2, 110 - h); for (let i = 0; i < 5; i++) { const a = -2.9 + i * 0.66 + 0.05 * Math.sin(t * 1.6 + i); c.strokeStyle = '#4ca860'; c.lineWidth = 4; c.beginPath(); c.moveTo(px + 2, 110 - h); c.quadraticCurveTo(px + 2 + 13 * Math.cos(a), 104 - h + 13 * Math.sin(a), px + 2 + 22 * Math.cos(a), 118 - h + 14 * Math.sin(a)); c.stroke(); } }
  else for (const px of [20, 238]) if (k === 'cold') for (let i = 0; i < 3; i++) { poly(c, '#4c8878', px - 14 + i * 2.5, 108 - i * 12, px, 88 - i * 12, px + 14 - i * 2.5, 108 - i * 12); poly(c, '#ffffff', px - 5, 95 - i * 12, px, 88 - i * 12, px + 5, 95 - i * 12); } else { line(c, '#8a5a38', 4, px, 110, px, 90); oval(c, '#5ca858', px, 82, 13, 15); oval(c, '#78c070', px - 4, 78, 6, 6); }
  if (k === 'cold') for (let i = 0; i < 16; i++) oval(c, '#ffffff', (i * 53 + 5 * Math.sin(t + i)) % 252, (i * 31 + t * 16) % 126, 1.7, 1.7);
}
function label(c: Ctx, x: number, y: number, n: number): void { oval(c, 'rgba(60,30,20,.3)', x + 2, y + 4, 14, 14); oval(c, '#e8503c', x, y, 14, 14); oval(c, '#ff8a78', x - 4, y - 5, 5, 4); c.fillStyle = '#ffffff'; c.font = '700 19px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + 1); }
/** Korkwand mit einer nummerierten Postkarte je Stadt */
export function pinCards(c: Ctx, cards: readonly Postcard[], t: number, k: Tools): void {
  box(c, '#c89058', -60, -60, 1120, 700, 0); for (let i = 0; i < 150; i++) oval(c, i % 2 ? '#d8a468' : '#b87c48', ((i * 197) % 1100) - 40, ((i * 113) % 640) - 40, 3 + (i % 3), 2.4); const n = cards.length, at = cards.map((_, i) => scentSpot(i, n));
  cards.forEach((p, i) => { const [x, y, w, h] = at[i], a = [-0.022, 0.018, 0.014, -0.02][i % 4]; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); c.scale(w / W, w / W); box(c, 'rgba(70,36,20,.35)', -W / 2 + 5, -H / 2 + 7, W, H, 5); box(c, '#fffaf0', -W / 2, -H / 2, W, H, 5); c.save(); c.translate(-126, -63); c.beginPath(); c.rect(0, 0, 252, 126); c.clip(); view(c, p, t); c.restore(); box(c, '#fffaf0', 76, -59, 48, 34, 3); k.flag(p.land, 80, -56, 40, 28);
    oval(c, '#fffaf0', -100, 38, 23, 23); c.strokeStyle = '#8a5438'; c.lineWidth = 2.6; c.beginPath(); c.arc(-100, 38, 20, 0, 7); c.stroke(); for (let q = 0; q < 4; q++) oval(c, '#8a5438', -100 + 16 * Math.cos(q * 1.571), 38 + 16 * Math.sin(q * 1.571), 1.6, 1.6); c.save(); c.translate(-100, 38); c.rotate(-p.dir + 0.04 * Math.sin(t * 2 + i)); poly(c, '#e8503c', 16, 0, -4, -8, 0, 0, -4, 8); poly(c, '#8a90a8', -14, 0, -4, -5, 0, 0, -4, 5); c.restore(); c.restore(); });
  c.strokeStyle = '#e8503c'; c.lineWidth = 2.4; c.beginPath(); at.forEach(([x, y, w], i) => { if (i) c.lineTo(x + w / 2, y + 2); else c.moveTo(x + w / 2, y + 2); }); c.stroke(); at.forEach(([x, y, w], i) => label(c, x + w / 2, y + 2, i + 1));
}
export function drawScent(c: Ctx, s: ScentShot, t: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'train') {
    box(c, '#a8504c', -60, -60, 1120, 700, 0); for (let i = 0; i < 24; i++) box(c, i % 2 ? '#b05a54' : '#a8504c', -60 + i * 48, -60, 48, 700, 0); box(c, '#e8b868', 176, 62, 648, 226, 18); c.save(); c.beginPath(); c.roundRect(188, 74, 624, 202, 10); c.clip(); const p = s.cards[0], w = 640; for (let i = 0; i < 2; i++) { c.save(); c.translate(188 + i * w - ((t * 60) % w), 74); c.scale(w / 252, 1.62); view(c, p, t); c.restore(); } for (let i = 0; i < 4; i++) { const x = 1000 - ((t * 420 + i * 290) % 1160); box(c, '#5c4038', x, 60, 9, 230, 0); box(c, '#5c4038', x - 24, 92, 57, 6, 2); } c.restore(); box(c, '#e8b868', 494, 74, 12, 202, 0);
    const b = 1.6 * Math.sin(t * 9); box(c, '#4c6c9c', 250, 300, 500, 60, 14); box(c, '#5c80b4', 240, 340, 520, 70, 12); c.save(); c.translate(500, 336 + b); c.scale(1.7, 1.7); waldi(c, 0, 0, 0.2, 0, false, false); c.restore(); box(c, '#8a5438', 640, 286 + b, 62, 52, 6); box(c, '#d89a6c', 640, 304 + b, 62, 6, 0); line(c, '#d89a6c', 5, 658, 286 + b, 658, 276 + b, 684, 276 + b, 684, 286 + b); k.flag(p.land, 655, 313 + b, 32, 20); c.restore(); return;
  }
  pinCards(c, s.cards, t, k);
  if (wide()) c.translate(0, -164); box(c, '#8a5438', -60, 470, 1120, 400, 0); box(c, '#a86c4c', -60, 462, 1120, 14, 4); c.save(); c.translate(430, 462); c.scale(1.35, 1.35); waldi(c, 0, 0, 0.3 * Math.sin(t * 2), 0.03 * Math.sin(t * 2), false, false); c.restore(); line(c, '#8a5438', 9, 540, 456, 566, 424); c.strokeStyle = '#e8b83c'; c.lineWidth = 7; c.beginPath(); c.arc(584, 402, 27, 0, 7); c.stroke(); oval(c, 'rgba(210,236,255,.6)', 584, 402, 24, 24); c.restore();
}
