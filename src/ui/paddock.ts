// Der Zaunkönig im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): fünf mal drei Felder zwischen Pfosten.
// Eigene Felder füllen sich mit Schafen, die der Nachbarin mit Kühen. Beim zweiten Mal ist es der Strand mit Handtüchern und Schirmen.

import { FENCE_H, FENCE_STAB, FENCE_W, fenceAt, fenceOpen, fenceSides } from '../sim/paddock';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PADDOCK_FILM = 173; // Platz in FILMS (main.ts)
/** set: gesetzte Stücke, own: je Feld 0 frei, 1 eigenes, 2 fremdes, last: zuletzt gesetzt, by: von wem */
export interface PaddockShot { /** 1: Strand */ kit?: number; what: 'scene' | 'play' | 'done' | 'end'; set?: readonly number[]; own?: readonly number[]; last?: number; by?: number; n?: number }
const A = 88, B = 80, X0 = 280, Y0 = 92, MINE = '#2f9a8a', HERS = '#d87a3a';
export function paddockSpot(e: number): readonly [number, number, number, number] { const { x, y, down } = fenceAt(e); return down ? [X0 + x * A - 22, Y0 + y * B + 17, 44, B - 34] : [X0 + x * A + 17, Y0 + y * B - 22, A - 34, 44]; }
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
function sheep(c: Ctx, x: number, y: number, k: number, m: number, t: number): void {
  c.save(); c.translate(x, y + Math.abs(Math.sin(t * 2.4 + x)) * -1.6); c.scale(k * m, k); for (const d of [-9, -4, 5, 10]) line(c, '#3a3034', 2.6, d, 6, d, 14); for (const [a, b, r] of [[-9, -2, 8], [0, -6, 9.5], [9, -2, 8], [0, 2, 10]]) oval(c, '#f8f2e6', a, b, r); oval(c, 'rgba(120,100,90,.16)', 0, 6, 13, 4); oval(c, '#4a3c40', 17, -5, 5.6, 6.6); oval(c, '#4a3c40', 12.6, -8, 4, 2, -0.5); oval(c, '#fff', 18.6, -7, 1.3); oval(c, '#f8f2e6', 15.5, -10.5, 4, 3); c.restore();
}
function cow(c: Ctx, x: number, y: number, k: number, m: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k * m, k); for (const d of [-11, -6, 7, 12]) line(c, '#6a4430', 3.2, d, 4, d, 14); box(c, '#b8683c', -15, -10, 31, 17, 7); oval(c, '#fbf0e0', -5, -4, 6, 5); oval(c, '#fbf0e0', 8, 1, 4, 3); line(c, '#6a4430', 2, -15, -6, -20, 2 + 2 * Math.sin(t * 3 + x)); box(c, '#b8683c', 14, -17, 12, 13, 5); oval(c, '#f4c8b0', 23, -7, 5, 3.6); oval(c, '#2a2024', 19.5, -12, 1.4); line(c, '#f4ead2', 2, 15, -17, 13, -21); line(c, '#f4ead2', 2, 22, -17, 24, -21); c.restore();
}
/** Handtuch mit Sonnenschirm von schräg oben, daneben Eimer oder Ente */
function towel(c: Ctx, x: number, y: number, i: number, mine: boolean, t: number): void {
  const a = mine ? '#3fb0a0' : '#e8883f', b = mine ? '#e4f6ee' : '#fff0d8'; c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * 0.1); box(c, 'rgba(120,80,40,.25)', -15, -21, 32, 50, 3); box(c, a, -16, -24, 32, 50, 3); for (let q = 0; q < 4; q++) box(c, b, -16, -18 + q * 12, 32, 4.5, 0); c.restore();
  if (i % 3 === 0) { oval(c, 'rgba(90,60,40,.22)', x + 20, y + 16, 19, 8); for (let q = 0; q < 8; q++) { c.fillStyle = q % 2 ? b : a; c.beginPath(); c.moveTo(x + 14, y - 8); c.arc(x + 14, y - 8, 20, (q * Math.PI) / 4 + 0.06 * Math.sin(t), ((q + 1) * Math.PI) / 4 + 0.06 * Math.sin(t)); c.fill(); } oval(c, '#fff', x + 14, y - 8, 2.4); }
  else if (i % 3 === 1) { oval(c, '#f4c83a', x + 25, y + 14, 9, 7); oval(c, '#f4c83a', x + 30, y + 6, 5.4); poly(c, '#e8703a', x + 34, y + 4, x + 40, y + 7, x + 34, y + 9); oval(c, '#1c2030', x + 31.6, y + 4.6, 1.2); }
  else { poly(c, a, x + 18, y + 8, x + 34, y + 8, x + 31, y + 24, x + 21, y + 24); line(c, '#fff4dc', 2, x + 19, y + 8, x + 26, y - 1, x + 33, y + 8); }
}
function land(c: Ctx, kit: number | undefined, t: number): void {
  if (kit) {
    box(c, '#f0d49a', -60, -60, 1120, 820, 0); for (let i = 0; i < 70; i++) oval(c, i % 2 ? 'rgba(255,246,214,.55)' : 'rgba(190,140,80,.22)', (i * 263) % 1000, 60 + ((i * 97) % 520), 15, 4); const w = 5 * Math.sin(t * 1.1); c.fillStyle = '#4ab0c8'; c.fillRect(-60, -60, 1120, 100 + w); c.fillStyle = '#7ccfdc'; c.fillRect(-60, 24 + w, 1120, 18); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 24; i++) { c.beginPath(); c.ellipse(-40 + i * 46, 42 + w + 3 * Math.sin(i), 26, 5, 0, 0, 7); c.fill(); }
    for (const [x, y] of [[84, 200], [910, 170], [120, 330]]) { oval(c, 'rgba(120,80,40,.2)', x + 6, y + 40, 40, 10); for (let q = 0; q < 8; q++) { c.fillStyle = q % 2 ? '#fff4e0' : '#e0584a'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 38, (q * Math.PI) / 4, ((q + 1) * Math.PI) / 4); c.fill(); } }
  } else {
    box(c, '#8cb462', -60, -60, 1120, 820, 0); const g = c.createLinearGradient(0, -60, 0, 80); g.addColorStop(0, '#a8d4e8'); g.addColorStop(1, '#e8f0d0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 100); for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#7aa65a' : '#98be70', i * 210 - 40, 58, 170, 42); box(c, '#8cb462', -60, 56, 1120, 700, 0);
    for (let i = 0; i < 80; i++) { const x = (i * 263) % 1000, y = 76 + ((i * 97) % 480); line(c, 'rgba(70,110,50,.45)', 1.8, x, y, x - 2, y - 7); line(c, 'rgba(70,110,50,.45)', 1.8, x + 3, y, x + 5, y - 6); if (i % 7 === 0) { oval(c, '#fff', x + 12, y - 3, 3); oval(c, '#f4c83a', x + 12, y - 3, 1.4); } } box(c, '#a8543c', 84, 26, 74, 46, 2); poly(c, '#6a3a34', 74, 28, 121, -4, 168, 28); box(c, '#fff0d0', 110, 42, 22, 30, 1); box(c, '#a8543c', 862, 32, 62, 40, 2); poly(c, '#6a3a34', 852, 34, 893, 4, 934, 34);
  }
}
/** Ein Stück Zaun oder Seil; q: wie weit es schon steht */
function rail(c: Ctx, kit: number | undefined, e: number, q: number, f: string): void {
  const { x, y, down } = fenceAt(e), a = X0 + x * A, b = Y0 + y * B, u = a + (down ? 0 : A) * q, v = b + (down ? B : 0) * q;
  if (kit) { c.strokeStyle = f; c.lineWidth = 5; c.beginPath(); c.moveTo(a, b - 8); c.quadraticCurveTo((a + u) / 2 + (down ? 5 : 0), (b + v) / 2 - 8 + (down ? 0 : 9), u, v - 8); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); return; }
  if (down) { line(c, 'rgba(50,70,30,.3)', 8, a + 3, b, u + 3, v); line(c, '#7a5434', 8, a, b - 6, u, v - 6); line(c, '#c89a64', 3.4, a - 1, b - 9, u - 1, v - 9); for (let i = 1; i < 4; i++) if (q > i / 4) box(c, '#a87a4a', a - 5, b - 12 + (B * i) / 4, 10, 6, 2); return; }
  line(c, 'rgba(50,70,30,.3)', 7, a, b + 2, u, v + 2); for (let i = 1; i < 6; i++) if (q >= i / 6) { const m = a + (A * i) / 6; box(c, '#c89a64', m - 4, b - 21, 8, 21, 2); poly(c, '#c89a64', m - 4, b - 20, m, b - 25, m + 4, b - 20); } for (const d of [-15, -6]) line(c, f, 3.4, a, b + d, u, v + d);
}
function board(c: Ctx, s: PaddockShot, t: number, b: number): void {
  const kit = s.kit, set = new Set(s.set), own = s.own ?? []; own.forEach((w, i) => {
    const x = X0 + (i % FENCE_W) * A, y = Y0 + Math.floor(i / FENCE_W) * B; if (!w) { box(c, (i + Math.floor(i / FENCE_W)) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.04)', x + 3, y + 3, A - 6, B - 6, 4); return; }
    c.globalAlpha = kit ? 0.34 : 0.4; box(c, w === 1 ? MINE : HERS, x + 3, y + 3, A - 6, B - 6, 6); c.globalAlpha = 1;
    if (kit) towel(c, x + A / 2 - 8, y + B / 2, i, w === 1, t); else if (w === 1) { sheep(c, x + 32, y + 34, 0.95, i % 2 ? 1 : -1, t); if (i % 3 === 0) sheep(c, x + 54, y + 56, 0.7, -1, t); } else cow(c, x + 40, y + 44, 1.12, i % 2 ? 1 : -1, t);
  });
  if (s.what === 'play') for (const e of fenceOpen(set)) { const { x, y, down } = fenceAt(e), a = X0 + x * A, v = Y0 + y * B; c.setLineDash([6, 7]); line(c, kit ? 'rgba(150,100,50,.45)' : 'rgba(255,255,255,.42)', 2.6, a + (down ? 0 : 12), v + (down ? 12 : 0), a + (down ? 0 : A - 12), v + (down ? B - 12 : 0)); c.setLineDash([]); }
  const all = [...set].sort((p, q) => fenceAt(p).y - fenceAt(q).y || +fenceAt(p).down - +fenceAt(q).down); for (let y = 0; y <= FENCE_H; y++) { for (const e of all) if (fenceAt(e).y === y) rail(c, kit, e, e === s.last ? ease(b, 0, 0.22) : 1, kit ? (e === s.last ? (s.by === 1 ? MINE : HERS) : '#c84a3e') : e === s.last && b < 1.6 ? (s.by === 1 ? '#8ae0cc' : '#ffb070') : '#a87a4a');
    for (let x = 0; x <= FENCE_W; x++) { const a = X0 + x * A, v = Y0 + y * B; oval(c, 'rgba(40,50,30,.3)', a + 2, v + 3, 7, 3); box(c, kit ? '#fff8ec' : '#8a6038', a - 4, v - 24, 8, 27, 2); if (kit) { box(c, '#c84a3e', a - 4, v - 18, 8, 6, 0); oval(c, '#fff8ec', a, v - 25, 5); } else poly(c, '#b0804e', a - 4, v - 23, a, v - 29, a + 4, v - 23); } }
}
/** Links du mit Hammer, rechts die andere Seite */
function folk(c: Ctx, s: PaddockShot, t: number, b: number, joy: number): void {
  const kit = s.kit, me = s.what === 'play' && s.by === 1 && b < 0.8, her = s.what === 'play' && s.by === 2 && b < 0.8, hop = (on: boolean): number => (on ? 0.8 + 0.15 * Math.sin(t * 7) : 0.12 + 0.06 * Math.sin(t * 2));
  figure(c, 236, 396, 1.45, { coat: MINE, skin: '#e8b890', hair: '#3a2a24', up: me ? 0.5 + 0.4 * Math.sin(b * 16) : hop(joy > 0), mood: joy < 0 ? 'oh' : 'glad', i: 0, hat: kit ? '#fff0c8' : undefined }); figure(c, 764, 396, 1.45, { coat: HERS, skin: '#c89068', hair: '#8a4a2c', up: her ? 0.5 + 0.4 * Math.sin(b * 16) : hop(joy < 0), mood: joy > 0 ? 'oh' : 'glad', i: 1 });
  if (kit) { figure(c, 716, 402, 0.95, { coat: '#f0b04a', skin: '#c89068', hair: '#8a4a2c', up: hop(joy < 0), mood: 'glad', i: 0 }); } else { const u = me ? Math.sin(b * 16) * 12 : 0; line(c, '#7a5030', 5, 272, 340 - u, 284, 322 - u); box(c, '#5a6070', 274, 312 - u, 22, 12, 3); }
}
export function drawPaddock(c: Ctx, s: PaddockShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit; land(c, kit, t);
  if (s.what === 'play' || s.what === 'done') { const n = (s.own ?? []).filter((w) => w === 1).length; board(c, s, t, b); folk(c, s, t, b, s.what === 'done' ? (n > 7 ? 1 : -1) : 0); }
  else if (s.what === 'scene') { const own = [0, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0], set = [...new Set([...fenceSides(6), ...fenceSides(8), 0, 1, 15])]; board(c, { ...s, own, set }, t, 9); folk(c, s, t, 9, 0); }
  else { folk(c, s, t, 9, (s.n ?? 1) > 1 ? 1 : -1); glow(c, 'rgba(255,240,180,.4)', 500, 260, 220); for (let i = 0; i < 5; i++) { const x = 350 + i * 74, y = 270 + (i % 2) * 46; if (kit) towel(c, x, y, i, (s.n ?? 1) > 1 || i < 2, t); else if ((s.n ?? 1) > 1 || i < 2) sheep(c, x, y, 1.6, i % 2 ? 1 : -1, t); else cow(c, x, y, 1.6, i % 2 ? 1 : -1, t); }
    if ((s.n ?? 1) > 1) { poly(c, '#f4c83a', 470, 216, 470, 184, 485, 200, 500, 178, 515, 200, 530, 184, 530, 216); box(c, '#d8a020', 470, 212, 60, 8, 2); for (const x of [485, 500, 515]) oval(c, '#d8404e', x, 208, 3); } for (let i = 0; i < 10 * (s.n ?? 1); i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 390 * u - 20, 7, 10, 1); } }
  c.restore();
}
export function paddockCard(c: WinCtx): string {
  const { s, esc } = c, x = s.paddock!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'towelwar' : 'paddock', 'play:paddock')}<b>${esc(say('zko_t' + k))}</b><p>${esc(say('zko_in' + k))}</p><div class="aims"><button data-a="film" data-v="${PADDOCK_FILM}">${c.icon('Play')}<span>${esc(say('zko_go' + k))}<small>${esc(say('zko_go_s' + k, { a: FENCE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'paddock', mine: null }))}">${esc(say('zko_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
