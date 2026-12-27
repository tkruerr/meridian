// Der Flughafen im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Abendhimmel mit
// kreisenden Flugzeugen, unter jedem die Tankanzeige in Minuten, unten die beleuchtete Bahn und rechts der Tower.

import { TOWER_LONG, TOWER_STAB, towerPlanes, towerSky } from '../sim/tower';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const TOWER_FILM = 90; // Platz in FILMS (main.ts)
/** ask: rufen; land: die letzte Maschine aus order landet gerade; n: Ergebnis am Ende */
export interface TowerShot { what: 'scene' | 'ask' | 'land' | 'end'; seed: number; round: number; order: readonly number[]; n?: number }
const PAINT = ['#c8503e', '#3f7a94', '#d8a038', '#5a8a5e', '#8a5a94'], RUN = 340;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
/** Flugzeug von der Seite, Nase rechts, Mitte des Rumpfs bei 0, 0 */
export function jet(c: Ctx, x: number, y: number, k: number, col: string, big: boolean, t: number, tilt = 0): void {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k * (big ? 1.32 : 1), k * (big ? 1.32 : 1));
  poly(c, col, -40, -4, -52, -30, -40, -30, -22, -8); poly(c, '#a8b0c4', -4, -2, -24, -22, -15, -22, 14, -2);
  c.fillStyle = '#e8e2d4'; c.beginPath(); c.moveTo(-46, -5); c.quadraticCurveTo(-20, -11, 22, -10); c.quadraticCurveTo(46, -8, 48, 1); c.quadraticCurveTo(44, 9, 18, 10); c.quadraticCurveTo(-20, 10, -46, -5); c.fill();
  if (big) { c.fillStyle = '#e8e2d4'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(12, -19, 28, -16); c.quadraticCurveTo(38, -14, 42, -6); c.fill(); for (let i = 0; i < 3; i++) box(c, '#f4c45a', 14 + i * 6, -14, 3.6, 3, 1); }
  line(c, col, 3, -34, 3, 38, 5); for (let i = 0; i < 7; i++) box(c, '#f4c45a', -22 + i * 8, -5, 4, 4, 1); poly(c, '#3a4c70', 36, -5, 42, -4, 45, -1, 37, -1);
  poly(c, '#8a93ac', 8, 2, -26, 22, -16, 23, 22, 4); oval(c, '#5a6280', -4, 15, 9, 4.5); if (big) oval(c, '#5a6280', 9, 11, 8, 4); if (Math.sin(t * 6 + x) > 0.4) glow(c, 'rgba(255,90,70,.9)', -46, -30, 9); c.restore();
}
const planeX = (i: number, n: number): number => 500 + (i - (n - 1) / 2) * (n > 4 ? 106 : 128), planeY = (i: number): number => 128 + (i % 2) * 74;
export const towerSpot = (i: number, n: number): readonly [number, number, number, number] => [planeX(i, n) - 53, planeY(i) - 48, 106, 122];
/** Tankanzeige: Zahl und Balken, rot, wenn es die letzte Minute ist */
function tank(c: Ctx, x: number, y: number, left: number, big: boolean): void {
  const hot = left <= 1, w = 76; box(c, 'rgba(12,18,38,.86)', x - w / 2, y, w, 36, 7); if (hot) { c.strokeStyle = '#f0705a'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(x - w / 2, y, w, 36, 7); c.stroke(); }
  c.fillStyle = hot ? '#ff9a80' : '#fff0cc'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.fillText(say('atc_min', { n: left }), x, y + 17); for (let i = 0; i < 8; i++) box(c, i < left ? (hot ? '#f0705a' : '#e6b93f') : 'rgba(255,255,255,.16)', x - 33 + i * 8.4, y + 23, 6.6, 7, 2);
  if (big) { box(c, 'rgba(12,18,38,.86)', x - 46, y + 39, 92, 18, 6); c.fillStyle = '#f4d67a'; c.font = '700 12px sans-serif'; c.fillText(say('atc_big', { n: TOWER_LONG }), x, y + 52); }
}
function field(c: Ctx, t: number): void {
  c.fillStyle = '#8ec5e8'; c.fillRect(-60, -60, 1120, 400); c.fillStyle = '#2c4038'; c.fillRect(-60, 296, 1120, 470); poly(c, '#22322e', -60, 298, 60, 276, 200, 290, 340, 272, 520, 288, 700, 270, 860, 286, 1060, 274, 1060, 300, -60, 300);
  box(c, '#3a3e4c', -60, RUN - 20, 1120, 44, 0); for (let i = 0; i < 16; i++) box(c, '#d8d2c0', -40 + i * 72, RUN, 36, 4, 1); for (let i = 0; i < 24; i++) for (const d of [-1, 1]) glow(c, i % 24 === Math.floor(t * 12) % 24 ? 'rgba(255,250,220,1)' : 'rgba(255,210,120,.75)', -50 + i * 48, RUN + 2 + d * 24, 7);
  box(c, '#8a8494', 806, 170, 34, 150, 3); poly(c, '#a8a2ae', 782, 128, 864, 128, 850, 172, 796, 172); poly(c, '#f4c878', 789, 134, 857, 134, 850, 158, 797, 158); for (const x of [806, 823, 840]) line(c, '#5a5668', 3, x, 134, x, 158); box(c, '#5a5668', 778, 118, 90, 11, 4); line(c, '#5a5668', 4, 823, 118, 823, 88); glow(c, `rgba(255,90,70,${0.5 + 0.5 * Math.sin(t * 4)})`, 823, 88, 12);
}
function sky(c: Ctx, s: TowerShot, t: number, b: number): void {
  const land = s.what === 'land', planes = towerPlanes(s.seed, s.round), n = planes.length, now = towerSky(planes, s.order), cur = land ? s.order[s.order.length - 1] : -1, old = land ? towerSky(planes, s.order.slice(0, -1)) : now, q = land ? ease(b, 0.5, 0.9) : 1; field(c, t);
  if (!now.open.length && !land) s.order.forEach((v, i) => jet(c, 500 + (i - (s.order.length - 1) / 2) * 98 - 260 * (1 - ease(b, 0, 0.9)), RUN - 14, 0.72, PAINT[(v + s.round) % 5], planes[v].big, t)); // alle stehen auf der Bahn
  planes.forEach((p, i) => {
    const x = planeX(i, n), y = planeY(i) + 6 * Math.sin(t * 1.4 + i * 2), gone = !old.open.includes(i); if (gone) return; const col = PAINT[(i + s.round) % 5];
    if (i === cur) { const u = Math.min(1, b / 1.7), v = 1 - (1 - u) * (1 - u), sx = x - 40, ex = 1080, px = u < 0.28 ? x + (sx - 60 - x) * (u / 0.28) : sx - 60 + (ex - sx + 60) * ((u - 0.28) / 0.72), py = y + (RUN - 14 - y) * Math.min(1, v * 1.35); jet(c, px, py, 0.9, col, p.big, t, py < RUN - 16 ? 0.1 : 0); if (py >= RUN - 16 && u < 0.7) for (let k = 0; k < 4; k++) oval(c, 'rgba(230,225,215,.35)', px - 40 - k * 14, RUN + 2, 7 + k * 3, 4 + k * 2); return; }
    if (land && now.away[i]) { const u = ease(b, 0.9, 1.1); c.save(); c.globalAlpha = 1 - u; jet(c, x + 190 * u, y - 100 * u, 0.9 * (1 - 0.5 * u), col, p.big, t, -0.3 * u); c.restore(); if (u < 0.5) tank(c, x, planeY(i) + 30, 0, false); return; }
    jet(c, x, y, 0.9, col, p.big, t); tank(c, x, planeY(i) + 30, Math.round(old.left[i] + (now.left[i] - old.left[i]) * q), p.big);
  });
}
export function drawTower(c: Ctx, s: TowerShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'ask' || s.what === 'land') sky(c, s, t, b);
  else {
    const glad = s.what === 'end'; field(c, t); if (!glad) for (let i = 0; i < 3; i++) jet(c, 380 + i * 120 + 14 * Math.sin(t * 0.7 + i), 196 + (i % 2) * 44 + 5 * Math.sin(t + i), 0.62, PAINT[i], i === 1, t);
    if (glad) for (let i = 0; i < 1 + (s.n ?? 1); i++) jet(c, 350 + i * 98, RUN - 16, 0.68, PAINT[i], i === 2, t);
    figure(c, 640, 400, 1.18, { coat: '#3a4c70', skin: '#c89068', hair: '#3a2a22', up: glad ? 0.9 : 0.3, i: 1 }); c.strokeStyle = '#e6b93f'; c.lineWidth = 4; c.beginPath(); c.arc(640, 302, 16, Math.PI, 0); c.stroke();
    if (glad) for (let i = 0; i < 5; i++) figure(c, 338 + i * 56, 412 + (i % 2) * 8, 0.94, { coat: PAINT[i], skin: ['#e0b088', '#8a5a3a', '#c89068'][i % 3], hair: ['#2a2020', '#1c1a1a', '#a8703a'][i % 3], up: 0.5 + 0.5 * Math.sin(t * 5 + i), i });
  }
  c.restore();
}
export function towerCard(c: WinCtx): string {
  const { s, esc } = c, x = s.tower!, going = x.round > 0 || x.order.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('tower', 'play:tower')}<b>${esc(say('atc_t'))}</b><p>${esc(say('atc_in'))}</p><div class="aims"><button data-a="film" data-v="${TOWER_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'atc_on' : 'atc_go'))}<small>${esc(say('atc_go_s', { a: TOWER_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'tower', pick: -1 }))}">${esc(say('atc_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
