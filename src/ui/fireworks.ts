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
export interface FireworksShot { what: 'scene' | 'sky' | 'end'; seed: number; round: number; lit?: readonly number[]; burn?: number; tell?: readonly number[]; n?: number }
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
export function drawFireworks(c: Ctx, s: FireworksShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; night(c, t, true); const m = fireworksSky(s.seed, s.round);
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
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('fireworks', 'play:fireworks')}<b>${esc(say('fwk_t'))}</b><p>${esc(say('fwk_in'))}</p><div class="aims"><button data-a="film" data-v="${FIREWORKS_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'fwk_on' : 'fwk_go'))}<small>${esc(say('fwk_go_s', { a: FIREWORKS_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'fireworks', at: null }))}">${esc(say('fwk_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
