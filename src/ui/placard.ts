// Dein Wahlplakat: Hintergrund, Pose und Spruch wählt man selbst, das Plakat wächst dabei auf der Staffelei. Links geht jemand vorbei und denkt an das,
// was heute zählt. 1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; unten ab y 385 der Text.

import type { PlacardTheme } from '../sim/types';
import { figure } from './folk';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export interface PlacardLook { bg?: PlacardTheme; /** 0 winkt, 1 Daumen hoch, 2 mit Katze */ pose?: number; say?: string }
export interface PlacardShot extends PlacardLook { what: 'bg' | 'pose' | 'say' | 'end'; wish: PlacardTheme; offers: readonly PlacardTheme[]; /** Treffer am Ende, 0 bis 2 */ hits?: number }
export interface PlacardTools { /** Kopf und Schultern, x ist die Mitte */ bust(x: number, y: number, k: number, mood: number): void; skin: string; coat: string }
const W = 230, H = 286, PX = 330, PY = 88;
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const loaf = (c: Ctx, x: number, y: number, k: number): void => { oval(c, '#b8702e', x, y, 26 * k, 14 * k); oval(c, '#dc9a4a', x, y - 3 * k, 24 * k, 11 * k); for (const d of [-12, 0, 12]) line(c, '#fbe0a8', 3 * k, x + (d - 3) * k, y - 8 * k, x + (d + 4) * k, y + 1 * k); };
const tree = (c: Ctx, x: number, y: number, k: number): void => { box(c, '#8a5a34', x - 4 * k, y - 26 * k, 8 * k, 28 * k, 2); oval(c, '#4e8a48', x, y - 42 * k, 24 * k, 22 * k); oval(c, '#6aa85a', x - 6 * k, y - 48 * k, 14 * k, 12 * k); };
const cog = (c: Ctx, x: number, y: number, r: number, a: number, f: string): void => { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); box(c, f, -r * 0.2, -r * 1.24, r * 0.4, r * 0.5, 2); } oval(c, f, 0, 0, r); c.restore(); oval(c, '#fff4dc', x, y, r * 0.42); };
const book = (c: Ctx, x: number, y: number, k: number): void => { poly(c, '#b8483e', x - 28 * k, y - 16 * k, x, y - 9 * k, x + 28 * k, y - 16 * k, x + 28 * k, y + 15 * k, x, y + 22 * k, x - 28 * k, y + 15 * k); poly(c, '#fffaf0', x - 24 * k, y - 18 * k, x, y - 11 * k, x, y + 17 * k, x - 24 * k, y + 10 * k); poly(c, '#f0e6d4', x + 24 * k, y - 18 * k, x, y - 11 * k, x, y + 17 * k, x + 24 * k, y + 10 * k); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) line(c, '#a89a88', 2 * k, x + 5 * d * k, y + (i * 7 - 4) * k, x + 19 * d * k, y + (i * 7 - 8) * k); };
const boat = (c: Ctx, x: number, y: number, k: number): void => { line(c, '#7a5434', 3 * k, x, y, x, y - 44 * k); poly(c, '#fffaf0', x + 3 * k, y - 42 * k, x + 3 * k, y - 6 * k, x + 26 * k, y - 6 * k); poly(c, '#e8604a', x - 3 * k, y - 36 * k, x - 3 * k, y - 6 * k, x - 20 * k, y - 6 * k); poly(c, '#8a5a34', x - 28 * k, y, x + 28 * k, y, x + 18 * k, y + 15 * k, x - 18 * k, y + 15 * k); };
const dog = (c: Ctx, x: number, y: number, k: number): void => { oval(c, '#c8925a', x, y, 21 * k, 19 * k); for (const d of [-1, 1]) oval(c, '#8a5a34', x + 20 * d * k, y - 3 * k, 7 * k, 15 * k, -0.25 * d); oval(c, '#f4e0c0', x, y + 7 * k, 11 * k, 9 * k); oval(c, '#2a2430', x, y + 3 * k, 4.4 * k, 3.2 * k); for (const d of [-7, 7]) oval(c, '#2a2430', x + d * k, y - 5 * k, 2.6 * k); oval(c, '#ec7a80', x, y + 15 * k, 4 * k, 5 * k); };
/** Das Zeichen für ein Thema, auch in der Denkblase */
function sign(c: Ctx, id: PlacardTheme, x: number, y: number, k: number, t: number): void { if (id === 'bread') loaf(c, x, y, k); else if (id === 'tree') tree(c, x, y + 28 * k, k * 0.95); else if (id === 'gear') cog(c, x, y, 19 * k, t * 0.6, '#6a7a90'); else if (id === 'book') book(c, x, y, k); else if (id === 'boat') boat(c, x, y + 14 * k, k); else dog(c, x, y, k); }
const BACK: Record<PlacardTheme, (c: Ctx, t: number) => void> = {
  bread: (c) => { box(c, '#f8d8a0', 0, 0, W, H, 0); for (const y of [62, 124, 186]) { for (let i = 0; i < 4; i++) loaf(c, 30 + i * 57, y - 11, 0.95); box(c, '#9a6238', 0, y, W, 9, 0); } },
  tree: (c) => { box(c, '#a8dcf0', 0, 0, W, H, 0); oval(c, '#ffe07a', 192, 40, 22); oval(c, '#8cc86a', 110, 250, 190, 90); for (const [x, y, k] of [[30, 180, 1.7], [204, 186, 1.9], [92, 160, 1], [150, 164, 1.1]]) tree(c, x, y, k); },
  gear: (c, t) => { box(c, '#f0e0c0', 0, 0, W, H, 0); cog(c, 42, 62, 34, t * 0.4, '#d88a3a'); cog(c, 104, 40, 20, -t * 0.7, '#5a8ab0'); cog(c, 190, 74, 42, t * 0.3, '#c8584a'); cog(c, 30, 168, 26, -t * 0.5, '#6a9a6a'); cog(c, 208, 178, 24, t * 0.5, '#d88a3a'); },
  book: (c) => { box(c, '#7a5238', 0, 0, W, H, 0); for (let r = 0; r < 4; r++) { for (let i = 0; i < 13; i++) { const h = 40 + ((i * 7 + r * 5) % 4) * 4; box(c, ['#c8584a', '#e8b84a', '#5a8ab0', '#6a9a6a', '#a87ab0'][(i * 3 + r) % 5], 5 + i * 17, 62 + r * 64 - h, 14, h, 1); } box(c, '#5a3a28', 0, 62 + r * 64, W, 8, 0); } },
  boat: (c, t) => { box(c, '#bce4f4', 0, 0, W, H, 0); oval(c, '#ffffff', 60, 34, 34, 11); oval(c, '#ffffff', 92, 28, 24, 10); boat(c, 44, 132, 1.3); boat(c, 192, 124, 1.05); box(c, '#4a9ac8', 0, 138, W, 160, 0); for (let i = 0; i < 5; i++) line(c, 'rgba(255,255,255,.6)', 3, 12 + i * 48 + 4 * Math.sin(t + i), 154 + (i % 2) * 16, 34 + i * 48 + 4 * Math.sin(t + i), 154 + (i % 2) * 16); },
  dog: (c) => { box(c, '#c4e8d8', 0, 0, W, H, 0); oval(c, '#9ccc78', 115, 250, 200, 120); dog(c, 38, 120, 1.35); dog(c, 196, 104, 1.1); dog(c, 206, 184, 0.9); for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#fff' : '#ffd84a', 20 + i * 40, 214 + (i % 3) * 9, 4); },
};
function wrap(c: Ctx, s: string, w: number): string[] { const out: string[] = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (l && c.measureText(n).width > w) { out.push(l); l = x; } else l = n; } return [...out, l]; }
/** Das Plakat mit der linken oberen Ecke bei x, y und der Größe k */
function placard(c: Ctx, s: PlacardLook, x: number, y: number, k: number, t: number, o: PlacardTools): void {
  c.save(); c.translate(x, y); c.scale(k, k); box(c, 'rgba(20,16,30,.3)', 7, 9, W, H, 4); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); if (s.bg) BACK[s.bg](c, t); else { box(c, '#f4efe4', 0, 0, W, H, 0); for (let i = 0; i < 5; i++) line(c, 'rgba(120,110,100,.18)', 2, 20, 40 + i * 44, 210, 40 + i * 44); }
  if (s.bg) glow(c, 'rgba(255,255,240,.55)', 115, 130, 120);
  const up = s.pose === 0; if (up) { const a = 0.16 * Math.sin(t * 5); line(c, o.coat, 27, 176, 214, 200, 150); c.save(); c.translate(202, 146); c.rotate(a); oval(c, o.skin, 0, -16, 14, 15); for (let i = 0; i < 4; i++) line(c, o.skin, 6.6, -9 + i * 6, -24, -13 + i * 8.6, -45); line(c, o.skin, 7, 11, -12, 22, -24); c.restore(); }
  o.bust(115, 70, 1.92, 1);
  if (s.pose === 1) { line(c, o.coat, 27, 60, 236, 46, 196); box(c, o.skin, 28, 158, 36, 32, 11); line(c, o.skin, 15, 41, 166, 37, 146); for (let i = 0; i < 3; i++) line(c, 'rgba(90,50,30,.35)', 2, 47, 167 + i * 7, 62, 167 + i * 7); }
  if (s.pose === 2) { const y0 = 206; oval(c, '#f0a050', 115, y0 + 22, 46, 28); oval(c, '#f0a050', 84, y0 - 4, 25, 22); poly(c, '#f0a050', 62, y0 - 14, 64, y0 - 42, 82, y0 - 22); poly(c, '#f0a050', 88, y0 - 22, 104, y0 - 42, 106, y0 - 12); for (const d of [-8, 8]) oval(c, '#2a2430', 84 + d, y0 - 6, 2.7, 3.8); oval(c, '#e8707a', 84, y0 + 1, 2.8, 2); for (const d of [-1, 1]) for (const q of [0, 5]) line(c, '#fff', 1.4, 84 + 9 * d, y0 + 2 + q * 0.6, 84 + 30 * d, y0 - 1 + q * 1.6); for (let i = 0; i < 3; i++) line(c, '#c8742c', 5, 112 + i * 14, y0 - 3, 110 + i * 14, y0 + 11); line(c, '#f0a050', 11, 156, y0 + 22, 178, y0 + 2 + 5 * Math.sin(t * 3)); line(c, o.coat, 25, 44, 262, 92, 244); line(c, o.coat, 25, 188, 262, 146, 246); oval(c, o.skin, 98, y0 + 38, 15, 11); oval(c, o.skin, 138, y0 + 38, 15, 11); }
  box(c, '#b8302e', 0, 230, W, 58, 0); if (s.say) { c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 20px "Trebuchet MS", Arial, sans-serif'; const l = wrap(c, s.say, W - 18); l.forEach((q, i) => c.fillText(q, W / 2, 256 + (i - (l.length - 1) / 2) * 22)); } else for (const d of [40, 90, 140]) box(c, 'rgba(255,250,240,.35)', d, 253, 42, 7, 3);
  c.restore(); c.strokeStyle = '#fffaf0'; c.lineWidth = 7; c.strokeRect(0, 0, W, H); c.restore();
}
const MK = 0.31, my = (i: number): number => 90 + i * 97;
export const placardSpot = (i: number): readonly [number, number, number, number] => [592, my(i) - 3, 196, 95];
function town(c: Ctx, t: number): void {
  box(c, '#f4cfa0', -60, -60, 1120, 460, 0); glow(c, 'rgba(255,240,190,.8)', 720, 60, 300); for (let i = 0; i < 9; i++) { const h = 130 + ((i * 47) % 70), x = -40 + i * 122; box(c, ['#e8a880', '#d8b890', '#c89a88', '#e0c4a0'][i % 4], x, 346 - h, 118, h + 10, 0); poly(c, '#a85a48', x - 6, 346 - h, x + 59, 300 - h, x + 124, 346 - h); for (let k = 0; k < 6; k++) box(c, '#fff2d0', x + 16 + (k % 3) * 32, 366 - h + Math.floor(k / 3) * 46, 20, 27, 2); } box(c, '#b8a898', -60, 346, 1120, 440, 0); for (let i = 0; i < 12; i++) line(c, 'rgba(90,70,60,.2)', 2, -40 + i * 96, 350, -120 + i * 118, 640); for (let i = 0; i < 16; i++) poly(c, ['#e8505c', '#ffd45e', '#5cacdc'][i % 3], -30 + i * 70, 20 + 9 * Math.sin(i * 0.8), 6 + i * 70, 20 + 9 * Math.sin(i * 0.8 + 0.4), -12 + i * 70, 50 + 9 * Math.sin(i * 0.8 + t));
}
export function drawPlacard(c: Ctx, s: PlacardShot, t: number, b: number, o: PlacardTools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; town(c, t);
  if (s.what === 'end') {
    const n = s.hits ?? 0, up = (i: number): number => (n > 1 ? 0.8 + 0.2 * Math.sin(t * 7 + i) : n ? 0.4 : 0.15); for (const x of [408, 592]) line(c, '#7a5434', 10, x, 380, x, 410); const e = ease(b, 0, 0.5); c.save(); c.translate(500, PY + H / 2); c.rotate(0.02 * Math.sin(t * 1.6) * (n ? 1 : 2) - 0.3 * (1 - e)); c.scale(e, e); placard(c, s, -W / 2, -H / 2, 1, t, o); c.restore();
    [[250, 0], [334, 1], [668, 2], [752, 3]].forEach(([x, i]) => figure(c, x, 424, 1.35, { coat: ['#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e'][i], skin: ['#e4b48c', '#a8704c', '#d8a078'][i % 3], hair: ['#4a3028', '#c8a060', '#2c2430', '#8a5a34'][i], i, mood: n ? 'glad' : 'oh', up: up(i) })); if (n > 1) for (let i = 0; i < 20; i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 210 + ((i * 131) % 580) + 12 * Math.sin(t * 3 + i), 420 * u - 20, 7, 10, 1); }
    c.restore(); return;
  }
  line(c, '#8a5e3a', 9, PX + 40, PY + 20, PX + 6, 410); line(c, '#8a5e3a', 9, PX + W - 40, PY + 20, PX + W - 6, 410); box(c, '#8a5e3a', PX - 10, PY + H + 2, W + 20, 9, 2); placard(c, s, PX, PY, 1, t, o);
  if (b < 0.4 && s.bg) glow(c, `rgba(255,255,230,${0.7 - 1.7 * b})`, PX + W / 2, PY + H / 2, 210);
  if (s.what !== 'say') for (let i = 0; i < 3; i++) { const l = s.what === 'bg' ? { bg: s.offers[i] } : { ...s, pose: i }, y = my(i); box(c, 'rgba(255,250,240,.86)', 592, y - 3, 196, 93, 10); placard(c, l, 602, y, MK, t, o); if (s.what === 'bg') sign(c, s.offers[i], 733, y + 44, 1.15, t); else { oval(c, '#fff', 733, y + 44, 38, 36); c.save(); c.beginPath(); c.arc(733, y + 44, 36, 0, 7); c.clip(); const z = 0.62, [u, v] = [[196, 118], [44, 160], [100, 206]][i]; placard(c, { ...s, pose: i }, 733 - u * z, y + 44 - v * z, z, t, o); c.restore(); } }
  // Wer vorbeigeht, denkt an das, was heute zählt
  figure(c, 256, 420, 1.42, { coat: '#4e7a86', skin: '#a8704c', hair: '#2c2430', i: 0, mood: 'glad', up: 0.12 + 0.05 * Math.sin(t * 2) }); oval(c, '#fffdf6', 256, 268, 5); oval(c, '#fffdf6', 262, 252, 8); oval(c, '#fffdf6', 264, 196, 50, 45); sign(c, s.wish, 264, 197, 1.18, t); c.restore();
}
