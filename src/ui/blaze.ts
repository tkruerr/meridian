// Waldbrand: Blick von schräg oben auf 6 mal 4 Waldstücke mit Häusern, Teichen, Feuer und Rauch (1000 breit, das Handy zeigt nur etwa 290 bis 710, unten ab 400 liegt am Rechner die Auswahl).

import { BLAZE_HOMES, BLAZE_ROUNDS, BLAZE_STAB, BLAZE_W, blazeHomes, blazeNext, blazeWind } from '../sim/blaze';
import type { Blaze } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const BLAZE_FILM = 23; // Platz in FILMS (main.ts)
/** drop: Felder, über denen Wasser fällt (aim: schon gewählt); fresh: die neuen Feuer lodern gerade auf */
export interface BlazeShot { x: Pick<Blaze, 'kind' | 'st' | 'wind' | 'round'>; what: 'aim' | 'drop' | 'end'; drop: readonly number[]; fresh?: boolean }
const CW = 60, CH = 62, X0 = 320, Y0 = 82, INK = '#0b1220', GOLD = '#ffd36b';
/** Fläche eines Waldstücks im Bild, zum Antippen. */
export const woodSpot = (i: number): [number, number, number, number] => [X0 + (i % BLAZE_W) * CW, Y0 + Math.floor(i / BLAZE_W) * CH, CW, CH];

function tree(c: Ctx, x: number, y: number, k: number, look: 0 | 1 | 2, t: number): void { // 0 grün, 1 nass, 2 verkohlt
  c.save(); c.translate(x, y); c.scale(k, k); if (look === 2) { line(c, '#2a2624', 5, 0, 2, 0, -20); line(c, '#2a2624', 3, 0, -12, 8, -20); line(c, '#2a2624', 3, 0, -8, -7, -15); c.restore(); return; }
  c.rotate(0.03 * Math.sin(t * 1.6 + x)); line(c, '#6b4526', 5, 0, 3, 0, -8); for (const [w, a, f] of [[15, -4, 0], [12, -15, 1], [8, -25, 2]] as const) { c.fillStyle = look ? ['#2f7f86', '#3a929a', '#4aa6ac'][f] : ['#2f7a41', '#3a8c4c', '#4a9f5a'][f]; c.beginPath(); c.moveTo(-w, a); c.lineTo(0, a - 17); c.lineTo(w, a); c.fill(); } c.restore();
}
function flame(c: Ctx, x: number, y: number, k: number, t: number): void {
  if (k <= 0) return; for (const [f, w, h, o] of [['#e2502a', 13, 38, 0], ['#ff9a3c', 9, 28, 1.3], ['#ffe07a', 5, 16, 2.6]] as const) { const q = h * k * (1 + 0.14 * Math.sin(t * 11 + o + x)), s = 4 * k * Math.sin(t * 7 + o + x * 0.3); c.fillStyle = f; c.beginPath(); c.moveTo(x - w * k, y); c.quadraticCurveTo(x - w * k * 1.1, y - q * 0.5, x + s, y - q); c.quadraticCurveTo(x + w * k * 1.1, y - q * 0.45, x + w * k, y); c.quadraticCurveTo(x, y + 6 * k, x - w * k, y); c.fill(); }
}
function house(c: Ctx, x: number, y: number, i: number, st: number): void {
  if (st === 3) { box(c, '#2a2624', x - 19, y - 14, 38, 16, 2); for (const [a, h] of [[-17, 26], [-4, 18], [13, 30]]) box(c, '#38322e', x + a, y - h, 6, h, 1); return; }
  const roof = ['#c94a44', '#3f78b0', '#8a5ab0'][i % 3]; box(c, '#6b4a35', x + 9, y - 43, 7, 15, 1); box(c, '#f4ead2', x - 19, y - 23, 38, 26, 2); c.fillStyle = roof; c.beginPath(); c.moveTo(x - 25, y - 21); c.lineTo(x, y - 43); c.lineTo(x + 25, y - 21); c.fill(); box(c, '#7a4a2a', x - 5, y - 13, 10, 16, 2); for (const a of [-15, 8]) box(c, '#ffe08a', x + a, y - 16, 7, 8, 1);
}
function copter(c: Ctx, x: number, y: number, t: number, f: string): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 3 + x)); line(c, '#2b3650', 5, 16, -2, 44, -8); line(c, '#2b3650', 3, 44, -16, 44, 0); oval(c, f, 0, 0, 23, 14); oval(c, '#bfe3f5', -10, -3, 10, 8); line(c, '#2b3650', 3, 0, -14, 0, -20); const r = 34 * Math.abs(Math.cos(t * 19)); line(c, 'rgba(30,40,60,.75)', 3.4, -r, -21, r, -21); line(c, '#2b3650', 3, -14, 18, 14, 18); for (const d of [-8, 8]) line(c, '#2b3650', 2, d, 12, d, 18); c.restore();
}
const cloud = (c: Ctx, f: string, x: number, y: number, k: number): void => { for (const [a, b, r] of [[-34, 4, 22], [-8, -8, 30], [24, 0, 25], [46, 8, 16]]) oval(c, f, x + a * k, y + b * k, r * k, r * k * 0.72); };
export function drawBlaze(c: Ctx, s: BlazeShot, t: number, b: number): void {
  const { x } = s, end = s.what === 'end', n = blazeHomes(x), left = BLAZE_ROUNDS - x.round, fires = x.st.filter((v) => v === 1 || v === 2).length; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, -20, 0, 90); g.addColorStop(0, end ? '#5f7f9c' : '#e39a5c'); g.addColorStop(1, end ? '#b9d2de' : '#f6d59a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 160);
  if (end && n === BLAZE_HOMES) ['#e2543f', '#f0953f', '#f6d34f', '#5fae5c', '#4a86c8', '#7d5bb0'].forEach((f, i) => { c.strokeStyle = f; c.globalAlpha = 0.75 * ease(b, 0.3, 1.6); c.lineWidth = 7; c.beginPath(); c.arc(500, 250, 236 - i * 7, Math.PI, 0); c.stroke(); c.globalAlpha = 1; });
  c.fillStyle = '#4f7f56'; c.beginPath(); c.moveTo(-60, 100); for (let a = -60; a <= 1060; a += 40) c.lineTo(a, 62 + 10 * Math.sin(a * 0.013) + 5 * Math.sin(a * 0.05)); c.lineTo(1060, 100); c.fill(); c.fillStyle = '#7fae5c'; c.fillRect(-60, 74, 1120, 640);
  for (let i = 0; i < 70; i++) { const a = (i * 137) % 1100 - 40, d = 96 + ((i * 89) % 470); if (a > X0 - 26 && a < X0 + 6 * CW + 26 && d < Y0 + 4 * CH + 26) continue; if (i % 3) { line(c, '#669548', 2.4, a - 4, d, a - 6, d - 7); line(c, '#669548', 2.4, a, d, a, d - 9); line(c, '#669548', 2.4, a + 4, d, a + 6, d - 7); } else if (d < 360) tree(c, a, d + 12, 1.15, 0, t); }
  box(c, 'rgba(40,74,34,.4)', X0 - 8, Y0 - 6, 6 * CW + 16, 4 * CH + 14, 12);
  const next = s.what === 'aim' ? blazeNext(x, s.drop) : []; let homes = 0;
  for (let i = 0; i < x.kind.length; i++) {
    const [cx, cy] = [X0 + (i % BLAZE_W) * CW + CW / 2, Y0 + Math.floor(i / BLAZE_W) * CH + CH - 12], v = x.st[i], k = x.kind[i], soak = s.what === 'drop' && s.drop.includes(i) && b > 1, look = v === 3 ? 2 : v === 4 || soak ? 1 : 0;
    box(c, v === 3 ? '#4a423a' : look === 1 ? '#5f9f90' : v ? '#8a7440' : (i + Math.floor(i / BLAZE_W)) % 2 ? '#6f9f4e' : '#77a854', cx - CW / 2 + 1.5, cy - CH + 13.5, CW - 3, CH - 3, 7);
    if (k === 1) { oval(c, '#3f86b0', cx, cy - 18, 25, 18); oval(c, '#6fb4d6', cx - 3, cy - 22, 18, 10); const q = (t * 0.4 + i * 0.3) % 1; c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(cx + 4, cy - 18, 5 + 14 * q, 3 + 8 * q, 0, 0, 7); c.stroke(); if (i % 2) { oval(c, '#fff', cx - 6, cy - 22, 7, 4.5); oval(c, '#fff', cx - 12, cy - 28, 3.6); line(c, '#e6952f', 2.4, cx - 16, cy - 28, cx - 19, cy - 27); } }
    else if (k === 2) { house(c, cx, cy, homes++, v); if (look === 1) oval(c, 'rgba(120,200,230,.35)', cx, cy - 8, 26, 9); }
    else { tree(c, cx - 14, cy - 12, 0.82, look, t); tree(c, cx + 13, cy - 9, 0.9, look, t); tree(c, cx - 2, cy + 5, 1, look, t); }
    if (look === 1) for (let q = 0; q < 3; q++) { const u = (t * 0.7 + q / 3 + i * 0.1) % 1; oval(c, `rgba(210,240,255,${0.9 * (1 - u)})`, cx - 15 + q * 15, cy - 26 + 26 * u, 2.4, 3.6); }
    if ((v === 1 || v === 2) && !end) { const e = soak ? 1 - ease(b, 1, 1.5) : v === 1 && s.fresh ? ease(b, 0.1 + (i % 4) * 0.08, 0.7) : 1, z = (v === 1 ? 0.8 : 1.15) * e; glow(c, `rgba(255,150,60,${0.45 * e})`, cx, cy - 16, 44); flame(c, cx - 13, cy - 3, z * 0.8, t); flame(c, cx + 13, cy - 1, z * 0.85, t + 1); flame(c, cx, cy + 4, z, t + 2); }
    if (v === 3) for (let q = 0; q < 2; q++) { const u = (t * 0.3 + q / 2 + i * 0.17) % 1; oval(c, `rgba(120,116,112,${0.4 * (1 - u)})`, cx + 6 * Math.sin(u * 5 + i), cy - 14 - 32 * u, 5 + 8 * u); }
    if (next.includes(i)) { for (let q = 0; q < 4; q++) { const u = (t * 0.5 + q / 4 + i * 0.11) % 1; oval(c, `rgba(70,64,62,${0.62 * (1 - u)})`, cx + 9 * Math.sin(u * 6 + q + i), cy - 8 - 42 * u, 7 + 7 * u); } c.strokeStyle = `rgba(255,110,60,${0.65 + 0.3 * Math.sin(t * 5)})`; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.roundRect(cx - CW / 2 + 4, cy - CH + 16, CW - 8, CH - 8, 7); c.stroke(); c.setLineDash([]); }
    if (s.what === 'aim' && s.drop.includes(i)) { c.strokeStyle = '#dff4ff'; c.lineWidth = 4; c.beginPath(); c.roundRect(cx - CW / 2 + 4, cy - CH + 16, CW - 8, CH - 8, 7); c.stroke(); const r = 5 * Math.sin(t * 5); c.fillStyle = '#4fb4e8'; c.beginPath(); c.moveTo(cx, cy - 46 + r); c.quadraticCurveTo(cx + 15, cy - 24 + r, cx, cy - 18 + r); c.quadraticCurveTo(cx - 15, cy - 24 + r, cx, cy - 46 + r); c.fill(); }
  }
  // Hubschrauber: warten unten, fliegen zum Abwurf hin
  const home = [[404, 372], [596, 372]]; if (!end) home.forEach(([hx, hy], h) => {
    const at = s.what === 'drop' ? s.drop[h] : undefined, q = at === undefined ? 0 : ease(b, 0, 0.8), tx = at === undefined ? hx : X0 + (at % BLAZE_W) * CW + CW / 2, ty = at === undefined ? hy : Y0 + Math.floor(at / BLAZE_W) * CH - 22, px = hx + (tx - hx) * q, py = hy + (ty - hy) * q;
    if (at !== undefined && b > 0.75 && b < 1.9) for (let d = 0; d < 16; d++) { const u = (b * 2.4 + d / 16) % 1; oval(c, `rgba(150,215,250,${0.9 * (1 - u * 0.4)})`, px + ((d * 7) % 26) - 13, py + 20 + 58 * u, 3.4, 7); }
    if (at === undefined) oval(c, 'rgba(20,50,20,.3)', px, py + 30, 30, 6); copter(c, px, py, t, ['#d9483a', '#e6a43a'][h]);
  });
  // Windfahne mit Pfeil für jetzt, klein daneben die nächste Runde
  if (!end) { const arrow = (ax: number, ay: number, d: number, k: number, f: string): void => { c.save(); c.translate(ax, ay); c.rotate((d - 1) * (Math.PI / 2)); c.scale(k, k); line(c, f, 9, -20, 0, 12, 0); c.fillStyle = f; c.beginPath(); c.moveTo(26, 0); c.lineTo(8, -14); c.lineTo(8, 14); c.fill(); c.restore(); }, p = 4 * Math.sin(t * 4), w = blazeWind(x); oval(c, INK, 264, 150, 36); oval(c, '#1d3a5c', 264, 150, 32); arrow(264 + (w === 1 ? p : 0), 150 + (w === 1 ? 0 : (w - 1) * p), w, 0.95, '#fff'); if (left > 1) { const m = blazeWind(x, 1); oval(c, INK, 264, 218, 23); oval(c, m === w ? '#1d3a5c' : '#a34a1e', 264, 218, 20); arrow(264, 218, m, 0.56, m === w ? 'rgba(255,255,255,.6)' : GOLD); }
    // Regenwolke rückt näher
    const far = left / BLAZE_ROUNDS; cloud(c, '#5d6b80', 736 + 40 * far, 116 - 6 * far, 0.72 + 0.3 * (1 - far)); cloud(c, '#7c8a9e', 742 + 40 * far, 110 - 6 * far, 0.6 + 0.3 * (1 - far)); if (left <= 2) for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i / 9) % 1; line(c, `rgba(190,220,245,${0.8 * (1 - u)})`, 2.4, 715 + i * 10, 136 + 40 * u, 712 + i * 10, 146 + 40 * u); } }
  else {
    for (let i = 0; i < 5; i++) cloud(c, fires ? 'rgba(110,124,146,.9)' : 'rgba(255,255,255,.85)', ((i * 240 + t * 12) % 1240) - 110, 34 + (i % 2) * 16, 1.3); if (fires) for (let i = 0; i < 90; i++) { const u = (t * 1.3 + i * 0.137) % 1; line(c, 'rgba(205,230,250,.55)', 2.2, (i * 97) % 1040 - 10, 40 + 500 * u, (i * 97) % 1040 - 15, 54 + 500 * u); }
    for (let i = 0; i < 7; i++) { const px = 344 + i * 52, j = n ? 9 * Math.abs(Math.sin(t * 4 + i)) : 0, f = i % 3 ? ['#5fa8d8', '#a06ac8', '#e6b93f', '#5f9a4c'][i % 4] : '#2b3650'; oval(c, 'rgba(20,50,20,.3)', px, 394, 13, 4); box(c, '#26324f', px - 7, 372 - j, 14, 21, 3); c.fillStyle = f; c.beginPath(); c.moveTo(px - 13, 377 - j); c.quadraticCurveTo(px, 338 - j, px + 13, 377 - j); c.fill(); for (const d of [-1, 1]) line(c, f, 5, px + d * 9, 358 - j, px + d * (n ? 18 : 13), (n ? 340 : 375) - j); oval(c, ['#e8b98c', '#8a5a3c', '#f0c9a4', '#b97f56'][i % 4], px, 340 - j, 9); if (!(i % 3)) { oval(c, '#d9483a', px, 335 - j, 11, 7); oval(c, '#d9483a', px, 338 - j, 14, 3); } }
  }
  if (fires > 5 && !end) { c.fillStyle = `rgba(255,120,40,${0.05 + 0.03 * Math.sin(t * 3)})`; c.fillRect(-60, -60, 1120, 800); }
  c.restore();
}
export function blazeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.blaze!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('wildfire', 'play:blaze')}<b>${esc(t('blz_t'))}</b><p>${esc(t('blz_in'))}</p><div class="aims"><button data-a="film" data-v="${BLAZE_FILM}">${c.icon('Flame')}<span>${esc(t(x.round ? 'blz_on' : 'blz_go'))}<small>${esc(t('blz_go_s', { a: BLAZE_STAB[BLAZE_HOMES] }))}</small></span></button></div><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
