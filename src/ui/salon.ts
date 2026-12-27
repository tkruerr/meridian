// Vermitteln im Bild (1000 breit, gezeichnet in 280er Einheiten mit Boden bei 104; das Handy zeigt beim Fragen etwa 75 bis 205): der runde Tisch mit
// beiden Streithähnen und ihrem Stimmungsbarometer, die umkämpfte Insel, Druck, Gold und Blauhelme, Unterschrift oder umgekippter Tisch.

import { boss } from './cheek';
import { coin, pinned, zoom } from './climb';
import type { Land } from './filmset';
import { arc, folk, hop, lawn, out, poly, smoke, wall } from './intern';
import { party, print } from './newsroom';
import { chest } from './overlord';
import { wide } from './scent';
import { box, ease, glow, line, oval } from './slips';
import type { MediateMove, MediateTerms } from '../sim/types';

type Ctx = CanvasRenderingContext2D;
export const SALON_FILM = 124; // Platz in FILMS (main.ts)
export type SalonPic = 'table' | 'sign' | 'leave' | 'map' | MediateMove | MediateTerms;
/** two: beide Länder; on: wen es trifft (0 oder 1); will: Bereitschaft vorher und nachher; holds: wer mehr fremdes Land hält */
export interface SalonShot { what: 'one' | 'cards'; pic: SalonPic; pics?: readonly { pic: SalonPic; on: 0 | 1 }[]; own: Land; two: [Land, Land]; on: 0 | 1; will: [number, number][]; need: number; holds: 0 | 1 }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void }

/** Staatschef mit Schirmmütze: 0 mit rotem, 1 mit grünem Rock */
const chief = (c: Ctx, x: number, y: number, k: number, i: 0 | 1, up: number, o: { oh?: boolean; tilt?: number } = {}): void => { folk(c, x, y, k, i ? 2 : 0, { coat: i ? '#3c7a5c' : '#b0485c', hat: i ? '#2c5c44' : '#8a3444', up, ...o }); c.save(); c.translate(x, y); c.rotate(o.tilt ?? 0); c.scale(k, k); for (const d of [-1, 1]) box(c, '#ffd45e', d * 9 - 4, -67, 8, 3, 1); for (const q of [0, 1, 2]) oval(c, ['#ffd45e', '#e8ecf4', '#ff9a7a'][q], -5 + q * 4, -52, 1.8, 1.8); c.restore(); };
const dove = (c: Ctx, x: number, y: number, k: number, t: number): void => { c.save(); c.translate(x, y); c.scale(k, k); const f = 8 * Math.sin(t * 9); poly(c, '#ffffff', -3, 0, -12, -f - 3, 6, -2); poly(c, '#e8f0f8', 0, 0, -8, -f * 0.6 - 7, 8, -2); oval(c, '#ffffff', 0, 0, 9, 4.6, -0.15); oval(c, '#ffffff', 9, -4, 4, 3.6); oval(c, '#1a1620', 10, -5, 0.9, 0.9); poly(c, '#ffb03c', 12, -5, 17, -3.4, 12, -2.6); poly(c, '#ffffff', -7, 0, -17, 3, -15, -4); line(c, '#5c9c4c', 1.2, 14, -2, 19, 4); for (const d of [0, 3]) oval(c, '#6cb45c', 16 + d, 1 + d, 2.4, 1.3, 0.8); c.restore(); };
/** Barometer neben einem Stuhl: ab dem grünen Strich sagt die Seite ja */
function gauge(c: Ctx, x: number, v: number, need: number, t: number): void { const h = 62, y = 40, ok = v >= need; box(c, '#fff0d8', x - 6.5, y - 4, 13, h + 8, 6); box(c, '#5c4450', x - 4, y, 8, h, 4); const q = (h * Math.max(3, Math.min(100, v))) / 100; box(c, ok ? '#5cc070' : '#ff9a4a', x - 4, y + h - q, 8, q, 4); const m = y + h * (1 - need / 100); line(c, '#ffffff', 2, x - 8, m, x + 8, m); if (ok) glow(c, 'rgba(120,240,140,.5)', x, m, 14 + 2 * Math.sin(t * 5)); print(c, `${Math.round(v)} %`, x, y - 12, 24, 8.6, undefined, ok ? '#2c8c44' : '#b04c1c'); }
const salon = (c: Ctx, s: SalonShot, T: Tools, on = -1): void => { wall(c, '#d8c4d8', '#e0cee0', '#8a5c58'); box(c, '#ffd45e', 126, 2, 28, 3, 1); for (const x of [104, 154]) { box(c, '#ffffff', x, 2, 22, 52, 2); box(c, '#bfe4f8', x + 3, 5, 16, 46, 1); } if (on < 0) T.flag(s.two[0], 76, 5, 23, 15); if (on < 2) T.flag(s.two[on < 0 ? 1 : on], 181, 5, 23, 15); };
const will = (s: SalonShot, i: 0 | 1, t: number): number => { const [a, b] = s.will[i]; return a + (b - a) * ease(t, 0.5, 1.7); };
/** Zwei Länder als Insel; at: wie weit der Zaun ins andere Land ragt (0 bis 1) */
function map(c: Ctx, t: number, s: SalonShot, T: Tools, at: number): void {
  box(c, '#6cb4dc', -20, -20, 320, 260, 0); for (let i = 0; i < 14; i++) line(c, 'rgba(255,255,255,.45)', 1.6, (i * 67) % 290 - 8 + 3 * Math.sin(t + i), (i * 41) % 130, (i * 67) % 290 + 4 + 3 * Math.sin(t + i), (i * 41) % 130);
  const L = s.holds === 0, x0 = 140 + (L ? 34 : -34) * at, f = ['#e8a0a8', '#a8d8b0']; oval(c, '#f0dcb0', 140, 66, 82, 48); c.save(); c.beginPath(); c.ellipse(140, 66, 77, 43, 0, 0, 7); c.clip(); box(c, f[1], 60, 10, 170, 120, 0); box(c, f[0], 50, 10, x0 - 50, 120, 0); if (at > 0) { c.globalAlpha = 0.3; for (let i = 0; i < 12; i++) line(c, '#5c2c34', 2, Math.min(140, x0), 14 + i * 9, Math.max(140, x0), 8 + i * 9); c.globalAlpha = 1; } c.restore();
  for (let i = 0; i < 9; i++) { const y = 26 + i * 10, x = x0 + 2.4 * Math.sin(i * 1.4); if (((x - 140) / 77) ** 2 + ((y - 66) / 43) ** 2 < 1) { box(c, '#ffffff', x - 1.6, y - 6, 3.2, 10, 1); line(c, '#ffffff', 1.4, x, y - 2, x, y + 8); } }
  for (const [x, i] of [[92, 0], [188, 1]] as const) { box(c, '#fff4e0', x - 8, 62, 16, 12, 1); poly(c, '#c8584c', x - 11, 63, x, 53, x + 11, 63); line(c, '#8a5438', 1.6, x, 53, x, 32); T.flag(s.two[i], x, 32, 18, 12); }
  for (const [x, i] of [[x0 - 14, 0], [x0 + 14, 1]] as const) folk(c, x, 96 + hop(t + i, 5, 2), 0.32, i ? 2 : 0, { coat: i ? '#3c7a5c' : '#b0485c', hat: i ? '#2c5c44' : '#8a3444', up: 0.5 });
}
type Draw = (c: Ctx, t: number, s: SalonShot, T: Tools, on: 0 | 1) => void;
const PICS: Record<SalonPic, Draw> = {
  table: (c, t, s, T) => {
    salon(c, s, T, 2); const a = will(s, 0, t), b = will(s, 1, t), A = a >= s.need, B = b >= s.need; boss(c, 140, 104, 0.72, 0.4 + 0.06 * Math.sin(t * 2.4)); chief(c, 109, 114, 0.7, 0, A ? 0.5 : 0.1, { oh: !A, tilt: A ? 0 : 0.03 * Math.sin(t * 9) }); chief(c, 171, 114, 0.7, 1, B ? 0.5 : 0.1, { oh: !B, tilt: B ? 0 : 0.03 * Math.sin(t * 9 + 1) });
    oval(c, '#7a4c34', 140, 104, 50, 15); oval(c, '#b87c4c', 140, 100, 50, 15); box(c, '#7a4c34', 133, 112, 14, 16, 1); box(c, '#fffaf0', 130, 93, 20, 12, 1); for (let i = 0; i < 3; i++) line(c, '#b0a8b8', 1, 133, 96 + i * 3, 147, 96 + i * 3); for (const x of [112, 168]) { oval(c, '#ffffff', x, 101, 6, 2.4); box(c, '#ffffff', x - 3, 95, 6, 5, 1); smoke(c, x, 93, t + x, 'rgba(255,255,255,.4)'); }
    for (const [x, i] of [[94, 0], [167, 1]] as const) { line(c, '#ffd45e', 1.6, i ? x + 19 : x, 104, i ? x + 19 : x, 84); T.flag(s.two[i], x, 84, 19, 12); }
    for (const [x, ok] of [[109, A], [171, B]] as const) if (!ok) for (const d of [-1, 1]) smoke(c, x + d * 9, 54, t + d, 'rgba(120,80,110,.45)'); if (A && B) dove(c, 140 + 26 * Math.sin(t), 36 + 4 * Math.sin(t * 2.4), 1, t); gauge(c, 83, a, s.need, t); gauge(c, 197, b, s.need, t);
  },
  map: (c, t, s, T) => map(c, t, s, T, 1),
  status: (c, t, s, T) => map(c, t, s, T, 0), split: (c, t, s, T) => map(c, t, s, T, 0.5), hold: (c, t, s, T) => map(c, t, s, T, 1),
  press: (c, t, s, T, on) => { salon(c, s, T, on); c.globalAlpha = 0.22; c.save(); c.translate(116, 118); c.scale(1.7, 1.6); boss(c, 0, 0, 0.9, 0.7); c.restore(); c.globalAlpha = 1; boss(c, 104, 116, 0.82, 0.55, { tilt: 0.1 }); chief(c, 184, 116, 0.62 + 0.01 * Math.sin(t * 20), on, 0.2, { oh: true, tilt: 0.1 }); for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; oval(c, '#8ad0ff', 170 + i * 9, 62 + 30 * u, 1.8, 2.6); } box(c, '#a86c3c', 116, 96, 50, 6, 1); for (const x of [121, 160]) line(c, '#8a5438', 3, x, 102, x, 116); box(c, '#5c7a4c', 126, 84, 24, 9, 3); box(c, '#6c8c58', 132, 77, 12, 8, 3); line(c, '#5c7a4c', 3, 144, 80, 162 + 2 * Math.sin(t * 6), 79); for (let i = 0; i < 4; i++) oval(c, '#2a2c34', 129 + i * 6, 94, 3, 3); },
  pay: (c, t, s, T, on) => { salon(c, s, T, on); boss(c, 98, 116, 0.78, 0.6); chief(c, 184, 116, 0.78, on, 0.95); chest(c, 142, 118); glow(c, 'rgba(255,220,110,.5)', 142, 98, 36); for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; coin(c, 126 + i * 6.5, 100 - 46 * Math.sin(u * 3.14), 4); } },
  troops: (c, t, s, T) => { out(c, t); lawn(c); chief(c, 84, 114, 0.6, 0, 0.2, { oh: true }); chief(c, 196, 114, 0.6, 1, 0.2, { oh: true }); for (let i = 0; i < 4; i++) { const x = 109 + i * 21; folk(c, x, 117, 0.62, i, { coat: '#c8c0a0', hat: '#5cb0f0', up: i % 2 ? 0.75 + 0.1 * Math.sin(t * 5) : 0.35 }); if (i % 2) { const y = 66 - 4 * Math.sin(t * 5); line(c, '#5c9c4c', 1.6, x + 12, y + 12, x + 13, y); for (let q = 0; q < 5; q++) oval(c, '#ff9ab0', x + 13 + 3.4 * Math.cos(q * 1.26), y - 2 + 3.4 * Math.sin(q * 1.26), 2.4, 2.4); oval(c, '#ffd45e', x + 13, y - 2, 2, 2); } } line(c, '#8a5438', 2.4, 140, 116, 140, 24); T.flag(s.own, 140, 24, 30, 20); },
  sign: (c, t, s, T) => { salon(c, s, T); chief(c, 112, 112, 0.78, 0, 0.62); chief(c, 168, 112, 0.78, 1, 0.62); line(c, '#b0485c', 5, 122, 72, 140, 76); line(c, '#3c7a5c', 5, 158, 72, 140, 76); oval(c, '#f0c8a0', 140, 76 + Math.sin(t * 9), 5, 4); box(c, '#a86c3c', 92, 94, 96, 7, 2); box(c, '#8a5438', 98, 101, 84, 17, 1); box(c, '#fffaf0', 126, 88, 28, 8, 1); oval(c, '#e8505c', 149, 92, 2.6, 2.6); dove(c, 116 + 20 * Math.sin(t * 0.8), 30, 1, t); dove(c, 172 + 16 * Math.sin(t * 0.9 + 2), 22, 0.8, t + 1); party(c, t); },
  leave: (c, t, s, T) => { salon(c, s, T); chief(c, 86, 116, 0.68, 0, 0.7, { oh: true, tilt: -0.12 }); chief(c, 194, 116, 0.68, 1, 0.7, { oh: true, tilt: 0.12 }); c.save(); c.translate(140, 104); c.rotate(2.5 + 0.03 * Math.sin(t * 7)); oval(c, '#b87c4c', 0, 0, 34, 10); box(c, '#7a4c34', -5, 4, 10, 24, 1); c.restore(); boss(c, 126, 116, 0.62, 0.1, { oh: true }); for (let i = 0; i < 9; i++) { const u = (t * 0.4 + i / 9) % 1; c.save(); c.translate(82 + ((i * 37) % 118) + 8 * Math.sin(t * 3 + i), 10 + 100 * u); c.rotate(t * 2 + i); box(c, '#fffaf0', -5, -6.5, 10, 13, 1); line(c, '#b0a8b8', 1, -3, -2, 3, -2); c.restore(); } for (const x of [86, 194]) { for (let i = 0; i < 3; i++) line(c, '#5c3448', 2, x - 12 + i * 12, 36, x - 15 + i * 15, 26); } arc(c, 'rgba(90,60,90,.4)', 2, 150, 88, 12, 0, 5); },
};
export function drawSalon(c: Ctx, s: SalonShot, t: number, T: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'cards') {
    box(c, '#6c5478', -60, -60, 1120, 720, 0); for (let i = 0; i < 12; i++) box(c, '#745c80', -60 + i * 100, -60, 50, 720, 0);
    pinned(c, t, s.pics!.length, (i) => PICS[s.pics![i].pic](c, t, s, T, s.pics![i].on), (w) => dove(c, w / 2, 4, 1.5, t)); if (wide() && s.pics!.length < 5) { chief(c, 90, 372, 2.3, 0, 0.2 + 0.05 * Math.sin(t * 3)); chief(c, 910, 372, 2.3, 1, 0.2 + 0.05 * Math.sin(t * 3 + 1)); }
  } else zoom(c, -8, () => PICS[s.pic](c, t, s, T, s.on));
  c.restore();
}
