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
export interface TowerShot { /** 1: ein Klohäuschen für alle */ kit?: number; what: 'scene' | 'ask' | 'land' | 'end'; seed: number; round: number; order: readonly number[]; n?: number }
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
  if (big) { box(c, 'rgba(12,18,38,.86)', x - 46, y + 39, 92, 18, 6); c.fillStyle = '#f4d67a'; c.font = '700 12px sans-serif'; c.fillText(say(loo ? 'atc_big_1' : 'atc_big', { n: TOWER_LONG }), x, y + 52); }
}
/** 1: ein einziges Klohäuschen auf dem Gartenfest statt des Flughafens */
let loo = false;
const TOGS = ['#c8503e', '#3f7a94', '#d8a038', '#5a8a5e', '#8a5a94', '#d87a9a'], FACE = ['#e0b088', '#8a5a3a', '#c89068', '#f0c8a0'], CURLS = ['#2a2020', '#a8703a', '#1c1a1a', '#6a3a24', '#d8b060'], HUT = 500, STEP = 374;
/** Ein Gast mit voller Blase: je weniger Minuten, desto wilder das Gezappel */
function queuer(c: Ctx, x: number, y: number, k: number, i: number, old: boolean, left: number, t: number, glad = false): void {
  const hot = glad ? 0 : left <= 1 ? 1 : left <= 3 ? 0.5 : 0.2, w = 9 + 9 * hot; c.save(); c.translate(x + 3 * hot * Math.sin(t * w + i), y - 5 * hot * Math.abs(Math.sin(t * w + i))); c.rotate(0.11 * hot * Math.sin(t * w * 0.5 + i)); figure(c, 0, 0, k, { coat: old ? '#6a7a6a' : TOGS[i % 6], skin: FACE[(i * 3) % 4], hair: old ? '#d8d8dc' : CURLS[(i * 2) % 5], hat: old ? '#5a5048' : undefined, up: glad ? 0.8 : old ? 0.3 : 0.12, mood: glad ? 'glad' : hot > 0.4 ? 'oh' : 'glad', i });
  if (old) { box(c, '#f4f0e4', -19 * k, -62 * k, 38 * k, 27 * k, 2); line(c, '#b8b0a0', 1.4, 0, -62 * k, 0, -35 * k); box(c, '#3a3a44', -16 * k, -58 * k, 14 * k, 4 * k, 0); for (let r = 0; r < 4; r++) for (const d of [-16, 3]) box(c, '#a8a298', d * k, (-51 + r * 4) * k, 13 * k, 1.6 * k, 0); }
  if (hot > 0.9) for (const d of [-1, 1]) { const u = (t * 1.6 + (d + 1) / 4) % 1; oval(c, `rgba(150,215,245,${1 - u})`, d * (15 + 12 * u) * k, (-88 - 10 * u) * k, 3, 4.6); } c.restore();
}
function party(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, 120); g.addColorStop(0, '#5a5a94'); g.addColorStop(1, '#f0a878'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 200); for (let i = 0; i < 15; i++) { const x = -50 + i * 78; oval(c, i % 2 ? '#3a5a4a' : '#466a50', x, 78 + (i % 3) * 5, 50, 42); }
  c.fillStyle = '#6a9a58'; c.fillRect(-60, 104, 1120, 660); for (let i = 0; i < 8; i++) box(c, 'rgba(220,240,150,.12)', -60, 112 + i * 62, 1120, 28, 0); for (let i = 0; i < 50; i++) { const x = ((i * 263) % 1100) - 50, y = 126 + ((i * 71) % 330); oval(c, ['#fff', '#ffd84a', '#f0b0d0'][i % 3], x, y, 2.6, 2.1); }
  poly(c, '#d8bc8a', 474, 104, 526, 104, 640, 700, 360, 700); c.strokeStyle = '#4a3a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 34); c.quadraticCurveTo(250, 104, 500, 40); c.quadraticCurveTo(750, 104, 1020, 34); c.stroke(); for (let i = 0; i < 22; i++) { const u = ((i % 11) + 0.5) / 11, x = i < 11 ? -20 + 520 * u : 500 + 520 * u, y = 36 + 128 * u * (1 - u) + 7; glow(c, 'rgba(255,205,120,.7)', x, y, 14 + 2 * Math.sin(t * 2 + i)); oval(c, ['#ffd890', '#ff9a78', '#b8d8a0', '#a8c8f0'][i % 4], x, y, 5, 6); }
  for (const [x, f] of [[96, '#c8503e'], [904, '#3f7a94']] as const) { box(c, '#8a5a38', x - 66, 236, 132, 9, 2); box(c, '#f4f0e6', x - 66, 228, 132, 15, 3); for (const d of [-56, 50]) box(c, '#6a4228', x + d, 244, 7, 40, 1); for (const d of [-44, -14, 18, 46]) { box(c, 'rgba(255,220,120,.95)', x + d - 7, 206, 14, 22, 3); oval(c, '#fff', x + d, 206, 8, 4); } line(c, '#5a4030', 5, x, 228, x, 128); poly(c, f, x - 92, 152, x, 104, x + 92, 152); for (let i = 0; i < 6; i++) poly(c, i % 2 ? '#f4ead2' : f, x - 92 + i * 30.6, 150, x - 61.4 + i * 30.6, 150, x - 76.7 + i * 30.6, 166); }
}
/** Häuschen mit Herz; open: Tür offen, 0 bis 1 */
function hut(c: Ctx, open: number, busy: boolean, t: number): void {
  c.save(); c.translate(HUT, STEP); c.scale(0.88, 0.88); const x = 0, y = 0, sh = busy ? 1.2 * Math.sin(t * 16) : 0; oval(c, 'rgba(30,30,20,.35)', x, y + 2, 66, 9); box(c, '#7a5034', x - 47 + sh, y - 106, 94, 106, 2); for (let i = 0; i < 7; i++) line(c, 'rgba(50,28,18,.4)', 1.6, x - 47 + i * 15.6 + sh, y - 106, x - 47 + i * 15.6 + sh, y); poly(c, '#a8443a', x - 62, y - 100, x + sh, y - 138, x + 62, y - 100); poly(c, '#c85a48', x - 62, y - 100, x + sh, y - 138, x - 8, y - 124, x - 52, y - 98);
  box(c, '#2a1a18', x - 28, y - 90, 56, 90, 1); if (open > 0) glow(c, 'rgba(255,220,140,.6)', x, y - 52, 44); const w = 56 * (1 - 0.72 * open); box(c, '#b07a48', x - 28 + sh, y - 90, w, 90, 2); if (open < 0.4) { c.fillStyle = busy ? '#ffd88a' : '#3a2420'; c.beginPath(); c.moveTo(x + sh, y - 56); c.bezierCurveTo(x - 17 + sh, y - 69, x - 8 + sh, y - 80, x + sh, y - 71); c.bezierCurveTo(x + 8 + sh, y - 80, x + 17 + sh, y - 69, x + sh, y - 56); c.fill(); oval(c, '#e6b93f', x + 20 + sh, y - 42, 3); }
  box(c, busy ? '#c8403a' : '#4a9a58', x - 22, y - 104, 44, 13, 3); c.fillStyle = '#fff'; c.font = '700 10px sans-serif'; c.textAlign = 'center'; c.fillText('WC', x, y - 94); c.restore();
}
function queue(c: Ctx, s: TowerShot, t: number, b: number): void {
  const land = s.what === 'land', planes = towerPlanes(s.seed, s.round), n = planes.length, now = towerSky(planes, s.order), cur = land ? s.order[s.order.length - 1] : -1, old = land ? towerSky(planes, s.order.slice(0, -1)) : now, q = land ? ease(b, 0.7, 1.1) : 1, id = (i: number): number => i + s.round * 2; party(c, t); const over = !now.open.length && !land;
  hut(c, land ? ease(b, 0.35, 0.55) * (1 - ease(b, 0.75, 0.9)) : 0, land && b > 0.85, t); if (over) s.order.forEach((v, i) => queuer(c, HUT + (i % 2 ? 1 : -1) * (92 + Math.floor(i / 2) * 58) + (i % 2 ? 1 : -1) * 60 * (1 - ease(b, 0, 0.7)), STEP + 4, 0.86, id(v), planes[v].big, 9, t, true));
  planes.map((_, i) => i).sort((a, d) => (a % 2) - (d % 2)).forEach((i) => {
    const p = planes[i], x = planeX(i, n), y = planeY(i) + 28; if (!old.open.includes(i)) return;
    if (i === cur) { if (b > 0.8) return; const u = ease(b, 0, 0.7), px = x + (HUT - x) * u, py = y + (STEP - y) * u, side = Math.abs(px - HUT) < 40 && py < STEP - 60 && u > 0.5 ? 46 * (x < HUT ? -1 : 1) * (1 - u) * 2 : 0; queuer(c, px + side, py - 7 * Math.abs(Math.sin(b * 22)), 0.84, id(i), p.big, 3, t); return; }
    if (land && now.away[i]) { const u = ease(b, 1.1, 2.1), d = x < HUT ? -1 : 1; c.save(); c.globalAlpha = 1 - ease(b, 1.7, 2.2); queuer(c, x + d * 330 * u, y - 9 * Math.abs(Math.sin(u * 20)), 0.84, id(i), p.big, 0, t); c.restore(); if (u < 0.2) tank(c, x, planeY(i) + 30, 0, false); return; }
    const left = Math.round(old.left[i] + (now.left[i] - old.left[i]) * q); queuer(c, x, y, 0.84, id(i), p.big, left, t); tank(c, x, planeY(i) + 30, left, p.big);
  });
}
function festival(c: Ctx, s: TowerShot, t: number): void {
  const end = s.what === 'end'; party(c, t); hut(c, 0, !end, t); if (end) for (let i = 0; i < 6; i++) queuer(c, [250, 322, 394, 606, 678, 750][i], STEP + 6 + (i % 2) * 5 - 6 * Math.abs(Math.sin(t * 4 + i)), 0.98, i, i === 4, 9, t, true); else for (let i = 0; i < 5; i++) queuer(c, 422 - i * 56, STEP + 4 - i * 5, 0.98 - i * 0.03, i, i === 3, 1 + (i % 3), t);
  if (!end) figure(c, 628, STEP + 6, 1.12, { coat: '#3a4c70', skin: '#c89068', hair: '#3a2a22', up: 0.55, i: 1 }); else if ((s.n ?? 1) > 1) for (let i = 0; i < 26; i++) { const u = (t * 0.22 + i / 26) % 1; box(c, TOGS[i % 6], 210 + ((i * 137) % 580), 30 + 350 * u, 7, 10, 1); }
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
  loo = !!s.kit; c.save(); c.lineCap = c.lineJoin = 'round';
  if (loo) { if (s.what === 'ask' || s.what === 'land') queue(c, s, t, b); else festival(c, s, t); }
  else if (s.what === 'ask' || s.what === 'land') sky(c, s, t, b);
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
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'outhouse' : 'tower', 'play:tower')}<b>${esc(say(x.kit ? 'atc_t_1' : 'atc_t'))}</b><p>${esc(say(x.kit ? 'atc_in_1' : 'atc_in'))}</p><div class="aims"><button data-a="film" data-v="${TOWER_FILM}">${c.icon('Play')}<span>${esc(say((going ? 'atc_on' : 'atc_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'atc_go_s_1' : 'atc_go_s', { a: TOWER_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'tower', pick: -1 }))}">${esc(say(x.kit ? 'atc_no_1' : 'atc_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
