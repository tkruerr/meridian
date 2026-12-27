// Die Feldküche im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): Zelt am Abend, vorne die Theke mit sechs Körben,
// dahinter der nächste Hungrige mit Sprechblase und Geduldsbalken. from sind die Sekunden vor dieser Einstellung, das Bild schreibt die Zeit in clock.v.

import { CANTEEN_N, CANTEEN_STAB, canteenQueue } from '../sim/canteen';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CANTEEN_FILM = 101; // Platz in FILMS (main.ts)
/** i: wer dran ist; have: schon auf dem Tablett; last: zuletzt gegriffen und ob es passte; out: 1 satt, 2 gegangen; n: Ergebnis am Ende */
export interface CanteenShot { what: 'scene' | 'play' | 'end'; seed: number; i?: number; have?: readonly number[]; from?: number; last?: readonly [number, boolean]; out?: number; clock?: { v: number }; n?: number }
export const foodSpot = (i: number): readonly [number, number, number, number] => [219 + i * 94, 286, 92, 92];
const COATS = ['#5e7050', '#6a6a86', '#7a6248', '#4e6a78'], SKIN = ['#e4b48c', '#a8704c', '#d8a078', '#8a5a3c'], HAIR = ['#4a3028', '#2c2430', '#8a5a34'];
/** Brot, Suppe, Möhre, Käse, Spiegelei, Apfel; etwa 40 breit bei k = 1 */
export function food(c: Ctx, f: number, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const p = (col: string, ...q: number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
  if (f === 0) { box(c, '#7a4420', -19, -11, 38, 23, 10); box(c, '#d0904a', -17, -9.5, 34, 19, 8); for (const d of [-8, 1, 10]) line(c, '#f4cf92', 3, d - 3, 4, d + 2, -6); }
  else if (f === 1) { oval(c, '#f0a040', 0, -4, 17, 5); c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(-16, 15, 0, 15); c.quadraticCurveTo(16, 15, 20, -4); c.fill(); oval(c, '#fffaf0', 0, -4, 20, 6.4); oval(c, '#e08a34', 0, -3.6, 16.4, 4.6); for (const [a, b] of [[-6, -4], [3, -2.6], [8, -4.6]]) oval(c, '#7cae54', a, b, 2, 1.3); for (const d of [-6, 5]) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(d, -11); c.quadraticCurveTo(d + 4, -15, d, -19); c.stroke(); } }
  else if (f === 2) { c.rotate(0.6); p('#b85a1c', -7.5, -11, 7.5, -11, 0, 21); p('#f08a38', -6, -11, 6, -11, 0, 18); oval(c, '#f08a38', 0, -11, 7, 4); for (const d of [-5, 0, 5]) line(c, '#5c9a48', 3.4, 0, -12, d, -22); for (const q of [-4, 3]) line(c, 'rgba(120,50,10,.5)', 1.6, -3, q, 2, q + 0.6); }
  else if (f === 3) { p('#b8862c', -20, 10, 20, 10, 20, -2, -8, -13, -20, -1); p('#f6cc54', -18, 8, 18, 8, 18, 0, -18, 0); p('#ffe48c', -18, -0.5, 18, -0.5, -8, -11); for (const [a, b, r] of [[-9, 4, 3], [3, 3, 2.2], [12, 5, 2.4]]) oval(c, '#c8962e', a, b, r, r); }
  else if (f === 4) { oval(c, '#a8a098', 1, 2.5, 20, 12.5); oval(c, '#fffaf0', -3, 1, 15, 11); oval(c, '#fffaf0', 8, 2, 11, 9); oval(c, '#fffaf0', 0, -3, 11, 9); oval(c, '#e8962c', 1, 0, 7, 6.4); oval(c, '#ffc85a', 0, -1.2, 5, 4.4); }
  else { oval(c, '#7a2024', 0, 3, 14.5, 14); for (const d of [-1, 1]) oval(c, '#d8443e', d * 4.6, 2, 9, 11.4); oval(c, '#f29a84', -6, -3, 3, 4); line(c, '#5a3a24', 2.6, 0, -8, 2, -16); c.save(); c.translate(7, -14); c.rotate(-0.4); oval(c, '#6aa850', 0, 0, 6.4, 3); c.restore(); }
  c.restore();
}
const folk = (c: Ctx, i: number, x: number, y: number, k: number, up: number, mood?: 'glad' | 'oh'): void => figure(c, x, y, k, { coat: COATS[i % 4], skin: SKIN[(i * 3) % 4], hair: HAIR[i % 3], up, mood, i, helmet: i % 3 !== 1 });
function camp(c: Ctx, t: number): void {
  box(c, '#5a5080', -60, -60, 1120, 420, 0); glow(c, 'rgba(250,170,110,.7)', 760, 210, 330); const p = (f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); }; p('#3e3c62', -60, 230, 60, 160, 190, 214, 330, 150, 480, 210, 640, 156, 790, 214, 920, 150, 1060, 210, 1060, 400, -60, 400); box(c, '#4c5a48', -60, 222, 1120, 420, 0);
  for (const [x, k] of [[60, 0.9], [900, 1], [760, 0.6]]) { p('#4a5a44', x - 130 * k, 250, x, 250 - 120 * k, x + 130 * k, 250); p('#64755a', x - 130 * k, 250, x, 250 - 120 * k, x + 20 * k, 250); p('#2c3030', x + 30 * k, 250, x + 6 * k, 250 - 88 * k, x + 84 * k, 250); }
  for (const x of [186, 814]) box(c, '#5a4030', x - 7, 30, 14, 300, 3); for (let i = 0; i < 13; i++) p(i % 2 ? '#e8dcc0' : '#b8503e', 170 + i * 50.8, 20, 170 + (i + 1) * 50.8, 20, 170 + (i + 1) * 50.8, 48, 195.4 + i * 50.8, 64, 170 + i * 50.8, 48); for (let i = 0; i < 6; i++) { const x = 240 + i * 104; line(c, '#2a2030', 1.6, x, 56, x, 72); glow(c, 'rgba(255,214,130,.6)', x, 78, 34 + 2 * Math.sin(t * 3 + i)); oval(c, '#ffe2a0', x, 78, 6, 7); }
}
function counter(c: Ctx, last: readonly [number, boolean] | undefined, b: number): void {
  box(c, '#4a3222', 170, 262, 660, 420, 6); box(c, '#a87848', 166, 252, 668, 20, 5); box(c, '#c8965c', 166, 252, 668, 6, 3); for (let i = 0; i < 6; i++) { const [x, y, w, h] = foodSpot(i), on = last?.[0] === i && b < 0.25; box(c, '#3a281e', x + 3, y + 4, w - 6, h - 8, 9); box(c, on ? (last[1] ? '#5c7e4a' : '#9a4438') : '#6e4c32', x + 6, y + 7, w - 12, h - 14, 7); food(c, i, x + w / 2, y + 42 - (on ? 6 : 0), 1.42); box(c, '#8a623e', x + 3, y + h - 20, w - 6, 15, 5); }
}
export function drawCanteen(c: Ctx, s: CanteenShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; camp(c, t);
  if (s.what === 'play') {
    const all = canteenQueue(s.seed), i = s.i ?? 0, g = all[i], have = s.have ?? [], T = (s.from ?? 0) + (s.out ? 0 : b), left = Math.max(0, 1 - T / g.time), come = s.out || s.from ? 1 : ease(b, 0, 0.3), go = s.out ? ease(b, 0.45, 0.95) : 0; if (s.clock) s.clock.v = Math.min(g.time, T);
    for (let q = Math.min(CANTEEN_N - 1, i + 4); q > i; q--) folk(c, q, 372 - (q - i) * 46 - 60 * (1 - come), 330 - (q - i) * 4, 1.2, 0, undefined);
    const x = 432 - 60 * (1 - come) + (s.out === 2 ? -1 : 1) * 260 * go, sad = s.out === 2 || (!s.out && left < 0.3); c.globalAlpha = 1 - go; folk(c, i, x, 348 + (s.out === 1 ? -7 * Math.abs(Math.sin(b * 9)) : 0), 1.85, s.out === 1 ? 0.95 : sad ? 0.35 : 0.1, s.out === 1 ? 'glad' : sad ? 'oh' : undefined); c.globalAlpha = 1;
    if (!go) { // Sprechblase: was schon liegt, bekommt einen Haken
      const w = Math.max(150, 30 + g.want.length * 50), bx = 520, by = 98; c.globalAlpha = come; c.fillStyle = '#2a2434'; c.beginPath(); c.moveTo(bx + 4, by + 38); c.lineTo(bx - 34, by + 78); c.lineTo(bx + 34, by + 60); c.fill(); box(c, '#2a2434', bx - 3, by - 3, w + 6, 82, 17); box(c, '#fbf2de', bx, by, w, 76, 14); c.fillStyle = '#fbf2de'; c.beginPath(); c.moveTo(bx + 2, by + 42); c.lineTo(bx - 28, by + 74); c.lineTo(bx + 30, by + 56); c.fill();
      if (s.out) { c.fillStyle = s.out === 1 ? '#3f7a4a' : '#a83a30'; c.font = '700 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (s.out === 1) { line(c, '#3f7a4a', 9, bx + w / 2 - 20, by + 38, bx + w / 2 - 5, by + 53, bx + w / 2 + 24, by + 20); } else for (const d of [-1, 1]) line(c, '#a83a30', 9, bx + w / 2 - 18 * d, by + 18, bx + w / 2 + 18 * d, by + 56); }
      else { const rest = [...have]; g.want.forEach((f, q) => { const at = rest.indexOf(f), done = at >= 0, fx = bx + w / 2 + (q - (g.want.length - 1) / 2) * 50; if (done) rest.splice(at, 1); c.globalAlpha = come * (done ? 0.3 : 1); food(c, f, fx, by + 34, 1.02); c.globalAlpha = come; if (done) line(c, '#3f7a4a', 6, fx - 11, by + 34, fx - 3, by + 43, fx + 13, by + 23); }); const col = left > 0.5 ? '#5c9a5a' : left > 0.25 ? '#e0a03a' : '#d0483a'; box(c, 'rgba(60,44,50,.25)', bx + 14, by + 61, w - 28, 8, 4); box(c, col, bx + 14, by + 61, Math.max(8, (w - 28) * left), 8, 4); } c.globalAlpha = 1;
    }
    counter(c, s.last, s.out ? 1 : b); const tx = 640 + (s.out === 1 ? (x - 640) * ease(b, 0.1, 0.4) : 0), ty = 250 - (s.out === 1 ? 26 * ease(b, 0.1, 0.4) : 0); c.save(); c.globalAlpha = 1 - go; c.translate(tx, ty); if (s.out === 2 && s.last && !s.last[1]) c.rotate(-0.5 * ease(b, 0, 0.3)); box(c, '#4c5462', -96, -6, 192, 11, 5); box(c, '#a8b4c2', -92, -6, 184, 6, 3); have.forEach((f, q) => { const fresh = !s.out && s.last?.[1] && q === have.length - 1 ? 1 - ease(b, 0, 0.18) : 0; food(c, f, (q - (have.length - 1) / 2) * 36, -20 - 40 * fresh, 0.92); }); c.restore();
    if (s.last && !s.last[1] && b < 0.6) { const [fx, fy] = foodSpot(s.last[0]); c.globalAlpha = 1 - ease(b, 0.35, 0.6); for (const d of [-1, 1]) line(c, '#ff8a6a', 8, fx + 47 - 17 * d, fy + 22, fx + 47 + 17 * d, fy + 56); c.globalAlpha = 1; }
  } else {
    const end = s.what === 'end', n = s.n ?? 1; for (let q = 0; q < 6; q++) { const x = 250 + q * 100, happy = end && n > 1; if (end || q !== 2) folk(c, q, x, 336 - (happy ? 6 * Math.abs(Math.sin(t * 4 + q)) : 0), 1.4, happy ? 0.9 : 0.2 + 0.2 * Math.sin(t * 3 + q), happy ? 'glad' : 'oh'); } counter(c, undefined, 1);
    if (!end) figure(c, 450, 350, 1.7, { coat: '#f0ead8', skin: '#d8a078', hair: '#6a4028', up: 0.95, mood: 'oh', i: 0, hat: '#fffaf0' }); else if (n > 1) for (let q = 0; q < 8 * n; q++) { const u = (t * 0.4 + q / 13) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#c9a0ff'][q % 4], 210 + ((q * 137) % 580), 40 + 220 * u, 7, 10, 1); }
  }
  c.restore();
}
export function canteenCard(c: WinCtx): string {
  const { s, esc } = c, x = s.canteen!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('canteen', 'play:canteen')}<b>${esc(say('ktc_t'))}</b><p>${esc(say('ktc_in'))}</p><div class="aims"><button data-a="film" data-v="${CANTEEN_FILM}">${c.icon('Play')}<span>${esc(say('ktc_go'))}<small>${esc(say('ktc_go_s', { a: CANTEEN_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'canteen', served: null, spilt: 0 }))}">${esc(say('ktc_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
