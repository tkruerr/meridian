// Mondlandung: Mondberge, Landeplatz und Fähre auf einem Raster aus 9 mal 6 Feldern (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { LAND_STAB, LAND_W, landFloor, type LandMove } from '../sim/lander';
import type { Lander } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LAND_FILM = 27; // Platz in FILMS (main.ts)
/** moves: Felder zur Wahl; from: woher die Fähre gerade fliegt, at: mit welchem Zug; end: n Sterne */
export interface LandShot { x: Pick<Lander, 'rock' | 'pad' | 'x' | 'y' | 'vx' | 'vy' | 'way'>; what: 'aim' | 'fly' | 'end'; moves?: readonly LandMove[]; from?: readonly [number, number]; at?: number; n?: number; color: readonly number[] }
const CW = 64, CH = 52, X0 = 212, Y0 = 62, INK = '#05070d', GOLD = '#ffd36b', GREEN = '#7fe08a', RED = '#ff7a5c';
/** Fläche eines Feldes im Bild, zum Antippen. */
export const landSpot = (x: number, y: number): [number, number, number, number] => [X0 + x * CW, Y0 + y * CH, CW, CH];
const mid = (x: number, y: number): [number, number] => [X0 + x * CW + CW / 2, Y0 + y * CH + CH / 2];

function craft(c: Ctx, x: number, y: number, t: number, jet: number, side: number, tilt: number): void { // Mitte des Feldes, Füße 26 tiefer
  c.save(); c.translate(x, y + 24); c.rotate(tilt); const f = 1 + 0.18 * Math.sin(t * 40);
  if (jet) { glow(c, 'rgba(255,170,70,.6)', 0, 6, 30 + 12 * jet); for (const [w, h, k] of [[8, 17, '#ff9a3c'], [4.6, 11, '#fff2b0']] as const) { c.fillStyle = k; c.beginPath(); c.moveTo(-w, -8); c.quadraticCurveTo(-w * 0.6, h * jet * 0.7 * f, 0, h * jet * f); c.quadraticCurveTo(w * 0.6, h * jet * 0.7 * f, w, -8); c.fill(); } }
  if (side) { c.fillStyle = '#9fe0ff'; c.beginPath(); c.moveTo(-side * 16, -30); c.lineTo(-side * (34 + 5 * f), -36); c.lineTo(-side * (34 + 5 * f), -24); c.fill(); }
  for (const d of [-1, 1]) { line(c, '#c9a24a', 3.4, d * 10, -16, d * 21, -2); line(c, '#8a93a6', 2.4, d * 13, -8, d * 4, -10); line(c, '#c9a24a', 4, d * 16, -1, d * 26, -1); }
  box(c, '#d9a82e', -16, -22, 32, 14, 3); box(c, '#b8862a', -16, -13, 32, 5, 2); c.fillStyle = '#5a6272'; c.beginPath(); c.moveTo(-6, -9); c.lineTo(6, -9); c.lineTo(9, -3); c.lineTo(-9, -3); c.fill();
  c.fillStyle = '#e4e8f0'; c.beginPath(); c.moveTo(-14, -21); c.lineTo(-16, -34); c.lineTo(-8, -45); c.lineTo(8, -45); c.lineTo(16, -34); c.lineTo(14, -21); c.fill(); c.fillStyle = '#b4bccc'; c.beginPath(); c.moveTo(4, -21); c.lineTo(5, -45); c.lineTo(8, -45); c.lineTo(16, -34); c.lineTo(14, -21); c.fill(); oval(c, '#1d3a5c', -4, -34, 6.4); oval(c, '#8fd0f0', -5, -35, 3.6); line(c, '#b4bccc', 2, 6, -45, 9, -53); oval(c, t % 1 < 0.5 ? '#ff5a4a' : '#7a2a26', 9, -54, 2.4);
  c.restore();
}
function astro(c: Ctx, x: number, y: number, t: number, own: string, glad: boolean): void {
  const hop = glad ? 12 * Math.abs(Math.sin(t * 2.6)) : 0; c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.35)', 0, 1, 15, 4);
  line(c, '#e8ecf4', 3, 26, 2, 26, -62); c.fillStyle = own; c.beginPath(); c.moveTo(27, -62); c.quadraticCurveTo(44, -66 + 2 * Math.sin(t * 3), 62, -61); c.lineTo(62, -39); c.quadraticCurveTo(44, -44 + 2 * Math.sin(t * 3), 27, -40); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.6; c.stroke();
  c.translate(0, -hop); box(c, '#aeb6c6', -15, -44, 9, 24, 3); for (const d of [-5, 5]) { line(c, '#f2f4f8', 9, d, -18, d + (d > 0 ? 1 : -1), -4); box(c, '#8a93a6', d - 6, -6, 12, 7, 2); } box(c, '#f2f4f8', -11, -43, 22, 28, 7); box(c, own, -5, -34, 10, 7, 1); line(c, '#f2f4f8', 8, 9, -37, 24, -34 - 4 * hop * 0.2); line(c, '#f2f4f8', 8, -9, -37, -20, glad ? -56 : -26); oval(c, '#f2f4f8', 0, -54, 14, 14); oval(c, '#c98a2e', 1, -54, 10, 9); oval(c, 'rgba(255,240,190,.9)', -2, -58, 3.4, 2.2); c.restore();
}
export function drawLander(c: Ctx, s: LandShot, t: number, b: number): void {
  const x = s.x, end = s.what === 'end', n = s.n ?? 0, own = `rgb(${s.color[0]},${s.color[1]},${s.color[2]})`, floor = (i: number): number => Y0 + (landFloor(x, Math.max(0, Math.min(LAND_W - 1, i))) + 1) * CH; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, INK); g.addColorStop(1, '#16203a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 780);
  for (let i = 0; i < 120; i++) oval(c, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 1.2 + i * 1.7)})`, (i * 173) % 1080 - 40, (i * 67) % 340, i % 7 ? 1.1 : 1.9);
  { const ex = (x.way[0]?.[0] ?? x.x) > LAND_W / 2 ? 330 : 670; glow(c, 'rgba(90,170,255,.35)', ex, 112, 86); c.save(); c.beginPath(); c.arc(ex, 112, 40, 0, 7); c.clip(); oval(c, '#2f7fc8', ex, 112, 40); for (const [a, d, w, h] of [[-20, -14, 20, 13], [12, 6, 17, 20], [-12, 22, 12, 9], [26, -22, 14, 8]]) oval(c, '#5fae5c', ex + a + 3 * Math.sin(t * 0.1), 112 + d, w, h); for (const [a, d, w] of [[-10, -4, 24], [14, -26, 18], [4, 24, 26]]) oval(c, 'rgba(255,255,255,.75)', ex + a + 5 * Math.sin(t * 0.16 + a), 112 + d, w, 3.4); oval(c, 'rgba(3,8,22,.5)', ex + 22, 126, 40); c.restore(); }
  // Berge: hinten dunkel, vorn genau auf den Feldern
  c.fillStyle = '#39425a'; c.beginPath(); c.moveTo(-60, 720); for (let i = 0; i <= 28; i++) c.lineTo(-60 + i * 42, 296 + 34 * Math.sin(i * 1.3) + 18 * Math.sin(i * 2.9)); c.lineTo(1060, 720); c.fill();
  const rim = (): void => { c.beginPath(); c.moveTo(-60, 720); c.lineTo(-60, floor(0) + 14); c.lineTo(150, floor(0) + 6); for (let i = 0; i < LAND_W; i++) { const a = X0 + i * CW, y = floor(i); c.lineTo(a + 9, y); c.lineTo(a + CW - 9, y); } c.lineTo(850, floor(LAND_W - 1) + 6); c.lineTo(1060, floor(LAND_W - 1) + 16); c.lineTo(1060, 720); c.closePath(); };
  rim(); const m = c.createLinearGradient(0, 200, 0, 560); m.addColorStop(0, '#c3c8d2'); m.addColorStop(1, '#6a7184'); c.fillStyle = m; c.fill(); c.save(); rim(); c.clip(); for (let i = 0; i < 26; i++) { const a = (i * 157) % 1100 - 40, d = 330 + ((i * 71) % 300), w = 12 + (i % 4) * 8; oval(c, 'rgba(60,68,88,.32)', a, d, w, w * 0.42); oval(c, 'rgba(235,240,250,.25)', a + 2, d + 3, w * 0.8, w * 0.28); } c.restore(); c.strokeStyle = '#eef1f7'; c.lineWidth = 3; rim(); c.stroke();
  // Landeplatz mit Blinklichtern
  { const [px] = mid(x.pad, 0), y = floor(x.pad); glow(c, `rgba(127,224,138,${0.3 + 0.15 * Math.sin(t * 4)})`, px, y - 8, 54); box(c, '#2f3a4e', px - 26, y - 3, 52, 7, 2); for (let i = 0; i < 5; i++) box(c, i % 2 ? '#fff' : GREEN, px - 25 + i * 10, y - 2, 10, 4, 0); for (const d of [-1, 1]) { line(c, '#aeb6c6', 2.6, px + d * 29, y, px + d * 29, y - 12); oval(c, (t * 1.6 + (d > 0 ? 0.5 : 0)) % 1 < 0.5 ? GREEN : '#2f6a3a', px + d * 29, y - 14, 4); } }
  // Spur und Ort der Fähre
  const pts = [...x.way.map(([a, d]) => mid(a, d)), ...(s.what === 'aim' ? [mid(x.x, x.y)] : [])]; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.6; c.setLineDash([3, 8]); c.beginPath(); pts.forEach(([a, d], i) => (i ? c.lineTo(a, d) : c.moveTo(a, d))); c.stroke(); c.setLineDash([]); for (const [a, d] of pts) oval(c, 'rgba(255,255,255,.45)', a, d, 3);
  const [tx, ty] = mid(x.x, x.y), [fx, fy] = s.from ? mid(s.from[0], s.from[1]) : [tx, ty], u = s.what === 'fly' ? ease(b, 0, 0.85) : 1, px = fx + (tx - fx) * u, py = fy + (ty - fy) * u, on = s.what === 'fly' && b < 0.8 && s.at !== undefined;
  if (s.what === 'aim') {
    const [ax, ay] = [tx, ty]; for (const v of s.moves ?? []) {
      const [cx, cy] = mid(v.x, v.y), f = v.down === 3 ? GREEN : v.down === 2 ? GOLD : v.down ? RED : '#bfe3ff', p = 1 + 0.08 * Math.sin(t * 5 + v.at); if (v.x === x.x && v.y === x.y && !v.down) { c.strokeStyle = f; c.lineWidth = 2.6; c.setLineDash([5, 5]); c.beginPath(); c.arc(cx, cy, 36, 0, 7); c.stroke(); c.setLineDash([]); continue; }
      c.strokeStyle = 'rgba(191,227,255,.2)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(cx, cy); c.stroke(); oval(c, INK, cx, cy, 17 * p); c.strokeStyle = f; c.lineWidth = 3.6; c.beginPath(); c.arc(cx, cy, 15 * p, 0, 7); c.stroke();
      if (v.down) { line(c, f, 3.6, cx, cy - 7, cx, cy + 6); line(c, f, 3.6, cx - 5, cy + 1, cx, cy + 6, cx + 5, cy + 1); } else for (let i = 0; i < Math.max(1, v.cost); i++) { const a = cx + (i - (Math.max(1, v.cost) - 1) / 2) * 8; if (v.cost) { c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(a, cy - 7); c.quadraticCurveTo(a + 6, cy + 1, a, cy + 6); c.quadraticCurveTo(a - 6, cy + 1, a, cy - 7); c.fill(); } else oval(c, '#8fa4c0', a, cy, 3); }
    }
  }
  const tilt = end ? (n === 1 ? 0.42 : n === 2 && x.x !== x.pad ? 0.08 : 0) : s.what === 'fly' && s.at !== undefined ? 0.12 * ((s.at % 3) - 1) * Math.sin(Math.PI * u) : 0;
  if (end && b < 1.6) for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, r = (18 + 74 * ease(b, 0, 1.4)) * (0.5 + (i % 5) * 0.14); oval(c, `rgba(214,218,228,${0.5 * (1 - b / 1.6)})`, tx + d * r, ty + 25 - (i % 3) * 5, 7 + 9 * b, 4 + 5 * b); }
  craft(c, px, py, t, on ? [2, 1, 0][Math.floor(s.at! / 3)] : s.what === 'aim' ? 0.45 : 0, on ? (s.at! % 3) - 1 : 0, tilt);
  if (end && b > 0.9) { const rise = (d: number): number => (x.x + d < 0 || x.x + d >= LAND_W ? 99 : Math.abs(x.rock[x.x + d] - x.rock[x.x])), side = rise(-1) < rise(1) ? -1 : 1, i = Math.max(0, Math.min(LAND_W - 1, x.x + side)), q = ease(b, 0.9, 1.7), ax = tx + side * 54 * q, ay = ty + 26 + (floor(i) - (ty + 26)) * q; c.save(); c.globalAlpha = q; c.translate(ax, ay); c.scale(side, 1); astro(c, 0, 0, t, own, n > 1); c.restore(); }
  c.restore();
}
export function landCard(c: WinCtx): string {
  const { s, esc } = c, x = s.lander!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('space3', 'play:lander')}<b>${esc(t('lnd_t'))}</b><p>${esc(t('lnd_in'))}</p><div class="aims"><button data-a="film" data-v="${LAND_FILM}">${c.icon('Rocket')}<span>${esc(t(x.way.length ? 'lnd_on' : 'lnd_go'))}<small>${esc(t('lnd_go_s', { a: LAND_STAB[3] }))}</small></span></button></div>${x.way.length ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'lander', at: -1 }))}">${esc(t('lnd_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
