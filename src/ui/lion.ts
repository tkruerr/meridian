// Löwe Leo im Stadtpark: Rasenwaben mit Bäumen und Gittern, ringsum die Stadt (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { figure } from './folk';
import { LION_CELLS, LION_STAB, LION_W } from '../sim/lion';
import type { LionHunt } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LION_FILM = 29; // Platz in FILMS (main.ts)
/** from: woher Leo gerade kommt; bar: neues Gitter; tip: Feld, das leuchtet; end: n Sterne, 0: entwischt */
export interface LionShot { x: Pick<LionHunt, 'at' | 'trees' | 'bars' | 'who'>; what: 'look' | 'walk' | 'end'; from?: number; bar?: number; tip?: number; n?: number }
const CW = 62, CH = 48, X0 = 206, Y0 = 52, INK = '#0b1220', RED = '#e8583f', GOLD = '#ffd36b', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070'], CO = ['#4a769c', '#b87038', '#735484', '#a84c3e'];
/** Fläche eines Feldes im Bild, zum Antippen. */
export const lionSpot = (i: number): [number, number, number, number] => { const y = Math.floor(i / LION_W); return [X0 + (i % LION_W) * CW + (y % 2 ? CW / 2 : 0), Y0 + y * CH, CW, CH]; };
const mid = (i: number): [number, number] => { const [x, y, w, h] = lionSpot(i); return [x + w / 2, y + h / 2]; };

/** Leo von der Seite, Füße bei y; run: läuft, ice: schleckt Eis, nap: zufrieden */
function leo(c: Ctx, x: number, y: number, k: number, t: number, dir: number, how: 'sit' | 'run' | 'ice' | 'nap'): void {
  const run = how === 'run'; c.save(); c.translate(x, y - (run ? 5 * Math.abs(Math.sin(t * 11)) : 0)); c.scale(k * dir, k); c.lineCap = 'round';
  c.strokeStyle = '#d9983e'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-46, -20, -46, -40 + 6 * Math.sin(t * 3)); c.stroke(); oval(c, '#7a4320', -46, -43 + 6 * Math.sin(t * 3), 6, 7);
  if (how === 'nap') { oval(c, '#e0a24a', -4, -13, 32, 14); line(c, '#e0a24a', 9, 8, -3, 30, -3); } else { for (const [a, p] of [[-20, 0], [-12, 2.2], [10, 3.1], [18, 1]] as const) line(c, p > 1.5 ? '#c98a36' : '#e0a24a', 9, a, -16, a + (run ? 8 * Math.sin(t * 11 + p) : 0), -3); oval(c, '#e0a24a', 0, -23, 30, 14); oval(c, '#f2c983', 2, -16, 20, 6); }
  const hx = 27, hy = how === 'nap' ? -28 : -40; for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.05 * Math.sin(t * 2); oval(c, i % 2 ? '#8a4a1e' : '#a55a24', hx + 17 * Math.cos(a), hy + 17 * Math.sin(a), 9.5); } oval(c, '#a55a24', hx, hy, 18); for (const d of [-12, 12]) oval(c, '#e0a24a', hx + d, hy - 15, 5.5);
  oval(c, '#ebb159', hx + 1, hy, 16, 15); oval(c, '#fbe6bd', hx + 3, hy + 7, 9.5, 6.5); const shut = how === 'nap' || t % 3.4 < 0.13; for (const d of [-6, 7]) if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(hx + 1 + d, hy - 4, 3.4, how === 'nap' ? 0.2 : 0, how === 'nap' ? 2.9 : 3.1); c.stroke(); } else { oval(c, '#fff', hx + 1 + d, hy - 4, 4.4, 5); oval(c, INK, hx + 2.4 + d, hy - 4, 2.5); }
  c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(hx - 1, hy + 2); c.lineTo(hx + 8, hy + 2); c.lineTo(hx + 3.5, hy + 7); c.fill(); c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.8; c.beginPath(); c.arc(hx, hy + 7.5, 3.6, 0.2, 2.8); c.arc(hx + 7, hy + 7.5, 3.6, 0.3, 2.9); c.stroke();
  if (how === 'ice') { const u = 2 * Math.sin(t * 6); c.fillStyle = '#d99a4a'; c.beginPath(); c.moveTo(hx + 18, hy + 10); c.lineTo(hx + 34, hy + 10); c.lineTo(hx + 26, hy + 34); c.fill(); oval(c, '#f7a8c0', hx + 26, hy + 3, 11); oval(c, '#fff0c8', hx + 26, hy - 11, 9); oval(c, '#e88aa0', hx + 13 + u, hy + 9, 7, 4, -0.2); }
  c.restore();
}
/** Paul der Pinguin, Füße bei y */
function penguin(c: Ctx, x: number, y: number, k: number, t: number, dir: number, how: How): void {
  const run = how === 'run', nap = how === 'nap'; c.save(); c.translate(x, y); c.scale(k * dir, k); c.lineCap = 'round'; for (const d of [-9, 10]) oval(c, '#f0a030', d + 3, -2, 9, 4); c.rotate(run ? 0.17 * Math.sin(t * 13) : 0.03 * Math.sin(t * 2));
  c.fillStyle = '#1d2638'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-30, 0); c.lineTo(-18, -20); c.fill(); oval(c, '#1d2638', 0, -31, 22, 30); oval(c, '#fbfaf4', 5, -28, 16, 25); const flap = run ? 0.7 + 0.3 * Math.sin(t * 13) : nap ? 0.15 : 0.35; oval(c, '#2c3850', -20, -34, 6.5, 18, flap); oval(c, '#2c3850', 21, -34, 5.5, 16, -flap);
  oval(c, '#1d2638', 2, -64, 17, 16); oval(c, '#fbfaf4', 7, -61, 11.5, 11); oval(c, '#ffd36b', -9, -56, 4.5, 7, 0.3); const shut = nap || t % 3.6 < 0.13; for (const d of [2, 12]) if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(d, -65, 3, nap ? 3.3 : 0, nap ? 6.1 : 3.1); c.stroke(); } else { oval(c, '#fff', d, -66, 4.2, 4.8); oval(c, INK, d + 1.3, -66, 2.4); }
  c.fillStyle = '#f0a030'; c.beginPath(); c.moveTo(6, -61); c.lineTo(23, -57); c.lineTo(6, -53); c.fill(); line(c, '#b8701c', 1.2, 7, -57, 20, -57); for (const d of [-1, 14]) oval(c, 'rgba(240,130,120,.5)', d, -56, 3.2, 2.2);
  if (how === 'ice') { c.save(); c.translate(24, -56); c.rotate(0.25 + 0.2 * Math.sin(t * 7)); oval(c, '#7fa8c0', 0, 4, 6, 14); c.fillStyle = '#5f8aa6'; c.beginPath(); c.moveTo(0, 16); c.lineTo(-8, 27); c.lineTo(8, 27); c.fill(); oval(c, '#dcecf4', -2, 4, 2.6, 9); oval(c, INK, 1, -5, 1.5); c.restore(); }
  box(c, RED, -13, -51, 30, 7, 3); box(c, RED, -11, -48, 8, 20, 3); c.restore();
}
/** Emma die Elefantin, Füße bei y */
function elephant(c: Ctx, x: number, y: number, k: number, t: number, dir: number, how: How): void {
  const run = how === 'run', nap = how === 'nap', G = '#93a0ae', D = '#7a8796'; c.save(); c.translate(x, y - (run ? 3 * Math.abs(Math.sin(t * 8)) : 0)); c.scale(k * dir, k); c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = D; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -38); c.quadraticCurveTo(-42, -34, -40, -20 + 3 * Math.sin(t * 3)); c.stroke(); oval(c, '#4a5563', -40, -17 + 3 * Math.sin(t * 3), 3, 5);
  for (const [a, p] of [[-20, 0], [-9, 2.4], [11, 3.4], [20, 1]] as const) { const q = a + (run ? 5 * Math.sin(t * 8 + p) : 0); line(c, p > 2 ? D : G, 13, a, -22, q, -7); for (const d of [-3, 1, 5]) oval(c, '#f4ead8', q + d - 1, -2.5, 1.7, 1.5); } oval(c, G, -2, -36, 32, 22); oval(c, '#a6b2be', -2, -30, 22, 13);
  oval(c, G, 30, -47, 19, 18); const up = how === 'ice' || nap, w = 2.5 * Math.sin(t * 3); c.strokeStyle = G; c.lineWidth = 10; c.beginPath(); c.moveTo(44, -44); if (up) c.bezierCurveTo(60, -34, 66, -48, 56 + w, -60); else c.bezierCurveTo(58, -36, 48, -22, 56 + w, -14); c.stroke(); c.strokeStyle = 'rgba(80,92,106,.4)'; c.lineWidth = 1.4; for (const d of [0, 6]) { c.beginPath(); c.moveTo(47 + d * 0.8, -38 + d); c.lineTo(54 + d * 0.8, -44 + d); c.stroke(); }
  line(c, '#fdf6e4', 4, 41, -36, 49, -30); const flap = 0.12 * Math.sin(t * (run ? 9 : 2.4)); c.save(); c.translate(24, -52); c.rotate(flap); oval(c, D, -8, 4, 15, 19, 0.15); oval(c, '#e2aeb4', -7, 5, 10, 13.5, 0.15); c.restore();
  const shut = nap || t % 3.8 < 0.13; if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(38, -51, 3.4, nap ? 3.3 : 0, nap ? 6.1 : 3.1); c.stroke(); } else { oval(c, '#fff', 38, -51, 4.4, 5); oval(c, INK, 39.4, -51, 2.5); } oval(c, 'rgba(240,130,120,.45)', 36, -42, 4, 2.6); oval(c, '#f7a8c0', 28, -66, 4); for (const a of [0, 1.26, 2.5, 3.8, 5]) oval(c, '#fff', 28 + 5 * Math.cos(a), -66 + 5 * Math.sin(a), 3.2); oval(c, GOLD, 28, -66, 2.6);
  if (up) { const ax = 55 + w, ay = -67; oval(c, RED, ax, ay, 8, 7.5); oval(c, '#f29a88', ax - 3, ay - 2, 2); line(c, '#5a3a22', 1.8, ax, ay - 6, ax + 2, ay - 11); oval(c, '#5aa050', ax + 6, ay - 10, 4, 2, -0.4); } c.restore();
}
type How = 'sit' | 'run' | 'ice' | 'nap';
/** Wer ausgebüxt ist: 0 Leo, 1 Pinguin, 2 Elefantin */
let who = 0;
const beast = (c: Ctx, x: number, y: number, k: number, t: number, dir: number, how: How): void => who === 1 ? penguin(c, x, y, k * 0.96, t, dir, how) : who === 2 ? elephant(c, x, y, k * 0.94, t, dir, how) : leo(c, x, y, k, t, dir, how);
/** Rasen je Jahreszeit: Rahmen, Fläche, Rand, zwei Felder, Fugen */
const LAWN = [['#8a9a6a', '#6fae58', '#a8cf78', '#7fbf62', '#88c76a', 'rgba(50,96,44,.45)'], ['#8fa3b4', '#b4cddc', '#f4fafc', '#d2e4ee', '#dcebf3', 'rgba(90,130,160,.4)'], ['#8a7a4a', '#b0954a', '#e6cf7e', '#c0a855', '#c9b262', 'rgba(110,80,30,.4)']] as const;
/** Schnee im Winter, Blätter im Herbst */
function fall(c: Ctx, t: number): void {
  if (who) for (let i = 0; i < 34; i++) { const q = (t * (who === 1 ? 0.09 : 0.12) + i * 0.137) % 1, x = -40 + ((i * 131) % 1080) + 22 * Math.sin(t * 1.4 + i), y = -40 + 660 * q; if (who === 1) oval(c, 'rgba(255,255,255,.9)', x, y, 2 + (i % 3)); else oval(c, ['#d8752e', '#e6b93f', '#b5482f'][i % 3], x, y, 5.5, 2.8, t * 2 + i); }
}
function tree(c: Ctx, x: number, y: number, i: number, t: number): void { const w = 1.6 * Math.sin(t * 1.3 + i); oval(c, who === 1 ? 'rgba(60,90,120,.3)' : 'rgba(20,50,20,.35)', x + 3, y + 15, 22, 7);
  if (who === 1) { box(c, '#6a4a32', x - 4, y, 8, 16, 2); for (let k = 0; k < 3; k++) for (const [f, h, d] of [['#2f6a5a', 20, 0], ['#fff', 9, 0]] as const) { const r = 22 - k * 5, q = y + 6 - k * 13; c.fillStyle = f; c.beginPath(); c.moveTo(x + w * k * 0.5, q - 20); c.lineTo(x - r * (h / 20), q - 20 + h + d); c.lineTo(x + r * (h / 20), q - 20 + h + d); c.fill(); } return; }
  box(c, '#7a5230', x - 4, y - 4, 8, 20, 2); const f = (who ? [['#c8642e', '#e08a44'], ['#cf9a2e', '#edc05a'], ['#a8402c', '#cc6244']] : [['#2f7a3f', '#469a50'], ['#3a8246', '#58a85a'], ['#2a6e4a', '#3f9462']])[i % 3]; oval(c, f[0], x + w, y - 12, 21, 19); oval(c, f[1], x - 5 + w, y - 17, 13, 11); if (i % 4 === 1) for (const [a, d] of [[8, -8], [-9, -8], [3, -20]]) oval(c, RED, x + a + w, y + d, 2.8); }
function bar(c: Ctx, x: number, y: number, up: number, fresh: boolean): void { c.save(); c.translate(x, y - 40 * up); c.globalAlpha = 1 - up * 0.6; oval(c, 'rgba(20,40,16,.35)', 0, 17 + 40 * up, 24, 6); for (const d of [-19, 19]) { line(c, '#4a5560', 5, d, -14, d, 15); line(c, '#4a5560', 4, d - 6, 17, d + 6, 17); } for (const d of [-9, 4]) { box(c, '#fff', -24, d, 48, 10, 2); c.save(); c.beginPath(); c.roundRect(-24, d, 48, 10, 2); c.clip(); for (let i = -2; i < 4; i++) line(c, RED, 6, -22 + i * 16, d + 14, -10 + i * 16, d - 4); c.restore(); } if (fresh) glow(c, 'rgba(255,240,180,.35)', 0, 0, 40); c.restore(); }
function body(c: Ctx, x: number, y: number, k: number, f: string, skin: string, hair: string, up: number, wow: boolean): void { figure(c, x, y, 0.88 * k, { coat: f, skin, hair, up, mood: wow ? 'oh' : 'glad', i: hair === HA[2] ? 1 : 0 }); }
function keeper(c: Ctx, x: number, y: number, t: number, glad: boolean): void { body(c, x, y, 1.25, '#6f8a4a', SK[1], HA[1], glad ? 0.9 + 0.2 * Math.sin(t * 6) : 0.25, false); c.fillStyle = '#c9a868'; c.beginPath(); c.arc(x, y - 88, 17, Math.PI, 0); c.fill(); oval(c, '#c9a868', x, y - 88, 25, 5); if (!glad) { const u = y - 66; line(c, '#8a929a', 3, x + 28, u, x + 44, u - 12); if (who === 1) { oval(c, '#7fa8c0', x + 50, u - 18, 15, 6.5, -0.5); oval(c, '#dcecf4', x + 50, u - 16, 10, 3, -0.5); line(c, '#5f8aa6', 5, x + 62, u - 25, x + 69, u - 36); line(c, '#5f8aa6', 5, x + 62, u - 25, x + 74, u - 26); oval(c, INK, x + 40, u - 14, 1.6); } else if (who === 2) { oval(c, RED, x + 50, u - 20, 11, 10); oval(c, '#f29a88', x + 46, u - 24, 3); line(c, '#5a3a22', 2.4, x + 50, u - 28, x + 53, u - 36); oval(c, '#5aa050', x + 58, u - 35, 6, 3, -0.4); } else { oval(c, '#b5482f', x + 50, u - 18, 13, 9, -0.5); oval(c, '#e0806a', x + 48, u - 19, 8, 5, -0.5); oval(c, '#fff0dc', x + 58, u - 25, 4); } } }
function city(c: Ctx, t: number, crowd: boolean): void {
  c.fillStyle = who === 1 ? '#c6d0d8' : '#c9c2b4'; c.fillRect(-60, -60, 1120, 780); for (let i = 0; i < 24; i++) line(c, 'rgba(90,80,70,.14)', 2, -60 + i * 50, -60, -60 + i * 50, 720); for (let i = 0; i < 15; i++) line(c, 'rgba(90,80,70,.14)', 2, -60, -40 + i * 50, 1060, -40 + i * 50);
  [[20, '#d98a5a'], [112, '#7fa8c0'], [806, '#c9708a'], [900, '#8aa86a']].forEach(([x, f], i) => { box(c, f as string, x as number, 50, 82, 142, 4); c.fillStyle = '#5a4a44'; c.beginPath(); c.moveTo((x as number) - 7, 54); c.lineTo((x as number) + 41, 16); c.lineTo((x as number) + 89, 54); c.fill(); if (who === 1) line(c, '#fff', 9, (x as number) - 5, 51, (x as number) + 41, 17, (x as number) + 87, 51); for (let k = 0; k < 4; k++) box(c, k === i ? '#ffe9a8' : '#eaf4fa', (x as number) + 12 + (k % 2) * 34, 68 + Math.floor(k / 2) * 38, 22, 26, 2); box(c, '#5a4a44', (x as number) + 30, 154, 22, 38, 2); });
  if (crowd) for (const [x, i] of [[60, 0], [140, 1], [862, 2], [944, 3]] as const) body(c, x, 300 + (i % 2) * 34, 0.95, CO[i], SK[i], HA[(i + 1) % 4], 0.3 + 0.15 * Math.sin(t * 3 + i), true);
}
const WARE = [['#8fd0e0', '#f7a8c0'], ['#a8c4d4', '#f0a68a'], ['#e06a4a', '#e6c04a']] as const; // Eis, Fisch, Obst
function cart(c: Ctx, x: number, y: number, t: number): void { for (const d of [-34, 34]) { oval(c, INK, x + d, y, 13); oval(c, '#9aa4ae', x + d, y, 6); } box(c, '#fff', x - 56, y - 62, 112, 56, 8); for (let i = 0; i < 4; i++) box(c, WARE[who][i % 2], x - 50 + i * 26, y - 54, 22, 40, 4); line(c, '#8a929a', 5, x - 48, y - 60, x - 48, y - 130); line(c, '#8a929a', 5, x + 48, y - 60, x + 48, y - 130); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : RED; c.beginPath(); c.moveTo(x - 63 + i * 21, y - 146); c.lineTo(x - 42 + i * 21, y - 146); c.lineTo(x - 42 + i * 21, y - 126); c.quadraticCurveTo(x - 52.5 + i * 21, y - 112 + Math.sin(t * 3 + i), x - 63 + i * 21, y - 126); c.fill(); } }
export function drawLion(c: Ctx, s: LionShot, t: number, b: number): void {
  who = s.x.who ?? 0; const x = s.x, end = s.what === 'end', n = s.n ?? 0, L = LAWN[who]; c.save(); c.lineCap = c.lineJoin = 'round'; city(c, t, !end);
  if (end) { finale(c, n, t, b); fall(c, t); c.restore(); return; }
  box(c, L[0], X0 - 14, Y0 - 12, CW * LION_W + CW / 2 + 28, CH * 7 + 26, 26); box(c, L[1], X0 - 8, Y0 - 6, CW * LION_W + CW / 2 + 16, CH * 7 + 14, 22);
  const put = s.what === 'walk' ? ease(b, 0, 0.25) : 1, go = s.what === 'walk' && s.from !== undefined ? ease(b, 0.3, 0.75) : 1;
  for (let i = 0; i < LION_CELLS; i++) {
    const [cx, cy] = mid(i), rim = i < LION_W || i >= LION_CELLS - LION_W || i % LION_W === 0 || i % LION_W === LION_W - 1;
    c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + 0.5236; c.lineTo(cx + 32 * Math.cos(a), cy + 28 * Math.sin(a)); } c.closePath(); c.fillStyle = rim ? L[2] : (i + Math.floor(i / LION_W)) % 2 ? L[3] : L[4]; c.fill(); c.strokeStyle = L[5]; c.lineWidth = 2; c.stroke();
    if (i % 5 === 2 && !who) { oval(c, ['#fff', '#ffd84a', '#f7a8c0'][i % 3], cx - 14, cy + 9, 2.6); oval(c, ['#fff', '#ffd84a', '#f7a8c0'][i % 3], cx + 13, cy - 8, 2.2); }
    if (s.tip === i) { glow(c, `rgba(255,240,170,${0.65 + 0.3 * Math.sin(t * 5)})`, cx, cy, 44); c.strokeStyle = '#fff3b8'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 24, 18, 0, 0, 7); c.stroke(); }
  }
  // Reihenweise von hinten nach vorn, damit Leo richtig vor und hinter den Bäumen steht
  const [ax, ay] = mid(x.at), [fx, fy] = s.from === undefined ? [ax, ay] : mid(s.from), lx = fx + (ax - fx) * go, ly = fy + (ay - fy) * go, dir = ax < fx ? -1 : 1; let done = false;
  const cat = (): void => { done = true; oval(c, 'rgba(20,50,20,.35)', lx, ly + 13, 24, 6); beast(c, lx - 4 * dir, ly + 15, 0.82, t, dir, go > 0 && go < 1 ? 'run' : 'sit'); };
  for (let r = 0; r < 7; r++) { for (let i = r * LION_W; i < (r + 1) * LION_W; i++) { const [cx, cy] = mid(i); if (x.trees.includes(i)) tree(c, cx, cy, i, t); else if (x.bars.includes(i)) bar(c, cx, cy, i === s.bar ? 1 - put : 0, i === s.bar && b < 0.6); } if (!done && ly <= mid(r * LION_W)[1] + 1) cat(); }
  if (!done) cat();
  keeper(c, 176, 452, t, false); // Am Handy sieht man auch den Platz vor dem Park
  cart(c, 680, 536, t); for (const [px, i] of [[270, 0], [352, 3], [436, 1], [540, 2]] as const) body(c, px, 526 + (i % 2) * 12, 0.95, CO[i], SK[(i + 1) % 4], HA[(i + 2) % 4], 0.3 + 0.15 * Math.sin(t * 3 + i), true);
  fall(c, t); c.restore();
}
/** Zur Belohnung: Schnitzel, Fisch oder ein Korb Äpfel */
function treat(c: Ctx): void {
  if (who === 1) { for (const [x, y, m] of [[596, 372, -0.1], [622, 362, 0.15]] as const) { oval(c, '#7fa8c0', x, y, 20, 8, m); oval(c, '#dcecf4', x, y + 3, 13, 3.6, m); c.fillStyle = '#5f8aa6'; c.beginPath(); c.moveTo(x + 17, y); c.lineTo(x + 32, y - 9); c.lineTo(x + 32, y + 9); c.fill(); oval(c, INK, x - 13, y - 1, 1.8); } return; }
  if (who === 2) { for (const [x, y] of [[640, 338], [662, 338], [651, 328], [630, 344], [672, 344]] as const) { oval(c, RED, x, y, 11, 10); oval(c, '#f29a88', x - 3, y - 3, 2.6); } c.fillStyle = '#b07a3a'; c.beginPath(); c.moveTo(614, 344); c.lineTo(688, 344); c.lineTo(678, 380); c.lineTo(624, 380); c.fill(); for (const d of [352, 362, 372]) line(c, '#8a5a28', 2, 618, d, 684, d); return; }
  oval(c, '#b5482f', 614, 366, 22, 12, -0.2); oval(c, '#e0806a', 611, 364, 13, 7, -0.2);
}
function finale(c: Ctx, n: number, t: number, b: number): void {
  c.fillStyle = LAWN[who][3]; c.fillRect(-60, 250, 1120, 470); oval(c, who ? LAWN[who][2] : '#93cf74', 500, 330, 330, 74); for (const [x, y, i] of [[250, 250, 1], [742, 246, 5], [330, 226, 3], [664, 222, 4]] as const) { c.save(); c.translate(x, y); c.scale(1.9, 1.9); tree(c, 0, 0, i, t); c.restore(); }
  if (n) { oval(c, 'rgba(20,50,20,.3)', 500, 366, 100, 16); beast(c, 494, 366, 2.3, t, 1, 'nap'); treat(c); for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = 1 - u; c.font = `700 ${16 + 12 * u}px Bitter, Georgia, serif`; c.fillStyle = '#fff'; c.fillText('♥', 590 + 22 * Math.sin(u * 5 + i), 262 - 74 * u); c.globalAlpha = 1; } keeper(c, 340, 384, t, true); }
  else { cart(c, 610, 356, t); body(c, 612, 300, 1, '#fff', SK[0], HA[2], 0.2, true); box(c, '#fff', 554, 294, 112, 56, 8); for (let i = 0; i < 4; i++) box(c, WARE[who][i % 2], 560 + i * 26, 302, 22, 40, 4); beast(c, 430, 378, 2, t, 1, 'ice'); keeper(c, 270, 392, t, true); }
  for (const [i, px] of [[0, 726], [1, 772], [2, 232]] as const) if (n || i < 2) body(c, px, 400 - (n ? 9 * Math.abs(Math.sin(t * 5 + i)) : 0), 0.85, CO[i], SK[(i + 2) % 4], HA[(i + 3) % 4], n ? 1 : 0.4, !n);
  for (let i = 0; i < 12 * n; i++) { const q = (t * 0.28 + i / 12) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)) * ease(b, 0, 0.4); c.translate(215 + ((i * 97) % 570) + 12 * Math.sin(t * 3 + i), 40 + 380 * q); c.rotate(t * 3 + i); box(c, [GOLD, '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
}
/** Texte je Tier: leo_ für den Löwen, pau_ für den Pinguin, ema_ für die Elefantin */
export const leoKey = (k: string, x: { who?: number }): string => ['leo_', 'pau_', 'ema_'][x.who ?? 0] + k;
export function lionCard(c: WinCtx): string {
  const { s, esc } = c, x = s.lion!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(['parklion', 'parkpenguin', 'parkelephant'][x.who ?? 0], 'play:lion')}<b>${esc(t(leoKey('t', x)))}</b><p>${esc(t(leoKey('in', x)))}</p><div class="aims"><button data-a="film" data-v="${LION_FILM}">${c.icon('Footprints')}<span>${esc(t(x.bars.length ? 'leo_on' : 'leo_go'))}<small>${esc(t(leoKey('go_s', x), { a: LION_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'lion', at: -1 }))}">${esc(t('leo_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
