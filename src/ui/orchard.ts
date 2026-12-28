// Die Obstwand im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): acht mal fünf Fächer.
// Obst rutscht nach unten und fliegt in den Korb, beim zweiten Mal steigen Luftballons unters Zeltdach und fliegen davon.

import { FRUIT_H, FRUIT_STAB, FRUIT_W, fruitGroup, type FruitWall } from '../sim/orchard';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ORCHARD_FILM = 174; // Platz in FILMS (main.ts)
/** wall: Stand nach dem Zug, was: davor (für das Rutschen), tip: leuchtende Fächer */
export interface OrchardShot { /** 1: Luftballons */ kit?: number; what: 'scene' | 'play' | 'done' | 'end'; wall?: FruitWall; was?: FruitWall; tip?: readonly number[]; n?: number }
const A = 60, B = 57, X0 = 260, Y0 = 84, INK = '#2a2430';
const px = (i: number): number => X0 + (i % FRUIT_W) * A + A / 2, py = (i: number, kit?: number): number => { const r = Math.floor(i / FRUIT_W); return Y0 + (kit ? r : FRUIT_H - 1 - r) * B + B / 2; };
export function orchardSpot(i: number, kit?: number): readonly [number, number, number, number] { return [px(i) - A / 2 + 1, py(i, kit) - B / 2 + 1, A - 2, B - 2]; }
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
const TINT = ['216,64,60', '244,200,58', '122,80,176', '120,180,70', '240,140,60'], AIR = ['224,80,72', '72,150,220', '246,204,70', '90,184,120', '232,120,180'];
function fruit(c: Ctx, kind: number, x: number, y: number, k: number, a = 0): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const leaf = (u: number, v: number, r: number): void => oval(c, '#5a9a48', u, v, 7, 3.6, r);
  if (kind === 0) { oval(c, '#c8342e', -6, 2, 14, 17); oval(c, '#d8403c', 6, 2, 14, 17); oval(c, '#e8685c', -9, -4, 4, 6, 0.4); line(c, '#6a4428', 3.4, 0, -12, 2, -21); leaf(9, -19, -0.4); }
  else if (kind === 1) { oval(c, '#e8b824', 0, 1, 21, 14.5, -0.35); oval(c, '#f6d244', -1, -1, 19, 12.5, -0.35); oval(c, '#e8b824', 19, -7, 5, 4, -0.35); oval(c, '#fff2a8', -7, -4, 6, 3, -0.35); leaf(-15, -10, 0.5); }
  else if (kind === 2) { for (const [u, v] of [[-11, -6], [0, -8], [11, -6], [-6, 3], [6, 3], [0, 13]]) { oval(c, '#5a3a94', u, v, 7.6); oval(c, '#8a62c8', u - 1.6, v - 2, 3); } line(c, '#6a4428', 3, 0, -13, 1, -21); leaf(9, -17, -0.2); }
  else if (kind === 3) { oval(c, '#84b840', 0, 7, 15.5, 14.5); oval(c, '#84b840', 0, -6, 9, 12); oval(c, '#a4d05c', -5, 5, 5, 8, 0.2); line(c, '#6a4428', 3.2, 0, -16, 3, -23); leaf(10, -20, -0.3); }
  else { oval(c, '#e8822c', 0, 1, 18); oval(c, '#f69c48', -3, -2, 14); for (const [u, v] of [[-6, 6], [5, -4], [8, 6], [-1, -8]]) oval(c, 'rgba(180,90,20,.45)', u, v, 1.3); leaf(5, -17, -0.3); oval(c, '#6a4428', 0, -16, 2.4); }
  c.restore();
}
function balloon(c: Ctx, kind: number, x: number, y: number, k: number, a = 0): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const f = `rgb(${AIR[kind]})`; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 17); c.quadraticCurveTo(6, 22, 0, 28); c.stroke(); poly(c, f, -4, 20, 4, 20, 0, 14);
  if (kind === 0) oval(c, f, 0, -2, 17, 19); else if (kind === 1) { oval(c, f, 0, -2, 11, 20); oval(c, `rgba(255,255,255,.35)`, 0, -8, 10.4, 2.4); oval(c, `rgba(255,255,255,.35)`, 0, 3, 10.4, 2.4); }
  else if (kind === 2) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 21, q = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(r * Math.cos(q), -2 + r * Math.sin(q)); } c.lineJoin = 'round'; c.fill(); c.strokeStyle = f; c.lineWidth = 5; c.closePath(); c.stroke(); }
  else if (kind === 3) { oval(c, f, 0, 2, 15.5, 15); oval(c, f, -7, -15, 4.8, 10, -0.2); oval(c, f, 7, -15, 4.8, 10, 0.2); for (const d of [-5, 5]) oval(c, INK, d, 0, 1.8); oval(c, INK, 0, 5, 2.2, 1.5); }
  else { c.fillStyle = f; c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-30, -2, -15, -27, 0, -11); c.bezierCurveTo(15, -27, 30, -2, 0, 17); c.fill(); }
  oval(c, 'rgba(255,255,255,.6)', -7, kind === 3 ? -3 : -9, 3, 5, 0.5); c.restore();
}
function land(c: Ctx, kit: number | undefined, t: number): void {
  if (kit) {
    box(c, '#fff0d0', -60, -60, 1120, 820, 0); for (let i = 0; i < 13; i++) poly(c, i % 2 ? '#f0705c' : '#fff4e2', 500, -260, -260 + i * 118, 470, -142 + i * 118, 470); c.fillStyle = 'rgba(255,220,150,.28)'; c.fillRect(-60, -60, 1120, 540); box(c, '#a8c878', -60, 400, 1120, 400, 0); for (let i = 0; i < 15; i++) { const x = -40 + i * 76; poly(c, ['#e0584a', '#f4c83a', '#4a9ad0', '#5ab080'][i % 4], x - 17, 36 + 10 * Math.sin(i), x + 17, 36 + 10 * Math.sin(i + 1), x + 2 * Math.sin(t * 2 + i), 68 + 10 * Math.sin(i)); }
    box(c, 'rgba(120,60,50,.22)', X0 - 14, Y0 - 12, FRUIT_W * A + 28, FRUIT_H * B + 22, 18); box(c, 'rgba(255,255,255,.42)', X0 - 8, Y0 - 6, FRUIT_W * A + 16, FRUIT_H * B + 10, 14);
  } else {
    const g = c.createLinearGradient(0, -60, 0, 330); g.addColorStop(0, '#8ac4e0'); g.addColorStop(1, '#f8e4b8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 400); for (const [x, y] of [[90, 40], [860, 60], [700, 20]]) for (const d of [-30, 0, 30]) oval(c, 'rgba(255,255,255,.7)', x + d + 5 * Math.sin(t * 0.3), y, 34, 15); for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#a8bc62' : '#c4c870', i * 210 - 40, 330, 180, 70); box(c, '#b8a860', -60, 330, 1120, 460, 0);
    for (const x of [60, 150, 850, 940]) { line(c, '#7a5434', 13, x, 330, x, 230); oval(c, '#6a9a4a', x, 196, 50, 46); oval(c, '#7fb05a', x - 14, 182, 30, 26); for (let i = 0; i < 5; i++) oval(c, '#d8403c', x - 30 + ((i * 29) % 62), 176 + ((i * 17) % 44), 5); } for (let i = 0; i < 40; i++) line(c, 'rgba(110,100,40,.4)', 2, (i * 263) % 1000, 350 + ((i * 97) % 280), ((i * 263) % 1000) + 3, 341 + ((i * 97) % 280));
    box(c, '#6e4424', X0 - 20, Y0 - 16, FRUIT_W * A + 40, FRUIT_H * B + 34, 8); box(c, '#8a5a34', X0 - 13, Y0 - 10, FRUIT_W * A + 26, FRUIT_H * B + 20, 5); box(c, '#f0dcb0', X0 - 4, Y0 - 3, FRUIT_W * A + 8, FRUIT_H * B + 6, 4); for (let r = 1; r < FRUIT_H; r++) box(c, 'rgba(150,100,50,.28)', X0 - 4, Y0 + r * B - 2, FRUIT_W * A + 8, 3, 0); poly(c, '#d8483a', X0 - 40, Y0 - 12, X0 + FRUIT_W * A + 40, Y0 - 12, X0 + FRUIT_W * A + 12, Y0 - 46, X0 - 12, Y0 - 46); for (let i = 0; i < 9; i += 2) poly(c, '#fff4e0', X0 - 40 + i * 62.2, Y0 - 12, X0 + 22 + i * 62.2, Y0 - 12, X0 + 44 + i * 56, Y0 - 46, X0 - 12 + i * 56, Y0 - 46);
  }
}
const DX = 790, DY = 326; // der Korb rechts
function board(c: Ctx, s: OrchardShot, t: number, b: number): void {
  const kit = s.kit, wall = s.wall ?? [], was = s.was, tint = kit ? AIR : TINT, draw = kit ? balloon : fruit, from = new Map<number, number>(); was?.forEach((f, i) => { if (f) from.set(f.id, i); }); const e = was ? ease(b, 0.1, 0.5) : 1, still = !was || b > 0.45, seen = new Set<number>();
  // Was zusammengehört, liegt auf einem gemeinsamen farbigen Fleck
  if (still) wall.forEach((f, i) => { if (!f || seen.has(i)) return; const g = fruitGroup(wall, i); g.forEach((q) => seen.add(q)); if (g.length < 2) return; const set = new Set(g); c.fillStyle = `rgba(${tint[f.kind]},.3)`; for (const q of g) { const [x, y, w, h] = orchardSpot(q, kit); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 14); c.fill(); if (set.has(q + 1) && q % FRUIT_W < FRUIT_W - 1) c.fillRect(x + w - 12, y + 9, 26, h - 18); if (set.has(q + FRUIT_W)) c.fillRect(x + 9, kit ? y + h - 12 : y - 14, w - 18, 26); } });
  for (const q of s.tip ?? []) { const [x, y, w, h] = orchardSpot(q, kit); c.strokeStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(t * 6)})`; c.lineWidth = 5; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 14); c.stroke(); }
  wall.forEach((f, i) => { if (!f) return; const o = from.get(f.id) ?? i, x = px(o) + (px(i) - px(o)) * e, y = py(o, kit) + (py(i, kit) - py(o, kit)) * e, sway = kit ? 0.07 * Math.sin(t * 1.7 + f.id) : 0; draw(c, f.kind, x, y - (kit ? 2 : 0), 1.12, sway); });
  if (was) { const here = new Set(wall.map((f) => f?.id)); let k = 0; was.forEach((f, i) => { if (!f || here.has(f.id)) return; const u = Math.min(1, Math.max(0, (b - k++ * 0.035) / 0.62)); if (u >= 1) return; const x = px(i), y = py(i, kit); if (kit) draw(c, f.kind, x + 30 * Math.sin(u * 5 + i), y - 420 * u * u, 1.12 + 0.2 * u, 0.3 * Math.sin(u * 7 + i)); else draw(c, f.kind, x + (DX - x) * u, y + (DY - y) * u - 150 * Math.sin(u * Math.PI), 1.12 - 0.34 * u, u * 6); }); }
}
function basket(c: Ctx, n: number): void { for (let i = 0; i < Math.min(9, Math.ceil(n / 4)); i++) fruit(c, i % 5, DX - 28 + (i % 4) * 19, DY + 12 - Math.floor(i / 4) * 15, 0.8, i); poly(c, '#a8703a', DX - 48, DY + 14, DX + 48, DY + 14, DX + 36, DY + 68, DX - 36, DY + 68); for (let r = 0; r < 3; r++) line(c, '#c8904e', 5, DX - 44 + r * 4, DY + 24 + r * 16, DX + 44 - r * 4, DY + 24 + r * 16); box(c, '#8a5a2c', DX - 52, DY + 8, 104, 10, 5); }
function folk(c: Ctx, s: OrchardShot, t: number, b: number, joy: number): void {
  const pop = !!s.was && b < 0.8, up = (on: boolean): number => (on ? 0.85 + 0.15 * Math.sin(t * 8) : 0.12 + 0.06 * Math.sin(t * 2)); figure(c, 204, 396, 1.42, { coat: s.kit ? '#4a7ac0' : '#5a8a4a', skin: '#e8b890', hair: '#5a3a24', up: up(pop || joy > 0), mood: joy < 0 ? 'oh' : 'glad', i: 0, hat: s.kit ? undefined : '#f0d890' });
  figure(c, s.kit ? 796 : 846, 396, s.kit ? 1.05 : 1.42, { coat: s.kit ? '#e0705c' : '#c8703a', skin: '#a86c48', hair: '#2a1c18', up: up((pop && !!s.kit) || joy > 0), mood: joy < 0 ? 'oh' : 'glad', i: 1 }); if (!s.kit) basket(c, 40 - (s.wall ?? []).filter(Boolean).length);
}
/** Ausgedachter Stand für das Eröffnungsbild */
const SHOW = [0, 0, 1, 3, 3, 4, 2, 2, 0, 1, 1, 3, 4, 4, 2, 0, 3, 1, 2, 2, 4, 0, 0, 1, 3, 3, 2, 1, 1, 0, 4, 1, 4, 3, 0, 1, 2, 2, 4, 4];
export const SHOW_WALL: FruitWall = SHOW.map((kind, id) => ({ id, kind }));
export function drawOrchard(c: Ctx, s: OrchardShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit, draw = kit ? balloon : fruit; land(c, kit, t);
  if (s.what === 'end') {
    const n = s.n ?? 1; folk(c, { ...s, wall: [] }, t, 9, n > 1 ? 1 : 0); glow(c, 'rgba(255,240,180,.55)', 500, 250, 230); for (let i = 0; i < 5 + n * 5; i++) { const a = i * 2.4, r = 24 + i * 8.6; draw(c, i % 5, 500 + r * Math.cos(a), 240 + r * 0.52 * Math.sin(a) + 5 * Math.sin(t * 2 + i), 1.5, 0.15 * Math.sin(t + i)); }
    for (let i = 0; i < 12 * n; i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 390 * u - 20, 7, 10, 1); }
  } else { const q = s.what === 'scene' ? { ...s, wall: SHOW_WALL } : s; board(c, q, t, b); folk(c, q, t, b, s.what === 'done' ? ((s.wall ?? []).filter(Boolean).length < 9 ? 1 : -1) : 0); }
  c.restore();
}
export function orchardCard(c: WinCtx): string {
  const { s, esc } = c, x = s.orchard!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'airtent' : 'orchard', 'play:orchard')}<b>${esc(say('obw_t' + k))}</b><p>${esc(say('obw_in' + k))}</p><div class="aims"><button data-a="film" data-v="${ORCHARD_FILM}">${c.icon('Play')}<span>${esc(say('obw_go' + k))}<small>${esc(say('obw_go_s' + k, { a: FRUIT_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'orchard', left: null }))}">${esc(say('obw_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
