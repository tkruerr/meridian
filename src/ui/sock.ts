// Sockensalat: Umkleide mit 6 mal 2 Spinden (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795) und der Einlauf ins Stadion.

import { SOCK_DOORS, SOCK_PAIRS, SOCK_STAB } from '../sim/sock';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SOCK_FILM = 43; // Platz in FILMS (main.ts)
/** open: offene Türen, fresh: geht gerade auf, won: gefundene Muster in der Reihenfolge der Spieler */
export interface SockShot { /** 1: Handschuhe und Eishockey */ kit?: number; what: 'room' | 'end'; lay: readonly number[]; won: readonly number[]; open: readonly number[]; fresh?: number; color: readonly number[]; n?: number }
const X0 = 218, Y0 = 86, W = 94, H = 126, INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c', '#6b4530', '#f0c9a4'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0b050', '#15161c', '#7a3a1c'];
const BASE = ['#e2453a', '#3f8fd8', '#ffd36b', '#4fa868', '#8d5aa8', '#f4f0e4'];
export const sockDoor = (k: number): [number, number, number, number] => [X0 + (k % SOCK_PAIRS) * W, Y0 + Math.floor(k / SOCK_PAIRS) * H, W, H];
/** Eine Socke, Bund oben in der Mitte bei x, y; sechs klar verschiedene Muster, damit die Farbe allein nie zählt */
export const sock = (c: Ctx, x: number, y: number, k: number, i: number, dir = 1): void => knit(c, x, y, k, i, dir, 'M-13 0 H13 V34 Q14 40 24 44 Q36 50 31 60 Q27 67 14 66 L-2 64 Q-14 62 -13 48 Z');
/** Dasselbe Muster als Fäustling, die Finger zeigen nach unten */
const mitt = (c: Ctx, x: number, y: number, k: number, i: number, dir = 1): void => knit(c, x, y, k, i, dir, 'M-13 0 H13 V20 Q28 12 33 24 Q35 38 17 46 V52 Q14 69 0 69 Q-17 68 -17 48 Z');
function knit(c: Ctx, x: number, y: number, k: number, i: number, dir: number, form: string): void {
  c.save(); c.translate(x, y); c.scale(k * dir, k); const leg = new Path2D(form);
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke(leg); c.fillStyle = BASE[i % 6]; c.fill(leg); c.save(); c.clip(leg);
  if (i === 0) for (let q = 0; q < 5; q++) box(c, IVORY, -20, 14 + q * 12, 60, 5, 0);
  else if (i === 1) for (let q = 0; q < 14; q++) oval(c, IVORY, -9 + (q % 4) * 13 + (q >> 2) % 2 * 6, 18 + (q >> 2) * 13, 3.4);
  else if (i === 2) { c.strokeStyle = '#c2402e'; c.lineWidth = 4.5; for (let q = 0; q < 5; q++) { c.beginPath(); for (let a = 0; a < 8; a++) c.lineTo(-18 + a * 8, 16 + q * 12 + (a % 2) * 6); c.stroke(); } }
  else if (i === 3) { c.fillStyle = IVORY; c.font = '700 20px sans-serif'; c.textAlign = 'center'; for (const [a, b] of [[0, 30], [0, 52], [18, 62]]) c.fillText('★', a, b); }
  else if (i === 4) { c.fillStyle = '#ffb3c8'; c.font = '700 19px sans-serif'; c.textAlign = 'center'; for (const [a, b] of [[0, 28], [-1, 47], [16, 62]]) c.fillText('♥', a, b); }
  else for (let q = 0; q < 24; q++) if ((q + (q >> 2)) % 2) box(c, INK, -14 + (q % 4) * 12, 10 + (q >> 2) * 10, 12, 10, 0);
  c.restore(); box(c, i === 5 ? '#e2453a' : IVORY, -14.5, -3, 29, 10, 3); c.restore();
}
/** Spieler der Mannschaft, Füße auf y; feet: Muster der Socken oder -1 für barfuß */
function player(c: Ctx, x: number, y: number, k: number, i: number, feet: number, color: string, up: number, lift = 0): void {
  c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) { const h = d * lift > 0 ? 16 * Math.abs(lift) : 0; line(c, SK[i % 6], 9, 9 * d, -58, 9 * d, -14 - h); if (feet < 0) oval(c, SK[i % 6], 9 * d + 5 * d, -5 - h, 11, 6); else sock(c, 9 * d, -42 - h, 0.62, feet, d); }
  box(c, IVORY, -19, -74, 38, 22, 5); box(c, color, -21, -112, 42, 44, 9); for (const d of [-1, 1]) line(c, SK[i % 6], 8, 20 * d, -102, 32 * d, -92 - 44 * up); c.fillStyle = IVORY; c.font = '800 21px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 0, -89);
  oval(c, SK[i % 6], 0, -130, 16, 18); c.fillStyle = HA[i % 6]; c.beginPath(); c.ellipse(0, -136, 17, 13, 0, Math.PI, 0); c.fill(); for (const d of [-6, 6]) oval(c, INK, d, -130, 2.2); c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.4; c.beginPath(); if (feet < 0) c.arc(0, -119, 4, 0, 7); else c.arc(0, -125, 6, 0.3, 2.8); c.stroke(); c.restore();
}
/** Spieler der Eishockeymannschaft: Helm, dicke Hose, Schlittschuhe; got: Muster der Handschuhe oder -1 für kalte Finger */
function skater(c: Ctx, x: number, y: number, k: number, i: number, got: number, color: string, up: number, lift = 0): void {
  c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) { const h = d * lift > 0 ? 12 * Math.abs(lift) : 0; line(c, '#26304a', 15, 9 * d, -56, 10 * d, -20 - h); box(c, IVORY, 10 * d - 9, -34 - h, 18, 8, 2); box(c, INK, 10 * d - 9, -19 - h, 20, 14, 5); box(c, '#c9d3dc', 10 * d - 12, -4 - h, 27, 4, 1); }
  box(c, '#26304a', -21, -76, 42, 26, 7); box(c, color, -26, -116, 52, 46, 12); box(c, IVORY, -26, -84, 52, 6, 0); const hy = -90 - 42 * up; for (const d of [-1, 1]) { const sh = got < 0 ? 1.4 * Math.sin(38 * lift + d) : 0; line(c, color, 13, 23 * d, -104, 36 * d, (hy - 100) / 2 - 2, 35 * d + sh, hy + (up > 0.4 ? 8 : -4)); if (got < 0) oval(c, SK[i % 6], 35 * d + sh, hy, 6.5); else { c.save(); c.translate(35 * d, hy + (up > 0.4 ? 4 : -6)); if (up > 0.4) c.scale(1, -1); mitt(c, 0, 0, 0.5, got, -d); c.restore(); } }
  c.fillStyle = IVORY; c.font = '800 23px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 0, -98); oval(c, SK[i % 6], 0, -132, 16, 18); c.fillStyle = color; c.beginPath(); c.ellipse(0, -136, 19, 19, 0, Math.PI, 0); c.fill(); box(c, IVORY, -19, -139, 38, 5, 2); for (const d of [-1, 1]) box(c, color, 17 * d - 3, -137, 6, 17, 2);
  for (const d of [-6, 6]) oval(c, INK, d, -129, 2.2); c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.4; c.beginPath(); if (got < 0) { for (let q = 0; q < 5; q++) c.lineTo(-6 + q * 3, -119 + (q % 2) * 3); } else c.arc(0, -124, 6, 0.3, 2.8); c.stroke(); c.restore();
}
/** Eishalle: Bande, Tore, Kringel im Eis */
function rink(c: Ctx, s: SockShot, t: number): void {
  const col = `rgb(${s.color.join()})`, n = s.n ?? 1, g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#1a2a44'); g.addColorStop(1, '#4a6a92'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 44; i++) { const w = n > 1 ? 7 * Math.max(0, Math.sin(t * 4 - i * 0.3)) : 2 * Math.sin(t * 3 + i), x = -40 + i * 25 + (r % 2) * 12; oval(c, [col, IVORY, '#5aa7e0', '#d9604a', '#8d5aa8'][(i * 3 + r * 2) % 5], x, 120 + r * 27 - w, 10, 11); oval(c, SK[(i + r) % 6], x, 106 + r * 27 - w, 7); c.fillStyle = [col, '#e2453a', '#ffd36b'][(i + r) % 3]; c.beginPath(); c.arc(x, 104 + r * 27 - w, 7.4, Math.PI, 0); c.fill(); oval(c, IVORY, x, 96 + r * 27 - w, 2.6); }
  for (let i = 0; i < 6; i++) { const x = 90 + i * 164; box(c, '#33435e', x - 40, -12, 80, 12, 3); glow(c, 'rgba(230,246,255,.55)', x, 6, 80); box(c, '#f4fbff', x - 34, 0, 68, 6, 2); }
  c.fillStyle = '#eaf5fb'; c.fillRect(-60, 312, 1120, 440); box(c, IVORY, -60, 280, 1120, 40, 0); box(c, col, -60, 280, 1120, 7, 0); box(c, '#ffd36b', -60, 314, 1120, 7, 0); for (let i = 0; i < 9; i++) { c.fillStyle = col; c.font = '800 20px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ ★ ★', 60 + i * 125 - ((t * 30) % 125), 301); }
  box(c, '#e2453a', 496, 322, 9, 440, 0); for (const x of [190, 802]) box(c, '#3f8fd8', x, 322, 10, 440, 0); c.strokeStyle = '#3f8fd8'; c.lineWidth = 6; c.beginPath(); c.ellipse(500, 500, 150, 62, 0, 0, 7); c.stroke(); for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(150,185,210,.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(((i * 137) % 1060) - 20, 370 + ((i * 71) % 300), 40 + (i % 4) * 14, 0.4 + i, 1.5 + i); c.stroke(); }
  for (const x of [92, 842]) { c.strokeStyle = '#e2453a'; c.lineWidth = 7; c.strokeRect(x, 326, 66, 48); for (let i = 1; i < 6; i++) line(c, 'rgba(120,140,160,.6)', 1.5, x + i * 11, 328, x + i * 11, 372); for (let i = 1; i < 4; i++) line(c, 'rgba(120,140,160,.6)', 1.5, x + 2, 326 + i * 12, x + 64, 326 + i * 12); }
  const won = [...s.won, ...Array.from({ length: SOCK_PAIRS }, (_, i) => i).filter((i) => !s.won.includes(i))]; for (let i = 0; i < SOCK_PAIRS; i++) skater(c, 275 + i * 90 + 10 * Math.sin(t * 2 + i), 474 + (i % 2) * 14, 1.2, i, won[i], col, 0.75 + 0.25 * Math.sin(t * 5 + i), 0.5 * Math.sin(t * 3 + i * Math.PI)); oval(c, INK, 500 + 60 * Math.sin(t * 1.4), 506, 11, 5);
  for (let i = 0; i < 14 * n; i++) { const q = (t * 0.22 + i * 0.173) % 1; box(c, [GOLD, '#e2453a', '#5aa7e0', IVORY, '#7fe08a'][i % 5], ((i * 113) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 560 * q, 8, 12, 2); }
}
export function drawSock(c: Ctx, s: SockShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') (s.kit ? rink : pitch)(c, s, t); else room(c, s, t, b); c.restore(); }
function room(c: Ctx, s: SockShot, t: number, b: number): void {
  const col = `rgb(${s.color.join()})`, knitted = s.kit ? mitt : sock; c.fillStyle = s.kit ? '#c4d6e6' : '#cfdde2'; c.fillRect(-60, -60, 1120, 460); c.strokeStyle = 'rgba(80,120,140,.22)'; c.lineWidth = 2; for (let y = -40; y < 380; y += 42) { c.beginPath(); c.moveTo(-60, y); c.lineTo(1060, y); c.stroke(); } for (let x = -50; x < 1060; x += 42) { c.beginPath(); c.moveTo(x, -60); c.lineTo(x, 380); c.stroke(); }
  c.fillStyle = '#8a6f5a'; c.fillRect(-60, 352, 1120, 400); for (let i = 0; i < 9; i++) box(c, 'rgba(0,0,0,.12)', -60, 372 + i * 40, 1120, 3, 0);
  for (const x of [64, 850]) { box(c, IVORY, x, 96, 92, 120, 5); box(c, col, x + 8, 104, 76, 104, 3); c.fillStyle = IVORY; c.font = '800 54px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('11', x + 46, 158); }
  // Wäschekorb und Ball
  box(c, '#c99a5a', 58, 300, 104, 74, 8); for (let i = 0; i < 4; i++) box(c, '#a87a3e', 58, 312 + i * 16, 104, 4, 0); for (let i = 0; i < 3; i++) knitted(c, 82 + i * 28, 270 + (i % 2) * 8, 0.6, (i * 2 + 1) % 6); if (s.kit) { line(c, '#b8824a', 9, 940, 236, 886, 366, 842, 370); line(c, INK, 10, 872, 370, 842, 370); oval(c, INK, 822, 374, 15, 7); } else { oval(c, INK, 892, 372, 27); oval(c, IVORY, 892, 372, 24); } if (!s.kit) for (let i = 0; i < 6; i++) oval(c, INK, 892 + (i ? 17 * Math.cos(i * 1.257) : 0), 372 + (i ? 17 * Math.sin(i * 1.257) : 0), i ? 4 : 7);
  box(c, '#2b3a52', X0 - 10, Y0 - 10, W * 6 + 20, H * 2 + 20, 8);
  for (let k = 0; k < SOCK_DOORS; k++) {
    const [x, y] = sockDoor(k), done = s.won.includes(s.lay[k]), open = s.open.includes(k), q = done ? 1 : open ? (k === s.fresh ? ease(b, 0, 0.32) : 1) : 0;
    box(c, '#16202f', x + 3, y + 3, W - 6, H - 6, 5);
    if (q > 0) { if (done && !open) { glow(c, 'rgba(110,220,140,.5)', x + W / 2, y + H / 2, 50); line(c, '#7fe08a', 9, x + 32, y + 66, x + 44, y + 78); line(c, '#7fe08a', 9, x + 44, y + 78, x + 66, y + 50); } else { glow(c, 'rgba(255,236,180,.55)', x + W / 2, y + H / 2, 62); line(c, '#9fb0c2', 4, x + 12, y + 17, x + W - 12, y + 17); c.save(); c.translate(x + W / 2 - 8, y + 18); c.rotate(0.09 * Math.sin(t * 4 + k)); knitted(c, 0, 3, 1.3, s.lay[k]); c.restore(); } }
    const w = (W - 8) * (1 - 0.86 * q); if (done && !open) { box(c, '#3c5a50', x + 4, y + 4, 10, H - 8, 3); continue; }
    box(c, k % 2 ? '#5f93b8' : '#6fa3c8', x + 4, y + 4, w, H - 8, 5); if (q < 0.5) { for (let i = 0; i < 3; i++) box(c, 'rgba(11,18,32,.35)', x + 4 + w * 0.28, y + 16 + i * 8, w * 0.44, 4, 2); c.save(); c.translate(x + 4 + w / 2, y + 72); c.scale(w / (W - 8), 1); oval(c, IVORY, 0, 0, 19); c.fillStyle = INK; c.font = '800 23px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), 0, 1); c.restore(); box(c, GOLD, x + w - 8, y + 66, 6, 20, 3); }
  }
  for (let i = 0; i < SOCK_PAIRS; i++) { const got = s.won[i] ?? -1, last = i === s.won.length - 1 && s.open.length > 1; (s.kit ? skater : player)(c, 268 + i * 93, 556 - (got >= 0 ? (last ? 16 : 4) * Math.abs(Math.sin(t * 6 + i)) : 0), 1.02, i, got, col, got >= 0 ? 0.75 + 0.25 * Math.sin(t * 7 + i) : 0.05, got < 0 ? 0.35 * Math.sin(t * 5 + i) : 0); }
}
function pitch(c: Ctx, s: SockShot, t: number): void {
  const col = `rgb(${s.color.join()})`, n = s.n ?? 1, g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#16234a'); g.addColorStop(1, '#3a5a8a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 44; i++) { const w = n > 1 ? 7 * Math.max(0, Math.sin(t * 4 - i * 0.3)) : 2 * Math.sin(t * 3 + i); oval(c, [col, IVORY, '#e0a03a', '#5aa7e0', '#d9604a'][(i * 3 + r * 2) % 5], -40 + i * 25 + (r % 2) * 12, 120 + r * 27 - w, 10, 11); oval(c, SK[(i + r) % 6], -40 + i * 25 + (r % 2) * 12, 106 + r * 27 - w, 7); }
  for (const x of [70, 930]) { line(c, '#8fa0b4', 8, x, 280, x, 30); for (let i = 0; i < 6; i++) { const a = x - 30 + (i % 3) * 30, d = 14 + (i > 2 ? 22 : 0); glow(c, 'rgba(255,250,220,.6)', a, d, 40); oval(c, '#fffbe6', a, d, 9); } }
  box(c, col, -60, 280, 1120, 34, 0); for (let i = 0; i < 9; i++) { c.fillStyle = IVORY; c.font = '800 22px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ ★ ★', 60 + i * 125 - ((t * 30) % 125), 298); }
  for (let i = 0; i < 12; i++) box(c, i % 2 ? '#3f9a54' : '#48a85e', -60 + i * 96, 314, 97, 440, 0); line(c, 'rgba(255,255,255,.8)', 5, -60, 336, 1060, 336);
  const won = [...s.won, ...Array.from({ length: SOCK_PAIRS }, (_, i) => i).filter((i) => !s.won.includes(i))];
  for (let i = 0; i < SOCK_PAIRS; i++) player(c, 275 + i * 90, 470 + (i % 2) * 14 - 9 * Math.abs(Math.sin(t * 5 + i)), 1.25, i, won[i], col, 0.7 + 0.3 * Math.sin(t * 6 + i), Math.sin(t * 5 + i * Math.PI));
  for (let i = 0; i < 14 * n; i++) { const q = (t * 0.22 + i * 0.173) % 1; box(c, [GOLD, '#e2453a', '#5aa7e0', IVORY, '#7fe08a'][i % 5], ((i * 113) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 560 * q, 8, 12, 2); }
}
export function sockCard(c: WinCtx): string {
  const { s, esc } = c, x = s.sock!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'mittens' : 'socks', 'play:sock')}<b>${esc(t(x.kit ? 'sck_t_1' : 'sck_t'))}</b><p>${esc(t(x.kit ? 'sck_in_1' : 'sck_in'))}</p><div class="aims"><button data-a="film" data-v="${SOCK_FILM}">${c.icon('Footprints')}<span>${esc(t(x.tries ? 'sck_on' : 'sck_go'))}<small>${esc(t('sck_go_s', { a: SOCK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'sock', at: -1 }))}">${esc(t('sck_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
