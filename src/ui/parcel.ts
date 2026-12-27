// Hilfe aus der Luft im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Abend über
// verschneiten Bergen, das Flugzeug zieht vorbei, Windfähnchen zeigen Pfeile, und Pfosten auf der Wiese messen, wie weit ein Pfeil trägt.

import { PARCEL_POST, PARCEL_STAB, parcelWind } from '../sim/parcel';
import { topicHtml } from './art';
import { child } from './quiz';
import { t as say } from './i18n';
import { figure } from './folk';
import { box, ease, glow, line, oval } from './slips';
import { jet } from './tower';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PARCEL_FILM = 91; // Platz in FILMS (main.ts)
/** aim: Flugzeug zieht vorbei und schreibt seine Lage in clock; fall: Paket fällt ab at; hit: gelandet, got Punkte; n: Ergebnis am Ende */
export interface ParcelShot { what: 'scene' | 'aim' | 'fall' | 'hit' | 'end'; seed: number; round: number; at?: number; clock?: { v: number }; got?: number; n?: number }
const SNOW = '#c4cfe2', SHADE = '#8f9dbd', ROOF = '#d8e0ee', AIR = 96, GROUND = 350;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function house(c: Ctx, x: number, k: number, i: number): void {
  const w = 30 * k, h = 26 * k, y = GROUND - 14; box(c, ['#7a4a34', '#8a5a40', '#6a4a44'][i % 3], x - w / 2, y - h, w, h, 1); poly(c, '#4a3438', x - w * 0.68, y - h + 2, x, y - h - 22 * k, x + w * 0.68, y - h + 2); poly(c, ROOF, x - w * 0.68, y - h - 1, x, y - h - 25 * k, x + w * 0.68, y - h - 1, x + w * 0.4, y - h - 4, x, y - h - 17 * k, x - w * 0.4, y - h - 4);
  box(c, '#ffce7a', x - 9 * k, y - h + 8 * k, 7 * k, 8 * k, 1); box(c, '#ffce7a', x + 3 * k, y - h + 8 * k, 7 * k, 8 * k, 1); glow(c, 'rgba(255,200,110,.5)', x, y - h + 12 * k, 20 * k);
}
function land(c: Ctx, t: number, goal: number): void {
  c.fillStyle = '#8ec5e8'; c.fillRect(-60, -60, 1120, 420); poly(c, '#4a4a72', -60, 330, 60, 210, 150, 262, 270, 168, 390, 270, 520, 196, 640, 276, 780, 176, 900, 262, 1060, 200, 1060, 360, -60, 360);
  for (const [x, y, w] of [[60, 210, 34], [270, 168, 40], [520, 196, 36], [780, 176, 40]] as const) poly(c, SNOW, x, y, x + w, y + w * 0.9, x + w * 0.4, y + w * 0.66, x, y + w, x - w * 0.4, y + w * 0.62, x - w, y + w * 0.96);
  for (let i = 0; i < 30; i++) { const x = -40 + i * 38 + (i % 3) * 9, h = 34 + (i % 4) * 9; poly(c, '#2a3c44', x - h * 0.3, 338, x, 338 - h, x + h * 0.3, 338); }
  poly(c, SNOW, -60, 336, 120, 326, 330, 334, 520, 328, 720, 335, 900, 326, 1060, 334, 1060, 760, -60, 760); for (let i = 0; i < 5; i++) oval(c, SHADE, 90 + i * 210, 418 + (i % 2) * 40, 110, 9);
  for (const [d, k, i] of [[-120, 1, 0], [-80, 0.86, 1], [82, 0.9, 2], [122, 1.04, 0]] as const) house(c, goal + d, k, i); const y = GROUND - 14; box(c, '#8a7a78', goal + 38, y - 56, 17, 56, 1); poly(c, '#4a3438', goal + 34, y - 54, goal + 46.5, y - 86, goal + 59, y - 54); poly(c, ROOF, goal + 38, y - 66, goal + 46.5, y - 88, goal + 55, y - 66); oval(c, '#ffce7a', goal + 46.5, y - 42, 4.4, 4.4);
  for (let i = -5; i <= 5; i++) { line(c, i ? '#6a4a3a' : '#c8503e', i ? 3.4 : 5, goal + i * PARCEL_POST, GROUND - 6, goal + i * PARCEL_POST, GROUND + (i ? 12 : 16)); oval(c, '#f4f0e6', goal + i * PARCEL_POST, GROUND - 7, 3, 2); } // Pfosten
  c.strokeStyle = '#e05a40'; c.lineWidth = 5; c.beginPath(); c.ellipse(goal, GROUND + 20, 27, 8, 0, 0, 7); c.stroke(); oval(c, '#e05a40', goal, GROUND + 20, 9, 3); glow(c, `rgba(255,120,80,${0.4 + 0.2 * Math.sin(t * 4)})`, goal, GROUND + 18, 38);
}
/** Windtafel: so viele Pfeile, wie der Wind Pfosten weit trägt */
function gust(c: Ctx, x: number, y: number, n: number, key: string, t: number): void {
  const a = Math.abs(n), d = Math.sign(n), w = 100; box(c, 'rgba(12,18,38,.86)', x - w / 2, y - 21, w, 42, 8); c.fillStyle = '#d8cdb8'; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText(say(key), x, y - 7);
  for (let i = 0; i < a; i++) { const px = x + (i - (a - 1) / 2) * 27 + d * 2 * Math.sin(t * 6), py = y + 8; line(c, '#ffd27a', 4, px - 9 * d, py, px + 5 * d, py); poly(c, '#ffd27a', px + 11 * d, py, px + 2 * d, py - 7, px + 2 * d, py + 7); }
}
function crate(c: Ctx, x: number, y: number, open: number, sway: number): void {
  c.save(); c.translate(x, y); c.rotate(sway); if (open > 0) { const w = 34 * open; c.fillStyle = '#d8503e'; c.beginPath(); c.ellipse(0, -56, w, 24 * open, 0, Math.PI, 0); c.fill(); poly(c, '#f0e8d8', -w * 0.34, -56, 0, -56 - 23 * open, w * 0.34, -56); for (const v of [-1, -0.34, 0.34, 1]) line(c, '#e8e0d0', 1.6, v * w, -56, v * 8, -10); }
  box(c, '#b07a44', -13, -11, 26, 22, 2); line(c, '#6a4428', 2.4, -13, 0, 13, 0); box(c, '#f4f0e6', -6, -8, 12, 16, 1); box(c, '#d8403a', -1.6, -6, 3.2, 12, 0); box(c, '#d8403a', -5, -1.6, 10, 3.2, 0); c.restore();
}
const flake = (c: Ctx, t: number, wind: number): void => { for (let i = 0; i < 36; i++) { const y = (i * 53 + t * (26 + (i % 5) * 7)) % 420, x = (((i * 137 + t * wind * 22) % 1080) + 1080) % 1080 - 40; oval(c, 'rgba(255,255,255,.7)', x, y, 1.8 + (i % 3) * 0.5, 1.8 + (i % 3) * 0.5); } };
const LEFT = 190, WIDE = 620;
export function drawParcel(c: Ctx, s: ParcelShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const w = parcelWind(s.seed, s.round), goal = s.what === 'scene' || s.what === 'end' ? 500 : w.goal; land(c, t, goal);
  if (s.what === 'scene' || s.what === 'end') {
    const glad = s.what === 'end'; flake(c, t, 1); jet(c, 330 + ((t * 40) % 420), 196, 0.7, '#c8503e', false, t); if (glad) for (let i = 0; i < 1 + (s.n ?? 1); i++) crate(c, 404 + i * 54, 398, 0, 0);
    figure(c, 640, 432, 1.1, { coat: '#6a4a3a', skin: '#c89068', hair: '#3a2a22', hat: '#8a3a34', up: glad ? 0.9 : 0.6, i: 2 }); for (let i = 0; i < 4; i++) child(c, 350 + i * 66, 446 + (i % 2) * 8 - 23, 0.88, i, t, glad ? 'glad' : 'oh');
  } else {
    if (w.high) gust(c, 286, 178, w.high, 'rlf_high', t); gust(c, 286, w.high ? 226 : 202, w.low, w.high ? 'rlf_low' : 'rlf_wind', t); flake(c, t, w.low);
    if (s.what === 'aim') { const x = LEFT + ((b * (s.round > 2 ? 190 : 150)) % WIDE), y = AIR + 4 * Math.sin(t * 2); if (s.clock) s.clock.v = Math.round(x); jet(c, x, y, 0.95, '#c8503e', false, t); line(c, 'rgba(255,220,150,.55)', 2, x, y + 20, x, y + 44); poly(c, 'rgba(255,220,150,.8)', x - 6, y + 42, x + 6, y + 42, x, y + 52); }
    else { const at = s.at ?? 500, fly = s.what === 'fall', q = fly ? Math.min(1, b / 2.3) : 1, half = 0.5, drift = PARCEL_POST * (w.high ? w.high * Math.min(1, q / half) + w.low * Math.max(0, (q - half) / half) : w.low * q), x = at + drift, y = AIR + 24 + (GROUND - 8 - AIR - 24) * q;
      if (fly && b < 3) jet(c, at + b * 170, AIR - b * 8, 0.95, '#c8503e', false, t); if (fly) crate(c, x, y, ease(b, 0.15, 0.4), 0.14 * Math.sin(b * 4) * (1 - q)); else { oval(c, SHADE, x, GROUND + 14, 24, 6); crate(c, x, GROUND + 2, 0, 0); const u = ease(b, 0, 0.5); c.globalAlpha = 1 - 0.6 * u; c.fillStyle = '#d8503e'; c.beginPath(); c.ellipse(x + 30, GROUND + 10, 26, 7, 0.1, 0, 7); c.fill(); c.globalAlpha = 1;
        const n = s.got ?? 0; if (n) { c.save(); c.globalAlpha = u; c.fillStyle = '#ffd27a'; c.font = '800 30px sans-serif'; c.textAlign = 'center'; c.fillText('+' + n, x, GROUND - 34 - 20 * u); c.restore(); } else for (let i = 0; i < 7; i++) oval(c, '#e8eef8', x + (i - 3) * 13 * u, GROUND + 6 - 30 * Math.sin(u * 3) * (0.5 + (i % 3) * 0.25), 5, 5); } }
  }
  c.restore();
}
export function parcelCard(c: WinCtx): string {
  const { s, esc } = c, x = s.parcel!, going = x.got.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('parcel', 'play:parcel')}<b>${esc(say('rlf_t'))}</b><p>${esc(say('rlf_in'))}</p><div class="aims"><button data-a="film" data-v="${PARCEL_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'rlf_on' : 'rlf_go'))}<small>${esc(say('rlf_go_s', { a: PARCEL_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'parcel', at: -1 }))}">${esc(say('rlf_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
