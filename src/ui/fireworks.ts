// Das Kettenfeuerwerk im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 372): Nacht über der Stadt,
// Papierlaternen in drei Größen, um jede ihr Funkenkreis. Eine Kette läuft in Schritten von FUSE Sekunden durch den Himmel.

import { FIREWORKS_REACH, FIREWORKS_STAB, fireworksBegun, fireworksChain, fireworksSky } from '../sim/fireworks';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const FIREWORKS_FILM = 98, FUSE = 0.42; // Platz in FILMS (main.ts), Sekunden je Schritt der Kette
/** sky: lit bisherige Anfänge, was schon vorher brannte; burn: neuer Anfang, der jetzt läuft; tell: Anfänge, die gereicht hätten; n: Ergebnis am Ende */
export interface FireworksShot { /** 1: ansteckendes Lachen */ kit?: number; what: 'scene' | 'sky' | 'end'; seed: number; round: number; lit?: readonly number[]; burn?: number; tell?: readonly number[]; n?: number }
const COL = ['#ffb45a', '#ff7a6a', '#8ad0ff', '#c9a0ff', '#8ae0a4', '#ffe08a'], SIZE = [11, 16, 22];
export const fireworksSpot = (x: { x: number; y: number }): readonly [number, number, number, number] => [x.x - 30, x.y - 30, 60, 60];
/** Wie lange die neue Kette läuft, in Sekunden */
export function burnTime(seed: number, round: number, lit: readonly number[], at: number): number { const m = fireworksSky(seed, round), was = fireworksChain(m.hits, lit); return FUSE * (Math.max(...fireworksChain(m.hits.map((h) => h.filter((j) => was[j] < 0)), [at])) + 1); }
function lamp(c: Ctx, x: number, y: number, r: number, col: string, t: number): void {
  const q = 2.4 * Math.sin(t * 1.3 + x); c.save(); c.translate(x, y + q); glow(c, 'rgba(255,206,130,.6)', 0, 0, r * 2.3); line(c, '#2a2038', 1.6, 0, r, 0, r + 9); oval(c, '#ffd27a', 0, r + 10, 2.4, 3); oval(c, 'rgba(24,18,40,.8)', 0, 0, r * 0.98 + 1.6, r * 1.12 + 1.6); oval(c, col, 0, 0, r * 0.98, r * 1.12); oval(c, 'rgba(255,246,214,.55)', 0, r * 0.2, r * 0.5, r * 0.66);
  c.strokeStyle = 'rgba(70,34,40,.35)'; c.lineWidth = 1.2; for (const k of [0.34, 0.72]) { c.beginPath(); c.ellipse(0, 0, r * 0.98 * k, r * 1.12, 0, 0, 7); c.stroke(); } box(c, '#3a2a44', -r * 0.44, -r * 1.24, r * 0.88, 4.4, 1.6); box(c, '#3a2a44', -r * 0.38, r * 0.98, r * 0.76, 4, 1.6); c.restore();
}
/** Eine Blüte aus Funken: a Sekunden nach dem Platzen, Reichweite R; später bleibt ein zarter Stern stehen */
function bloom(c: Ctx, x: number, y: number, R: number, col: string, a: number, t: number): void {
  if (a < 0) return; const k = ease(a, 0, FUSE), fade = 1 - ease(a, 0.6, 1.9), n = Math.round(R / 7.5); c.save(); if (a < 0.5) glow(c, 'rgba(255,240,200,.95)', x, y, 30 + R * 0.7 * (1 - a * 2));
  if (fade > 0) { c.globalAlpha = 0.5 * fade; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R * k, 0, 7); c.stroke(); for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2 + x, d = R * k * (i % 2 ? 1 : 0.68), dy = 16 * a * a; c.globalAlpha = 0.55 * fade; line(c, col, 2.6, x + d * 0.45 * Math.cos(w), y + d * 0.45 * Math.sin(w) + dy * 0.4, x + d * Math.cos(w), y + d * Math.sin(w) + dy); c.globalAlpha = fade; oval(c, '#fff4d0', x + d * Math.cos(w), y + d * Math.sin(w) + dy, 2.8, 2.8); } }
  const st = ease(a, 0.3, 1); if (st) { c.globalAlpha = st * (0.8 + 0.2 * Math.sin(t * 2.4 + y)); glow(c, 'rgba(255,220,140,.7)', x, y, 26); for (let i = 0; i < 8; i++) { const w = (i * Math.PI) / 4, d = i % 2 ? 9 : 15; line(c, col, 2.6, x + 4 * Math.cos(w), y + 4 * Math.sin(w), x + d * Math.cos(w), y + d * Math.sin(w)); } oval(c, '#fff8e0', x, y, 4, 4); } c.restore();
}
function night(c: Ctx, t: number, crowd: boolean): void {
  box(c, '#1b2348', -60, -60, 1120, 700, 0); for (const x of [120, 500, 880]) glow(c, 'rgba(150,90,130,.3)', x, 400, 300); for (let i = 0; i < 46; i++) { c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.4 + i * 2); oval(c, '#dfe8ff', (i * 173) % 1000, 14 + ((i * 97) % 280), 1.3, 1.3); } c.globalAlpha = 1;
  c.fillStyle = '#141a36'; for (let i = 0; i < 26; i++) { const x = -50 + i * 44, h = 34 + ((i * 53) % 46); c.fillRect(x, 392 - h, 40, 260); if (i % 3 === 0) { c.beginPath(); c.moveTo(x - 3, 392 - h); c.lineTo(x + 20, 372 - h); c.lineTo(x + 43, 392 - h); c.fill(); } } for (let i = 0; i < 60; i++) if (i % 4) box(c, 'rgba(255,206,120,.6)', -40 + ((i * 91) % 1060), 362 + ((i * 37) % 30), 5, 7, 1); box(c, '#0f142b', -60, 396, 1120, 400, 0);
  if (crowd) for (let i = 0; i < 17; i++) figure(c, 212 + i * 36, 452 + (i % 3) * 13, 0.92, { coat: ['#5a4a72', '#3f5f7e', '#7a4a4a', '#4a6a5a'][i % 4], skin: ['#d8a078', '#a8704c', '#e4b48c'][i % 3], hair: ['#4a3028', '#2c2430', '#8a5a34'][(i >> 1) % 3], up: 0.25 + 0.2 * Math.sin(t * 2 + i), mood: 'glad', i });
}
// Zweite Welt: ansteckendes Lachen in einer langweiligen Sitzung
const JACKET = ['#8a4a4a', '#4a6a8a', '#6a5a8a', '#4a7a5e', '#a87a3a', '#5a5a6a'], FACE = ['#e4b48c', '#a8704c', '#d8a078', '#8a5a3a'], MANE = ['#4a3028', '#c8c8d0', '#2c2430', '#8a5a34', '#d8b060'];
/** Abgeordnete am Pult: joy 0 gelangweilt bis 1 vor Lachen kaum zu halten; r 0 bis 2 heißt leise, mittel, laut */
function member(c: Ctx, x: number, y: number, r: number, i: number, joy: number, t: number): void {
  const k = [0.98, 1.2, 1.46][r], hop = joy * 3.5 * Math.abs(Math.sin(t * 9 + i)), nod = joy ? 0 : 2 * Math.max(0, Math.sin(t * 0.9 + i * 1.7)), skin = FACE[(i * 3) % 4], hair = MANE[(i * 2) % 5], long = i % 3 === 1; c.save(); c.translate(x, y); c.scale(k, k); c.save(); c.translate(0, -hop); c.rotate(joy * 0.09 * Math.sin(t * 9 + i)); box(c, 'rgba(20,14,22,.6)', -16.6, 5, 33.2, 21, 9); box(c, JACKET[i % 6], -15, 6.6, 30, 20, 8); c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(-5, 7); c.lineTo(5, 7); c.lineTo(0, 17); c.fill(); if (!long) line(c, '#c8503e', 2.6, 0, 9, 0, 18);
  c.translate(0, nod); if (long) box(c, hair, -13.4, -12, 26.8, 22, 9); oval(c, 'rgba(20,14,22,.6)', 0, -5, 13.4, 14.4); oval(c, skin, 0, -4, 12, 13); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -8, 12.8, 11, 0, Math.PI, 0); c.fill(); if (r === 2) for (const d of [-1, 1]) oval(c, hair, d * 4.4, 1.6, 5, 2.4);
  for (const d of [-4.6, 4.6]) if (joy) { line(c, '#2a1c22', 1.7, d - 2.6, -4, d, -6.4); line(c, '#2a1c22', 1.7, d, -6.4, d + 2.6, -4); oval(c, 'rgba(150,215,250,.9)', d * 2 + d * 0.3 * Math.sin(t * 7), -1 + 3 * Math.abs(Math.sin(t * 5 + i)), 1.6, 2.4); } else { oval(c, '#fff', d, -4.4, 2.6, 2.2); oval(c, '#2a1c22', d, -3.8, 1.3, 1.4); box(c, skin, d - 3, -7.6, 6, 3.2, 1); line(c, '#2a1c22', 1.3, d - 2.8, -4.4, d + 2.8, -4.4); }
  if (joy) { oval(c, '#6a1c26', 0, 3.4, 5.6, 4.2 + 1.2 * Math.sin(t * 12 + i)); box(c, '#fff', -4, 0.2, 8, 2, 1); oval(c, '#e87a7a', 0, 6, 3, 1.4); } else line(c, '#7a3a34', 1.6, -3, 4.2, 3, 4.2); c.restore(); box(c, 'rgba(20,14,22,.5)', -21, 18.4, 42, 13, 3); box(c, '#a8703c', -20, 18, 40, 11, 3); box(c, '#d09a5c', -20, 18, 40, 3, 1.4); box(c, '#f4efe4', -9, 15.6, 12, 4, 0); c.restore();
}
function chamber(c: Ctx, t: number, joy: boolean): void {
  const g = c.createLinearGradient(0, -60, 0, 340); g.addColorStop(0, '#6a4650'); g.addColorStop(1, '#c08a70'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 700); for (const x of [90, 190, 810, 910]) { box(c, '#d8c4a4', x - 15, -60, 30, 400, 2); box(c, 'rgba(90,60,50,.25)', x + 5, -60, 10, 400, 0); box(c, '#e8d8bc', x - 21, 318, 42, 16, 2); } for (const [y, w, f] of [[70, 640, '#5a8a7a'], [140, 720, '#4e7c70'], [214, 800, '#447066'], [292, 900, '#3a625c']] as const) { oval(c, 'rgba(20,12,20,.25)', 500, y + 82, w / 2 + 10, 98); oval(c, '#c8a060', 500, y + 74, w / 2 + 3, 98); oval(c, f, 500, y + 80, w / 2, 97); } box(c, '#4a3a44', -60, 404, 1120, 300, 0);
  for (const x of [330, 500, 670]) { line(c, '#e0b850', 2.4, x, -60, x, 16); glow(c, 'rgba(255,220,150,.55)', x, 26, 44); oval(c, '#fff0c8', x, 26, 12, 9); } const a = t * 0.12; oval(c, '#e0b850', 142, 96, 27, 27); oval(c, '#fff8e8', 142, 96, 23, 23); line(c, '#2a2030', 3, 142, 96, 142 + 11 * Math.sin(a / 12), 96 - 11 * Math.cos(a / 12)); line(c, '#2a2030', 2.2, 142, 96, 142 + 18 * Math.sin(a), 96 - 18 * Math.cos(a));
  box(c, 'rgba(20,12,20,.4)', 436, 408, 134, 78, 6); box(c, '#8a5230', 430, 400, 140, 80, 6); box(c, '#b0744a', 430, 400, 140, 9, 3); oval(c, '#e0b850', 500, 440, 17, 17); oval(c, '#8a5230', 500, 440, 11, 11); figure(c, 500, 474, 1.2, { coat: '#3a4456', skin: '#e4b48c', hair: '#c8c8d0', up: joy ? 0.7 : 0.2, mood: joy ? 'glad' : 'oh', i: 0 }); box(c, '#8a5230', 430, 428, 140, 52, 6); box(c, '#b0744a', 430, 424, 140, 9, 3); for (let i = 0; i < 4; i++) box(c, i % 2 ? '#fff' : '#e8e0d0', 446, 419 - i * 4, 40, 4, 0);
}
/** Lachwelle um eine Person: a Sekunden nach dem Losprusten, Reichweite R */
function haha(c: Ctx, x: number, y: number, R: number, col: string, a: number): void {
  if (a < 0 || a > 1.9) return; const k = ease(a, 0, FUSE), fade = 1 - ease(a, 0.6, 1.8), n = Math.round(R / 17); c.save(); c.globalAlpha = 0.5 * fade; c.strokeStyle = col; c.lineWidth = 3; for (const q of [1, 0.72]) { c.beginPath(); c.arc(x, y, R * k * q, 0, 7); c.stroke(); } c.globalAlpha = fade * ease(a, 0.14, 0.3); c.textAlign = 'center'; c.font = '800 17px sans-serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(42,24,38,.8)'; for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2 + x, d = R * k * (i % 2 ? 0.9 : 0.6), px = x + d * Math.cos(w), py = y + d * Math.sin(w) - 8 * a; c.strokeText('HA', px, py); c.fillStyle = i % 2 ? '#fff4d0' : col; c.fillText('HA', px, py); } c.restore();
}
function session(c: Ctx, s: FireworksShot, t: number, b: number): void {
  const m = fireworksSky(s.seed, s.round), end = s.what === 'end'; if (s.what !== 'sky') { chamber(c, t, end); const n = s.n ?? 1, on = end ? [0, 4, 8, 12][n] : 0; for (let i = 0; i < 12; i++) { const row = Math.floor(i / 4), x = 500 + ((i % 4) - 1.5) * (102 + row * 12), y = 176 + row * 70; member(c, x, y, (i * 5) % 3, i, i * 7 % 12 < on ? 1 : 0, t); if (i * 7 % 12 < on) haha(c, x, y, 62, COL[i % 6], (t + i * 0.37) % 2.6); } return; }
  const lit = s.lit ?? [], was = fireworksChain(m.hits, lit), run = s.burn === undefined ? was.map(() => -1) : fireworksChain(m.hits.map((h) => h.filter((j) => was[j] < 0)), [s.burn]), free = (i: number): boolean => was[i] < 0 && (run[i] < 0 || b < 0.35 + run[i] * FUSE), since = (i: number): number => (was[i] >= 0 ? 9 : b - 0.35 - run[i] * FUSE); chamber(c, t, m.all.every((_, i) => !free(i)));
  m.all.forEach((l, i) => { if (!free(i)) return; const best = s.tell?.includes(i); c.save(); c.globalAlpha = best ? 1 : s.tell ? 0.14 : 0.8; c.strokeStyle = best ? '#ffe08a' : COL[i % 6]; c.lineWidth = best ? 3.4 : 2.2; c.setLineDash(best ? [] : [5, 7]); c.beginPath(); c.arc(l.x, l.y, FIREWORKS_REACH[l.r], 0, 7); c.stroke(); c.restore(); if (best) glow(c, 'rgba(255,224,138,.9)', l.x, l.y, 50 + 6 * Math.sin(t * 4)); });
  m.all.map((_, i) => i).sort((p, q) => m.all[p].y - m.all[q].y).forEach((i) => { const l = m.all[i]; if (!free(i)) glow(c, 'rgba(255,220,140,.55)', l.x, l.y, 44); member(c, l.x, l.y, l.r, i, free(i) ? 0 : 1, t); }); m.all.forEach((l, i) => { if (!free(i)) haha(c, l.x, l.y, FIREWORKS_REACH[l.r], COL[i % 6], since(i)); });
  if (s.burn !== undefined && b < 0.4) { const l = m.all[s.burn], q = ease(b, 0, 0.35), x = 500 + (l.x + 14 - 500) * q, y = 380 + (l.y - 12 - 380) * q; c.save(); c.translate(x, y); c.rotate(-0.7 + 0.3 * Math.sin(b * 40)); line(c, '#f4efe4', 2.4, 0, 14, 0, -4); c.fillStyle = '#f4a0c0'; c.beginPath(); c.ellipse(0, -14, 7, 15, 0, 0, 7); c.fill(); line(c, '#fff', 1.4, 0, 0, 0, -26); c.restore(); }
}
export function drawFireworks(c: Ctx, s: FireworksShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; if (s.kit) { session(c, s, t, b); c.restore(); return; } night(c, t, true); const m = fireworksSky(s.seed, s.round);
  if (s.what === 'sky') {
    const lit = s.lit ?? [], was = fireworksChain(m.hits, lit), run = s.burn === undefined ? was.map(() => -1) : fireworksChain(m.hits.map((h) => h.filter((j) => was[j] < 0)), [s.burn]), free = (i: number): boolean => was[i] < 0 && (run[i] < 0 || b < 0.35 + run[i] * FUSE);
    m.all.forEach((l, i) => { if (!free(i)) return; const R = FIREWORKS_REACH[l.r], best = s.tell?.includes(i); c.save(); c.globalAlpha = best ? 1 : s.tell ? 0.14 : 0.5; c.strokeStyle = best ? '#ffe08a' : COL[i % 6]; c.lineWidth = best ? 3.4 : 1.7; c.setLineDash(best ? [] : [5, 7]); c.beginPath(); c.arc(l.x, l.y, R, 0, 7); c.stroke(); c.restore(); });
    m.all.forEach((l, i) => { if (free(i)) lamp(c, l.x, l.y, SIZE[l.r], COL[i % 6], t); else bloom(c, l.x, l.y, FIREWORKS_REACH[l.r], COL[i % 6], was[i] >= 0 ? 9 : b - 0.35 - run[i] * FUSE, t); });
    if (s.tell) for (const i of s.tell) { const l = m.all[i]; if (free(i)) glow(c, 'rgba(255,224,138,.9)', l.x, l.y, 46 + 6 * Math.sin(t * 4)); if (free(i)) lamp(c, l.x, l.y, SIZE[l.r], COL[i % 6], t); }
    if (s.burn !== undefined && b < 0.4) { const l = m.all[s.burn], q = ease(b, 0, 0.35); glow(c, 'rgba(255,200,110,.9)', l.x + 60 * (1 - q), l.y + 130 * (1 - q), 24); oval(c, '#fff2c0', l.x + 60 * (1 - q), l.y + 130 * (1 - q), 4, 4); }
  } else {
    const end = s.what === 'end', n = s.n ?? 1; if (!end) [[330, 236, 1], [420, 196, 0], [520, 222, 2], [628, 188, 1], [688, 262, 0], [452, 284, 1]].forEach(([x, y, r], i) => lamp(c, x, y, SIZE[r] * 1.2, COL[i], t)); else for (let i = 0; i < 3 + 3 * n; i++) { const w = 2.4, a = (t + i * 0.41) % w, k = Math.floor((t + i * 0.41) / w) + i * 7; bloom(c, 230 + ((k * 197) % 540), 150 + ((k * 83) % 150), 60 + ((k * 31) % 60), COL[k % 6], a < 1.8 ? a : -1, t); }
  }
  c.restore();
}
export function fireworksCard(c: WinCtx): string {
  const { s, esc } = c, x = s.fireworks!, going = fireworksBegun(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'laughter' : 'fireworks', 'play:fireworks')}<b>${esc(say(x.kit ? 'fwk_t_1' : 'fwk_t'))}</b><p>${esc(say(x.kit ? 'fwk_in_1' : 'fwk_in'))}</p><div class="aims"><button data-a="film" data-v="${FIREWORKS_FILM}">${c.icon('Play')}<span>${esc(say((going ? 'fwk_on' : 'fwk_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'fwk_go_s_1' : 'fwk_go_s', { a: FIREWORKS_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'fireworks', at: null }))}">${esc(say(x.kit ? 'fwk_no_1' : 'fwk_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
