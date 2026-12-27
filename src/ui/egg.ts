// Ostereier suchen: Palastgarten von schräg oben (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { EGG_H, EGG_STAB, EGG_W, eggNear, eggSpots } from '../sim/egg';
import { topicHtml } from './art';
import { t } from './i18n';
import { child } from './quiz';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const EGG_FILM = 59; // Platz in FILMS (main.ts)
/** ask: Suche läuft; fresh: das letzte Versteck wurde gerade geöffnet; n: Ergebnis */
export interface EggShot { what: 'gate' | 'hunt' | 'end'; seed?: number; tried?: readonly number[]; ask?: boolean; fresh?: boolean; n?: number }
const CW = 95, CH = 63, X0 = 500 - 3 * CW, Y0 = 98, DYE = [['#e2483c', '#ffd98a'], ['#3f8fd0', '#fff'], ['#f5b53a', '#d8453a'], ['#8d5ab8', '#ffd6ec'], ['#3fa56a', '#fff3b0']] as const;
/** Farbe der Schritte: heiß, warm, lau, kalt */
const HEAT = ['#d8352a', '#d8352a', '#ef7f22', '#e0ad1e', '#4a93cf', '#3f6fb5'];
export const eggSpot = (i: number): [number, number, number, number] => [X0 + (i % EGG_W) * CW + 4, Y0 + Math.floor(i / EGG_W) * CH + 3, CW - 8, CH - 6];
function egg(c: Ctx, x: number, y: number, r: number, i: number, a = 0): void {
  const [f, d] = DYE[i % DYE.length]; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -r * 1.3); c.bezierCurveTo(r * 0.75, -r * 1.3, r, -r * 0.2, r, r * 0.2); c.bezierCurveTo(r, r * 1.05, -r, r * 1.05, -r, r * 0.2); c.bezierCurveTo(-r, -r * 0.2, -r * 0.75, -r * 1.3, 0, -r * 1.3); c.fillStyle = f; c.fill(); c.save(); c.clip();
  if (i % 3 === 0) { c.strokeStyle = d; c.lineWidth = r * 0.2; for (const v of [-0.35, 0.4]) { c.beginPath(); for (let q = -4; q <= 4; q++) c.lineTo((q * r) / 4, r * v + (q % 2 ? -1 : 1) * r * 0.15); c.stroke(); } } else if (i % 3 === 1) for (let q = 0; q < 9; q++) oval(c, d, ((q % 3) - 1) * r * 0.62 + (Math.floor(q / 3) % 2) * r * 0.3, (Math.floor(q / 3) - 1) * r * 0.62, r * 0.16); else { box(c, d, -r, -r * 0.35, r * 2, r * 0.22, 0); box(c, d, -r, r * 0.2, r * 2, r * 0.34, 0); }
  c.restore(); oval(c, 'rgba(255,255,255,.45)', -r * 0.36, -r * 0.62, r * 0.17, r * 0.28, 0.4); c.restore();
}
/** Osterhase, der hinter der Hecke hervorschaut; Ursprung am Hals */
function rabbit(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) { c.save(); c.translate(d * 9, -34); c.rotate(d * (0.16 + 0.07 * Math.sin(t * 2.4 + d))); oval(c, '#b98a5e', 0, -24, 8, 27); oval(c, '#f2c4b4', 0, -22, 4, 19); c.restore(); }
  oval(c, '#b98a5e', 0, -20, 24, 22); oval(c, '#ecd9bf', 0, -11, 15, 11); for (const d of [-1, 1]) { oval(c, '#241a14', d * 9, -25, 3.4, Math.sin(t * 1.3) > 0.96 ? 0.6 : 4.2); oval(c, '#fff', d * 9 - 1, -26.6, 1.1); for (const v of [-2, 2]) line(c, 'rgba(255,255,255,.75)', 1.2, d * 6, -13, d * 25, -13 + v * 1.8); } oval(c, '#e2788a', 0, -16.5, 3.6, 2.6); box(c, '#fff', -3.4, -9, 6.8, 6, 1); line(c, '#cbbba4', 1, 0, -9, 0, -3); c.restore();
}
/** Sechs Arten von Verstecken */
function hide(c: Ctx, x: number, y: number, i: number, sway: number): void {
  oval(c, 'rgba(30,70,30,.28)', x + 3, y + 20, 34, 8);
  switch (i % 6) {
    case 0: for (const [d, e, r] of [[-15, 4, 17], [14, 5, 18], [0, -7, 20]] as const) oval(c, e < 0 ? '#4f9a48' : '#3f8440', x + d + sway, y + e, r, r * 0.85); for (let q = 0; q < 5; q++) oval(c, '#f4a6c2', x - 18 + q * 9 + sway, y - 8 + ((q * 7) % 14), 3); break;
    case 1: for (let q = 0; q < 4; q++) { const u = x - 24 + q * 16; line(c, '#3f8440', 3, u, y + 19, u + sway, y - 4); const f = ['#e2483c', '#ffd23e', '#e86ea0', '#fff'][q]; c.fillStyle = f; c.beginPath(); c.moveTo(u - 7 + sway, y - 17); c.lineTo(u - 3.5 + sway, y - 11); c.lineTo(u + sway, y - 18); c.lineTo(u + 3.5 + sway, y - 11); c.lineTo(u + 7 + sway, y - 17); c.quadraticCurveTo(u + 8 + sway, y, u + sway, y); c.quadraticCurveTo(u - 8 + sway, y, u - 7 + sway, y - 17); c.fill(); } break;
    case 2: c.fillStyle = '#c0653a'; c.beginPath(); c.moveTo(x - 21, y - 2); c.lineTo(x + 21, y - 2); c.lineTo(x + 15, y + 22); c.lineTo(x - 15, y + 22); c.fill(); box(c, '#d87c4c', x - 24, y - 8, 48, 9, 2); for (const d of [-13, 0, 13]) oval(c, '#5aa850', x + d + sway, y - 16 - (d ? 0 : 6), 12, 11); break;
    case 3: box(c, '#7a5534', x - 22, y - 8, 44, 28, 6); oval(c, '#d9b384', x, y - 8, 22, 9); oval(c, '#b98a5e', x, y - 8, 13, 5); oval(c, '#d9b384', x, y - 8, 6, 2.4); oval(c, '#e2483c', x + 27, y + 9, 9, 6); box(c, '#f4ead4', x + 24, y + 9, 6, 11, 2); break;
    case 4: oval(c, '#8d97a4', x - 8, y + 7, 22, 15); oval(c, '#a9b3bf', x - 11, y + 3, 14, 7); oval(c, '#7a8492', x + 16, y + 12, 13, 9); for (let q = 0; q < 4; q++) line(c, '#5aa850', 2.4, x + 26 + q * 3, y + 20, x + 23 + q * 5 + sway, y + 4); break;
    default: box(c, '#4f7fb0', x - 20, y - 6, 34, 27, 5); oval(c, '#6fa0d0', x - 3, y - 6, 17, 6); line(c, '#4f7fb0', 5, x + 13, y + 10, x + 29, y - 7); oval(c, '#4f7fb0', x + 30, y - 9, 6, 4, -0.7); c.strokeStyle = '#38618c'; c.lineWidth = 3; c.beginPath(); c.arc(x - 3, y - 8, 15, Math.PI, 0); c.stroke();
  }
}
function lawn(c: Ctx, top: number): void { c.fillStyle = '#8ccb62'; c.fillRect(-60, top, 1120, 800); for (let i = 0; i < 60; i++) { const x = (i * 193) % 1040, y = top + 12 + ((i * 89) % 560); line(c, 'rgba(70,140,50,.5)', 2, x, y, x + 3, y - 8); line(c, 'rgba(70,140,50,.5)', 2, x + 5, y, x + 5, y - 6); if (i % 4 === 0) { oval(c, '#fff', x + 30, y, 4.5, 3.4); oval(c, '#ffd23e', x + 30, y, 1.8, 1.4); } } }
function hunt(c: Ctx, s: EggShot, t: number, b: number): void {
  lawn(c, -60); const seed = s.seed ?? 1, tried = s.tried ?? [], eggs = eggSpots(seed), W = CW * EGG_W;
  for (const x of [X0 - 34, X0 + W + 34]) for (let i = 0; i < 9; i++) { oval(c, '#3f8440', x, 60 + i * 48, 27, 30); oval(c, '#56a24e', x - 4, 54 + i * 48, 18, 19); } if (!s.ask) for (const x of [250, 750]) child(c, x, 498, 1.1, x < 500 ? 1 : 4, t, 'glad');
  for (let i = 0; i < EGG_W * EGG_H; i++) {
    const x = X0 + ((i % EGG_W) + 0.5) * CW, y = Y0 + (Math.floor(i / EGG_W) + 0.5) * CH, k = tried.indexOf(i), now = s.fresh && k === tried.length - 1, q = now ? ease(b, 0.1, 0.6) : 1;
    if ((i + Math.floor(i / EGG_W)) % 2) box(c, 'rgba(255,255,255,.13)', x - CW / 2, y - CH / 2, CW, CH, 0);
    if (k < 0) { hide(c, x, y, (i + Math.floor(i / EGG_W) * 2 + (Math.floor(i / 12) % 2) * 3 + seed) % 6, 1.6 * Math.sin(t * 1.6 + i)); continue; }
    oval(c, '#a9d97e', x, y + 6, 38, 22); const e = eggs.indexOf(i);
    if (e >= 0) { c.save(); c.globalAlpha = q; if (now) for (let r = 0; r < 8; r++) { const a = r * 0.785 + t, d = 24 + 16 * q; line(c, '#ffe27a', 3.5, x + d * Math.cos(a), y + d * 0.8 * Math.sin(a), x + (d + 9) * Math.cos(a), y + (d + 9) * 0.8 * Math.sin(a)); } egg(c, x, y + 4 - 16 * Math.sin(Math.PI * q) * (now ? 1 : 0), 18, e, 0.12 * Math.sin(t * 2 + e)); c.restore(); }
    else { const n = eggNear(seed, tried, i); if (!Number.isFinite(n)) continue; c.save(); c.globalAlpha = q; oval(c, 'rgba(30,70,30,.25)', x + 2, y + 5, 23, 20); oval(c, '#fff', x, y + 1, 23, 20); oval(c, HEAT[Math.min(n, HEAT.length - 1)], x, y + 1, 20, 17.5); c.fillStyle = '#fff'; c.font = '800 23px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + 2); c.restore(); }
  }
  if (s.ask) { box(c, 'rgba(30,60,30,.8)', X0 + W - 172, 54, 168, 34, 8); for (let i = 0; i < eggs.length; i++) { const got = tried.includes(eggs[i]); if (got) egg(c, X0 + W - 150 + i * 41, 73, 10, i); else { c.setLineDash([4, 3]); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X0 + W - 150 + i * 41, 71, 9, 12, 0, 0, 7); c.stroke(); c.setLineDash([]); } } }
}
export function drawEgg(c: Ctx, s: EggShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'hunt') hunt(c, s, t, b);
  else {
    const end = s.what === 'end', g = c.createLinearGradient(0, -20, 0, 300); g.addColorStop(0, '#7cc3ee'); g.addColorStop(1, '#e8f5fb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); oval(c, '#ffe9a0', 700, 92, 30); for (const [x, y] of [[360, 80], [610, 130], [180, 120], [860, 70]]) { const u = x + 12 * Math.sin(t * 0.2 + x); oval(c, 'rgba(255,255,255,.9)', u, y, 44, 15); oval(c, 'rgba(255,255,255,.9)', u + 14, y - 11, 24, 16); }
    box(c, '#f2e3c4', 300, 146, 400, 170, 3); box(c, '#d9c49a', 288, 138, 424, 12, 2); for (let i = 0; i < 7; i++) { box(c, '#5f86a8', 322 + i * 54, 176, 30, 52, 14); box(c, '#5f86a8', 322 + i * 54, 246, 30, 50, 3); } c.fillStyle = '#d9c49a'; c.beginPath(); c.moveTo(430, 140); c.lineTo(500, 96); c.lineTo(570, 140); c.fill(); box(c, '#8a6234', 486, 238, 28, 70, 12);
    lawn(c, 306); rabbit(c, 612, 334 - 6 * Math.max(0, Math.sin(t * 0.9)), 1.25, t); for (let i = 0; i < 24; i++) { oval(c, '#3f8440', -30 + i * 46, 342, 34, 26); oval(c, '#56a24e', -36 + i * 46, 334, 22, 16); }
    const n = end ? 6 : 5; for (let i = 0; i < n; i++) child(c, 500 + (i - (n - 1) / 2) * (end ? 78 : 86), 440 + (i % 2) * 14, 1.35, i, t, end ? 'glad' : i % 2 ? 'ask' : 'glad');
    if (end) { c.strokeStyle = '#a8763e'; c.lineWidth = 7; c.beginPath(); c.arc(500, 456, 52, Math.PI, 0); c.stroke(); for (let i = 0; i < 7; i++) egg(c, 458 + i * 14, 452 - (i % 2) * 12 - (i === 3 ? 8 : 0), 14, i, (i - 3) * 0.12); box(c, '#c08a50', 440, 458, 120, 46, 12); for (let i = 0; i < 6; i++) line(c, '#a8763e', 3, 448 + i * 20, 462, 456 + i * 20, 500); if ((s.n ?? 3) > 1) for (let i = 0; i < 40; i++) { const q = (t * 0.2 + i * 0.137) % 1; oval(c, ['#f4a6c2', '#fff', '#ffd23e'][i % 3], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 600 * q, 5, 3.4, i + t); } }
    else for (let i = 0; i < 4; i++) { const x = 330 + i * 113; box(c, '#c08a50', x - 15, 458 + (i % 2) * 8, 30, 18, 5); c.strokeStyle = '#a8763e'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, 459 + (i % 2) * 8, 13, Math.PI, 0); c.stroke(); }
  }
  c.restore();
}
export function eggCard(c: WinCtx): string {
  const { s, esc } = c, x = s.egg!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('easter', 'play:egg')}<b>${esc(t('os_t'))}</b><p>${esc(t('os_in'))}</p><div class="aims"><button data-a="film" data-v="${EGG_FILM}">${c.icon('Play')}<span>${esc(t(x.tried.length ? 'os_on' : 'os_go'))}<small>${esc(t('os_go_s', { a: EGG_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'egg', cell: -1 }))}">${esc(t('os_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
