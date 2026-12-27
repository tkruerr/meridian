// Die neue Landkarte im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): ein Zeichentisch mit
// großem Papier, links drei Farbtöpfe. Jede Farbe hat auch ein Zeichen, damit man sie nicht nur an der Farbe erkennt. Gleiche Nachbarn streiten sich an der Grenze.

import { ATLAS_STAB, atlasBegun, atlasClash, type AtlasMap, atlasMap } from '../sim/atlas';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ATLAS_FILM = 95; // Platz in FILMS (main.ts)
/** map: ink Farben je Land, pot gewählte Farbe, last frisch bemaltes Land; glad: Karte fertig; tip: Land, das der Rat meint; n: Ergebnis am Ende */
export interface AtlasShot { what: 'scene' | 'map' | 'end'; seed: number; round: number; ink?: readonly number[]; pot?: number; last?: number; glad?: boolean; tip?: number; n?: number }
export const ATLAS_INK = ['#eadcb8', '#c4523c', '#3f7aa6', '#dba63c'];
const X = 326, Y = 74, W = 430, H = 278;
/** Tippfläche eines Feldes und eines Farbtopfs */
export const atlasSpot = (m: AtlasMap, i: number): readonly [number, number, number, number] => [X + ((i % m.w) * W) / m.w, Y + (Math.floor(i / m.w) * H) / m.h, W / m.w, H / m.h];
export const potSpot = (v: number): readonly [number, number, number, number] => [224, 82 + (v - 1) * 88, 78, 84];
const rnd = (a: number, b: number): number => { let h = Math.imul(a + 77, 0x9e3779b1) ^ Math.imul(b + 131, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (((h ^ (h >>> 13)) >>> 0) % 1000) / 1000 - 0.5; };
type P = readonly [number, number];
const corner = (m: AtlasMap, k: number, x: number, y: number): P => { const edge = x === 0 || y === 0 || x === m.w || y === m.h, q = edge ? 16 : 26; return [X + (x * W) / m.w + (edge ? (x === 0 ? 8 : x === m.w ? -8 : 0) : 0) + q * rnd(k + x * 31, y * 7), Y + (y * H) / m.h + (edge ? (y === 0 ? 8 : y === m.h ? -8 : 0) : 0) + q * rnd(k + x * 17, y * 13 + 5)]; };
/** Kante von a nach b mit zwei Knicken, in beiden Richtungen gleich */
function side(m: AtlasMap, k: number, ax: number, ay: number, bx: number, by: number): P[] {
  const flip = ax > bx || ay > by, [x, y, u, v] = flip ? [bx, by, ax, ay] : [ax, ay, bx, by], a = corner(m, k, x, y), b = corner(m, k, u, v), id = x * 5 + y * 37 + (u > x ? 3 : 11), pts: P[] = [a];
  for (const q of [0.33, 0.67]) pts.push([a[0] + (b[0] - a[0]) * q + 15 * rnd(k + id, q * 100), a[1] + (b[1] - a[1]) * q + 15 * rnd(k + id, q * 100 + 9)]); pts.push(b); return flip ? pts.reverse() : pts;
}
const ring = (m: AtlasMap, k: number, i: number): P[][] => { const x = i % m.w, y = Math.floor(i / m.w); return [side(m, k, x, y, x + 1, y), side(m, k, x + 1, y, x + 1, y + 1), side(m, k, x + 1, y + 1, x, y + 1), side(m, k, x, y + 1, x, y)]; };
const trace = (c: Ctx, pts: readonly P[]): void => { for (const [x, y] of pts) c.lineTo(x, y); };
/** Berg für Rot, Welle für Blau, Stern für Gelb */
export function sign(c: Ctx, x: number, y: number, k: number, v: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = c.strokeStyle = 'rgba(255,248,226,.92)'; c.lineWidth = 3.4; c.beginPath(); if (v === 1) { c.moveTo(-13, 9); c.lineTo(-4, -9); c.lineTo(1, 0); c.lineTo(5, -5); c.lineTo(13, 9); c.closePath(); c.fill(); }
  else if (v === 2) { for (const d of [-5, 4]) { c.moveTo(-13, d); c.quadraticCurveTo(-6.5, d - 8, 0, d); c.quadraticCurveTo(6.5, d + 8, 13, d); } c.stroke(); } else { for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.fill(); } c.restore();
}
const mid = (m: AtlasMap, l: number): P => { const own = m.land.flatMap((v, i) => (v === l ? [i] : [])), at = own.map((i): P => { const [x, y, w, h] = atlasSpot(m, i); return [x + w / 2, y + h / 2]; }), cx = at.reduce((a, q) => a + q[0], 0) / at.length, cy = at.reduce((a, q) => a + q[1], 0) / at.length; return at.reduce((a, q) => (Math.hypot(q[0] - cx, q[1] - cy) < Math.hypot(a[0] - cx, a[1] - cy) - 0.1 ? q : a)); };
function board(c: Ctx, m: AtlasMap, k: number, ink: readonly number[], t: number, b: number, last: number, glad: boolean): void {
  box(c, 'rgba(14,10,20,.4)', X - 20, Y - 16, W + 48, H + 42, 4); box(c, '#f0e4c8', X - 24, Y - 22, W + 48, H + 42, 4); box(c, '#9cc0cc', X - 15, Y - 13, W + 30, H + 24, 3); c.save(); c.beginPath(); c.rect(X - 15, Y - 13, W + 30, H + 24); c.clip(); for (let i = 0; i < 26; i++) line(c, 'rgba(255,255,255,.3)', 2, X - 30 + ((i * 97) % 520), Y - 6 + ((i * 53) % 300), X - 12 + ((i * 97) % 520), Y - 6 + ((i * 53) % 300)); c.restore();
  const all = m.land.map((_, i) => ring(m, k, i)); c.lineJoin = 'round'; c.strokeStyle = 'rgba(40,60,80,.35)'; c.lineWidth = 14; for (const r of all) { c.beginPath(); r.forEach((q) => trace(c, q)); c.closePath(); c.stroke(); }
  const fill = (i: number, f: string): void => { c.fillStyle = c.strokeStyle = f; c.lineWidth = 1.5; c.beginPath(); all[i].forEach((q) => trace(c, q)); c.closePath(); c.fill(); c.stroke(); };
  m.land.forEach((l, i) => fill(i, ATLAS_INK[l === last && b < 0.4 ? 0 : ink[l]])); if (last >= 0 && b < 0.42) { const [mx, my] = mid(m, last), r = 190 * ease(b, 0, 0.4); m.land.forEach((l, i) => { if (l !== last) return; c.save(); c.beginPath(); all[i].forEach((q) => trace(c, q)); c.closePath(); c.clip(); oval(c, ATLAS_INK[ink[l]], mx, my, r, r); c.restore(); }); }
  const edges = (f: string, w: number, want: (a: number, q: number) => boolean): void => { c.strokeStyle = f; c.lineWidth = w; m.land.forEach((l, i) => { const x = i % m.w; for (const [j, e] of [[x < m.w - 1 ? i + 1 : -1, 1], [i + m.w < m.land.length ? i + m.w : -1, 2]] as const) if (j >= 0 && m.land[j] !== l && want(l, m.land[j])) { c.beginPath(); trace(c, all[i][e]); c.stroke(); } }); };
  edges('#3a2c30', 4, () => true); c.strokeStyle = '#3a2c30'; c.lineWidth = 4; m.land.forEach((_, i) => { const x = i % m.w, y = Math.floor(i / m.w); if (!y) { c.beginPath(); trace(c, all[i][0]); c.stroke(); } if (x === m.w - 1) { c.beginPath(); trace(c, all[i][1]); c.stroke(); } if (y === m.h - 1) { c.beginPath(); trace(c, all[i][2]); c.stroke(); } if (!x) { c.beginPath(); trace(c, all[i][3]); c.stroke(); } });
  const bad = atlasClash(m, ink); if (bad.length) { const hit = (a: number, q: number): boolean => bad.some(([x, y]) => (x === a && y === q) || (x === q && y === a)); edges('#fff4d8', 11, hit); edges(`rgba(214,40,40,${0.75 + 0.25 * Math.sin(t * 7)})`, 6, hit); }
  for (let l = 0; l < m.n; l++) { const [x, y] = mid(m, l), v = ink[l]; if (!v) { c.fillStyle = 'rgba(90,70,60,.55)'; c.font = '800 24px sans-serif'; c.textAlign = 'center'; c.fillText('?', x, y + 8); continue; } const pop = l === last ? 1 + 0.6 * (1 - ease(b, 0.2, 0.6)) : 1, wob = glad ? 4 * Math.abs(Math.sin(t * 5 + l)) : 0; sign(c, x, y - wob, pop, v); if (m.given.includes(l)) { oval(c, 'rgba(30,24,30,.55)', x + 20, y + 12, 5.5, 5.5); c.strokeStyle = 'rgba(30,24,30,.55)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x + 20, y + 7, 4, Math.PI, 0); c.stroke(); } }
}
function pots(c: Ctx, pot: number, t: number): void {
  for (const v of [1, 2, 3]) { const [x, y, w, h] = potSpot(v), on = v === pot, cx = x + w / 2, cy = y + h - 12; if (on) glow(c, 'rgba(255,220,140,.9)', cx, cy - 26, 60); oval(c, 'rgba(0,0,0,.3)', cx, cy + 2, 32, 7); box(c, '#c8ccd4', cx - 27, cy - 44, 54, 46, 6); box(c, ATLAS_INK[v], cx - 27, cy - 34, 54, 28, 0); oval(c, '#e4e8ee', cx, cy - 44, 27, 9); oval(c, ATLAS_INK[v], cx, cy - 44, 22, 6.6); sign(c, cx, cy - 20, 0.8, v);
    if (on) { const a = 3 * Math.sin(t * 3); line(c, '#a8703c', 6, cx + 6, cy - 50, cx + 22, cy - 80 + a); line(c, '#e0c060', 7, cx + 4, cy - 46, cx + 7, cy - 52); c.strokeStyle = '#ffd27a'; c.lineWidth = 3.4; c.beginPath(); c.roundRect(cx - 32, cy - 54, 64, 62, 9); c.stroke(); } }
}
function room(c: Ctx, wall: boolean): void {
  if (wall) { box(c, '#5a4a58', -60, -60, 1120, 420, 0); for (let i = 0; i < 9; i++) box(c, 'rgba(24,18,34,.16)', -60 + i * 128, -60, 64, 420, 0); box(c, '#6e4a34', -60, 352, 1120, 420, 0); for (let i = 0; i < 7; i++) line(c, 'rgba(30,18,14,.25)', 3, -60, 392 + i * 44, 1060, 392 + i * 44); glow(c, 'rgba(255,214,140,.55)', 500, 40, 330); return; }
  box(c, '#7a5238', -60, -60, 1120, 820, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(34,20,14,.24)', 3, -60, 24 + i * 84, 1060, 24 + i * 84); glow(c, 'rgba(255,214,140,.5)', 520, 200, 420);
  line(c, '#d8b060', 12, 846, 90, 940, 300); for (let i = 0; i < 9; i++) line(c, '#5a3a24', 2, 852 + i * 10, 98 + i * 22, 860 + i * 10, 95 + i * 22); oval(c, '#e8e0d0', 90, 290, 46, 44); oval(c, '#5a3424', 90, 290, 34, 32); oval(c, 'rgba(255,240,210,.5)', 80, 280, 8, 5); line(c, '#c8503e', 7, 60, 90, 150, 176); line(c, '#f0dcb0', 7, 150, 176, 157, 183);
}
export function drawAtlas(c: Ctx, s: AtlasShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const m = atlasMap(s.seed, s.round), k = s.seed * 3 + s.round * 41;
  if (s.what === 'map') { room(c, false); board(c, m, k, s.ink ?? m.sol, t, b, s.last ?? -1, !!s.glad); if (s.tip !== undefined) { const [x, y] = mid(m, s.tip), r = 27 + 3 * Math.sin(t * 4); glow(c, 'rgba(255,240,170,.8)', x, y, 46); for (const [f, w] of [['#3a2c30', 9], ['#ffd76a', 5]] as const) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }
    pots(c, s.glad ? 0 : (s.pot ?? 1), t); if (s.glad) for (let i = 0; i < 22; i++) { const u = (t * 0.5 + i / 22) % 1; box(c, ATLAS_INK[1 + (i % 3)], 230 + ((i * 131) % 540), 30 + 330 * u, 7, 10, 1); } }
  else {
    const end = s.what === 'end'; room(c, true); c.save(); c.translate(500, 240); c.scale(0.62, 0.62); c.translate(-541, -213); box(c, '#3a2a30', X - 36, Y - 34, W + 72, H + 66, 8); board(c, m, k, end ? m.sol : m.sol.map((v, i) => (m.given.includes(i) ? v : 0)), t, 9, -1, end); c.restore();
    figure(c, 300, 404, 1.4, { coat: '#3f7a84', skin: '#c89068', hair: '#c9c9d2', up: end ? 0.8 : 0.5, i: 1 }); for (let i = 0; i < 4; i++) child(c, 420 + i * 82, 424 + (i % 2) * 10 - 23, 0.95, i, t, end ? 'glad' : 'oh'); if (!end) for (const v of [1, 2, 3]) { const x = 218 + (v - 1) * 26; box(c, '#c8ccd4', x - 10, 396, 20, 18, 3); box(c, ATLAS_INK[v], x - 10, 400, 20, 10, 0); }
    if (end) for (let i = 0; i < 6 * (s.n ?? 1); i++) { const u = (t * 0.45 + i / 11) % 1; box(c, ATLAS_INK[1 + (i % 3)], 220 + ((i * 137) % 560), 60 + 330 * u, 7, 10, 1); }
  }
  c.restore();
}
/** Farbtopf für den Knopf */
export const potHtml = (v: number): string => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="${ATLAS_INK[v]}" stroke="#f4ead2" stroke-width="1.5"/>${['', '<path d="M5.5 16 10 8l2.6 4 1.9-2.4L18.5 16z" fill="#fff8e2" stroke="none"/>', '<path d="M5.5 10.5q3-3 6.5 0t6.5 0M5.5 15q3-3 6.5 0t6.5 0" fill="none" stroke="#fff8e2" stroke-width="1.8"/>', '<path d="m12 5.5 1.9 4.200 4.600.5-3.400 3.100.9 4.5-4-2.300-4 2.300.9-4.5-3.400-3.100 4.600-.5z" fill="#fff8e2" stroke="none"/>'][v]}</svg>`;
export function atlasCard(c: WinCtx): string {
  const { s, esc } = c, x = s.atlas!, going = atlasBegun(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('atlas', 'play:atlas')}<b>${esc(say('alt_t'))}</b><p>${esc(say('alt_in'))}</p><div class="aims"><button data-a="film" data-v="${ATLAS_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'alt_on' : 'alt_go'))}<small>${esc(say('alt_go_s', { a: ATLAS_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'atlas', at: null, ink: 1 }))}">${esc(say('alt_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
