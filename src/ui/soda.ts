// Limonadenstand am Strand: sechs Gläser mit Schichten (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { SODA_FILL, SODA_GLASS, SODA_STAB, sodaNow, type SodaGlasses } from '../sim/soda';
import { topicHtml } from './art';
import { t } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SODA_FILM = 61; // Platz in FILMS (main.ts)
/** log: alle Züge bis jetzt; pour: der letzte läuft gerade; pick: angehobenes Glas; sure: alles fertig */
export interface SodaShot { what: 'beach' | 'bar' | 'end'; seed?: number; log?: readonly (readonly [number, number])[]; pour?: boolean; pick?: number; ask?: boolean; sure?: boolean; n?: number }
const CW = 95, X0 = 500 - 3 * CW, X1 = 500 - 3 * 69, FLOOR = 378, LAYER = 42, W = 56, SORT = [['#f7d23c', '#fff0a0'], ['#e8495a', '#ff9aa4'], ['#5cb85a', '#a8e6a0'], ['#8a5fd0', '#c8aef2']] as const;
export const sodaSpot = (i: number): [number, number, number, number] => [X0 + i * CW + 3, FLOOR - 176, CW - 6, 190];
/** Zeichen je Sorte, damit Farben allein nicht entscheiden: Zitrone, Erdbeere, Minze, Traube */
function fruit(c: Ctx, k: number, x: number, y: number, r: number): void {
  if (k === 0) { oval(c, '#fffbe0', x, y, r); oval(c, '#f2b80e', x, y, r * 0.8); for (let i = 0; i < 6; i++) line(c, '#fffbe0', r * 0.14, x, y, x + r * 0.72 * Math.cos(i * 1.047), y + r * 0.72 * Math.sin(i * 1.047)); }
  else if (k === 1) { c.fillStyle = '#c81e32'; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x - r * 1.3, y - r * 0.1, x - r * 0.6, y - r * 0.6); c.quadraticCurveTo(x, y - r * 0.9, x + r * 0.6, y - r * 0.6); c.quadraticCurveTo(x + r * 1.3, y - r * 0.1, x, y + r); c.fill(); for (const [a, b] of [[-0.35, -0.1], [0.35, -0.1], [0, 0.3]]) oval(c, '#ffe9a0', x + a * r, y + b * r, r * 0.09, r * 0.14); for (const v of [-0.4, 0, 0.4]) oval(c, '#eaffdf', x + v * r, y - r * 0.72, r * 0.3, r * 0.15, v); }
  else if (k === 2) { for (const d of [-1, 1]) { oval(c, '#1f7a3a', x + d * r * 0.42, y - r * 0.05, r * 0.42, r * 0.8, d * 0.55); line(c, '#c8f2c0', r * 0.1, x + d * r * 0.12, y + r * 0.5, x + d * r * 0.68, y - r * 0.5); } }
  else for (const [a, b] of [[-0.55, -0.35], [0, -0.4], [0.55, -0.35], [-0.28, 0.12], [0.28, 0.12], [0, 0.6]]) { oval(c, '#4c2a90', x + a * r, y + b * r, r * 0.34); oval(c, '#d9c6ff', x + a * r - r * 0.1, y + b * r - r * 0.1, r * 0.09); }
}
/** Glas mit Schichten; Ursprung unten in der Mitte. part: Füllhöhe der obersten Schichten 0 bis 1 */
function glass(c: Ctx, x: number, y: number, k: number, l: readonly number[], t: number, tilt = 0, top = l.length, straw = false): void {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); const h = LAYER * SODA_FILL + 18, w = W / 2; oval(c, 'rgba(90,60,20,.22)', 2, 2, w + 5, 6);
  c.save(); c.beginPath(); c.moveTo(-w, -h); c.lineTo(w, -h); c.lineTo(w - 4, -2); c.lineTo(-w + 4, -2); c.closePath(); c.fillStyle = 'rgba(255,255,255,.42)'; c.fill(); c.clip();
  l.forEach((q, i) => { const v = Math.min(1, Math.max(0, top - i)); if (!v) return; const a = -4 - i * LAYER, u = a - LAYER * v; box(c, SORT[q][0], -w - 3, u, W + 6, LAYER * v + 1, 0); if (l[i + 1] !== q || top <= i + 1) box(c, SORT[q][1], -w - 3, u, W + 6, 4, 0); });
  l.forEach((q, i) => { if (top >= i + 0.9) fruit(c, q, 0, -4 - (i + 0.5) * LAYER, 13); }); if (l.length) for (let i = 0; i < 4; i++) { const z = (t * 0.3 + i * 0.27) % 1, u = 6 + z * (top * LAYER - 10); if (u > 4 && u < top * LAYER - 4) oval(c, 'rgba(255,255,255,.55)', -18 + i * 12, -4 - u, 2); } c.restore();
  if (straw) { line(c, '#e8495a', 5, 8, -h + 26, 20, -h - 24, 34, -h - 30); }
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-w, -h); c.lineTo(-w + 4, -2); c.lineTo(w - 4, -2); c.lineTo(w, -h); c.stroke(); line(c, 'rgba(255,255,255,.6)', 4, -w + 9, -h + 14, -w + 11, -20); c.restore();
}
function beach(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 230); g.addColorStop(0, '#4fb4ec'); g.addColorStop(1, '#cdeffb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 320); glow(c, 'rgba(255,248,200,.95)', 250, 90, 130); oval(c, '#fff3b0', 250, 90, 34);
  c.fillStyle = '#2f9fc8'; c.fillRect(-60, 214, 1120, 90); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = ((i * 96 + r * 40 + t * (8 + r * 4)) % 1140) - 70, y = 230 + r * 20; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 12, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  const bx = 640 + 30 * Math.sin(t * 0.15), by = 216 + 2 * Math.sin(t * 1.4); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx, by - 8); c.lineTo(bx, by - 66); c.lineTo(bx + 40, by - 8); c.fill(); c.fillStyle = '#e8495a'; c.beginPath(); c.moveTo(bx - 5, by - 8); c.lineTo(bx - 5, by - 52); c.lineTo(bx - 28, by - 8); c.fill(); c.fillStyle = '#8a4b2a'; c.beginPath(); c.moveTo(bx - 34, by - 4); c.lineTo(bx + 44, by - 4); c.lineTo(bx + 30, by + 10); c.lineTo(bx - 22, by + 10); c.fill();
  c.fillStyle = '#f2d998'; c.beginPath(); c.moveTo(-60, 292); for (let i = 0; i <= 14; i++) c.lineTo(-60 + i * 80, 288 + 6 * Math.sin(i * 1.3 + t * 0.8)); c.lineTo(1060, 780); c.lineTo(-60, 780); c.fill(); for (let i = 0; i < 50; i++) oval(c, 'rgba(190,140,60,.35)', (i * 197) % 1040, 312 + ((i * 83) % 380), 2.4, 1.6);
  for (const [x, a] of [[92, '#e8495a'], [914, '#f7b52c']] as const) { line(c, '#fff', 7, x, 402, x, 176); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : a; c.beginPath(); c.moveTo(x, 150); c.lineTo(x - 108 + i * 36, 214); c.quadraticCurveTo(x - 90 + i * 36, 204, x - 72 + i * 36, 214); c.fill(); } oval(c, a, x, 150, 7); }
}
function bar(c: Ctx, s: SodaShot, t: number, b: number): void {
  const log = s.log ?? [], seed = s.seed ?? 1, now = sodaNow(seed, log), was = s.pour && log.length ? sodaNow(seed, log.slice(0, -1)) : now, x0 = s.ask ? X0 : X1, w = s.ask ? CW : 69, k = s.ask ? 1 : 0.88, mid = (i: number): number => x0 + (i + 0.5) * w;
  box(c, '#a8703a', x0 - 26, FLOOR + 2, w * SODA_GLASS + 52, 300, 6); box(c, '#d9a05a', x0 - 34, FLOOR - 4, w * SODA_GLASS + 68, 18, 6); for (let i = 0; i < 6; i++) line(c, 'rgba(90,50,20,.3)', 3, x0 - 20, FLOOR + 44 + i * 36, x0 + w * SODA_GLASS + 20, FLOOR + 44 + i * 36);
  const go = s.pour && b < 1.1 ? log.at(-1) : undefined, draw = (i: number, l: SodaGlasses): void => { const full = now[i].length === SODA_FILL && now[i].every((q) => q === now[i][0]) && !go; if (full) glow(c, 'rgba(255,250,190,.85)', mid(i), FLOOR - 70, 74); glass(c, mid(i), FLOOR - 4 - (s.pick === i ? 26 + 2 * Math.sin(t * 5) : 0), k, l[i], t + i, 0, l[i].length, full); };
  now.forEach((_, i) => { if (!go || !go.includes(i)) draw(i, now); });
  if (go) {
    const [a, d] = go, n = was[a].length - now[a].length, flow = ease(b, 0.35, 0.85), side = mid(d) > mid(a) ? 1 : -1, m = ease(b, 0, 0.32) * (1 - ease(b, 0.88, 1.1)), X = mid(a) + (mid(d) - side * 74 * k - mid(a)) * m, Y = FLOOR - 4 - 128 * k * m, kind = now[d].at(-1)!;
    glass(c, mid(d), FLOOR - 4, k, now[d], t + d, 0, was[d].length + n * flow); if (flow > 0 && flow < 1) { const top = FLOOR - 8 - (was[d].length + n * flow) * LAYER * k; line(c, SORT[kind][0], 9 * k, mid(d) - side * 4, Y - 60 * k, mid(d), top); }
    glass(c, X, Y, k, was[a], t + a, side * 1.12 * m, was[a].length - n * flow);
  }
  if (s.sure) for (let i = 0; i < 30; i++) { const q = (t * 0.25 + i * 0.137) % 1; box(c, SORT[i % 4][0], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 480 * q, 8, 11, 2); }
}
export function drawSoda(c: Ctx, s: SodaShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; beach(c, t);
  if (s.what === 'bar') bar(c, s, t, b);
  else {
    const end = s.what === 'end', n = end ? 6 : 4; for (let i = 0; i < n; i++) child(c, 500 + (i - (n - 1) / 2) * (end ? 78 : 96), end ? 340 : 336, 1.35, i, t, end ? 'glad' : i % 2 ? 'oh' : 'ask');
    for (const x of [322, 678]) line(c, '#a8703a', 9, x, 400, x, 160); box(c, '#fff6dc', 312, 120, 376, 50, 8); for (let i = 0; i < 4; i++) fruit(c, i, 356 + i * 96, 145, 17);
    box(c, '#a8703a', 310, 376, 380, 300, 6); box(c, '#d9a05a', 298, 366, 404, 18, 6); const mixed = [[0, 1, 2], [3, 0, 1], [2, 3, 0], [1, 2, 3]], pure = [0, 1, 2, 3].map((q) => [q, q, q]); (end ? pure : mixed).forEach((l, i) => glass(c, 356 + i * 96, 368, 0.62, l, t + i, 0, 3, end));
    if (end && (s.n ?? 3) > 1) for (let i = 0; i < 40; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, SORT[i % 4][0], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 580 * q, 8, 11, 2); }
  }
  c.restore();
}
export function sodaCard(c: WinCtx): string {
  const { s, esc } = c, x = s.soda!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('lemonade', 'play:soda')}<b>${esc(t('ls_t'))}</b><p>${esc(t('ls_in'))}</p><div class="aims"><button data-a="film" data-v="${SODA_FILM}">${c.icon('Play')}<span>${esc(t(x.log.length ? 'ls_on' : 'ls_go'))}<small>${esc(t('ls_go_s', { a: SODA_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'soda', a: -1 }))}">${esc(t('ls_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
