// Tilda Ticks Zeitmaschine im Bild (1000 breit, gezeichnet in 280er Einheiten mit Boden bei 104; das Handy zeigt beim Fragen etwa 75 bis 205):
// Uhrturm, Bau oder Absage, die Landung in der Vergangenheit, was mitgereist ist, und das Notizbuch aus der Zukunft.

import { boss } from './cheek';
import { coin, pinned, zoom } from './climb';
import type { Land } from './filmset';
import { figure } from './folk';
import { arc, folk, hop, poly, smoke, wall } from './intern';
import { bang, print } from './newsroom';
import { wide } from './scent';
import { box, glow, line, oval } from './slips';
import type { ClockGift } from '../sim/types';

type Ctx = CanvasRenderingContext2D;
export const TICK_FILM = 123; // Platz in FILMS (main.ts)
export type TickPic = 'meet' | 'yes' | 'no' | 'land' | 'book' | ClockGift;
export interface TickShot { what: 'one' | 'cards'; pic: TickPic; pics?: readonly TickPic[]; own: Land; lines?: readonly string[]; date?: string }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void }

/** Zahnrad mit n Zähnen, a dreht es */
function gear(c: Ctx, x: number, y: number, r: number, n: number, a: number, f: string): void { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < n; i++) { c.rotate(6.2832 / n); box(c, f, -r * 0.16, -r * 1.2, r * 0.32, r * 0.5, 1); } oval(c, f, 0, 0, r, r); oval(c, 'rgba(40,24,40,.35)', 0, 0, r * 0.62, r * 0.62); for (let i = 0; i < 4; i++) { c.rotate(1.5708); box(c, f, -r * 0.1, -r * 0.7, r * 0.2, r * 0.7, 0); } oval(c, f, 0, 0, r * 0.24, r * 0.24); c.restore(); }
/** Tilda: rote Locken, Messingbrille, Lederschürze */
function tilda(c: Ctx, x: number, y: number, k: number, up: number, o: { oh?: boolean; tilt?: number } = {}): void {
  c.save(); c.translate(x, y); c.rotate(o.tilt ?? 0); c.scale(k, k); for (const [a, b, r] of [[-10, -85, 6], [0, -90, 7], [10, -85, 6], [-14, -76, 6], [14, -76, 6], [-13, -67, 5], [13, -67, 5]]) oval(c, '#c65a2a', a, b, r, r);
  figure(c, 0, 0, 1, { coat: '#3f5a52', skin: '#e6b48c', hair: '#c65a2a', up, i: 0, legs: '#5c4438', mood: o.oh ? 'oh' : 'glad' }); box(c, '#a86c3c', -8, -54, 16, 28, 3); gear(c, 0, -40, 4.6, 7, 0, '#ffd45e'); line(c, '#5c3c28', 2, -11, -84, 11, -84); for (const d of [-1, 1]) { oval(c, '#c8923c', d * 5, -85, 4.6, 4.6); oval(c, '#a8e0f0', d * 5, -85, 3, 3); } line(c, '#a8b0bc', 2.4, 10, -92, 18, -100); arc(c, '#a8b0bc', 2, 20, -102, 2.6, 1.4, 5.8); c.restore();
}
/** Die Maschine: ein Ohrensessel mit Uhr, Hebel und Trichter. on: sie läuft */
function machine(c: Ctx, x: number, y: number, k: number, t: number, on: boolean, who?: () => void): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (on) glow(c, `rgba(150,220,255,${0.6 + 0.2 * Math.sin(t * 9)})`, 0, -34, 62); arc(c, '#c8923c', 4, 0, -36, 40, 3.5, 5.92); for (let i = 0; i < 5; i++) { const a = 3.55 + i * 0.58; oval(c, on && Math.sin(t * 8 + i) > 0 ? '#fff4a0' : '#8a909c', 40 * Math.cos(a), -36 + 40 * Math.sin(a), 4, 4); }
  box(c, '#a8344c', -19, -62, 38, 56, 9); box(c, '#c04c64', -14, -56, 28, 36, 6); who?.(); box(c, '#a8344c', -24, -24, 48, 18, 5); for (const d of [-1, 1]) { box(c, '#8a2c40', d * 24 - 5, -36, 10, 30, 4); line(c, '#5c3c28', 4, d * 18, -8, d * 20, 0); } oval(c, '#ffd45e', 0, -15, 9, 9); oval(c, '#fffaf0', 0, -15, 7, 7); const a = -t * (on ? 9 : 0.7); line(c, '#2a2430', 1.4, 0, -15, 5 * Math.sin(a), -15 - 5 * Math.cos(a)); line(c, '#2a2430', 1.4, 0, -15, 3 * Math.sin(a / 12), -15 - 3 * Math.cos(a / 12)); line(c, '#8a909c', 2.4, 26, -34, 34 + (on ? 5 : 0), -52); oval(c, '#e8505c', 34 + (on ? 5 : 0), -53, 3.6, 3.6); gear(c, -29, -10, 8, 8, t * (on ? 5 : 0.6), '#c8923c'); gear(c, 30, -8, 6, 8, -t * (on ? 6 : 0.8), '#8a909c'); c.restore();
}
/** Uhrturm von innen: das große Zifferblatt von hinten */
function tower(c: Ctx, t: number): void {
  wall(c, '#4c4468', '#544c72', '#6c4c3c'); glow(c, 'rgba(255,220,150,.45)', 140, 44, 92); oval(c, '#f4dca8', 140, 44, 54, 54); arc(c, '#8a5438', 5, 140, 44, 54, 0, 7); for (let i = 0; i < 12; i++) { const a = i * 0.5236; line(c, '#8a5438', i % 3 ? 2 : 4, 140 + 43 * Math.cos(a), 44 + 43 * Math.sin(a), 140 + 50 * Math.cos(a), 44 + 50 * Math.sin(a)); }
  line(c, '#5c3c4c', 4, 140, 44, 140 - 36 * Math.sin(t * 0.5), 44 - 36 * Math.cos(t * 0.5)); line(c, '#5c3c4c', 5, 140, 44, 140 - 24 * Math.sin(t * 0.06 + 1), 44 - 24 * Math.cos(t * 0.06 + 1)); gear(c, 76, 22, 17, 10, t * 0.6, '#a87438'); gear(c, 208, 30, 20, 12, -t * 0.5, '#c8923c'); gear(c, 212, 68, 12, 9, t * 0.8, '#8a909c'); box(c, '#5c3c30', -20, 100, 320, 5, 0);
}
/** Schlafzimmer im Palast: hier kommt man wieder heraus */
function hall(c: Ctx, own: Land, T: Tools): void { wall(c, '#a8c4d8', '#b2cce0', '#a07458'); for (const x of [84, 172]) { box(c, '#ffffff', x, 8, 26, 50, 2); box(c, '#d4f0ff', x + 3, 11, 20, 44, 1); line(c, '#ffffff', 2, x + 13, 10, x + 13, 56); } T.flag(own, 126, 20, 30, 20); box(c, '#c85c6c', -20, 112, 320, 12, 0); }
const wild = (c: Ctx, x: number, y: number, k: number): void => { for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.38; line(c, '#5c3c28', 3 * k, x + 7 * k * Math.cos(a), y + 7 * k * Math.sin(a), x + 17 * k * Math.cos(a), y + 17 * k * Math.sin(a)); } };
function dino(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const g = '#6cb45c', w = 3 * Math.sin(t * 6); poly(c, g, -10, -20, -38, -8 + w, -8, -8); for (const d of [-6, 6]) { line(c, '#5ca04c', 7, d, -10, d, -1); oval(c, '#5ca04c', d + 3, -1, 5, 2.4); } oval(c, g, 0, -18, 14, 13); oval(c, '#d8f0a8', 5, -16, 8, 10); line(c, g, 10, 8, -24, 15, -42); oval(c, g, 19, -46, 13, 9); for (const d of [-1, 1]) line(c, g, 3, 10, -22 + d, 19, -24 - 4 * Math.sin(t * 6 + d)); for (const [a, b] of [[-14, -28], [-6, -34], [2, -38], [8, -50]]) poly(c, '#ffb03c', a - 4, b + 5, a, b - 5, a + 5, b + 5); oval(c, '#ffffff', 21, -50, 3.6, 3.6); oval(c, '#1a1620', 22, -50, 1.8, 2); arc(c, '#2c5c34', 1.4, 24, -45, 5, 0.3, 2); box(c, '#ffffff', 25, -41, 2.4, 3, 0); c.restore();
}
const sock = (c: Ctx, x: number, y: number, k: number, f: string, g: string): void => { c.save(); c.translate(x, y); c.scale(k, k); box(c, f, -5, -24, 11, 20, 2); oval(c, f, -4, -4, 11, 6); for (let i = 0; i < 3; i++) box(c, g, -5, -21 + i * 6, 11, 2.6, 0); oval(c, g, -12, -4, 4, 4); c.restore(); };

const PICS: Record<TickPic, (c: Ctx, t: number, s: TickShot, T: Tools) => void> = {
  meet: (c, t) => { tower(c, t); machine(c, 146, 116, 1, t, false); tilda(c, 94, 116, 0.78, 0.85); boss(c, 198, 116, 0.68, 0.2, { oh: true }); if (Math.sin(t * 5) > 0.3) for (const [x, y] of [[112, 62], [180, 58]]) { line(c, '#a8f0ff', 2, x, y, x + 5, y + 9); line(c, '#a8f0ff', 2, x + 5, y + 9, x - 1, y + 12); line(c, '#a8f0ff', 2, x - 1, y + 12, x + 6, y + 22); } },
  yes: (c, t) => { tower(c, t); machine(c, 158 + Math.sin(t * 24) * 0.6, 116, 1.12, t, true, () => boss(c, 0, -2, 0.62, 0.9)); tilda(c, 98, 116, 0.8, 0.62 + 0.1 * Math.sin(t * 8)); for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; coin(c, 72 + 60 * u, 96 - 50 * Math.sin(u * 3.1), 4); } for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1, a = -2.6 + i * 0.45; oval(c, '#fff4a0', 122 + 16 * u * Math.cos(a), 78 + 16 * u * Math.sin(a), 1.6, 1.6); } },
  no: (c, t) => { tower(c, t); machine(c, 158, 116, 1, t, false); tilda(c, 128, 116, 0.74, 0.16); box(c, '#ffffff', 138, 82, 9, 8, 1); smoke(c, 143, 80, t); boss(c, 84, 116, 0.68, 0.7, { tilt: -0.08 }); for (let i = 0; i < 3; i++) print(c, 'tick', 176 + i * 9, 48 - i * 12 + 2 * Math.sin(t * 3 + i), 30, 9 + i, undefined, '#ffe8b8'); },
  land: (c, t, s, T) => { hall(c, s.own, T); bang(c, '#ffe27a', 140, 74, 58, t); bang(c, '#ffffff', 140, 74, 40, t + 1); for (let i = 0; i < 5; i++) smoke(c, 88 + i * 26, 104, t + i * 0.7, 'rgba(170,160,190,.6)'); machine(c, 140, 118, 1.12, t, true, () => { boss(c, 0, -2, 0.64, 0.95, { oh: true }); wild(c, 0, -56, 0.8); }); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; gear(c, 140 + (i - 1) * 70 * u, 60 - 44 * Math.sin(u * 3.1), 6, 8, t * 5, '#c8923c'); } if (s.date) { box(c, '#ffffff', 180, 74, 30, 26, 2); box(c, '#e8505c', 180, 74, 30, 7, 2); print(c, s.date, 195, 91, 27, 9); } },
  dino: (c, t, s, T) => { hall(c, s.own, T); dino(c, 142, 116 + hop(t, 6, 4), 1.25, t); line(c, '#e8505c', 1.6, 106, 80, 128, 84); boss(c, 94, 116, 0.74, 0.5); folk(c, 200, 116, 0.6, 1, { up: 0.9 }); box(c, '#ffffff', 118, 108, 24, 8, 3); print(c, 'EGON', 130, 112, 20, 6); },
  twin: (c, t, s, T) => { hall(c, s.own, T); const a = 0.14 + 0.06 * Math.sin(t * 2); boss(c, 106, 116, 0.8, 0.5, { tilt: a }); c.save(); c.translate(280, 0); c.scale(-1, 1); boss(c, 106, 116, 0.8, 0.5, { tilt: a }); c.restore(); for (const d of [-1, 1]) { oval(c, '#3a3440', 140 + d * 13, 71, 8, 2.4); box(c, '#3a3440', 140 + d * 13 - 5, 61, 10, 10, 1); } print(c, '?', 140, 48 + 2 * Math.sin(t * 3), 20, 18, undefined, '#ffffff'); },
  sock: (c, t, s, T) => { hall(c, s.own, T); boss(c, 98, 116, 0.78, 0.7, { oh: true }); for (const d of [0, 1]) sock(c, 142 + d * 40, 100 + 3 * Math.sin(t * 3 + d), 1.7, d ? '#5c9cdc' : '#e8707c', '#ffe08a'); print(c, 'links', 138, 44, 34, 12, undefined, '#5c3c4c'); print(c, 'links', 178, 44, 34, 12, undefined, '#5c3c4c'); },
  paper: (c, t, s, T) => { hall(c, s.own, T); boss(c, 98, 116, 0.78, 0.95); c.save(); c.translate(158, 76); c.rotate(0.06 + 0.02 * Math.sin(t * 3)); box(c, '#fffaf0', -30, -32, 60, 66, 1); print(c, 'ÜBERMORGEN', 0, -24, 52, 8); box(c, '#2a2430', -26, -18, 52, 1.2, 0); for (let i = 0; i < 6; i++) { const x = -18 + (i % 3) * 18, y = -5 + Math.floor(i / 3) * 18; oval(c, ['#ffd45e', '#ff8a7a', '#8ad0ff'][i % 3], x, y, 7.4, 7.4); print(c, String([7, 13, 21, 28, 34, 42][i]), x, y + 0.5, 12, 8); } for (let i = 0; i < 3; i++) box(c, '#c8c0b8', -26, 24 + i * 3.4, 52, 1.4, 0); c.restore(); for (let i = 0; i < 6; i++) { const u = (t * 0.6 + i / 6) % 1; coin(c, 76 + i * 25, 6 + 104 * u, 4.4); } },
  nap: (c, t, s, T) => { hall(c, s.own, T); box(c, '#8a5438', 80, 76, 8, 40, 2); box(c, '#8a5438', 200, 62, 8, 54, 2); box(c, '#c89058', 82, 100, 122, 9, 2); box(c, '#ffffff', 168, 86, 32, 15, 6); c.save(); c.translate(120, 97); c.rotate(1.5708); boss(c, 0, 0, 0.8, 0); c.restore(); const h = 2 * Math.sin(t * 2); c.fillStyle = '#5c9cdc'; c.beginPath(); c.moveTo(84, 104); c.lineTo(86, 90); c.quadraticCurveTo(120, 74 - h, 156, 88); c.lineTo(158, 104); c.fill(); for (let i = 0; i < 3; i++) print(c, 'Z', 186 + i * 5, 66 - i * 13 + h, 20, 11 + i * 3, undefined, '#4c6c9c'); },
  book: (c, t, s) => { wall(c, '#7a5444', '#825c4a', '#5c3c30'); box(c, '#a86c3c', 40, 100, 200, 60, 3); glow(c, 'rgba(255,230,170,.35)', 140, 50, 110); box(c, '#8a2c3c', 71, -8, 138, 124, 4); box(c, '#fffaf0', 75, -5, 130, 117, 2); line(c, '#e8b8b8', 1, 84, -5, 84, 112); for (let i = 0; i < 6; i++) { line(c, '#c8d8e8', 0.8, 76, 41 + i * 13, 204, 41 + i * 13); oval(c, '#8a2c3c', 75, 6 + i * 19, 2.4, 1.4); } (s.lines ?? []).slice(0, 5).forEach((x, i) => { if (t < 0.4 + i * 0.35) return; oval(c, '#e8505c', 79.5, 36 + i * 13, 1.8, 1.8); print(c, x, 145, 36 + i * 13, 116, 7.6, "'Segoe Print', 'Comic Sans MS', cursive", '#34508c'); }); if (!s.lines?.length) { print(c, '~ ~ ~', 142, 58, 80, 20, undefined, '#8aa0c8'); } c.save(); c.translate(196, 104 + Math.sin(t * 3)); c.rotate(-0.7); box(c, '#ffd45e', 0, -3, 30, 6, 1); poly(c, '#f4d8b0', 0, -3, 0, 3, -7, 0); c.restore(); },
};
export function drawTick(c: Ctx, s: TickShot, t: number, T: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'cards') {
    box(c, '#3a3458', -60, -60, 1120, 720, 0); for (let i = 0; i < 9; i++) gear(c, (i * 233) % 1000, (i * 157) % 560, 34 + (i % 3) * 18, 10, (i % 2 ? 1 : -1) * t * 0.3, i % 2 ? '#443e66' : '#4c4670');
    pinned(c, t, s.pics!.length, (i) => PICS[s.pics![i]](c, t, s, T), (w) => gear(c, w / 2, 4, 9, 8, t, '#ffd45e')); if (wide()) { boss(c, 100, 372, 2.4, 0.3 + 0.06 * Math.sin(t * 3)); tilda(c, 900, 372, 2.4, 0.6 + 0.1 * Math.sin(t * 4)); }
  } else zoom(c, -8, () => PICS[s.pic](c, t, s, T));
  c.restore();
}
