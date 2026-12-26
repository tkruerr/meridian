// Tarnnetze: Fahrzeug im Gelände, feindliches Flugzeug darüber (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { VEIL_LANDS, VEIL_STAB, type VeilNet } from '../sim/veil';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const VEIL_FILM = 48; // Platz in FILMS (main.ts)
/** nets: zur Auswahl; on: Dieses Netz liegt über dem Fahrzeug; ok: Es passt; car: 0 Panzer, 1 Lastwagen, 2 Funkwagen */
export interface VeilShot { what: 'field' | 'end'; land: number; car: number; nets?: readonly VeilNet[]; on?: VeilNet; ok?: boolean; n?: number }
export const VEIL_COL = ['#3f7a42', '#7fae52', '#6e4a2c', '#dcc07a', '#c08a3a', '#f4f7fa', '#b4bfc9', '#5c6873', '#a8523c', '#8a5a9c'] as const;
const INK = '#0b1220', GOLD = '#ffd36b', NX = [288, 429, 571, 712] as const, NY = 330, NW = 124, NH = 82;
export const veilSpot = (i: number): [number, number, number, number] => [NX[i] - NW / 2 - 6, NY - NH / 2 - 6, NW + 12, NH + 12];
/** Muster in ein Rechteck malen: Grundfarbe, dann zwei Farben als Flecken, Streifen oder Scherben */
export function weave(c: Ctx, n: VeilNet, x: number, y: number, w: number, h: number, k: number, seed = 0): void {
  const [a, b, d] = n.col.map((i) => VEIL_COL[i]); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h);
  const sx = 34 * k, sy = 27 * k; for (let r = -1; r * sy < h + sy; r++) for (let i = -1; i * sx < w + sx; i++) {
    const v = (i * 7 + r * 13 + seed * 5 + 700) % 11, px = x + i * sx + (v % 4) * 5 * k + (r % 2 ? sx / 2 : 0), py = y + r * sy + (v % 3) * 4 * k; c.fillStyle = (i + r * 2 + 90) % 3 === 0 ? d : b; if ((i * 3 + r + 90) % 4 === 0) continue;
    if (n.shape === 0) { c.beginPath(); c.ellipse(px, py, (10 + (v % 4) * 2) * k, (7 + (v % 3) * 2) * k, v, 0, 7); c.fill(); c.beginPath(); c.ellipse(px + 8 * k, py + 4 * k, 8 * k, 6 * k, 0, 0, 7); c.fill(); }
    else if (n.shape === 1) { c.beginPath(); c.moveTo(px - 17 * k, py); c.quadraticCurveTo(px, py - 9 * k, px + 19 * k, py - 1 * k); c.quadraticCurveTo(px, py + 5 * k, px - 17 * k, py); c.fill(); }
    else { c.beginPath(); c.moveTo(px - 13 * k, py + (v % 3) * 2 * k); c.lineTo(px - 2 * k, py - 11 * k); c.lineTo(px + 14 * k, py - 3 * k); c.lineTo(px + 4 * k, py + 10 * k); c.fill(); }
  }
  c.restore();
}
function net(c: Ctx, x: number, y: number, w: number, h: number): void { c.strokeStyle = 'rgba(10,18,28,.3)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= w; i += 13) { c.moveTo(x + i, y); c.lineTo(x + i, y + h); } for (let i = 0; i <= h; i += 13) { c.moveTo(x, y + i); c.lineTo(x + w, y + i); } c.stroke(); }
export function drawVeil(c: Ctx, s: VeilShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') camp(c, s, t); else field(c, s, t, b); c.restore(); }
function sky(c: Ctx, snow: boolean): void { const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, snow ? '#8fa8bd' : '#6fb0d8'); g.addColorStop(1, snow ? '#dfe8ef' : '#d8ecf2'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 210); }
function plane(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 3)); c.scale(k, k); box(c, '#4a5563', -46, -7, 92, 15, 7); c.fillStyle = '#4a5563'; c.beginPath(); c.moveTo(-44, -4); c.lineTo(-56, -26); c.lineTo(-40, -26); c.lineTo(-26, -5); c.fill(); box(c, '#cfeaf5', 18, -13, 18, 9, 4); box(c, '#38424e', -16, 0, 38, 7, 3); oval(c, '#d8453a', -6, 3, 4); c.globalAlpha = 0.5; oval(c, '#dfe6ec', 49, 0, 3, 19 * Math.abs(Math.sin(t * 30)) + 3); c.globalAlpha = 1; oval(c, INK, 6, 11, 6); oval(c, '#8fd4ff', 7, 12, 3); c.restore();
}
function vehicle(c: Ctx, kind: number, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.28)', 0, 26, 96, 11); const M = '#69737d', L = '#8a95a0', D = '#3c444c';
  if (kind === 0) { box(c, D, -78, 0, 156, 26, 13); for (let i = 0; i < 6; i++) oval(c, '#8a95a0', -60 + i * 24, 13, 8); box(c, M, -84, -18, 168, 20, 6); box(c, L, -38, -44, 72, 28, 10); line(c, M, 9, 32, -32, 104, -38); oval(c, D, -6, -45, 13, 4); }
  else { for (const w of [-54, -22, 50]) { oval(c, D, w, 14, 15); oval(c, L, w, 14, 6); } box(c, M, -80, -6, 160, 14, 4); box(c, L, 34, -42, 44, 40, 7); box(c, '#cfeaf5', 50, -36, 22, 17, 3); if (kind === 1) { box(c, '#7d8891', -80, -52, 108, 48, 14); for (let i = 1; i < 4; i++) line(c, D, 2, -80 + i * 27, -50, -80 + i * 27, -6); } else { box(c, M, -80, -40, 104, 36, 4); line(c, D, 4, -28, -40, -28, -62); c.fillStyle = '#dfe6ec'; c.beginPath(); c.arc(-24, -66, 25, 0.6, 3.6); c.fill(); line(c, D, 3, -28, -62, -12, -82); } }
  c.restore();
}
/** Umriss des Netzes: ein Buckel über dem Fahrzeug */
function hump(c: Ctx, x: number, y: number, w: number, h: number): void { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.8, y - h * 0.7, x - w * 0.42, y - h * 0.86); c.quadraticCurveTo(x, y - h * 1.12, x + w * 0.45, y - h * 0.8); c.quadraticCurveTo(x + w * 0.82, y - h * 0.6, x + w, y); c.closePath(); }
function field(c: Ctx, s: VeilShot, t: number, b: number): void {
  const land = VEIL_LANDS[s.land], snow = s.land === 2; sky(c, snow); for (let i = 0; i < 3; i++) { const x = ((i * 360 + t * 9) % 1200) - 100; oval(c, 'rgba(255,255,255,.75)', x, 40 + (i % 2) * 24, 50, 13); }
  // Hintergrund je Boden
  if (s.land === 3) for (let i = 0; i < 9; i++) { const x = -30 + i * 120, h = 46 + ((i * 53) % 44); c.fillStyle = i % 2 ? '#8b939b' : '#9d6a5c'; c.beginPath(); c.moveTo(x, 122); c.lineTo(x, 122 - h); c.lineTo(x + 26, 108 - h); c.lineTo(x + 44, 126 - h); c.lineTo(x + 78, 116 - h * 0.6); c.lineTo(x + 78, 122); c.fill(); for (let k = 0; k < 2; k++) box(c, '#3c444c', x + 14 + k * 30, 100 - h * 0.3, 11, 13, 1); }
  else for (let i = 0; i < 24; i++) { const x = -30 + i * 46, k = 0.7 + ((i * 37) % 50) / 90; if (s.land === 1 || s.land === 4) { oval(c, s.land === 1 ? '#b79a55' : '#7a5a86', x, 126, 44, 15 * k); continue; } box(c, '#5a3d26', x - 3, 104, 6, 20, 1); c.fillStyle = snow ? '#dbe6ee' : i % 2 ? '#2f6338' : '#3a7540'; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(x - 24 * k + q * 4, 112 - q * 17 * k); c.lineTo(x, 80 - q * 17 * k); c.lineTo(x + 24 * k - q * 4, 112 - q * 17 * k); c.fill(); } }
  weave(c, land, -60, 120, 1120, 620, 1.5);
  // Flugzeug: wartet am Rand, nach der Wahl überfliegt es das Feld mit seinem Suchkegel
  const seen = !!s.on && !s.ok, q = s.on ? ease(b, 0.9, 2.6) : 0, stop = seen ? 0.5 : 1, px = s.on ? 160 + 700 * Math.min(q, stop) + (seen ? 14 * Math.sin(t * 5) * q : 0) : 700 + 26 * Math.sin(t * 0.8), drop = s.on ? ease(b, 0, 0.7) : 0, cx = 500, cy = 214;
  vehicle(c, s.car, cx, cy, 1);
  if (s.on) { c.save(); c.globalAlpha = Math.min(1, drop * 2); const y = cy + 32 - 90 * (1 - drop); const hw = s.car ? 136 : 150, hh = [128, 112, 172][s.car]; hump(c, cx, y, hw, hh); c.save(); c.clip(); weave(c, s.on, s.ok ? -60 : cx - hw, s.ok ? 120 - 81 : y - 180, s.ok ? 1120 : hw * 2, s.ok ? 701 : 190, 1.5); net(c, cx - hw, y - 190, hw * 2, 194); c.restore(); if (!s.ok) { c.strokeStyle = 'rgba(10,18,28,.45)'; c.lineWidth = 3; hump(c, cx, y, hw, hh); c.stroke(); } c.restore(); }
  if (s.on) { const cone = c.createLinearGradient(0, 70, 0, 260); cone.addColorStop(0, seen && q >= 0.5 ? 'rgba(255,90,80,.6)' : 'rgba(255,245,190,.6)'); cone.addColorStop(1, 'rgba(255,245,190,.12)'); c.fillStyle = cone; c.beginPath(); c.moveTo(px, 94); c.lineTo(px - 80, 272); c.lineTo(px + 80, 272); c.fill(); }
  plane(c, px, 82, 1.05, t);
  if (s.on && b > 2.7) { glow(c, seen ? 'rgba(255,90,80,.8)' : 'rgba(120,230,150,.8)', cx, 148, 42); oval(c, seen ? '#d8453a' : '#2f9a5a', cx, 148, 24); if (seen) { line(c, '#fff', 6, cx, 136, cx, 150); oval(c, '#fff', cx, 159, 3.6); } else { line(c, '#fff', 6, cx - 10, 148, cx - 2, 157); line(c, '#fff', 6, cx - 2, 157, cx + 12, 138); } }
  if (s.nets) s.nets.forEach((n, i) => { const x = NX[i] - NW / 2, y = NY - NH / 2, w = 2.5 * Math.sin(t * 2 + i); box(c, 'rgba(8,14,24,.85)', x - 7, y - 7 + w, NW + 14, NH + 14, 10); weave(c, n, x, y + w, NW, NH, 1.1, i); net(c, x, y + w, NW, NH); c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x, y + w, NW, NH); });
  for (let i = 0; i < 4; i++) soldier(c, 318 + i * 122, 512, 1.25, i, t, !s.on || b < 2.7 ? 'look' : seen ? 'oh' : 'glad'); // auf dem Handy unter den Netzen
}
function soldier(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'look' | 'glad' | 'oh'): void {
  const sk = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4]; c.save(); c.translate(x, y - (mood === 'glad' ? 7 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(k, k); oval(c, 'rgba(0,0,0,.28)', 0, 29, 24, 6); for (const d of [-7, 7]) { line(c, '#4a5236', 10, d, -8, d, 22); box(c, INK, d - 7, 20, 14, 9, 3); } box(c, '#667048', -19, -50, 38, 48, 9); box(c, '#4a5236', -19, -20, 38, 7, 2); for (const d of [-9, 9]) box(c, '#58623e', d - 6, -42, 12, 12, 2);
  for (const d of [-1, 1]) { const h = mood === 'glad' ? -84 - 5 * Math.sin(t * 6 + i) : mood === 'oh' ? -64 : d > 0 && i % 2 ? -74 : -22; line(c, '#667048', 9, 17 * d, -43, 25 * d, (h - 43) / 2); line(c, sk, 7, 25 * d, (h - 43) / 2, (mood === 'oh' ? 13 : h < -70 && mood === 'look' ? 15 : 27) * d, h); }
  oval(c, sk, 0, -67, 14, 16); c.fillStyle = '#56603c'; c.beginPath(); c.ellipse(0, -71, 19, 16, 0, Math.PI, 0); c.fill(); box(c, '#56603c', -21, -73, 42, 5, 2); const up = mood === 'look' ? -1.4 : 0; for (const d of [-5, 5]) { oval(c, '#fff', d, -65, 3.6); oval(c, INK, d, -65 + up, 2); } c.strokeStyle = '#6a2e22'; c.lineWidth = 2.4; if (mood === 'oh') oval(c, '#5a2a22', 0, -56, 3, 4); else { c.beginPath(); c.arc(0, -60, 5, 0.3, 2.8); c.stroke(); } c.restore();
}
function camp(c: Ctx, s: VeilShot, t: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#1a2450'); g.addColorStop(1, '#e08a5a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 30; i++) oval(c, `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`, (i * 173) % 1000, (i * 47) % 150, 1.6);
  for (let i = 0; i < 20; i++) { const x = -20 + i * 56, k = 1 + ((i * 37) % 40) / 60; c.fillStyle = '#1c2f3a'; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(x - 30 * k + q * 6, 300 - q * 26 * k); c.lineTo(x, 246 - q * 26 * k); c.lineTo(x + 30 * k - q * 6, 300 - q * 26 * k); c.fill(); } } c.fillStyle = '#3a4a34'; c.fillRect(-60, 296, 1120, 460);
  for (let i = 0; i < 3; i++) { const x = 350 + i * 150, hid = i < n; if (!hid) vehicle(c, i, x, 330, 0.7); else { hump(c, x, 354, 78, 74); c.save(); c.clip(); weave(c, VEIL_LANDS[0], x - 80, 260, 160, 100, 0.9); net(c, x - 80, 260, 160, 100); c.restore(); for (const d of [-14, 14]) { const w = Math.sin(t * 1.3 + i * 2) > 0.93 ? 0.6 : 4.2; oval(c, '#fff', x + d, 318, 6.4, w * 1.4); oval(c, INK, x + d + 1.6 * Math.sin(t), 318, 2.8, w * 0.7); } } }
  glow(c, 'rgba(255,170,80,.75)', 500, 420, 150); for (const d of [-1, 1]) line(c, '#6b4630', 9, 500 - 26 * d, 436, 500 + 26 * d, 424); for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff7a3a', '#ffb04a', '#ffe08a'][i]; const h = (56 - i * 16) * (0.9 + 0.12 * Math.sin(t * 9 + i)); c.beginPath(); c.moveTo(500 - 20 + i * 6, 430); c.quadraticCurveTo(500 - 16 + i * 5, 430 - h * 0.6, 500 + 4 * Math.sin(t * 7), 430 - h); c.quadraticCurveTo(500 + 18 - i * 5, 430 - h * 0.5, 500 + 20 - i * 6, 430); c.fill(); }
  [[332, 0], [416, 1], [586, 2], [670, 3]].forEach(([x, i]) => soldier(c, x, 500, 1.2, i, t, 'glad'));
}
export function veilCard(c: WinCtx): string {
  const { s, esc } = c, x = s.veil!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('camp')}<b>${esc(t('vl_t'))}</b><p>${esc(t('vl_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${VEIL_FILM}">${c.icon('Eye')}<span>${esc(t(x.picks.length ? 'vl_on' : 'vl_go'))}<small>${esc(t('vl_go_s', { a: VEIL_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'veil', pick: -1 }))}">${esc(t('vl_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
