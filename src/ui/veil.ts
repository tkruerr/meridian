// Tarnnetze: Fahrzeug im Gelände, feindliches Flugzeug darüber (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { figure } from './folk';
import { VEIL_LANDS, VEIL_STAB, type VeilNet } from '../sim/veil';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const VEIL_FILM = 48; // Platz in FILMS (main.ts)
/** nets: zur Auswahl; on: Dieses Netz liegt über dem Fahrzeug; ok: Es passt; car: 0 Panzer, 1 Lastwagen, 2 Funkwagen */
export interface VeilShot { /** 1: Chamäleons */ kit?: number; what: 'field' | 'end'; land: number; car: number; nets?: readonly VeilNet[]; on?: VeilNet; ok?: boolean; n?: number }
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
/** 1: Chamäleons statt Fahrzeuge. Umriss mit Ringelschwanz, y ist der Boden, schaut nach rechts */
function cham(c: Ctx, x: number, y: number, k: number): void {
  const p = (a: number, b: number): [number, number] => [x + a * k, y + b * k]; c.beginPath(); c.moveTo(...p(-74, -36)); c.bezierCurveTo(...p(-64, -104), ...p(6, -122), ...p(48, -90)); c.quadraticCurveTo(...p(50, -122), ...p(70, -128)); c.quadraticCurveTo(...p(104, -112), ...p(122, -76)); c.quadraticCurveTo(...p(112, -58), ...p(80, -56)); c.quadraticCurveTo(...p(58, -26), ...p(8, -24)); c.quadraticCurveTo(...p(-44, -20), ...p(-74, -36)); c.closePath();
  c.moveTo(...p(-68, -34)); c.arc(...p(-94, -34), 26 * k, 0, Math.PI * 2); c.closePath(); for (const l of [-46, -14, 28, 54]) { c.roundRect(x + (l - 7) * k, y - 48 * k, 14 * k, 44 * k, 6 * k); c.roundRect(x + (l - 10) * k, y - 10 * k, 26 * k, 10 * k, 5 * k); }
}
/** Auge, Mund und Ringel; gone: gut getarnt, nur das Auge verrät sich noch */
function chamface(c: Ctx, x: number, y: number, k: number, t: number, i: number, gone: boolean, look = 0): void {
  c.save(); c.translate(x, y); c.scale(k, k); const w = Math.sin(t * 1.3 + i * 2) > 0.95 ? 0.15 : 1; if (!gone) { c.strokeStyle = 'rgba(20,50,30,.5)'; c.lineWidth = 3.4; c.beginPath(); for (let q = 0; q < 26; q++) { const a = q * 0.42, r = 20 - q * 0.74; c.lineTo(-94 + r * Math.cos(a), -34 + r * Math.sin(a)); } c.stroke(); c.strokeStyle = '#3a5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(118, -74); c.quadraticCurveTo(98, -62, 80, -70); c.stroke(); for (let q = 0; q < 6; q++) oval(c, 'rgba(255,255,255,.4)', -46 + q * 16, -76 - 12 * Math.sin((q + 0.6) * 0.55), 4.4); oval(c, '#ff9a8a', 84, -76, 5, 3.4); }
  if (!gone) oval(c, '#d8f49a', 84, -94, 15, 15); oval(c, '#fff', 84, -94, 10.5, 10.5 * w); oval(c, INK, 84 + 5 * Math.cos(look || t * 0.9 + i), -94 + 5 * Math.sin(look || t * 0.9 + i) * w, 4.8, 4.8 * w); c.restore();
}
/** Der Spion aus dem Nachbarland: ein Papagei mit Kopfhörern */
function parrot(c: Ctx, x: number, y: number, k: number, t: number, shout: boolean): void {
  c.save(); c.translate(x, y + 4 * Math.sin(t * 5)); c.scale(k, k); const w = Math.sin(t * 11);
  for (const [f, a] of [['#3a7ae0', 6], ['#ffc83a', 0], ['#e8483a', -6]] as const) line(c, f, 8, -30, a * 0.6, -70, a + 8); c.fillStyle = '#c03428'; c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(-30, -20 - 30 * w, -2, -44 * w - 6); c.quadraticCurveTo(12, -20 * w, 14, -6); c.fill(); oval(c, '#f0523f', 0, 0, 36, 18, -0.08); oval(c, '#f0523f', 34, -13, 18, 17); oval(c, '#fff4e4', 40, -13, 10, 10); oval(c, INK, 42, -14, 3.6);
  c.fillStyle = '#3a7ae0'; c.beginPath(); c.moveTo(-16, -4); c.quadraticCurveTo(-34, 6 - 34 * w, -10, -40 * w); c.quadraticCurveTo(8, -18 * w, 16, 2); c.fill(); c.fillStyle = '#ffc83a'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-14, -20 * w, 2, -28 * w); c.quadraticCurveTo(10, -10 * w, 14, 3); c.fill();
  const o = shout ? 4 + 4 * Math.abs(Math.sin(t * 12)) : 0; c.fillStyle = '#3c3a44'; c.beginPath(); c.moveTo(49, -22); c.quadraticCurveTo(68, -20, 62, -2 - o * 0.3); c.quadraticCurveTo(56, -8, 49, -8); c.fill(); c.beginPath(); c.moveTo(48, -8 + o * 0.4); c.lineTo(58, -5 + o); c.lineTo(48, 0 + o); c.fill(); c.strokeStyle = '#2a3040'; c.lineWidth = 4; c.beginPath(); c.arc(32, -16, 19, 3.6, 5.6); c.stroke(); box(c, '#2a3040', 21, -24, 10, 17, 4); c.restore();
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
  const K = [1.05, 0.98, 1.15][s.car], hid = !!s.kit && !!s.on && !!s.ok && drop > 0.6;
  if (s.kit) { oval(c, 'rgba(0,0,0,.2)', cx, cy + 34, 110, 9); if (drop < 1) { c.fillStyle = ['#c0f47a', '#ffd06a', '#8fe8c8'][s.car]; cham(c, cx, cy + 36, K); c.fill(); } if (s.on) { c.save(); c.globalAlpha = drop; cham(c, cx, cy + 36, K); c.clip(); weave(c, s.on, s.ok ? -60 : cx - 150, s.ok ? 120 : cy - 130, s.ok ? 1120 : 300, s.ok ? 620 : 180, 1.5); c.restore(); } chamface(c, cx, cy + 36, K, t, s.car, hid, s.on ? Math.atan2(82 - 120, px - cx - 80) : 0); } else vehicle(c, s.car, cx, cy, 1);
  if (s.on && !s.kit) { c.save(); c.globalAlpha = Math.min(1, drop * 2); const y = cy + 32 - 90 * (1 - drop); const hw = s.car ? 136 : 150, hh = [128, 112, 172][s.car]; hump(c, cx, y, hw, hh); c.save(); c.clip(); weave(c, s.on, s.ok ? -60 : cx - hw, s.ok ? 120 - 81 : y - 180, s.ok ? 1120 : hw * 2, s.ok ? 701 : 190, 1.5); net(c, cx - hw, y - 190, hw * 2, 194); c.restore(); if (!s.ok) { c.strokeStyle = 'rgba(10,18,28,.45)'; c.lineWidth = 3; hump(c, cx, y, hw, hh); c.stroke(); } c.restore(); }
  if (s.on) { const cone = c.createLinearGradient(0, 70, 0, 260); cone.addColorStop(0, seen && q >= 0.5 ? 'rgba(255,90,80,.6)' : 'rgba(255,245,190,.6)'); cone.addColorStop(1, 'rgba(255,245,190,.12)'); c.fillStyle = cone; c.beginPath(); c.moveTo(px, 94); c.lineTo(px - 80, 272); c.lineTo(px + 80, 272); c.fill(); }
  if (s.kit) parrot(c, px, 84, 1.05, t, seen && b > 1.6); else plane(c, px, 82, 1.05, t);
  if (s.on && b > 2.7) { c.save(); if (s.kit) c.translate(-122, -6); glow(c, seen ? 'rgba(255,90,80,.8)' : 'rgba(120,230,150,.8)', cx, 148, 42); oval(c, seen ? '#d8453a' : '#2f9a5a', cx, 148, 24); if (seen) { line(c, '#fff', 6, cx, 136, cx, 150); oval(c, '#fff', cx, 159, 3.6); } else { line(c, '#fff', 6, cx - 10, 148, cx - 2, 157); line(c, '#fff', 6, cx - 2, 157, cx + 12, 138); } c.restore(); }
  if (s.nets) s.nets.forEach((n, i) => { const x = NX[i] - NW / 2, y = NY - NH / 2, w = 2.5 * Math.sin(t * 2 + i); box(c, 'rgba(8,14,24,.85)', x - 7, y - 7 + w, NW + 14, NH + 14, 10); weave(c, n, x, y + w, NW, NH, 1.1, i); if (!s.kit) net(c, x, y + w, NW, NH); c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x, y + w, NW, NH); });
  for (let i = 0; i < 4; i++) soldier(c, 318 + i * 122, 512, 1.25, i, t, !s.on || b < 2.7 ? 'look' : seen ? 'oh' : 'glad'); // auf dem Handy unter den Netzen
}
function soldier(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'look' | 'glad' | 'oh'): void { const skin = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4]; figure(c, x, y - (mood === 'glad' ? 7 * Math.abs(Math.sin(t * 5 + i)) : 0) + 28 * k, 1.12 * k, { coat: '#667048', legs: '#4a5236', hat: '#56603c', skin, hair: '#3a2a22', up: mood === 'glad' ? 0.9 + 0.1 * Math.sin(t * 6 + i) : mood === 'oh' ? 0.55 : 0, mood: mood === 'oh' ? 'oh' : 'glad', salute: mood === 'look' && i % 2 === 1 });}
function camp(c: Ctx, s: VeilShot, t: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#1a2450'); g.addColorStop(1, '#e08a5a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); for (let i = 0; i < 30; i++) oval(c, `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`, (i * 173) % 1000, (i * 47) % 150, 1.6);
  for (let i = 0; i < 20; i++) { const x = -20 + i * 56, k = 1 + ((i * 37) % 40) / 60; c.fillStyle = '#1c2f3a'; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(x - 30 * k + q * 6, 300 - q * 26 * k); c.lineTo(x, 246 - q * 26 * k); c.lineTo(x + 30 * k - q * 6, 300 - q * 26 * k); c.fill(); } } c.fillStyle = '#3a4a34'; c.fillRect(-60, 296, 1120, 460);
  for (let i = 0; i < 3; i++) { const x = 350 + i * 150, hid = i < n; if (s.kit) { cham(c, x, 356, 0.58); if (hid) { c.save(); c.clip(); weave(c, VEIL_LANDS[0], x - 80, 260, 160, 100, 0.9); c.restore(); } else { c.fillStyle = ['#c0f47a', '#ffd06a', '#8fe8c8'][i]; c.fill(); } chamface(c, x, 356, 0.58, t, i, hid); } else if (!hid) vehicle(c, i, x, 330, 0.7); else { hump(c, x, 354, 78, 74); c.save(); c.clip(); weave(c, VEIL_LANDS[0], x - 80, 260, 160, 100, 0.9); net(c, x - 80, 260, 160, 100); c.restore(); for (const d of [-14, 14]) { const w = Math.sin(t * 1.3 + i * 2) > 0.93 ? 0.6 : 4.2; oval(c, '#fff', x + d, 318, 6.4, w * 1.4); oval(c, INK, x + d + 1.6 * Math.sin(t), 318, 2.8, w * 0.7); } } }
  glow(c, 'rgba(255,170,80,.75)', 500, 420, 150); for (const d of [-1, 1]) line(c, '#6b4630', 9, 500 - 26 * d, 436, 500 + 26 * d, 424); for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff7a3a', '#ffb04a', '#ffe08a'][i]; const h = (56 - i * 16) * (0.9 + 0.12 * Math.sin(t * 9 + i)); c.beginPath(); c.moveTo(500 - 20 + i * 6, 430); c.quadraticCurveTo(500 - 16 + i * 5, 430 - h * 0.6, 500 + 4 * Math.sin(t * 7), 430 - h); c.quadraticCurveTo(500 + 18 - i * 5, 430 - h * 0.5, 500 + 20 - i * 6, 430); c.fill(); }
  [[332, 0], [416, 1], [586, 2], [670, 3]].forEach(([x, i]) => soldier(c, x, 500, 1.2, i, t, 'glad'));
}
export function veilCard(c: WinCtx): string {
  const { s, esc } = c, x = s.veil!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'chameleon' : 'camp', 'play:veil', x.foe)}<b>${esc(t(x.kit ? 'vl_t_1' : 'vl_t'))}</b><p>${esc(t(x.kit ? 'vl_in_1' : 'vl_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${VEIL_FILM}">${c.icon('Eye')}<span>${esc(t((x.picks.length ? 'vl_on' : 'vl_go') + (x.kit ? '_1' : '')))}<small>${esc(t('vl_go_s', { a: VEIL_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'veil', pick: -1 }))}">${esc(t(x.kit ? 'vl_no_1' : 'vl_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
