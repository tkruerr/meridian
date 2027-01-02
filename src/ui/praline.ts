// Das letzte Praliné: Tisch am Kamin, Gast, Reihe Pralinen, Chili und Milch (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { PRALINE_STAB } from '../sim/praline';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const PRALINE_FILM = 69; // Platz in FILMS (main.ts)
/** of: Pralinen zu Beginn der Runde, left: vor dem Zug, me und you: was beide eben nehmen, end: wer das Chili hat, won: gewonnene Runden */
export interface PralineShot { /** 1: Geisterstunde */ kit?: number; what: 'door' | 'play' | 'hot' | 'end'; of?: number; left?: number; me?: number; you?: number; end?: 'won' | 'lost'; won?: number; own: Land; foe: Land; face: { name: string; trait: string; level: number } }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (x: number, y: number, k: number, mood: number) => void }
const TABLE = 338, STEP = 46, KIND = [['#5a3018', '#7a4526'], ['#f0dfc0', '#fff3dc'], ['#8a5a34', '#a87448']] as const;
function praline(c: Ctx, x: number, y: number, i: number, hot = false): void {
  c.fillStyle = hot ? '#c8a020' : '#d8c8b0'; c.beginPath(); c.moveTo(x - 20, y - 4); for (let k = 0; k < 8; k++) c.lineTo(x - 17.5 + k * 5, y + (k % 2 ? 12 : 8)); c.lineTo(x + 20, y - 4); c.fill();
  const [a, b] = KIND[i % 3]; c.fillStyle = hot ? '#3a1a10' : a; c.beginPath(); c.roundRect(x - 15, y - 22, 30, 24, [13, 13, 5, 5]); c.fill(); oval(c, hot ? '#5a2a18' : b, x - 3, y - 15, 8, 4);
  if (hot) { c.strokeStyle = '#ff4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 5, y - 24); c.quadraticCurveTo(x + 1, y - 36, x - 10, y - 38); c.stroke(); line(c, '#4aa04a', 4, x + 5, y - 23, x + 9, y - 29); }
  else if (i % 3 === 0) for (const d of [-6, 1, 8]) line(c, '#f0dfc0', 2, x + d - 3, y - 6, x + d + 2, y - 13); else if (i % 3 === 1) oval(c, '#d8432f', x, y - 22, 4.5); else oval(c, '#5a3018', x + 1, y - 21, 6, 4);
}
function flame(c: Ctx, x: number, y: number, k: number, t: number): void { for (const [f, z] of [['#ff6a1f', 1], ['#ffb52a', 0.68], ['#fff0a0', 0.36]] as const) { const w = 17 * k * z, h = 52 * k * z * (0.86 + 0.14 * Math.sin(t * 13 + x)); c.fillStyle = f; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.1, y - h * 0.5, x + w * 0.3 * Math.sin(t * 9 + x), y - h); c.quadraticCurveTo(x + w * 1.1, y - h * 0.5, x + w, y); c.quadraticCurveTo(x, y + w * 0.7, x - w, y); c.fill(); } }
function room(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 380); g.addColorStop(0, '#2c4650'); g.addColorStop(1, '#4f7476'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(240,220,170,.16)'; c.lineWidth = 3; c.strokeRect(-44 + i * 124, 24, 100, 210); }
  box(c, '#c9b48a', -60, 262, 1120, 7, 0);
  // Kamin links, Fenster mit Schnee rechts
  box(c, '#d8cdb8', 50, 132, 176, 216, 5); box(c, '#ece2cf', 34, 118, 208, 22, 4); box(c, '#1c1412', 82, 176, 112, 172, 6); glow(c, 'rgba(255,150,50,.6)', 138, 310, 120); for (const [x, k] of [[112, 0.9], [140, 1.3], [166, 0.8]]) flame(c, x, 330, k, t); box(c, '#5a3420', 94, 328, 88, 12, 6);
  box(c, '#c9a45a', 122, 66, 34, 44, 4); oval(c, '#fff', 139, 86, 13); line(c, '#3a2a1a', 2.4, 139, 86, 139, 77); line(c, '#3a2a1a', 2.4, 139, 86, 146, 89);
  box(c, '#ece2cf', 772, 44, 168, 218, 4); const w = c.createLinearGradient(0, 50, 0, 250); w.addColorStop(0, '#23315c'); w.addColorStop(1, '#7d8fc0'); c.fillStyle = w; c.fillRect(782, 54, 148, 198); for (let i = 0; i < 24; i++) oval(c, 'rgba(255,255,255,.85)', 786 + ((i * 59 + 8 * Math.sin(t + i)) % 140), 56 + ((i * 41 + t * 18) % 190), 2.4); line(c, '#ece2cf', 7, 856, 50, 856, 256); line(c, '#ece2cf', 7, 778, 150, 934, 150);
}
function table(c: Ctx): void { const f = c.createLinearGradient(0, TABLE, 0, 700); f.addColorStop(0, '#f7f0e4'); f.addColorStop(1, '#cdbfa8'); c.fillStyle = f; c.fillRect(-60, TABLE - 14, 1120, 420); box(c, '#fffaf0', -60, TABLE - 16, 1120, 8, 0); for (let i = 0; i < 29; i++) { c.fillStyle = 'rgba(180,150,110,.3)'; c.beginPath(); c.arc(-50 + i * 40, 430, 20, 0, Math.PI); c.fill(); } }
/** Reihe auf der Silberplatte; das Chili liegt ganz links, genommen wird von rechts */
function row(c: Ctx, s: PralineShot, b: number): void {
  const all = s.of ?? 7, n = s.left ?? all, me = s.me ?? 0, you = s.you ?? 0, step = Math.min(STEP, 396 / all), z = step / STEP, x0 = 500 - ((all - 1) * step) / 2, y = 372;
  oval(c, 'rgba(90,60,30,.22)', 500, y + 18, all * step * 0.5 + 34, 17); oval(c, '#aab4bd', 500, y + 8, all * step * 0.5 + 30, 20); oval(c, '#dfe6ec', 500, y + 5, all * step * 0.5 + 24, 16);
  for (let i = 0; i < n; i++) {
    const k = n - 1 - i, mine = k < me, his = !mine && k < me + you; let x = x0 + i * step, yy = y + 4;
    if (mine) { const q = ease(b, 0.1 + k * 0.12, 0.6 + k * 0.12); if (q >= 1) continue; x += (500 - x) * q * 0.4; yy += 190 * q; }
    if (his) { const j = k - me, q = ease(b, 1.15 + j * 0.16, 1.75 + j * 0.16); if (q >= 1) continue; x += (500 - x) * q; yy += (226 - yy) * q; }
    c.save(); c.translate(x, yy); c.scale(z, z); praline(c, 0, 0, i, !i); c.restore();
  }
}
function score(c: Ctx, s: PralineShot): void { for (let i = 0; i < 3; i++) { const on = i < (s.won ?? 0); c.save(); c.translate(630 + i * 30, 208); c.globalAlpha = on ? 1 : 0.35; c.fillStyle = on ? '#ffd23f' : '#d8cdb8'; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 13, a = (k * Math.PI) / 5 - Math.PI / 2; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.fill(); c.restore(); } }
function milk(c: Ctx, x: number, y: number, k: number, full: number): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, 'rgba(210,235,250,.5)', -20, -66, 40, 66, 5); box(c, '#fff', -16, -4 - 54 * full, 32, 54 * full, 3); c.strokeStyle = '#a8c4d4'; c.lineWidth = 3; c.strokeRect(-20, -66, 40, 66); c.restore(); }
function steam(c: Ctx, x: number, y: number, d: number, t: number): void { for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i / 4) % 1; oval(c, `rgba(255,255,255,${0.75 * (1 - q)})`, x + d * (10 + 74 * q), y - 26 * q, 8 + 17 * q); } }
/** 1: Geisterstunde auf der Burg; die Kerzen gehen aus, bei der schwarzen kommt das Gespenst */
function castle(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 380); g.addColorStop(0, '#3a3058'); g.addColorStop(1, '#6a5680'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) box(c, (r * 7 + i * 5) % 4 ? 'rgba(255,240,255,.045)' : 'rgba(20,10,40,.14)', -56 + i * 88 + (r % 2) * 44, -50 + r * 44, 82, 38, 6);
  c.fillStyle = '#1a2048'; c.beginPath(); c.moveTo(778, 262); c.lineTo(778, 124); c.quadraticCurveTo(784, 56, 852, 36); c.quadraticCurveTo(920, 56, 926, 124); c.lineTo(926, 262); c.fill(); c.strokeStyle = '#a898b8'; c.lineWidth = 9; c.stroke(); glow(c, 'rgba(255,244,200,.55)', 860, 120, 84); oval(c, '#fff2c8', 860, 120, 27); for (let i = 0; i < 3; i++) { const x = 800 + ((i * 47 + t * 14) % 110), y = 92 + i * 34 + 8 * Math.sin(t * 2 + i), w = 9 + 4 * Math.sin(t * 12 + i); c.fillStyle = '#141030'; c.beginPath(); c.moveTo(x - 14, y - w); c.quadraticCurveTo(x - 6, y - 4, x, y); c.quadraticCurveTo(x + 6, y - 4, x + 14, y - w); c.quadraticCurveTo(x + 8, y + 5, x, y + 7); c.quadraticCurveTo(x - 8, y + 5, x - 14, y - w); c.fill(); } line(c, '#a898b8', 6, 852, 40, 852, 262);
  // Ritterrüstung, die heimlich mitguckt
  c.save(); c.translate(132, 346); box(c, '#7a86a0', -26, -96, 22, 96, 6); box(c, '#7a86a0', 4, -96, 22, 96, 6); box(c, '#98a4bc', -40, -186, 80, 100, 18); box(c, '#b8c2d6', -40, -186, 80, 14, 7); for (const d of [-1, 1]) { oval(c, '#98a4bc', d * 48, -170, 18, 16); box(c, '#7a86a0', d * 50 - 9, -166, 18, 74, 8); } box(c, '#98a4bc', -28, -250, 56, 60, 22); box(c, '#1a1430', -21, -226, 42, 13, 5); const e = 7 * Math.sin(t * 0.7); if (t % 4 > 0.2) for (const d of [-9, 9]) oval(c, '#ffe27a', d + e, -219.5, 4.4); c.strokeStyle = '#d8463a'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, -250); c.quadraticCurveTo(10, -286, 42 + 4 * Math.sin(t * 2), -268); c.stroke(); c.restore();
}
function spook(c: Ctx, x: number, y: number, k: number, t: number, mood: 'boo' | 'glad'): void {
  c.save(); c.translate(x, y + 5 * Math.sin(t * 2.4)); c.scale(k, k); glow(c, 'rgba(210,240,255,.5)', 0, -44, 110); c.fillStyle = '#fff6ec'; c.beginPath(); c.moveTo(-44, 20); c.bezierCurveTo(-46, -70, -34, -104, 0, -104); c.bezierCurveTo(34, -104, 46, -70, 44, 20); for (let i = 0; i < 4; i++) c.quadraticCurveTo(33 - i * 22, (i % 2 ? 2 : 34) + 5 * Math.sin(t * 5 + i), 22 - i * 22, 18); c.fill(); const up = mood === 'boo' ? 34 : 8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 36, -50); c.quadraticCurveTo(d * 66, -44 - up, d * 70, -52 - up + 4 * Math.sin(t * 8 + d)); c.quadraticCurveTo(d * 74, -30 - up * 0.6, d * 40, -22); c.fill(); }
  for (const d of [-1, 1]) { oval(c, '#23264a', d * 14, -66, 7, mood === 'boo' ? 10 : 8); oval(c, '#fff', d * 14 + 2, -70, 2.6); oval(c, 'rgba(255,150,170,.55)', d * 25, -50, 6, 4); } if (mood === 'boo') { oval(c, '#23264a', 0, -40, 11, 14); oval(c, '#ff8a94', 0, -33, 7, 5); } else { c.fillStyle = '#23264a'; c.beginPath(); c.arc(0, -50, 11, 0.1, 3.04); c.fill(); } c.restore();
}
function candle(c: Ctx, x: number, y: number, i: number, lit: number, smoke: number, t: number): void {
  const black = !i, h = black ? 48 : 26 + ((i * 7) % 13), w = black ? 15 : 12; oval(c, '#c8a24a', x, y, 18, 6); box(c, '#a8843a', x - 9, y - 6, 18, 6, 2); box(c, black ? '#2c2440' : ['#fff4dc', '#f4d8c0', '#e4ecd8'][i % 3], x - w, y - h - 4, w * 2, h, 4); if (!black) { box(c, 'rgba(255,255,255,.6)', x - w + 3, y - h, 4, h - 10, 2); oval(c, '#fff', x + w - 3, y - h + 5, 4, 8); } else { oval(c, '#f4faff', x, y - 28, 9.5, 11); box(c, '#f4faff', x - 9.5, y - 28, 19, 12, 2); for (const d of [-4, 4]) oval(c, '#2c2440', x + d, y - 29, 2.3, 3); oval(c, '#2c2440', x, y - 21, 2.4, 3); }
  line(c, '#3a2a30', 2.6, x, y - h - 3, x + 1, y - h - 11); if (lit > 0) { glow(c, `rgba(255,210,110,${0.6 * lit})`, x, y - h - 20, 40); flame(c, x + 1, y - h - 9, 0.5 * lit, t + i); } if (smoke > 0 && smoke < 1) for (let q = 0; q < 4; q++) { const u = Math.min(1, smoke * 1.3 - q * 0.1); if (u > 0) oval(c, `rgba(230,230,245,${0.55 * (1 - u)})`, x + 8 * Math.sin(u * 7 + q), y - h - 12 - 60 * u, 4 + 8 * u); }
}
function candles(c: Ctx, s: PralineShot, t: number, b: number): number {
  const all = s.of ?? 7, n = s.left ?? all, me = s.me ?? 0, you = s.you ?? 0, step = Math.min(STEP, 396 / all), x0 = 500 - ((all - 1) * step) / 2; let sum = 0; box(c, '#7a4a3a', x0 - 34, 380, (all - 1) * step + 68, 13, 6);
  for (let i = 0; i < all; i++) { const k = n - 1 - i; let q = k < 0 ? 1 : 0, u = 0; if (k >= 0 && k < me) { u = (b - 0.2 - k * 0.22) / 1.2; q = ease(b, 0.2 + k * 0.22, 0.32 + k * 0.22); } else if (k >= me && k < me + you) { u = (b - 1.2 - (k - me) * 0.22) / 1.2; q = ease(b, 1.2 + (k - me) * 0.22, 1.32 + (k - me) * 0.22); } sum += 1 - q; candle(c, x0 + i * step, 380, i, 1 - q, u, t); } return sum / all;
}
const gust = (c: Ctx, x: number, y: number, d: number, q: number): void => { if (q <= 0 || q >= 1) return; for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(240,248,255,${0.8 * Math.sin(q * Math.PI)})`; c.lineWidth = 4; c.beginPath(); const X = x + d * (20 + 90 * q) - i * 6 * d, Y = y + (i - 1.5) * 13; c.moveTo(X, Y); c.quadraticCurveTo(X + d * 22, Y - 9, X + d * 46, Y + 3); c.stroke(); } };
function haunted(c: Ctx, s: PralineShot, t: number, b: number, k: Tools): void {
  c.save(); c.translate(0, -32); c.lineCap = c.lineJoin = 'round'; const hot = s.what === 'hot', his = s.end === 'won', boo = hot ? ease(b, 1, 1.3) : 0, jump = hot && his ? -16 * Math.abs(Math.sin(ease(b, 1, 1.7) * Math.PI)) : 0, blow = s.what === 'play' && (s.you ?? 0) > 0; castle(c, t);
  for (const [l, x] of [[s.own, 300], [s.foe, 616]] as const) { const left = x < 500; line(c, '#c9a45a', 5, left ? x : x + 84, 122, left ? x : x + 84, 330); k.flag(l, left ? x + 3 : x - 1, 128, 82, 54); }
  if (hot && his && boo > 0) { c.save(); c.globalAlpha = boo; spook(c, 588, 226 - 26 * boo, 1.25, t, 'boo'); c.restore(); } if (s.what === 'end') spook(c, 640, 330, 1.35, t, 'glad');
  k.bust(500 - 42 * 2.7 - (s.what === 'end' ? 60 : 0) + (hot && his ? 4 * Math.sin(t * 34) * boo * (1 - ease(b, 2.8, 3.4)) : 0), 92 + jump, 2.7, hot ? (his ? (b < 1 ? 0.3 : 0.05) : 1) : s.what === 'end' ? 0.95 : 0.6);
  const f = c.createLinearGradient(0, TABLE, 0, 700); f.addColorStop(0, '#8a3a4a'); f.addColorStop(1, '#43203a'); c.fillStyle = f; c.fillRect(-60, TABLE - 14, 1120, 420); box(c, '#c8626a', -60, TABLE - 16, 1120, 8, 0); for (let i = 0; i < 29; i++) oval(c, '#e8c06a', -50 + i * 40, 432, 5, 7); if (s.what !== 'door' && s.what !== 'end') score(c, s);
  let lit = 1; if (s.what === 'door') candles(c, { ...s, of: 7, left: 7 }, t, 0); else if (s.what === 'play') { lit = candles(c, s, t, b); if ((s.me ?? 0) > 0) gust(c, 700, 330, -1, (b - 0.05) / 0.9); if (blow) gust(c, 560, 236, 1, (b - 1.05) / 0.9); }
  else if (hot) { const q = ease(b, 0.6, 0.72); lit = 0.1 * (1 - q); candle(c, 500, 392, 0, 1 - q, (b - 0.6) / 1.2, t); }
  else { for (const x of [360, 440]) { box(c, '#fff', x - 17, 354, 34, 32, 7); oval(c, '#7a4526', x, 356, 14, 4); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x + 20, 369, 8, -1.4, 1.4); c.stroke(); steam(c, x, 346, 0, t); } candle(c, 540, 388, 2, 1, 0, t); candle(c, 700, 388, 4, 1, 0, t); }
  if (s.what !== 'end') { c.fillStyle = `rgba(12,8,34,${0.62 * (1 - lit) * (hot ? 1 - 0.45 * boo : 1)})`; c.fillRect(-60, -60, 1120, 900); } if (hot && !his && boo > 0) { c.save(); c.globalAlpha = boo; spook(c, 500, 330 + 40 * (1 - boo), 1.4 + 0.9 * boo * (1 - 0.35 * ease(b, 2.4, 3.2)), t, 'boo'); c.restore(); } if (boo > 0 && b < 3.4) { c.save(); c.translate(his ? 700 : 660, 110); c.rotate(0.12 + 0.03 * Math.sin(t * 20)); c.scale(boo, boo); c.font = '800 54px sans-serif'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = '#23264a'; c.strokeText(say('chp_boo'), 0, 0); c.fillStyle = '#ffe27a'; c.fillText(say('chp_boo'), 0, 0); c.restore(); } c.restore();
}
export function drawPraline(c: Ctx, s: PralineShot, t: number, b: number, k: Tools): void {
  if (s.kit) return haunted(c, s, t, b, k);
  c.save(); c.translate(0, -32); c.lineCap = c.lineJoin = 'round'; const hot = s.what === 'hot' ? ease(b, 0.7, 1.1) : 0, his = s.end === 'won', shake = hot && his ? 5 * Math.sin(t * 34) * (1 - ease(b, 2.6, 3.4)) : 0; room(c, t);
  for (const [l, x] of [[s.own, 300], [s.foe, 616]] as const) { const left = x < 500; line(c, '#c9a45a', 5, left ? x : x + 84, 122, left ? x : x + 84, 330); k.flag(l, left ? x + 3 : x - 1, 128, 82, 54); }
  const chew = s.what === 'play' && (s.you ?? 0) > 0 && b > 1.6 && b < 3, mood = s.what === 'hot' ? (his ? (b < 0.7 ? 0.3 : 0.05) : 1) : s.what === 'end' ? 0.95 : chew ? 0.85 : 0.6;
  if (s.what !== 'end') { k.bust(500 - 42 * 2.7 + shake, 92, 2.7, mood); if (hot && his) { c.save(); c.globalAlpha = 0.4 * hot * (1 - 0.6 * ease(b, 2.8, 3.8)); c.globalCompositeOperation = 'multiply'; oval(c, '#ff3a20', 500 + shake, 182, 40, 42); c.restore(); for (const d of [-1, 1]) steam(c, 500 + d * 52, 170, d, t); if (b < 3) flame(c, 500 + shake, 92, 1.5 * hot, t); } }
  if (s.what === 'end') { k.bust(500 - 42 * 2.7, 92, 2.7, 0.95); for (let i = 0; i < 40; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#ffd23f', '#d8432f', '#4a9be0', '#7ac06a'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 380 * q, 8, 11, 2); } }
  table(c); if (s.what !== 'door' && s.what !== 'end') score(c, s);
  if (s.what === 'door') row(c, { ...s, of: 7, left: 7 }, 0); else if (s.what === 'play') row(c, s, b);
  else if (s.what === 'hot') {
    oval(c, '#aab4bd', 500, 380, 150, 20); oval(c, '#dfe6ec', 500, 377, 142, 16); const q = ease(b, 0.05, 0.6); if (q < 1) praline(c, 500, his ? 376 - 148 * q : 376 + 190 * q, 0, true);
    if (his) milk(c, 590 - 60 * ease(b, 2.6, 3.2), 372 - 110 * ease(b, 2.6, 3.2), 1, 1 - 0.8 * ease(b, 3.3, 4.4));
    else if (hot) { const f = 1 - ease(b, 2.8, 3.6); glow(c, `rgba(255,90,30,${0.75 * f})`, 500, 470, 420); if (f > 0) for (let i = 0; i < 9; i++) flame(c, 260 + i * 60, 452, (1.5 + (i % 3) * 0.4) * hot * f, t + i); milk(c, 640, 372, 1.1, 1 - 0.8 * ease(b, 3, 4)); }
  } else { oval(c, '#aab4bd', 500, 384, 170, 20); oval(c, '#dfe6ec', 500, 381, 160, 16); milk(c, 460, 378, 1, 0.8); milk(c, 540, 378, 1, 0.8); praline(c, 390, 384, 1); praline(c, 610, 384, 2); }
  c.restore();
}
export function pralineCard(c: WinCtx): string {
  const { s, esc } = c, x = s.praline!, on = x.round > 0 || x.left < 7;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'ghosthour' : 'praline', 'play:praline', x.foe)}<b>${esc(say(x.kit ? 'chp_t_1' : 'chp_t'))}</b><p>${esc(say(x.kit ? 'chp_in_1' : 'chp_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${PRALINE_FILM}">${c.icon('Play')}<span>${esc(say(on ? 'chp_on' : x.kit ? 'chp_go_1' : 'chp_go'))}<small>${esc(say('chp_go_s', { a: PRALINE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'praline', take: -1 }))}">${esc(say(x.kit ? 'chp_no_1' : 'chp_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
